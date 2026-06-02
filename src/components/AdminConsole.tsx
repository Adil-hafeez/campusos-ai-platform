import { useState, useEffect, useRef } from 'react';
import { Terminal, ShieldAlert, Send, CheckCircle2, UserX, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';

export default function AdminConsole() {
  const [logs, setLogs] = useState<string[]>([
    "System Boot Completed. CampusOS core online v2.6",
    "Initializing WebSocket Biometric listener room 402...",
    "Anomaly filter active on student attendance matrices.",
  ]);
  
  const [riskStudents, setRiskStudents] = useState([
    { id: 1, name: "Marcus Vance", course: "Distributed Systems", attendance: "71%", projectedGpa: "2.35", status: "pending" },
    { id: 2, name: "Evelyn Carter", course: "Algorithms Design", attendance: "73%", projectedGpa: "2.80", status: "pending" },
    { id: 3, name: "Liam O'Connor", course: "Database Design", attendance: "68%", projectedGpa: "2.10", status: "pending" }
  ]);

  const [dispatchingId, setDispatchingId] = useState<number | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const fetchTelemetryFromDb = async () => {
    try {
      const data = await api.admin.getTelemetry({
        totalStudents: 142,
        logs: logs,
        flaggedStudents: riskStudents
      });
      if (data) {
        if (data.logs && data.logs.length > 0) {
          setLogs(data.logs);
        }
        if (data.flaggedStudents && data.flaggedStudents.length > 0) {
          setRiskStudents(data.flaggedStudents);
        }
      }
    } catch (err) {
      console.warn('Failed to load telemetry from DB:', err);
    }
  };

  useEffect(() => {
    fetchTelemetryFromDb();
    const interval = setInterval(fetchTelemetryFromDb, 5000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to bottom of logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleDispatch = async (id: number, name: string) => {
    setDispatchingId(id);
    
    try {
      await api.admin.dispatchWarning({ studentId: id, studentName: name });
      
      setRiskStudents(prev => 
        prev.map(student => student.id === id ? { ...student, status: 'dispatched' } : student)
      );
      
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { y: 0.7 },
        colors: ['#f43f5e', '#f59e0b']
      });
      
      await fetchTelemetryFromDb();
    } catch (err) {
      console.warn('Failed to dispatch student warning alert:', err);
    } finally {
      setDispatchingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top statistics cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Total Active Nodes</span>
          <span className="text-3xl font-bold font-display text-white">4,285</span>
          <span className="text-[10px] text-cyber-cyan font-mono block mt-1">Students Synchronized</span>
        </div>

        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Campus Attendance Avg</span>
          <span className="text-3xl font-bold font-display text-white">88.4%</span>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">Slight increase (+1.2%)</span>
        </div>

        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Academic Default Risks</span>
          <span className="text-3xl font-bold font-display text-cyber-rose">12 Students</span>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">Identified by Digital Twin</span>
        </div>

        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Average Core GPA</span>
          <span className="text-3xl font-bold font-display text-cyber-emerald">3.42</span>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">Standard benchmark: 3.0</span>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Live WebSocket Logs */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[460px]">
          
          <div className="flex items-center justify-between border-b border-dark-border pb-4 mb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-cyber-cyan">
                <Terminal className="w-4 h-4" />
                <span className="text-[11px] font-mono uppercase tracking-widest">WebSocket Logs</span>
              </div>
              <h3 className="text-lg font-semibold text-white">Real-Time Core Operations Stream</h3>
              <p className="text-xs text-slate-400">Streaming campus network log events. Displays active transactions, evaluations, and logs.</p>
            </div>
            
            <div className="flex items-center gap-1.5 bg-cyber-cyan/10 border border-cyber-cyan/20 px-3 py-1 rounded-full text-[10px] font-mono text-cyber-cyan animate-pulse">
              <span>Streaming Live</span>
            </div>
          </div>

          {/* Logs terminal box */}
          <div className="flex-1 bg-black/60 border border-white/5 rounded-2xl p-4 overflow-y-auto max-h-[300px] text-xs font-mono text-cyber-cyan text-left space-y-2 select-all selection:bg-cyber-cyan selection:text-black">
            {logs.map((log, index) => (
              <div key={index} className="leading-relaxed hover:bg-white/5 px-1 py-0.5 rounded transition-colors">
                <span className="text-slate-600 mr-2">&gt;</span>
                <span>{log}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          <div className="text-[10px] text-slate-500 font-mono text-center pt-3">
            Secure WebSocket port: wss://campusos.core:8080. Data filters currently synchronized.
          </div>

        </div>

        {/* Right Column: Proactive Alerts list */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[460px]">
          
          <div className="space-y-1.5 border-b border-dark-border pb-4 mb-4">
            <div className="flex items-center gap-1.5 text-cyber-rose">
              <ShieldAlert className="w-4 h-4" />
              <span className="text-[11px] font-mono uppercase tracking-widest">Default Risk Interceptor</span>
            </div>
            <h3 className="text-lg font-semibold text-white font-display">Proactive Warning Alerts</h3>
            <p className="text-xs text-slate-400">Students flagged below compliance thresholds (75% Attendance or 2.50 projected GPA).</p>
          </div>

          {/* Risk Student items */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-3">
            {riskStudents.map(student => (
              <div 
                key={student.id} 
                className="p-3 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-3 hover:border-cyber-rose/30 transition-all"
              >
                <div className="space-y-1.5 text-left">
                  <div className="flex items-center gap-1.5">
                    <UserX className="w-4 h-4 text-cyber-rose shrink-0" />
                    <h4 className="text-sm font-semibold text-white">{student.name}</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 text-[10px] font-mono text-slate-400">
                    <span>Attendance: <span className="text-cyber-rose font-bold">{student.attendance}</span></span>
                    <span>Proj GPA: <span className="text-cyber-amber font-bold">{student.projectedGpa}</span></span>
                  </div>
                </div>

                {/* Dispatch buttons */}
                {student.status === 'dispatched' ? (
                  <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Dispatched
                  </span>
                ) : dispatchingId === student.id ? (
                  <button
                    disabled
                    className="px-3 py-1.5 bg-cyber-rose/20 border border-cyber-rose text-cyber-rose text-[10px] font-bold font-display rounded-xl animate-pulse"
                  >
                    Sending...
                  </button>
                ) : (
                  <button
                    onClick={() => handleDispatch(student.id, student.name)}
                    className="px-3 py-1.5 bg-cyber-rose hover:bg-cyber-rose/85 text-white text-[10px] font-bold font-display rounded-xl transition-all flex items-center gap-1 shadow-lg shadow-cyber-rose/15"
                  >
                    <Send className="w-3 h-3" />
                    <span>Dispatch Warning</span>
                  </button>
                )}

              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 text-cyber-amber bg-cyber-amber/10 border border-cyber-amber/20 p-2.5 rounded-xl text-[10px] font-mono leading-normal mt-4">
            <AlertCircle className="w-4.5 h-4.5 shrink-0" />
            <span>Dispatch sends a formal academic warning, locks QR logging temporarily, and schedules a mandatory copilot advisory.</span>
          </div>

        </div>

      </div>

    </div>
  );
}
