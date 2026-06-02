import { useState, useEffect } from 'react';
import { Cpu } from 'lucide-react';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import CyberBackground from './components/CyberBackground';
import DashboardLayout from './components/DashboardLayout';
import AcademicDigitalTwin from './components/AcademicDigitalTwin';
import AttendanceSystem from './components/AttendanceSystem';
import NoteGenerator from './components/NoteGenerator';
import AssignmentEvaluator from './components/AssignmentEvaluator';
import ExamGenerator from './components/ExamGenerator';
import AdminConsole from './components/AdminConsole';
import { startConnectionWatchdog, api } from './services/api';

export default function App() {
  const [screen, setScreen] = useState<'landing' | 'login' | 'dashboard'>('landing');
  const [userRole, setUserRole] = useState<'student' | 'professor' | 'admin'>('student');
  const [activeTab, setActiveTab] = useState<string>('twin');

  // Seed student database / state
  const [studentData, setStudentData] = useState<any>({
    name: 'Alex Mercer',
    classCode: 'CS-302',
    tier: 'free',
    twin: {
      gpaProjection: '3.62',
      placementScore: 78,
      targetGpa: 3.85,
      backlogProbability: 4,
      skillGaps: ['Distributed Systems', 'Cloud Infrastructure']
    },
    attendance: {
      overall: 85,
      attendedClasses: 17,
      totalClasses: 20
    }
  });

  // Start SQLite Connection Watchdog
  useEffect(() => {
    startConnectionWatchdog();
  }, []);

  // Fetch Student data from database on login/sync
  const fetchStudentDataFromDb = async () => {
    try {
      const userId = localStorage.getItem('campusos_user_id');
      let userProfile: any = null;
      if (userId) {
        userProfile = await api.auth.getSession(userId);
      }

      const twin = await api.twin.get(studentData.twin);
      const logs = await api.attendance.getAll([]);
      
      const attended = logs.filter((l: any) => l.status === 'Verified Present').length;
      
      setStudentData((prev: any) => ({
        ...prev,
        name: userProfile?.name || prev.name,
        classCode: userProfile?.class_code || prev.classCode,
        tier: userProfile?.tier || prev.tier || 'free',
        twin: {
          gpaProjection: twin.gpa_projection !== undefined ? twin.gpa_projection.toString() : prev.twin.gpaProjection,
          placementScore: twin.placement_score !== undefined ? twin.placement_score : prev.twin.placementScore,
          targetGpa: twin.target_gpa !== undefined ? twin.target_gpa : prev.twin.targetGpa,
          backlogProbability: twin.backlog_probability !== undefined ? twin.backlog_probability : prev.twin.backlogProbability,
          skillGaps: twin.skill_gaps || prev.twin.skillGaps
        },
        attendance: {
          overall: logs.length > 0 ? Math.round((attended / logs.length) * 100) : prev.attendance.overall,
          attendedClasses: attended > 0 ? attended : prev.attendance.attendedClasses,
          totalClasses: logs.length > 0 ? logs.length : prev.attendance.totalClasses
        }
      }));
    } catch (err) {
      console.warn('Failed to load DB student data. Sandbox mode active:', err);
    }
  };

  const [isSynchronizing, setIsSynchronizing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncLog, setSyncLog] = useState('');

  const enterPlatform = () => {
    setScreen('login');
  };

  const handleLoginSuccess = (selectedRole: 'student' | 'professor' | 'admin') => {
    setUserRole(selectedRole);
    setIsSynchronizing(true);
    setSyncProgress(0);

    const roleLogs = {
      student: [
        'Initiating student biometric signature validation...',
        'Mapping multi-vector Student Twin neural projection models...',
        'Calibrating deep LSTM semester GPA hazard algorithms...',
        'Syncing secure biometric attendance ledger databases...',
        'Biometric cryptographic authorization keys verified!',
        'Student Dashboard Interface online. Launching HUD...'
      ],
      professor: [
        'Verifying faculty registrar credentials schema...',
        'Connecting Bloom taxonomy cognitive models to system validators...',
        'Synchronizing Advanced Syllabus Exam parameter seeds...',
        'Distributed systems course authorization keys cleared!',
        'Access granted. Booting Professor Rubrics HUD...'
      ],
      admin: [
        'Establishing high-security quantum command shield bypass link...',
        'Opening root administrator WebSocket frames on core node...',
        'Decrypting risk interceptor student metrics and warning logs...',
        'Root credentials integrity verification check OK.',
        'Access cleared. Redirecting to Admin Command Center HUD...'
      ]
    };

    const logs = roleLogs[selectedRole];

    let currentLog = 0;
    const interval = setInterval(() => {
      currentLog++;
      if (currentLog < logs.length) {
        setSyncLog(logs[currentLog]);
        setSyncProgress((prev) => prev + 20);
      } else {
        clearInterval(interval);
        setSyncProgress(100);
        setTimeout(async () => {
          if (selectedRole === 'student') {
            await fetchStudentDataFromDb();
            setActiveTab('twin');
          } else if (selectedRole === 'professor') {
            setActiveTab('exams');
          } else {
            setActiveTab('admin');
          }
          setScreen('dashboard');
          setIsSynchronizing(false);
        }, 600);
      }
    }, 400);
    setSyncLog(logs[0]);
  };

  const logoutToLanding = () => {
    setScreen('landing');
  };

  const getSyncTheme = () => {
    switch (userRole) {
      case 'professor':
        return {
          sub: 'FACULTY NETWORK ATTACHING',
          title: 'Configuring Rubric Databases',
          color: 'from-cyber-indigo/20 to-cyber-violet/20 border-cyber-indigo/50',
          bar: 'from-cyber-indigo via-cyber-violet to-purple-500',
          textColor: 'text-cyber-indigo',
          iconColor: 'text-cyber-indigo'
        };
      case 'admin':
        return {
          sub: 'BYPASS MATRIX ESTABLISHED',
          title: 'Calibrating Command Center HUD',
          color: 'from-cyber-rose/20 to-cyber-amber/20 border-cyber-rose/50',
          bar: 'from-cyber-rose via-cyber-amber to-red-500',
          textColor: 'text-cyber-rose',
          iconColor: 'text-cyber-rose'
        };
      default:
        return {
          sub: 'NEURAL LINK INITIATED',
          title: 'Syncing Student Twin Model',
          color: 'from-cyber-cyan/20 to-cyber-indigo/20 border-cyber-cyan/50',
          bar: 'from-cyber-cyan via-cyber-indigo to-cyber-violet',
          textColor: 'text-cyber-cyan',
          iconColor: 'text-cyber-cyan'
        };
    }
  };

  const syncTheme = getSyncTheme();

  return (
    <div className="min-h-screen bg-[#030303] text-white relative">
      <CyberBackground role={screen === 'landing' ? 'landing' : userRole} />
      <div className="relative z-10">
        {screen === 'landing' ? (
          <LandingPage onEnterPlatform={enterPlatform} />
        ) : screen === 'login' ? (
          <LoginPage 
            onLoginSuccess={handleLoginSuccess}
            onBackToLanding={logoutToLanding}
          />
        ) : (
          <DashboardLayout
            userRole={userRole}
            setUserRole={setUserRole}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            studentData={studentData}
            setStudentData={setStudentData}
            onLogout={logoutToLanding}
          >
            {/* Active view renderer */}
            {activeTab === 'twin' && userRole === 'student' && (
              <AcademicDigitalTwin studentData={studentData} setStudentData={setStudentData} />
            )}
            {activeTab === 'attendance' && userRole === 'student' && (
              <AttendanceSystem studentData={studentData} setStudentData={setStudentData} />
            )}
            {activeTab === 'notes' && userRole === 'student' && (
              <NoteGenerator studentData={studentData} setStudentData={setStudentData} />
            )}
            {activeTab === 'evaluation' && userRole === 'student' && (
              <AssignmentEvaluator studentData={studentData} />
            )}
            {activeTab === 'exams' && userRole === 'professor' && (
              <ExamGenerator />
            )}
            {activeTab === 'admin' && userRole === 'admin' && (
              <AdminConsole />
            )}
          </DashboardLayout>
        )}
      </div>

      {isSynchronizing && (
        <div className="fixed inset-0 bg-[#030303]/96 backdrop-blur-2xl z-[99999] flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-300">
          {/* Cyber Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(6,182,212,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.02)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
          
          {/* Concentric Rotating Scanner Rings */}
          <div className="relative w-48 h-48 flex items-center justify-center">
            <div className="absolute inset-0 border border-dashed border-cyber-cyan/30 rounded-full animate-spin-slow" />
            <div className="absolute inset-4 border border-cyber-indigo/40 rounded-full animate-spin-slow" style={{ animationDirection: 'reverse', animationDuration: '8s' }} />
            <div className="absolute inset-8 border border-cyber-violet/50 rounded-full animate-pulse" />
            <div className="absolute inset-12 border border-white/5 rounded-full" />
            
            {/* Center Pulsing Twin Logo */}
            <div className={`w-16 h-16 rounded-full bg-gradient-to-tr ${syncTheme.color} border flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.2)] animate-pulse`}>
              <Cpu className={`w-8 h-8 ${syncTheme.iconColor} animate-bounce`} />
            </div>

            {/* Glowing sweep scanner bar */}
            <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-cyber-cyan to-transparent animate-pulse" />
          </div>

          {/* Telemetry readouts */}
          <div className="text-center space-y-4 max-w-md px-6">
            <div className="space-y-1">
              <span className={`text-[10px] font-mono ${syncTheme.textColor} uppercase tracking-widest block animate-pulse`}>
                {syncTheme.sub}
              </span>
              <h2 className="text-lg font-bold font-display text-white tracking-wide">
                {syncTheme.title}
              </h2>
            </div>
            
            {/* Progress bar */}
            <div className="w-64 bg-white/5 h-1.5 rounded-full mx-auto overflow-hidden border border-white/5 relative">
              <div 
                className={`h-full bg-gradient-to-r ${syncTheme.bar} transition-all duration-300 shadow-[0_0_10px_rgba(99,102,241,0.3)]`} 
                style={{ width: `${syncProgress}%` }}
              />
            </div>

            {/* Output log */}
            <div className="min-h-[40px] flex items-center justify-center">
              <p className="text-[10px] font-mono text-slate-400 animate-pulse bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                {syncLog}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
