import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // For demo purposes, return or create the demo user
    let user = await db.user.findFirst({
      where: {
        email: 'uday.kumar@example.com'
      },
      include: {
        analytics: true,
        studyDays: {
          include: {
            sessions: true
          },
          orderBy: {
            date: 'asc'
          }
        }
      }
    });

    if (!user) {
      // Create demo user if not exists
      user = await db.user.create({
        data: {
          name: 'Uday Kumar',
          email: 'uday.kumar@example.com',
          settings: {
            darkMode: true,
            notificationsEnabled: true,
            pomodoro: {
              focusMinutes: 25,
              shortBreakMinutes: 5,
              longBreakMinutes: 15,
              sessionsUntilLongBreak: 4
            },
            timezone: 'Asia/Kolkata'
          },
          analytics: {
            create: {
              currentStreak: 0,
              longestStreak: 0,
              totalStudyTime: 0
            }
          }
        },
        include: {
          analytics: true,
          studyDays: {
            include: {
              sessions: true
            },
            orderBy: {
              date: 'asc'
            }
          }
        }
      });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const data = await request.json();
    const { settings } = data;

    const user = await db.user.update({
      where: {
        email: 'uday.kumar@example.com'
      },
      data: {
        settings
      },
      include: {
        analytics: true
      }
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}