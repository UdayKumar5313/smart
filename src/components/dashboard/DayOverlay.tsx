'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, CheckCircle2, Circle, Play, RotateCcw, Calendar } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { StudyDay, Session, PRIORITY_COLORS } from '@/types/study';
import { useState, useEffect } from 'react';
import { PomodoroTimer } from './PomodoroTimer';
import { useModal } from '@/contexts/ModalContext';
import { useSoundManager } from '@/hooks/useSoundManager';

interface DayOverlayProps {
  studyDay: StudyDay | null;
  isOpen: boolean;
  onClose: () => void;
  onSessionUpdate: (sessionId: string, updates: Partial<Session>) => void;
}

export function DayOverlay({ studyDay, isOpen, onClose, onSessionUpdate }: DayOverlayProps) {
  const [dailyNotes, setDailyNotes] = useState(studyDay?.sessions[0]?.notes || '');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const { openModal, closeModal, isModalOpen } = useModal();
  const { playSound } = useSoundManager();

  // Modal IDs
  const DAY_OVERLAY_MODAL = 'day-overlay';
  const POMODORO_MODAL = 'pomodoro-timer';

  useEffect(() => {
    if (isOpen) {
      openModal(DAY_OVERLAY_MODAL);
    } else {
      closeModal(DAY_OVERLAY_MODAL);
    }
  }, [isOpen, openModal, closeModal]);

  if (!studyDay) return null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getPriorityColor = (priority: string) => {
    return PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS] || '#6b7280';
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'hard': return 'Urgent';
      case 'medium': return 'Important';
      case 'easy': return 'Flexible';
      default: return priority;
    }
  };

  const handleSessionComplete = async (sessionId: string) => {
    const session = studyDay.sessions.find(s => s.sessionId === sessionId);
    if (session) {
      playSound(session.isComplete ? 'click' : 'complete', 0.5);
      await onSessionUpdate(session.sessionId, { isComplete: !session.isComplete });
    }
  };

  const handleStartSession = (session: Session) => {
    playSound('start', 0.6);
    // Close the main overlay first, then open Pomodoro timer
    onClose();
    setSelectedSession(session);
    openModal(POMODORO_MODAL);
  };

  const handlePomodoroClose = () => {
    playSound('click', 0.4);
    closeModal(POMODORO_MODAL);
    setSelectedSession(null);
    // Don't reopen the main overlay - keep only one modal open at a time
  };

  const handlePomodoroComplete = async () => {
    if (selectedSession) {
      await onSessionUpdate(selectedSession.sessionId, { isComplete: true });
    }
  };

  const completedSessions = studyDay.sessions.filter(s => s.isComplete).length;
  const totalSessions = studyDay.sessions.length;

  return (
    <>
      <AnimatePresence>
        {isModalOpen(DAY_OVERLAY_MODAL) && (
          <Dialog open={isModalOpen(DAY_OVERLAY_MODAL)} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5" />
                    <div>
                      <div className="text-xl font-bold">{formatDate(studyDay.date)}</div>
                      <div className="text-sm text-muted-foreground">
                        {completedSessions} of {totalSessions} sessions completed
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => {
                    playSound('click', 0.4);
                    onClose();
                  }}>
                    <X className="h-4 w-4" />
                  </Button>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                {/* Progress Overview */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold mb-1">Daily Progress</h3>
                      <p className="text-sm text-muted-foreground">
                        Keep going! You're making great progress.
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {Math.round((completedSessions / totalSessions) * 100)}%
                      </div>
                      <div className="text-xs text-muted-foreground">Complete</div>
                    </div>
                  </div>
                </div>

                {/* Sessions List */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Study Sessions</h3>
                  
                  {studyDay.sessions.map((session, index) => (
                    <motion.div
                      key={session.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`border rounded-lg p-4 transition-all duration-200 ${
                        session.isComplete 
                          ? 'bg-green-50 border-green-200 dark:bg-green-950/20' 
                          : 'bg-white dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSessionComplete(session.sessionId)}
                              className="p-1 h-auto"
                            >
                              {session.isComplete ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                <Circle className="h-5 w-5 text-muted-foreground" />
                              )}
                            </Button>
                            
                            <div>
                              <h4 className="font-semibold">{session.subject}</h4>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {session.start} - {session.end}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 mb-3">
                            <Badge
                              variant="secondary"
                              style={{
                                backgroundColor: `${getPriorityColor(session.priority)}20`,
                                borderColor: getPriorityColor(session.priority)
                              }}
                            >
                              {getPriorityLabel(session.priority)}
                            </Badge>
                            
                            {session.isComplete && (
                              <Badge variant="outline" className="text-green-600 border-green-600">
                                Completed
                              </Badge>
                            )}
                          </div>

                          {session.notes && (
                            <p className="text-sm text-muted-foreground italic">
                              "{session.notes}"
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-2 ml-4">
                          <Button
                            variant={session.isComplete ? "outline" : "default"}
                            size="sm"
                            onClick={() => handleStartSession(session)}
                            disabled={session.isComplete}
                          >
                            <Play className="h-3 w-3 mr-1" />
                            {session.isComplete ? 'Review' : 'Start'}
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Daily Notes */}
                <div className="space-y-2">
                  <h3 className="font-semibold">Daily Notes</h3>
                  <Textarea
                    placeholder="Add your thoughts, reflections, or reminders for today..."
                    value={dailyNotes}
                    onChange={(e) => setDailyNotes(e.target.value)}
                    className="min-h-[100px]"
                  />
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>

      {/* Pomodoro Timer Modal */}
      <AnimatePresence>
        {isModalOpen(POMODORO_MODAL) && selectedSession && (
          <PomodoroTimer
            session={selectedSession}
            onComplete={handlePomodoroComplete}
            onClose={handlePomodoroClose}
          />
        )}
      </AnimatePresence>
    </>
  );
}