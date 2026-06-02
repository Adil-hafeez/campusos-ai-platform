import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, FileText, CheckCircle2, HelpCircle, RefreshCw, Layers } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';

interface NoteProps {
  studentData: any;
  setStudentData: React.Dispatch<React.SetStateAction<any>>;
}

const PREBAKED_LECTURES = {
  raft: {
    title: "Lecture #12: Distributed Consensus & Raft Protocol",
    summary: "Distributed consensus, Raft state machines, and split-brain recovery.",
    transcript: `## Lecture #12: Distributed Consensus & Raft Protocol
Course Code: **CS-302** • Professor: **Dr. Helena Vance**

Distributed consensus is a fundamental problem in cloud architecture, ensuring that a cluster of separate machines can agree on system values or state transitions despite network failures or crashed nodes.

### 1. Leader Election Mechanics
In Raft, a cluster node is always in one of three states:
- **Leader**: Manages all client writes and schedules active heartbeats.
- **Follower**: Passive responder to heartbeats and election candidates.
- **Candidate**: Ephemeral state entered when follower times out without receiving leader heartbeats.

\`\`\`go
// Raft Candidate transition signature
func (rf *Raft) startElection() {
    rf.state = Candidate
    rf.currentTerm += 1
    rf.votedFor = rf.me
    rf.sendRequestVoteRPCs()
}
\`\`\`

### 2. Log Replication & Commit Index
Once a Leader is confirmed, client requests are buffered as log indices.
1. Client sends write transaction to Leader.
2. Leader appends entry to its log and sends an **AppendEntriesRPC** to all followers.
3. Once a majority of followers acknowledge, the Leader marks the state as **Committed** and notifies clients.`,
    flashcards: [
      { q: "What is Raft Consensus?", a: "A consensus algorithm designed to manage a replicated log across cluster servers, prioritizing legibility and partition tolerance." },
      { q: "Explain 'Split Brain' anomaly.", a: "A failure scenario where network partitions divide a cluster into disjoint subsets, each electing its own separate leader." },
      { q: "What is Raft Election Timeout?", a: "A randomized interval (typically 150ms - 300ms) that followers wait before initiating a candidate state transformation." },
      { q: "What is the purpose of appendEntries RPC?", a: "Used by leaders to replicate logs and coordinate system-wide commit updates, serving as the heartbeat vector." }
    ],
    quiz: [
      {
        q: "Which state transition is initiated when a Raft follower's heartbeat timer expires?",
        options: ["Transition to Leader directly", "Transform into Candidate state", "Signal a split-brain warning", "Acknowledge AppendEntriesRPC"],
        correct: 1
      },
      {
        q: "What is the primary role of the Leader node in Raft consensus?",
        options: ["Replicate static local storage", "Approve system compiler configs", "Schedule heartbeats and coordinate client logs", "Shut down inactive virtual instances"],
        correct: 2
      },
      {
        q: "How does Raft mitigate the split-brain hazard?",
        options: ["Enforcing odd-numbered cluster quorums", "Deploying JWT token hashes", "Shutting down the candidate nodes", "Forcing direct RPC threads"],
        correct: 0
      },
      {
        q: "What is the typical recommended range for Raft's randomized election timeouts?",
        options: ["10s - 30s", "150ms - 300ms", "5ms - 12ms", "1 hour maximum"],
        correct: 1
      },
      {
        q: "Once log entries are acknowledged by a majority, what index action occurs?",
        options: ["Entries are marked as Deleted", "A rollback RPC is called", "The entry index is marked as Committed", "Log nodes undergo OCR analysis"],
        correct: 2
      }
    ]
  },
  sharding: {
    title: "Lecture #13: Database Sharding & Partitioning",
    summary: "Concepts of horizontal database scaling, sharding, and consistent hashing.",
    transcript: `## Lecture #13: Database Sharding & Partitioning
Course Code: **CS-302** • Professor: **Dr. Helena Vance**

Sharding partitions a massive database across multiple server nodes to assure horizontal scalability, uniform read/write loads, and database resilience.

### 1. Hash-Based Partitioning
Uses a consistent hashing function to divide keys across database shards, avoiding hotspots and unbalanced load distribution.

### 2. Range-Based Partitioning
Routes transactions based on defined ranges of the primary key. Very simple but can create extreme localized write stress during sequential inserts.

\`\`\`go
// Sharding allocation signature
func getShardNode(key string, numShards int) int {
    return int(sha256(key)) % numShards
}
\`\`\`

### 3. Consistent Hashing & Ring Rebalancing
Consistent hashing places both nodes and keys on a circular virtual ring. If a node crashes, only a fraction of keys require migration to the neighboring node, preventing catastrophic re-indexing storms.`,
    flashcards: [
      { q: "What is Database Sharding?", a: "A horizontal partitioning model that splits a single database into smaller, faster, and more manageable datasets stored on separate server nodes." },
      { q: "Define 'Consistent Hashing'.", a: "A hashing scheme that maps keys to a virtual ring where changes in server count only require a minimal number of keys to be remapped." },
      { q: "What is a 'Hotspot' in sharding?", a: "A performance bottleneck where a single shard receives a disproportionately large volume of reads or writes, degrading system throughput." },
      { q: "Contrast Horizontal vs Vertical Scaling.", a: "Horizontal scaling adds more machine nodes to the system pool, whereas vertical scaling upgrades the CPU/RAM of a single existing machine." }
    ],
    quiz: [
      {
        q: "Which partitioning scheme is highly vulnerable to hotspots during sequential key insertions?",
        options: ["Hash-Based Partitioning", "Consistent Hashing Ring", "Range-Based Partitioning", "B-Tree Master Indexing"],
        correct: 2
      },
      {
        q: "How does Consistent Hashing mitigate node failure scaling storms?",
        options: ["By copying all records to every node", "Only a fraction of keys require migration on node change", "It disables the database write pool during recovery", "It converts the database engine to standard SQL"],
        correct: 1
      },
      {
        q: "In sharding, what is the principal purpose of a lookup router?",
        options: ["To encrypt client password variables", "To map and forward query statements to the correct target shard", "To run local compilers on database schemas", "To execute full plagiarism scans"],
        correct: 1
      },
      {
        q: "Which hashing model distributes key nodes evenly along a virtual circular scale?",
        options: ["Simple Modulo Hashing", "Consistent Hashing Ring", "Cascading Index Tree", "Raft Consensus Lock"],
        correct: 1
      },
      {
        q: "What is the primary drawback of horizontal database sharding?",
        options: ["Increased hardware storage cost", "Complex cross-shard join queries and transactional isolation challenges", "Slower local read speeds on single keys", "Incompatibility with Go and Python compilers"],
        correct: 1
      }
    ]
  },
  websockets: {
    title: "Lecture #14: REST APIs vs WebSockets Protocols",
    summary: "Comparison of unidirectional HTTP REST protocols vs bidirectional stateful WebSockets.",
    transcript: `## Lecture #14: REST APIs vs WebSockets Protocols
Course Code: **CS-302** • Professor: **Dr. Helena Vance**

Architecting real-time distributed platforms requires selecting the optimal client-server communication layer: stateless request-response (HTTP REST) or stateful bidirectional streams (WebSockets).

### 1. HTTP REST Architecture
REST operates over standard HTTP, leveraging stateless request-response paradigms.
- **Protocol**: Unidirectional (client initiates all actions).
- **Latency**: High overhead due to repeated TCP handshakes and HTTP header payloads.
- **Use Case**: CRUD operations, simple static asset queries.

### 2. WebSockets Stateful Streaming
WebSockets initiate a connection upgrade handshake over HTTP, then keep a single long-lived TCP channel open for real-time full-duplex frames.
- **Protocol**: Bidirectional (server can push messages instantly without client polling).
- **Latency**: Near-zero overhead after initial handshake.
- **Use Case**: Collaborative editors, telemetry dashboards, real-time gaming, and biometric streaming.

\`\`\`javascript
// WebSocket full-duplex initialization
const socket = new WebSocket('ws://campusos.edu/stream');
socket.onmessage = (event) => {
  const telemetry = JSON.parse(event.data);
  updateDashboard(telemetry);
};
\`\`\``,
    flashcards: [
      { q: "What is full-duplex communication?", a: "A stateful connection where both client and server can transmit data simultaneously in both directions without waiting." },
      { q: "Define HTTP Statelessness.", a: "A design principle where each client request contains all context needed to execute it, and the server retains no session history." },
      { q: "What is WebSocket Connection Upgrade?", a: "An initial HTTP request carrying 'Upgrade: websocket' headers that transitions the stateless TCP stream into a stateful frame socket." },
      { q: "When is Long Polling preferred over WebSockets?", a: "In legacy environments where firewalls block custom TCP protocols, or for very infrequent, non-time-critical updates." }
    ],
    quiz: [
      {
        q: "Which protocol is natively stateful and bidirectional?",
        options: ["HTTP/1.1 REST API", "DNS Query Resolver", "WebSockets Protocol", "JSON-RPC over HTTP"],
        correct: 2
      },
      {
        q: "What is the primary advantage of WebSockets for live biometric telemetry dashboards?",
        options: ["Automatic encryption of client passwords", "Instant full-duplex server pushes with negligible header overhead", "Built-in plagiarism validation checks", "State machine consensus checks"],
        correct: 1
      },
      {
        q: "How does a WebSocket connection begin?",
        options: ["With a standard SQL query structure", "An HTTP request initiating a stateful Upgrade handshake", "A direct Byzantine agreement protocol", "A Go compile command"],
        correct: 1
      },
      {
        q: "What is the performance bottleneck of REST APIs for frequent real-time updates?",
        options: ["Inability to process JSON variables", "Repeated TCP handshake overhead and massive HTTP header packaging", "Mandatory multi-threading restrictions", "Requirement for SQLite driver installations"],
        correct: 1
      },
      {
        q: "In what layer of the OSI model do both WebSockets and HTTP handshake operations exist?",
        options: ["Data Link Layer", "Network Layer", "Application Layer", "Physical Layer"],
        correct: 2
      }
    ]
  },
  jwt: {
    title: "Lecture #15: Cryptographic JWT Security & Auth",
    summary: "Deep dive into JSON Web Tokens, signature verification, and secure auth flows.",
    transcript: `## Lecture #15: Cryptographic JWT Security & Auth
Course Code: **CS-302** • Professor: **Dr. Helena Vance**

Securing educational portals and client transactions requires cryptographic token authorization. JSON Web Tokens (JWT) allow stateless identity transmission.

### 1. Structure of a JWT
A JWT is composed of three base64url-encoded parts separated by periods:
1. **Header**: Declares token type and signature algorithm (e.g. \`HS256\`, \`RS256\`).
2. **Payload**: Declares claims (e.g. user ID, role, subscription tier, and token expiration).
3. **Signature**: Validates that the payload hasn't been tampered with.

### 2. Signature Verification Mechanics
The signature is generated by hashing the encoded header, payload, and a secure server-side secret key.
\`\`\`javascript
// JWT Verification algorithm pseudocode
const signature = HMAC_SHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  serverSecret
);
\`\`\`

### 3. Secure Storage Best Practices
- **XSS Mitigation**: Never store auth tokens in localStorage because malicious scripts can access them. Prefer HTTP-only secure cookies.
- **CSRF Mitigation**: Use anti-CSRF tokens or relied on modern cross-origin browser protection.`,
    flashcards: [
      { q: "What is a JSON Web Token?", a: "An open standard (RFC 7519) that defines a compact, self-contained way for securely transmitting information between parties as a JSON object." },
      { q: "Name the components of a JWT.", a: "Header, Payload, and Signature." },
      { q: "Why are HTTP-only cookies safer than localStorage for JWTs?", a: "HTTP-only cookies are inaccessible to client-side JavaScript, fully neutralizing Cross-Site Scripting (XSS) token theft." },
      { q: "What is JWT signature tampering protection?", a: "If an attacker alters the payload claims, the signature will no longer match the hashed content, and the server rejects it." }
    ],
    quiz: [
      {
        q: "Which part of a JWT contains the actual user claims, role details, and token expiration?",
        options: ["Header", "Payload", "Signature", "Consensus Ring"],
        correct: 1
      },
      {
        q: "What is the primary risk of storing authorization tokens in client-side localStorage?",
        options: ["Slow memory retrieval speeds", "Loss of token data during page refreshes", "Vulnerability to token theft via Cross-Site Scripting (XSS)", "SQL Injection on local database engines"],
        correct: 2
      },
      {
        q: "How does the backend verify that a JWT payload has not been tampered with?",
        options: ["By running a B-Tree index scan", "Re-hashing the header and payload with a secure secret and comparing signatures", "Decrypting the entire payload with a public key", "Re-authenticating the biometric face scan"],
        correct: 1
      },
      {
        q: "What cookie attribute prevents the browser from exposing cookies to client-side scripts?",
        options: ["Secure", "SameSite", "HttpOnly", "Domain"],
        correct: 2
      },
      {
        q: "What algorithm type uses a single shared secret key to sign and verify a token?",
        options: ["Symmetric Cryptography (e.g. HS256)", "Asymmetric Cryptography (e.g. RS256)", "Byzantine Consensus hashing", "Bloom Taxonomy rating"],
        correct: 0
      }
    ]
  }
};

