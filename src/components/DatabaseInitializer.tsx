'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useSoundManager } from '@/hooks/useSoundManager';

interface DatabaseInitializerProps {
  onDataInitialized?: () => void;
}

export function DatabaseInitializer({ onDataInitialized }: DatabaseInitializerProps) {
  const [isInitializing, setIsInitializing] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [testResult, setTestResult] = useState<any>(null);
  const { toast } = useToast();
  const { playSound } = useSoundManager();

  const initializeDatabase = async () => {
    setIsInitializing(true);
    playSound('start', 0.5);
    try {
      const response = await fetch('/api/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      
      if (response.ok) {
        setResult(data);
        playSound('achievement', 0.7);
        toast({
          title: "Database initialized!",
          description: `Synced ${data.syncedDays} days and ${data.syncedSessions} sessions.`,
        });
        
        // Notify parent component to reload data
        if (onDataInitialized) {
          onDataInitialized();
        }
        
        // Refresh the page to reload data
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        throw new Error(data.error || 'Failed to initialize database');
      }
    } catch (error) {
      console.error('Initialization error:', error);
      playSound('error', 0.6);
      toast({
        title: "Initialization failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsInitializing(false);
    }
  };

  const testDatabase = async () => {
    setIsTesting(true);
    try {
      const response = await fetch('/api/test');
      const data = await response.json();
      
      if (response.ok) {
        setTestResult(data);
        toast({
          title: "Database test complete",
          description: `Found ${data.sessionCount} sessions in database.`,
        });
      } else {
        throw new Error(data.error || 'Database test failed');
      }
    } catch (error) {
      console.error('Test error:', error);
      toast({
        title: "Database test failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  const testSessionUpdate = async () => {
    if (!testResult?.sampleSession?.sessionId) {
      toast({
        title: "No sample session",
        description: "Please test database first to get a sample session.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch('/api/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: testResult.sampleSession.sessionId,
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Session update test successful!",
          description: `Session ${data.before.sessionId} updated from ${data.before.isComplete} to ${data.after.isComplete}`,
        });
        // Refresh test results
        testDatabase();
      } else {
        throw new Error(data.error || 'Session update test failed');
      }
    } catch (error) {
      console.error('Session update test error:', error);
      toast({
        title: "Session update test failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto mt-8">
      <CardHeader>
        <CardTitle>Database Management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Initialize and test the database with study timetable data.
        </p>
        
        <div className="flex gap-2">
          <Button 
            onClick={initializeDatabase} 
            disabled={isInitializing}
            className="flex-1"
          >
            {isInitializing ? 'Initializing...' : 'Init Database'}
          </Button>
          
          <Button 
            onClick={() => {
              playSound('click', 0.4);
              testDatabase();
            }} 
            disabled={isTesting}
            variant="outline"
            className="flex-1"
          >
            {isTesting ? 'Testing...' : 'Test DB'}
          </Button>
        </div>

        {testResult && (
          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
              📊 Database Status
            </p>
            <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              Users: {testResult.userCount} | Days: {testResult.studyDayCount} | Sessions: {testResult.sessionCount}
            </div>
            {testResult.sampleSession && (
              <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                Sample: {testResult.sampleSession.sessionId} - {testResult.sampleSession.subject} ({testResult.sampleSession.isComplete ? 'Complete' : 'Incomplete'})
              </div>
            )}
            <Button 
              onClick={() => {
                playSound('click', 0.4);
                testSessionUpdate();
              }}
              size="sm"
              variant="outline"
              className="mt-2 w-full"
            >
              Test Session Update
            </Button>
          </div>
        )}

        {result && (
          <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
            <p className="text-sm font-medium text-green-800 dark:text-green-200">
              ✅ {result.message}
            </p>
            <div className="text-xs text-green-600 dark:text-green-400 mt-1">
              Days: {result.syncedDays}/{result.totalDays} | Sessions: {result.syncedSessions}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}