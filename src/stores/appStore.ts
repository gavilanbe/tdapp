// Main Application Store using Zustand
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Task,
  BrainDump,
  PomodoroSession,
  DopamineMenuItem,
  MoodEntry,
  Routine,
  AIMessage,
  Settings,
  ViewType,
  WindowType,
  MoodLevel,
  EnergyLevel,
} from '../types';
import { storage } from '../services/storage';
import { ollama } from '../services/ollama';
import { v4 as uuid } from 'uuid';

interface AppStore {
  // App State
  currentView: ViewType;
  activeWindow: WindowType | null;
  isOnline: boolean;
  ollamaConnected: boolean;

  // Data
  tasks: Task[];
  brainDumps: BrainDump[];
  pomodoroSessions: PomodoroSession[];
  dopamineMenu: DopamineMenuItem[];
  moodEntries: MoodEntry[];
  routines: Routine[];
  aiMessages: AIMessage[];
  settings: Settings;

  // Pomodoro State
  pomodoroState: {
    isRunning: boolean;
    isPaused: boolean;
    currentSession: PomodoroSession | null;
    timeRemaining: number;
    sessionsCompleted: number;
  };

  // Actions - Navigation
  setView: (view: ViewType) => void;
  openWindow: (window: WindowType) => void;
  closeWindow: () => void;

  // Actions - Tasks
  loadTasks: () => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Task>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  completeSubtask: (taskId: string, subtaskId: string) => Promise<void>;
  breakdownTaskWithAI: (taskId: string) => Promise<void>;

  // Actions - Brain Dump
  loadBrainDumps: () => Promise<void>;
  addBrainDump: (content: string, mood?: MoodLevel) => Promise<BrainDump>;
  processBrainDump: (dumpId: string) => Promise<string>;
  deleteBrainDump: (dumpId: string) => Promise<void>;

  // Actions - Pomodoro
  startPomodoro: (taskId?: string) => void;
  pausePomodoro: () => void;
  resumePomodoro: () => void;
  stopPomodoro: (interrupted?: boolean) => Promise<void>;
  tickPomodoro: () => void;
  startBreak: (isLong?: boolean) => void;

  // Actions - Dopamine Menu
  loadDopamineMenu: () => Promise<void>;
  useDopamineItem: (itemId: string) => Promise<void>;
  addDopamineItem: (item: Omit<DopamineMenuItem, 'id' | 'usageCount' | 'isDefault'>) => Promise<void>;

  // Actions - Mood
  loadMoodEntries: () => Promise<void>;
  logMood: (level: MoodLevel, energy: EnergyLevel, notes?: string, triggers?: string[]) => Promise<void>;

  // Actions - Routines
  loadRoutines: () => Promise<void>;
  saveRoutine: (routine: Routine) => Promise<void>;
  completeRoutineStep: (routineId: string, stepId: string) => Promise<void>;

  // Actions - AI
  loadAIMessages: () => Promise<void>;
  sendMessage: (content: string) => Promise<string>;
  checkOllamaConnection: () => Promise<void>;

  // Actions - Settings
  loadSettings: () => Promise<void>;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;

  // Actions - Init
  initializeApp: () => Promise<void>;
}

