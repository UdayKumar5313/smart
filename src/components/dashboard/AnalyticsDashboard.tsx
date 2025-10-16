'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StudyDay, Session } from '@/types/study';
import { 
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { 
  Clock, 
  Target, 
  Calendar,
  Flame
} from 'lucide-react';

interface AnalyticsDashboardProps {
  studyDays: StudyDay[];
}

export function AnalyticsDashboard({ studyDays }: AnalyticsDashboardProps) {
  const analytics = useMemo(() => {
    // Basic stats
    const totalSessions = studyDays.reduce((acc, day) => acc + day.sessions.length, 0);
    const completedSessions = studyDays.reduce((acc, day) => 
      acc + day.sessions.filter(s => s.isComplete).length, 0
    );
    const totalDays = studyDays.length;
    const completedDays = studyDays.filter(day => day.isComplete).length;
    
    // Subject-wise analysis
    const subjectData = studyDays.reduce((acc, day) => {
      day.sessions.forEach(session => {
        if (!acc[session.subject]) {
          acc[session.subject] = {
            name: session.subject,
            total: 0,
            completed: 0,
            totalMinutes: 0
          };
        }
        acc[session.subject].total++;
        if (session.isComplete) {
          acc[session.subject].completed++;
        }
        
        // Calculate session duration
        const [startHour, startMin] = session.start.split(':').map(Number);
        const [endHour, endMin] = session.end.split(':').map(Number);
        const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);
        acc[session.subject].totalMinutes += duration;
      });
      return acc;
    }, {} as Record<string, any>);

    // Streak calculation
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    
    const sortedDays = [...studyDays].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    for (const day of sortedDays) {
      if (day.isComplete) {
        tempStreak++;
        if (currentStreak === 0) {
          currentStreak = tempStreak;
        }
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 0;
        if (currentStreak > 0) break;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    // Priority distribution
    const priorityData = studyDays.reduce((acc, day) => {
      day.sessions.forEach(session => {
        if (!acc[session.priority]) {
          acc[session.priority] = 0;
        }
        acc[session.priority]++;
      });
      return acc;
    }, {} as Record<string, number>);

    return {
      totalSessions,
      completedSessions,
      totalDays,
      completedDays,
      completionRate: totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0,
      subjectData: Object.values(subjectData),
      currentStreak,
      longestStreak,
      totalStudyMinutes: Object.values(subjectData).reduce((acc: number, subject: any) => acc + subject.totalMinutes, 0),
      priorityData: Object.entries(priorityData).map(([priority, count]) => ({
        name: priority.charAt(0).toUpperCase() + priority.slice(1),
        value: count,
        color: priority === 'hard' ? '#ff6b6b' : priority === 'medium' ? '#ffd93d' : '#6bcf7f'
      }))
    };
  }, [studyDays]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.completionRate.toFixed(1)}%</div>
            <Progress value={analytics.completionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {analytics.completedSessions} of {analytics.totalSessions} sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.currentStreak} days</div>
            <p className="text-xs text-muted-foreground">
              Longest: {analytics.longestStreak} days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Study Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatMinutes(analytics.totalStudyMinutes)}</div>
            <p className="text-xs text-muted-foreground">
              Across all subjects
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Days Completed</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.completedDays}</div>
            <p className="text-xs text-muted-foreground">
              of {analytics.totalDays} days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Subject Details */}
      <Card>
        <CardHeader>
          <CardTitle>Subject Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.subjectData.map((subject: any) => (
              <div key={subject.name} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{subject.name}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {formatMinutes(subject.totalMinutes)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {subject.completed}/{subject.total} sessions
                    </div>
                    <Progress 
                      value={(subject.completed / subject.total) * 100} 
                      className="w-20 h-2"
                    />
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
          <CardTitle>Priority Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={analytics.priorityData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {analytics.priorityData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}