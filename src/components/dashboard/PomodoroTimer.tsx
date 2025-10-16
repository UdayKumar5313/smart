'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, SkipForward, Coffee, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Session } from '@/types/study';
import { usePomodoroSettings, useSound } from '@/lib/store/settings';
import { useNotifications } from '@/lib/notifications';
import { useSoundManager } from '@/hooks/useSoundManager';

interface PomodoroTimerProps {
  session: Session;
  onComplete: () => void;
  onClose: () => void;
}

export function PomodoroTimer({ session, onComplete, onClose }: PomodoroTimerProps) {
  const { pomodoro: settings } = usePomodoroSettings();
  const { soundEnabled } = useSound();
  const { showPomodoroComplete } = useNotifications();
  const { playSound, startTicking, stopTicking } = useSoundManager();
  const [timeLeft, setTimeLeft] = useState(settings.focusMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [completedSessions, setCompletedSessions] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Update timeLeft when settings change
  useEffect(() => {
    if (!isRunning) {
      switch (currentPhase) {
        case 'focus':
          setTimeLeft(settings.focusMinutes * 60);
          break;
        case 'shortBreak':
          setTimeLeft(settings.shortBreakMinutes * 60);
          break;
        case 'longBreak':
          setTimeLeft(settings.longBreakMinutes * 60);
          break;
      }
    }
  }, [settings, currentPhase, isRunning]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      // Start ticking sound when timer starts
      if (soundEnabled) {
        startTicking();
      }
      
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handlePhaseComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      // Stop ticking sound when timer stops
      stopTicking();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      stopTicking();
    };
  }, [isRunning, timeLeft, soundEnabled, startTicking, stopTicking]);

  const handlePhaseComplete = () => {
    setIsRunning(false);
    stopTicking();
    playSound('complete', 0.8);
    showPomodoroComplete(currentPhase);
    
    if (currentPhase === 'focus') {
      const newSessionCount = sessionCount + 1;
      setSessionCount(newSessionCount);
      
      // Determine break type
      if (newSessionCount % settings.sessionsUntilLongBreak === 0) {
        setCurrentPhase('longBreak');
        setTimeLeft(settings.longBreakMinutes * 60);
      } else {
        setCurrentPhase('shortBreak');
        setTimeLeft(settings.shortBreakMinutes * 60);
      }
    } else {
      // Break is over, back to focus
      setCurrentPhase('focus');
      setTimeLeft(settings.focusMinutes * 60);
    }
  };

  const handleSkip = () => {
    setIsRunning(false);
    stopTicking();
    playSound('click', 0.5);
    handlePhaseComplete();
  };

  const handleReset = () => {
    setIsRunning(false);
    stopTicking();
    playSound('click', 0.5);
    setCurrentPhase('focus');
    setTimeLeft(settings.focusMinutes * 60);
    setSessionCount(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getPhaseColor = () => {
    switch (currentPhase) {
      case 'focus': return 'text-blue-600';
      case 'shortBreak': return 'text-green-600';
      case 'longBreak': return 'text-purple-600';
    }
  };

  const getPhaseIcon = () => {
    switch (currentPhase) {
      case 'focus': return <Brain className="h-5 w-5" />;
      case 'shortBreak': return <Coffee className="h-5 w-5" />;
      case 'longBreak': return <Coffee className="h-5 w-5" />;
    }
  };

  const getPhaseLabel = () => {
    switch (currentPhase) {
      case 'focus': return 'Focus Time';
      case 'shortBreak': return 'Short Break';
      case 'longBreak': return 'Long Break';
    }
  };

  const getTotalTime = () => {
    switch (currentPhase) {
      case 'focus': return settings.focusMinutes * 60;
      case 'shortBreak': return settings.shortBreakMinutes * 60;
      case 'longBreak': return settings.longBreakMinutes * 60;
    }
  };

  const progress = ((getTotalTime() - timeLeft) / getTotalTime()) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
            <CardTitle className="text-lg">{session.subject}</CardTitle>
            <div className="w-8" />
          </div>
          <div className="flex items-center justify-center gap-2">
            {getPhaseIcon()}
            <Badge variant="secondary" className={getPhaseColor()}>
              {getPhaseLabel()}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Timer Display */}
          <div className="text-center">
            <motion.div
              key={timeLeft}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              className={`text-6xl font-mono font-bold ${getPhaseColor()}`}
            >
              {formatTime(timeLeft)}
            </motion.div>
            <p className="text-sm text-muted-foreground mt-2">
              {session.start} - {session.end}
            </p>
          </div>

          {/* Progress Bar */}
          <div>
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Session {sessionCount + 1}</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={isRunning}
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Reset
            </Button>
            
            <Button
              size="lg"
              onClick={() => {
                setIsRunning(!isRunning);
                playSound(isRunning ? 'pause' : 'start', 0.6);
              }}
              className="min-w-[100px]"
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  {timeLeft === getTotalTime() ? 'Start' : 'Resume'}
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleSkip}
              disabled={isRunning}
            >
              <SkipForward className="h-4 w-4 mr-1" />
              Skip
            </Button>
          </div>

          {/* Session Info */}
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-sm font-medium">{session.subject}</p>
            <p className="text-xs text-muted-foreground">
              Priority: <span className="capitalize">{session.priority}</span>
            </p>
            {session.notes && (
              <p className="text-xs text-muted-foreground mt-1 italic">
                "{session.notes}"
              </p>
            )}
          </div>

          {/* Complete Session Button */}
          {currentPhase === 'focus' && (
            <Button
              variant="default"
              className="w-full"
              onClick={() => {
                playSound('achievement', 0.8);
                onComplete();
                onClose();
              }}
            >
              Mark Session as Complete
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}