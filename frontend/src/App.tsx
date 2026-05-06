import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { Users, Wifi, CheckCircle, Play, AlertCircle } from 'lucide-react';

const socket = io('http://localhost:3000');
const API_URL = 'http://localhost:3000/api';

interface AttendedStudent {
  studentId: string;
  studentName: string;
  rssiValue: number;
  time: string;
}

function App() {
  const [students, setStudents] = useState<AttendedStudent[]>([]);
  const [courseId, setCourseId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authToken, setAuthToken] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [activeSession, setActiveSession] = useState<{token: string, beaconName: string, expiresAt: string} | null>(null);
  const [timeLeft, setTimeLeft] = useState('00:00');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!courseId) return;

    socket.emit('join-room', courseId);

    socket.on('student-attended', (data: AttendedStudent) => {
      setStudents((prev) => {
        // Aynı öğrenci tekrar gelirse ekleme
        if (prev.find(s => s.studentId === data.studentId)) return prev;
        return [data, ...prev];
      });
    });

    return () => { socket.off('student-attended'); };
  }, [courseId]);

  useEffect(() => {
    if (!activeSession) {
      setTimeLeft('00:00');
      return;
    }

    const timer = setInterval(() => {
      const distance = new Date(activeSession.expiresAt).getTime() - Date.now();
      if (distance <= 0) {
        setTimeLeft('00:00');
        setActiveSession(null);
        return;
      }

      const minutes = Math.floor(distance / 60000).toString().padStart(2, '0');
      const seconds = Math.floor((distance % 60000) / 1000).toString().padStart(2, '0');
      setTimeLeft(`${minutes}:${seconds}`);
    }, 1000);

    return () => clearInterval(timer);
  }, [activeSession]);

  const loginTeacher = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      if (res.data.user.role !== 'TEACHER') {
        alert('Bu hesap öğretmen hesabı değil.');
        return;
      }

      setAuthToken(res.data.accessToken);
      setTeacherName(res.data.user.name);
    } catch (err) {
      alert('Giriş başarısız!');
    } finally {
      setLoading(false);
    }
  };

  const startNewSession = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        `${API_URL}/attendance/start`,
        {
          courseId,
          durationInMinutes: 5
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      setActiveSession({ token: res.data.beaconToken, beaconName: res.data.beaconName, expiresAt: res.data.expiresAt });
      setStudents([]); // Yeni yoklamada listeyi sıfırla
    } catch (err) {
      alert("Yoklama başlatılamadı!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Üst Bar */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">CS101: Veri Yapıları</h1>
            <p className="text-slate-500 font-medium italic">Akıllı Bluetooth Yoklama Sistemi</p>
          </div>
          
          {!activeSession ? (
            <div className="flex flex-col md:flex-row items-center gap-3">
              {!authToken && (
                <>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Teacher email"
                    className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    type="password"
                    className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                  <button
                    onClick={loginTeacher}
                    disabled={loading || !email || !password}
                    className="bg-slate-700 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl font-bold"
                  >
                    {loading ? 'Giriş...' : 'Öğretmen Girişi'}
                  </button>
                </>
              )}
              {authToken && (
                <span className="text-sm font-semibold text-emerald-700">Giriş yapan: {teacherName}</span>
              )}
              <input
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                placeholder="Course ID"
                className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            <button 
              onClick={startNewSession}
                disabled={loading || !authToken || !courseId}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-indigo-200"
            >
              <Play size={20} fill="currentColor" />
              {loading ? "Başlatılıyor..." : "Yoklamayı Başlat"}
            </button>
            </div>
          ) : (
            <div className="flex gap-4">
              <div className="bg-emerald-50 border border-emerald-100 px-6 py-2 rounded-2xl text-center">
                <span className="block text-xs font-bold text-emerald-600 uppercase tracking-widest">Canlı Şifre</span>
                <span className="text-2xl font-black text-emerald-700 tracking-widest">{activeSession.token}</span>
              </div>
              <div className="bg-sky-50 border border-sky-100 px-6 py-2 rounded-2xl text-center">
                <span className="block text-xs font-bold text-sky-600 uppercase tracking-widest">BLE Yayın Adı</span>
                <span className="text-lg font-black text-sky-700 tracking-wider">{activeSession.beaconName}</span>
              </div>
              <div className="bg-slate-900 px-6 py-2 rounded-2xl text-center text-white">
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Kalan Süre</span>
                <span className="text-2xl font-black tracking-tighter">{timeLeft}</span>
              </div>
            </div>
          )}
        </div>

        {/* Ana İçerik */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* İstatistikler */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <div className="bg-indigo-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-4">
                <Users className="text-indigo-600" />
              </div>
              <h3 className="text-slate-400 font-bold text-sm uppercase">Mevcut Katılım</h3>
              <p className="text-4xl font-black text-slate-800">{students.length}</p>
            </div>
            
            <div className="bg-indigo-600 p-6 rounded-3xl shadow-xl text-white">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <AlertCircle size={18} /> Bilgi
              </h3>
              <p className="text-sm opacity-90 leading-relaxed">
                Öğrenciler Bluetooth sinyalleri üzerinden otomatik doğrulanmaktadır. Cihaz eşleşmesi yapılmayan girişler engellenir.
              </p>
            </div>
          </div>

          {/* Katılımcı Listesi */}
          <div className="lg:col-span-3 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="font-bold text-lg text-slate-800">Giriş Yapan Öğrenciler</h2>
              <div className="flex items-center gap-2 text-emerald-500 text-sm font-bold animate-pulse">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                Canlı Takip Aktif
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50">
                  <tr>
                    <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Öğrenci</th>
                    <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Doğrulama</th>
                    <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Zaman</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {students.length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-12 text-center">
                        <div className="flex flex-col items-center gap-2 opacity-30">
                          <Wifi size={48} />
                          <p className="font-bold">Sinyal bekleniyor...</p>
                        </div>
                      </td>
                    </tr>
                  )}
                  {students.map((s, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center font-black">
                            {s.studentName.charAt(0)}
                          </div>
                          <span className="font-bold text-slate-700">{s.studentName}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-xs font-black uppercase px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg w-fit">
                          <CheckCircle size={14} /> Bluetooth OK
                        </div>
                      </td>
                      <td className="p-4 text-sm text-slate-400 font-medium">
                        {new Date(s.time).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;