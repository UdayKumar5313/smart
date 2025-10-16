import { StudyDay, Session } from '@/types/study';

// Generate the 30-day timetable from Oct 17 to Nov 15, 2025
const generateTimetable = (): StudyDay[] => {
  const startDate = new Date('2025-10-17');
  const endDate = new Date('2025-11-15');
  const timetable: StudyDay[] = [];
  
  // Subject list with priorities
  const subjects = [
    { name: 'M1', priority: 'hard' as const },
    { name: 'BEE', priority: 'hard' as const },
    { name: 'M2', priority: 'hard' as const },
    { name: 'FIOT', priority: 'hard' as const },
    { name: 'FLAT', priority: 'hard' as const },
    { name: 'DAA', priority: 'hard' as const },
    { name: 'COA', priority: 'medium' as const },
    { name: 'ADE', priority: 'medium' as const },
    { name: 'DBMS', priority: 'medium' as const },
    { name: 'PYTHON', priority: 'easy' as const }
  ];

  // Study blocks - exactly 3 sessions per day
  const studyBlocks = [
    { start: '17:30', end: '19:00' },
    { start: '20:00', end: '21:30' },
    { start: '21:45', end: '22:45' }
  ];

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  // Create subject pools for balanced distribution
  const hardSubjects = subjects.filter(s => s.priority === 'hard').map(s => s.name);
  const mediumSubjects = subjects.filter(s => s.priority === 'medium').map(s => s.name);
  const easySubjects = subjects.filter(s => s.priority === 'easy').map(s => s.name);
  
  // Function to get 3 subjects for a day with preference for hard and medium
  const getDaySubjects = (dayIndex: number): string[] => {
    const cyclePosition = dayIndex % 10; // 10-day cycle for variety
    
    // Different patterns to ensure variety and coverage
    const patterns = [
      // Pattern 1: 2 hard + 1 medium
      () => [
        hardSubjects[cyclePosition % hardSubjects.length],
        hardSubjects[(cyclePosition + 1) % hardSubjects.length],
        mediumSubjects[cyclePosition % mediumSubjects.length]
      ],
      // Pattern 2: 2 hard + 1 easy
      () => [
        hardSubjects[(cyclePosition + 2) % hardSubjects.length],
        hardSubjects[(cyclePosition + 3) % hardSubjects.length],
        easySubjects[0]
      ],
      // Pattern 3: 1 hard + 2 medium
      () => [
        hardSubjects[(cyclePosition + 4) % hardSubjects.length],
        mediumSubjects[(cyclePosition + 1) % mediumSubjects.length],
        mediumSubjects[(cyclePosition + 2) % mediumSubjects.length]
      ],
      // Pattern 4: 2 medium + 1 hard
      () => [
        mediumSubjects[(cyclePosition + 3) % mediumSubjects.length],
        mediumSubjects[(cyclePosition + 4) % mediumSubjects.length],
        hardSubjects[(cyclePosition + 5) % hardSubjects.length]
      ],
      // Pattern 5: 1 hard + 1 medium + 1 easy
      () => [
        hardSubjects[(cyclePosition + 6) % hardSubjects.length],
        mediumSubjects[(cyclePosition + 5) % mediumSubjects.length],
        easySubjects[0]
      ]
    ];
    
    // Select pattern based on day to ensure variety
    const patternIndex = Math.floor(dayIndex / 6) % patterns.length;
    return patterns[patternIndex]();
  };
  
  // Generate 30-day schedule
  const schedule = [];
  const currentDate = new Date(startDate);
  
  for (let dayIndex = 0; dayIndex < 30; dayIndex++) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const dayName = dayNames[currentDate.getDay()];
    
    // Get subjects for this day
    const daySubjects = getDaySubjects(dayIndex);
    
    // Special days for exam preparation
    if (dayIndex >= 28) {
      // Last 2 days - comprehensive review and exam
      if (dayIndex === 28) {
        daySubjects.length = 0;
        daySubjects.push('COMPREHENSIVE REVIEW', 'COMPREHENSIVE REVIEW', 'FINAL PREPARATION');
      } else if (dayIndex === 29) {
        daySubjects.length = 0;
        daySubjects.push('EXAM DAY', 'EXAM DAY', 'EXAM DAY');
      }
    }
    
    schedule.push({
      date: dateStr,
      day: dayName,
      sessions: daySubjects,
      priorities: daySubjects.map(subject => {
        if (subject.includes('REVIEW') || subject.includes('EXAM')) return 'hard';
        const subjectInfo = subjects.find(s => s.name === subject);
        return subjectInfo?.priority || 'medium';
      })
    });
    
    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
  }

  for (const daySchedule of schedule) {
    const sessions: Session[] = [];
    
    // Create exactly 3 sessions per day
    for (let blockIndex = 0; blockIndex < 3; blockIndex++) {
      const subject = daySchedule.sessions[blockIndex];
      const priority = daySchedule.priorities[blockIndex];
      const block = studyBlocks[blockIndex];
      
      sessions.push({
        id: `${daySchedule.date}-session-${blockIndex + 1}`,
        sessionId: `s${blockIndex + 1}-${subject.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
        start: block.start,
        end: block.end,
        subject: subject,
        priority: priority,
        isComplete: false,
        notes: `Focus on ${subject} - ${priority === 'hard' ? 'Intensive practice' : priority === 'medium' ? 'Regular practice' : 'Light review'}`
      });
    }
    
    timetable.push({
      id: `day-${daySchedule.date}`,
      date: daySchedule.date,
      day: daySchedule.day,
      isComplete: false,
      sessions
    });
  }
  
  return timetable;
};

export const studyTimetable = generateTimetable();

// Helper function to get today's study day
export const getTodayStudyDay = (): StudyDay | null => {
  const today = new Date().toISOString().split('T')[0];
  return studyTimetable.find(day => day.date === today) || null;
};

// Helper function to calculate days remaining until Nov 15, 2025
export const getDaysRemaining = (): number => {
  const today = new Date();
  const examDate = new Date('2025-11-15');
  const diffTime = examDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Helper function to get subject coverage statistics
export const getSubjectCoverage = () => {
  const subjectCounts: Record<string, number> = {};
  const subjectPriorities: Record<string, string> = {};
  
  studyTimetable.forEach(day => {
    day.sessions.forEach(session => {
      if (session.subject !== 'COMPREHENSIVE REVIEW' && session.subject !== 'FINAL PREPARATION' && session.subject !== 'EXAM DAY') {
        subjectCounts[session.subject] = (subjectCounts[session.subject] || 0) + 1;
        subjectPriorities[session.subject] = session.priority;
      }
    });
  });
  
  return {
    subjectCounts,
    subjectPriorities,
    totalSessions: Object.values(subjectCounts).reduce((sum, count) => sum + count, 0)
  };
};

// Helper function to get daily subject distribution
export const getDailySubjectDistribution = () => {
  const distribution: Record<string, { hard: number; medium: number; easy: number }> = {};
  
  studyTimetable.forEach(day => {
    const dayKey = `${day.date} (${day.day})`;
    distribution[dayKey] = { hard: 0, medium: 0, easy: 0 };
    
    day.sessions.forEach(session => {
      if (session.subject !== 'COMPREHENSIVE REVIEW' && session.subject !== 'FINAL PREPARATION' && session.subject !== 'EXAM DAY') {
        distribution[dayKey][session.priority]++;
      }
    });
  });
  
  return distribution;
};