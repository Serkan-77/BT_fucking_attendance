import React, { useMemo, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import axios from 'axios';

const API_URL = 'http://172.20.10.8:3000/api';
const BleAdvertiser = require('react-native-ble-advertiser');

type LoginResponse = {
  accessToken: string;
  user: {
    id: string;
    role: 'TEACHER' | 'STUDENT';
    name: string;
  };
};

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [courseId, setCourseId] = useState('');
  const [duration, setDuration] = useState('10');
  const [token, setToken] = useState('');
  const [status, setStatus] = useState('Giriş yapıp yoklama başlatın.');
  const [activeBeaconName, setActiveBeaconName] = useState('');
  const [loading, setLoading] = useState(false);

  const canStart = useMemo(() => Boolean(token && courseId.trim()), [token, courseId]);

  const login = async () => {
    setLoading(true);
    try {
      const res = await axios.post<LoginResponse>(`${API_URL}/auth/login`, {
        email: email.trim(),
        password
      });

      if (res.data.user.role !== 'TEACHER') {
        setStatus('Bu hesap öğretmen değil.');
        return;
      }

      setToken(res.data.accessToken);
      setStatus(`Giriş başarılı: ${res.data.user.name}`);
    } catch (error) {
      console.log(error);
      setStatus('Giriş başarısız.');
    } finally {
      setLoading(false);
    }
  };

  const startAttendance = async () => {
    if (!canStart) return;

    setLoading(true);
    try {
      const res = await axios.post(
        `${API_URL}/attendance/start`,
        {
          courseId: courseId.trim(),
          durationInMinutes: Number(duration) || 10
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const beaconName: string = res.data.beaconName;
      BleAdvertiser.setCompanyId(0x004c);
      await BleAdvertiser.broadcast(beaconName, []);
      setActiveBeaconName(beaconName);
      setStatus(`Beacon yayınlanıyor: ${beaconName}`);
    } catch (error) {
      console.log(error);
      setStatus('Yoklama başlatılamadı.');
    } finally {
      setLoading(false);
    }
  };

  const stopBeacon = async () => {
    try {
      await BleAdvertiser.stopBroadcast();
      setStatus('Beacon yayını durduruldu.');
      setActiveBeaconName('');
    } catch (error) {
      console.log(error);
      setStatus('Beacon durdurulamadı.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Teacher Beacon Console</Text>
        <TextInput style={styles.input} placeholder="Teacher email" autoCapitalize="none" value={email} onChangeText={setEmail} />
        <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
        <TouchableOpacity style={styles.button} onPress={login} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Giriş Yap</Text>}
        </TouchableOpacity>

        <TextInput style={styles.input} placeholder="Course ID" value={courseId} onChangeText={setCourseId} />
        <TextInput style={styles.input} placeholder="Süre (dakika)" keyboardType="numeric" value={duration} onChangeText={setDuration} />
        <TouchableOpacity style={[styles.button, !canStart && styles.buttonDisabled]} onPress={startAttendance} disabled={loading || !canStart}>
          <Text style={styles.buttonText}>Yoklama Başlat + Beacon Yayınla</Text>
        </TouchableOpacity>

        {!!activeBeaconName && (
          <TouchableOpacity style={[styles.button, styles.stop]} onPress={stopBeacon}>
            <Text style={styles.buttonText}>Yayını Durdur</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.status}>{status}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9', justifyContent: 'center', padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 10 },
  title: { fontWeight: '700', fontSize: 20, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, padding: 10 },
  button: { backgroundColor: '#2563eb', borderRadius: 10, padding: 12, alignItems: 'center' },
  buttonDisabled: { backgroundColor: '#94a3b8' },
  stop: { backgroundColor: '#dc2626' },
  buttonText: { color: '#fff', fontWeight: '700' },
  status: { marginTop: 8, color: '#334155' }
});

