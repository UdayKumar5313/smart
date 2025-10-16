import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  console.log('=== SIMPLE SESSION UPDATE DEBUG ===');
  console.log('POST /api/session-update called');
  
  try {
    const body = await request.json();
    console.log('request body:', body);
    const { sessionId, isComplete, notes } = body;
    
    if (!sessionId) {
      return NextResponse.json(
        { error: 'sessionId is required' },
        { status: 400 }
      );
    }
    
    // Find the session by sessionId
    const session = await db.session.findFirst({
      where: {
        sessionId: sessionId,
      },
      include: {
        studyDay: true,
      },
    });

    if (!session) {
      console.log('Session not found:', sessionId);
      return NextResponse.json(
        { error: 'Session not found', sessionId },
        { status: 404 }
      );
    }

    console.log('Found session:', session);

    // Update the session
    const updatedSession = await db.session.update({
      where: {
        id: session.id,
      },
      data: {
        isComplete: isComplete !== undefined ? isComplete : undefined,
        notes: notes !== undefined ? notes : undefined,
        updatedAt: new Date(),
      },
      include: {
        studyDay: true,
      },
    });

    console.log('Updated session:', updatedSession);

    // Check if all sessions in the study day are complete
    if (updatedSession.studyDay) {
      const allSessions = await db.session.findMany({
        where: {
          studyDayId: updatedSession.studyDayId,
        },
      });

      const allComplete = allSessions.every(s => s.isComplete);
      
      // Update the study day completion status
      await db.studyDay.update({
        where: {
          id: updatedSession.studyDayId,
        },
        data: {
          isComplete: allComplete,
          updatedAt: new Date(),
        },
      });
    }

    console.log('=== SIMPLE SESSION UPDATE SUCCESS ===');
    return NextResponse.json(updatedSession);
  } catch (error) {
    console.error('=== SIMPLE SESSION UPDATE ERROR ===');
    console.error('Error updating session:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    
    return NextResponse.json(
      { error: 'Failed to update session', details: error.message },
      { status: 500 }
    );
  }
}