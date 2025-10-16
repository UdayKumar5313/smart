'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StudyDay } from '@/types/study';
import { 
  BookOpen, 
  Clock, 
  Calendar, 
  Target,
  TrendingUp,
  Users,
  Timer,
  CheckCircle2,
  AlertCircle,
  Award,
  BarChart3
} from 'lucide-react';

interface TimetableSummaryProps {
  studyDays: StudyDay[];
}

export function TimetableSummary({ studyDays }: TimetableSummaryProps) {
  const summary = useMemo(() => {
    // Basic statistics
    const totalDays = studyDays.length;
    const totalSessions = studyDays.reduce((acc, day) => acc + day.sessions.length, 0);
    const totalStudyMinutes = studyDays.reduce((acc, day) => 
      acc + day.sessions.reduce((dayAcc, session) => {
        const [startHour, startMin] = session.start.split(':').map(Number);
        const [endHour, endMin] = session.end.split(':').map(Number);
        return dayAcc + ((endHour * 60 + endMin) - (startHour * 60 + startMin));
      }, 0), 0
    );

    // Subject analysis
    const subjectMap = new Map();
    studyDays.forEach(day => {
      day.sessions.forEach(session => {
        if (!subjectMap.has(session.subject)) {
          subjectMap.set(session.subject, {
            name: session.subject,
            count: 0,
            totalMinutes: 0,
            priority: session.priority,
            days: new Set(),
            timeSlots: new Set()
          });
        }
        const subject = subjectMap.get(session.subject);
        subject.count++;
        subject.days.add(day.date);
        subject.timeSlots.add(`${session.start}-${session.end}`);
        
        const [startHour, startMin] = session.start.split(':').map(Number);
        const [endHour, endMin] = session.end.split(':').map(Number);
        const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);
        subject.totalMinutes += duration;
      });
    });

    const subjects = Array.from(subjectMap.values()).map(subject => ({
      ...subject,
      uniqueDays: subject.days.size,
      uniqueTimeSlots: subject.timeSlots.size,
      totalHours: Math.round(subject.totalMinutes / 60 * 10) / 10,
      avgMinutesPerSession: Math.round(subject.totalMinutes / subject.count)
    }));

    // Priority breakdown
    const priorityBreakdown = {
      hard: { count: 0, subjects: new Set() },
      medium: { count: 0, subjects: new Set() },
      easy: { count: 0, subjects: new Set() }
    };

    studyDays.forEach(day => {
      day.sessions.forEach(session => {
        priorityBreakdown[session.priority].count++;
        priorityBreakdown[session.priority].subjects.add(session.subject);
      });
    });

    // Weekly breakdown
    const weeklyData = [];
    for (let i = 0; i < 4; i++) {
      const weekStart = i * 7;
      const weekEnd = Math.min((i + 1) * 7, totalDays);
      const weekDays = studyDays.slice(weekStart, weekEnd);
      
      const weekSessions = weekDays.reduce((acc, day) => acc + day.sessions.length, 0);
      const weekMinutes = weekDays.reduce((acc, day) => 
        acc + day.sessions.reduce((dayAcc, session) => {
          const [startHour, startMin] = session.start.split(':').map(Number);
          const [endHour, endMin] = session.end.split(':').map(Number);
          return dayAcc + ((endHour * 60 + endMin) - (startHour * 60 + startMin));
        }, 0), 0
      );

      weeklyData.push({
        week: i + 1,
        days: weekDays.length,
        sessions: weekSessions,
        hours: Math.round(weekMinutes / 60 * 10) / 10,
        avgSessionsPerDay: Math.round(weekSessions / weekDays.length * 10) / 10
      });
    }

    // Time slot analysis
    const timeSlotMap = new Map();
    studyDays.forEach(day => {
      day.sessions.forEach(session => {
        const slot = `${session.start}-${session.end}`;
        if (!timeSlotMap.has(slot)) {
          timeSlotMap.set(slot, { count: 0, subjects: new Set() });
        }
        timeSlotMap.get(slot).count++;
        timeSlotMap.get(slot).subjects.add(session.subject);
      });
    });

    const timeSlots = Array.from(timeSlotMap.entries()).map(([slot, data]) => ({
      slot,
      count: data.count,
      uniqueSubjects: data.subjects.size,
      percentage: Math.round((data.count / totalSessions) * 100)
    }));

    // Daily pattern analysis
    const dayPattern = {
      Monday: { count: 0, sessions: 0 },
      Tuesday: { count: 0, sessions: 0 },
      Wednesday: { count: 0, sessions: 0 },
      Thursday: { count: 0, sessions: 0 },
      Friday: { count: 0, sessions: 0 },
      Saturday: { count: 0, sessions: 0 },
      Sunday: { count: 0, sessions: 0 }
    };

    studyDays.forEach(day => {
      dayPattern[day.day as keyof typeof dayPattern].count++;
      dayPattern[day.day as keyof typeof dayPattern].sessions += day.sessions.length;
    });

    return {
      totalDays,
      totalSessions,
      totalStudyMinutes,
      totalStudyHours: Math.round(totalStudyMinutes / 60 * 10) / 10,
      subjects: subjects.sort((a, b) => b.count - a.count),
      priorityBreakdown: Object.entries(priorityBreakdown).map(([priority, data]) => ({
        priority,
        count: data.count,
        uniqueSubjects: data.subjects.size,
        percentage: Math.round((data.count / totalSessions) * 100)
      })),
      weeklyData,
      timeSlots,
      dayPattern: Object.entries(dayPattern).map(([day, data]) => ({
        day,
        occurrences: data.count,
        totalSessions: data.sessions,
        avgSessionsPerDay: data.count > 0 ? Math.round(data.sessions / data.count * 10) / 10 : 0
      })),
      avgSessionsPerDay: Math.round(totalSessions / totalDays * 10) / 10,
      avgHoursPerDay: Math.round(totalStudyMinutes / totalDays / 60 * 10) / 10,
      avgMinutesPerSession: Math.round(totalStudyMinutes / totalSessions)
    };
  }, [studyDays]);

  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'hard': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'easy': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Complete Timetable Analysis Report
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold text-blue-600">{summary.totalDays}</div>
              <div className="text-sm text-muted-foreground">Total Days</div>
              <div className="text-xs text-blue-600 mt-1">Oct 17 - Nov 15, 2025</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <BookOpen className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold text-green-600">{summary.subjects.length}</div>
              <div className="text-sm text-muted-foreground">Unique Subjects</div>
              <div className="text-xs text-green-600 mt-1">All backlog subjects</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
              <Target className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <div className="text-2xl font-bold text-purple-600">{summary.totalSessions}</div>
              <div className="text-sm text-muted-foreground">Total Sessions</div>
              <div className="text-xs text-purple-600 mt-1">{summary.avgSessionsPerDay} per day avg</div>
            </div>
            
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
              <Clock className="h-8 w-8 mx-auto mb-2 text-orange-600" />
              <div className="text-2xl font-bold text-orange-600">{summary.totalStudyHours}h</div>
              <div className="text-sm text-muted-foreground">Total Study Time</div>
              <div className="text-xs text-orange-600 mt-1">{summary.avgHoursPerDay}h per day avg</div>
            </div>
          </div>

          {/* Key Insights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="font-semibold">Perfect Balance</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {summary.avgSessionsPerDay} sessions daily across {summary.subjects.length} subjects
              </p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <span className="font-semibold">Strategic Progression</span>
              </div>
              <p className="text-sm text-muted-foreground">
                4-week structure with reviews and practice sessions
              </p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Award className="h-4 w-4 text-purple-600" />
                <span className="font-semibold">Priority Focused</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {summary.priorityBreakdown.find(p => p.priority === 'hard')?.percentage}% hard subjects
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subject Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Subject Analysis ({summary.subjects.length} Subjects)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.subjects.map((subject, index) => (
              <div key={subject.name} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">{subject.name}</h4>
                  <Badge className={getPriorityColor(subject.priority)}>
                    {subject.priority}
                  </Badge>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sessions:</span>
                    <span className="font-medium">{subject.count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Days:</span>
                    <span className="font-medium">{subject.uniqueDays}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Time:</span>
                    <span className="font-medium">{formatMinutes(subject.totalMinutes)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg/Session:</span>
                    <span className="font-medium">{formatMinutes(subject.avgMinutesPerSession)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Frequency:</span>
                    <span className="font-medium">
                      {Math.round((subject.count / summary.totalSessions) * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Priority Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Priority Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {summary.priorityBreakdown.map((priority) => (
              <div key={priority.priority} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <Badge className={getPriorityColor(priority.priority)}>
                    {priority.priority.charAt(0).toUpperCase() + priority.priority.slice(1)}
                  </Badge>
                  <span className="text-lg font-bold">{priority.percentage}%</span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Sessions:</span>
                    <span className="font-medium">{priority.count}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subjects:</span>
                    <span className="font-medium">{priority.uniqueSubjects}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Weekly Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Weekly Structure
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {summary.weeklyData.map((week) => (
              <div key={week.week} className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-3">Week {week.week}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Days:</span>
                    <span className="font-medium">{week.days}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sessions:</span>
                    <span className="font-medium">{week.sessions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Hours:</span>
                    <span className="font-medium">{week.hours}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg/Day:</span>
                    <span className="font-medium">{week.avgSessionsPerDay}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Time Slot Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Timer className="h-5 w-5" />
            Time Slot Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {summary.timeSlots.map((slot) => (
              <div key={slot.slot} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">{slot.slot}</h4>
                  <Badge variant="outline">{slot.percentage}%</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sessions:</span>
                    <span className="font-medium">{slot.count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subjects:</span>
                    <span className="font-medium">{slot.uniqueSubjects}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daily Pattern */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Day-wise Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 lg:grid-cols-4 gap-4">
            {summary.dayPattern.map((day) => (
              <div key={day.day} className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-3">{day.day}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Occurrences:</span>
                    <span className="font-medium">{day.occurrences}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Sessions:</span>
                    <span className="font-medium">{day.totalSessions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg/Day:</span>
                    <span className="font-medium">{day.avgSessionsPerDay}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Key Statistics Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {summary.avgSessionsPerDay}
              </div>
              <div className="text-sm text-muted-foreground">
                Avg Sessions per Day
              </div>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {summary.avgHoursPerDay}h
              </div>
              <div className="text-sm text-muted-foreground">
                Avg Hours per Day
              </div>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {summary.avgMinutesPerSession}m
              </div>
              <div className="text-sm text-muted-foreground">
                Avg Session Length
              </div>
            </div>
            
            <div className="text-center p-4">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {summary.subjects.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Total Subjects
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}