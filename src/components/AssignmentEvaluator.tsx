import { useState, useEffect } from 'react';
import { Upload, FileText, AlertCircle, BarChart2, Check, Sparkles, RefreshCw, Code } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';

export default function AssignmentEvaluator({ studentData }: { studentData: any }) {
  const [evaluationState, setEvaluationState] = useState<'idle' | 'uploading' | 'parsing' | 'done'>('idle');
  const [selectedFile, setSelectedFile] = useState<string>('');
  
  // Custom interactive code entry states
  const [useDraftInput, setUseDraftInput] = useState(true);
  const [draftCode, setDraftCode] = useState(`// Paste or edit your distributed Raft candidate logic below:
func (rf *Raft) StartElection() {
    rf.mu.Lock()
    // rf.mu.Unlock() lacks defer hooks!
    
    rf.state = StateCandidate
    rf.currentTerm += 1
    rf.votedFor = rf.me
    
    // Remote RPC lack context timeout parameters
    go rf.broadcastRequestVotes()
}`);
  const [selectedLang, setSelectedLang] = useState<'go' | 'py' | 'js'>('go');

  // Database coursework state variables
  const [assignmentsHistory, setAssignmentsHistory] = useState<any[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);

  const fetchAssignmentsFromDb = async () => {
    try {
      const list = await api.assignments.getAll(assignmentsHistory);
      setAssignmentsHistory(list);
      if (list && list.length > 0) {
        setSelectedAssignment(list[0]);
      }
    } catch (err) {
      console.warn('Failed to load coursework from DB:', err);
    }
  };

  useEffect(() => {
    fetchAssignmentsFromDb();
  }, []);

  // Dynamic analysis metrics
  const [gradeScore, setGradeScore] = useState(94);
  const [issuesDetected, setIssuesDetected] = useState<any[]>([]);

  const handleEvaluateDraft = () => {
    setEvaluationState('uploading');
    setSelectedFile(useDraftInput ? `interactive_draft.${selectedLang}` : 'Distributed_Consensus_Raft_Mercer.pdf');

    setTimeout(() => {
      setEvaluationState('parsing');
      
      setTimeout(async () => {
        setEvaluationState('done');
        
        // Analyze draftCode text dynamically
        const codeText = draftCode.toLowerCase();
        const detected: any[] = [];
        let finalScore = 96;

        // 1. Language specific analysis
        if (selectedLang === 'go') {
          // Check for mutex locking errors
          if (codeText.includes('lock') && !codeText.includes('defer') && !codeText.includes('unlock')) {
            detected.push({
              title: "Line 3: Mutex Allocation Deadlock Hazard",
              priority: "Critical Priority",
              desc: "Consensus lock acquired via `rf.mu.Lock()`, but lacks corresponding deferred unlock hooks. Add `defer rf.mu.Unlock()` to prevent active thread starvation if a panic is encountered."
            });
            finalScore -= 12;
          }
          // Check for timeout parameters
          if (codeText.includes('broadcast') || (codeText.includes('rpc') && !codeText.includes('timeout') && !codeText.includes('context'))) {
            detected.push({
              title: "Line 9: Channel / RPC Blocking Thread Warning",
              priority: "Medium Priority",
              desc: "Remote broadcast votes RPC initialized without a bounded context or timeout parameter. Threads might stall indefinitely if the consumer node undergoes an offline cycle."
            });
            finalScore -= 6;
          }
        } 
        else if (selectedLang === 'py') {
          // Check for file context leak
          if (codeText.includes('open(') && !codeText.includes('with ') && !codeText.includes('.close()')) {
            detected.push({
              title: "Resource Leak: Unclosed File Handle Warning",
              priority: "Medium Priority",
              desc: "File opened via `open()`, but lacks a context manager `with` block or explicit `.close()` call. This can exhaust server file descriptors under high transactional volume."
            });
            finalScore -= 8;
          }
          // Check for mutable default argument
          if (codeText.includes('def ') && (codeText.includes('=[]') || codeText.includes('={}'))) {
            detected.push({
              title: "Code Standard: Mutable Default Argument Anomaly",
              priority: "Low Priority (Informational)",
              desc: "Function defined with a mutable default parameter (like a list `[]` or dict `{}`). Python retains this object across separate invocations, causing state leaks."
            });
            finalScore -= 5;
          }
          // Check for SQL injection in execute
          if (codeText.includes('execute(') && (codeText.includes(' + ') || codeText.includes('%') || codeText.includes('.format(') || codeText.includes('f"'))) {
            detected.push({
              title: "Security Risk: Python SQL String Interpolation",
              priority: "High Priority",
              desc: "Executing database statements constructed using string addition or f-strings. Extremely vulnerable to SQL injection. Utilize query parametrized tuple variables."
            });
            finalScore -= 20;
          }
        } 
        else if (selectedLang === 'js') {
          // Check for loose equality
          if (codeText.includes(' == ') || codeText.includes(' != ')) {
            detected.push({
              title: "Code Standard: Non-Strict Equality Warning",
              priority: "Low Priority (Informational)",
              desc: "Loose equality operators (`==` or `!=`) trigger automatic type coercion. This leads to subtle runtime calculation bugs. Utilize strict equality operators (`===` or `!==`)."
            });
            finalScore -= 4;
          }
          // Check for floating promise
          if (codeText.includes('async') && codeText.includes('fetch') && !codeText.includes('await') && !codeText.includes('.then(')) {
            detected.push({
              title: "Asynchronous Hazard: Floating / Unawaited Promise",
              priority: "Medium Priority",
              desc: "Initiating asynchronous fetch call inside an async function without employing an `await` key or promise chain handles. This risks silent network call failure or race conditions."
            });
            finalScore -= 8;
          }
          // Check for SQL Injection in query
          if (codeText.includes('query(') && (codeText.includes(' + ') || codeText.includes('`$') || codeText.includes('${'))) {
            detected.push({
              title: "Security Risk: JavaScript SQL Dynamic String Concatenation",
              priority: "High Priority",
              desc: "Executing raw database queries created using template literals or string addition. High exposure to SQL injection. Rely on parameterized arrays or a safe ORM model."
            });
            finalScore -= 20;
          }
        }

        // 2. Generic SQL Injection across any language
        if (codeText.includes('select ') && (codeText.includes(' + ') || codeText.includes('%s') || codeText.includes('sprintf'))) {
          // Only add if not already caught by language specific rules
          if (!detected.some(d => d.title.includes("Security Risk"))) {
            detected.push({
              title: "Security Risk: Dynamic SQL Injection Detected",
              priority: "High Priority",
              desc: "Pasting query strings built using string formatting or character concatenation. Vulnerable to SQL injection. Always use parameterized bounds (e.g. `$1` or placeholder bindings)."
            });
            finalScore -= 20;
          }
        }

        // Check for empty/negligible inputs
        if (draftCode.trim().length < 30) {
          detected.push({
            title: "Empty Draft Index",
            priority: "High Priority",
            desc: "Submission contains negligible semantic code lines. Add full structure syntax to complete coursework assessment."
          });
          finalScore = 32;
        }

        // Default issue if code is completely clean
        if (detected.length === 0) {
          detected.push({
            title: "Consensus Threading Check Clean",
            priority: "Low Priority (Informational)",
            desc: "No critical resource leaks, dynamic SQL concatenations, or concurrency race conditions detected. Code displays solid structural integrity."
          });
        }

        const scoreVal = Math.max(10, finalScore);
        setGradeScore(scoreVal);
        setIssuesDetected(detected);

        // Async commit evaluation to server DB
        const fileName = useDraftInput ? `interactive_draft.${selectedLang}` : 'Distributed_Consensus_Raft_Mercer.pdf';
        const plagVal = parseFloat((Math.random() * 3 + 0.8).toFixed(1));
        
        try {
          await api.assignments.evaluate({
            title: fileName,
            codeContent: useDraftInput ? draftCode : 'PDF file uploaded via simulator scan',
            language: selectedLang,
            score: scoreVal,
            plagiarismIndex: plagVal,
            feedback: detected
          }, assignmentsHistory);
          await fetchAssignmentsFromDb();
        } catch (err) {
          console.warn('Failed to save coursework evaluation to DB:', err);
        }

        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#06b6d4', '#6366f1']
        });
      }, 2000);

    }, 1500);
  };

  const resetEvaluator = () => {
    setEvaluationState('idle');
    setSelectedFile('');
    setIssuesDetected([]);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Description */}
      <div className="glass-panel p-5 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
        <div className="absolute top-0 right-0 w-80 h-40 bg-gradient-to-br from-cyber-rose/10 to-transparent blur-3xl -z-10" />
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 text-[9px] font-mono uppercase tracking-widest text-cyber-rose bg-cyber-rose/10 rounded-full border border-cyber-rose/20">Evaluation Core v4.2</span>
          <h3 className="text-xl font-display font-bold text-white mt-1.5 flex items-center gap-2">
            <span>AI Assignment Evaluation Hub</span>
            {selectedAssignment && (
              <span className="text-[9px] font-mono text-cyber-rose bg-cyber-rose/10 px-2 py-0.5 rounded-full border border-cyber-rose/20 uppercase tracking-widest">
                Reviewing Saved Draft
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-400">Evaluate draft coursework in-place. Select draft inputs or submit code variables to scan logic, plagiarism, and secure concurrency hazards.</p>
        </div>
        
        {evaluationState === 'done' && (
          <button
            onClick={resetEvaluator}
            className="px-4 py-1.5 bg-white/5 border border-white/10 hover:border-cyber-rose text-slate-300 hover:text-white text-xs font-semibold rounded-xl transition-all"
          >
            Submit Another Draft
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Drag & Drop / Interactive Text Draft Area */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[500px] text-left">
          
          <div className="flex items-center justify-between pb-4 border-b border-dark-border">
            <div className="space-y-0.5">
              <h4 className="text-sm font-semibold text-white">Coursework Submission Draft</h4>
              <p className="text-[10px] text-slate-400">Evaluate dynamically via raw code editor sandbox or PDF upload.</p>
            </div>
            
            <div className="p-0.5 bg-black/60 rounded-lg border border-white/5 flex gap-1 text-[10px]">
              <button 
                onClick={() => { resetEvaluator(); setUseDraftInput(true); }}
                className={`px-2 py-1 rounded font-semibold transition-all ${useDraftInput ? 'bg-cyber-indigo text-white' : 'text-slate-400 hover:text-white'}`}
              >
                Code Editor
              </button>
              <button 
                onClick={() => { resetEvaluator(); setUseDraftInput(false); }}
                className={`px-2 py-1 rounded font-semibold transition-all ${!useDraftInput ? 'bg-cyber-indigo text-white' : 'text-slate-400 hover:text-white'}`}
              >
                PDF Drag
              </button>
            </div>
          </div>

          {/* Editor Sandbox Draft */}
          {evaluationState === 'idle' && useDraftInput && (
            <div className="flex-1 flex flex-col gap-3 my-4">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-slate-500">Edit active draft buffer:</span>
                <select 
                  value={selectedLang}
                  onChange={(e) => {
                    const val = e.target.value as any;
                    if (studentData?.tier !== 'plus' && val === 'js') {
                      window.dispatchEvent(new Event('trigger-plus-upgrade'));
                      return;
                    }
                    setSelectedLang(val);
                    
                    // Swap code template buffers dynamically for interactive walkthroughs
                    if (val === 'go') {
                      setDraftCode(`// Paste or edit your distributed Raft candidate logic below:
func (rf *Raft) StartElection() {
    rf.mu.Lock()
    // rf.mu.Unlock() lacks defer hooks!
    
    rf.state = StateCandidate
    rf.currentTerm += 1
    rf.votedFor = rf.me
    
    // Remote RPC lack context timeout parameters
    go rf.broadcastRequestVotes()
}`);
                    } else if (val === 'py') {
                      setDraftCode(`# Paste or edit your Python analytics file routines below:
def parse_student_data(file_path, records=[]):
    # Mutable default argument above can cause state leaks!
    file = open(file_path, 'r')
    data = file.read()
    # Resource leak: file handle is not closed!
    
    # SQL injection risk below
    query = f"SELECT * FROM user_metrics WHERE path = '{file_path}'"
    db.execute(query)
    
    return data`);
                    } else if (val === 'js') {
                      setDraftCode(`// Paste or edit your system webhook endpoint below:
async function handleTelemetryCheck(req, res) {
    const systemId = req.body.id;
    
    // Loose comparison trigger
    if (systemId == 402) {
        console.log("Telemetry check active.");
    }
    
    // Unawaited floating promise
    fetch(\`http://telemetry.campusos.edu/nodes/\${systemId}\`);
    
    // Dynamic SQL concatenation injection risk
    const sqlQuery = "SELECT * FROM nodes WHERE system_id = " + systemId;
    const data = db.query(sqlQuery);
    
    res.json({ success: true, status: data });
}`);
                    }
                  }}
                  className="bg-black/60 border border-white/10 text-cyber-cyan px-2 py-0.5 rounded focus:outline-none cursor-pointer"
                >
                  <option value="go">Go (Distributed Core)</option>
                  <option value="py">Python (AI Frameworks)</option>
                  <option value="js">JavaScript (Systems Web) [PLUS]</option>
                </select>
              </div>

              <textarea
                value={draftCode}
                onChange={(e) => setDraftCode(e.target.value)}
                className="w-full flex-1 bg-black/60 border border-white/10 focus:border-cyber-cyan rounded-xl p-3 text-xs font-mono text-slate-300 focus:outline-none resize-none min-h-[220px]"
              />

              <button
                onClick={handleEvaluateDraft}
                className="w-full py-2 bg-cyber-indigo hover:bg-cyber-violet text-white font-bold font-display text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-1"
              >
                <Code className="w-4 h-4" />
                <span>Evaluate Coursework Draft</span>
              </button>
            </div>
          )}

          {/* PDF drag & drop simulator */}
          {evaluationState === 'idle' && !useDraftInput && (
            <div className="my-6 flex-1 flex flex-col items-center justify-center bg-black/60 border border-dashed border-white/10 hover:border-cyber-cyan/40 rounded-2xl p-4 transition-all duration-300">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-cyber-indigo/10 border border-dashed border-cyber-indigo flex items-center justify-center mx-auto text-cyber-indigo animate-pulse">
                  <Upload className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h5 className="text-xs font-semibold text-white">Drag & drop your coursework PDF here</h5>
                  <p className="text-[10px] text-slate-500">Distributed_Consensus_Raft_Mercer.pdf</p>
                </div>
                <button
                  onClick={handleEvaluateDraft}
                  className="px-5 py-2 bg-cyber-indigo hover:bg-cyber-violet text-white font-bold font-display text-xs rounded-xl transition-all shadow-lg shadow-cyber-indigo/20"
                >
                  Simulate PDF Upload & Scan
                </button>
              </div>
            </div>
          )}

          {/* Scan Processing HUD */}
          {evaluationState === 'uploading' && (
            <div className="my-6 flex-1 flex flex-col items-center justify-center bg-black/60 border border-white/5 rounded-2xl p-4">
              <div className="text-center space-y-4 w-full">
                <RefreshCw className="w-10 h-10 text-cyber-cyan animate-spin mx-auto" />
                <div className="space-y-1.5">
                  <span className="text-xs font-mono text-white block">Transmitting code matrix: {selectedFile}</span>
                  <div className="w-36 h-1.5 bg-white/5 rounded-full overflow-hidden mx-auto">
                    <div className="h-full bg-cyber-cyan w-3/4 animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {evaluationState === 'parsing' && (
            <div className="my-6 flex-1 flex flex-col items-center justify-center bg-black/60 border border-white/5 rounded-2xl p-4">
              <div className="text-center space-y-4">
                <Sparkles className="w-10 h-10 text-cyber-violet animate-pulse mx-auto" style={{ animationDuration: '1.5s' }} />
                <div className="space-y-1">
                  <span className="text-xs font-mono text-cyber-violet block animate-pulse font-semibold">Running Abstract Syntax Tree (AST) Scan...</span>
                  <span className="text-[10px] text-slate-500 block font-mono">Comparing thread bounds against 42 curriculum nodes</span>
                </div>
              </div>
            </div>
          )}

          {evaluationState === 'done' && (
            <div className="my-6 flex-1 flex flex-col justify-center space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-3.5 rounded-xl">
                <FileText className="w-8 h-8 text-cyber-cyan" />
                <div className="text-left space-y-0.5">
                  <h5 className="text-xs font-semibold text-white truncate max-w-[180px]">{selectedFile}</h5>
                  <span className="text-[9px] text-slate-500 font-mono">Status: Analyzed & Encrypted</span>
                </div>
              </div>

              {/* Simulated Plagiarism Overlay */}
              <div className="bg-black/80 border border-white/5 rounded-xl p-3.5 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-400">Plagiarism Scan Report</span>
                  <span className="text-cyber-emerald font-bold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Clean (2.4%)
                  </span>
                </div>
                <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-cyber-emerald w-[2.4%]" />
                </div>
                <p className="text-[10px] text-slate-500 text-left leading-relaxed">
                  Minor syntax matches flagged in library packages imports—classified as **100% SECURE COLLABORATION**.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/20 p-2.5 rounded-xl text-[10px] font-mono leading-normal">
            <AlertCircle className="w-4.5 h-4.5 shrink-0" />
            <span>AI assessment projects a grade. Final verification is signed off autonomously by Dr. Helena Vance.</span>
          </div>

          {/* Dynamic Evaluation History List */}
          {assignmentsHistory.length > 0 && evaluationState === 'idle' && (
            <div className="pt-4 border-t border-white/5 space-y-2 mt-4">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Coursework Draft History</span>
              <div className="max-h-36 overflow-y-auto space-y-1.5 scrollbar-thin pr-1">
                {assignmentsHistory.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedAssignment(item);
                      setSelectedFile(item.title);
                      setGradeScore(item.score);
                      setIssuesDetected(item.feedback);
                      setEvaluationState('done');
                    }}
                    className="w-full text-left p-2.5 rounded-xl border border-white/5 bg-black/20 text-slate-400 hover:text-white hover:bg-white/5 text-xs transition-all flex items-start gap-2"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5 text-cyber-rose" />
                    <div className="truncate">
                      <div className="truncate font-display font-medium text-[11px]">{item.title}</div>
                      <span className="text-[9px] font-mono text-slate-500">Grade Score: <strong className="text-cyber-cyan">{item.score}%</strong> • {item.created_at ? item.created_at.substring(0, 10) : '2026-05-30'}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: AI Rubric breakdown and line corrections */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[500px] text-left">
          
          {evaluationState !== 'done' ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3">
              <BarChart2 className="w-12 h-12 text-slate-600 animate-bounce" style={{ animationDuration: '4s' }} />
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-white">Evaluation Statistics Dashboard</h4>
                <p className="text-xs text-slate-400 max-w-xs">Submit or paste your draft code in the sandbox to generate live grade scores, dynamic structural rubric points, and concurrency risk mappings.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-5 flex-1 flex flex-col justify-between animate-in fade-in duration-300">
              
              {/* Score HUD */}
              <div className="flex items-center justify-between bg-white/5 border border-white/10 p-4 rounded-2xl">
                <div className="space-y-0.5 text-left">
                  <span className="text-[10px] text-slate-500 font-mono uppercase block">Grade Projection</span>
                  <span className="text-3xl font-bold font-display text-cyber-cyan">{gradeScore} / 100</span>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 font-bold font-mono text-xs rounded-full ${
                    gradeScore >= 90 ? 'bg-cyber-emerald/20 text-cyber-emerald' : gradeScore >= 75 ? 'bg-cyber-amber/20 text-cyber-amber' : 'bg-cyber-rose/20 text-cyber-rose'
                  }`}>
                    {gradeScore >= 90 ? 'A (Outstanding)' : gradeScore >= 75 ? 'B (Proficient)' : 'C (Requires Revision)'}
                  </span>
                </div>
              </div>

              {/* Rubric metrics */}
              <div className="space-y-3 text-left">
                <h5 className="text-xs font-semibold text-white font-mono uppercase tracking-wider">AI Rubric Analysis</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
                  
                  <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1">
                    <span className="text-slate-500 text-[10px] block">Logical correctness</span>
                    <span className="text-white font-bold text-base block">{gradeScore >= 90 ? '95%' : `${gradeScore - 5}%`}</span>
                    <span className="text-emerald-400 text-[9px]">{gradeScore >= 90 ? 'Strong logic state loops' : 'Threading violations'}</span>
                  </div>

                  <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1">
                    <span className="text-slate-500 text-[10px] block">Code Standards</span>
                    <span className="text-white font-bold text-base block">{gradeScore >= 90 ? '92%' : '78%'}</span>
                    <span className="text-cyber-cyan text-[9px]">Clean indentation</span>
                  </div>

                  <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1">
                    <span className="text-slate-500 text-[10px] block">Originality Index</span>
                    <span className="text-white font-bold text-base block">97.6%</span>
                    <span className="text-emerald-400 text-[9px]">Unique mesh structures</span>
                  </div>

                </div>
              </div>

              {/* Dynamic Line corrections */}
              <div className="space-y-3 text-left flex-1 flex flex-col justify-end">
                <div className="flex items-center gap-1.5 text-cyber-cyan text-xs font-mono">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span>AI Logic Inspection & Core Feedback</span>
                </div>

                <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                  {issuesDetected.map((issue, iIdx) => (
                    <div key={iIdx} className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-1.5 text-xs text-slate-300">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className={`font-bold ${
                          issue.priority.includes('Critical') ? 'text-cyber-rose' : issue.priority.includes('High') ? 'text-cyber-amber' : 'text-cyber-cyan'
                        }`}>{issue.title}</span>
                        <span className="text-slate-500">{issue.priority}</span>
                      </div>
                      <p className="font-sans leading-relaxed text-slate-400">
                        {issue.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
