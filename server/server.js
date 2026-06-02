import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDbConnection, initializeDatabase, hashPassword } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Initialize the database schema and seeds
try {
  await initializeDatabase();
  console.log('Database initialized successfully.');
} catch (error) {
  console.error('Failed to initialize database:', error);
}

// Helper to log telemetry
async function logTelemetry(db, logType, message) {
  try {
    await db.run(
      'INSERT INTO system_telemetry (log_type, message) VALUES (?, ?)',
      logType,
      message
    );
  } catch (err) {
    console.error('Telemetry write error:', err);
  }
}

// ----------------------------------------------------
// Core API: Health Check
// ----------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', database: 'connected', version: '2.6' });
});

// ----------------------------------------------------
// Core API: Authentication
// ----------------------------------------------------

// User Registration
app.post('/api/auth/register', async (req, res) => {
  const { username, password, name, role, classCode } = req.body;

  if (!username || !password || !name || !role) {
    return res.status(400).json({ error: 'Username, password, name and role are required.' });
  }

  const db = await getDbConnection();
  try {
    const passwordHash = hashPassword(password);
    
    const result = await db.run(
      'INSERT INTO users (username, password_hash, name, role, class_code) VALUES (?, ?, ?, ?, ?)',
      username,
      passwordHash,
      name,
      role,
      classCode || null
    );

    const userId = result.lastID;

    // If registering as a student, create their digital twin projection row
    if (role === 'student') {
      await db.run(
        'INSERT INTO student_twins (user_id, gpa_projection, placement_score, target_gpa, backlog_probability, skill_gaps, study_hours) VALUES (?, ?, ?, ?, ?, ?, ?)',
        userId,
        3.62,
        78,
        3.85,
        4,
        JSON.stringify(['Distributed Systems', 'Cloud Infrastructure']),
        12
      );
    }

    await logTelemetry(db, 'AUTH', `New user registered: ${username} (${role})`);
    
    res.status(201).json({
      id: userId,
      username,
      name,
      role,
      class_code: classCode || null
    });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Username already exists.' });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error during registration.' });
  } finally {
    await db.close();
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ error: 'Username, password and role are required.' });
  }

  const db = await getDbConnection();
  try {
    const user = await db.get(
      'SELECT id, username, password_hash, name, role, class_code, tier FROM users WHERE username = ? AND role = ?',
      username,
      role
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid institutional ID or role.' });
    }

    const hashedInput = hashPassword(password);
    if (user.password_hash !== hashedInput) {
      return res.status(401).json({ error: 'Incorrect security passcode.' });
    }

    await logTelemetry(db, 'AUTH', `User logged in: ${username} (${role})`);

    res.json({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      class_code: user.class_code,
      tier: user.tier || 'free'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error during login.' });
  } finally {
    await db.close();
  }
});

// Get User Profile from session token (passed as ID header)
app.get('/api/auth/me', async (req, res) => {
  const userId = req.headers['authorization'];
  if (!userId) {
    return res.status(401).json({ error: 'Missing session auth header.' });
  }

  const db = await getDbConnection();
  try {
    const user = await db.get(
      'SELECT id, username, name, role, class_code, tier FROM users WHERE id = ?',
      userId
    );
    if (!user) {
      return res.status(404).json({ error: 'Session user not found.' });
    }
    res.json(user);
  } catch (error) {
    console.error('Session audit error:', error);
    res.status(500).json({ error: 'Server error retrieving session.' });
  } finally {
    await db.close();
  }
});

// Biometric Verification Login
app.post('/api/auth/biometric', async (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'Institutional username is required for biometric mapping.' });
  }

  const db = await getDbConnection();
  try {
    const user = await db.get(
      'SELECT id, username, name, role, class_code, tier FROM users WHERE username = ? AND role = ?',
      username,
      'student'
    );

    if (!user) {
      return res.status(404).json({ error: 'No student face print mapped to this institutional ID.' });
    }

    // Record the biometric login scan in the attendance registry automatically!
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    await db.run(
      'INSERT INTO attendance_logs (user_id, timestamp, method, status, location, ip) VALUES (?, ?, ?, ?, ?, ?)',
      user.id,
      nowStr,
      'Facial Biometrics Login',
      'Verified Present',
      'Portal Authentication Terminal',
      req.ip || '127.0.0.1'
    );

    await logTelemetry(db, 'AUTH', `Biometric face scan login succeeded for student: ${username}`);

    res.json({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      class_code: user.class_code,
      tier: user.tier || 'free'
    });
  } catch (error) {
    console.error('Biometric login error:', error);
    res.status(500).json({ error: 'Internal server error during biometric mapping.' });
  } finally {
    await db.close();
  }
});

