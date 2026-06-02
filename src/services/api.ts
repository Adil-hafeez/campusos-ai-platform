// CampusOS AI Full-Stack REST Client & Resilience Manager

const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:5000/api'
  : '/api';

// Connection state listener callbacks
type ConnectionCallback = (connected: boolean) => void;
const listeners = new Set<ConnectionCallback>();

export let isDbConnected = false;
let checkInterval: any = null;

// Register connection listeners
export function addConnectionListener(cb: ConnectionCallback) {
  listeners.add(cb);
  cb(isDbConnected);
  return () => {
    listeners.delete(cb);
  };
}

function notifyListeners(status: boolean) {
  isDbConnected = status;
  listeners.forEach(cb => cb(status));
}

// Watchdog to check connection to the SQLite database Express server
export async function checkServerHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { signal: AbortSignal.timeout(1500) });
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'healthy') {
        if (!isDbConnected) {
          console.log('🟢 CampusOS Database server connection established.');
          notifyListeners(true);
        }
        return true;
      }
    }
  } catch (error) {
    // Ignore and handle fallback
  }

  if (isDbConnected) {
    console.warn('⚠️ CampusOS database server disconnected. Fallback to Local Sandbox Mode.');
    notifyListeners(false);
  }
  return false;
}

// Initialize the watchdog loop
export function startConnectionWatchdog() {
  if (checkInterval) return;
  checkServerHealth();
  checkInterval = setInterval(checkServerHealth, 5000);
}

// Get standard auth header
function getAuthHeader(): Record<string, string> {
  const userId = localStorage.getItem('campusos_user_id');
  return userId ? { 'Authorization': userId } : {};
}

