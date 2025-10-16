import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Get the user (for now, we'll use the first user or create one)
    let user = await db.user.findFirst();
    
    if (!user) {
      return NextResponse.json([]);
    }

    // Get all study days for the user
    const studyDays = await db.studyDay.findMany({
      where: {
        userId: user.id
      },
      include: {
        sessions: true
      },
      orderBy: {
        date: 'asc'
      }
    });

    // Transform the database data to match the StudyDay interface
    const transformedStudyDays = studyDays.map(day => ({
      id: day.id,
      date: day.date,
      day: day.day,
      isComplete: day.isComplete,
      sessions: day.sessions.map(session => ({
        id: session.id,
        sessionId: session.sessionId,
        start: session.start,
        end: session.end,
        subject: session.subject,
        priority: session.priority as 'hard' | 'medium' | 'easy',
        isComplete: session.isComplete,
        notes: session.notes || undefined
      }))
    }));

    return NextResponse.json(transformedStudyDays);
  } catch (error) {
    console.error('Error loading study days:', error);
    return NextResponse.json(
      { error: 'Failed to load study days' },
      { status: 500 }
    );
  }
}