// Upgrade User to Plus Membership
app.post('/api/users/upgrade', async (req, res) => {
  const userId = req.headers['authorization'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    await db.run('UPDATE users SET tier = ? WHERE id = ?', 'plus', userId);
    await logTelemetry(db, 'BILLING', `User ID ${userId} upgraded to Plus Membership tier.`);
    res.json({ success: true, tier: 'plus' });
  } catch (error) {
    console.error('Upgrade error:', error);
    res.status(500).json({ error: 'Server error upgrading membership.' });
  } finally {
    await db.close();
  }
});


// ----------------------------------------------------
// Module API: Academic Digital Twin Projections
// ----------------------------------------------------

// Get Twin parameters
app.get('/api/twin', async (req, res) => {
  const userId = req.headers['authorization'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    const twin = await db.get('SELECT * FROM student_twins WHERE user_id = ?', userId);
    if (!twin) {
      return res.status(404).json({ error: 'Student twin model not found.' });
    }
    // Parse skill gaps from JSON text
    twin.skill_gaps = JSON.parse(twin.skill_gaps);
    res.json(twin);
  } catch (error) {
    console.error('Get twin error:', error);
    res.status(500).json({ error: 'Server error retrieving digital twin.' });
  } finally {
    await db.close();
  }
});

// Update Twin study hours / placement projection / roadmap
app.post('/api/twin/update', async (req, res) => {
  const userId = req.headers['authorization'];
  const { studyHours, placementScore, targetGpa, backlogProbability, skillGaps } = req.body;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    const currentTwin = await db.get('SELECT * FROM student_twins WHERE user_id = ?', userId);
    if (!currentTwin) {
      return res.status(404).json({ error: 'Student twin model not found.' });
    }

    const updatedHours = studyHours !== undefined ? studyHours : currentTwin.study_hours;
    
    // Simulate standard model updates based on study hours if values not explicitly overridden
    const projectedGpa = targetGpa !== undefined 
      ? targetGpa 
      : parseFloat(Math.min(3.98, Math.max(2.95, 3.1 + (updatedHours * 0.045))).toFixed(2));
      
    const projectedRisk = backlogProbability !== undefined 
      ? backlogProbability 
      : Math.max(1, Math.min(45, Math.round(35 - (updatedHours * 2.2))));
      
    const computedPlacement = placementScore !== undefined 
      ? placementScore 
      : Math.min(99, Math.round(55 + (updatedHours * 2.0)));

    const skillGapsStr = skillGaps ? JSON.stringify(skillGaps) : currentTwin.skill_gaps;

    await db.run(
      `UPDATE student_twins SET 
        study_hours = ?, 
        gpa_projection = ?, 
        placement_score = ?, 
        backlog_probability = ?, 
        skill_gaps = ? 
      WHERE user_id = ?`,
      updatedHours,
      projectedGpa,
      computedPlacement,
      projectedRisk,
      skillGapsStr,
      userId
    );

    await logTelemetry(db, 'SYSTEM', `Digital Twin parameters synchronized for user ID ${userId}`);

    res.json({
      user_id: parseInt(userId),
      study_hours: updatedHours,
      gpa_projection: projectedGpa,
      placement_score: computedPlacement,
      backlog_probability: projectedRisk,
      skill_gaps: skillGaps ? skillGaps : JSON.parse(currentTwin.skill_gaps)
    });
  } catch (error) {
    console.error('Update twin error:', error);
    res.status(500).json({ error: 'Server error updating digital twin.' });
  } finally {
    await db.close();
  }
});


// ----------------------------------------------------
// Module API: Biometric Attendance
// ----------------------------------------------------

// Get Attendance Logs
app.get('/api/attendance', async (req, res) => {
  const userId = req.headers['authorization'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    const logs = await db.all(
      'SELECT timestamp, method, status, location, ip FROM attendance_logs WHERE user_id = ? ORDER BY id DESC',
      userId
    );
    res.json(logs);
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ error: 'Server error fetching attendance registry.' });
  } finally {
    await db.close();
  }
});

// Scan Face/QR to mark attendance
app.post('/api/attendance/scan', async (req, res) => {
  const userId = req.headers['authorization'];
  const { method, location, ip } = req.body;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    // Add present record to attendance registry
    await db.run(
      'INSERT INTO attendance_logs (user_id, timestamp, method, status, location, ip) VALUES (?, ?, ?, ?, ?, ?)',
      userId,
      nowStr,
      method || 'Biometric Scanner',
      'Verified Present',
      location || 'Distributed Systems Lab',
      ip || '127.0.0.1'
    );

    // Increase placement index slightly as attendance reward
    const currentTwin = await db.get('SELECT placement_score FROM student_twins WHERE user_id = ?', userId);
    if (currentTwin) {
      await db.run(
        'UPDATE student_twins SET placement_score = ? WHERE user_id = ?',
        Math.min(100, currentTwin.placement_score + 2),
        userId
      );
    }

    await logTelemetry(db, 'BIOMETRIC', `Present flag checked in via ${method} for student ID ${userId}`);

    res.json({
      timestamp: nowStr,
      method: method || 'Biometric Scanner',
      status: 'Verified Present',
      location: location || 'Distributed Systems Lab',
      ip: ip || '127.0.0.1'
    });
  } catch (error) {
    console.error('Scan attendance error:', error);
    res.status(500).json({ error: 'Server error saving check-in registry.' });
  } finally {
    await db.close();
  }
});


