import { useState, useEffect } from 'react';
import { Sliders, BookOpen, Layers, RefreshCw, Printer, FileText } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';

const generateCustomExamQuestions = (customSubject: string, difficulty: 'easy' | 'medium' | 'hard') => {
  const cleanSubject = customSubject.trim() || "Advanced Autonomous Systems";
  if (difficulty === 'easy') {
    return {
      q1: `Q1. Explain the fundamental architecture and main principles of ${cleanSubject}. (15 Marks)`,
      q2: `Q2. Draft a basic diagram representing the data flow or layout of a typical ${cleanSubject} model. (20 Marks)`,
      q3: `Q3. List and discuss three main performance limitations of ${cleanSubject} in localized contexts. (15 Marks)`
    };
  } else if (difficulty === 'medium') {
    return {
      q1: `Q1. Compare and contrast two major implementation approaches of ${cleanSubject}, outlining their pros and cons. (15 Marks)`,
      q2: `Q2. Design a system schema or algorithm structure to synchronize state transitions inside a ${cleanSubject} engine. (20 Marks)`,
      q3: `Q3. Evaluate the stability and throughput of ${cleanSubject} architectures under moderate network partitioning. (25 Marks)`
    };
  } else {
    return {
      q1: `Q1. Formulate a mathematical model or strict proof defining the consistency limits of ${cleanSubject} under extreme workloads. (20 Marks)`,
      q2: `Q2. Synthesize an autonomous, high-availability pipeline to mitigate Byzantine fault states in ${cleanSubject} configurations. (25 Marks)`,
      q3: `Q3. Critique the security bounds of ${cleanSubject} under active side-channel monitoring and partition vulnerabilities. (25 Marks)`
    };
  }
};

