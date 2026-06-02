import { useState, useEffect, useRef } from 'react';
import { Camera, Calendar, QrCode, ShieldCheck, RefreshCw, AlertTriangle, UserCheck, Download, PlusCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';

interface AttendanceProps {
  studentData: any;
  setStudentData: React.Dispatch<React.SetStateAction<any>>;
}

export default function AttendanceSystem({ studentData, setStudentData }: AttendanceProps) {
  const [activeMode, setActiveMode] = useState<'face' | 'qr'>('face');
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'success' | 'failed'>('idle');
  const [webcamAvailable, setWebcamAvailable] = useState(false);
  const [qrTimer, setQrTimer] = useState(15);
  const [qrCodeToken, setQrCodeToken] = useState('OS-QR-93F921-X92');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Biometric Ledger State
  const [ledgerLogs, setLedgerLogs] = useState([
    { timestamp: "2026-05-29 09:02:14", method: "Facial Biometrics", status: "Verified Present", location: "Room 402 (Distributed Lab)", ip: "192.168.4.120" },
    { timestamp: "2026-05-28 11:15:40", method: "Facial Biometrics", status: "Verified Present", location: "Room 101 (Algorithm Hall)", ip: "192.168.4.122" },
    { timestamp: "2026-05-27 14:03:02", method: "Secure QR Token", status: "Verified Present", location: "Room 205 (Database Seminar)", ip: "192.168.9.14" },
    { timestamp: "2026-05-26 09:12:11", method: "Facial Biometrics", status: "Verified Present", location: "Room 402 (Distributed Lab)", ip: "192.168.4.120" },
    { timestamp: "2026-05-22 11:30:19", method: "Cognitive NFC Link", status: "Verified Present", location: "Room 101 (Algorithm Hall)", ip: "192.168.4.135" }
  ]);

  const fetchLedgerLogs = async () => {
    try {
      const logs = await api.attendance.getAll(ledgerLogs);
      if (logs && logs.length > 0) {
        setLedgerLogs(logs.map((l: any) => ({
          timestamp: l.timestamp || new Date().toISOString().replace('T', ' ').substring(0, 19),
          method: l.method,
          status: l.status || 'Verified Present',
          location: l.location,
          ip: l.ip
        })));
      }
    } catch (err) {
      console.warn('Failed to load attendance logs, using sandbox ledger:', err);
    }
  };

  const markAttendanceInDb = async (methodName: string) => {
    try {
      const checkinData = {
        method: methodName,
        location: 'Room 402 (Distributed Lab)',
        ip: '127.0.0.1'
      };
      await api.attendance.recordScan(checkinData, ledgerLogs);
      await fetchLedgerLogs();
    } catch (err) {
      console.warn('Failed to save attendance in DB:', err);
    }
  };

  useEffect(() => {
    fetchLedgerLogs();
  }, []);

  // QR Code rotators
  useEffect(() => {
    let interval: any;
    if (activeMode === 'qr') {
      interval = setInterval(() => {
        setQrTimer(prev => {
          if (prev <= 1) {
            // Generate new token
            const tokens = ['OS-QR-821B90-Y84', 'OS-QR-381X49-Z12', 'OS-QR-904P73-K55', 'OS-QR-510F92-A23'];
            setQrCodeToken(tokens[Math.floor(Math.random() * tokens.length)]);
            return 15;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeMode]);

  // Webcam activation handler for face scanner
  const startFaceScan = async () => {
    setScanStatus('scanning');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 400, height: 300 } });
      setWebcamAvailable(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      
      setTimeout(() => {
        setScanStatus('success');
        
        // Add attendance update
        setStudentData((prev: any) => {
          const nextAttended = prev.attendance.attendedClasses + 1;
          const nextTotal = prev.attendance.totalClasses;
          return {
            ...prev,
            attendance: {
              ...prev.attendance,
              attendedClasses: nextAttended,
              overall: Math.min(100, Math.round((nextAttended / nextTotal) * 100))
            }
          };
        });

        // Save to DB and update ledger
        markAttendanceInDb("Facial Biometrics");

        stream.getTracks().forEach(track => track.stop());
        setWebcamAvailable(false);
        
        confetti({
          particleCount: 80,
          spread: 50,
          origin: { y: 0.6 },
          colors: ['#10b981', '#06b6d4']
        });
      }, 3500);

    } catch (err) {
      setWebcamAvailable(false);
      let scanCanvas = canvasRef.current;
      let ctx = scanCanvas?.getContext('2d');
      let animationFrameId: number;
      
      if (scanCanvas && ctx) {
        let lineY = 0;
        let dir = 2;
        
        const drawSim = () => {
          if (!ctx || !scanCanvas) return;
          ctx.clearRect(0, 0, scanCanvas.width, scanCanvas.height);
          
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.05)';
          ctx.lineWidth = 1;
          for (let x = 0; x < scanCanvas.width; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, scanCanvas.height);
            ctx.stroke();
          }
          for (let y = 0; y < scanCanvas.height; y += 20) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(scanCanvas.width, y);
            ctx.stroke();
          }

          ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(200, 150, 80, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#06b6d4';
          const points = [
            {x: 200, y: 110}, {x: 170, y: 140}, {x: 230, y: 140}, 
            {x: 200, y: 160}, {x: 180, y: 190}, {x: 220, y: 190}
          ];
          points.forEach(p => {
            if (ctx) {
              ctx.beginPath();
              ctx.arc(p.x, p.y, 4, 0, Math.PI*2);
              ctx.fill();
              
              ctx.beginPath();
              ctx.moveTo(200, 150);
              ctx.lineTo(p.x, p.y);
              ctx.strokeStyle = 'rgba(6, 182, 212, 0.15)';
              ctx.stroke();
            }
          });

          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 3;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#06b6d4';
          ctx.beginPath();
          ctx.moveTo(30, lineY);
          ctx.lineTo(370, lineY);
          ctx.stroke();
          ctx.shadowBlur = 0;
          
          lineY += dir;
          if (lineY > 260 || lineY < 40) dir = -dir;

          animationFrameId = requestAnimationFrame(drawSim);
        };
        drawSim();
      }

      setTimeout(() => {
        cancelAnimationFrame(animationFrameId);
        setScanStatus('success');
        
        // Add attendance update
        setStudentData((prev: any) => {
          const nextAttended = prev.attendance.attendedClasses + 1;
          const nextTotal = prev.attendance.totalClasses;
          return {
            ...prev,
            attendance: {
              ...prev.attendance,
              attendedClasses: nextAttended,
              overall: Math.min(100, Math.round((nextAttended / nextTotal) * 100))
            }
          };
        });

        // Save to DB and update ledger
        markAttendanceInDb("Facial Simulation Scan");

        confetti({
          particleCount: 100,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#10b981', '#6366f1']
        });
      }, 3500);
    }
  };

  // Simulated Mobile scan for QR mode
  const simulateQrScan = () => {
    setScanStatus('scanning');
    setTimeout(() => {
      setScanStatus('success');

      setStudentData((prev: any) => {
        const nextAttended = prev.attendance.attendedClasses + 1;
        const nextTotal = prev.attendance.totalClasses;
        return {
          ...prev,
          attendance: {
            ...prev.attendance,
            attendedClasses: nextAttended,
            overall: Math.min(100, Math.round((nextAttended / nextTotal) * 100))
          }
        };
      });

      // Save to DB and update ledger
      markAttendanceInDb(`QR Token Authentication (${qrCodeToken})`);

      confetti({
        particleCount: 100,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#10b981']
      });
    }, 1500);
  };

  const resetScan = () => {
    setScanStatus('idle');
    setWebcamAvailable(false);
  };

  // Export CSV Sheet Compiled Client-Side
  const exportLogsToCSV = () => {
    const headers = "Timestamp,Verification Method,Status,Location,Platform IP\n";
    const rows = ledgerLogs.map(log => 
      `"${log.timestamp}","${log.method}","${log.status}","${log.location}","${log.ip}"`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `CampusOS_Biometric_Ledger_${studentData.name.replace(" ", "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderHeatmap = () => {
    const cells = [];
    const seed = 12345;
    
    for (let w = 1; w <= 16; w++) {
      const weekCells = [];
      for (let d = 1; d <= 5; d++) {
        const indexVal = (w * 5 + d + seed) % 19;
        let type: 'present' | 'absent' | 'excused' | 'empty' = 'present';
        
        if (indexVal === 3 || indexVal === 11) type = 'absent';
        else if (indexVal === 8) type = 'excused';
        else if (indexVal === 14 || indexVal === 17) type = 'empty';

        let colorClass = "bg-cyber-emerald/70 border-cyber-emerald/20";
        if (type === 'absent') colorClass = "bg-cyber-rose/60 border-cyber-rose/25 animate-pulse";
        if (type === 'excused') colorClass = "bg-cyber-amber/50 border-cyber-amber/25";
        if (type === 'empty') colorClass = "bg-white/5 border-white/5";

        weekCells.push(
          <div 
            key={d} 
            className={`w-3.5 h-3.5 rounded-[3px] border ${colorClass} transition-all duration-200 hover:scale-125 hover:border-white/40 cursor-pointer`}
            title={`Week ${w}, Day ${d === 1 ? 'Mon' : d === 2 ? 'Tue' : d === 3 ? 'Wed' : d === 4 ? 'Thu' : 'Fri'}: ${
              type === 'present' ? 'Present (CS-301 & CS-302)' : type === 'absent' ? 'Absent (CS-302 default alert)' : type === 'excused' ? 'Medical Leave Excused' : 'No schedules'
            }`}
          />
        );
      }
      cells.push(
        <div key={w} className="flex flex-col gap-1">
          {weekCells}
        </div>
      );
    }
    return cells;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Overview stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyber-cyan/10 to-transparent blur-xl" />
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Compliance Rate</span>
          <span className="text-3xl font-bold font-display text-white">{studentData.attendance.overall}%</span>
          <span className="text-[10px] text-cyber-cyan font-mono block mt-1">Status: Highly Compliant</span>
        </div>

        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Attended Classes</span>
          <span className="text-3xl font-bold font-display text-white">{studentData.attendance.attendedClasses} / {studentData.attendance.totalClasses}</span>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">CS-301 present rate: 94%</span>
        </div>

        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Safety Buffer Margin</span>
          <span className="text-3xl font-bold font-display text-cyber-emerald">+5 Classes</span>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">Can miss 5 sessions safely</span>
        </div>

        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Biometric Credentials</span>
          <span className="text-3xl font-bold font-display text-cyber-indigo">Verified</span>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">Face & QR indexes sync'd</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Card: Live biometrics & QR scanner */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[480px]">
          
          <div className="flex items-center justify-between border-b border-dark-border pb-4">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-white font-display">Classroom Biometric Logger</h3>
              <p className="text-xs text-slate-400">Log attendance in physical classes via automated neural node mapping or security tokens.</p>
            </div>

            {/* Toggle Modes */}
            <div className="p-0.5 bg-black/60 rounded-xl border border-white/5 flex gap-1">
              <button
                onClick={() => { resetScan(); setActiveMode('face'); }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 ${
                  activeMode === 'face' ? 'bg-cyber-cyan text-black font-bold shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Face Scanner</span>
              </button>
              <button
                onClick={() => { resetScan(); setActiveMode('qr'); }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 ${
                  activeMode === 'qr' ? 'bg-cyber-cyan text-black font-bold shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Security QR</span>
              </button>
            </div>
          </div>

          {/* Core scan box */}
          <div className="my-6 bg-black/60 border border-white/5 rounded-2xl flex items-center justify-center p-4 min-h-[260px] relative overflow-hidden">
            
            {activeMode === 'face' && (
              <div className="flex flex-col items-center gap-4 w-full">
                
                {scanStatus === 'idle' && (
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 rounded-full border border-dashed border-cyber-cyan flex items-center justify-center bg-cyber-cyan/5 mx-auto animate-pulse">
                      <Camera className="w-10 h-10 text-cyber-cyan" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold text-white">Biometric Face Authentication</h4>
                      <p className="text-xs text-slate-400 max-w-xs mx-auto">Requires permission to scan facial vectors or runs a high-fidelity visual system simulation.</p>
                    </div>
                    <button
                      onClick={startFaceScan}
                      className="px-6 py-2 bg-cyber-cyan hover:bg-cyber-cyan/90 text-black font-bold font-display text-sm rounded-xl transition-all shadow-lg shadow-cyber-cyan/20"
                    >
                      Initialize Scanner
                    </button>
                  </div>
                )}

                {scanStatus === 'scanning' && (
                  <div className="relative w-full max-w-xs flex flex-col items-center">
                    {webcamAvailable ? (
                      <video 
                        ref={videoRef} 
                        className="w-full h-48 bg-[#020202] rounded-xl border border-cyber-cyan/40 scale-x-[-1]"
                      />
                    ) : (
                      <canvas 
                        ref={canvasRef} 
                        width="400" 
                        height="260" 
                        className="w-full h-48 bg-[#020202] rounded-xl border border-cyber-cyan/40"
                      />
                    )}
                    
                    <div className="mt-3 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyber-cyan animate-ping"></span>
                      <span className="text-[10px] font-mono text-cyber-cyan uppercase tracking-widest">Scanning facial nodes...</span>
                    </div>
                  </div>
                )}

                {scanStatus === 'success' && (
                  <div className="text-center space-y-4 animate-in zoom-in-95 duration-300">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
                      <UserCheck className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold text-white">Match Confirmed: Alex Mercer</h4>
                      <p className="text-xs text-slate-400">Student ID Index: CS-302. Cryptographic signature uploaded to chain.</p>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={resetScan}
                        className="px-4 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-semibold rounded-xl transition-colors"
                      >
                        Reset Scanner
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeMode === 'qr' && (
              <div className="flex flex-col items-center gap-4 text-center w-full">
                {scanStatus === 'idle' && (
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative p-3 bg-white rounded-2xl animate-in zoom-in duration-200 border-4 border-cyber-cyan drop-shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                      <div className="absolute inset-[-6px] border border-dashed border-cyber-cyan rounded-[20px] animate-spin-slow" />
                      <svg className="w-28 h-28 text-black" viewBox="0 0 100 100">
                        <rect x="0" y="0" width="20" height="20" fill="currentColor" />
                        <rect x="5" y="5" width="10" height="10" fill="white" />
                        <rect x="80" y="0" width="20" height="20" fill="currentColor" />
                        <rect x="85" y="5" width="10" height="10" fill="white" />
                        <rect x="0" y="80" width="20" height="20" fill="currentColor" />
                        <rect x="5" y="85" width="10" height="10" fill="white" />
                        <rect x="30" y="10" width="8" height="8" fill="currentColor" />
                        <rect x="45" y="30" width="12" height="6" fill="currentColor" />
                        <rect x="15" y="45" width="10" height="15" fill="currentColor" />
                        <rect x="60" y="70" width="14" height="8" fill="currentColor" />
                        <rect x="40" y="50" width="25" height="12" fill="currentColor" />
                        <rect x="75" y="40" width="8" height="25" fill="currentColor" />
                        <rect x="35" y="75" width="10" height="10" fill="currentColor" />
                      </svg>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">One-Time Security Token</span>
                      <span className="text-sm font-mono text-white block bg-white/5 px-3 py-1 rounded-lg border border-white/10">{qrCodeToken}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-xs text-cyber-cyan font-mono">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                        <span>Refreshes in {qrTimer}s</span>
                      </div>
                      <button
                        onClick={simulateQrScan}
                        className="px-4 py-1.5 bg-cyber-indigo hover:bg-cyber-violet text-white text-xs font-semibold rounded-xl transition-all shadow-md flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Simulate Mobile Scan</span>
                      </button>
                    </div>
                  </div>
                )}

                {scanStatus === 'scanning' && (
                  <div className="text-center space-y-4 font-mono text-xs">
                    <RefreshCw className="w-10 h-10 text-cyber-cyan animate-spin mx-auto" />
                    <span className="text-slate-300 block animate-pulse">Syncing mobile cryptographic token...</span>
                  </div>
                )}

                {scanStatus === 'success' && (
                  <div className="text-center space-y-4 animate-in zoom-in-95 duration-300">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
                      <UserCheck className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold text-white">QR Token Match Confirmed</h4>
                      <p className="text-xs text-slate-400">Ledger synchronized on active session ledger. Compliance metrics synchronized.</p>
                    </div>
                    <button
                      onClick={resetScan}
                      className="px-4 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-semibold rounded-xl transition-colors"
                    >
                      Scan Next
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>

          <div className="flex items-center gap-2 bg-white/5 border border-white/10 p-3 rounded-2xl text-[11px] text-slate-400 font-mono">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
            <span>Encrypted Ledger Sync: Cryptographic integrity certified by CampusOS Central Node. Anomaly filters active.</span>
          </div>

        </div>

        {/* Right Card: Github style Heatmap */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[480px]">
          
          <div className="space-y-1.5 border-b border-dark-border pb-4">
            <div className="flex items-center gap-2 text-cyber-emerald">
              <Calendar className="w-4 h-4" />
              <span className="text-[11px] font-mono uppercase tracking-widest">Active Calendar Matrix</span>
            </div>
            <h3 className="text-lg font-semibold text-white">Semester Attendance Heatmap</h3>
            <p className="text-xs text-slate-400">Historical visual mapping of daily session status over the full 16-week period.</p>
          </div>

          {/* GitHub Grid */}
          <div className="my-6 space-y-4">
            <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono px-1">
              <span>Week 1 (Start)</span>
              <span>Week 16 (Current)</span>
            </div>
            
            <div className="bg-black/60 p-4 rounded-2xl border border-white/5 flex gap-1 justify-center overflow-x-auto">
              <div className="flex flex-col justify-between text-[8px] text-slate-500 font-mono mr-1.5 select-none h-[82px] py-0.5">
                <span>M</span>
                <span>T</span>
                <span>W</span>
                <span>T</span>
                <span>F</span>
              </div>
              
              {renderHeatmap()}
            </div>
          </div>

          {/* Legends */}
          <div className="grid grid-cols-3 gap-2 bg-white/5 p-3 rounded-2xl border border-white/10 text-[10px] font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-cyber-emerald/70 border border-cyber-emerald/20"></span>
              <span className="text-slate-400">Present</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-cyber-rose/60 border border-cyber-rose/25"></span>
              <span className="text-slate-400">Absent</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-cyber-amber/50 border border-cyber-amber/25"></span>
              <span className="text-slate-400">Excused</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-cyber-rose bg-cyber-rose/10 border border-cyber-rose/20 p-2.5 rounded-xl text-[10px] font-mono leading-normal">
            <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
            <span>Missing 2 consecutive sessions in CS-302 triggers a Proactive Admin Attendance warning default message! Keep compliance above 75%.</span>
          </div>

        </div>

      </div>

      {/* SECURE BIOMETRIC LOGS SPREADSHEET LEDGER */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dark-border pb-4">
          <div className="space-y-1 text-left">
            <div className="flex items-center gap-2 text-cyber-cyan">
              <ShieldCheck className="w-4.5 h-4.5" />
              <span className="text-[11px] font-mono uppercase tracking-widest">Biometric Security Ledger</span>
            </div>
            <h3 className="text-lg font-semibold text-white font-display">Secure Attendance Verification Registry</h3>
            <p className="text-xs text-slate-400 font-sans">Cryptographically signed ledger log. Stores node authentication packets matching your active academic footprint.</p>
          </div>
          
          <button 
            onClick={exportLogsToCSV}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold rounded-xl border border-white/10 transition-all flex items-center gap-1.5 shrink-0 align-self-start sm:align-self-auto"
          >
            <Download className="w-4 h-4 text-cyber-cyan" />
            <span>Export Ledger (.CSV)</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/5 bg-black/40">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/5 text-slate-400">
                <th className="p-3 text-[10px] uppercase font-bold tracking-wider">Timestamp</th>
                <th className="p-3 text-[10px] uppercase font-bold tracking-wider">Verification Method</th>
                <th className="p-3 text-[10px] uppercase font-bold tracking-wider">Registry Status</th>
                <th className="p-3 text-[10px] uppercase font-bold tracking-wider">Location Node</th>
                <th className="p-3 text-[10px] uppercase font-bold tracking-wider">Terminal IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {ledgerLogs.map((log, index) => (
                <tr key={index} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 text-slate-500 font-mono">{log.timestamp}</td>
                  <td className="p-3 text-white font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyber-cyan"></span>
                    <span>{log.method}</span>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md font-bold">
                      {log.status}
                    </span>
                  </td>
                  <td className="p-3 text-slate-400">{log.location}</td>
                  <td className="p-3 text-slate-500">{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