const generateCustomNote = (customTopic: string) => {
  const cleanTopic = customTopic.trim() || "Advanced Distributed Core";
  const title = `Lecture: ${cleanTopic}`;
  const summary = `Comprehensive analysis of ${cleanTopic}`;
  const transcript = `## Lecture: ${cleanTopic}
Course Code: **CS-302** • Professor: **Dr. Helena Vance**

Autonomous education systems have generated a real-time syllabus module on **${cleanTopic}** to align with active student digital twin parameters.

### 1. Conceptual Framework of ${cleanTopic}
This module covers the core specifications, design choices, and implementation mechanics of **${cleanTopic}** in production environments.

- **Resilience**: Designed to withstand hardware crashes, network partitions, and thread starvation.
- **Scalability**: Capable of processing high transactional workloads without degradation.
- **Security**: Built using secure cryptography, parametric bounds, and validation checks.

### 2. High-Performance Implementations
Below is a standard micro-design implementation structured in Go:
\`\`\`go
// Autonomous compiler outline for ${cleanTopic}
package main

import "fmt"

func main() {
    fmt.Println("Deploying optimized nodes for ${cleanTopic}...")
}
\`\`\`

### 3. Architecture & Edge-Case Hazards
When implementing **${cleanTopic}**, developers must avoid race conditions, unhandled channel deadlocks, and dynamic injection vectors. Run thorough logic simulations and lint checks.`;

  const flashcards = [
    { q: `What is the core objective of ${cleanTopic}?`, a: `To establish a robust, scalable, and highly optimized implementation of ${cleanTopic} in modern high-throughput architectures.` },
    { q: `Name a critical architectural risk in ${cleanTopic}.`, a: `System thread starvation, race conditions during concurrent data access, and unvalidated parameter payloads.` },
    { q: `How does CampusOS optimize ${cleanTopic}?`, a: `By continuously monitoring student digital twin parameters, adjusting study roadmaps, and providing instant feedback.` },
    { q: `What language is standard for high-concurrency systems?`, a: `Go is preferred for network layers due to lightweight goroutines, and Python for AI model operations.` }
  ];

  const quiz = [
    {
      q: `What is the principal objective when designing a high-performance system for ${cleanTopic}?`,
      options: [`Maximizing CPU temperature`, `Establishing horizontal scaling, fault tolerance, and security bounds`, `Restricting user biometric access completely`, `Disabling standard database indexing`],
      correct: 1
    },
    {
      q: `Which programming language is preferred for high-concurrency implementations of ${cleanTopic}?`,
      options: [`SQL`, `HTML5`, `Go (Golang)`, `PostCSS`],
      correct: 2
    },
    {
      q: `What is a common bottleneck encountered during the horizontal scaling of ${cleanTopic}?`,
      options: [`Excessive text font imports`, `Network routing latency and transactional consistency across distributed nodes`, `Biometric scan calibration failure`, `Slowing down CSS gradients`],
      correct: 1
    },
    {
      q: `How are edge-case hazards resolved in a production-ready deployment of ${cleanTopic}?`,
      options: [`By ignoring lint exceptions`, `Implementing strict validation checks, unit testing, and parametric code compilation`, `Removing the Express server completely`, `Disabling biometric logs`],
      correct: 1
    },
    {
      q: `What role does the Student Digital Twin play in understanding ${cleanTopic}?`,
      options: [`It hosts the database node`, `It continuously calibrates a student's placement score and identifies knowledge gaps dynamically`, `It is a generic static placeholder image`, `It serves as a routing gateway`],
      correct: 1
    }
  ];

  return { title, summary, transcript, flashcards, quiz };
};


