// Core Types for TDAPP

export interface Task {
  id: string;
  title: string;
  description?: string;
  subtasks: Subtask[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  estimatedPomodoros: number;
  completedPomodoros: number;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  aiGenerated?: boolean;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  order: number;
}

export interface BrainDump {
  id: string;
  content: string;
  createdAt: Date;
  processed: boolean;
  linkedTaskId?: string;
  mood?: MoodLevel;
}

export interface PomodoroSession {
  id: string;
  taskId?: string;
  duration: number; // in seconds
  type: 'focus' | 'short_break' | 'long_break';
  startedAt: Date;
  completedAt?: Date;
  interrupted: boolean;
  notes?: string;
}

export interface DopamineMenuItem {
  id: string;
  title: string;
  category: 'quick' | 'medium' | 'long';
  duration: number; // minutes
  energyLevel: 'low' | 'medium' | 'high';
  lastUsed?: Date;
  usageCount: number;
  isDefault: boolean;
}

export interface MoodEntry {
  id: string;
  level: MoodLevel;
  energy: EnergyLevel;
  notes?: string;
  createdAt: Date;
  triggers?: string[];
}

export type MoodLevel = 1 | 2 | 3 | 4 | 5;
export type EnergyLevel = 1 | 2 | 3 | 4 | 5;

export interface RoutineStep {
  id: string;
  title: string;
  duration: number; // minutes
  order: number;
  completed: boolean;
  isOptional: boolean;
}

export interface Routine {
  id: string;
  name: string;
  type: 'morning' | 'evening' | 'work' | 'custom';
  steps: RoutineStep[];
  activeAt?: string; // time string HH:MM
  days: number[]; // 0-6 for days of week
  streak: number;
  lastCompleted?: Date;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  context?: AIContext;
}

export interface AIContext {
  currentTask?: string;
  mood?: MoodLevel;
  energy?: EnergyLevel;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  pomodorosCompleted: number;
  streak: number;
}

export interface Settings {
  pomodoro: {
    focusDuration: number;
    shortBreakDuration: number;
    longBreakDuration: number;
    sessionsBeforeLongBreak: number;
    autoStartBreaks: boolean;
    autoStartPomodoros: boolean;
    soundEnabled: boolean;
  };
  notifications: {
    enabled: boolean;
    breakReminders: boolean;
    hyperfocusAlerts: boolean;
    hyperfocusThreshold: number; // minutes
    moodCheckIns: boolean;
    moodCheckInInterval: number; // minutes
  };
  ai: {
    ollamaUrl: string;
    model: string;
    bodyDoublingEnabled: boolean;
    taskBreakdownEnabled: boolean;
    encouragementLevel: 'minimal' | 'moderate' | 'frequent';
  };
  appearance: {
    theme: 'win95' | 'win95-dark';
    reduceAnimations: boolean;
    fontSize: 'small' | 'medium' | 'large';
  };
}

export interface AppState {
  currentView: ViewType;
  activeWindow: WindowType | null;
  isOnline: boolean;
  ollamaConnected: boolean;
}

export type ViewType =
  | 'dashboard'
  | 'tasks'
  | 'pomodoro'
  | 'brain-dump'
  | 'dopamine-menu'
  | 'routines'
  | 'mood'
  | 'ai-buddy'
  | 'settings';

export type WindowType =
  | 'task-detail'
  | 'new-task'
  | 'ai-chat'
  | 'routine-editor'
  | 'settings'
  | 'about';

export interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  eval_count?: number;
}

export interface OllamaStreamChunk {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
}