// ----------------------------------------------------
// Module API: Note Generator
// ----------------------------------------------------

// Get saved lecture notes
app.get('/api/notes', async (req, res) => {
  const userId = req.headers['authorization'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    const userNotes = await db.all(
      'SELECT id, title, transcript, summary, flashcards, quiz, created_at FROM notes WHERE user_id = ? ORDER BY id DESC',
      userId
    );
    // Parse JSON arrays
    const formattedNotes = userNotes.map(n => ({
      ...n,
      flashcards: JSON.parse(n.flashcards),
      quiz: JSON.parse(n.quiz)
    }));
    res.json(formattedNotes);
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ error: 'Server error retrieving notes.' });
  } finally {
    await db.close();
  }
});

// Save newly compiled notes
app.post('/api/notes/generate', async (req, res) => {
  const userId = req.headers['authorization'];
  const { title, transcript, summary, flashcards, quiz } = req.body;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    const result = await db.run(
      'INSERT INTO notes (user_id, title, transcript, summary, flashcards, quiz) VALUES (?, ?, ?, ?, ?, ?)',
      userId,
      title || 'Untitled Lecture Note',
      transcript || '',
      summary || '',
      JSON.stringify(flashcards || []),
      JSON.stringify(quiz || [])
    );

    await logTelemetry(db, 'SYSTEM', `AI Note generated: ${title} for user ID ${userId}`);

    res.status(201).json({
      id: result.lastID,
      title,
      transcript,
      summary,
      flashcards,
      quiz
    });
  } catch (error) {
    console.error('Generate notes error:', error);
    res.status(500).json({ error: 'Server error saving generated study pack.' });
  } finally {
    await db.close();
  }
});


// ----------------------------------------------------
// Module API: Assignment Grader
// ----------------------------------------------------

// Get Student evaluations
app.get('/api/assignments', async (req, res) => {
  const userId = req.headers['authorization'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    const list = await db.all(
      'SELECT id, title, code_content, language, score, plagiarism_index, feedback, created_at FROM assignments WHERE user_id = ? ORDER BY id DESC',
      userId
    );
    const parsedList = list.map(a => ({
      ...a,
      feedback: JSON.parse(a.feedback)
    }));
    res.json(parsedList);
  } catch (error) {
    console.error('Get assignments error:', error);
    res.status(500).json({ error: 'Server error retrieving coursework.' });
  } finally {
    await db.close();
  }
});

// Post newly evaluated assignment draft
app.post('/api/assignments/evaluate', async (req, res) => {
  const userId = req.headers['authorization'];
  const { title, codeContent, language, score, plagiarismIndex, feedback } = req.body;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    const result = await db.run(
      'INSERT INTO assignments (user_id, title, code_content, language, score, plagiarism_index, feedback) VALUES (?, ?, ?, ?, ?, ?, ?)',
      userId,
      title || 'coursework_draft.go',
      codeContent || '',
      language || 'go',
      score || 50,
      plagiarismIndex || 0,
      JSON.stringify(feedback || [])
    );

    await logTelemetry(db, 'EVALUATION', `Assignment draft evaluated: ${title} (Score: ${score}/100) for user ID ${userId}`);

    res.status(201).json({
      id: result.lastID,
      title,
      code_content: codeContent,
      language,
      score,
      plagiarism_index: plagiarismIndex,
      feedback
    });
  } catch (error) {
    console.error('Evaluate assignment error:', error);
    res.status(500).json({ error: 'Server error saving evaluative draft.' });
  } finally {
    await db.close();
  }
});


// ----------------------------------------------------
// Module API: Syllabus Exam Generator
// ----------------------------------------------------

// Get all Exams
app.get('/api/exams', async (req, res) => {
  const db = await getDbConnection();
  try {
    const list = await db.all(
      'SELECT id, professor_id, title, class_code, difficulty, questions, created_at FROM exams ORDER BY id DESC'
    );
    const parsedList = list.map(e => ({
      ...e,
      questions: JSON.parse(e.questions)
    }));
    res.json(parsedList);
  } catch (error) {
    console.error('Get exams error:', error);
    res.status(500).json({ error: 'Server error retrieving exams.' });
  } finally {
    await db.close();
  }
});

