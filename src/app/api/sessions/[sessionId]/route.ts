import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  console.log('=== API SESSION UPDATE DEBUG ===');
  console.log('PATCH /api/sessions/[sessionId] called');
  console.log('sessionId param:', params.sessionId);
  console.log('request method:', request.method);
  console.log('request url:', request.url);
  console.log('request headers:', Object.fromEntries(request.headers.entries()));
  
  try {
    const body = await request.json();
    console.log('request body:', body);
    const { isComplete, notes } = body;
    
    // Find the session by sessionId (not database id)
    const session = await db.session.findFirst({
      where: {
        sessionId: params.sessionId,
      },
      include: {
        studyDay: true,
      },
    });

    if (!session) {
      console.log('Session not found:', params.sessionId);
      return NextResponse.json(
        { error: 'Session not found', sessionId: params.sessionId },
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

    console.log('=== API SESSION UPDATE SUCCESS ===');
    return NextResponse.json(updatedSession);
  } catch (error) {
    console.error('=== API SESSION UPDATE ERROR ===');
    console.error('Error updating session:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    return NextResponse.json(
      { error: 'Failed to update session', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const session = await db.session.findFirst({
      where: {
        sessionId: params.sessionId,
      },
      include: {
        studyDay: true,
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error('Error fetching session:', error);
    return NextResponse.json(
      { error: 'Failed to fetch session' },
      { status: 500 }
    );
  }
}