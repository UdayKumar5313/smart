'use client';

import { useState, useEffect } from 'react';
import { Clock, Calendar, Target } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { getDaysRemaining } from '@/data/timetable';

export function Header() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [timeRemaining, setTimeRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      
      const now = new Date();
      const examDate = new Date('2025-11-15');
      const diff = examDate.getTime() - now.getTime();
      
      if (diff > 0) {
        setTimeRemaining({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((diff % (1000 * 60)) / 1000)
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* App Title and User Info */}
          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-bold text-foreground">Study Tracker</h1>
            <p className="text-sm text-muted-foreground">
              Welcome back, Uday Kumar • B.Tech Cybersecurity
            </p>
          </div>

          {/* Live Clock and Countdown */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Live Digital Clock */}
            <Card className="bg-muted/50">
              <CardContent className="p-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div className="text-center">
                    <div className="font-mono text-lg font-bold" aria-live="polite">
                      {formatTime(currentTime)}
                    </div>
                    <div className="text-xs text-muted-foreground hidden sm:block">
                      {formatDate(currentTime)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Global Countdown */}
            <Card className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border-red-200">
              <CardContent className="p-3">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-red-500" />
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground">Final Exam Countdown</div>
                    <div className="font-bold text-red-600" aria-live="polite">
                      {timeRemaining.days}d {timeRemaining.hours}h {timeRemaining.minutes}m {timeRemaining.seconds}s
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Nov 15, 2025
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Today's Focus Banner */}
        <div className="mt-4 p-3 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">
              Today's Focus: {getDaysRemaining()} days remaining • {getDaysRemaining() > 0 ? 'Keep pushing forward!' : 'Exam day!'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}