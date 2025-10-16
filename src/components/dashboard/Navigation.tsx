'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, BarChart3, Settings, Award, BarChart } from 'lucide-react';
import { useSoundManager } from '@/hooks/useSoundManager';

interface NavigationProps {
  activeView: 'dashboard' | 'analytics' | 'analysis' | 'achievements' | 'settings';
  onViewChange: (view: 'dashboard' | 'analytics' | 'analysis' | 'achievements' | 'settings') => void;
}

export function Navigation({ activeView, onViewChange }: NavigationProps) {
  const { playSound } = useSoundManager();
  
  const navigationItems = [
    {
      id: 'dashboard' as const,
      label: 'Study Plan',
      icon: Calendar,
      description: 'View your 30-day schedule'
    },
    {
      id: 'analytics' as const,
      label: 'Analytics',
      icon: BarChart3,
      description: 'Track your progress'
    },
    {
      id: 'analysis' as const,
      label: 'Timetable Analysis',
      icon: BarChart,
      description: 'Detailed schedule breakdown'
    },
    {
      id: 'achievements' as const,
      label: 'Achievements',
      icon: Award,
      description: 'View your badges'
    },
    {
      id: 'settings' as const,
      label: 'Settings',
      icon: Settings,
      description: 'Configure preferences'
    }
  ];

  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <nav className="flex flex-wrap gap-2">
          {navigationItems.map((item) => (
            <Button
              key={item.id}
              variant={activeView === item.id ? 'default' : 'ghost'}
              onClick={() => {
                playSound('click', 0.3);
                onViewChange(item.id);
              }}
              className="flex items-center gap-2 h-auto p-3"
            >
              <item.icon className="h-4 w-4" />
              <div className="text-left">
                <div className="font-medium">{item.label}</div>
                <div className="text-xs text-muted-foreground hidden sm:block">
                  {item.description}
                </div>
              </div>
            </Button>
          ))}
        </nav>
      </CardContent>
    </Card>
  );
}