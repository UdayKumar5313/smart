'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Award, Trophy, Star, Target, Zap, BookOpen } from 'lucide-react';
import { useSoundManager } from '@/hooks/useSoundManager';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
  isUnlocked: boolean;
}

const mockAchievements: Achievement[] = [
  {
    id: 'first-session',
    name: 'First Steps',
    description: 'Complete your first study session',
    icon: 'Star',
    unlockedAt: '2025-01-15T10:30:00Z',
    isUnlocked: true
  },
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    description: 'Complete all sessions for a full week',
    icon: 'Trophy',
    unlockedAt: '2025-01-22T18:45:00Z',
    isUnlocked: true
  },
  {
    id: 'm1-master',
    name: 'M1 Master',
    description: 'Complete 10 hours of M1 study',
    icon: 'BookOpen',
    unlockedAt: '',
    isUnlocked: false
  },
  {
    id: 'm2-master',
    name: 'M2 Master',
    description: 'Complete 10 hours of M2 study',
    icon: 'BookOpen',
    unlockedAt: '',
    isUnlocked: false
  },
  {
    id: 'fiot-explorer',
    name: 'FIOT Explorer',
    description: 'Complete 8 hours of FIOT study',
    icon: 'BookOpen',
    unlockedAt: '',
    isUnlocked: false
  },
  {
    id: 'coa-champion',
    name: 'COA Champion',
    description: 'Complete 6 hours of COA study',
    icon: 'BookOpen',
    unlockedAt: '',
    isUnlocked: false
  },
  {
    id: 'ade-achiever',
    name: 'ADE Achiever',
    description: 'Complete 5 hours of ADE study',
    icon: 'BookOpen',
    unlockedAt: '',
    isUnlocked: false
  },
  {
    id: 'streak-legend',
    name: 'Streak Legend',
    description: 'Maintain a 7-day study streak',
    icon: 'Zap',
    unlockedAt: '',
    isUnlocked: false
  },
  {
    id: 'perfect-day',
    name: 'Perfect Day',
    description: 'Complete all sessions in a single day',
    icon: 'Target',
    unlockedAt: '2025-01-18T22:00:00Z',
    isUnlocked: true
  }
];

const iconMap = {
  Star,
  Trophy,
  BookOpen,
  Zap,
  Target,
  Award
};

export function Achievements() {
  const { playSound } = useSoundManager();
  const unlockedCount = mockAchievements.filter(a => a.isUnlocked).length;
  const totalCount = mockAchievements.length;

  return (
    <div className="space-y-6">
      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Your Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold">{unlockedCount}/{totalCount}</div>
              <p className="text-sm text-muted-foreground">Achievements Unlocked</p>
            </div>
            <div className="text-right">
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {Math.round((unlockedCount / totalCount) * 100)}%
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockAchievements.map((achievement) => {
          const IconComponent = iconMap[achievement.icon as keyof typeof iconMap] || Award;
          
          return (
            <Card 
              key={achievement.id}
              className={`transition-all duration-200 cursor-pointer hover:shadow-md ${
                achievement.isUnlocked 
                  ? 'bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border-yellow-200' 
                  : 'opacity-60'
              }`}
              onClick={() => playSound(achievement.isUnlocked ? 'achievement' : 'click', 0.4)}
            >
              <CardHeader className="text-center">
                <div className={`mx-auto p-3 rounded-full ${
                  achievement.isUnlocked 
                    ? 'bg-yellow-100 dark:bg-yellow-900/30' 
                    : 'bg-gray-100 dark:bg-gray-800'
                }`}>
                  <IconComponent className={`h-6 w-6 ${
                    achievement.isUnlocked 
                      ? 'text-yellow-600 dark:text-yellow-400' 
                      : 'text-gray-400'
                  }`} />
                </div>
                <CardTitle className="text-lg">{achievement.name}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-muted-foreground mb-3">
                  {achievement.description}
                </p>
                {achievement.isUnlocked && achievement.unlockedAt && (
                  <Badge variant="outline" className="text-xs">
                    Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </Badge>
                )}
                {!achievement.isUnlocked && (
                  <Badge variant="secondary" className="text-xs">
                    Locked
                  </Badge>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Progress Tips */}
      <Card>
        <CardHeader>
          <CardTitle>How to Unlock More</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              <span>Complete daily study sessions consistently</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>Maintain study streaks for multiple days</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full" />
              <span>Focus on difficult subjects to master them</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full" />
              <span>Use the Pomodoro timer effectively</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}