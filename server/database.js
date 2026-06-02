import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'campusos.db');

export function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export async function getDbConnection() {
  return open({
    filename: dbPath,
    driver: sqlite3.Database
  });
}

export async function initializeDatabase() {
  const db = await getDbConnection();
  
  // Enable foreign keys
  await db.run('PRAGMA foreign_keys = ON');

  // Create Users table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT CHECK(role IN ('student', 'professor', 'admin')) NOT NULL,
      class_code TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migrate: Add 'tier' column to users if not exists
  try {
    await db.exec("ALTER TABLE users ADD COLUMN tier TEXT CHECK(tier IN ('free', 'plus')) DEFAULT 'free'");
  } catch (e) {
    // Column already exists
  }

  // Create Student Twins table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS student_twins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      gpa_projection REAL DEFAULT 3.62,
      placement_score INTEGER DEFAULT 78,
      target_gpa REAL DEFAULT 3.85,
      backlog_probability INTEGER DEFAULT 4,
      skill_gaps TEXT DEFAULT '[]',
      study_hours INTEGER DEFAULT 12,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Create Attendance Logs table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS attendance_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
      method TEXT NOT NULL,
      status TEXT NOT NULL,
      location TEXT NOT NULL,
      ip TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Create Notes table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      transcript TEXT NOT NULL,
      summary TEXT NOT NULL,
      flashcards TEXT DEFAULT '[]',
      quiz TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Create Assignments table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      code_content TEXT NOT NULL,
      language TEXT NOT NULL,
      score INTEGER NOT NULL,
      plagiarism_index REAL NOT NULL,
      feedback TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Create Exams table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      professor_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      class_code TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      questions TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (professor_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Create System Telemetry table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS system_telemetry (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      log_type TEXT NOT NULL,
      message TEXT NOT NULL
    )
  `);

  // Seed default credentials if users table is empty
  const userCount = await db.get('SELECT COUNT(*) as count FROM users');
  if (userCount.count === 0) {
    console.log('Seeding initial database data...');
    
    // Seed Student (Alex Mercer)
    const studentPass = hashPassword('student123');
    const studentResult = await db.run(
      'INSERT INTO users (username, password_hash, name, role, class_code) VALUES (?, ?, ?, ?, ?)',
      'AM-302-CS',
      studentPass,
      'Alex Mercer',
      'student',
      'CS-302'
    );
    const studentId = studentResult.lastID;

    // Seed Student Twin
    await db.run(
      'INSERT INTO student_twins (user_id, gpa_projection, placement_score, target_gpa, backlog_probability, skill_gaps, study_hours) VALUES (?, ?, ?, ?, ?, ?, ?)',
      studentId,
      3.62,
      78,
      3.85,
      4,
      JSON.stringify(['Distributed Systems', 'Cloud Infrastructure']),
      12
    );

    // Seed initial Attendance logs for student
    const attendanceRecords = [
      { timestamp: "2026-05-29 09:02:14", method: "Facial Biometrics", status: "Verified Present", location: "Room 402 (Distributed Lab)", ip: "192.168.4.120" },
      { timestamp: "2026-05-28 11:15:40", method: "Facial Biometrics", status: "Verified Present", location: "Room 101 (Algorithm Hall)", ip: "192.168.4.122" },
      { timestamp: "2026-05-27 14:03:02", method: "Secure QR Token", status: "Verified Present", location: "Room 205 (Database Seminar)", ip: "192.168.9.14" },
      { timestamp: "2026-05-26 09:12:11", method: "Facial Biometrics", status: "Verified Present", location: "Room 402 (Distributed Lab)", ip: "192.168.4.120" },
      { timestamp: "2026-05-22 11:30:19", method: "Cognitive NFC Link", status: "Verified Present", location: "Room 101 (Algorithm Hall)", ip: "192.168.4.135" }
    ];
    for (const record of attendanceRecords) {
      await db.run(
        'INSERT INTO attendance_logs (user_id, timestamp, method, status, location, ip) VALUES (?, ?, ?, ?, ?, ?)',
        studentId,
        record.timestamp,
        record.method,
        record.status,
        record.location,
        record.ip
      );
    }

    // Seed default Note, Flashcards and Quiz
    const defaultNoteMarkdown = `## Lecture #12: Distributed Consensus & Raft Protocol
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

    const defaultFlashcards = [
      { q: "What is Raft Consensus?", a: "A consensus algorithm designed to manage a replicated log across cluster servers, prioritizing legibility and partition tolerance." },
      { q: "Explain 'Split Brain' anomaly.", a: "A failure scenario where network partitions divide a cluster into disjoint subsets, each electing its own separate leader." },
      { q: "What is Raft Election Timeout?", a: "A randomized interval (typically 150ms - 300ms) that followers wait before initiating a candidate state transformation." },
      { q: "What is the purpose of appendEntries RPC?", a: "Used by leaders to replicate logs and coordinate system-wide commit updates, serving as the heartbeat vector." }
    ];

    const defaultQuizQuestions = [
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

    await db.run(
      'INSERT INTO notes (user_id, title, transcript, summary, flashcards, quiz) VALUES (?, ?, ?, ?, ?, ?)',
      studentId,
      'Lecture #12: Distributed Consensus & Raft Protocol',
      defaultNoteMarkdown,
      'Lecture details on distributed consensus, Raft states (Leader, Follower, Candidate), and split-brain recovery procedures.',
      JSON.stringify(defaultFlashcards),
      JSON.stringify(defaultQuizQuestions)
    );

    // Seed Professor (Helena Vance)
    const professorPass = hashPassword('faculty123');
    await db.run(
      'INSERT INTO users (username, password_hash, name, role, class_code) VALUES (?, ?, ?, ?, ?)',
      'helena_vance',
      professorPass,
      'Dr. Helena Vance',
      'professor',
      'CS-302'
    );

    // Seed Admin (SysAdmin Core)
    const adminPass = hashPassword('admin123');
    await db.run(
      'INSERT INTO users (username, password_hash, name, role) VALUES (?, ?, ?, ?)',
      'admin',
      adminPass,
      'SysAdmin Core',
      'admin'
    );

    // Seed starting Telemetry
    await db.run(
      "INSERT INTO system_telemetry (log_type, message) VALUES ('SYSTEM', 'System Boot Completed. CampusOS core online v2.6')"
    );
    await db.run(
      "INSERT INTO system_telemetry (log_type, message) VALUES ('SYSTEM', 'Initializing WebSocket Biometric listener room 402...')"
    );
    await db.run(
      "INSERT INTO system_telemetry (log_type, message) VALUES ('SYSTEM', 'Anomaly filter active on student attendance matrices.')"
    );

    console.log('Database successfully seeded!');
  }

  await db.close();
}
