'use client';

import { useState } from 'react';
import { getTodayStudyDay } from '@/data/timetable';
import { DayCard } from './DayCard';
import { StudyDay } from '@/types/study';

interface DayGridProps {
  onDaySelect: (studyDay: StudyDay) => void;
  studyDays: StudyDay[];
}

export function DayGrid({ onDaySelect, studyDays }: DayGridProps) {
  const today = getTodayStudyDay();
  const todayDate = today?.date || new Date().toISOString().split('T')[0];

  // Sort days to put today first
  const sortedDays = [...studyDays].sort((a, b) => {
    if (a.date === todayDate) return -1;
    if (b.date === todayDate) return 1;
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">30-Day Study Plan</h2>
        <p className="text-muted-foreground">
          Oct 17 → Nov 15, 2025 • Click any day to view detailed sessions
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
        {sortedDays.map((studyDay) => (
          <DayCard
            key={studyDay.id}
            studyDay={studyDay}
            isToday={studyDay.date === todayDate}
            onClick={() => onDaySelect(studyDay)}
          />
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-500/10 to-blue-600/10 p-4 rounded-lg border border-blue-200">
          <div className="text-2xl font-bold text-blue-600">
            {studyDays.length}
          </div>
          <div className="text-sm text-muted-foreground">Total Days</div>
        </div>
        
        <div className="bg-gradient-to-r from-green-500/10 to-green-600/10 p-4 rounded-lg border border-green-200">
          <div className="text-2xl font-bold text-green-600">
            {studyDays.reduce((acc, day) => acc + day.sessions.filter(s => s.isComplete).length, 0)}
          </div>
          <div className="text-sm text-muted-foreground">Sessions Completed</div>
        </div>
        
        <div className="bg-gradient-to-r from-orange-500/10 to-orange-600/10 p-4 rounded-lg border border-orange-200">
          <div className="text-2xl font-bold text-orange-600">
            {studyDays.reduce((acc, day) => acc + day.sessions.length, 0)}
          </div>
          <div className="text-sm text-muted-foreground">Total Sessions</div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500/10 to-purple-600/10 p-4 rounded-lg border border-purple-200">
          <div className="text-2xl font-bold text-purple-600">
            {Math.round(
              (studyDays.reduce((acc, day) => 
                acc + day.sessions.filter(s => s.isComplete).length, 0
              ) / studyDays.reduce((acc, day) => acc + day.sessions.length, 0)) * 100
            )}%
          </div>
          <div className="text-sm text-muted-foreground">Progress</div>
        </div>
      </div>
    </div>
  );
}