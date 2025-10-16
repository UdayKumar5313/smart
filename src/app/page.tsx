'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/dashboard/Header';
import { DayGrid } from '@/components/dashboard/DayGrid';
import { DayOverlay } from '@/components/dashboard/DayOverlay';
import { Navigation } from '@/components/dashboard/Navigation';
import { AnalyticsDashboard } from '@/components/dashboard/AnalyticsDashboard';
import { TimetableAnalysis } from '@/components/dashboard/TimetableAnalysis';
import { Achievements } from '@/components/dashboard/Achievements';
import { Settings } from '@/components/dashboard/Settings';
import { DatabaseInitializer } from '@/components/DatabaseInitializer';
import { StudyDay, Session } from '@/types/study';
import { studyTimetable } from '@/data/timetable';
import { updateSession } from '@/lib/api/sessions';
import { loadStudyDaysFromDatabase } from '@/lib/api/studyDays';
import { useToast } from '@/hooks/use-toast';
import { useSoundManager } from '@/hooks/useSoundManager';

export default function Home() {
  const [selectedDay, setSelectedDay] = useState<StudyDay | null>(null);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [studyDays, setStudyDays] = useState<StudyDay[]>(studyTimetable);
  const [activeView, setActiveView] = useState<'dashboard' | 'analytics' | 'analysis' | 'achievements' | 'settings'>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const { playSound } = useSoundManager();

  // Load study days from database on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const dbStudyDays = await loadStudyDaysFromDatabase();
        if (dbStudyDays.length > 0) {
          setStudyDays(dbStudyDays);
          console.log('Loaded study days from database:', dbStudyDays.length);
        } else {
          console.log('No study days found in database, using static timetable');
        }
      } catch (error) {
        console.error('Failed to load study days from database:', error);
        toast({
          title: "Loading failed",
          description: "Using static timetable. Please initialize the database.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [toast]);

  // Handle database initialization
  const handleDatabaseInitialized = () => {
    console.log('Database initialized, reloading data...');
    const loadData = async () => {
      try {
        setIsLoading(true);
        const dbStudyDays = await loadStudyDaysFromDatabase();
        if (dbStudyDays.length > 0) {
          setStudyDays(dbStudyDays);
          console.log('Reloaded study days from database:', dbStudyDays.length);
        }
      } catch (error) {
        console.error('Failed to reload study days:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  };

  const handleDaySelect = (studyDay: StudyDay) => {
    playSound('click', 0.4);
    setSelectedDay(studyDay);
    setIsOverlayOpen(true);
  };

  const handleSessionUpdate = async (sessionId: string, updates: Partial<Session>) => {
    console.log('handleSessionUpdate called:', sessionId, updates);
    
    try {
      // Update the session in the database
      const updatedSession = await updateSession(sessionId, updates);
      console.log('Session updated in database:', updatedSession);
      
      // Update local state
      setStudyDays(prevDays => 
        prevDays.map(day => {
          if (day.id === selectedDay?.id) {
            const updatedSessions = day.sessions.map(session =>
              session.sessionId === sessionId ? { ...session, ...updates } : session
            );
            
            // Check if all sessions are complete
            const isComplete = updatedSessions.every(s => s.isComplete);
            
            return {
              ...day,
              sessions: updatedSessions,
              isComplete
            };
          }
          return day;
        })
      );

      // Update the selected day with the changes
      if (selectedDay) {
        const updatedDay = studyDays.find(d => d.id === selectedDay.id);
        if (updatedDay) {
          const updatedSelectedSessions = updatedDay.sessions.map(session =>
            session.sessionId === sessionId ? { ...session, ...updates } : session
          );
          
          setSelectedDay({
            ...updatedDay,
            sessions: updatedSelectedSessions,
            isComplete: updatedSelectedSessions.every(s => s.isComplete)
          });
        }
      }

      // Show success toast
      if (updates.isComplete) {
        playSound('achievement', 0.7);
        toast({
          title: "Session completed! 🎉",
          description: "Great job! Keep up the momentum.",
        });
      } else {
        playSound('notification', 0.5);
        toast({
          title: "Session updated",
          description: "Your progress has been saved.",
        });
      }
    } catch (error) {
      console.error('Failed to update session:', error);
      playSound('error', 0.6);
      toast({
        title: "Update failed",
        description: error.message || "Failed to save your progress. Please try again.",
        variant: "destructive",
      });
    }
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <div>
            <DayGrid onDaySelect={handleDaySelect} studyDays={studyDays} />
            <DatabaseInitializer onDataInitialized={handleDatabaseInitialized} />
          </div>
        );
      case 'analytics':
        return <AnalyticsDashboard studyDays={studyDays} />;
      case 'analysis':
        return <TimetableAnalysis studyDays={studyDays} />;
      case 'achievements':
        return <Achievements />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <div>
            <DayGrid onDaySelect={handleDaySelect} studyDays={studyDays} />
            <DatabaseInitializer onDataInitialized={handleDatabaseInitialized} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <Navigation activeView={activeView} onViewChange={setActiveView} />
        {renderActiveView()}
        <DayOverlay
          studyDay={selectedDay}
          isOpen={isOverlayOpen}
          onClose={() => setIsOverlayOpen(false)}
          onSessionUpdate={handleSessionUpdate}
        />
      </main>
    </div>
  );
}