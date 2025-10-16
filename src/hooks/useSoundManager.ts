'use client';

import { useCallback, useRef, useEffect } from 'react';

interface SoundConfig {
  volume: number;
  enabled: boolean;
}

interface SoundFiles {
  tick: string;
  complete: string;
  click: string;
  notification: string;
  achievement: string;
  error: string;
  start: string;
  pause: string;
}

export class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private config: SoundConfig = { volume: 0.5, enabled: true };
  private tickInterval: NodeJS.Timeout | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.initializeSounds();
    }
  }

  private async initializeSounds() {
    if (!this.audioContext) return;

    // Generate sounds programmatically using Web Audio API
    this.sounds.set('tick', this.createTickSound());
    this.sounds.set('complete', this.createCompleteSound());
    this.sounds.set('click', this.createClickSound());
    this.sounds.set('notification', this.createNotificationSound());
    this.sounds.set('achievement', this.createAchievementSound());
    this.sounds.set('error', this.createErrorSound());
    this.sounds.set('start', this.createStartSound());
    this.sounds.set('pause', this.createPauseSound());
  }

  private createTickSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('AudioContext not initialized');
    
    const duration = 0.1;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    
    // Create a subtle tick sound
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      data[i] = Math.sin(2 * Math.PI * 800 * t) * Math.exp(-35 * t) * 0.1;
    }
    
    return buffer;
  }

  private createCompleteSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('AudioContext not initialized');
    
    const duration = 0.6;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(2, duration * sampleRate, sampleRate);
    
    // Create a pleasant completion chord (C major)
    const frequencies = [261.63, 329.63, 392.00]; // C, E, G
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        let sample = 0;
        
        frequencies.forEach((freq, index) => {
          const envelope = Math.exp(-2 * t) * Math.cos(Math.PI * index / 3);
          sample += Math.sin(2 * Math.PI * freq * t) * envelope * 0.2;
        });
        
        data[i] = sample / frequencies.length;
      }
    }
    
    return buffer;
  }

  private createClickSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('AudioContext not initialized');
    
    const duration = 0.05;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    
    // Create a soft click sound
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      data[i] = Math.sin(2 * Math.PI * 1000 * t) * Math.exp(-100 * t) * 0.15;
    }
    
    return buffer;
  }

  private createNotificationSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('AudioContext not initialized');
    
    const duration = 0.3;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    
    // Create a gentle notification sound
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      data[i] = Math.sin(2 * Math.PI * 600 * t) * Math.exp(-5 * t) * 0.2;
    }
    
    return buffer;
  }

  private createAchievementSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('AudioContext not initialized');
    
    const duration = 1.0;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(2, duration * sampleRate, sampleRate);
    
    // Create a triumphant achievement sound
    const melody = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const noteIndex = Math.floor(t * 8) % melody.length;
        const freq = melody[noteIndex];
        const envelope = Math.exp(-1.5 * t) * 0.15;
        data[i] = Math.sin(2 * Math.PI * freq * t) * envelope;
      }
    }
    
    return buffer;
  }

  private createErrorSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('AudioContext not initialized');
    
    const duration = 0.4;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    
    // Create an error sound (descending tone)
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const freq = 300 - (200 * t); // Descending frequency
      data[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-3 * t) * 0.2;
    }
    
    return buffer;
  }

  private createStartSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('AudioContext not initialized');
    
    const duration = 0.2;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    
    // Create a start sound (ascending tone)
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const freq = 400 + (200 * t); // Ascending frequency
      data[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-2 * t) * 0.15;
    }
    
    return buffer;
  }

  private createPauseSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('AudioContext not initialized');
    
    const duration = 0.15;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    
    // Create a pause sound (short, soft)
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      data[i] = Math.sin(2 * Math.PI * 300 * t) * Math.exp(-10 * t) * 0.1;
    }
    
    return buffer;
  }

  play(soundName: keyof SoundFiles, volume: number = 1) {
    if (!this.config.enabled || !this.audioContext) return;

    const sound = this.sounds.get(soundName);
    if (!sound) return;

    const source = this.audioContext.createBufferSource();
    const gainNode = this.audioContext.createGain();
    
    source.buffer = sound;
    source.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    gainNode.gain.value = this.config.volume * volume;
    source.start(0);
  }

  startTicking(callback?: () => void) {
    if (this.tickInterval) return;
    
    this.tickInterval = setInterval(() => {
      this.play('tick', 0.3);
      callback?.();
    }, 1000);
  }

  stopTicking() {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
  }

  setVolume(volume: number) {
    this.config.volume = Math.max(0, Math.min(1, volume));
  }

  setEnabled(enabled: boolean) {
    this.config.enabled = enabled;
    if (!enabled) {
      this.stopTicking();
    }
  }

  getConfig(): SoundConfig {
    return { ...this.config };
  }

  destroy() {
    this.stopTicking();
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}

export const useSoundManager = () => {
  const soundManagerRef = useRef<SoundManager | null>(null);

  useEffect(() => {
    soundManagerRef.current = new SoundManager();
    
    return () => {
      soundManagerRef.current?.destroy();
    };
  }, []);

  const playSound = useCallback((soundName: keyof SoundFiles, volume?: number) => {
    soundManagerRef.current?.play(soundName, volume);
  }, []);

  const startTicking = useCallback((callback?: () => void) => {
    soundManagerRef.current?.startTicking(callback);
  }, []);

  const stopTicking = useCallback(() => {
    soundManagerRef.current?.stopTicking();
  }, []);

  const setVolume = useCallback((volume: number) => {
    soundManagerRef.current?.setVolume(volume);
  }, []);

  const setEnabled = useCallback((enabled: boolean) => {
    soundManagerRef.current?.setEnabled(enabled);
  }, []);

  const getConfig = useCallback(() => {
    return soundManagerRef.current?.getConfig() || { volume: 0.5, enabled: true };
  }, []);

  return {
    playSound,
    startTicking,
    stopTicking,
    setVolume,
    setEnabled,
    getConfig
  };
};