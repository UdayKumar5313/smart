'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useTheme } from 'next-themes';

export interface UserSettings {
  darkMode: boolean;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  autoStartBreaks: boolean;
  autoStartPomodoro: boolean;
  dailyGoalMinutes: number;
  weeklyGoalHours: number;
  pomodoro: {
    focusMinutes: number;
    shortBreakMinutes: number;
    longBreakMinutes: number;
    sessionsUntilLongBreak: number;
  };
  timezone: string;
  dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD';
  weekStartsOn: 'sunday' | 'monday';
}

interface SettingsStore {
  settings: UserSettings;
  updateSetting: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => void;
  updatePomodoroSetting: <K extends keyof UserSettings['pomodoro']>(
    key: K, 
    value: UserSettings['pomodoro'][K]
  ) => void;
  resetSettings: () => void;
  exportSettings: () => string;
  importSettings: (settingsJson: string) => boolean;
}

const defaultSettings: UserSettings = {
  darkMode: true,
  notificationsEnabled: true,
  soundEnabled: true,
  autoStartBreaks: false,
  autoStartPomodoro: false,
  dailyGoalMinutes: 120,
  weeklyGoalHours: 20,
  pomodoro: {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsUntilLongBreak: 4
  },
  timezone: 'Asia/Kolkata',
  dateFormat: 'DD/MM/YYYY',
  weekStartsOn: 'monday'
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,

      updateSetting: (key, value) =>
        set((state) => ({
          settings: { ...state.settings, [key]: value }
        })),

      updatePomodoroSetting: (key, value) =>
        set((state) => ({
          settings: {
            ...state.settings,
            pomodoro: { ...state.settings.pomodoro, [key]: value }
          }
        })),

      resetSettings: () => {
        set({ settings: defaultSettings });
      },

      exportSettings: () => {
        try {
          return JSON.stringify(get().settings, null, 2);
        } catch (error) {
          console.error('Failed to export settings:', error);
          return '';
        }
      },

      importSettings: (settingsJson) => {
        try {
          const imported = JSON.parse(settingsJson);
          // Validate the imported settings
          if (imported && typeof imported === 'object') {
            set({ settings: { ...defaultSettings, ...imported } });
            return true;
          }
          return false;
        } catch (error) {
          console.error('Failed to import settings:', error);
          return false;
        }
      }
    }),
    {
      name: 'study-tracker-settings',
      partialize: (state) => ({ settings: state.settings })
    }
  )
);

// Helper hooks for specific settings
export const useDarkMode = () => {
  const darkMode = useSettingsStore((state) => state.settings.darkMode);
  const updateSetting = useSettingsStore((state) => state.updateSetting);
  const { setTheme } = useTheme();
  
  const setDarkMode = (enabled: boolean) => {
    updateSetting('darkMode', enabled);
    // Apply dark mode using next-themes
    setTheme(enabled ? 'dark' : 'light');
  };

  return { darkMode, setDarkMode };
};

export const useNotifications = () => {
  const notificationsEnabled = useSettingsStore((state) => state.settings.notificationsEnabled);
  const updateSetting = useSettingsStore((state) => state.updateSetting);
  
  const setNotificationsEnabled = (enabled: boolean) => {
    updateSetting('notificationsEnabled', enabled);
  };

  return { notificationsEnabled, setNotificationsEnabled };
};

export const useSound = () => {
  const soundEnabled = useSettingsStore((state) => state.settings.soundEnabled);
  const updateSetting = useSettingsStore((state) => state.updateSetting);
  
  const setSoundEnabled = (enabled: boolean) => {
    updateSetting('soundEnabled', enabled);
  };

  return { soundEnabled, setSoundEnabled };
};

export const usePomodoroSettings = () => {
  const pomodoro = useSettingsStore((state) => state.settings.pomodoro);
  const updatePomodoroSetting = useSettingsStore((state) => state.updatePomodoroSetting);
  
  const updatePomodoro = <K extends keyof UserSettings['pomodoro']>(
    key: K, 
    value: UserSettings['pomodoro'][K]
  ) => {
    updatePomodoroSetting(key, value);
  };

  return { pomodoro, updatePomodoro };
};

// Initialize dark mode on app load
if (typeof window !== 'undefined') {
  // Initialize with next-themes instead of direct DOM manipulation
  // The theme will be handled by the ThemeProvider component
}