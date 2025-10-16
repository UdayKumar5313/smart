'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TimetableSummary } from './TimetableSummary';
import { StudyDay } from '@/types/study';
import { 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Clock, 
  Calendar, 
  BookOpen, 
  Target,
  Award,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

interface TimetableAnalysisProps {
  studyDays: StudyDay[];
}

// Your actual subjects
const ACTUAL_SUBJECTS = [
  'M1', 'BEE', 'M2', 'ADE', 'COA', 'FLAT', 'DAA', 'DBMS', 'FIOT', 'PYTHON'
];

// Subject priority mapping
const SUBJECT_PRIORITIES: Record<string, string> = {
  'M1': 'hard',
  'BEE': 'hard', 
  'M2': 'hard',
  'FIOT': 'hard',
  'FLAT': 'hard',
  'DAA': 'hard',
  'COA': 'medium',
  'ADE': 'medium',
  'DBMS': 'medium',
  'PYTHON': 'easy'
};

export function TimetableAnalysis({ studyDays }: TimetableAnalysisProps) {
  const analysis = useMemo(() => {
    // Filter only your actual subjects
    const filteredStudyDays = studyDays.map(day => ({
      ...day,
      sessions: day.sessions.filter(session => 
        ACTUAL_SUBJECTS.includes(session.subject)
      )
    }));

    // Basic counts
    const totalDays = filteredStudyDays.length;
    const totalSessions = filteredStudyDays.reduce((acc, day) => acc + day.sessions.length, 0);
    const totalStudyMinutes = filteredStudyDays.reduce((acc, day) => 
      acc + day.sessions.reduce((dayAcc, session) => {
        const [startHour, startMin] = session.start.split(':').map(Number);
        const [endHour, endMin] = session.end.split(':').map(Number);
        return dayAcc + ((endHour * 60 + endMin) - (startHour * 60 + startMin));
      }, 0), 0
    );

    // Subject analysis - only for your subjects
    const subjectStats = ACTUAL_SUBJECTS.reduce((acc, subject) => {
      acc[subject] = {
        name: subject,
        count: 0,
        totalMinutes: 0,
        priority: SUBJECT_PRIORITIES[subject] || 'medium',
        days: new Set(),
        sessions: []
      };
      return acc;
    }, {} as Record<string, any>);

    // Populate with actual data
    filteredStudyDays.forEach(day => {
      day.sessions.forEach(session => {
        if (subjectStats[session.subject]) {
          subjectStats[session.subject].count++;
          subjectStats[session.subject].days.add(day.date);
          subjectStats[session.subject].priority = session.priority;
          subjectStats[session.subject].sessions.push({
            date: day.date,
            day: day.day,
            start: session.start,
            end: session.end,
            priority: session.priority
          });
          
          // Calculate session duration
          const [startHour, startMin] = session.start.split(':').map(Number);
          const [endHour, endMin] = session.end.split(':').map(Number);
          const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);
          subjectStats[session.subject].totalMinutes += duration;
        }
      });
    });

    // Convert to array and add computed properties
    const subjectsArray = Object.values(subjectStats).map((subject: any) => ({
      ...subject,
      uniqueDays: subject.days.size,
      avgMinutesPerSession: subject.count > 0 ? Math.round(subject.totalMinutes / subject.count) : 0,
      totalHours: Math.round(subject.totalMinutes / 60 * 10) / 10,
      frequency: subject.count > 0 ? Math.round((subject.count / totalSessions) * 100) : 0
    })).filter(subject => subject.count > 0);

    // Priority analysis
    const priorityStats = filteredStudyDays.reduce((acc, day) => {
      day.sessions.forEach(session => {
        if (!acc[session.priority]) {
          acc[session.priority] = { count: 0, subjects: new Set() };
        }
        acc[session.priority].count++;
        acc[session.priority].subjects.add(session.subject);
      });
      return acc;
    }, {} as Record<string, any>);

    return {
      totalDays,
      totalSessions,
      totalStudyMinutes,
      totalStudyHours: Math.round(totalStudyMinutes / 60 * 10) / 10,
      subjects: subjectsArray.sort((a, b) => b.count - a.count),
      priorities: Object.entries(priorityStats).map(([priority, stats]: [string, any]) => ({
        priority,
        count: stats.count,
        uniqueSubjects: stats.subjects.size,
        percentage: totalSessions > 0 ? Math.round((stats.count / totalSessions) * 100) : 0
      })),
      avgSessionsPerDay: totalDays > 0 ? Math.round(totalSessions / totalDays * 10) / 10 : 0,
      avgHoursPerDay: totalDays > 0 ? Math.round(totalStudyMinutes / totalDays / 60 * 10) / 10 : 0
    };
  }, [studyDays]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C'];

  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'hard': return '#ff6b6b';
      case 'medium': return '#ffd93d';
      case 'easy': return '#6bcf7f';
      default: return '#6b7280';
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Study Schedule Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{analysis.totalDays}</div>
              <div className="text-sm text-muted-foreground">Study Days</div>
              <div className="text-xs text-blue-600 mt-1">Oct 17 - Nov 15, 2025</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{analysis.subjects.length}</div>
              <div className="text-sm text-muted-foreground">Subjects</div>
              <div className="text-xs text-green-600 mt-1">Your 10 subjects</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{analysis.totalSessions}</div>
              <div className="text-sm text-muted-foreground">Total Sessions</div>
              <div className="text-xs text-purple-600 mt-1">{analysis.avgSessionsPerDay} per day</div>
            </div>
            
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{analysis.totalStudyHours}h</div>
              <div className="text-sm text-muted-foreground">Total Study Time</div>
              <div className="text-xs text-orange-600 mt-1">{analysis.avgHoursPerDay}h per day</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Study Time Allocation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Study Time Allocation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analysis.subjects}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="totalMinutes"
              >
                {analysis.subjects.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatMinutes(value)} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Priority Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Difficulty Level Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {analysis.priorities.map((priority: any) => (
              <div key={priority.priority} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <Badge 
                    variant="outline" 
                    style={{ 
                      backgroundColor: `${getPriorityColor(priority.priority)}20`,
                      borderColor: getPriorityColor(priority.priority),
                      color: getPriorityColor(priority.priority)
                    }}
                  >
                    {priority.priority.charAt(0).toUpperCase() + priority.priority.slice(1)}
                  </Badge>
                  <span className="text-sm font-bold">{priority.percentage}%</span>
                </div>
                <div className="text-2xl font-bold mb-1">{priority.count}</div>
                <div className="text-sm text-muted-foreground">
                  {priority.uniqueSubjects} subjects
                </div>
                <Progress value={priority.percentage} className="mt-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Subject Details Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Subject Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Subject</th>
                  <th className="text-center p-2">Sessions</th>
                  <th className="text-center p-2">Study Days</th>
                  <th className="text-center p-2">Total Time</th>
                  <th className="text-center p-2">Priority</th>
                  <th className="text-center p-2">Frequency</th>
                </tr>
              </thead>
              <tbody>
                {analysis.subjects.map((subject: any) => (
                  <tr key={subject.name} className="border-b hover:bg-muted/50">
                    <td className="p-2 font-medium">{subject.name}</td>
                    <td className="text-center p-2">{subject.count}</td>
                    <td className="text-center p-2">{subject.uniqueDays}</td>
                    <td className="text-center p-2">{formatMinutes(subject.totalMinutes)}</td>
                    <td className="text-center p-2">
                      <Badge 
                        variant="outline" 
                        style={{ 
                          backgroundColor: `${getPriorityColor(subject.priority)}20`,
                          borderColor: getPriorityColor(subject.priority),
                          color: getPriorityColor(subject.priority)
                        }}
                      >
                        {subject.priority}
                      </Badge>
                    </td>
                    <td className="text-center p-2">
                      <div className="flex items-center gap-2 justify-center">
                        <span>{subject.frequency}%</span>
                        <Progress value={subject.frequency} className="w-16 h-2" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            Study Coverage Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">Hard Subjects</h4>
              <p className="text-2xl font-bold text-green-600">
                {analysis.subjects.filter(s => s.priority === 'hard').length}/6
              </p>
              <p className="text-sm text-green-700 dark:text-green-300">
                {analysis.subjects.filter(s => s.priority === 'hard').length === 6 ? 'All covered!' : 'Need more focus'}
              </p>
            </div>
            
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Medium Subjects</h4>
              <p className="text-2xl font-bold text-blue-600">
                {analysis.subjects.filter(s => s.priority === 'medium').length}/3
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                {analysis.subjects.filter(s => s.priority === 'medium').length === 3 ? 'All covered!' : 'Need attention'}
              </p>
            </div>
            
            <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
              <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-2">Easy Subjects</h4>
              <p className="text-2xl font-bold text-purple-600">
                {analysis.subjects.filter(s => s.priority === 'easy').length}/1
              </p>
              <p className="text-sm text-purple-700 dark:text-purple-300">
                {analysis.subjects.filter(s => s.priority === 'easy').length >= 1 ? 'Covered!' : 'Missing'}
              </p>
            </div>
            
            <div className="p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
              <h4 className="font-semibold text-orange-800 dark:text-orange-200 mb-2">Total Coverage</h4>
              <p className="text-2xl font-bold text-orange-600">
                {analysis.subjects.length}/10
              </p>
              <p className="text-sm text-orange-700 dark:text-orange-300">
                {analysis.subjects.length === 10 ? 'Perfect coverage!' : `${10 - analysis.subjects.length} missing`}
              </p>
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">Study Intensity</h4>
              <p className="text-sm text-green-700 dark:text-green-300">
                {analysis.avgSessionsPerDay >= 4 ? 
                  'Excellent! 4+ sessions daily with weekend boost' : 
                  analysis.avgSessionsPerDay >= 3 ? 
                  'Good! 3+ sessions daily' : 
                  `Building momentum with ${analysis.avgSessionsPerDay} sessions daily`}
              </p>
            </div>
            
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Time Management</h4>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                {analysis.avgHoursPerDay >= 6 ? 
                  'Outstanding! 6+ hours daily with weekend marathons' : 
                  analysis.avgHoursPerDay >= 5 ? 
                  'Great! 5+ hours daily' : 
                  `${analysis.avgHoursPerDay} hours daily - building stamina`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Study Strategy Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            30-Day Mastery Strategy
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border-l-4 border-red-500 bg-red-50 dark:bg-red-950/20 rounded">
              <h4 className="font-semibold text-red-800 dark:text-red-200 mb-2">Week 1-2: Foundation</h4>
              <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                <li>• Focus on hard subjects basics</li>
                <li>• Weekend intensive sessions</li>
                <li>• Build strong fundamentals</li>
              </ul>
            </div>
            
            <div className="p-4 border-l-4 border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20 rounded">
              <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Week 3: Application</h4>
              <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                <li>• Practice problems & exercises</li>
                <li>• Mix hard & medium subjects</li>
                <li>• Apply concepts learned</li>
              </ul>
            </div>
            
            <div className="p-4 border-l-4 border-green-500 bg-green-50 dark:bg-green-950/20 rounded">
              <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">Week 4: Mastery</h4>
              <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                <li>• Comprehensive revision</li>
                <li>• Mock exams & practice</li>
                <li>• Final exam preparation</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}