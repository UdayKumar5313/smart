'use client';

import { useSettingsStore } from '@/lib/store/settings';

export interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
}

class NotificationManager {
  private hasPermission: boolean = false;

  constructor() {
    this.requestPermission();
  }

  async requestPermission(): Promise<boolean> {
    if (typeof window === 'undefined') {
      console.warn('Notifications are not available on server side');
      return false;
    }

    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      this.hasPermission = true;
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      this.hasPermission = permission === 'granted';
      return this.hasPermission;
    }

    return false;
  }

  async showNotification(options: NotificationOptions): Promise<void> {
    if (typeof window === 'undefined') {
      return;
    }

    const { notificationsEnabled } = useSettingsStore.getState().settings;
    
    if (!notificationsEnabled) {
      return;
    }

    if (!this.hasPermission) {
      const granted = await this.requestPermission();
      if (!granted) {
        return;
      }
    }

    const notification = new Notification(options.title, {
      body: options.body,
      icon: options.icon || '/favicon.ico',
      badge: options.badge || '/favicon.ico',
      tag: options.tag,
      requireInteraction: options.requireInteraction || false,
    });

    // Auto-close after 5 seconds unless requireInteraction is true
    if (!options.requireInteraction) {
      setTimeout(() => {
        notification.close();
      }, 5000);
    }

    // Handle click events
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  }

  // Specific notification types
  async showPomodoroComplete(phase: 'focus' | 'shortBreak' | 'longBreak'): Promise<void> {
    const messages = {
      focus: {
        title: 'Focus Session Complete! 🎯',
        body: 'Great work! Time for a well-deserved break.',
      },
      shortBreak: {
        title: 'Break Over! ☕',
        body: 'Ready to get back to focus?',
      },
      longBreak: {
        title: 'Long Break Complete! 🌟',
        body: 'Feeling refreshed? Let\'s tackle another session!',
      },
    };

    await this.showNotification(messages[phase]);
  }

  async showStudyReminder(subject: string, time: string): Promise<void> {
    await this.showNotification({
      title: 'Study Reminder 📚',
      body: `Time to study ${subject} at ${time}`,
      tag: 'study-reminder',
      requireInteraction: true,
    });
  }

  async showGoalAchieved(goal: string, progress: number): Promise<void> {
    await this.showNotification({
      title: 'Goal Achieved! 🎉',
      body: `Congratulations! You've completed ${progress}% of your ${goal} goal!`,
      icon: '/favicon.ico',
      tag: 'goal-achieved',
    });
  }

  async showDailyStreak(days: number): Promise<void> {
    await this.showNotification({
      title: `${days} Day Streak! 🔥`,
      body: `Amazing consistency! Keep up the great work!`,
      icon: '/favicon.ico',
      tag: 'daily-streak',
    });
  }
}

// Singleton instance
export const notificationManager = new NotificationManager();

// Hook for easy access
export const useNotifications = () => {
  const { settings } = useSettingsStore();

  const showNotification = async (options: NotificationOptions) => {
    if (settings.notificationsEnabled) {
      await notificationManager.showNotification(options);
    }
  };

  const showPomodoroComplete = async (phase: 'focus' | 'shortBreak' | 'longBreak') => {
    if (settings.notificationsEnabled) {
      await notificationManager.showPomodoroComplete(phase);
    }
  };

  const showStudyReminder = async (subject: string, time: string) => {
    if (settings.notificationsEnabled) {
      await notificationManager.showStudyReminder(subject, time);
    }
  };

  const showGoalAchieved = async (goal: string, progress: number) => {
    if (settings.notificationsEnabled) {
      await notificationManager.showGoalAchieved(goal, progress);
    }
  };

  const showDailyStreak = async (days: number) => {
    if (settings.notificationsEnabled) {
      await notificationManager.showDailyStreak(days);
    }
  };

  return {
    showNotification,
    showPomodoroComplete,
    showStudyReminder,
    showGoalAchieved,
    showDailyStreak,
    isEnabled: settings.notificationsEnabled,
  };
};