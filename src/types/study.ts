export interface User {
  id: string;
  name: string;
  email: string;
  settings?: UserSettings;
}

export interface UserSettings {
  darkMode: boolean;
  notificationsEnabled: boolean;
  pomodoro: PomodoroSettings;
  timezone: string;
}

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsUntilLongBreak: number;
}

export interface StudyDay {
  id: string;
  date: string;
  day: string;
  isComplete: boolean;
  sessions: Session[];
}

export interface Session {
  id: string;
  sessionId: string;
  start: string;
  end: string;
  subject: string;
  priority: 'hard' | 'medium' | 'easy';
  isComplete: boolean;
  notes?: string;
}

export interface Subject {
  name: string;
  totalHours: number;
  color?: string;
}

export interface Analytics {
  currentStreak: number;
  longestStreak: number;
  totalStudyTime: number;
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon?: string;
  unlockedAt: string;
}

export const PRIORITY_COLORS = {
  hard: '#ff6b6b',
  medium: '#ffd93d',
  easy: '#6bcf7f'
} as const;

export const SUBJECTS: Record<string, Subject> = {
  'M1': { name: 'M1', totalHours: 14, color: '#ff6b6b' },
  'M2': { name: 'M2', totalHours: 14, color: '#e74c3c' },
  'BEE': { name: 'BEE', totalHours: 14, color: '#ffd93d' },
  'DAA': { name: 'DAA', totalHours: 12, color: '#6bcf7f' },
  'DBMS': { name: 'DBMS', totalHours: 10, color: '#4a90e2' },
  'FLAT': { name: 'FLAT', totalHours: 8, color: '#9b59b6' },
  'FIOT': { name: 'FIOT', totalHours: 10, color: '#e67e22' },
  'COA': { name: 'COA', totalHours: 8, color: '#1abc9c' },
  'ADE': { name: 'ADE', totalHours: 6, color: '#f39c12' },
  'PYTHON': { name: 'PYTHON', totalHours: 6, color: '#3498db' }
};