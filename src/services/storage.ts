// IndexedDB Storage Service for TDAPP
import { get, set, del, keys, clear } from 'idb-keyval';
import type {
  Task,
  BrainDump,
  PomodoroSession,
  DopamineMenuItem,
  MoodEntry,
  Routine,
  AIMessage,
  Settings,
} from '../types';

const STORES = {
  TASKS: 'tasks',
  BRAIN_DUMPS: 'brain_dumps',
  POMODORO_SESSIONS: 'pomodoro_sessions',
  DOPAMINE_MENU: 'dopamine_menu',
  MOOD_ENTRIES: 'mood_entries',
  ROUTINES: 'routines',
  AI_MESSAGES: 'ai_messages',
  SETTINGS: 'settings',
} as const;

type StoreData = {
  [STORES.TASKS]: Task[];
  [STORES.BRAIN_DUMPS]: BrainDump[];
  [STORES.POMODORO_SESSIONS]: PomodoroSession[];
  [STORES.DOPAMINE_MENU]: DopamineMenuItem[];
  [STORES.MOOD_ENTRIES]: MoodEntry[];
  [STORES.ROUTINES]: Routine[];
  [STORES.AI_MESSAGES]: AIMessage[];
  [STORES.SETTINGS]: Settings;
};

class StorageService {
  // Generic CRUD operations
  private async getStore<K extends keyof StoreData>(key: K): Promise<StoreData[K] | undefined> {
    return get(key);
  }

  private async setStore<K extends keyof StoreData>(key: K, value: StoreData[K]): Promise<void> {
    return set(key, value);
  }

  // Tasks
  async getTasks(): Promise<Task[]> {
    return (await this.getStore(STORES.TASKS)) || [];
  }

  async saveTask(task: Task): Promise<void> {
    const tasks = await this.getTasks();
    const index = tasks.findIndex((t) => t.id === task.id);
    if (index >= 0) {
      tasks[index] = task;
    } else {
      tasks.push(task);
    }
    await this.setStore(STORES.TASKS, tasks);
  }

  async deleteTask(taskId: string): Promise<void> {
    const tasks = await this.getTasks();
    await this.setStore(
      STORES.TASKS,
      tasks.filter((t) => t.id !== taskId)
    );
  }

  // Brain Dumps
  async getBrainDumps(): Promise<BrainDump[]> {
    return (await this.getStore(STORES.BRAIN_DUMPS)) || [];
  }

  async saveBrainDump(dump: BrainDump): Promise<void> {
    const dumps = await this.getBrainDumps();
    const index = dumps.findIndex((d) => d.id === dump.id);
    if (index >= 0) {
      dumps[index] = dump;
    } else {
      dumps.push(dump);
    }
    await this.setStore(STORES.BRAIN_DUMPS, dumps);
  }

  async deleteBrainDump(dumpId: string): Promise<void> {
    const dumps = await this.getBrainDumps();
    await this.setStore(
      STORES.BRAIN_DUMPS,
      dumps.filter((d) => d.id !== dumpId)
    );
  }

  // Pomodoro Sessions
  async getPomodoroSessions(): Promise<PomodoroSession[]> {
    return (await this.getStore(STORES.POMODORO_SESSIONS)) || [];
  }

  async savePomodoroSession(session: PomodoroSession): Promise<void> {
    const sessions = await this.getPomodoroSessions();
    const index = sessions.findIndex((s) => s.id === session.id);
    if (index >= 0) {
      sessions[index] = session;
    } else {
      sessions.push(session);
    }
    await this.setStore(STORES.POMODORO_SESSIONS, sessions);
  }

  async getTodaysSessions(): Promise<PomodoroSession[]> {
    const sessions = await this.getPomodoroSessions();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return sessions.filter((s) => new Date(s.startedAt) >= today);
  }

  // Dopamine Menu
  async getDopamineMenu(): Promise<DopamineMenuItem[]> {
    const items = await this.getStore(STORES.DOPAMINE_MENU);
    if (!items || items.length === 0) {
      // Return default items
      return this.getDefaultDopamineMenu();
    }
    return items;
  }

  async saveDopamineMenuItem(item: DopamineMenuItem): Promise<void> {
    const items = await this.getDopamineMenu();
    const index = items.findIndex((i) => i.id === item.id);
    if (index >= 0) {
      items[index] = item;
    } else {
      items.push(item);
    }
    await this.setStore(STORES.DOPAMINE_MENU, items);
  }

