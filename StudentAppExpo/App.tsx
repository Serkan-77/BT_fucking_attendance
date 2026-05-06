import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, PermissionsAndroid } from 'react-native';
import axios from 'axios';
import { Bluetooth, Search, CheckCircle2 } from 'lucide-react-native';
import BleManager from 'react-native-ble-manager';

// DİKKAT: Buraya bilgisayarının IP adresini yaz (Örn: 192.168.1.45)
const API_URL = 'http://172.20.10.8:3000/api'; 
const BEACON_NAME_REGEX = /^ATTEND-([A-F0-9]{6})$/;

type DiscoveredBeacon = {
  rssi: number;
  name?: string;
  advertising?: {
    localName?: string;
  };
};

export default function App() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('Yakındaki ders beacon sinyali aranıyor...');
  const [isDone, setIsDone] = useState(false);
  const [beaconInfo, setBeaconInfo] = useState<string>('');
  const studentId = '19894d4c-8f38-4072-b350-634158f84e85';
  const deviceId = 'iphone-serkan-unique';

  const ensureBluetoothPermissions = async () => {
    if (Platform.OS !== 'android') return;

    const androidVersion = Number(Platform.Version);
    if (androidVersion >= 31) {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      ]);
      return;
    }

    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
  };

  const extractTokenFromPeripheral = (peripheral: DiscoveredBeacon): { token: string; label: string } | null => {
    const candidates = [peripheral.name, peripheral.advertising?.localName].filter(Boolean) as string[];
    for (const name of candidates) {
      const match = name.match(BEACON_NAME_REGEX);
      if (match) {
        return { token: match[1], label: name };
      }
    }
    return null;
  };

  const scanForAttendanceBeacon = async (): Promise<{ token: string; rssiValue: number; label: string }> => {
    let bestPeripheral: DiscoveredBeacon | null = null;
    await BleManager.start({ showAlert: false });
    await ensureBluetoothPermissions();

    const discoverSub = BleManager.onDiscoverPeripheral((peripheral: any) => {
      const parsed = extractTokenFromPeripheral(peripheral);
      if (!parsed) return;
      if (!bestPeripheral || peripheral.rssi > bestPeripheral.rssi) {
        bestPeripheral = peripheral;
      }
    });

    try {
      await BleManager.scan({ seconds: 6, allowDuplicates: true });
      await new Promise((resolve) => setTimeout(resolve, 6500));
    } finally {
      discoverSub.remove();
      await BleManager.stopScan().catch(() => undefined);
    }

    const foundPeripheral = bestPeripheral;
    if (!foundPeripheral) {
      throw new Error('Beacon bulunamadı');
    }

    const parsed = extractTokenFromPeripheral(foundPeripheral);
    if (!parsed) {
      throw new Error('Beacon adı geçersiz');
    }

    const rssiValue = (foundPeripheral as DiscoveredBeacon).rssi;
    return { token: parsed.token, rssiValue, label: parsed.label };
  };

  const handleAttend = async () => {
    setLoading(true);
    setIsDone(false);
    setBeaconInfo('');
    setMessage('Bluetooth taraması başlatıldı...');

    try {
      const beacon = await scanForAttendanceBeacon();
      setMessage(`Beacon bulundu (${beacon.label}), yoklama gönderiliyor...`);
      setBeaconInfo(`${beacon.label} | RSSI: ${beacon.rssiValue}`);

      const res = await axios.post(`${API_URL}/attendance/attend`, {
        studentId,
        deviceId,
        beaconToken: beacon.token,
        rssiValue: beacon.rssiValue
      });

      if (res.status === 200) {
        setIsDone(true);
        setMessage('Yoklamanız başarıyla alındı!');
      }
    } catch (err) {
      setMessage('Hata: Beacon bulunamadı, sinyal zayıf veya oturum geçersiz.');
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {isDone ? (
          <CheckCircle2 color="#22c55e" size={80} />
        ) : (
          <Bluetooth color={loading ? "#6366f1" : "#94a3b8"} size={80} />
        )}
        <Text style={styles.title}>Ders Katılımı</Text>
        <Text style={styles.status}>{message}</Text>
        {!!beaconInfo && <Text style={styles.meta}>{beaconInfo}</Text>}
        
        {!isDone && (
          <TouchableOpacity style={styles.btn} onPress={handleAttend} disabled={loading}>
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Sinyal Ara ve Katıl</Text>}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: 'white', padding: 30, borderRadius: 25, alignItems: 'center', shadowColor: "#000", shadowOpacity: 0.1, elevation: 5 },
  title: { fontSize: 22, fontWeight: 'bold', marginTop: 15 },
  status: { color: '#64748b', textAlign: 'center', marginVertical: 15 },
  meta: { color: '#0f766e', fontSize: 12, marginBottom: 15, textAlign: 'center' },
  btn: { backgroundColor: '#6366f1', paddingVertical: 15, paddingHorizontal: 40, borderRadius: 15 },
  btnText: { color: 'white', fontWeight: 'bold' }
});