export default function NoteGenerator({ studentData, setStudentData }: NoteProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [generationStep, setGenerationStep] = useState<'idle' | 'recording' | 'parsing' | 'done'>('idle');
  const [activeSubTab, setActiveSubTab] = useState<'notes' | 'flashcards' | 'quiz'>('notes');
  const [flashcardIdx, setFlashcardIdx] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  
  // Custom Topic selectors
  const [selectedTopicKey, setSelectedTopicKey] = useState<string>('raft');
  const [customTopicInput, setCustomTopicInput] = useState<string>('');
  
  // Database Note History states
  const [notesHistory, setNotesHistory] = useState<any[]>([]);
  const [selectedNote, setSelectedNote] = useState<any>(null);

  const fetchNotesFromDb = async () => {
    try {
      const list = await api.notes.getAll(notesHistory);
      if (Array.isArray(list)) {
        setNotesHistory(list);
        if (list.length > 0) {
          setSelectedNote(list[0]); // default to latest
        }
      }
    } catch (err) {
      console.warn('Failed to load notes from DB:', err);
    }
  };

  useEffect(() => {
    fetchNotesFromDb();
  }, []);

  // Quiz states
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Audio Waveform Animation is controlled by canvas below

  // Audio Canvas Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    let animId: number;
    let offset = 0;

    const drawWave = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = isRecording ? 'rgba(6, 182, 212, 0.8)' : 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 2.5;
      
      ctx.beginPath();
      for (let i = 0; i < canvas.width; i++) {
        // sine wave combination
        const y = canvas.height / 2 + Math.sin(i * 0.05 + offset) * (isRecording ? 18 : 3) + Math.cos(i * 0.02 + offset * 0.5) * (isRecording ? 10 : 1);
        if (i === 0) ctx.moveTo(i, y);
        else ctx.lineTo(i, y);
      }
      ctx.stroke();
      
      offset += 0.15;
      animId = requestAnimationFrame(drawWave);
    };

    drawWave();
    return () => cancelAnimationFrame(animId);
  }, [isRecording]);

  const handleStartRecording = () => {
    if (studentData.tier !== 'plus' && notesHistory.length >= 5) {
      setShowLimitModal(true);
      return;
    }
    
    if (selectedTopicKey === 'custom' && !customTopicInput.trim()) {
      alert("Please enter a custom topic name to generate!");
      return;
    }

    setIsRecording(true);
    setGenerationStep('recording');

    // Simulate 4.5s recording session
    setTimeout(() => {
      setIsRecording(false);
      setGenerationStep('parsing');
      
      // Simulate NLP parsing
      setTimeout(async () => {
        setGenerationStep('done');
        setActiveSubTab('notes');
        
        let newTitle = '';
        let newContent = '';
        let summary = '';
        let flashcardList: any[] = [];
        let quizList: any[] = [];

        if (selectedTopicKey === 'custom') {
          const generated = generateCustomNote(customTopicInput);
          newTitle = generated.title;
          newContent = generated.transcript;
          summary = generated.summary;
          flashcardList = generated.flashcards;
          quizList = generated.quiz;
        } else {
          const lecture = PREBAKED_LECTURES[selectedTopicKey as keyof typeof PREBAKED_LECTURES] || PREBAKED_LECTURES.raft;
          newTitle = lecture.title;
          newContent = lecture.transcript;
          summary = lecture.summary;
          flashcardList = lecture.flashcards;
          quizList = lecture.quiz;
        }

        try {
          await api.notes.generate({
            title: newTitle,
            transcript: newContent,
            summary: summary,
            flashcards: flashcardList,
            quiz: quizList
          }, notesHistory);
          await fetchNotesFromDb();
        } catch (err) {
          console.warn('Failed to save generated note to database:', err);
        }
        
        confetti({
          particleCount: 50,
          spread: 40,
          origin: { y: 0.6 },
          colors: ['#8b5cf6', '#6366f1']
        });
      }, 1500);

    }, 4500);
  };

  const handleQuizAnswer = (qIdx: number, oIdx: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev: any) => ({ ...prev, [qIdx]: oIdx }));
  };

  const submitQuiz = () => {
    if (quizSubmitted) return;
    let score = 0;
    activeQuiz.forEach((q: any, idx: number) => {
      if (selectedAnswers[idx] === q.correct) score++;
    });
    setQuizScore(score);
    setQuizSubmitted(true);

    if (score === 5) {
      //confetti celebration and boost Digital Twin
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
      setStudentData((prev: any) => ({
        ...prev,
        twin: {
          ...prev.twin,
          placementScore: Math.min(100, prev.twin.placementScore + 5)
        }
      }));
    }
  };

  const resetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  const noteMarkdown = `## Lecture #12: Distributed Consensus & Raft Protocol
Course Code: **CS-302** • Professor: **Dr. Helena Vance**

Distributed consensus is a fundamental problem in cloud architecture, ensuring that a cluster of separate machines can agree on system values or state transitions despite network failures or crashed nodes.

### 1. Leader Election Mechanics
In Raft, a cluster node is always in one of three states:
- **Leader**: Manages all client writes and schedules active heartbeats.
- **Follower**: Passive responder to heartbeats and election candidates.
- **Candidate**: Ephemeral state entered when follower times out without receiving leader heartbeats.

\`\`\`go
// Raft Candidate transition signature
func (rf *Raft) startElection() {
    rf.state = Candidate
    rf.currentTerm += 1
    rf.votedFor = rf.me
    rf.sendRequestVoteRPCs()
}
\`\`\`

### 2. Log Replication & Commit Index
Once a Leader is confirmed, client requests are buffered as log indices.
1. Client sends write transaction to Leader.
2. Leader appends entry to its log and sends an **AppendEntriesRPC** to all followers.
3. Once a majority of followers acknowledge, the Leader marks the state as **Committed** and notifies clients.`;

  const flashcards = [
    { q: "What is Raft Consensus?", a: "A consensus algorithm designed to manage a replicated log across cluster servers, prioritizing legibility and partition tolerance." },
    { q: "Explain 'Split Brain' anomaly.", a: "A failure scenario where network partitions divide a cluster into disjoint subsets, each electing its own separate leader." },
    { q: "What is Raft Election Timeout?", a: "A randomized interval (typically 150ms - 300ms) that followers wait before initiating a candidate state transformation." },
    { q: "What is the purpose of appendEntries RPC?", a: "Used by leaders to replicate logs and coordinate system-wide commit updates, serving as the heartbeat vector." }
  ];

  const quizQuestions = [
    {
      q: "Which state transition is initiated when a Raft follower's heartbeat timer expires?",
      options: ["Transition to Leader directly", "Transform into Candidate state", "Signal a split-brain warning", "Acknowledge AppendEntriesRPC"],
      correct: 1
    },
    {
      q: "What is the primary role of the Leader node in Raft consensus?",
      options: ["Replicate static local storage", "Approve system compiler configs", "Schedule heartbeats and coordinate client logs", "Shut down inactive virtual instances"],
      correct: 2
    },
    {
      q: "How does Raft mitigate the split-brain hazard?",
      options: ["Enforcing odd-numbered cluster quorums", "Deploying JWT token hashes", "Shutting down the candidate nodes", "Forcing direct RPC threads"],
      correct: 0
    },
    {
      q: "What is the typical recommended range for Raft's randomized election timeouts?",
      options: ["10s - 30s", "150ms - 300ms", "5ms - 12ms", "1 hour maximum"],
      correct: 1
    },
    {
      q: "Once log entries are acknowledged by a majority, what index action occurs?",
      options: ["Entries are marked as Deleted", "A rollback RPC is called", "The entry index is marked as Committed", "Log nodes undergo OCR analysis"],
      correct: 2
    }
  ];

  const activeCards = (selectedNote && Array.isArray(selectedNote.flashcards) && selectedNote.flashcards.length > 0) ? selectedNote.flashcards : flashcards;
  const activeQuiz = (selectedNote && Array.isArray(selectedNote.quiz) && selectedNote.quiz.length > 0) ? selectedNote.quiz : quizQuestions;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Voice recorder console */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[460px]">
          
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 text-[9px] font-mono uppercase tracking-widest text-cyber-cyan bg-cyber-cyan/10 rounded-full border border-cyber-cyan/20">AI Speech Transcription</span>
            <h3 className="text-lg font-semibold text-white mt-2">Lecture Audio Capture</h3>
            <p className="text-xs text-slate-400">Stream physical lecture audio. The system parses content, maps slides, and structures study notes.</p>
          </div>

          {/* Dynamic Topic Selector */}
          <div className="mt-4 space-y-2 bg-white/[0.02] border border-white/5 p-3 rounded-2xl text-left">
            <span className="text-[9px] font-mono text-cyber-cyan uppercase tracking-widest block font-bold">Select Lecture Subject</span>
            <div className="space-y-2">
              <select
                value={selectedTopicKey}
                onChange={(e) => {
                  setSelectedTopicKey(e.target.value);
                  if (e.target.value !== 'custom') {
                    setCustomTopicInput('');
                  }
                }}
                disabled={generationStep === 'recording' || generationStep === 'parsing'}
                className="w-full text-xs bg-black/60 border border-white/10 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-cyber-cyan cursor-pointer"
              >
                <option value="raft">Distributed Consensus (Raft)</option>
                <option value="sharding">Database Sharding & Partitioning</option>
                <option value="websockets">REST APIs vs WebSockets Protocols</option>
                <option value="jwt">Cryptographic JWT Security & Auth</option>
                <option value="custom">-- Custom Lecture Topic --</option>
              </select>

              {selectedTopicKey === 'custom' && (
                <input
                  type="text"
                  placeholder="Enter custom lecture topic..."
                  value={customTopicInput}
                  onChange={(e) => setCustomTopicInput(e.target.value)}
                  disabled={generationStep === 'recording' || generationStep === 'parsing'}
                  className="w-full text-xs bg-black/60 border border-white/10 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-cyber-cyan placeholder-slate-600 font-mono animate-in slide-in-from-top-1 duration-200"
                />
              )}
            </div>
          </div>

          {/* Waveform graphic */}
          <div className="my-6 bg-black/60 p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-3">
            <canvas 
              ref={canvasRef} 
              width="250" 
              height="80" 
              className="w-full h-20 bg-transparent rounded-lg"
            />

            {generationStep === 'recording' && (
              <div className="flex items-center gap-1.5 text-xs text-cyber-cyan font-mono animate-pulse">
                <span className="w-2 h-2 rounded-full bg-cyber-cyan"></span>
                <span>Capturing lecture streams...</span>
              </div>
            )}

            {generationStep === 'parsing' && (
              <div className="flex items-center gap-1.5 text-xs text-cyber-violet font-mono animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Running NLP Semantic Parsing...</span>
              </div>
            )}

            {generationStep === 'idle' && (
              <span className="text-[10px] text-slate-500 font-mono">Audio capture offline</span>
            )}
            
            {generationStep === 'done' && (
              <div className="flex items-center gap-1 text-[10px] text-cyber-emerald font-mono">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Lecture Index synchronized!</span>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="space-y-3">
            {generationStep === 'idle' || generationStep === 'done' ? (
              <button
                onClick={handleStartRecording}
                className="w-full py-3 bg-cyber-indigo hover:bg-cyber-violet text-white font-bold font-display text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyber-indigo/20"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start Audio Recording</span>
              </button>
            ) : (
              <button
                className="w-full py-3 bg-cyber-rose/20 border border-cyber-rose text-cyber-rose font-bold font-display text-sm rounded-xl flex items-center justify-center gap-2 cursor-wait animate-pulse"
                disabled
              >
                <Square className="w-4 h-4 fill-cyber-rose" />
                <span>{generationStep === 'recording' ? 'Recording streams...' : 'Compiling Notes...'}</span>
              </button>
            )}

            <div className="text-[10px] text-slate-500 font-mono text-center">
              Supports real-time Speech-to-Text translation & dynamic slide alignment.
            </div>
            
            {/* Dynamic Notes History List */}
            {Array.isArray(notesHistory) && notesHistory.length > 0 && (
              <div className="pt-4 border-t border-white/5 space-y-2 mt-4">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Lecture Transcripts History</span>
                <div className="max-h-40 overflow-y-auto space-y-1.5 scrollbar-thin pr-1">
                  {notesHistory.map((note) => (
                    <button
                      key={note.id}
                      onClick={() => {
                        setSelectedNote(note);
                        setActiveSubTab('notes');
                        setFlashcardIdx(0);
                        setFlashcardFlipped(false);
                        resetQuiz();
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-start gap-2 ${
                        selectedNote?.id === note.id
                          ? 'bg-cyber-indigo/15 border-cyber-indigo/40 text-white font-semibold'
                          : 'bg-black/20 border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5 text-cyber-indigo" />
                      <div className="truncate">
                        <div className="truncate font-display font-medium text-[11px]">{note.title}</div>
                        <span className="text-[9px] font-mono text-slate-500">{note.course_code || 'CS-302'} • {String(note.created_at || note.timestamp || '2026-05-30').substring(0, 10)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Markdown / Flashcard / Quiz display */}
        <div className="lg:col-span-8 glass-panel rounded-3xl p-6 flex flex-col justify-between min-h-[460px]">
          
          {/* Sub Header tabs */}
          <div className="flex items-center justify-between border-b border-dark-border pb-4 mb-4">
            <div className="p-0.5 bg-black/60 rounded-xl border border-white/5 flex gap-1">
              <button
                onClick={() => setActiveSubTab('notes')}
                disabled={generationStep !== 'done' && generationStep !== 'idle'}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                  activeSubTab === 'notes' ? 'bg-cyber-violet text-white shadow-md' : 'text-slate-400 hover:text-white'
                } disabled:opacity-50`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Structured Notes</span>
              </button>
              <button
                onClick={() => setActiveSubTab('flashcards')}
                disabled={generationStep !== 'done' && generationStep !== 'idle'}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                  activeSubTab === 'flashcards' ? 'bg-cyber-violet text-white shadow-md' : 'text-slate-400 hover:text-white'
                } disabled:opacity-50`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Flippable Flashcards</span>
              </button>
              <button
                onClick={() => setActiveSubTab('quiz')}
                disabled={generationStep !== 'done' && generationStep !== 'idle'}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                  activeSubTab === 'quiz' ? 'bg-cyber-violet text-white shadow-md' : 'text-slate-400 hover:text-white'
                } disabled:opacity-50`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Graded Quiz</span>
              </button>
            </div>

            <div className="text-[10px] text-slate-500 font-mono hidden md:block">
              Student: {studentData.name} • Parsed Node ID: RAFT-12
            </div>
          </div>

          {/* Sub Tab Contents */}
          <div className="flex-1 overflow-y-auto pr-1">
            
            {/* Loading skeletons */}
            {(generationStep === 'recording' || generationStep === 'parsing') && (
              <div className="space-y-4 py-4">
                <div className="h-6 w-1/3 bg-white/5 rounded-md animate-pulse" />
                <div className="h-4 w-5/6 bg-white/5 rounded-md animate-pulse" />
                <div className="h-4 w-4/6 bg-white/5 rounded-md animate-pulse" />
                <div className="h-24 w-full bg-white/5 rounded-md animate-pulse" />
                <div className="h-4 w-3/6 bg-white/5 rounded-md animate-pulse" />
              </div>
            )}

            {/* Note Output view */}
            {activeSubTab === 'notes' && (generationStep === 'done' || generationStep === 'idle') && (
              <div className="prose prose-invert max-w-none text-slate-300 text-sm space-y-3 font-sans leading-relaxed">
                <div dangerouslySetInnerHTML={{ __html: (selectedNote?.transcript || noteMarkdown)
                  .replace(/## (.*)/g, '<h3 class="text-white font-bold text-lg font-display my-3">$1</h3>')
                  .replace(/### (.*)/g, '<h4 class="text-white font-semibold text-base font-display mt-4 mb-2">$1</h4>')
                  .replace(/^- (.*)/gm, '<li class="ml-4 list-disc">$1</li>')
                  .replace(/\`{3}([a-z]*)\n([\s\S]*?)\`{3}/g, '<pre class="bg-black/60 p-3 rounded-xl border border-white/5 font-mono text-xs text-cyber-cyan my-3 overflow-x-auto">$2</pre>')
                }} />
              </div>
            )}

            {/* Flashcard view */}
            {activeSubTab === 'flashcards' && (generationStep === 'done' || generationStep === 'idle') && (
              <div className="flex flex-col items-center justify-center py-6 h-64">
                <div 
                  onClick={() => setFlashcardFlipped(!flashcardFlipped)}
                  className={`w-full max-w-md h-40 bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col justify-between items-center text-center cursor-pointer transition-all duration-500 transform ${
                    flashcardFlipped ? 'rotate-y-180 border-cyber-violet bg-cyber-violet/5' : ''
                  } relative overflow-hidden`}
                >
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Card {flashcardIdx + 1} of {activeCards.length}</span>
                  
                  <div className="text-base font-semibold max-w-xs text-white">
                    {flashcardFlipped ? activeCards[flashcardIdx].a : activeCards[flashcardIdx].q}
                  </div>

                  <span className="text-[10px] text-cyber-cyan font-mono animate-pulse">Tap Card to Flip</span>
                </div>

                {/* Navigation */}
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={() => { setFlashcardIdx(p => Math.max(0, p - 1)); setFlashcardFlipped(false); }}
                    disabled={flashcardIdx === 0}
                    className="px-4 py-1.5 glass-panel rounded-xl text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => { setFlashcardIdx(p => Math.min(activeCards.length - 1, p + 1)); setFlashcardFlipped(false); }}
                    disabled={flashcardIdx === activeCards.length - 1}
                    className="px-4 py-1.5 glass-panel rounded-xl text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* Quiz view */}
            {activeSubTab === 'quiz' && (generationStep === 'done' || generationStep === 'idle') && (
              <div className="space-y-6 py-2">
                <div className="flex justify-between items-center bg-white/5 p-3 rounded-2xl border border-white/10">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-semibold text-white">Lecture Understanding Check</h4>
                    <p className="text-[11px] text-slate-400">Score 5/5 to boost your Digital Twin Readiness by +5%!</p>
                  </div>
                  {quizSubmitted && (
                    <span className={`text-sm font-bold font-mono px-3 py-1 rounded-full ${quizScore === 5 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyber-rose/20 text-cyber-rose'}`}>
                      Score: {quizScore}/5
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  {activeQuiz.map((q: any, qIdx: number) => (
                    <div key={qIdx} className="space-y-2 border-b border-dark-border/40 pb-4">
                      <h5 className="text-sm font-semibold text-white flex items-start gap-2">
                        <span className="text-cyber-cyan font-mono">{qIdx + 1}.</span>
                        <span>{q.q}</span>
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-6">
                        {q.options.map((opt: any, oIdx: number) => {
                          let buttonStyle = "glass-panel border-white/5 hover:border-cyber-violet text-slate-300";
                          
                          if (selectedAnswers[qIdx] === oIdx) {
                            buttonStyle = "bg-cyber-indigo text-white border-cyber-indigo";
                          }

                          if (quizSubmitted) {
                            if (oIdx === q.correct) {
                              buttonStyle = "bg-emerald-500/20 text-emerald-400 border-emerald-500";
                            } else if (selectedAnswers[qIdx] === oIdx) {
                              buttonStyle = "bg-cyber-rose/20 text-cyber-rose border-cyber-rose";
                            } else {
                              buttonStyle = "opacity-40 glass-panel border-white/5 text-slate-400";
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleQuizAnswer(qIdx, oIdx)}
                              className={`p-2.5 text-xs text-left rounded-xl transition-all ${buttonStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Submits */}
                <div className="flex gap-3 justify-end pt-4">
                  {quizSubmitted ? (
                    <button
                      onClick={resetQuiz}
                      className="px-6 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retake Quiz</span>
                    </button>
                  ) : (
                    <button
                      onClick={submitQuiz}
                      className="px-6 py-2 bg-cyber-cyan hover:bg-cyber-cyan/95 text-black font-bold font-display text-xs rounded-xl transition-colors"
                    >
                      Verify Answers
                    </button>
                  )}
                </div>

              </div>
            )}

          </div>

        </div>

      </div>

      {/* SaaS Limit Reached Alert Modal */}
      {showLimitModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#09090b]/90 border border-dark-border rounded-3xl p-6 overflow-hidden relative shadow-[0_0_30px_rgba(236,72,153,0.15)] text-center space-y-5">
            <div className="absolute top-0 right-0 w-48 h-48 bg-cyber-rose/10 rounded-full blur-3xl -z-10" />
            
            <div className="w-16 h-16 rounded-2xl bg-cyber-rose/10 border border-cyber-rose/30 flex items-center justify-center mx-auto text-cyber-rose">
              <Layers className="w-8 h-8 animate-bounce" />
            </div>

            <div className="space-y-2">
              <span className="text-[9px] font-mono text-cyber-rose uppercase tracking-widest block font-bold">Plan Limit Reached</span>
              <h3 className="text-xl font-bold font-display text-white">Lecture Notes Cap Met</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                Your Free Tier has a moderate quota of <strong>5 active transcripts</strong>. Upgrading to the <strong>Plus Membership</strong> unlocks unlimited lecture recording, quiz decks, and multi-language coursework grading.
              </p>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 space-y-3.5 text-left text-xs">
              <div className="flex justify-between items-center text-slate-300">
                <span>Free Lecture Notes Limit</span>
                <span className="font-mono text-cyber-rose font-bold">5 / 5 Active</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-cyber-rose w-full" />
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Direct UPI semester upgrade: ₹299 (Adil Hafeez Ledger)
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowLimitModal(false)}
                className="flex-1 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
              >
                Close Scanner
              </button>
              <button
                onClick={() => {
                  setShowLimitModal(false);
                  window.dispatchEvent(new Event('trigger-plus-upgrade'));
                }}
                className="flex-1 py-3 bg-gradient-to-r from-cyber-rose to-cyber-violet text-white font-bold font-display text-xs rounded-xl shadow-lg shadow-cyber-rose/20 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                Upgrade to Plus
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
