import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { studyTimetable } from '@/data/timetable';

export async function POST() {
  try {
    console.log('Starting database initialization...');
    
    // Get or create a default user
    let user = await db.user.findFirst();
    if (!user) {
      console.log('Creating default user...');
      user = await db.user.create({
        data: {
          name: 'Uday Kumar',
          email: 'uday@example.com',
          settings: {},
        },
      });
      console.log('Default user created:', user.id);
    }

    // Sync study days
    let syncedDays = 0;
    let syncedSessions = 0;

    for (const studyDay of studyTimetable) {
      // Check if study day already exists
      const existingDay = await db.studyDay.findUnique({
        where: {
          userId_date: {
            userId: user.id,
            date: studyDay.date,
          },
        },
        include: {
          sessions: true,
        },
      });

      if (!existingDay) {
        // Create new study day with sessions
        console.log(`Creating study day: ${studyDay.date}`);
        await db.studyDay.create({
          data: {
            id: studyDay.id,
            date: studyDay.date,
            day: studyDay.day,
            isComplete: studyDay.isComplete,
            userId: user.id,
            sessions: {
              create: studyDay.sessions.map(session => ({
                id: session.id,
                sessionId: session.sessionId,
                start: session.start,
                end: session.end,
                subject: session.subject,
                priority: session.priority,
                isComplete: session.isComplete,
                notes: session.notes,
              })),
            },
          },
        });
        syncedDays++;
        syncedSessions += studyDay.sessions.length;
      } else {
        // Update existing sessions if needed
        for (const session of studyDay.sessions) {
          const existingSession = existingDay.sessions.find(s => s.sessionId === session.sessionId);
          
          if (!existingSession) {
            console.log(`Creating session: ${session.sessionId}`);
            await db.session.create({
              data: {
                id: session.id,
                sessionId: session.sessionId,
                start: session.start,
                end: session.end,
                subject: session.subject,
                priority: session.priority,
                isComplete: session.isComplete,
                notes: session.notes,
                studyDayId: existingDay.id,
              },
            });
            syncedSessions++;
          }
        }
      }
    }

    console.log(`Database initialization complete. Synced ${syncedDays} days and ${syncedSessions} sessions.`);

    return NextResponse.json({ 
      message: 'Database initialized successfully',
      syncedDays,
      syncedSessions,
      totalDays: studyTimetable.length
    });
  } catch (error) {
    console.error('Error initializing database:', error);
    return NextResponse.json(
      { error: 'Failed to initialize database', details: error.message },
      { status: 500 }
    );
  }
}