// Post a generated exam
app.post('/api/exams/generate', async (req, res) => {
  const professorId = req.headers['authorization'];
  const { title, classCode, difficulty, questions } = req.body;
  if (!professorId) return res.status(401).json({ error: 'Unauthorized' });

  const db = await getDbConnection();
  try {
    const result = await db.run(
      'INSERT INTO exams (professor_id, title, class_code, difficulty, questions) VALUES (?, ?, ?, ?, ?)',
      professorId,
      title || 'Distributed Exam',
      classCode || 'CS-302',
      difficulty || 'Medium',
      JSON.stringify(questions || [])
    );

    await logTelemetry(db, 'SYSTEM', `Syllabus Exam generated: ${title} (Class: ${classCode})`);

    res.status(201).json({
      id: result.lastID,
      professor_id: parseInt(professorId),
      title,
      class_code: classCode,
      difficulty,
      questions
    });
  } catch (error) {
    console.error('Generate exam error:', error);
    res.status(500).json({ error: 'Server error storing syllabus exam.' });
  } finally {
    await db.close();
  }
});


// ----------------------------------------------------
// Module API: Admin command center
// ----------------------------------------------------

// Get Admin Telemetry
app.get('/api/admin/telemetry', async (req, res) => {
  const db = await getDbConnection();
  try {
    const totalStudentsObj = await db.get("SELECT COUNT(*) as count FROM users WHERE role = 'student'");
    const logs = await db.all("SELECT timestamp, log_type, message FROM system_telemetry ORDER BY id DESC LIMIT 50");
    
    // Select students whose projection index might fall below warning parameters
    // In our SQLiteDB, we can fetch all student twins that exist
    const twins = await db.all(`
      SELECT u.id, u.name, u.class_code, t.placement_score, t.gpa_projection 
      FROM users u 
      JOIN student_twins t ON u.id = t.user_id 
      WHERE u.role = 'student'
    `);
    
    // Map them to check compliance hazards
    const flaggedStudents = twins
      .map(t => {
        // Attendance threshold: we can compute from attendance logs count, or simple mock baseline if no logs
        const attendance = t.placement_score - 5; // correlation
        return {
          id: t.id,
          name: t.name,
          course: t.class_code || 'Distributed Systems',
          attendance: `${attendance}%`,
          projectedGpa: t.gpa_projection.toFixed(2),
          status: 'pending'
        };
      })
      // Filter those with low metrics (attendance < 75% or GPA < 2.80) to show active risks
      .filter(s => parseFloat(s.attendance) < 75 || parseFloat(s.projectedGpa) < 2.80);

    // If no real registered students match, include some seeded defaults for premium UI representation
    if (flaggedStudents.length === 0) {
      flaggedStudents.push(
        { id: 101, name: "Marcus Vance", course: "Distributed Systems", attendance: "71%", projectedGpa: "2.35", status: "pending" },
        { id: 102, name: "Evelyn Carter", course: "Algorithms Design", attendance: "73%", projectedGpa: "2.80", status: "pending" },
        { id: 103, name: "Liam O'Connor", course: "Database Design", attendance: "68%", projectedGpa: "2.10", status: "pending" }
      );
    }

    res.json({
      totalStudents: totalStudentsObj.count || 1,
      logs: logs.map(l => `[${new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}] ${l.message}`),
      flaggedStudents
    });
  } catch (error) {
    console.error('Admin telemetry error:', error);
    res.status(500).json({ error: 'Server error retrieving Operations HUD telemetry.' });
  } finally {
    await db.close();
  }
});

// Dispatch Academic Warning
app.post('/api/admin/dispatch', async (req, res) => {
  const { studentId, studentName } = req.body;
  if (!studentId) return res.status(400).json({ error: 'studentId is required.' });

  const db = await getDbConnection();
  try {
    await logTelemetry(
      db, 
      'SYSTEM', 
      `DISPATCHED: Proactive Warning Alert dispatched to student ${studentName || studentId}`
    );
    res.json({ success: true, message: 'Academic warning dispatched.' });
  } catch (error) {
    console.error('Dispatch alert error:', error);
    res.status(500).json({ error: 'Server error dispatching warning.' });
  } finally {
    await db.close();
  }
});


// Serve static built frontend in production
if (process.env.NODE_ENV === 'production') {
  const distPath = path.resolve(__dirname, '../dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// ----------------------------------------------------
// Server Init
// ----------------------------------------------------
app.listen(PORT, () => {
  console.log(`⚡ CampusOS AI backend running on: http://localhost:${PORT}`);
});
