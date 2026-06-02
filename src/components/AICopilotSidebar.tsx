import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, Sparkles, X, ChevronRight, Terminal } from 'lucide-react';

interface AICopilotSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  userRole: 'student' | 'professor' | 'admin';
  studentData: any;
  setStudentData: React.Dispatch<React.SetStateAction<any>>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function AICopilotSidebar({
  isOpen,
  onClose,
  userRole,
  studentData,
  setStudentData,
  activeTab,
  setActiveTab
}: AICopilotSidebarProps) {
  // Register props to silence unused parameter checks
  if (activeTab === 'undefined' || !setStudentData) {
    console.log(activeTab);
  }

  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'assistant'; text: string; time: string; isCode?: boolean }>>([
    {
      sender: 'assistant',
      text: `Greetings. I am the CampusOS Autonomous Copilot. I have mapped your profile to the Academic Digital Twin. How can I guide you today?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechWave, setSpeechWave] = useState<number[]>(Array(15).fill(10));
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Voice waves simulation
  useEffect(() => {
    let interval: any;
    if (isListening) {
      interval = setInterval(() => {
        setSpeechWave(Array(15).fill(0).map(() => Math.floor(Math.random() * 40) + 5));
      }, 100);
    } else {
      setSpeechWave(Array(15).fill(5));
    }
    return () => clearInterval(interval);
  }, [isListening]);

  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev: any) => [...prev, { sender: 'user', text, time: timestamp }]);
    if (!textToSend) setInput('');

    setIsTyping(true);

    // Simulate AI response based on topic
    setTimeout(() => {
      let reply = "";
      const lower = text.toLowerCase();
      
      if (lower.includes('twin') || lower.includes('gpa') || lower.includes('placement') || lower.includes('readiness')) {
        reply = `Analyzing Academic Digital Twin for Alex Mercer... \nCurrently, your Semester GPA projection stands at **${studentData.twin.gpaProjection}** with a placement readiness score of **${studentData.twin.placementScore}%**. \nI have identified a skill gap in **Distributed Systems**. Accelerate your study routine by 2 hours/week or register for the Advanced System Architecture certification to boost your readiness to **87%**.`;
      } else if (lower.includes('attendance')) {
        reply = `Your overall attendance is **${studentData.attendance.overall}%**. You have a solid buffer of **5%** above the strict 75% threshold in all active modules. However, in **Distributed Systems (CS-302)** you are at **76%**—I advise scanning your attendance via QR or Face Scan in the next class to maintain compliance.`;
      } else if (lower.includes('backlog') || lower.includes('risk')) {
        reply = `Autonomous risk analysis indicates a **${studentData.twin.backlogProbability}%** backlog probability. This is classified as **EXCEPTIONAL LOW RISK**. Your performance in quizzes has mitigated standard risk margins. Keep up the consistent notes summation!`;
      } else if (lower.includes('generate quiz') || lower.includes('quiz')) {
        setActiveTab('notes');
        reply = `Navigating to the AI Note Generator. I have loaded a 5-question micro-evaluation quiz on your latest scanned notes ("Distributed Consensus"). Please complete it to update your placement readiness!`;
      } else if (lower.includes('grade') || lower.includes('plagiarism')) {
        setActiveTab('evaluation');
        reply = `Transitioning to the AI Assignment Grader. I have loaded the plagiarism scan details for "Distributed consensus.pdf". Grade projection is **A (92/100)** with zero flagged anomalies.`;
      } else if (userRole === 'professor' && (lower.includes('exam') || lower.includes('paper'))) {
        setActiveTab('exams');
        reply = `Switched to the AI Exam Generator panel. You can now adjust Bloom's Taxonomy percentages and construct a customized exam paper for 'Distributed Systems'.`;
      } else if (userRole === 'admin' && (lower.includes('alert') || lower.includes('warning'))) {
        setActiveTab('admin');
        reply = `Switched to the Admin Console. I have queued a proactive alert email draft for 3 students who dropped below 60% attendance in CS-301. Tap 'Dispatch' to finalize.`;
      } else {
        reply = `Understood. The autonomous campus index shows that the library database has indexed 4 new papers regarding your current coursework. Would you like me to compile a reading summary or structure a study roadmap?`;
      }

      setIsTyping(false);
      setMessages((prev: any) => [...prev, {
        sender: 'assistant',
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1500);
  };

  const startVoiceInput = () => {
    if (isListening) {
      setIsListening(false);
      // Simulate typing query
      setInput("Check my Academic Digital Twin placement readiness");
      setTimeout(() => {
        handleSend("Check my Academic Digital Twin placement readiness");
      }, 500);
    } else {
      setIsListening(true);
      setInput('');
      // Auto-off voice after 3 seconds
      setTimeout(() => {
        setIsListening(false);
        const voiceCommands = [
          "Explain my placement readiness",
          "Is my attendance safe?",
          "Generate a quiz on Distributed Systems",
        ];
        const randomCommand = voiceCommands[Math.floor(Math.random() * voiceCommands.length)];
        setInput(randomCommand);
        setTimeout(() => {
          handleSend(randomCommand);
        }, 600);
      }, 3000);
    }
  };

  if (!isOpen) return null;

  const quickPrompts = userRole === 'student' ? [
    { label: "Analyze My Twin", text: "Analyze my Academic Digital Twin placement readiness" },
    { label: "Check Attendance Risk", text: "Is my overall attendance safe?" },
    { label: "Generate Quiz", text: "Generate a quiz from my notes" }
  ] : userRole === 'professor' ? [
    { label: "Exam Builder Help", text: "How do I use Bloom's Taxonomy for the exams?" },
    { label: "Grade Distributions", text: "Show class grading averages" }
  ] : [
    { label: "Student Risk Report", text: "Show students at risk of attendance default" },
    { label: "System Operational Logs", text: "Are there any attendance scanner anomalies?" }
  ];

  return (
    <div className="fixed inset-y-0 right-0 w-96 glass-panel-heavy border-l border-dark-border z-50 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-4 border-b border-dark-border flex items-center justify-between bg-dark-bg/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyber-cyan animate-pulse" />
          <div>
            <h3 className="font-display font-semibold text-white tracking-wide">CampusOS Copilot</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-[10px] text-slate-400 font-mono">Autonomous Core v2.6</span>
            </div>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} animate-in fade-in duration-200`}
          >
            <div className="flex items-center gap-1 mb-1">
              <span className="text-[10px] text-slate-500 font-mono">{msg.sender === 'user' ? 'You' : 'Copilot'}</span>
              <span className="text-[9px] text-slate-600 font-mono">({msg.time})</span>
            </div>
            
            <div className={`p-3 rounded-2xl max-w-[85%] text-sm ${
              msg.sender === 'user' 
                ? 'bg-cyber-indigo text-white rounded-tr-none' 
                : 'glass-panel text-slate-200 rounded-tl-none border-l-2 border-l-cyber-cyan'
            }`}>
              <p className="whitespace-pre-line leading-relaxed font-sans">{msg.text}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex flex-col items-start animate-in fade-in duration-200">
            <div className="flex items-center gap-1 mb-1">
              <span className="text-[10px] text-slate-500 font-mono">Copilot</span>
              <span className="text-[9px] text-slate-600 font-mono animate-pulse">(Analyzing...)</span>
            </div>
            <div className="p-3.5 rounded-2xl glass-panel rounded-tl-none border-l-2 border-l-cyber-cyan flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-cyan animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-indigo animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-violet animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Voice Wave Visualizer */}
      {isListening && (
        <div className="px-4 py-2 border-t border-dark-border/40 bg-dark-bg/60 flex flex-col items-center gap-2">
          <div className="flex items-end justify-center gap-0.5 h-12 w-full">
            {speechWave.map((h, i) => (
              <div 
                key={i} 
                className="w-1 bg-gradient-to-t from-cyber-cyan to-cyber-indigo rounded-full transition-all duration-100" 
                style={{ height: `${h}px` }} 
              />
            ))}
          </div>
          <span className="text-[10px] text-cyber-cyan font-mono animate-pulse uppercase tracking-widest">Listening for voice triggers...</span>
        </div>
      )}

      {/* Quick Prompts */}
      <div className="p-3 border-t border-dark-border/40 bg-dark-bg/40 space-y-2">
        <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono">
          <Terminal className="w-3.5 h-3.5 text-cyber-cyan" />
          <span>Quick Contextual Actions</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(qp.text)}
              className="text-[11px] font-sans px-2.5 py-1 rounded-full glass-card hover:bg-white/5 text-slate-300 hover:text-white transition-all flex items-center gap-1 border border-white/5"
            >
              <span>{qp.label}</span>
              <ChevronRight className="w-3 h-3 text-cyber-cyan" />
            </button>
          ))}
        </div>
      </div>

      {/* Input panel */}
      <div className="p-3 border-t border-dark-border bg-dark-bg/90 flex items-center gap-2">
        <button
          onClick={startVoiceInput}
          className={`p-2.5 rounded-xl border flex items-center justify-center transition-all ${
            isListening 
              ? 'bg-cyber-rose/20 border-cyber-rose text-cyber-rose animate-pulse' 
              : 'glass-panel border-white/10 hover:border-cyber-cyan hover:text-cyber-cyan text-slate-400'
          }`}
          title="Simulate Voice Navigation"
        >
          {isListening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
        </button>
        
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask copilot or command system..."
          className="flex-1 text-sm bg-black/60 border border-white/5 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-cyber-indigo placeholder-slate-500 font-sans"
        />

        <button
          onClick={() => handleSend()}
          className="p-2.5 bg-cyber-indigo hover:bg-cyber-violet text-white rounded-xl flex items-center justify-center transition-colors shadow-lg shadow-cyber-indigo/20"
        >
          <Send className="w-4.5 h-4.5" />
        </button>
      </div>
    </div>
  );
}
