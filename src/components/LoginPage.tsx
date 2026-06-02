import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, User, Lock, Camera, Terminal, Key, Check, Sparkles, ArrowRight, ArrowLeft, RefreshCw, QrCode
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api, addConnectionListener } from '../services/api';

interface LoginPageProps {
  onLoginSuccess: (role: 'student' | 'professor' | 'admin') => void;
  onBackToLanding: () => void;
}

export default function LoginPage({ onLoginSuccess, onBackToLanding }: LoginPageProps) {
  const [activeTab, setActiveTab] = useState<'student' | 'professor' | 'admin'>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration States
  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpName, setSignUpName] = useState('');
  const [signUpUsername, setSignUpUsername] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpClassCode, setSignUpClassCode] = useState('CS-302');
  const [authError, setAuthError] = useState('');
  const [dbConnected, setDbConnected] = useState(false);

  useEffect(() => {
    const unsub = addConnectionListener((connected) => {
      setDbConnected(connected);
    });
    return unsub;
  }, []);
  
  // Student States
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState('');
  const [biometricVerified, setBiometricVerified] = useState(false);
  const [useQr, setUseQr] = useState(false);
  const [qrProgress, setQrProgress] = useState(0);

  // Professor States
  const [facultyId, setFacultyId] = useState('');
  const [bloomKey, setBloomKey] = useState('');
  const [isKeyValidating, setIsKeyValidating] = useState(false);

  // Admin States
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "SECURE ADMIN SHELL V4.2 - QUANTUM SHIELD ACTIVE",
    "Type 'help' to list security sub-routines or use console prompts.",
    "Bypass credential via 'auth --root' or click trigger below.",
    ""
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Focus effect for Admin Terminal scroll
  useEffect(() => {
    if (activeTab === 'admin') {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs, activeTab]);

  // Waveform canvas for face scanning
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!isScanning) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let animId: number;
    let angle = 0;

    const drawScan = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Draw concentric calibration circles
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 60, 0, Math.PI * 2);
      ctx.arc(cx, cy, 40, 0, Math.PI * 2);
      ctx.stroke();

      // Spinning radar sweeps
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 70, angle, angle + Math.PI * 0.4);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(139, 92, 246, 0.5)';
      ctx.beginPath();
      ctx.arc(cx, cy, 50, -angle * 1.5, -angle * 1.5 + Math.PI * 0.3);
      ctx.stroke();

      // Glowing dot
      const dotX = cx + Math.cos(angle) * 70;
      const dotY = cy + Math.sin(angle) * 70;
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(dotX, dotY, 4, 0, Math.PI * 2);
      ctx.fill();

      angle += 0.05;
      animId = requestAnimationFrame(drawScan);
    };

    drawScan();
    return () => cancelAnimationFrame(animId);
  }, [isScanning]);

  // Biometric verification runner
  const startBiometricScan = async () => {
    if (!username) {
      setAuthError('Please enter your Institutional Username/ID to scan face print.');
      return;
    }
    setAuthError('');
    setIsScanning(true);
    setScanProgress(0);
    setScanStatus('Aligning biometric camera...');

    try {
      // Query database facial biometric credentials
      await api.auth.biometric({ username });
      
      const statuses = [
        'Aligning biometric camera...',
        'Mapping deep mesh facial nodes...',
        'Matching 128-vector facial tensor...',
        'Calibrating cognitive signature...',
        'Biometric signature matched!',
        'Access Cleared.'
      ];

      let step = 0;
      const interval = setInterval(() => {
        step++;
        if (step < statuses.length) {
          setScanStatus(statuses[step]);
          setScanProgress(prev => prev + 20);
        } else {
          clearInterval(interval);
          setScanProgress(100);
          setBiometricVerified(true);
          setIsScanning(false);
          confetti({
            particleCount: 50,
            spread: 40,
            origin: { y: 0.6 },
            colors: ['#06b6d4', '#10b981']
          });
          
          // Log in automatically after successful scan
          setTimeout(() => {
            onLoginSuccess('student');
          }, 1000);
        }
      }, 500);

    } catch (err: any) {
      setIsScanning(false);
      setAuthError(err.message || 'Holographic face print mismatch. Mapped vector node unrecognized.');
    }
  };

  // QR verification runner
  const handleQrUpload = () => {
    setUseQr(true);
    setQrProgress(0);
    const interval = setInterval(() => {
      setQrProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setBiometricVerified(true);
          confetti({
            particleCount: 60,
            spread: 50,
            origin: { y: 0.6 },
            colors: ['#06b6d4', '#6366f1']
          });
          setTimeout(() => {
            onLoginSuccess('student');
          }, 800);
          return 100;
        }
        return prev + 25;
      });
    }, 300);
  };

  // Professor credentials handler
  const handleProfessorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facultyId) return;
    setAuthError('');
    setIsKeyValidating(true);
    
    try {
      await api.auth.login({
        username: facultyId,
        password: bloomKey,
        role: 'professor'
      });
      setIsKeyValidating(false);
      onLoginSuccess('professor');
    } catch (err: any) {
      setIsKeyValidating(false);
      if (dbConnected) {
        setAuthError(err.message || 'Login failed.');
      } else {
        // Sandbox fallback
        onLoginSuccess('professor');
      }
    }
  };

  const handleProfessorRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsKeyValidating(true);
    try {
      await api.auth.register({
        username: signUpUsername,
        password: signUpPassword,
        name: signUpName,
        role: 'professor',
        classCode: signUpClassCode
      });
      await api.auth.login({
        username: signUpUsername,
        password: signUpPassword,
        role: 'professor'
      });
      setIsKeyValidating(false);
      confetti({
        particleCount: 80,
        spread: 60,
        colors: ['#8b5cf6', '#10b981']
      });
      onLoginSuccess('professor');
    } catch (err: any) {
      setIsKeyValidating(false);
      setAuthError(err.message || 'Registration failed.');
    }
  };

  // Auto injection for Professor
  const injectBloomKey = () => {
    setFacultyId('VANCE-HV-302');
    setBloomKey('BLOOM-COGNITIVE-TAXONOMY-V4');
    confetti({
      particleCount: 20,
      spread: 30,
      colors: ['#8b5cf6', '#6366f1']
    });
  };

  // Admin credentials terminal parser
  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;

    const newLogs = [...terminalLogs, `guest@campusos-core ~ % ${cmd}`];
    setTerminalLogs(newLogs);
    setTerminalInput('');

    setTimeout(() => {
      const lowerCmd = cmd.toLowerCase();
      if (lowerCmd === 'help') {
        setTerminalLogs(prev => [
          ...prev,
          "Available Core Commands:",
          "  help           Display security sub-routine prompts",
          "  auth --root    Override credentials via Root Node identity",
          "  inject --token Initialize secure Quantum hardware key",
          "  clear          Purge system logs"
        ]);
      } else if (lowerCmd === 'clear') {
        setTerminalLogs([]);
      } else if (lowerCmd === 'auth --root') {
        setTerminalLogs(prev => [
          ...prev,
          "🔑 ROOT IDENTITY CHALLENGE ISSUED",
          "Decoupling quantum ledger locks...",
          "Identity verification successful. Root Node active.",
          "Redirecting to Command Center..."
        ]);
        confetti({
          particleCount: 60,
          spread: 60,
          colors: ['#f43f5e', '#f59e0b']
        });
        setTimeout(() => {
          onLoginSuccess('admin');
        }, 1200);
      } else if (lowerCmd === 'inject --token') {
        setTerminalLogs(prev => [
          ...prev,
          "⚡ Initializing Hardware Security Token link...",
          "Token verified: SHA-256 (0x3F8B...92C0)",
          "Access Cleared."
        ]);
        confetti({
          particleCount: 40,
          spread: 40,
          colors: ['#f59e0b', '#10b981']
        });
        setTimeout(() => {
          onLoginSuccess('admin');
        }, 1000);
      } else {
        setTerminalLogs(prev => [
          ...prev,
          `sh: command not found: ${cmd}. Type 'help' for instructions.`
        ]);
      }
    }, 150);
  };

  const handleStandardStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await api.auth.login({
        username,
        password,
        role: 'student'
      });
      confetti({
        particleCount: 60,
        spread: 50,
        colors: ['#06b6d4', '#6366f1']
      });
      onLoginSuccess('student');
    } catch (err: any) {
      if (dbConnected) {
        setAuthError(err.message || 'Login failed.');
      } else {
        // Sandbox fallback
        onLoginSuccess('student');
      }
    }
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await api.auth.register({
        username: signUpUsername,
        password: signUpPassword,
        name: signUpName,
        role: 'student',
        classCode: signUpClassCode
      });
      // Auto login
      await api.auth.login({
        username: signUpUsername,
        password: signUpPassword,
        role: 'student'
      });
      confetti({
        particleCount: 80,
        spread: 60,
        colors: ['#06b6d4', '#10b981']
      });
      onLoginSuccess('student');
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* 2026 Cyber Grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:36px_36px] -z-30 pointer-events-none" />
      
      {/* Fluid background nebulae blobs */}
      <div className={`absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-opacity-10 rounded-full blur-[130px] -z-20 animate-blob-1 pointer-events-none ${
        activeTab === 'student' ? 'bg-cyber-cyan/15' : activeTab === 'professor' ? 'bg-cyber-indigo/15' : 'bg-cyber-rose/15'
      }`} />
      <div className={`absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-opacity-10 rounded-full blur-[130px] -z-20 animate-blob-2 pointer-events-none ${
        activeTab === 'student' ? 'bg-cyber-indigo/10' : activeTab === 'professor' ? 'bg-cyber-violet/10' : 'bg-cyber-amber/10'
      }`} />

      {/* Header back button */}
      <header className="absolute top-6 left-6 z-50">
        <button
          onClick={onBackToLanding}
          className="px-4 py-2 bg-white/5 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 shadow-inner"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Landing</span>
        </button>
      </header>

      {/* Login Portal Container */}
      <div className="w-full max-w-lg space-y-8 text-center animate-in fade-in zoom-in-95 duration-500 relative z-10">
        
        {/* Branding header */}
        <div className="space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyber-cyan via-cyber-indigo to-cyber-violet p-[1px] shadow-lg shadow-cyber-indigo/20">
            <div className="w-full h-full bg-[#030303] rounded-2xl flex items-center justify-center">
              <Cpu className={`w-6 h-6 transition-colors ${
                activeTab === 'student' ? 'text-cyber-cyan' : activeTab === 'professor' ? 'text-cyber-indigo' : 'text-cyber-rose'
              }`} />
            </div>
          </div>
          <h2 className="text-3xl font-display font-extrabold tracking-tight">
            CampusOS AI <span className="font-light text-slate-400">Portal</span>
          </h2>
          {/* Glowing database network connection badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/5 bg-black/40 text-[9px] font-mono select-none my-1">
            <span className={`w-1.5 h-1.5 rounded-full ${dbConnected ? 'bg-emerald-500 animate-pulse' : 'bg-cyber-amber animate-ping'}`} />
            <span className={dbConnected ? 'text-emerald-400' : 'text-cyber-amber'}>
              {dbConnected ? '🟢 Secured SQLite DB Connected' : '⚡ Sandbox Offline Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
            Select your academic interface dimension to verify biometric or cryptographic keys.
          </p>
        </div>

        {/* Portal role selector tabs */}
        <div className="p-1 glass-panel rounded-2xl flex gap-1 relative border border-white/5">
          <button
            onClick={() => setActiveTab('student')}
            className={`flex-1 py-3 text-xs font-semibold rounded-xl transition-all relative flex items-center justify-center gap-2 ${
              activeTab === 'student' 
                ? 'bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan font-bold shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Student Portal</span>
          </button>
          
          <button
            onClick={() => setActiveTab('professor')}
            className={`flex-1 py-3 text-xs font-semibold rounded-xl transition-all relative flex items-center justify-center gap-2 ${
              activeTab === 'professor' 
                ? 'bg-cyber-indigo/15 border border-cyber-indigo/30 text-cyber-indigo font-bold shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Faculty Portal</span>
          </button>

          <button
            onClick={() => setActiveTab('admin')}
            className={`flex-1 py-3 text-xs font-semibold rounded-xl transition-all relative flex items-center justify-center gap-2 ${
              activeTab === 'admin' 
                ? 'bg-cyber-rose/10 border border-cyber-rose/30 text-cyber-rose font-bold shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>Admin Console</span>
          </button>
        </div>

        {/* ========================================================
            PORTAL 1: STUDENT DIMENSION
           ======================================================== */}
        {activeTab === 'student' && (
          <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 text-left border border-white/10 shadow-2xl relative overflow-hidden transition-all duration-300">
            {/* Custom glowing badge */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyber-cyan/15 to-transparent blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <div>
                <span className="text-[9px] font-mono text-cyber-cyan uppercase tracking-widest block font-bold">Portal Access Node</span>
                <h3 className="text-lg font-bold font-display text-white">Student Matrix Log</h3>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-cyber-cyan animate-pulse" />
            </div>

            {/* Simulated Biometric Toggle */}
            <div className="space-y-4">
              
              {!useQr && !biometricVerified && (
                <div className="bg-black/40 border border-white/5 p-5 rounded-2xl flex flex-col items-center justify-center gap-4 text-center relative overflow-hidden">
                  
                  {isScanning ? (
                    <div className="flex flex-col items-center justify-center gap-4">
                      {/* Biometric circular HUD scanner */}
                      <div className="relative w-36 h-36 flex items-center justify-center border border-white/5 rounded-full">
                        <canvas ref={canvasRef} width="144" height="144" className="absolute inset-0 rounded-full" />
                        <Camera className="w-10 h-10 text-cyber-cyan animate-pulse z-10" />
                        <div className="absolute inset-2 border border-cyber-cyan/30 rounded-full animate-ping" style={{ animationDuration: '3s' }} />
                      </div>
                      
                      <div className="space-y-1.5">
                        <span className="text-xs font-mono text-cyber-cyan animate-pulse">{scanStatus}</span>
                        {/* Scanning progress bar */}
                        <div className="w-44 bg-white/5 h-1 rounded-full overflow-hidden border border-white/5">
                          <div className="h-full bg-cyber-cyan transition-all duration-300" style={{ width: `${scanProgress}%` }} />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-14 h-14 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/20 flex items-center justify-center text-cyber-cyan">
                        <Camera className="w-7 h-7" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-semibold text-white font-display">Fast-Lane Biometric Authenticator</h4>
                        <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                          Scan your holographic digital twin profile FaceID to verify access instantly.
                        </p>
                      </div>

                      <div className="w-full space-y-1.5 text-left">
                        <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Institutional ID / Username</label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyber-cyan/50" />
                          <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter username (e.g. alex_mercer)"
                            className="w-full pl-9 pr-3 py-2 bg-black/60 border border-white/10 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyber-cyan transition-colors"
                          />
                        </div>
                      </div>

                      <button
                        onClick={startBiometricScan}
                        className="px-5 py-2.5 bg-cyber-cyan hover:bg-cyber-cyan/90 text-black font-bold font-display text-xs rounded-xl shadow-lg shadow-cyber-cyan/20 transition-all hover:scale-[1.02] active:scale-[0.98] w-full cursor-pointer"
                      >
                        Simulate FaceID Verification
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* QR scanner bypass tab */}
              {useQr && !biometricVerified && (
                <div className="bg-black/40 border border-white/5 p-5 rounded-2xl flex flex-col items-center justify-center gap-4 text-center">
                  <div className="w-14 h-14 rounded-full bg-cyber-indigo/10 border border-cyber-indigo/20 flex items-center justify-center text-cyber-indigo">
                    <QrCode className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5 w-full">
                    <h4 className="text-sm font-semibold text-white font-display">Secure QR Token Uplink</h4>
                    <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                      Initialize student credentials ledger using a revolving visual QR certificate.
                    </p>
                    
                    {qrProgress > 0 && (
                      <div className="space-y-1.5 pt-2 max-w-xs mx-auto">
                        <span className="text-[10px] font-mono text-cyber-indigo block">Decoding Cryptographic QR: {qrProgress}%</span>
                        <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden border border-white/5">
                          <div className="h-full bg-cyber-indigo transition-all duration-300" style={{ width: `${qrProgress}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {qrProgress === 0 && (
                    <button
                      onClick={handleQrUpload}
                      className="px-5 py-2.5 bg-cyber-indigo hover:bg-cyber-violet text-white font-bold font-display text-xs rounded-xl shadow-lg shadow-cyber-indigo/20 transition-all w-full"
                    >
                      Authenticate Visual QR Token
                    </button>
                  )}
                </div>
              )}

              {/* Successful simulation scanner */}
              {biometricVerified && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 text-emerald-400 font-mono text-xs">
                  <Check className="w-5 h-5 shrink-0" />
                  <span>Access cryptographically authorized. Initializing Student Dashboard HUD...</span>
                </div>
              )}

              {/* Divider standard login */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-white/5"></div>
                <span className="flex-shrink mx-4 text-[9px] font-mono text-slate-500 uppercase tracking-widest">
                  {dbConnected ? 'Database Sign In or Enroll' : 'Or Traditional Access'}
                </span>
                <div className="flex-grow border-t border-white/5"></div>
              </div>

              {/* Database Sign In/Sign Up tab selector */}
              {dbConnected && (
                <div className="flex gap-1 p-0.5 bg-black/60 rounded-xl border border-white/5 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => { setIsSignUp(false); setAuthError(''); }}
                    className={`flex-1 py-2 rounded-lg transition-all capitalize ${!isSignUp ? 'bg-cyber-cyan text-black' : 'text-slate-400 hover:text-white'}`}
                  >
                    Institutional Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsSignUp(true); setAuthError(''); }}
                    className={`flex-1 py-2 rounded-lg transition-all capitalize ${isSignUp ? 'bg-cyber-cyan text-black' : 'text-slate-400 hover:text-white'}`}
                  >
                    Create student Profile
                  </button>
                </div>
              )}

              {authError && (
                <div className="p-3 bg-cyber-rose/10 border border-cyber-rose/20 text-cyber-rose text-[10px] rounded-xl leading-normal font-mono select-none">
                  ⚠️ Error: {authError}
                </div>
              )}

              {/* Registration / Creation Form */}
              {isSignUp && dbConnected ? (
                <form onSubmit={handleStudentRegister} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Alex Mercer"
                        required
                        value={signUpName}
                        onChange={(e) => setSignUpName(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-cyan focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Institutional ID</label>
                      <input
                        type="text"
                        placeholder="AM-302-CS"
                        required
                        value={signUpUsername}
                        onChange={(e) => setSignUpUsername(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-cyan focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Class Code</label>
                      <input
                        type="text"
                        placeholder="CS-302"
                        required
                        value={signUpClassCode}
                        onChange={(e) => setSignUpClassCode(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-cyan focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Access Passcode</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="password"
                        placeholder="••••••••••••"
                        required
                        value={signUpPassword}
                        onChange={(e) => setSignUpPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-cyan focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-cyber-cyan to-cyber-indigo text-black font-bold font-display text-xs rounded-xl shadow-lg shadow-cyber-cyan/10 transition-all flex items-center justify-center gap-1.5 hover:brightness-110"
                  >
                    <span>Create Profile & Authenticate</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                /* Traditional Credentials Form */
                <form onSubmit={handleStandardStudentLogin} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Student Institutional ID</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="e.g. AM-302-CS"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-cyan focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Security Access Passcode</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="password"
                        placeholder="••••••••••••"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-cyan focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyber-cyan text-white font-bold font-display text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Verify Student Credentials</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {/* Authentication alternative links */}
              <div className="text-center pt-2">
                <button
                  onClick={() => setUseQr(!useQr)}
                  className="text-[10px] font-mono text-slate-400 hover:text-cyber-cyan transition-colors"
                >
                  {useQr ? '← Switch to Biometric Scan' : 'Alternative: Authenticate via secure QR Token'}
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================
            PORTAL 2: PROFESSOR DIMENSION
           ======================================================== */}
        {activeTab === 'professor' && (
          <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 text-left border border-white/10 shadow-2xl relative overflow-hidden transition-all duration-300">
            {/* Custom glowing badge */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyber-indigo/15 to-transparent blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <div>
                <span className="text-[9px] font-mono text-cyber-indigo uppercase tracking-widest block font-bold">Faculty Rubric Hub</span>
                <h3 className="text-lg font-bold font-display text-white">Professor Verification</h3>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-cyber-indigo animate-pulse" />
            </div>

            {/* Database Sign In/Sign Up tab selector */}
            {dbConnected && (
              <div className="flex gap-1 p-0.5 bg-black/60 rounded-xl border border-white/5 text-[10px] font-bold mb-4">
                <button
                  type="button"
                  onClick={() => { setIsSignUp(false); setAuthError(''); }}
                  className={`flex-1 py-2 rounded-lg transition-all capitalize ${!isSignUp ? 'bg-cyber-indigo text-white shadow' : 'text-slate-400 hover:text-white'}`}
                >
                  Faculty Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setIsSignUp(true); setAuthError(''); }}
                  className={`flex-1 py-2 rounded-lg transition-all capitalize ${isSignUp ? 'bg-cyber-indigo text-white shadow' : 'text-slate-400 hover:text-white'}`}
                >
                  Enroll / Register
                </button>
              </div>
            )}

            {authError && (
              <div className="p-3 bg-cyber-rose/10 border border-cyber-rose/20 text-cyber-rose text-[10px] rounded-xl leading-normal font-mono mb-4 select-none">
                ⚠️ Error: {authError}
              </div>
            )}

            {/* Registration / Creation Form */}
            {isSignUp && dbConnected ? (
              <form onSubmit={handleProfessorRegister} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Dr. Helena Vance"
                      required
                      value={signUpName}
                      onChange={(e) => setSignUpName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-indigo focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Faculty Username</label>
                    <input
                      type="text"
                      placeholder="helena_vance"
                      required
                      value={signUpUsername}
                      onChange={(e) => setSignUpUsername(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-indigo focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Dept Code</label>
                    <input
                      type="text"
                      placeholder="CS-302"
                      required
                      value={signUpClassCode}
                      onChange={(e) => setSignUpClassCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-indigo focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Bloom key Passcode</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      placeholder="••••••••••••"
                      required
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-indigo focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                    />
                  </div>
                </div>

                {isKeyValidating ? (
                  <div className="py-3 bg-cyber-indigo/10 border border-cyber-indigo/20 rounded-xl text-center text-xs font-mono text-cyber-indigo animate-pulse flex items-center justify-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Enrolling faculty rubric node...</span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-cyber-indigo to-cyber-violet text-white font-bold font-display text-xs rounded-xl shadow-lg shadow-cyber-indigo/10 transition-all flex items-center justify-center gap-1.5 hover:brightness-110"
                  >
                    <span>Register Faculty Profile</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </form>
            ) : (
              /* Traditional credentials form */
              <form onSubmit={handleProfessorLogin} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Faculty Registrar Username</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. helena_vance"
                      required
                      value={facultyId}
                      onChange={(e) => setFacultyId(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-indigo focus:outline-none text-xs text-white placeholder-slate-600 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Bloom Cognitive Rubric Token</label>
                  <div className="relative">
                    <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      placeholder="e.g. BLOOM-TAXONOMY-••••"
                      required
                      value={bloomKey}
                      onChange={(e) => setBloomKey(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-cyber-indigo focus:outline-none text-xs text-white placeholder-slate-600 transition-colors font-mono"
                    />
                  </div>
                </div>

                {isKeyValidating ? (
                  <div className="py-3 bg-cyber-indigo/10 border border-cyber-indigo/20 rounded-xl text-center text-xs font-mono text-cyber-indigo animate-pulse flex items-center justify-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Validating cognitive rubric schema...</span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-cyber-indigo to-cyber-violet hover:brightness-110 text-white font-bold font-display text-xs rounded-xl shadow-lg shadow-cyber-indigo/25 transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Authorize Faculty Access</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </form>
            )}

              {/* Bypass/Mock injector trigger */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-white/5"></div>
                <span className="flex-shrink mx-4 text-[9px] font-mono text-slate-500 uppercase tracking-widest">Mock Sandbox Keys</span>
                <div className="flex-grow border-t border-white/5"></div>
              </div>

              <button
                type="button"
                onClick={injectBloomKey}
                className="w-full py-2.5 bg-white/5 border border-white/10 hover:border-cyber-indigo text-slate-300 hover:text-white text-xs font-mono rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyber-indigo animate-pulse" />
                <span>Inject Mock Faculty Rubric Token</span>
              </button>

          </div>
        )}

        {/* ========================================================
            PORTAL 3: ADMIN DIMENSION
           ======================================================== */}
        {activeTab === 'admin' && (
          <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 text-left border border-white/10 shadow-2xl relative overflow-hidden transition-all duration-300">
            {/* Custom glowing badge */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyber-rose/15 to-transparent blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <div>
                <span className="text-[9px] font-mono text-cyber-rose uppercase tracking-widest block font-bold">Core Cyber Grid</span>
                <h3 className="text-lg font-bold font-display text-white">Administrator Terminal</h3>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-cyber-rose animate-pulse" />
            </div>

            {/* Terminal Command Prompt emulator */}
            <div className="space-y-4">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Root Shell Command Interface</span>
              
              <div className="bg-black/80 border border-white/5 rounded-2xl p-4 h-48 overflow-y-auto font-mono text-[11px] text-cyber-rose space-y-1.5 scrollbar-thin select-all">
                {terminalLogs.map((log, index) => (
                  <div key={index} className="leading-relaxed">
                    {log.startsWith('guest@') ? (
                      <span>{log}</span>
                    ) : (
                      <span className="text-slate-300">{log}</span>
                    )}
                  </div>
                ))}
                <div ref={terminalEndRef} />
              </div>

              {/* Terminal command input */}
              <form onSubmit={handleTerminalSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyber-rose" />
                  <input
                    type="text"
                    required
                    placeholder="Type command here (e.g. 'help', 'auth --root')..."
                    value={terminalInput}
                    onChange={(e) => setTerminalInput(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-black border border-white/10 rounded-xl focus:border-cyber-rose focus:outline-none text-xs text-cyber-rose font-mono placeholder-slate-700"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyber-rose hover:bg-cyber-rose/90 text-white font-bold font-display text-xs rounded-xl transition-colors"
                >
                  Run
                </button>
              </form>

              {/* Alternative Token bypass button */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-white/5"></div>
                <span className="flex-shrink mx-4 text-[9px] font-mono text-slate-500 uppercase tracking-widest">Quantum Bypass</span>
                <div className="flex-grow border-t border-white/5"></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setTerminalInput('auth --root');
                    setTerminalLogs(prev => [...prev, "Command queued: 'auth --root'. Press 'Run' or click below to inject."]);
                  }}
                  className="py-2.5 bg-white/5 border border-white/10 hover:border-cyber-rose text-slate-300 hover:text-white text-xs font-mono rounded-xl transition-all"
                >
                  auth --root
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTerminalInput('inject --token');
                    setTerminalLogs(prev => [...prev, "Command queued: 'inject --token'."]);
                  }}
                  className="py-2.5 bg-white/5 border border-white/10 hover:border-cyber-rose text-slate-300 hover:text-white text-xs font-mono rounded-xl transition-all"
                >
                  inject --token
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
