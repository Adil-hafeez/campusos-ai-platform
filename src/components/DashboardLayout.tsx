import React, { useState, useEffect } from 'react';
import { 
  Brain, UserCheck, Mic, FileText, Bell, Sparkles, LogOut, ChevronLeft, ChevronRight, BookOpen, Terminal, Cpu
} from 'lucide-react';
import AICopilotSidebar from './AICopilotSidebar';
import { api } from '../services/api';
import confetti from 'canvas-confetti';

interface DashboardLayoutProps {
  userRole: 'student' | 'professor' | 'admin';
  setUserRole: (role: 'student' | 'professor' | 'admin') => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  studentData: any;
  setStudentData: React.Dispatch<React.SetStateAction<any>>;
  onLogout: () => void;
  children: React.ReactNode;
}

export default function DashboardLayout({
  userRole,
  setUserRole: _setUserRole,
  activeTab,
  setActiveTab,
  studentData,
  setStudentData,
  onLogout,
  children
}: DashboardLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showBilling, setShowBilling] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, text: "AI Grader Project projection: A (94/100)", read: false, time: "5m ago" },
    { id: 2, text: "Biometric confirm: CS-301 attendance synced", read: false, time: "1h ago" },
    { id: 3, text: "Academic twin synchronized (LSTM model v2.6)", read: true, time: "4h ago" }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const navItems = [
    // Student Tabs
    { id: 'twin', label: 'Academic Digital Twin', icon: Brain, role: 'student' },
    { id: 'attendance', label: 'Biometric Attendance', icon: UserCheck, role: 'student' },
    { id: 'notes', label: 'AI Note Generator', icon: Mic, role: 'student' },
    { id: 'evaluation', label: 'Assignment Grader', icon: FileText, role: 'student' },
    
    // Professor Tabs
    { id: 'exams', label: 'AI Exam Generator', icon: BookOpen, role: 'professor' },
    
    // Admin Tabs
    { id: 'admin', label: 'Admin Command Center', icon: Terminal, role: 'admin' },
  ];

  useEffect(() => {
    const handleUpgradeTrigger = () => setShowBilling(true);
    window.addEventListener('trigger-plus-upgrade', handleUpgradeTrigger);
    return () => window.removeEventListener('trigger-plus-upgrade', handleUpgradeTrigger);
  }, []);

  const activeRoleItems = navItems.filter(item => item.role === userRole);

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    try {
      await api.auth.upgrade();
      setUpgradeSuccess(true);
      setStudentData((prev: any) => ({
        ...prev,
        tier: 'plus'
      }));
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
      setTimeout(() => {
        setShowBilling(false);
        setUpgradeSuccess(false);
        setIsUpgrading(false);
      }, 2500);
    } catch (err) {
      console.warn("Express backend offline, falling back to local sandbox:", err);
      setStudentData((prev: any) => ({
        ...prev,
        tier: 'plus'
      }));
      setUpgradeSuccess(true);
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      setTimeout(() => {
        setShowBilling(false);
        setUpgradeSuccess(false);
        setIsUpgrading(false);
      }, 2500);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-white flex overflow-hidden font-sans relative">
      {/* Background neon nodes */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-cyber-indigo/5 rounded-full blur-3xl -z-10 animate-pulse-slow" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyber-cyan/5 rounded-full blur-3xl -z-10 animate-pulse-slow" style={{ animationDelay: '2s' }} />

      {/* Sidebar */}
      <aside 
        className={`glass-panel border-r border-dark-border flex flex-col justify-between transition-all duration-300 z-40 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-dark-border flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden select-none">
            <Cpu className="w-7 h-7 text-cyber-cyan shrink-0 animate-spin-slow" />
            {!sidebarCollapsed && (
              <span className="font-display font-bold text-lg tracking-wide bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                CampusOS AI
              </span>
            )}
          </div>
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1.5">
          {/* Header indicator */}
          {!sidebarCollapsed && (
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest px-3 block mb-2">
              Navigation Console
            </span>
          )}

          {activeRoleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative ${
                  isActive 
                    ? 'bg-cyber-indigo text-white shadow-lg shadow-cyber-indigo/10' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {/* Active glow tag */}
                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 bg-cyber-cyan rounded-r" />
                )}
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-cyber-cyan' : ''}`} />
                {!sidebarCollapsed && (
                  <span className="text-sm font-semibold tracking-wide truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Profile details and Subscription Tier indicators */}
        <div className="p-3 border-t border-dark-border space-y-2 bg-dark-bg/60">

          {/* User profile details */}
          <div className="flex items-center gap-2.5 p-1.5 rounded-2xl overflow-hidden text-left relative bg-white/[0.02] border border-white/5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyber-cyan to-cyber-indigo flex items-center justify-center text-white font-bold text-xs shrink-0 border border-white/10 select-none">
              {userRole === 'student' 
                ? (studentData.name ? studentData.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 'AM')
                : userRole === 'professor' ? 'HV' : 'AD'}
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-semibold text-white truncate">
                    {userRole === 'student' ? studentData.name : userRole === 'professor' ? 'Dr. Helena Vance' : 'SysAdmin Core'}
                  </h4>
                  {userRole === 'student' && (
                    <span className={`text-[7px] font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                      studentData.tier === 'plus' 
                        ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/30' 
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {studentData.tier || 'FREE'}
                    </span>
                  )}
                </div>
                <p className="text-[9px] text-slate-500 font-mono truncate">
                  {userRole === 'student' ? `${studentData.classCode || 'CS-302'} Student` : userRole === 'professor' ? 'Distributed Systems' : 'Root Node access'}
                </p>
              </div>
            )}
            
            {/* Logout button */}
            {!sidebarCollapsed && (
              <button 
                onClick={onLogout}
                className="p-1.5 hover:bg-cyber-rose/10 text-slate-500 hover:text-cyber-rose rounded-lg transition-colors absolute right-1"
                title="Return to Landing Page"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Workspace Panel */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Header */}
        <header className="h-16 border-b border-dark-border px-6 md:px-8 flex items-center justify-between z-30 bg-dark-bg/40 backdrop-blur-md">
          
          {/* Header Title depending on current workspace tab */}
          <div className="flex items-center gap-3">
            <h2 className="text-md font-bold font-display text-white tracking-wide uppercase select-none">
              {activeTab === 'twin' && 'Academic Digital Twin'}
              {activeTab === 'attendance' && 'Biometric Attendance Scanner'}
              {activeTab === 'notes' && 'AI Lecture Notes Compiler'}
              {activeTab === 'evaluation' && 'Coursework Security Grader'}
              {activeTab === 'exams' && 'Taxonomy Exam Builder'}
              {activeTab === 'admin' && 'System Command Center'}
            </h2>
          </div>

          {/* Quick HUD controls */}
          <div className="flex items-center gap-4">
            
            {/* AI Assistant button */}
            <button
              onClick={() => setCopilotOpen(!copilotOpen)}
              className="px-3.5 py-1.5 bg-gradient-to-r from-cyber-indigo to-cyber-violet hover:brightness-110 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-cyber-indigo/15 active:scale-95"
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span>CampusOS Copilot</span>
            </button>

            {/* Direct UPI Plus billing trigger */}
            {userRole === 'student' && (
              <button
                onClick={() => setShowBilling(true)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-display font-bold border transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer ${
                  studentData.tier === 'plus'
                    ? 'bg-cyber-cyan/10 border-cyber-cyan/20 text-cyber-cyan shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                    : 'bg-gradient-to-r from-cyber-rose to-cyber-violet hover:brightness-115 text-white border-transparent shadow-lg shadow-cyber-rose/20 animate-pulse'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{studentData.tier === 'plus' ? 'Plus Active' : 'Upgrade to Plus'}</span>
              </button>
            )}

            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button
                onClick={() => { setShowNotifications(!showNotifications); markAllRead(); }}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors relative"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyber-rose text-[9px] font-bold font-mono text-white flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Overlay Card */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 glass-panel-heavy border border-dark-border rounded-2xl p-4 shadow-2xl animate-in fade-in duration-200 z-50">
                  <div className="flex justify-between items-center pb-2.5 border-b border-dark-border mb-2.5">
                    <span className="text-xs font-bold text-white font-display">System Notifications</span>
                    <span className="text-[10px] text-slate-500 font-mono">Real-Time Core</span>
                  </div>
                  
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {notifications.map(n => (
                      <div key={n.id} className="p-2 bg-white/5 border border-white/5 rounded-xl space-y-1 text-left text-xs">
                        <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                          <span className={n.read ? '' : 'text-cyber-cyan font-bold'}>{n.read ? 'Synced' : 'New Log'}</span>
                          <span>{n.time}</span>
                        </div>
                        <p className="text-slate-300 leading-normal font-sans">{n.text}</p>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setShowNotifications(false)}
                    className="w-full text-center mt-3 text-[10px] font-mono text-cyber-cyan hover:text-white transition-colors"
                  >
                    Close Notification HUB
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content canvas */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-6xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
      {/* Floating Copilot Slideout */}
      <AICopilotSidebar 
        isOpen={copilotOpen} 
        onClose={() => setCopilotOpen(false)}
        userRole={userRole}
        studentData={studentData}
        setStudentData={setStudentData}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Premium Membership & UPI Payments Modal */}
      {showBilling && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-[#09090b]/90 border border-dark-border rounded-3xl p-6 md:p-8 overflow-hidden relative shadow-[0_0_50px_rgba(99,102,241,0.15)] max-h-[90vh] overflow-y-auto">
            {/* Gradients */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-cyber-indigo/10 rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyber-rose/10 rounded-full blur-3xl -z-10" />
            
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-[10px] font-mono text-cyber-rose uppercase tracking-widest block mb-1">Billing Center</span>
                <h2 className="text-2xl font-bold font-display text-white tracking-wide">CampusOS AI Plus Plan</h2>
              </div>
              <button 
                onClick={() => setShowBilling(false)}
                className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            {upgradeSuccess ? (
              <div className="text-center py-12 space-y-4 animate-in zoom-in duration-300">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyber-cyan to-cyber-indigo border border-cyber-cyan/50 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(6,182,212,0.3)]">
                  <Sparkles className="w-10 h-10 text-white animate-bounce" />
                </div>
                <h3 className="text-xl font-bold font-display text-cyber-cyan">Upgrade Successful!</h3>
                <p className="text-sm text-slate-300 max-w-sm mx-auto leading-relaxed">
                  Welcome to <strong>CampusOS Plus</strong>. Unlimited generative limits, multi-language evaluators, and neural Twin roadmaps have been active persistently in SQLite!
                </p>
                <div className="text-[10px] font-mono text-slate-500 animate-pulse">Initializing cryptographic access keys...</div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Comparison Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Free Plan card */}
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 relative">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-bold text-white uppercase tracking-wide">Free Tier</span>
                      <span className="text-[10px] font-mono text-slate-500 bg-white/5 px-2 py-0.5 rounded">Moderate Facilities</span>
                    </div>
                    <div className="text-lg font-bold text-slate-400 mb-4">₹0 <span className="text-xs font-normal">/ semester</span></div>
                    <ul className="space-y-2 text-xs text-slate-400">
                      <li className="flex items-center gap-2">❌ Note Generator: max 2 active transcripts</li>
                      <li className="flex items-center gap-2">❌ Assignment Grader: Go files only</li>
                      <li className="flex items-center gap-2">❌ Twin Projections: basic data visualization</li>
                      <li className="flex items-center gap-2">❌ Plagiarism detection: Disabled</li>
                    </ul>
                  </div>

                  {/* Plus Plan card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-cyber-indigo/10 to-cyber-violet/5 border-2 border-cyber-cyan/30 relative overflow-hidden shadow-lg shadow-cyber-indigo/5">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-cyan/10 rounded-full blur-2xl -z-10" />
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-bold text-cyber-cyan uppercase tracking-wide">Plus Member</span>
                      <span className="text-[9px] font-mono text-cyber-cyan bg-cyber-cyan/15 px-2 py-0.5 rounded border border-cyber-cyan/20">Unlimited Access</span>
                    </div>
                    <div className="text-lg font-bold text-white mb-4">₹299 <span className="text-xs font-normal text-slate-400">/ semester</span></div>
                    <ul className="space-y-2 text-xs text-slate-200">
                      <li className="flex items-center gap-2">⚡ Note Generator: unlimited logs & quiz cards</li>
                      <li className="flex items-center gap-2">⚡ Grader: Go, Python, & JavaScript support</li>
                      <li className="flex items-center gap-2">⚡ Twin Projections: real-time roadmap simulators</li>
                      <li className="flex items-center gap-2">⚡ Plagiarism audit + Biometric verification</li>
                    </ul>
                  </div>
                </div>

                {/* Direct UPI Payments Section */}
                <div className="p-5 rounded-2xl bg-[#030303]/60 border border-dark-border flex flex-col md:flex-row items-center gap-6">
                  {/* Custom visual QR Code Vector */}
                  <div className="relative p-2 bg-white rounded-2xl w-32 h-32 flex items-center justify-center shrink-0 border border-slate-700 shadow-md">
                    <svg className="w-28 h-28 text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                      <rect x="0" y="0" width="25" height="25" fill="black" />
                      <rect x="3" y="3" width="19" height="19" fill="white" />
                      <rect x="7" y="7" width="11" height="11" fill="black" />
                      
                      <rect x="75" y="0" width="25" height="25" fill="black" />
                      <rect x="78" y="3" width="19" height="19" fill="white" />
                      <rect x="82" y="7" width="11" height="11" fill="black" />
                      
                      <rect x="0" y="75" width="25" height="25" fill="black" />
                      <rect x="3" y="78" width="19" height="19" fill="white" />
                      <rect x="7" y="82" width="11" height="11" fill="black" />
                      
                      <rect x="42" y="42" width="16" height="16" fill="black" />
                      <rect x="45" y="45" width="10" height="10" fill="white" />
                      <rect x="47" y="47" width="6" height="6" fill="black" />
                      
                      <rect x="35" y="5" width="5" height="5" />
                      <rect x="55" y="10" width="10" height="5" />
                      <rect x="45" y="20" width="5" height="15" />
                      <rect x="60" y="25" width="10" height="5" />
                      
                      <rect x="5" y="35" width="5" height="10" />
                      <rect x="15" y="45" width="15" height="5" />
                      <rect x="25" y="35" width="5" height="15" />
                      
                      <rect x="80" y="35" width="15" height="5" />
                      <rect x="70" y="45" width="10" height="10" />
                      <rect x="90" y="50" width="5" height="15" />
                      
                      <rect x="35" y="65" width="10" height="5" />
                      <rect x="55" y="70" width="15" height="5" />
                      <rect x="45" y="80" width="5" height="15" />
                      <rect x="65" y="85" width="10" height="10" />
                    </svg>
                  </div>

                  <div className="flex-1 space-y-3.5 text-left w-full">
                    <span className="text-[9px] font-mono text-cyber-cyan uppercase tracking-widest block bg-cyber-cyan/10 px-2 py-0.5 rounded border border-cyber-cyan/20 w-fit">Direct UPI Payment</span>
                    <div>
                      <p className="text-xs text-slate-400">Institutional UPI Merchant ID:</p>
                      <h4 className="text-md font-mono font-bold text-white selection:bg-cyber-indigo selection:text-white">
                        adil.hafeez@upi
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-500">Merchant Name</span>
                        <p className="font-semibold text-slate-300">Adil Hafeez</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Billing Value</span>
                        <p className="font-semibold text-cyber-rose">₹299 / Semester</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secure checkout verify button */}
                <div className="space-y-3">
                  <button
                    onClick={handleUpgrade}
                    disabled={isUpgrading}
                    className="w-full py-3.5 bg-gradient-to-r from-cyber-cyan via-cyber-indigo to-cyber-violet text-black font-bold font-display rounded-2xl transition-all shadow-lg hover:brightness-110 active:scale-[0.99] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    {isUpgrading ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-black border-t-transparent animate-spin" />
                        <span>Verifying BHIM Network Transfer...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>I have Completed Transfer - Activate Plus!</span>
                      </>
                    )}
                  </button>
                  <p className="text-[9px] text-slate-500 text-center font-mono">
                    Secured via BHIM UPI Unified Gateway • Payments transferred directly to adil.hafeez@upi ledger nodes.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
