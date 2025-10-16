import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { studyTimetable } from '@/data/timetable';

export async function POST() {
  try {
    // Get or create a default user (for demo purposes)
    let user = await db.user.findFirst();
    if (!user) {
      user = await db.user.create({
        data: {
          name: 'Uday Kumar',
          email: 'uday@example.com',
          settings: {},
        },
      });
    }

    // Sync study days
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
      } else {
        // Update existing sessions if needed
        for (const session of studyDay.sessions) {
          const existingSession = existingDay.sessions.find(s => s.sessionId === session.sessionId);
          
          if (!existingSession) {
            // Create new session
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
          }
        }
      }
    }

    return NextResponse.json({ 
      message: 'Timetable synced successfully',
      studyDaysCount: studyTimetable.length 
    });
  } catch (error) {
    console.error('Error syncing timetable:', error);
    return NextResponse.json(
      { error: 'Failed to sync timetable' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Get or create a default user
    let user = await db.user.findFirst();
    if (!user) {
      return NextResponse.json({ studyDays: [] });
    }

    // Get all study days from database
    const studyDays = await db.studyDay.findMany({
      where: {
        userId: user.id,
      },
      include: {
        sessions: true,
      },
      orderBy: {
        date: 'asc',
      },
    });

    return NextResponse.json({ studyDays });
  } catch (error) {
    console.error('Error fetching study days:', error);
    return NextResponse.json(
      { error: 'Failed to fetch study days' },
      { status: 500 }
    );
  }
}