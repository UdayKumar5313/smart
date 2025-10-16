'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StudyDay, Session, PRIORITY_COLORS } from '@/types/study';
import { CheckCircle2, Circle } from 'lucide-react';

interface DayCardProps {
  studyDay: StudyDay;
  isToday?: boolean;
  onClick: () => void;
}

export function DayCard({ studyDay, isToday = false, onClick }: DayCardProps) {
  const completedSessions = studyDay.sessions.filter(s => s.isComplete).length;
  const totalSessions = studyDay.sessions.length;
  const progressPercentage = (completedSessions / totalSessions) * 100;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getPriorityColor = (priority: string) => {
    return PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS] || '#6b7280';
  };

  const cardVariants = {
    hover: {
      scale: 1.03,
      transition: { duration: 0.2 }
    },
    tap: {
      scale: 0.98,
      transition: { duration: 0.1 }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      whileTap="tap"
      onClick={onClick}
      className={`cursor-pointer ${
        isToday ? 'ring-2 ring-blue-500 ring-offset-2' : ''
      }`}
    >
      <Card className={`h-full transition-all duration-200 hover:shadow-lg ${
        isToday ? 'bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20' : ''
      }`}>
        <CardContent className="p-4">
          {/* Date and Day */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="font-semibold text-sm">{formatDate(studyDay.date)}</div>
              <div className="text-xs text-muted-foreground">{studyDay.day}</div>
            </div>
            
            {/* Progress Indicator */}
            <div className="relative w-10 h-10">
              <svg className="transform -rotate-90 w-10 h-10">
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  className="text-muted"
                />
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 16}`}
                  strokeDashoffset={`${2 * Math.PI * 16 * (1 - progressPercentage / 100)}`}
                  className="text-blue-500 transition-all duration-500"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                {studyDay.isComplete ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : (
                  <span className="text-xs font-bold">{completedSessions}/{totalSessions}</span>
                )}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-3">
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {/* Subject Pills */}
          <div className="space-y-2">
            {studyDay.sessions.slice(0, 3).map((session: Session, index: number) => (
              <div key={session.id} className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: getPriorityColor(session.priority) }}
                />
                <Badge
                  variant="secondary"
                  className={`text-xs ${
                    session.isComplete ? 'opacity-60 line-through' : ''
                  }`}
                  style={{
                    backgroundColor: session.isComplete ? undefined : `${getPriorityColor(session.priority)}20`,
                    borderColor: session.isComplete ? undefined : getPriorityColor(session.priority)
                  }}
                >
                  {session.subject}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {session.start}-{session.end}
                </span>
              </div>
            ))}
            
            {studyDay.sessions.length > 3 && (
              <div className="text-xs text-muted-foreground">
                +{studyDay.sessions.length - 3} more sessions
              </div>
            )}
          </div>

          {/* Today's Badge */}
          {isToday && (
            <div className="mt-3">
              <Badge className="w-full justify-center bg-blue-500 hover:bg-blue-600">
                Today's Focus
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}