const getDefaultSettings = (): Settings => ({
  pomodoro: {
    focusDuration: 25 * 60,
    shortBreakDuration: 5 * 60,
    longBreakDuration: 15 * 60,
    sessionsBeforeLongBreak: 4,
    autoStartBreaks: false,
    autoStartPomodoros: false,
    soundEnabled: true,
  },
  notifications: {
    enabled: true,
    breakReminders: true,
    hyperfocusAlerts: true,
    hyperfocusThreshold: 90,
    moodCheckIns: true,
    moodCheckInInterval: 120,
  },
  ai: {
    ollamaUrl: 'http://localhost:11434',
    model: 'tdapp-coach',
    bodyDoublingEnabled: true,
    taskBreakdownEnabled: true,
    encouragementLevel: 'moderate',
  },
  appearance: {
    theme: 'win95',
    reduceAnimations: false,
    fontSize: 'medium',
  },
});

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial State
      currentView: 'dashboard',
      activeWindow: null,
      isOnline: navigator.onLine,
      ollamaConnected: false,

      tasks: [],
      brainDumps: [],
      pomodoroSessions: [],
      dopamineMenu: [],
      moodEntries: [],
      routines: [],
      aiMessages: [],
      settings: getDefaultSettings(),

      pomodoroState: {
        isRunning: false,
        isPaused: false,
        currentSession: null,
        timeRemaining: 25 * 60,
        sessionsCompleted: 0,
      },

      // Navigation Actions
      setView: (view) => set({ currentView: view }),
      openWindow: (window) => set({ activeWindow: window }),
      closeWindow: () => set({ activeWindow: null }),

      // Task Actions
      loadTasks: async () => {
        const tasks = await storage.getTasks();
        set({ tasks });
      },

      addTask: async (taskData) => {
        const task: Task = {
          ...taskData,
          id: uuid(),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        await storage.saveTask(task);
        set((state) => ({ tasks: [...state.tasks, task] }));
        return task;
      },

      updateTask: async (taskId, updates) => {
        const { tasks } = get();
        const taskIndex = tasks.findIndex((t) => t.id === taskId);
        if (taskIndex >= 0) {
          const updatedTask = {
            ...tasks[taskIndex],
            ...updates,
            updatedAt: new Date(),
          };
          await storage.saveTask(updatedTask);
          const newTasks = [...tasks];
          newTasks[taskIndex] = updatedTask;
          set({ tasks: newTasks });
        }
      },

      deleteTask: async (taskId) => {
        await storage.deleteTask(taskId);
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== taskId),
        }));
      },

      completeSubtask: async (taskId, subtaskId) => {
        const { tasks, updateTask } = get();
        const task = tasks.find((t) => t.id === taskId);
        if (task) {
          const subtasks = task.subtasks.map((s) =>
            s.id === subtaskId ? { ...s, completed: !s.completed } : s
          );
          await updateTask(taskId, { subtasks });
        }
      },

      breakdownTaskWithAI: async (taskId) => {
        const { tasks, updateTask, ollamaConnected } = get();
        if (!ollamaConnected) return;

        const task = tasks.find((t) => t.id === taskId);
        if (!task) return;

        try {
          const response = await ollama.breakdownTask(task.title);
          const lines = response.split('\n').filter((l) => l.trim());
          const subtasks = lines
            .filter((line) => /^\d+[\.\)]\s/.test(line.trim()))
            .map((line, index) => ({
              id: uuid(),
              title: line.replace(/^\d+[\.\)]\s*/, '').trim(),
              completed: false,
              order: index,
            }));

          if (subtasks.length > 0) {
            await updateTask(taskId, {
              subtasks: [...task.subtasks, ...subtasks],
              aiGenerated: true,
            });
          }
        } catch (error) {
          console.error('AI breakdown failed:', error);
        }
      },

      // Brain Dump Actions
      loadBrainDumps: async () => {
        const brainDumps = await storage.getBrainDumps();
        set({ brainDumps });
      },

      addBrainDump: async (content, mood) => {
        const dump: BrainDump = {
          id: uuid(),
          content,
          createdAt: new Date(),
          processed: false,
          mood,
        };
        await storage.saveBrainDump(dump);
        set((state) => ({ brainDumps: [...state.brainDumps, dump] }));
        return dump;
      },

      processBrainDump: async (dumpId) => {
        const { brainDumps, ollamaConnected } = get();
        const dump = brainDumps.find((d) => d.id === dumpId);
        if (!dump || !ollamaConnected) return '';

        try {
          const response = await ollama.processThought(dump.content);
          const updatedDump = { ...dump, processed: true };
          await storage.saveBrainDump(updatedDump);
          set((state) => ({
            brainDumps: state.brainDumps.map((d) =>
              d.id === dumpId ? updatedDump : d
            ),
          }));
          return response;
        } catch (error) {
          console.error('Process brain dump failed:', error);
          return '';
        }
      },

      deleteBrainDump: async (dumpId) => {
        await storage.deleteBrainDump(dumpId);
        set((state) => ({
          brainDumps: state.brainDumps.filter((d) => d.id !== dumpId),
        }));
      },

      // Pomodoro Actions
      startPomodoro: (taskId) => {
        const { settings } = get();
        const session: PomodoroSession = {
          id: uuid(),
          taskId,
          duration: settings.pomodoro.focusDuration,
          type: 'focus',
          startedAt: new Date(),
          interrupted: false,
        };
        set({
          pomodoroState: {
            isRunning: true,
            isPaused: false,
            currentSession: session,
            timeRemaining: settings.pomodoro.focusDuration,
            sessionsCompleted: get().pomodoroState.sessionsCompleted,
          },
        });
      },

      pausePomodoro: () => {
        set((state) => ({
          pomodoroState: { ...state.pomodoroState, isPaused: true },
        }));
      },

      resumePomodoro: () => {
        set((state) => ({
          pomodoroState: { ...state.pomodoroState, isPaused: false },
        }));
      },

      stopPomodoro: async (interrupted = true) => {
        const { pomodoroState } = get();
        if (pomodoroState.currentSession) {
          const session = {
            ...pomodoroState.currentSession,
            completedAt: new Date(),
            interrupted,
          };
          await storage.savePomodoroSession(session);
          set((state) => ({
            pomodoroSessions: [...state.pomodoroSessions, session],
            pomodoroState: {
              ...state.pomodoroState,
              isRunning: false,
              isPaused: false,
              currentSession: null,
              sessionsCompleted: interrupted
                ? state.pomodoroState.sessionsCompleted
                : state.pomodoroState.sessionsCompleted + 1,
            },
          }));
        }
      },

      tickPomodoro: () => {
        const { pomodoroState, stopPomodoro, settings } = get();
        if (pomodoroState.isRunning && !pomodoroState.isPaused) {
          const newTime = pomodoroState.timeRemaining - 1;
          if (newTime <= 0) {
            stopPomodoro(false);
            if (settings.notifications.enabled) {
              new Notification('TDAPP', {
                body: 'Pomodoro complete! Time for a break.',
                icon: '/icons/icon-192.png',
              });
            }
          } else {
            set((state) => ({
              pomodoroState: { ...state.pomodoroState, timeRemaining: newTime },
            }));
          }
        }
      },

      startBreak: (isLong = false) => {
        const { settings } = get();
        const duration = isLong
          ? settings.pomodoro.longBreakDuration
          : settings.pomodoro.shortBreakDuration;
        const session: PomodoroSession = {
          id: uuid(),
          duration,
          type: isLong ? 'long_break' : 'short_break',
          startedAt: new Date(),
          interrupted: false,
        };
        set({
          pomodoroState: {
            isRunning: true,
            isPaused: false,
            currentSession: session,
            timeRemaining: duration,
            sessionsCompleted: get().pomodoroState.sessionsCompleted,
          },
        });
      },

      // Dopamine Menu Actions
      loadDopamineMenu: async () => {
        const dopamineMenu = await storage.getDopamineMenu();
        set({ dopamineMenu });
      },

      useDopamineItem: async (itemId) => {
        const { dopamineMenu } = get();
        const item = dopamineMenu.find((i) => i.id === itemId);
        if (item) {
          const updated = {
            ...item,
            lastUsed: new Date(),
            usageCount: item.usageCount + 1,
          };
          await storage.saveDopamineMenuItem(updated);
          set((state) => ({
            dopamineMenu: state.dopamineMenu.map((i) =>
              i.id === itemId ? updated : i
            ),
          }));
        }
      },

      addDopamineItem: async (itemData) => {
        const item: DopamineMenuItem = {
          ...itemData,
          id: uuid(),
          usageCount: 0,
          isDefault: false,
        };
        await storage.saveDopamineMenuItem(item);
        set((state) => ({ dopamineMenu: [...state.dopamineMenu, item] }));
      },

      // Mood Actions
      loadMoodEntries: async () => {
        const moodEntries = await storage.getMoodEntries();
        set({ moodEntries });
      },

      logMood: async (level, energy, notes, triggers) => {
        const entry: MoodEntry = {
          id: uuid(),
          level,
          energy,
          notes,
          triggers,
          createdAt: new Date(),
        };
        await storage.saveMoodEntry(entry);
        set((state) => ({ moodEntries: [...state.moodEntries, entry] }));
      },

      // Routine Actions
      loadRoutines: async () => {
        const routines = await storage.getRoutines();
        set({ routines });
      },

      saveRoutine: async (routine) => {
        await storage.saveRoutine(routine);
        set((state) => {
          const index = state.routines.findIndex((r) => r.id === routine.id);
          if (index >= 0) {
            const newRoutines = [...state.routines];
            newRoutines[index] = routine;
            return { routines: newRoutines };
          }
          return { routines: [...state.routines, routine] };
        });
      },

      completeRoutineStep: async (routineId, stepId) => {
        const { routines, saveRoutine } = get();
        const routine = routines.find((r) => r.id === routineId);
        if (routine) {
          const steps = routine.steps.map((s) =>
            s.id === stepId ? { ...s, completed: true } : s
          );
          const allCompleted = steps.every((s) => s.completed || s.isOptional);
          await saveRoutine({
            ...routine,
            steps,
            streak: allCompleted ? routine.streak + 1 : routine.streak,
            lastCompleted: allCompleted ? new Date() : routine.lastCompleted,
          });
        }
      },

      // AI Actions
      loadAIMessages: async () => {
        const aiMessages = await storage.getAIMessages();
        set({ aiMessages });
      },

      sendMessage: async (content) => {
        const { moodEntries, pomodoroState } = get();
        const latestMood = moodEntries[moodEntries.length - 1];

        const userMessage: AIMessage = {
          id: uuid(),
          role: 'user',
          content,
          timestamp: new Date(),
        };
        await storage.saveAIMessage(userMessage);
        set((state) => ({ aiMessages: [...state.aiMessages, userMessage] }));

        const hour = new Date().getHours();
        const timeOfDay =
          hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night';

        const context = {
          mood: latestMood?.level,
          energy: latestMood?.energy,
          timeOfDay: timeOfDay as 'morning' | 'afternoon' | 'evening' | 'night',
          pomodorosCompleted: pomodoroState.sessionsCompleted,
          streak: 0,
        };

        try {
          const response = await ollama.generate(content, context);
          const assistantMessage: AIMessage = {
            id: uuid(),
            role: 'assistant',
            content: response,
            timestamp: new Date(),
            context,
          };
          await storage.saveAIMessage(assistantMessage);
          set((state) => ({
            aiMessages: [...state.aiMessages, assistantMessage],
          }));
          return response;
        } catch (error) {
          console.error('AI response failed:', error);
          return 'Sorry, I could not connect to the AI. Please check if Ollama is running.';
        }
      },

      checkOllamaConnection: async () => {
        const connected = await ollama.checkConnection();
        set({ ollamaConnected: connected });
      },

      // Settings Actions
      loadSettings: async () => {
        const settings = await storage.getSettings();
        set({ settings });
        ollama.setConfig({
          baseUrl: settings.ai.ollamaUrl,
          model: settings.ai.model,
        });
      },

      updateSettings: async (updates) => {
        const { settings } = get();
        const newSettings = { ...settings, ...updates };
        await storage.saveSettings(newSettings);
        set({ settings: newSettings });
        if (updates.ai) {
          ollama.setConfig({
            baseUrl: newSettings.ai.ollamaUrl,
            model: newSettings.ai.model,
          });
        }
      },

      // Initialize App
      initializeApp: async () => {
        const store = get();
        await Promise.all([
          store.loadSettings(),
          store.loadTasks(),
          store.loadBrainDumps(),
          store.loadDopamineMenu(),
          store.loadMoodEntries(),
          store.loadRoutines(),
          store.loadAIMessages(),
        ]);
        await store.checkOllamaConnection();

        // Set up online/offline listeners
        window.addEventListener('online', () => set({ isOnline: true }));
        window.addEventListener('offline', () => set({ isOnline: false }));

        // Request notification permission
        if ('Notification' in window && Notification.permission === 'default') {
          await Notification.requestPermission();
        }
      },
    }),
    {
      name: 'tdapp-store',
      partialize: (state) => ({
        currentView: state.currentView,
        pomodoroState: {
          sessionsCompleted: state.pomodoroState.sessionsCompleted,
        },
      }),
    }
  )
);
