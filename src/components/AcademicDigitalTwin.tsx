import { useState } from 'react';
import { Brain, Award, Zap, ShieldAlert, Cpu, TrendingUp } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import confetti from 'canvas-confetti';
import { api } from '../services/api';

interface AcademicDigitalTwinProps {
  studentData: any;
  setStudentData: React.Dispatch<React.SetStateAction<any>>;
}

export default function AcademicDigitalTwin({ studentData, setStudentData }: AcademicDigitalTwinProps) {
  const [studyHours, setStudyHours] = useState(12);
  const [activeTab, setActiveTab] = useState<'twin' | 'skills' | 'trajectory'>('twin');
  
  // Custom Hologram Controllers
  const [syncFreq, setSyncFreq] = useState(2); // Speed scaling coefficient (1-5)
  const [laserSpeed, setLaserSpeed] = useState(4); // Duration in seconds (2s - 8s)
  const [nodeScale, setNodeScale] = useState(4.5); // Node radius size (2px - 8px)

  const [roadmapStatus, setRoadmapStatus] = useState<Record<string, 'todo' | 'enrolled' | 'done'>>({
    'aws': 'todo',
    'sysdesign': 'todo',
    'quants': 'todo'
  });

  // Quiz Modal States
  const [activeQuizId, setActiveQuizId] = useState<'aws' | 'sysdesign' | 'quants' | null>(null);
  const [quizStep, setQuizStep] = useState(0);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);

  const quizzes = {
    aws: {
      title: "AWS Certification Quiz",
      questions: [
        { q: "Which AWS compute service executes serverless background functions?", options: ["EC2", "ECS", "Lambda", "Lightsail"], correct: 2 },
        { q: "What acts as a virtual host-level firewall controlling network port traffic?", options: ["IAM Roles", "Security Groups", "NACLs", "VPC Router"], correct: 1 }
      ]
    },
    sysdesign: {
      title: "System Design Verification",
      questions: [
        { q: "Which consensus protocol dynamically maintains multi-replica state alignment?", options: ["Paxos / Raft", "Consistent Hashing", "Bloom Filter", "Gossip Protocols"], correct: 0 },
        { q: "What does horizontal database sharding achieve?", options: ["Higher single-core RAM limits", "Distributed row partitioning across shards", "Secondary column index locks", "ACID transactional rollbacks"], correct: 1 }
      ]
    },
    quants: {
      title: "Quantitative Foundations Quiz",
      questions: [
        { q: "A process error rate falls by 75%, then climbs by 20% from that point. What is the final error rate compared to original?", options: ["30%", "20%", "40%", "10%"], correct: 0 },
        { q: "Find the next logical node in the sequence: 3, 7, 15, 31, ...", options: ["45", "58", "63", "90"], correct: 2 }
      ]
    }
  };

  const syncDigitalTwinToDb = async (hours: number) => {
    try {
      const gpa = Math.min(3.98, Math.max(2.95, 3.1 + (hours * 0.045)));
      const risk = Math.max(1, Math.min(45, Math.round(35 - (hours * 2.2))));
      const readiness = Math.min(99, Math.round(55 + (hours * 2.0)));
      
      setStudentData((prev: any) => ({
        ...prev,
        twin: {
          ...prev.twin,
          gpaProjection: gpa.toFixed(2),
          placementScore: readiness,
          backlogProbability: risk
        }
      }));

      await api.twin.update({
        gpa_projection: gpa,
        placement_score: readiness,
        target_gpa: studentData?.twin?.targetGpa || 3.85,
        backlog_probability: risk,
        skill_gaps: studentData?.twin?.skillGaps || ['Distributed Systems', 'Cloud Infrastructure']
      }, studentData?.twin);
    } catch (err) {
      console.warn('Failed to sync digital twin to DB:', err);
    }
  };

  // Calculate dynamic GPA projection based on study hours
  const projectedGPA = Math.min(3.98, Math.max(2.95, 3.1 + (studyHours * 0.045))).toFixed(2);
  const projectedRisk = Math.max(1, Math.min(45, Math.round(35 - (studyHours * 2.2))));
  const projectedReadiness = Math.min(99, Math.round(55 + (studyHours * 2.0)));

  // Core skills data for Radar
  const skillData = [
    { subject: 'Data Structures', current: 90, benchmark: 85, fullMark: 100 },
    { subject: 'Distributed Systems', current: 48, benchmark: 75, fullMark: 100 },
    { subject: 'Database Design', current: 82, benchmark: 80, fullMark: 100 },
    { subject: 'Algorithms Design', current: 88, benchmark: 85, fullMark: 100 },
    { subject: 'Cloud Infrastructure', current: 55, benchmark: 70, fullMark: 100 },
    { subject: 'System Design', current: 62, benchmark: 80, fullMark: 100 },
  ];

  // Job readiness trend
  const trendData = [
    { sem: 'Sem 1', rating: 48 },
    { sem: 'Sem 2', rating: 55 },
    { sem: 'Sem 3', rating: 62 },
    { sem: 'Sem 4', rating: 71 },
    { sem: 'Sem 5', rating: projectedReadiness },
  ];

  const handleEnroll = (id: string, name: string) => {
    if (roadmapStatus[id] === 'done') return;
    console.log(`Enrolling in roadmap node: ${name}`);
    if (roadmapStatus[id] === 'todo') {
      setRoadmapStatus((prev: any) => ({ ...prev, [id]: 'enrolled' }));
      // Temporarily raise readiness
      setStudentData((prev: any) => ({
        ...prev,
        twin: {
          ...prev.twin,
          placementScore: Math.min(100, prev.twin.placementScore + 4)
        }
      }));
      
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#06b6d4', '#6366f1', '#10b981']
      });
    } else if (roadmapStatus[id] === 'enrolled') {
      // Open the interactive Quiz Modal
      setActiveQuizId(id as any);
      setQuizStep(0);
      setSelectedAns(null);
      setQuizScore(0);
      setQuizComplete(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-40 bg-gradient-to-br from-cyber-cyan/10 to-cyber-indigo/5 blur-3xl -z-10" />
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-widest text-cyber-cyan bg-cyber-cyan/10 rounded-full border border-cyber-cyan/20">Active Node</span>
            <span className="text-slate-400 font-mono text-xs">• Twin Sync Code: 9x84F_M</span>
          </div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-white">Academic Digital Twin Projection</h1>
          <p className="text-sm text-slate-400">Your autonomous neural student profile. Live analytics simulation maps placement risks, certifications, and grades.</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
            <Brain className="w-6 h-6 text-cyber-cyan" />
            <div>
              <span className="text-[10px] block text-slate-500 font-mono">Neural Fidelity</span>
              <span className="text-sm font-semibold font-display text-white">98.4% Synchronized</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column - Holographic Visualizer */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col items-center justify-between min-h-[520px] relative overflow-hidden">
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-cyber-cyan animate-pulse" />
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Holographic Projection</span>
          </div>

          {/* Avatar Area */}
          <div className="relative w-60 h-60 my-4 flex items-center justify-center">
            <div className="absolute inset-0 bg-cyber-cyan/5 rounded-full blur-2xl animate-pulse-slow" />
            <div className="absolute w-44 h-44 bg-cyber-indigo/5 rounded-full blur-xl animate-float" />
            
            {/* Spinning Rings with Sync Frequency Bind */}
            <div className="absolute w-52 h-52 border border-dashed border-cyber-cyan/25 rounded-full animate-spin-slow" style={{ animationDuration: `${20 / syncFreq}s` }} />
            <div className="absolute w-40 h-40 border border-dotted border-cyber-violet/30 rounded-full animate-spin-slow" style={{ animationDuration: `${15 / syncFreq}s`, animationDirection: 'reverse' }} />
            
            {/* Laser scan line with customizable scanner speed */}
            <div 
              className="absolute left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-cyber-cyan to-transparent holo-scanline z-20 pointer-events-none" 
              style={{ animationDuration: `${laserSpeed}s` }}
            />

            {/* Glowing Face Mesh with Custom Vector Scaling */}
            <svg viewBox="0 0 200 200" className="w-44 h-44 z-10 drop-shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <defs>
                <linearGradient id="avatarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="50%" stopColor="#6366f1" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              <path 
                d="M100 35 C70 35 55 55 55 85 C55 115 70 145 100 155 C130 145 145 115 145 85 C145 55 130 35 100 35 Z" 
                fill="none" 
                stroke="url(#avatarGrad)" 
                strokeWidth="2.5"
                className="animate-pulse"
              />
              <circle cx="100" cy="35" r={nodeScale} fill="#06b6d4" />
              <circle cx="55" cy="85" r={nodeScale} fill="#8b5cf6" />
              <circle cx="145" cy="85" r={nodeScale} fill="#6366f1" />
              <circle cx="100" cy="155" r={nodeScale} fill="#06b6d4" />
              
              <line x1="100" y1="35" x2="100" y2="85" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              <line x1="55" y1="85" x2="100" y2="85" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              <line x1="145" y1="85" x2="100" y2="85" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              
              <rect x="94" y="55" width="12" height="12" rx="3" fill="#06b6d4" className="animate-ping" style={{ animationDuration: '3s' }} />
              <rect x="95" y="56" width="10" height="10" rx="2.5" fill="#030303" stroke="#06b6d4" strokeWidth="1.5" />
              
              <path d="M70 100 L90 120 L110 120 L130 100" fill="none" stroke="rgba(6, 182, 212, 0.4)" strokeWidth="1.5" />
              <circle cx="100" cy="85" r="7" fill="none" stroke="#6366f1" strokeWidth="1.5" />
              <circle cx="100" cy="85" r="2.5" fill="#6366f1" />
            </svg>
          </div>

          {/* Hologram Tuning Console HUD */}
          <div className="w-full bg-black/60 border border-white/5 rounded-2xl p-3.5 space-y-2.5 text-xs font-mono">
            <span className="text-[10px] text-cyber-cyan uppercase tracking-wider block border-b border-white/5 pb-1">Hologram Tuning Parameters</span>
            
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Neural Sync Speed</span>
                <span className="text-white">{syncFreq}x Hz</span>
              </div>
              <input 
                type="range" min="1" max="5" step="0.5" value={syncFreq} 
                onChange={(e) => setSyncFreq(Number(e.target.value))}
                className="w-full accent-cyber-cyan h-1 bg-white/10 rounded"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Laser Scan Duration</span>
                <span className="text-white">{laserSpeed}s</span>
              </div>
              <input 
                type="range" min="2" max="8" value={laserSpeed} 
                onChange={(e) => setLaserSpeed(Number(e.target.value))}
                className="w-full accent-cyber-indigo h-1 bg-white/10 rounded"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Vector Node Scale</span>
                <span className="text-white">{nodeScale}px</span>
              </div>
              <input 
                type="range" min="2" max="8" step="0.5" value={nodeScale} 
                onChange={(e) => setNodeScale(Number(e.target.value))}
                className="w-full accent-cyber-violet h-1 bg-white/10 rounded"
              />
            </div>
          </div>

          {/* Core Analytics Cards */}
          <div className="w-full grid grid-cols-2 gap-3 mt-4">
            <div className="p-3 bg-white/5 border border-white/10 rounded-2xl text-center">
              <span className="text-[10px] text-slate-500 font-mono block uppercase">Placement Score</span>
              <span className="text-xl font-display font-bold text-cyber-cyan">{studentData.twin.placementScore}%</span>
            </div>
            <div className="p-3 bg-white/5 border border-white/10 rounded-2xl text-center">
              <span className="text-[10px] text-slate-500 font-mono block uppercase">Target GPA</span>
              <span className="text-xl font-display font-bold text-cyber-emerald">{studentData.twin.targetGpa}</span>
            </div>
          </div>
        </div>

        {/* Right Column - Tabs & Performance Controllers */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          
          {/* Tab Selector */}
          <div className="p-1 glass-panel rounded-2xl flex gap-1">
            <button
              onClick={() => setActiveTab('twin')}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'twin' ? 'bg-cyber-indigo text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              GPA Simulator
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'skills' ? 'bg-cyber-indigo text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Skill Assessment
            </button>
            <button
              onClick={() => setActiveTab('trajectory')}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'trajectory' ? 'bg-cyber-indigo text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Placement Pathways
            </button>
          </div>

          {/* TAB 1: Simulator View */}
          {activeTab === 'twin' && (
            <div className="glass-panel rounded-3xl p-6 flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-cyber-cyan">
                  <Zap className="w-4 h-4" />
                  <span className="text-[11px] font-mono uppercase tracking-widest">Active Sim Module</span>
                </div>
                <h3 className="text-lg font-semibold text-white">GPA & Backlog Risk Predictor</h3>
                <p className="text-xs text-slate-400">Dynamically scale your weekly study routine to run an instant predictive simulation on your semester results.</p>
              </div>

              {/* Projections display */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-black/40 border border-white/5 rounded-2xl space-y-1 relative">
                  <span className="text-[10px] text-slate-500 font-mono block">Projected GPA</span>
                  <span className="text-2xl font-bold font-display text-cyber-cyan">{projectedGPA}</span>
                  <span className="text-[9px] text-slate-400 block font-mono">Current Sem: 3.62</span>
                  <div className="absolute top-3 right-3 text-cyber-cyan">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-4 bg-black/40 border border-white/5 rounded-2xl space-y-1 relative">
                  <span className="text-[10px] text-slate-500 font-mono block">Backlog Risk</span>
                  <span className={`text-2xl font-bold font-display ${projectedRisk > 20 ? 'text-cyber-rose' : projectedRisk > 10 ? 'text-cyber-amber' : 'text-cyber-emerald'}`}>{projectedRisk}%</span>
                  <span className="text-[9px] text-slate-400 block font-mono">{projectedRisk < 10 ? 'Negligible' : 'Warning Level'}</span>
                  <div className="absolute top-3 right-3 text-cyber-rose">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-4 bg-black/40 border border-white/5 rounded-2xl space-y-1 relative">
                  <span className="text-[10px] text-slate-500 font-mono block">Placement Readiness</span>
                  <span className="text-2xl font-bold font-display text-cyber-violet">{projectedReadiness}%</span>
                  <span className="text-[9px] text-slate-400 block font-mono">Benchmark: 80%</span>
                  <div className="absolute top-3 right-3 text-cyber-indigo">
                    <Award className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Simulator Slider */}
              <div className="space-y-3 bg-white/5 p-4 rounded-2xl border border-white/10">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-300 font-semibold">Weekly Study Duration</span>
                  <span className="text-cyber-cyan font-mono font-bold text-base">{studyHours} Hours / Week</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="25"
                  value={studyHours}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setStudyHours(val);
                    syncDigitalTwinToDb(val);
                  }}
                  className="w-full accent-cyber-cyan h-1.5 bg-black/60 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>5h (Minimal Effort)</span>
                  <span>15h (Recommended)</span>
                  <span>25h (Hyper-Focus)</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 leading-normal flex items-start gap-1.5 font-mono">
                <span className="text-cyber-cyan">💡</span>
                <span>Increasing study duration simulates higher retention rates, automatically optimizing AI evaluation benchmarks and suppressing standard test failures.</span>
              </div>
            </div>
          )}

          {/* TAB 2: Skills Radar */}
          {activeTab === 'skills' && (
            <div className="glass-panel rounded-3xl p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white">Curriculum Skill Gaps</h3>
                <p className="text-xs text-slate-400">Comparison of your indexed performance against placement core criteria benchmarks.</p>
              </div>

              {/* Recharts Radar */}
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={skillData}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)" />
                    <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={9} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.1)" />
                    <Radar name="Alex Mercer" dataKey="current" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.25} />
                    <Radar name="Enterprise Benchmark" dataKey="benchmark" stroke="#6366f1" fill="#6366f1" fillOpacity={0.1} />
                    <Tooltip contentStyle={{ background: '#0a0a0c', border: '1px solid rgba(255,255,255,0.08)' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] bg-black/40 p-2.5 rounded-xl border border-white/5 font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyber-cyan"></span>
                  <span className="text-slate-400">Current Competence</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyber-indigo"></span>
                  <span className="text-slate-400">Target Benchmark</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Placement Trajectory Pathways */}
          {activeTab === 'trajectory' && (
            <div className="glass-panel rounded-3xl p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white font-display">Pathfinder Recommendation Pathway</h3>
                <p className="text-xs text-slate-400">Engage in certified modules suggested by the AI twin to patch existing skill gaps immediately. Complete verification quizzes to finalize status!</p>
              </div>

              {/* Pathway Items */}
              <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                {/* AWS Cloud Info */}
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-cyber-cyan uppercase tracking-wider bg-cyber-cyan/10 px-2 py-0.5 rounded border border-cyber-cyan/20">Target: Cloud Architect</span>
                    <h4 className="text-sm font-semibold text-white">AWS Cloud Practitioner Cert</h4>
                    <p className="text-xs text-slate-400">Resolves cloud deployment deficiency.</p>
                  </div>
                  
                  <button
                    onClick={() => handleEnroll('aws', 'AWS Cloud Practitioner')}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                      roadmapStatus['aws'] === 'done' 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default font-mono' 
                        : roadmapStatus['aws'] === 'enrolled' 
                        ? 'bg-cyber-cyan text-white hover:bg-cyber-cyan/80 animate-pulse' 
                        : 'glass-panel border-white/10 text-slate-300 hover:border-cyber-indigo hover:text-white'
                    }`}
                  >
                    {roadmapStatus['aws'] === 'done' ? '✓ Completed' : roadmapStatus['aws'] === 'enrolled' ? 'Verify Quiz' : 'Enroll Now'}
                  </button>
                </div>

                {/* System Design Info */}
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-cyber-violet uppercase tracking-wider bg-cyber-violet/10 px-2 py-0.5 rounded border border-cyber-violet/20">Target: Distributed Core</span>
                    <h4 className="text-sm font-semibold text-white">Advanced System Design Masterclass</h4>
                    <p className="text-xs text-slate-400">Resolves distributed systems backlog margin.</p>
                  </div>
                  
                  <button
                    onClick={() => handleEnroll('sysdesign', 'System Design Masterclass')}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                      roadmapStatus['sysdesign'] === 'done' 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default font-mono' 
                        : roadmapStatus['sysdesign'] === 'enrolled' 
                        ? 'bg-cyber-cyan text-white hover:bg-cyber-cyan/80 animate-pulse' 
                        : 'glass-panel border-white/10 text-slate-300 hover:border-cyber-indigo hover:text-white'
                    }`}
                  >
                    {roadmapStatus['sysdesign'] === 'done' ? '✓ Completed' : roadmapStatus['sysdesign'] === 'enrolled' ? 'Verify Quiz' : 'Enroll Now'}
                  </button>
                </div>

                {/* Quant Masterclass */}
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-cyber-amber uppercase tracking-wider bg-cyber-amber/10 px-2 py-0.5 rounded border border-cyber-amber/20">Target: Aptitude Core</span>
                    <h4 className="text-sm font-semibold text-white">Quantitative & Logic Foundations</h4>
                    <p className="text-xs text-slate-400">Prepares technical cognitive clearance.</p>
                  </div>
                  
                  <button
                    onClick={() => handleEnroll('quants', 'Quant Masterclass')}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                      roadmapStatus['quants'] === 'done' 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default font-mono' 
                        : roadmapStatus['quants'] === 'enrolled' 
                        ? 'bg-cyber-cyan text-white hover:bg-cyber-cyan/80 animate-pulse' 
                        : 'glass-panel border-white/10 text-slate-300 hover:border-cyber-indigo hover:text-white'
                    }`}
                  >
                    {roadmapStatus['quants'] === 'done' ? '✓ Completed' : roadmapStatus['quants'] === 'enrolled' ? 'Verify Quiz' : 'Enroll Now'}
                  </button>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 font-mono italic">
                * Note: Enrolling adds +4% placement rating. Completing the verified multi-stage quiz grants a **+6%** certificate rating bonus!
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Trajectory Graph (Trend bar chart) */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-white">Job Placement Competence Curve</h3>
            <p className="text-xs text-slate-400">Historical curve plotting placement index across academic terms.</p>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/20 px-3 py-1 rounded-full">
            <span>Projection Model: LSTM-4</span>
          </div>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="sem" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} domain={[0, 100]} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0a0a0c', border: '1px solid rgba(255,255,255,0.08)' }} />
              <Bar dataKey="rating" fill="url(#barGrad)" radius={[4, 4, 0, 0]} />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0.2} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Interactive Pathway Quiz Dialog Overlay */}
      {activeQuizId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel max-w-md w-full rounded-3xl p-6 space-y-6 relative overflow-hidden animate-in zoom-in-95 duration-200 text-left">
            <div className="absolute -top-12 -left-12 w-24 h-24 bg-cyber-cyan/10 rounded-full blur-xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-cyber-indigo/10 rounded-full blur-xl pointer-events-none" />

            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-semibold text-white font-mono uppercase tracking-wider">
                {quizzes[activeQuizId].title}
              </h3>
              <button 
                onClick={() => setActiveQuizId(null)}
                className="text-slate-400 hover:text-white transition-colors text-base"
              >
                ✕
              </button>
            </div>

            {!quizComplete ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                  <span>Question {quizStep + 1} of {quizzes[activeQuizId].questions.length}</span>
                  <span>Progress: {Math.round(((quizStep) / quizzes[activeQuizId].questions.length) * 100)}%</span>
                </div>

                <h4 className="text-sm font-medium text-white leading-relaxed">
                  {quizzes[activeQuizId].questions[quizStep].q}
                </h4>

                <div className="space-y-2 pt-2">
                  {quizzes[activeQuizId].questions[quizStep].options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      onClick={() => setSelectedAns(oIdx)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs font-mono transition-all ${
                        selectedAns === oIdx 
                          ? 'bg-cyber-indigo/25 border-cyber-indigo text-white shadow-lg shadow-cyber-indigo/10' 
                          : 'bg-white/5 border-white/10 hover:border-white/20 text-slate-300'
                      }`}
                    >
                      <span className="inline-block w-5 text-slate-500">{String.fromCharCode(65 + oIdx)}.</span> {opt}
                    </button>
                  ))}
                </div>

                <div className="pt-4 flex justify-between gap-3">
                  <button
                    onClick={() => setActiveQuizId(null)}
                    className="px-4 py-2 glass-panel border-white/5 hover:border-white/10 text-slate-400 hover:text-white text-xs font-semibold rounded-xl transition-all"
                  >
                    Abort
                  </button>
                  <button
                    disabled={selectedAns === null}
                    onClick={() => {
                      if (selectedAns === null) return;
                      const isCorrect = selectedAns === quizzes[activeQuizId].questions[quizStep].correct;
                      const nextScore = isCorrect ? quizScore + 1 : quizScore;
                      setQuizScore(nextScore);

                      if (quizStep + 1 < quizzes[activeQuizId].questions.length) {
                        setQuizStep(prev => prev + 1);
                        setSelectedAns(null);
                      } else {
                        setQuizComplete(true);
                        // Trigger final completion status and reward!
                        const finalScore = nextScore;
                        const totalQs = quizzes[activeQuizId].questions.length;
                        if (finalScore === totalQs) {
                          setRoadmapStatus((prev: any) => ({ ...prev, [activeQuizId]: 'done' }));
                          setStudentData((prev: any) => ({
                            ...prev,
                            twin: {
                              ...prev.twin,
                              placementScore: Math.min(100, prev.twin.placementScore + 6)
                            }
                          }));
                          confetti({
                            particleCount: 120,
                            spread: 70,
                            origin: { y: 0.6 },
                            colors: ['#06b6d4', '#6366f1', '#10b981']
                          });
                        }
                      }
                    }}
                    className="px-5 py-2 bg-cyber-indigo hover:bg-cyber-violet disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl transition-all"
                  >
                    {quizStep + 1 < quizzes[activeQuizId].questions.length ? 'Next Question' : 'Verify & Submit'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="w-16 h-16 rounded-full bg-cyber-indigo/15 border border-cyber-indigo/35 flex items-center justify-center mx-auto text-cyber-indigo animate-bounce text-2xl">
                  🏆
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-base font-bold text-white">Quiz Evaluation Completed!</h4>
                  <p className="text-xs text-slate-400">
                    Result Score: <span className="text-white font-mono font-bold">{quizScore} / {quizzes[activeQuizId].questions.length}</span>
                  </p>
                </div>

                {quizScore === quizzes[activeQuizId].questions.length ? (
                  <p className="text-xs text-cyber-emerald bg-cyber-emerald/10 border border-cyber-emerald/20 p-2.5 rounded-xl font-mono leading-relaxed">
                    🌟 100% Correct! Verified certificate unlocked. Your placement readiness index successfully boosted by **+6%**!
                  </p>
                ) : (
                  <p className="text-xs text-cyber-rose bg-cyber-rose/10 border border-cyber-rose/20 p-2.5 rounded-xl font-mono leading-relaxed">
                    ⚠️ You got {quizzes[activeQuizId].questions.length - quizScore} questions wrong. Retake verification quiz to earn certificate badge!
                  </p>
                )}

                <div className="pt-2 flex justify-center gap-3">
                  {quizScore < quizzes[activeQuizId].questions.length && (
                    <button
                      onClick={() => {
                        setQuizStep(0);
                        setSelectedAns(null);
                        setQuizScore(0);
                        setQuizComplete(false);
                      }}
                      className="px-4 py-1.5 bg-white/5 border border-white/10 hover:border-cyber-indigo text-slate-300 hover:text-white text-xs font-semibold rounded-xl transition-all"
                    >
                      Try Again
                    </button>
                  )}
                  <button
                    onClick={() => setActiveQuizId(null)}
                    className="px-5 py-1.5 bg-cyber-indigo hover:bg-cyber-violet text-white text-xs font-semibold rounded-xl transition-all"
                  >
                    Back to Twin Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
