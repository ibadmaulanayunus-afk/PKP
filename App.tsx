import React, { useState, useEffect, useRef } from "react";

export default function App() {
  // SIMULATION MODE ENABLED
  const [isConnected, setIsConnected] = useState(false);
  const [simulatedHumidity, setSimulatedHumidity] = useState(65);
  const [simulatedTemp, setSimulatedTemp] = useState(28);
  const [simulationDirection, setSimulationDirection] = useState(-1);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [historyData, setHistoryData] = useState<Array<{time: string, humidity: number, temp: number}>>([]);
  const [chartData, setChartData] = useState<Array<{time: string, humidity: number}>>([]);
  const [activePage, setActivePage] = useState('dashboard');

  // Auto-start simulation on load
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isConnected) {
        handleConnect();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // Generate simulated sensor data
  const generateSimulatedData = () => {
    const randomChange = (Math.random() - 0.5) * 2;
    let newHumidity = simulatedHumidity + simulationDirection * (0.5 + randomChange);
    let newDirection = simulationDirection;

    // Reverse direction at boundaries
    if (newHumidity <= 45) {
      newDirection = 1;
      newHumidity = 45;
    } else if (newHumidity >= 78) {
      newDirection = -1;
      newHumidity = 78;
    }

    // Temperature slightly follows humidity
    const newTemp = 26 + (newHumidity - 50) * 0.1 + (Math.random() - 0.5) * 0.5;

    setSimulatedHumidity(Math.round(newHumidity * 10) / 10);
    setSimulatedTemp(Math.round(newTemp * 10) / 10);
    setSimulationDirection(newDirection);

    return {
      humidity: Math.round(newHumidity * 10) / 10,
      temp: Math.round(newTemp * 10) / 10
    };
  };

  // Fetch/simulate data
  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      const data = generateSimulatedData();
      setLastUpdate(new Date());

      // Update chart data
      const now = new Date();
      const timeLabel = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

      setChartData(prev => {
        const newData = [...prev, { time: timeLabel, humidity: data.humidity }];
        return newData.slice(-15); // Keep last 15 points
      });

      // Update history
      setHistoryData(prev => {
        const newHistory = [{
          time: now.toLocaleTimeString('id-ID'),
          humidity: data.humidity,
          temp: data.temp
        }, ...prev];
        return newHistory.slice(0, 5); // Keep last 5
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isConnected, simulatedHumidity, simulatedTemp, simulationDirection]);

  const handleConnect = () => {
    setIsConnected(true);
    const data = generateSimulatedData();
    setLastUpdate(new Date());
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setChartData([]);
    setHistoryData([]);
  };

  // Get humidity status
  const getHumidityStatus = (humidity: number) => {
    if (humidity < 40) return { text: 'Terlalu Rendah', color: 'text-yellow-600' };
    if (humidity >= 40 && humidity < 60) return { text: 'IDEAL', color: 'text-green-600' };
    if (humidity >= 60 && humidity <= 70) return { text: 'Tinggi', color: 'text-yellow-600' };
    return { text: 'PERINGATAN', color: 'text-red-600' };
  };

  // Get recommendation
  const getRecommendation = (humidity: number) => {
    if (humidity < 40) {
      return '✓ Kelembapan terlalu rendah. Gunakan humidifier atau letakkan wadah air di ruangan untuk meningkatkan kelembapan.';
    } else if (humidity >= 40 && humidity < 60) {
      return '✓ Kelembapan dalam kondisi IDEAL! Lingkungan ruangan sehat dan nyaman untuk pernapasan.';
    } else if (humidity >= 60 && humidity <= 70) {
      return '⚠ Kelembapan mulai tinggi. Buka jendela dan aktifkan ventilasi untuk mencegah pertumbuhan jamur.';
    } else {
      return '⚠ PERINGATAN! Kelembapan sangat tinggi. Risiko jamur dan ISPA meningkat. Kipas otomatis aktif.';
    }
  };

  // Calculate gauge
  const calculateGaugeOffset = (humidity: number) => {
    const circumference = 534.07;
    return circumference - (humidity / 100) * circumference;
  };

  const getGaugeColor = (humidity: number) => {
    if (humidity < 60) return '#10b981';
    if (humidity >= 60 && humidity <= 70) return '#f59e0b';
    return '#ef4444';
  };

  const status = getHumidityStatus(simulatedHumidity);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-100 to-blue-100 pb-28">
      {/* Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-to-br from-blue-300 to-cyan-200 rounded-full opacity-40 blur-3xl animate-blob"></div>
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-gradient-to-br from-blue-400 to-teal-100 rounded-full opacity-40 blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-gradient-to-br from-cyan-200 to-blue-200 rounded-full opacity-40 blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      {/* Container */}
      <div className="relative z-10 max-w-lg mx-auto px-5 py-5">
        {/* Hero */}
        <div className="bg-white/50 backdrop-blur-xl rounded-[28px] p-8 mb-6 shadow-xl border border-white/80">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-[20px] flex items-center justify-center mb-4 shadow-lg shadow-blue-400/30">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M12 2v20M2 12h20"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </div>
          <h1 className="text-[28px] font-bold text-blue-600 mb-2">KosAir Pro</h1>
          <p className="text-sm text-gray-700 opacity-80 leading-relaxed">
            Sistem monitoring kelembapan dan ventilasi otomatis berbasis IoT untuk kesehatan lingkungan kamar kos Anda
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/70 rounded-[20px] mt-3 border border-white/90">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></span>
            <span className="text-[13px] font-medium">{isConnected ? 'Connected • DEMO MODE' : 'Disconnected'}</span>
          </div>
        </div>

        {/* Dashboard Page */}
        {activePage === 'dashboard' && (
          <div className="space-y-5 animate-fadeIn">
            <button
              onClick={isConnected ? handleDisconnect : handleConnect}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-[20px] font-semibold shadow-lg shadow-blue-400/30 hover:shadow-xl hover:shadow-blue-400/40 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              {isConnected ? 'Disconnect Device' : 'Connect Device'}
            </button>

            {/* Humidity Gauge Card */}
            <div className="bg-white/60 backdrop-blur-xl rounded-[28px] p-6 shadow-xl border border-white/90 hover:-translate-y-1 transition-all">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-400/30">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-lg text-blue-600">Kelembapan Ruangan</div>
                  <div className="text-xs text-gray-700 opacity-70">Real-time monitoring</div>
                </div>
              </div>

              {/* Circular Gauge */}
              <div className="flex justify-center my-6">
                <div className="relative w-48 h-48">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                    <circle className="fill-none stroke-gray-200" cx="100" cy="100" r="85" strokeWidth="20"/>
                    <circle
                      className="fill-none transition-all duration-500 ease-out"
                      cx="100"
                      cy="100"
                      r="85"
                      strokeWidth="20"
                      strokeLinecap="round"
                      stroke={getGaugeColor(simulatedHumidity)}
                      strokeDasharray="534.07"
                      strokeDashoffset={calculateGaugeOffset(simulatedHumidity)}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className={`text-5xl font-bold ${status.color}`}>
                      {simulatedHumidity.toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-700 opacity-70 mt-1">Kelembapan</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/70 rounded-[20px] p-4 text-center border border-white/90">
                <div className="text-[28px] font-bold text-blue-600">{simulatedTemp.toFixed(1)}°C</div>
                <div className="text-xs text-gray-700 opacity-70">Suhu Ruangan</div>
              </div>
              <div className="bg-white/70 rounded-[20px] p-4 text-center border border-white/90">
                <div className={`text-[28px] font-bold ${simulatedHumidity > 70 ? 'text-green-600' : 'text-gray-400'}`}>
                  {simulatedHumidity > 70 ? 'ON' : 'OFF'}
                </div>
                <div className="text-xs text-gray-700 opacity-70">Status Kipas</div>
              </div>
            </div>

            {/* Recommendation */}
            <div className="bg-gradient-to-br from-blue-50/90 to-blue-100/90 backdrop-blur-sm rounded-[20px] p-5 border border-blue-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2v20M2 12h20"/>
                  </svg>
                </div>
                <div className="text-sm font-semibold text-blue-600">Rekomendasi Kesehatan</div>
              </div>
              <p className="text-[13px] text-gray-700 leading-relaxed">{getRecommendation(simulatedHumidity)}</p>
            </div>

            {/* Chart */}
            <div className="bg-white/60 backdrop-blur-xl rounded-[28px] p-6 shadow-xl border border-white/90">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-400/30">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-lg text-blue-600">Grafik Kelembapan</div>
                  <div className="text-xs text-gray-700 opacity-70">Real-time data</div>
                </div>
              </div>
              <div className="bg-white rounded-[20px] p-4 h-48 flex items-end justify-between gap-1">
                {chartData.length === 0 && (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    Menunggu data...
                  </div>
                )}
                {chartData.map((point, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full">
                    <div
                      className="w-full bg-gradient-to-t from-blue-400 to-blue-500 rounded-t transition-all duration-500"
                      style={{ height: `${(point.humidity / 100) * 100}%` }}
                    ></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Monitoring Page */}
        {activePage === 'monitoring' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="bg-white/60 backdrop-blur-xl rounded-[28px] p-6 shadow-xl border border-white/90">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-400/30">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-lg text-blue-600">Status Koneksi</div>
                  <div className="text-xs text-gray-700 opacity-70">ESP8266 Device</div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-3 border-b border-blue-100">
                  <span className="text-[13px] text-gray-700 opacity-70">Status</span>
                  <span className="font-semibold text-blue-600">{isConnected ? 'Connected (DEMO)' : 'Disconnected'}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-blue-100">
                  <span className="text-[13px] text-gray-700 opacity-70">IP Address</span>
                  <span className="font-semibold text-blue-600">192.168.1.100</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-[13px] text-gray-700 opacity-70">Update Terakhir</span>
                  <span className="font-semibold text-blue-600">{lastUpdate.toLocaleTimeString('id-ID')}</span>
                </div>
              </div>
            </div>

            <div className="bg-white/60 backdrop-blur-xl rounded-[28px] p-6 shadow-xl border border-white/90">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-400/30">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <path d="M12 20v-6M6 20V10M18 20V4"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-lg text-blue-600">Data Sensor Real-time</div>
                  <div className="text-xs text-gray-700 opacity-70">DHT11 Sensor</div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-3 border-b border-blue-100">
                  <span className="text-[13px] text-gray-700 opacity-70">Kelembapan</span>
                  <span className="font-semibold text-blue-600">{simulatedHumidity.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-blue-100">
                  <span className="text-[13px] text-gray-700 opacity-70">Suhu</span>
                  <span className="font-semibold text-blue-600">{simulatedTemp.toFixed(1)}°C</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-[13px] text-gray-700 opacity-70">Status Kipas</span>
                  <span className={`font-semibold ${simulatedHumidity > 70 ? 'text-green-600' : 'text-gray-400'}`}>
                    {simulatedHumidity > 70 ? 'ON' : 'OFF'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white/60 backdrop-blur-xl rounded-[28px] p-6 shadow-xl border border-white/90">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-400/30">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-lg text-blue-600">Riwayat Data</div>
                  <div className="text-xs text-gray-700 opacity-70">5 Data terakhir</div>
                </div>
              </div>
              <div className="space-y-2">
                {historyData.length === 0 && (
                  <p className="text-[13px] text-gray-500 text-center py-5">Belum ada data</p>
                )}
                {historyData.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b border-blue-100 last:border-0">
                    <span className="text-[13px] text-gray-700 opacity-70">{item.time}</span>
                    <span className="text-sm font-semibold text-blue-600">{item.humidity}% | {item.temp}°C</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Education Page */}
        {activePage === 'edukasi' && (
          <div className="space-y-4 animate-fadeIn">
            {[
              {
                icon: <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>,
                title: 'Dampak Kelembapan Tinggi',
                text: 'Kelembapan tinggi (>70%) menciptakan lingkungan ideal bagi pertumbuhan jamur, bakteri, dan tungau debu. Hal ini dapat memicu berbagai masalah kesehatan dan kerusakan material di ruangan.'
              },
              {
                icon: <><circle cx="12" cy="12" r="1"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="9"/></>,
                title: 'Risiko Jamur & Bakteri',
                text: 'Jamur menghasilkan spora yang dapat terhirup dan menyebabkan reaksi alergi, asma, dan masalah pernapasan lainnya. Bakteri berkembang biak lebih cepat di lingkungan lembap.'
              },
              {
                icon: <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>,
                title: 'ISPA & Alergi',
                text: 'Infeksi Saluran Pernapasan Akut (ISPA) sering dipicu oleh kualitas udara buruk. Kelembapan tinggi memperparah gejala alergi seperti bersin, hidung tersumbat, dan batuk.'
              },
              {
                icon: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>,
                title: 'Standar WHO',
                text: 'World Health Organization (WHO) merekomendasikan kelembapan ideal 40-60% untuk mencegah pertumbuhan mikroorganisme dan menjaga kenyamanan serta kesehatan pernapasan.'
              }
            ].map((item, idx) => (
              <div key={idx} className="bg-white/70 backdrop-blur-sm rounded-[24px] p-5 border border-white/90 hover:-translate-y-0.5 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-300 to-blue-500 rounded-[18px] flex items-center justify-center shadow-lg shadow-blue-400/20">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      {item.icon}
                    </svg>
                  </div>
                  <div className="font-semibold text-blue-600">{item.title}</div>
                </div>
                <p className="text-[13px] text-gray-700 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        )}

        {/* Cara Kerja Page */}
        {activePage === 'caraKerja' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="bg-white/60 backdrop-blur-xl rounded-[28px] p-6 shadow-xl border border-white/90">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-400/30">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M12 1v6m0 6v6"/>
                    <path d="m4.22 4.22 4.243 4.242m5.07 5.071 4.242 4.242"/>
                    <path d="M1 12h6m6 0h6"/>
                    <path d="m4.22 19.78 4.243-4.242m5.07-5.071 4.242-4.242"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-lg text-blue-600">Alur Sistem</div>
                  <div className="text-xs text-gray-700 opacity-70">KosAir Pro Workflow</div>
                </div>
              </div>
            </div>

            {[
              { num: 1, title: 'Sensor DHT11', desc: 'Sensor DHT11 membaca kelembapan dan suhu ruangan secara real-time setiap 2 detik dengan akurasi tinggi.' },
              { num: 2, title: 'ESP8266 Processing', desc: 'Mikrokontroler ESP8266 memproses data sensor dan mengirimkan ke server melalui WiFi dengan protokol HTTP.' },
              { num: 3, title: 'Kontrol Relay', desc: 'Sistem mengaktifkan relay untuk menyalakan kipas otomatis ketika kelembapan melebihi 70% (threshold).' },
              { num: 4, title: 'Kipas Ventilasi', desc: 'Kipas bekerja untuk menurunkan kelembapan hingga mencapai kondisi ideal (40-60%) untuk kesehatan.' },
              { num: 5, title: 'Dashboard Website', desc: 'Data ditampilkan real-time di dashboard dengan visualisasi grafik, gauge, dan rekomendasi kesehatan.' }
            ].map((step, idx) => (
              <div key={idx} className="relative">
                <div className="bg-white/70 backdrop-blur-sm rounded-[24px] p-5 border border-white/90">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {step.num}
                    </div>
                    <div className="font-semibold text-[15px] text-blue-600">{step.title}</div>
                  </div>
                  <p className="text-[13px] text-gray-700 leading-relaxed ml-11">{step.desc}</p>
                </div>
                {idx < 4 && (
                  <div className="flex justify-center my-2">
                    <div className="text-blue-400 text-xl">↓</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tentang Page */}
        {activePage === 'tentang' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="bg-white/60 backdrop-blur-xl rounded-[28px] p-6 shadow-xl border border-white/90">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-400/30">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="16" x2="12" y2="12"/>
                    <line x1="12" y1="8" x2="12.01" y2="8"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-lg text-blue-600">Tentang KosAir Pro</div>
                  <div className="text-xs text-gray-700 opacity-70">IoT Health-Tech Solution</div>
                </div>
              </div>
              <p className="text-[13px] text-gray-700 leading-relaxed">
                Sistem monitoring kelembapan dan ventilasi otomatis berbasis IoT untuk mendukung kesehatan lingkungan kamar kos. KosAir Pro hadir sebagai solusi modern untuk mencegah masalah kesehatan akibat kelembapan tinggi.
              </p>
            </div>

            {[
              { icon: <><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></>, title: 'Tujuan Produk', text: 'Menciptakan lingkungan kamar kos yang sehat dengan monitoring kelembapan otomatis, mencegah pertumbuhan jamur dan bakteri, serta mengurangi risiko ISPA dan alergi bagi penghuni.' },
              { icon: <><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></>, title: 'Keunggulan', text: '✓ Monitoring real-time 24/7\n✓ Kontrol ventilasi otomatis\n✓ Dashboard modern & responsif\n✓ Notifikasi & rekomendasi kesehatan\n✓ Hemat energi dengan automation\n✓ Data historis & analitik' },
              { icon: <><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></>, title: 'Teknologi', text: 'Hardware: ESP8266, DHT11, Relay Module\nSoftware: React, Tailwind CSS, WiFi HTTP Protocol\nDesign: Glassmorphism, Y2K Aesthetic, Mobile-First\nCloud: Real-time data streaming' }
            ].map((item, idx) => (
              <div key={idx} className="bg-white/70 backdrop-blur-sm rounded-[24px] p-5 border border-white/90 hover:-translate-y-0.5 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-300 to-blue-500 rounded-[18px] flex items-center justify-center shadow-lg shadow-blue-400/20">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      {item.icon}
                    </svg>
                  </div>
                  <div className="font-semibold text-blue-600">{item.title}</div>
                </div>
                <p className="text-[13px] text-gray-700 leading-relaxed whitespace-pre-line">{item.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-5 left-1/2 transform -translate-x-1/2 bg-white/80 backdrop-blur-xl rounded-[28px] px-4 py-3 shadow-xl border border-white/90 flex gap-2 z-50 max-w-[90%]">
        {[
          { id: 'dashboard', icon: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>, label: 'Dashboard' },
          { id: 'monitoring', icon: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>, label: 'Monitoring' },
          { id: 'edukasi', icon: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>, label: 'Edukasi' },
          { id: 'caraKerja', icon: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></>, label: 'Cara Kerja' },
          { id: 'tentang', icon: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></>, label: 'Tentang' }
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            className={`flex flex-col items-center justify-center px-3 py-2.5 rounded-[18px] min-w-[60px] transition-all ${
              activePage === item.id
                ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white'
                : 'text-blue-600 hover:bg-blue-50/50'
            }`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-1">
              {item.icon}
            </svg>
            <span className="text-[11px] font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(50px, -50px) scale(1.1); }
          66% { transform: translate(-50px, 50px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 20s infinite ease-in-out;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