export default function ExamGenerator() {
  const [subject, setSubject] = useState('Distributed Cryptography');
  const [customSubjectText, setCustomSubjectText] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  
  // Weights (Enforce sum = 100%)
  const [bloomRemembering, setBloomRemembering] = useState(30);
  const [bloomApplying, setBloomApplying] = useState(40);
  const [bloomEvaluating, setBloomEvaluating] = useState(30);
  
  const [isCompiling, setIsCompiling] = useState(false);
  const [compiledPaper, setCompiledPaper] = useState<boolean>(false);

  // Database exams state variables
  const [examsHistory, setExamsHistory] = useState<any[]>([]);
  const [selectedExam, setSelectedExam] = useState<any>(null);

  const fetchExamsFromDb = async () => {
    try {
      const list = await api.exams.getAll(examsHistory);
      setExamsHistory(list);
      if (list && list.length > 0) {
        setSelectedExam(list[0]);
      }
    } catch (err) {
      console.warn('Failed to load exams from DB:', err);
    }
  };

  useEffect(() => {
    fetchExamsFromDb();
  }, []);

  // Dynamic weights normalizer
  const handleSliderChange = (type: 'rem' | 'app' | 'eval', value: number) => {
    if (type === 'rem') {
      const remaining = 100 - value;
      const appRatio = bloomApplying / (bloomApplying + bloomEvaluating || 1);
      const nextApp = Math.round(remaining * appRatio);
      setBloomRemembering(value);
      setBloomApplying(nextApp);
      setBloomEvaluating(remaining - nextApp);
    } else if (type === 'app') {
      const remaining = 100 - value;
      const remRatio = bloomRemembering / (bloomRemembering + bloomEvaluating || 1);
      const nextRem = Math.round(remaining * remRatio);
      setBloomApplying(value);
      setBloomRemembering(nextRem);
      setBloomEvaluating(remaining - nextRem);
    } else {
      const remaining = 100 - value;
      const remRatio = bloomRemembering / (bloomRemembering + bloomApplying || 1);
      const nextRem = Math.round(remaining * remRatio);
      setBloomEvaluating(value);
      setBloomRemembering(nextRem);
      setBloomApplying(remaining - nextRem);
    }
  };

  const handleCompile = () => {
    if (subject === 'Custom Subject' && !customSubjectText.trim()) {
      alert("Please enter a custom subject discipline name!");
      return;
    }
    
    setIsCompiling(true);
    setTimeout(async () => {
      setIsCompiling(false);
      setCompiledPaper(true);

      const resolvedSubject = subject === 'Custom Subject' ? customSubjectText : subject;
      const qs = getQuestions();
      const code = resolvedSubject.includes('Cryptography') ? 'CS-402' 
                 : resolvedSubject.includes('Quantum') ? 'CS-415'
                 : resolvedSubject.includes('Neural') ? 'AI-301' : 'CS-311';

      try {
        await api.exams.generate({
          title: `${resolvedSubject} End-Term Exam`,
          classCode: code,
          difficulty: difficulty,
          questions: [qs.q1, qs.q2, qs.q3]
        }, examsHistory);
        await fetchExamsFromDb();
      } catch (err) {
        console.warn('Failed to save generated exam:', err);
      }

      confetti({
        particleCount: 90,
        spread: 60,
        origin: { y: 0.65 },
        colors: ['#8b5cf6', '#06b6d4']
      });
    }, 2000);
  };

  // Generate subject specific question sheets
  const getQuestions = () => {
    if (subject === 'Custom Subject') {
      return generateCustomExamQuestions(customSubjectText, difficulty);
    }
    
    if (subject === 'Distributed Cryptography') {
      return {
        easy: {
          q1: "Q1. Define public-key encryption and explain the role of RSA keys. (10 Marks)",
          q2: "Q2. Implement a simple symmetrical encryption block in Go or Python. (20 Marks)",
          q3: "Q3. Contrast hash functions with digital signatures. (20 Marks)"
        },
        medium: {
          q1: "Q1. Draw and explain the fundamental state machine replication model. (15 Marks)",
          q2: "Q2. Construct a symmetric-key protocol thread where multiple candidates attempt state consensus over partitioned grids. (20 Marks)",
          q3: "Q3. Evaluate standard Raft configurations under high node latency thresholds. (25 Marks)"
        },
        hard: {
          q1: "Q1. Detail the mathematical bounds of Elliptic Curve Diffie-Hellman (ECDH) key exchanges under BFT structures. (20 Marks)",
          q2: "Q2. Propose a zero-knowledge consensus architecture to secure multi-shard database states. (25 Marks)",
          q3: "Q3. Criticize the Raft protocol against Byzantine fault tolerance parameters in malicious, partitioned network cells. (25 Marks)"
        }
      }[difficulty];
    } else if (subject === 'Quantum Compute Systems') {
      return {
        easy: {
          q1: "Q1. Explain the state difference between standard bits and quantum qubits. (10 Marks)",
          q2: "Q2. Illustrate a simple quantum superposition logic map. (20 Marks)",
          q3: "Q3. List three practical restrictions in current hardware cooling modules. (20 Marks)"
        },
        medium: {
          q1: "Q1. Draw the computational circuit of a quantum Hadamard gate with phase matrices. (15 Marks)",
          q2: "Q2. Compile a Deutsch-Jozsa quantum algorithm state progression for constant functions. (20 Marks)",
          q3: "Q3. Evaluate de-coherence rates across silicon spin quantum channels. (25 Marks)"
        },
        hard: {
          q1: "Q1. Mathematically formulate Shor's factoring algorithm limits under NISQ hardware constraints. (20 Marks)",
          q2: "Q2. Design a fault-tolerant quantum error-correction surface code to neutralize environmental noise. (25 Marks)",
          q3: "Q3. Critique quantum annealing models compared to gate-based NISQ systems. (25 Marks)"
        }
      }[difficulty];
    } else if (subject === 'Advanced Neural Networks') {
      return {
        easy: {
          q1: "Q1. Define backpropagation and illustrate a basic feedforward neural chain. (10 Marks)",
          q2: "Q2. Compute gradient steps for a single neuron using a sigmoid activation function. (20 Marks)",
          q3: "Q3. Summarize standard techniques to prevent overfitting in small datasets. (20 Marks)"
        },
        medium: {
          q1: "Q1. Illustrate attention maps inside a standard Transformer layer. (15 Marks)",
          q2: "Q2. Formulate gradient vanishing hazards inside Recurrent Neural Networks. (20 Marks)",
          q3: "Q3. Analyze semantic loss parameters across generative adversarial networks. (25 Marks)"
        },
        hard: {
          q1: "Q1. Formulate mathematical convergence thresholds for deep Reinforcement Learning inside PPO agents. (20 Marks)",
          q2: "Q2. Synthesize an autonomous pipeline using low-rank adaptation parameters to fine-tune 70B parameter models. (25 Marks)",
          q3: "Q3. Criticize diffusion-based latency matrices compared to high-throughput flow architectures. (25 Marks)"
        }
      }[difficulty];
    } else {
      return {
        easy: {
          q1: "Q1. Explain Caesar cipher mechanics and modular mathematics. (10 Marks)",
          q2: "Q2. Detail structural blocks of standard symmetric Feistel ciphers. (20 Marks)",
          q3: "Q3. Explain potential vulnerabilities in one-time pad key reuse. (20 Marks)"
        },
        medium: {
          q1: "Q1. Contrast block ciphers in ECB mode versus CBC mode. (15 Marks)",
          q2: "Q2. Formulate active attack vectors on Triple DES systems. (20 Marks)",
          q3: "Q3. Evaluate standard Galois/Counter Mode (GCM) integrity checks. (25 Marks)"
        },
        hard: {
          q1: "Q1. Formulate algebraic attack models on AES key schedules. (20 Marks)",
          q2: "Q2. Propose a side-channel resistant implementation of AES-256 in firmware logic. (25 Marks)",
          q3: "Q3. Critique lightweight ciphers under active power-analysis monitoring vectors. (25 Marks)"
        }
      }[difficulty];
    }
  };

  const printExamSheet = () => {
    window.print();
  };

  const activeQs = (selectedExam && selectedExam.questions && selectedExam.questions.length >= 3)
    ? { q1: selectedExam.questions[0], q2: selectedExam.questions[1], q3: selectedExam.questions[2] }
    : getQuestions();

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Print CSS Inject */}
      <style>{`
        @media print {
          /* Reset scroll wrappers and container constraints for full pagination */
          html, body, #root, main, .flex-1, .overflow-y-auto {
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
          /* Hide all general UI pages */
          body * {
            visibility: hidden;
          }
          /* Make exam sheet and descendants visible */
          #printable-exam-area, #printable-exam-area * {
            visibility: visible;
            color: #000000 !important;
            background: transparent !important;
          }
          #printable-exam-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            padding: 30px !important;
            margin: 0 !important;
            border: none !important;
            background: #ffffff !important;
            box-shadow: none !important;
          }
          #printable-exam-area .exam-instructions {
            background: #f3f4f6 !important;
            border: 1px solid #d1d5db !important;
            padding: 12px !important;
            border-radius: 8px !important;
            color: #000000 !important;
          }
          #printable-exam-area h5, #printable-exam-area h4 {
            color: #000000 !important;
            font-weight: bold !important;
          }
        }
      `}</style>

      {/* Top Banner */}
      <div className="glass-panel p-5 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
        <div className="absolute top-0 right-0 w-80 h-40 bg-gradient-to-br from-cyber-violet/10 to-transparent blur-3xl -z-10" />
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 text-[9px] font-mono uppercase tracking-widest text-cyber-violet bg-cyber-violet/10 rounded-full border border-cyber-violet/20">Academic Autonomy Module</span>
          <h3 className="text-xl font-display font-bold text-white mt-1.5">Bloom-Taxonomy Exam Builder</h3>
          <p className="text-xs text-slate-400">Generate university-grade syllabus examinations, adapting randomized seeds to cognitive taxonomy thresholds.</p>
        </div>

        {compiledPaper && (
          <button
            onClick={() => setCompiledPaper(false)}
            className="px-4 py-1.5 bg-white/5 border border-white/10 hover:border-cyber-cyan text-slate-300 hover:text-white text-xs font-semibold rounded-xl transition-all"
          >
            Create New Exam
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Input Panel */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[480px] text-left">
          
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 text-cyber-cyan font-mono text-xs uppercase tracking-wider">
              <Sliders className="w-4 h-4 animate-pulse" />
              <span>Syllabus Parameters</span>
            </div>

            {/* Subject Select */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-semibold">Subject Discipline</label>
              <select
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (e.target.value !== 'Custom Subject') {
                    setCustomSubjectText('');
                  }
                }}
                className="w-full text-sm bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-cyber-violet cursor-pointer"
              >
                <option value="Distributed Cryptography">Distributed Cryptography (CS-402)</option>
                <option value="Quantum Compute Systems">Quantum Compute Systems (CS-415)</option>
                <option value="Advanced Neural Networks">Advanced Neural Networks (AI-301)</option>
                <option value="Symmetric Key Ciphers">Symmetric Key Ciphers (CS-311)</option>
                <option value="Custom Subject">-- Custom Subject Discipline --</option>
              </select>

              {subject === 'Custom Subject' && (
                <input
                  type="text"
                  placeholder="Enter custom subject name..."
                  value={customSubjectText}
                  onChange={(e) => setCustomSubjectText(e.target.value)}
                  disabled={isCompiling}
                  className="w-full text-xs bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyber-violet placeholder-slate-600 font-mono mt-2 animate-in slide-in-from-top-1 duration-200"
                />
              )}
            </div>

            {/* Difficulty select */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-semibold block">Difficulty Threshold</label>
              <div className="grid grid-cols-3 gap-2">
                {(['easy', 'medium', 'hard'] as const).map(d => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`py-2 text-xs font-bold rounded-xl transition-all border ${
                      difficulty === d 
                        ? 'bg-cyber-violet text-white border-cyber-violet shadow-lg shadow-cyber-violet/20' 
                        : 'glass-panel border-white/5 hover:border-white/20 text-slate-400 hover:text-white'
                    }`}
                  >
                    {d.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Bloom's Taxonomy Weighting Controllers */}
            <div className="space-y-4 pt-4 border-t border-dark-border/40">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Bloom's Taxonomy Weights</span>
                <span className="text-cyber-cyan font-bold">Total: {bloomRemembering + bloomApplying + bloomEvaluating}%</span>
              </div>

              {/* Slider 1: Remembering */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Remembering & Recalling</span>
                  <span className="text-cyber-cyan font-mono font-semibold">{bloomRemembering}%</span>
                </div>
                <input
                  type="range" min="10" max="60"
                  value={bloomRemembering}
                  onChange={(e) => handleSliderChange('rem', Number(e.target.value))}
                  className="w-full accent-cyber-cyan h-1.5 bg-black/60 rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 2: Applying */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Problem Application</span>
                  <span className="text-cyber-violet font-mono font-semibold">{bloomApplying}%</span>
                </div>
                <input
                  type="range" min="10" max="60"
                  value={bloomApplying}
                  onChange={(e) => handleSliderChange('app', Number(e.target.value))}
                  className="w-full accent-cyber-violet h-1.5 bg-black/60 rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 3: Evaluating */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Critical Evaluation</span>
                  <span className="text-cyber-rose font-mono font-semibold">{bloomEvaluating}%</span>
                </div>
                <input
                  type="range" min="10" max="60"
                  value={bloomEvaluating}
                  onChange={(e) => handleSliderChange('eval', Number(e.target.value))}
                  className="w-full accent-cyber-rose h-1.5 bg-black/60 rounded-lg cursor-pointer"
                />
              </div>
            </div>

          </div>

          {/* Core Dispatch Button */}
          <div className="pt-6 border-t border-dark-border/40 mt-4">
            {isCompiling ? (
              <button
                className="w-full py-3 bg-cyber-cyan/20 border border-cyber-cyan text-cyber-cyan font-bold font-display text-sm rounded-xl flex items-center justify-center gap-2 cursor-wait animate-pulse"
                disabled
              >
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Compiling Exam Vectors...</span>
              </button>
            ) : (
              <button
                onClick={handleCompile}
                className="w-full py-3 bg-cyber-indigo hover:bg-cyber-violet text-white font-bold font-display text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyber-indigo/20"
              >
                <BookOpen className="w-4 h-4" />
                <span>Compile Syllabus Paper</span>
              </button>
            )}
          </div>
          {/* Dynamic Compiled Exams History List */}
          {examsHistory.length > 0 && !isCompiling && (
            <div className="pt-4 border-t border-white/5 space-y-2 mt-4">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Compiled Papers History</span>
              <div className="max-h-36 overflow-y-auto space-y-1.5 scrollbar-thin pr-1">
                {examsHistory.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedExam(item);
                      setSubject(item.title.replace(' End-Term Exam', ''));
                      setDifficulty(item.difficulty);
                      setCompiledPaper(true);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-start gap-2 ${
                      selectedExam?.id === item.id && compiledPaper
                        ? 'bg-cyber-violet/15 border-cyber-violet/40 text-white font-semibold'
                        : 'bg-black/20 border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5 text-cyber-violet" />
                    <div className="truncate">
                      <div className="truncate font-display font-medium text-[11px]">{item.title}</div>
                      <span className="text-[9px] font-mono text-slate-500">{item.class_code} • {item.difficulty.toUpperCase()} • {item.created_at ? item.created_at.substring(0, 10) : '2026-05-30'}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Compiled paper on-screen visualizer */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[480px] text-left">
          
          {!compiledPaper ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3">
              <Layers className="w-12 h-12 text-slate-600 animate-pulse" />
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-white">Syllabus Exam Previewer</h4>
                <p className="text-xs text-slate-400 max-w-xs">Configure syllabus weights and difficulty ratings on the left to review the fully compiled academic test sheet on this HUD panel.</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between space-y-4 animate-in fade-in duration-300">
              
              {/* Paper Header */}
              <div className="flex items-center justify-between border-b border-dark-border/60 pb-3">
                <div className="space-y-0.5 text-left">
                  <span className="text-[10px] text-cyber-cyan font-mono uppercase tracking-widest">Compiler Sync Completed</span>
                  <h4 className="text-sm font-semibold text-white">Academic Exam Paper View</h4>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={printExamSheet}
                    className="px-3.5 py-1.5 bg-cyber-indigo hover:bg-cyber-violet text-white rounded-xl flex items-center gap-1.5 text-xs font-semibold font-mono transition-colors shadow-md"
                    title="Launch Print Layout Dialog"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Exam Sheet</span>
                  </button>
                </div>
              </div>

              {/* Formatted Paper */}
              <div 
                id="printable-exam-area"
                className="flex-1 bg-black/60 border border-white/5 rounded-2xl p-5 overflow-y-auto max-h-[320px] text-slate-300 text-xs font-mono space-y-4 leading-relaxed text-left selection:bg-cyber-violet"
              >
                
                {/* University Header */}
                <div className="text-center space-y-1 border-b border-dashed border-white/10 pb-3 select-none">
                  <h5 className="font-bold text-white text-sm uppercase">AUTONOMOUS UNIVERSITY OF TECHNOLOGY</h5>
                  <p className="text-[9px] text-slate-400">DEPARTMENT OF AUTONOMOUS SYSTEMS & LOGIC</p>
                  <p className="text-[10px] text-white uppercase tracking-wider">{subject} (END-TERM EVALUATION)</p>
                  <div className="flex justify-between text-[8px] text-slate-500 pt-1">
                    <span>Allocated Marks: 100 Marks</span>
                    <span>Duration: 180 Minutes</span>
                  </div>
                </div>

                {/* Instructions */}
                <div className="space-y-1 bg-white/5 p-2.5 rounded-xl border border-white/5 text-[9.5px] exam-instructions">
                  <span className="text-white font-semibold">General Instructions:</span>
                  <p>1. Answer all parts. All algorithm constructs must explain core time/space bounds.</p>
                  <p>2. Security architecture schemas must prevent side-channel leakage vectors.</p>
                </div>

                {/* Section A - Recall */}
                <div className="space-y-3">
                  <span className="text-white font-bold text-[10px] uppercase tracking-wider border-b border-white/5 pb-0.5 block">Section A: Systems Foundation (Recall — {bloomRemembering}%)</span>
                  
                  <div className="space-y-1">
                    <p className="text-white font-semibold">{activeQs.q1}</p>
                    <p className="text-slate-400 pl-4">Focus areas: Define core states, state variables, and execution thresholds.</p>
                  </div>
                </div>

                {/* Section B - Application */}
                <div className="space-y-3">
                  <span className="text-white font-bold text-[10px] uppercase tracking-wider border-b border-white/5 pb-0.5 block">Section B: Application Scenarios (Problem Solving — {bloomApplying}%)</span>
                  
                  <div className="space-y-1">
                    <p className="text-white font-semibold">{activeQs.q2}</p>
                    <p className="text-slate-400 pl-4">Focus areas: Illustrate state machine logic and describe concurrency control bounds.</p>
                  </div>
                </div>

                {/* Section C - Evaluate */}
                <div className="space-y-3">
                  <span className="text-white font-bold text-[10px] uppercase tracking-wider border-b border-white/5 pb-0.5 block">Section C: Critical Architecture Evaluation (Analyze & Evaluate — {bloomEvaluating}%)</span>
                  
                  <div className="space-y-1">
                    <p className="text-white font-semibold">{activeQs.q3}</p>
                    <p className="text-slate-400 pl-4">Focus areas: Identify edge-case vulnerability vectors and draft mitigation modules.</p>
                  </div>
                </div>

              </div>

              <div className="text-[10px] text-slate-400 leading-normal flex items-start gap-1 font-mono">
                <span>⚡</span>
                <span>The exam paper is synthesized with difficulty weighting: **{difficulty.toUpperCase()}**. Standard Bloom Taxonomy nodes satisfied.</span>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