  private getDefaultDopamineMenu(): DopamineMenuItem[] {
    return [
      {
        id: 'dm-1',
        title: 'Dance to one song',
        category: 'quick',
        duration: 3,
        energyLevel: 'high',
        usageCount: 0,
        isDefault: true,
      },
      {
        id: 'dm-2',
        title: 'Step outside and take 5 deep breaths',
        category: 'quick',
        duration: 2,
        energyLevel: 'low',
        usageCount: 0,
        isDefault: true,
      },
      {
        id: 'dm-3',
        title: 'Do 10 jumping jacks',
        category: 'quick',
        duration: 1,
        energyLevel: 'high',
        usageCount: 0,
        isDefault: true,
      },
      {
        id: 'dm-4',
        title: 'Pet your pet (or a pillow)',
        category: 'quick',
        duration: 2,
        energyLevel: 'low',
        usageCount: 0,
        isDefault: true,
      },
      {
        id: 'dm-5',
        title: 'Doodle for 5 minutes',
        category: 'medium',
        duration: 5,
        energyLevel: 'medium',
        usageCount: 0,
        isDefault: true,
      },
      {
        id: 'dm-6',
        title: 'Make a cup of tea/coffee mindfully',
        category: 'medium',
        duration: 5,
        energyLevel: 'medium',
        usageCount: 0,
        isDefault: true,
      },
      {
        id: 'dm-7',
        title: 'Quick tidy one small area',
        category: 'medium',
        duration: 5,
        energyLevel: 'medium',
        usageCount: 0,
        isDefault: true,
      },
      {
        id: 'dm-8',
        title: 'Watch one funny video',
        category: 'quick',
        duration: 3,
        energyLevel: 'low',
        usageCount: 0,
        isDefault: true,
      },
    ];
  }

  // Mood Entries
  async getMoodEntries(): Promise<MoodEntry[]> {
    return (await this.getStore(STORES.MOOD_ENTRIES)) || [];
  }

  async saveMoodEntry(entry: MoodEntry): Promise<void> {
    const entries = await this.getMoodEntries();
    entries.push(entry);
    await this.setStore(STORES.MOOD_ENTRIES, entries);
  }

  async getTodaysMoodEntries(): Promise<MoodEntry[]> {
    const entries = await this.getMoodEntries();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return entries.filter((e) => new Date(e.createdAt) >= today);
  }

  // Routines
  async getRoutines(): Promise<Routine[]> {
    return (await this.getStore(STORES.ROUTINES)) || [];
  }

  async saveRoutine(routine: Routine): Promise<void> {
    const routines = await this.getRoutines();
    const index = routines.findIndex((r) => r.id === routine.id);
    if (index >= 0) {
      routines[index] = routine;
    } else {
      routines.push(routine);
    }
    await this.setStore(STORES.ROUTINES, routines);
  }

  async deleteRoutine(routineId: string): Promise<void> {
    const routines = await this.getRoutines();
    await this.setStore(
      STORES.ROUTINES,
      routines.filter((r) => r.id !== routineId)
    );
  }

  // AI Messages
  async getAIMessages(limit = 50): Promise<AIMessage[]> {
    const messages = (await this.getStore(STORES.AI_MESSAGES)) || [];
    return messages.slice(-limit);
  }

  async saveAIMessage(message: AIMessage): Promise<void> {
    const messages = await this.getAIMessages(100);
    messages.push(message);
    // Keep last 100 messages
    await this.setStore(STORES.AI_MESSAGES, messages.slice(-100));
  }

  async clearAIMessages(): Promise<void> {
    await this.setStore(STORES.AI_MESSAGES, []);
  }

  // Settings
  async getSettings(): Promise<Settings> {
    const settings = await this.getStore(STORES.SETTINGS);
    if (!settings) {
      return this.getDefaultSettings();
    }
    return { ...this.getDefaultSettings(), ...settings };
  }

  async saveSettings(settings: Settings): Promise<void> {
    await this.setStore(STORES.SETTINGS, settings);
  }

  private getDefaultSettings(): Settings {
    return {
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
    };
  }

  // Utility
  async exportAllData(): Promise<Record<string, unknown>> {
    const data: Record<string, unknown> = {};
    const allKeys = await keys();
    for (const key of allKeys) {
      data[key as string] = await get(key);
    }
    return data;
  }

  async importData(data: Record<string, unknown>): Promise<void> {
    for (const [key, value] of Object.entries(data)) {
      await set(key, value);
    }
  }

  async clearAllData(): Promise<void> {
    await clear();
  }
}

export const storage = new StorageService();
export default StorageService;
