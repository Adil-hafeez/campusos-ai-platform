import React, { useState, useRef } from 'react';
import { Sparkles, Brain, ShieldCheck, QrCode, Mic, FileText, ArrowRight, Database, ChevronRight, Award, Cpu, Activity } from 'lucide-react';

interface LandingPageProps {
  onEnterPlatform: () => void;
}

export default function LandingPage({ onEnterPlatform }: LandingPageProps) {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [demoStudyHours, setDemoStudyHours] = useState(15);
  
  // 3D perspective tilt states
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);

  // Handle active mouse tracks (Pointer spotlight & 3D card tilt)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    heroRef.current.style.setProperty('--mouse-x', `${x}px`);
    heroRef.current.style.setProperty('--mouse-y', `${y}px`);

    // Calculate rotation degree relative to card center (for 3D tilt)
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateX = -(e.clientY - centerY) / 45; // Smooth tilt factor
    const rotateY = (e.clientX - centerX) / 45;
    
    setTilt({
      x: Math.max(-8, Math.min(8, rotateX)),
      y: Math.max(-8, Math.min(8, rotateY))
    });
  };

  // Eases card back to baseline when mouse exits
  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Calculations for dynamic curve
  const demoGPA = Math.min(3.98, 3.1 + (demoStudyHours * 0.045)).toFixed(2);
  const demoRisk = Math.max(1, Math.round(35 - (demoStudyHours * 1.6)));
  const placementChance = Math.min(99, Math.round(45 + (demoStudyHours * 2.3)));

  const generatePath = () => {
    const startX = 20;
    const endX = 360;
    const height = 110;
    const midY = height - ((demoStudyHours - 5) * 4.5);
    return `M ${startX} 100 Q 180 ${midY} ${endX} 20`;
  };

  return (
    <div 
      className="bg-transparent text-white min-h-screen font-sans selection:bg-cyber-cyan selection:text-black overflow-hidden relative"
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      
      {/* 2026 Cryptographic Cyber Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:36px_36px] -z-30 pointer-events-none" />
      
      {/* Glowing cursor-tracking halo spotlight (Subtle ambient follow) */}
      <div 
        className="absolute w-[500px] h-[500px] rounded-full bg-cyber-indigo/5 blur-[120px] -z-20 pointer-events-none transition-all duration-300 hidden md:block"
        style={{
          left: 'var(--mouse-x, 30%)',
          top: 'var(--mouse-y, 20%)',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* 🌟 FULLY ANIMATED DYNAMIC BACKGROUND FLUID NEBULA BLOBS */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-cyber-indigo/15 rounded-full blur-[130px] -z-20 animate-blob-1 pointer-events-none" />
      <div className="absolute top-[250px] right-[-100px] w-[600px] h-[600px] bg-cyber-cyan/10 rounded-full blur-[140px] -z-20 animate-blob-2 pointer-events-none" />
      <div className="absolute bottom-[-100px] left-1/3 w-[550px] h-[550px] bg-cyber-violet/10 rounded-full blur-[130px] -z-20 animate-blob-3 pointer-events-none" />

      {/* Floating Spark particles */}
      <div className="absolute top-36 left-[15%] w-2 h-2 rounded-full bg-cyber-cyan/30 blur-xs animate-float pointer-events-none" style={{ animationDuration: '9s' }} />
      <div className="absolute top-[60%] right-[10%] w-3 h-3 rounded-full bg-cyber-violet/20 blur-xs animate-float pointer-events-none" style={{ animationDuration: '14s', animationDelay: '2s' }} />

      {/* Header bar */}
      <header className="border-b border-white/5 bg-black/60 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5 select-none group cursor-pointer">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyber-cyan via-cyber-indigo to-cyber-violet flex items-center justify-center font-bold text-xs shadow-lg shadow-cyber-indigo/25 group-hover:scale-110 transition-all">C</span>
            <div>
              <span className="font-display font-bold text-base tracking-wider text-white block">CampusOS AI</span>
              <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest -mt-0.5 block">Autonomous SaaS</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <a href="#features" className="hover:text-white transition-colors flex items-center gap-1"><Cpu className="w-3.5 h-3.5" /> AI Core Modules</a>
            <a href="#demo" className="hover:text-white transition-colors flex items-center gap-1"><Activity className="w-3.5 h-3.5" /> Interactive Twin</a>
            <a href="#pricing" className="hover:text-white transition-colors flex items-center gap-1"><Award className="w-3.5 h-3.5" /> SaaS Licenses</a>
          </div>

          <button
            onClick={onEnterPlatform}
            className="px-5 py-2.5 bg-white text-black font-semibold font-display text-xs rounded-xl hover:bg-slate-200 hover:shadow-lg hover:shadow-white/10 transition-all flex items-center gap-1.5"
          >
            <span>Launch Platform</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center space-y-16 relative">
        <div className="space-y-6 max-w-4xl mx-auto">
          {/* Tag badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 font-mono text-[9px] uppercase tracking-widest animate-in fade-in duration-1000 shadow-inner">
            <span className="w-2 h-2 rounded-full bg-cyber-cyan animate-ping" />
            <Sparkles className="w-3.5 h-3.5 text-cyber-cyan animate-pulse" />
            <span>Autonomous Intelligence in Higher Education</span>
          </div>

          {/* Title */}
          <h1 className="text-5xl sm:text-7xl font-display font-extrabold tracking-tight leading-[1.05] text-white">
            Reimagining Education with <br />
            <span className="bg-gradient-to-r from-cyber-cyan via-cyber-indigo to-cyber-violet bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(6,182,212,0.25)] relative">
              Autonomous Intelligence
              <span className="absolute bottom-1 left-0 w-full h-[4px] bg-gradient-to-r from-cyber-cyan to-cyber-violet rounded-full opacity-35 blur-[1px]" />
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto font-sans leading-relaxed">
            CampusOS AI is the ultimate next-generation autonomous university operating system. Automatically schedule tests, audit drafts, log biometrics, and sync student profiles to predictive AI Academic Twins.
          </p>
        </div>

        {/* Action Triggers */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <button
            onClick={onEnterPlatform}
            className="px-8 py-4 bg-gradient-to-r from-cyber-indigo via-cyber-violet to-cyber-indigo hover:brightness-110 text-white font-bold font-display text-sm rounded-xl transition-all shadow-lg shadow-cyber-indigo/35 flex items-center gap-2 hover:scale-[1.03] active:scale-[0.98]"
          >
            <span>Explore CampusOS AI</span>
            <ArrowRight className="w-4.5 h-4.5" />
          </button>
          
          <a
            href="#demo"
            className="px-6 py-4 glass-panel border-white/10 hover:border-cyber-cyan hover:bg-cyber-cyan/5 hover:text-white text-slate-300 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5"
          >
            <Activity className="w-4 h-4 text-cyber-cyan" />
            <span>Play with Live Twin Simulator</span>
          </a>
        </div>

        {/* 3D PERSPECTIVE TILT MOCKUP CARD (Dynamic float in place) */}
        <div 
          className="max-w-5xl mx-auto glass-panel rounded-3xl p-3 border border-white/10 drop-shadow-[0_0_80px_rgba(99,102,241,0.12)] relative mt-20 transition-all duration-300 ease-out"
          style={{ 
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transformStyle: 'preserve-3d'
          }}
        >
          <div className="absolute top-5 left-6 flex gap-2 z-20">
            <span className="w-3 h-3 rounded-full bg-cyber-rose/70 border border-cyber-rose/20 animate-pulse" />
            <span className="w-3 h-3 rounded-full bg-cyber-amber/70 border border-cyber-amber/20" />
            <span className="w-3 h-3 rounded-full bg-cyber-emerald/70 border border-cyber-emerald/20" />
          </div>
          
          <div className="absolute top-5 right-6 text-[9px] font-mono text-slate-500 uppercase tracking-widest z-20">
            Node-Matrix: Dynamic 3D Projection
          </div>
          
          <div className="aspect-[16/9] w-full rounded-2xl bg-[#060608] border border-white/5 overflow-hidden flex items-center justify-center p-8 relative">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(6,182,212,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.01)_1px,transparent_1px)] bg-[size:24px_24px]" />
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-[#060608] via-transparent to-transparent z-10" />

            {/* Glowing Holographic Projection */}
            <div className="relative text-center space-y-6 z-20 max-w-lg">
              
              {/* Complex Hologram Radar Circles */}
              <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 border border-dashed border-cyber-cyan/20 rounded-full animate-spin-slow" />
                <div className="absolute inset-2 border border-cyber-violet/30 rounded-full animate-spin-slow" style={{ animationDirection: 'reverse', animationDuration: '10s' }} />
                <div className="absolute inset-6 border border-white/5 rounded-full" />
                
                {/* Glowing Core */}
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-cyber-cyan/15 to-cyber-indigo/15 border border-cyber-cyan/40 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                  <Brain className="w-10 h-10 text-cyber-cyan animate-pulse" />
                </div>

                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyber-cyan animate-ping" />
                <div className="absolute bottom-2 left-6 w-1.5 h-1.5 rounded-full bg-cyber-rose" />
                <div className="absolute top-10 right-2 w-2 h-2 rounded-full bg-cyber-emerald" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-bold font-display text-white">Autonomous College Console</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Experience full role-based dashboard simulation. Switch between Student twins, Professor rubric configurations, and Administrator safety grids.
                </p>
              </div>

              <button
                onClick={onEnterPlatform}
                className="px-8 py-3 bg-cyber-indigo hover:bg-cyber-violet text-white font-bold font-display text-xs rounded-xl transition-all shadow-lg shadow-cyber-indigo/30 flex items-center gap-1.5 mx-auto"
              >
                <span>Access Simulation Panel</span>
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-28 space-y-20 border-t border-white/5 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-[1px] bg-gradient-to-r from-transparent via-cyber-cyan/40 to-transparent" />
        
        <div className="text-center space-y-3">
          <span className="text-[10px] font-mono text-cyber-cyan uppercase tracking-widest font-bold">Enterprise Feature Suite</span>
          <h2 className="text-4xl font-display font-extrabold text-white">Full-Stack Core Automations</h2>
          <p className="text-xs text-slate-400 max-md mx-auto leading-relaxed">
            Six high-fidelity computational nodes engineered to optimize and verify academic status, coursework, and campus sync.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1 */}
          <div className="glass-card rounded-3xl p-8 space-y-5 group hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(6,182,212,0.12)]">
            <div className="w-12 h-12 rounded-2xl bg-cyber-cyan/10 border border-cyber-cyan/20 flex items-center justify-center text-cyber-cyan group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(6,182,212,0.15)]">
              <Brain className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-lg font-bold text-white font-display group-hover:text-cyber-cyan transition-colors">Academic Digital Twin</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Virtual multi-vector profile forecast. Maps skill gaps, aggregates certification pathways, and projects semester GPA curves.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-card rounded-3xl p-8 space-y-5 group hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(99,102,241,0.12)]">
            <div className="w-12 h-12 rounded-2xl bg-cyber-indigo/10 border border-cyber-indigo/20 flex items-center justify-center text-cyber-indigo group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(99,102,241,0.15)]">
              <QrCode className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display group-hover:text-cyber-indigo transition-colors">Biometric Loggers</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Cryptographic classroom sync. Scan attendance seamlessly using face scanner simulators or rotating secure QR tokens.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-card rounded-3xl p-8 space-y-5 group hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(139,92,246,0.12)]">
            <div className="w-12 h-12 rounded-2xl bg-cyber-violet/10 border border-cyber-violet/20 flex items-center justify-center text-cyber-violet group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(139,92,246,0.15)]">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display group-hover:text-cyber-violet transition-colors">Note Summarizer & Quizzes</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Transcribe physical lecture audio directly into robust markdown text. Generate active study flashcards and multi-level placement quizzes.
            </p>
          </div>

          {/* Card 4 */}
          <div className="glass-card rounded-3xl p-8 space-y-5 group hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(244,63,94,0.12)]">
            <div className="w-12 h-12 rounded-2xl bg-cyber-rose/10 border border-cyber-rose/20 flex items-center justify-center text-cyber-rose group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(244,63,94,0.15)]">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display group-hover:text-cyber-rose transition-colors">AI Assignment Evaluator</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Automated draft reviews. Scans Go/Python files in-place to highlight concurrency lock hazards and potential SQL injections.
            </p>
          </div>

          {/* Card 5 */}
          <div className="glass-card rounded-3xl p-8 space-y-5 group hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(16,185,129,0.12)]">
            <div className="w-12 h-12 rounded-2xl bg-cyber-emerald/10 border border-cyber-emerald/20 flex items-center justify-center text-cyber-emerald group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display group-hover:text-cyber-emerald transition-colors">Bloom Exam Builder</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Adapts randomized exam seeds to cognitive taxonomy weights. Generates subject-responsive exams ready to print.
            </p>
          </div>

          {/* Card 6 */}
          <div className="glass-card rounded-3xl p-8 space-y-5 group hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(245,158,11,0.12)]">
            <div className="w-12 h-12 rounded-2xl bg-cyber-amber/10 border border-cyber-amber/20 flex items-center justify-center text-cyber-amber group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(245,158,11,0.15)]">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display group-hover:text-cyber-amber transition-colors">Command Center</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Safety warning dispatch matrix. Monitor campus metrics, review server integrity states, and distribute automatic alert hooks.
            </p>
          </div>

        </div>
      </section>

      {/* Live Feature Preview Area */}
      <section id="demo" className="max-w-6xl mx-auto px-6 py-28 space-y-16 border-t border-white/5 relative">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          <div className="space-y-8 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyber-cyan/10 border border-cyber-cyan/20 text-cyber-cyan font-mono text-[9px] uppercase tracking-widest rounded-md">
              <Activity className="w-3.5 h-3.5" />
              <span>Simulation Engine Sandbox</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-white leading-tight">
              Interactive Academic Twin Simulator
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed font-sans">
              Tune your weekly study metrics on this live forecasting HUD to watch the CampusOS predictive engine compute your Semester GPA, backlog margins, and placement possibilities in real-time.
            </p>
            
            {/* Input Slider card */}
            <div className="space-y-4 bg-white/5 border border-white/10 p-5 rounded-2xl max-w-md relative overflow-hidden shadow-inner">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-cyber-cyan" />
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300 font-semibold">Weekly Study Duration</span>
                <span className="text-cyber-cyan font-bold block">{demoStudyHours} Hours / Week</span>
              </div>
              
              <input
                type="range" min="5" max="25"
                value={demoStudyHours}
                onChange={(e) => setDemoStudyHours(Number(e.target.value))}
                className="w-full accent-cyber-cyan h-1.5 bg-black/60 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>5h (Minimal Effort)</span>
                <span>15h (Recommended)</span>
                <span>25h (Hyper-Focus)</span>
              </div>
            </div>

            <button
              onClick={onEnterPlatform}
              className="px-6 py-3.5 bg-cyber-indigo hover:bg-cyber-violet text-white font-bold font-display text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5"
            >
              <span>Explore Full Simulation Panels</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Simulator Feedback Card */}
          <div className="glass-panel rounded-3xl p-6 space-y-6 text-left max-w-md mx-auto w-full relative border border-white/10 shadow-2xl drop-shadow-[0_0_35px_rgba(6,182,212,0.08)]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyber-cyan/15 to-transparent blur-2xl pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-dark-border pb-4">
              <div className="space-y-0.5">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Live Prediction HUD</span>
                <h4 className="text-sm font-semibold text-white font-display">Calculated Projections</h4>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-black/60 border border-white/5 rounded-2xl space-y-1 relative">
                <div className="absolute top-1.5 right-2 text-[8px] font-mono text-cyber-cyan font-bold">EST. GPA</div>
                <span className="text-[9px] text-slate-500 font-mono block uppercase">Semester GPA</span>
                <span className="text-2xl font-bold font-display text-white">{demoGPA}</span>
              </div>

              <div className="p-4 bg-black/60 border border-white/5 rounded-2xl space-y-1 relative">
                <div className="absolute top-1.5 right-2 text-[8px] font-mono text-cyber-rose font-bold">EST. RISK</div>
                <span className="text-[9px] text-slate-500 font-mono block uppercase">Backlog Probability</span>
                <span className="text-2xl font-bold font-display text-white">{demoRisk}%</span>
              </div>
            </div>

            {/* Dynamic Interactive SVG curve projection */}
            <div className="bg-black/60 p-4 rounded-2xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                <span>Placement Readiness Rate:</span>
                <span className="text-cyber-cyan font-bold">{placementChance}%</span>
              </div>
              
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyber-cyan to-cyber-indigo transition-all duration-300" style={{ width: `${placementChance}%` }} />
              </div>

              {/* Dynamic Path projection graph */}
              <div className="h-28 w-full bg-black/80 rounded-lg border border-white/5 overflow-hidden relative mt-4">
                <svg className="absolute inset-0 w-full h-full text-cyber-cyan/20" viewBox="0 0 380 120">
                  <line x1="0" y1="30" x2="380" y2="30" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="0" y1="60" x2="380" y2="60" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="0" y1="90" x2="380" y2="90" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  
                  <path 
                    d={generatePath()} 
                    fill="none" 
                    stroke="url(#gradient-line)" 
                    strokeWidth="3.5" 
                    className="transition-all duration-300" 
                  />
                  
                  <circle 
                    cx="360" 
                    cy="20" 
                    r="5" 
                    className="fill-cyber-cyan" 
                    filter="drop-shadow(0 0 8px #06b6d4)" 
                  />
                  
                  <defs>
                    <linearGradient id="gradient-line" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute top-2 left-2 text-[8px] font-mono text-slate-500 uppercase">Performance Consensus Matrix</div>
              </div>
            </div>

            <div className="p-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-cyber-emerald shrink-0" />
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-mono">Academic Buffer Matrix</span>
                <span className="text-xs font-semibold text-white">
                  {demoRisk < 10 ? 'Neural Overdrive Safe Status' : demoRisk < 20 ? 'Standard Safe Baseline' : 'Academic Default Alert Limit'}
                </span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* SaaS Pricing section */}
      <section id="pricing" className="max-w-6xl mx-auto px-6 py-28 space-y-16 border-t border-white/5 relative">
        <div className="absolute top-0 left-1/3 -translate-x-1/2 w-40 h-[1px] bg-gradient-to-r from-transparent via-cyber-violet/40 to-transparent" />
        
        <div className="text-center space-y-4">
          <span className="text-[10px] font-mono text-cyber-violet uppercase tracking-widest font-bold">SaaS University Licenses</span>
          <h2 className="text-4xl font-display font-extrabold text-white">Premium Operational Plans</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">Scale your campus operations with cryptographically signed software configurations.</p>
          
          <div className="inline-flex p-1 bg-black/60 rounded-xl border border-white/5 gap-1 text-xs font-semibold">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className="px-5 py-2 rounded-lg transition-all"
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod('yearly')}
              className="px-5 py-2 rounded-lg transition-all"
            >
              Yearly (-20%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Tier 1 */}
          <div className="glass-card rounded-3xl p-8 flex flex-col justify-between min-h-[500px] border border-white/5 hover:border-cyber-cyan/30 hover:shadow-[0_15px_40px_rgba(6,182,212,0.05)] transition-all duration-300">
            <div className="space-y-6 text-left">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-cyber-cyan uppercase tracking-widest block font-bold">Department Node</span>
                <h3 className="text-2xl font-bold text-white font-display">Campus Starter</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">Perfect for single campus engineering or specialized computational academies.</p>
              </div>

              <div className="flex items-baseline gap-1 border-b border-white/5 pb-4">
                <span className="text-4xl font-bold font-display text-white">
                  ${billingPeriod === 'monthly' ? '299' : '239'}
                </span>
                <span className="text-xs text-slate-500 font-mono">/ month</span>
              </div>

              <ul className="space-y-3.5 text-xs text-slate-300 font-mono">
                <li className="flex items-center gap-2">✓ 500 Student Twin Nodes</li>
                <li className="flex items-center gap-2">✓ Biometric scanner logs</li>
                <li className="flex items-center gap-2">✓ AST code parsing rubrics</li>
                <li className="flex items-center gap-2">✓ Standard RPC sync support</li>
              </ul>
            </div>

            <button
              onClick={onEnterPlatform}
              className="w-full py-3 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyber-cyan text-slate-300 hover:text-white text-xs font-bold font-display rounded-xl transition-all mt-6"
            >
              Start Department Trial
            </button>
          </div>

          {/* Tier 2 */}
          <div className="glass-panel rounded-3xl p-8 flex flex-col justify-between min-h-[500px] border-cyber-indigo border-2 relative overflow-hidden drop-shadow-[0_0_40px_rgba(99,102,241,0.2)] hover:shadow-[0_15px_40px_rgba(99,102,241,0.15)] transition-all duration-300">
            <div className="absolute top-0 right-0 px-4 py-1.5 bg-cyber-indigo text-white font-mono text-[8px] uppercase tracking-widest rounded-bl-xl font-bold shadow-md">
              Most Selected
            </div>
            
            <div className="space-y-6 text-left">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-cyber-indigo uppercase tracking-widest block font-bold">Autonomous Campus Pro</span>
                <h3 className="text-2xl font-bold text-white font-display">University Pro</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">Complete computational package designed for large active university layers.</p>
              </div>

              <div className="flex items-baseline gap-1 border-b border-white/5 pb-4">
                <span className="text-4xl font-bold font-display text-white">
                  ${billingPeriod === 'monthly' ? '699' : '559'}
                </span>
                <span className="text-xs text-slate-500 font-mono">/ month</span>
              </div>

              <ul className="space-y-3.5 text-xs text-slate-300 font-mono">
                <li className="flex items-center gap-2 text-cyber-cyan font-bold">✓ Unlimited Twin Projections</li>
                <li className="flex items-center gap-2">✓ Double biometric face & QR loggers</li>
                <li className="flex items-center gap-2">✓ Dynamic notes transcript evaluation</li>
                <li className="flex items-center gap-2">✓ Printable A4 Bloom generator</li>
                <li className="flex items-center gap-2">✓ Direct Slack alert hooks</li>
              </ul>
            </div>

            <button
              onClick={onEnterPlatform}
              className="w-full py-3.5 bg-cyber-indigo hover:bg-cyber-indigo/90 text-white font-bold font-display text-xs rounded-xl transition-all shadow-md shadow-cyber-indigo/25 mt-6 hover:scale-[1.02]"
            >
              Adopt Pro License
            </button>
          </div>

          {/* Tier 3 */}
          <div className="glass-card rounded-3xl p-8 flex flex-col justify-between min-h-[500px] border border-white/5 hover:border-cyber-violet/30 hover:shadow-[0_15px_40px_rgba(139,92,246,0.05)] transition-all duration-300">
            <div className="space-y-6 text-left">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-cyber-violet uppercase tracking-widest block font-bold">Autonomous Cluster Node</span>
                <h3 className="text-2xl font-bold text-white font-display">Enterprise Cluster</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">Statewide cluster infrastructure with dedicated private model endpoints.</p>
              </div>

              <div className="flex items-baseline gap-1 border-b border-white/5 pb-4">
                <span className="text-3xl font-bold font-display text-white">Custom Scaling</span>
              </div>

              <ul className="space-y-3.5 text-xs text-slate-300 font-mono">
                <li className="flex items-center gap-2">✓ Complete cluster failovers</li>
                <li className="flex items-center gap-2">✓ White-labeled domains</li>
                <li className="flex items-center gap-2">✓ Custom Gemini logic endpoints</li>
                <li className="flex items-center gap-2">✓ 24/7 dedicated sysops team</li>
              </ul>
            </div>

            <button
              onClick={onEnterPlatform}
              className="w-full py-3 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyber-violet text-slate-300 hover:text-white text-xs font-bold font-display rounded-xl transition-all mt-6"
            >
              Deploy Custom Node
            </button>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/60 backdrop-blur-md py-16 relative">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10 text-left font-mono text-[11px] text-slate-400">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 select-none">
              <span className="w-7 h-7 rounded-xl bg-gradient-to-tr from-cyber-cyan to-cyber-indigo flex items-center justify-center font-bold text-xs shadow-lg shadow-cyber-cyan/15">C</span>
              <span className="font-display font-bold text-base tracking-wider text-white">CampusOS AI</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
              Reimagining university education workflows via robust cryptographic biometrics, active AI grading networks, and full-fidelity student prediction twin systems.
            </p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider">Features</h4>
            <div className="flex flex-col gap-2">
              <a href="#features" className="hover:text-white transition-colors">Academic Twin</a>
              <a href="#features" className="hover:text-white transition-colors">Face Logger</a>
              <a href="#features" className="hover:text-white transition-colors">Audio Summaries</a>
            </div>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider">SaaS Product</h4>
            <div className="flex flex-col gap-2">
              <a href="#pricing" className="hover:text-white transition-colors">Pricing Tiers</a>
              <span className="text-slate-600 cursor-default">Security whitepaper</span>
              <span className="text-slate-600 cursor-default">SLA logs</span>
            </div>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider">Legal Node</h4>
            <div className="flex flex-col gap-2">
              <span>OS: wss://campusos.core</span>
              <span>© 2026 CampusOS.</span>
              <span>All rights synchronization.</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