// Safe Fetch Wrapper that falls back to mock states if server is offline
async function safeFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  fallbackHandler: () => T
): Promise<T> {
  if (!isDbConnected) {
    return fallbackHandler();
  }

  try {
    const headers = {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
      ...options.headers
    };

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP error ${res.status}`);
    }

    return await res.json() as T;
  } catch (error) {
    console.error(`API Call failed on ${endpoint}:`, error);
    // If a request fails due to network, instantly trigger offline fallback
    notifyListeners(false);
    return fallbackHandler();
  }
}

// ----------------------------------------------------
// Service Methods mapping to CRUD database endpoints
// ----------------------------------------------------

export const api = {
  // Authentication
  auth: {
    async register(payload: { username: string; password: string; name: string; role: string; classCode?: string }) {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Registration failed');
      }
      return await res.json();
    },

    async login(payload: { username: string; password: string; role: string }) {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Login failed');
      }
      const data = await res.json();
      localStorage.setItem('campusos_user_id', data.id.toString());
      return data;
    },

    async biometric(payload: { username: string }) {
      const res = await fetch(`${API_BASE_URL}/auth/biometric`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Biometric verification failed');
      }
      const data = await res.json();
      localStorage.setItem('campusos_user_id', data.id.toString());
      return data;
    },

    async logout() {
      localStorage.removeItem('campusos_user_id');
    },

    async getSession(userId: string) {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { 'Authorization': userId }
      });
      if (!res.ok) throw new Error('Session invalid');
      return await res.json();
    },

    async upgrade() {
      const res = await fetch(`${API_BASE_URL}/users/upgrade`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': localStorage.getItem('campusos_user_id') || ''
        }
      });
      if (!res.ok) throw new Error('Upgrade failed');
      return await res.json();
    }
  },

  // Student Digital Twin
  twin: {
    async get(fallback: any) {
      return safeFetch('/twin', { method: 'GET' }, () => {
        const local = localStorage.getItem('sandbox_student_twin');
        return local ? JSON.parse(local) : fallback;
      });
    },

    async update(payload: any, fallback: any) {
      return safeFetch(
        '/twin/update',
        {
          method: 'POST',
          body: JSON.stringify(payload)
        },
        () => {
          const local = localStorage.getItem('sandbox_student_twin');
          const twin = local ? JSON.parse(local) : fallback;
          const updated = { ...twin, ...payload };
          localStorage.setItem('sandbox_student_twin', JSON.stringify(updated));
          return updated;
        }
      );
    }
  },

  // Biometric Attendance
  attendance: {
    async getAll(fallbackList: any[]) {
      return safeFetch('/attendance', { method: 'GET' }, () => {
        const local = localStorage.getItem('sandbox_attendance_logs');
        return local ? JSON.parse(local) : fallbackList;
      });
    },

    async recordScan(payload: { method: string; location: string; ip: string }, fallbackList: any[]) {
      return safeFetch(
        '/attendance/scan',
        {
          method: 'POST',
          body: JSON.stringify(payload)
        },
        () => {
          const local = localStorage.getItem('sandbox_attendance_logs');
          const list = local ? JSON.parse(local) : fallbackList;
          const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
          const newRecord = {
            timestamp: nowStr,
            method: payload.method,
            status: 'Verified Present',
            location: payload.location,
            ip: payload.ip
          };
          const updated = [newRecord, ...list];
          localStorage.setItem('sandbox_attendance_logs', JSON.stringify(updated));
          return newRecord;
        }
      );
    }
  },

  // Note Generator
  notes: {
    async getAll(fallbackList: any[]) {
      return safeFetch('/notes', { method: 'GET' }, () => {
        const local = localStorage.getItem('sandbox_notes');
        return local ? JSON.parse(local) : fallbackList;
      });
    },

    async generate(payload: any, fallbackList: any[]) {
      return safeFetch(
        '/notes/generate',
        {
          method: 'POST',
          body: JSON.stringify(payload)
        },
        () => {
          const local = localStorage.getItem('sandbox_notes');
          const list = local ? JSON.parse(local) : fallbackList;
          const newNote = {
            id: Math.floor(Math.random() * 1000000),
            title: payload.title,
            transcript: payload.transcript,
            summary: payload.summary,
            flashcards: payload.flashcards || [],
            quiz: payload.quiz || [],
            created_at: new Date().toISOString()
          };
          const updated = [newNote, ...list];
          localStorage.setItem('sandbox_notes', JSON.stringify(updated));
          return newNote;
        }
      );
    }
  },

  // Coursework Grader
  assignments: {
    async getAll(fallbackList: any[]) {
      return safeFetch('/assignments', { method: 'GET' }, () => {
        const local = localStorage.getItem('sandbox_assignments');
        return local ? JSON.parse(local) : fallbackList;
      });
    },

    async evaluate(payload: any, fallbackList: any[]) {
      return safeFetch(
        '/assignments/evaluate',
        {
          method: 'POST',
          body: JSON.stringify(payload)
        },
        () => {
          const local = localStorage.getItem('sandbox_assignments');
          const list = local ? JSON.parse(local) : fallbackList;
          const newEval = {
            id: Math.floor(Math.random() * 1000000),
            title: payload.title,
            code_content: payload.codeContent,
            language: payload.language,
            score: payload.score,
            plagiarism_index: payload.plagiarismIndex,
            feedback: payload.feedback || [],
            created_at: new Date().toISOString()
          };
          const updated = [newEval, ...list];
          localStorage.setItem('sandbox_assignments', JSON.stringify(updated));
          return newEval;
        }
      );
    }
  },

  // Professor Exam Generator
  exams: {
    async getAll(fallbackList: any[]) {
      return safeFetch('/exams', { method: 'GET' }, () => {
        const local = localStorage.getItem('sandbox_exams');
        return local ? JSON.parse(local) : fallbackList;
      });
    },

    async generate(payload: any, fallbackList: any[]) {
      return safeFetch(
        '/exams/generate',
        {
          method: 'POST',
          body: JSON.stringify(payload)
        },
        () => {
          const local = localStorage.getItem('sandbox_exams');
          const list = local ? JSON.parse(local) : fallbackList;
          const newExam = {
            id: Math.floor(Math.random() * 1000000),
            professor_id: 1,
            title: payload.title,
            class_code: payload.classCode,
            difficulty: payload.difficulty,
            questions: payload.questions || [],
            created_at: new Date().toISOString()
          };
          const updated = [newExam, ...list];
          localStorage.setItem('sandbox_exams', JSON.stringify(updated));
          return newExam;
        }
      );
    }
  },

  // Admin Console
  admin: {
    async getTelemetry(fallback: any) {
      return safeFetch('/admin/telemetry', { method: 'GET' }, () => fallback);
    },

    async dispatchWarning(payload: { studentId: number; studentName: string }) {
      return safeFetch(
        '/admin/dispatch',
        {
          method: 'POST',
          body: JSON.stringify(payload)
        },
        () => ({ success: true, message: 'Simulated warning dispatched' })
      );
    }
  }
};
