'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useSoundManager } from '@/hooks/useSoundManager';
import { 
  Clock, 
  Coffee, 
  Bell, 
  Moon, 
  Download, 
  Upload, 
  Trash2,
  Volume2,
  Target,
  Calendar,
  Globe,
  Save
} from 'lucide-react';
import { 
  useSettingsStore, 
  useDarkMode, 
  useNotifications, 
  useSound, 
  usePomodoroSettings 
} from '@/lib/store/settings';

export function Settings() {
  const { toast } = useToast();
  const { playSound, setVolume, getConfig } = useSoundManager();
  const { settings, updateSetting, resetSettings, exportSettings, importSettings } = useSettingsStore();
  const { darkMode, setDarkMode } = useDarkMode();
  const { notificationsEnabled, setNotificationsEnabled } = useNotifications();
  const { soundEnabled, setSoundEnabled } = useSound();
  const { pomodoro, updatePomodoro } = usePomodoroSettings();
  
  const [importError, setImportError] = useState<string>('');
  const [volume, setVolumeState] = useState(0.5);
  
  // Temporary states for each section
  const [generalSettings, setGeneralSettings] = useState({
    darkMode: settings.darkMode,
    notificationsEnabled: settings.notificationsEnabled,
    soundEnabled: settings.soundEnabled,
    volume: 0.5,
    timezone: settings.timezone,
    dateFormat: settings.dateFormat,
    weekStartsOn: settings.weekStartsOn
  });
  const [goalsSettings, setGoalsSettings] = useState({
    dailyGoalMinutes: settings.dailyGoalMinutes,
    weeklyGoalHours: settings.weeklyGoalHours
  });
  const [pomodoroSettings, setPomodoroSettings] = useState({
    focusMinutes: pomodoro.focusMinutes,
    shortBreakMinutes: pomodoro.shortBreakMinutes,
    longBreakMinutes: pomodoro.longBreakMinutes,
    sessionsUntilLongBreak: pomodoro.sessionsUntilLongBreak,
    autoStartPomodoro: settings.autoStartPomodoro,
    autoStartBreaks: settings.autoStartBreaks
  });

  // Sync volume with sound manager on mount
  useEffect(() => {
    const config = getConfig();
    setVolumeState(config.volume);
    setGeneralSettings(prev => ({ ...prev, volume: config.volume }));
  }, [getConfig]);
  
  // Sync all settings when they change from external sources
  useEffect(() => {
    setGeneralSettings(prev => ({
      ...prev,
      darkMode: darkMode,
      notificationsEnabled: notificationsEnabled,
      soundEnabled: soundEnabled,
      timezone: settings.timezone,
      dateFormat: settings.dateFormat,
      weekStartsOn: settings.weekStartsOn
    }));
  }, [darkMode, notificationsEnabled, soundEnabled, settings.timezone, settings.dateFormat, settings.weekStartsOn]);
  
  useEffect(() => {
    setGoalsSettings({
      dailyGoalMinutes: settings.dailyGoalMinutes,
      weeklyGoalHours: settings.weeklyGoalHours
    });
  }, [settings.dailyGoalMinutes, settings.weeklyGoalHours]);
  
  useEffect(() => {
    setPomodoroSettings({
      focusMinutes: pomodoro.focusMinutes,
      shortBreakMinutes: pomodoro.shortBreakMinutes,
      longBreakMinutes: pomodoro.longBreakMinutes,
      sessionsUntilLongBreak: pomodoro.sessionsUntilLongBreak,
      autoStartPomodoro: settings.autoStartPomodoro,
      autoStartBreaks: settings.autoStartBreaks
    });
  }, [pomodoro, settings.autoStartPomodoro, settings.autoStartBreaks]);

  const handleExportData = () => {
    try {
      playSound('notification', 0.5);
      const dataStr = exportSettings();
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = 'study-tracker-settings.json';
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      toast({
        title: "Settings exported successfully",
        description: "Your settings have been exported to a file.",
      });
    } catch (error) {
      playSound('error', 0.6);
      toast({
        title: "Export failed",
        description: "Failed to export settings. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      playSound('click', 0.4);
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const settingsJson = e.target?.result as string;
          const success = importSettings(settingsJson);
          
          if (success) {
            playSound('achievement', 0.6);
            toast({
              title: "Settings imported successfully",
              description: "Your settings have been imported and applied.",
            });
            setImportError('');
          } else {
            playSound('error', 0.6);
            setImportError('Invalid settings file format');
            toast({
              title: "Import failed",
              description: "The settings file is invalid or corrupted.",
              variant: "destructive",
            });
          }
        } catch (error) {
          playSound('error', 0.6);
          setImportError('Failed to parse settings file');
          toast({
            title: "Import failed",
            description: "Failed to parse the settings file.",
            variant: "destructive",
          });
        }
      };
      reader.readAsText(file);
    }
  };

  const handleResetSettings = () => {
    if (confirm('Are you sure you want to reset all settings to defaults? This action cannot be undone.')) {
      playSound('error', 0.7);
      resetSettings();
      toast({
        title: "Settings reset",
        description: "All settings have been reset to their default values.",
      });
    }
  };

  const updateTimezone = (timezone: string) => {
    playSound('click', 0.3);
    updateSetting('timezone', timezone);
    toast({
      title: "Timezone updated",
      description: `Timezone changed to ${timezone}`,
    });
  };

  const updateDateFormat = (dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD') => {
    playSound('click', 0.3);
    updateSetting('dateFormat', dateFormat);
    toast({
      title: "Date format updated",
      description: `Date format changed to ${dateFormat}`,
    });
  };

  const updateWeekStartsOn = (weekStartsOn: 'sunday' | 'monday') => {
    playSound('click', 0.3);
    updateSetting('weekStartsOn', weekStartsOn);
    toast({
      title: "Week start updated",
      description: `Week starts on ${weekStartsOn}`,
    });
  };
  
  const saveGeneralSettings = () => {
    try {
      // Apply all general settings
      setDarkMode(generalSettings.darkMode);
      setNotificationsEnabled(generalSettings.notificationsEnabled);
      setSoundEnabled(generalSettings.soundEnabled);
      setVolume(generalSettings.volume);
      updateSetting('timezone', generalSettings.timezone);
      updateSetting('dateFormat', generalSettings.dateFormat);
      updateSetting('weekStartsOn', generalSettings.weekStartsOn);
      
      playSound('achievement', 0.5);
      toast({
        title: "General Settings Saved",
        description: "Your general settings have been saved successfully.",
      });
    } catch (error) {
      playSound('error', 0.6);
      toast({
        title: "Save Failed",
        description: "Failed to save general settings. Please try again.",
        variant: "destructive",
      });
    }
  };
  
  const saveGoalsSettings = () => {
    try {
      updateSetting('dailyGoalMinutes', goalsSettings.dailyGoalMinutes);
      updateSetting('weeklyGoalHours', goalsSettings.weeklyGoalHours);
      
      playSound('achievement', 0.5);
      toast({
        title: "Goals Settings Saved",
        description: "Your goals and targets have been saved successfully.",
      });
    } catch (error) {
      playSound('error', 0.6);
      toast({
        title: "Save Failed",
        description: "Failed to save goals settings. Please try again.",
        variant: "destructive",
      });
    }
  };
  
  const savePomodoroSettings = () => {
    try {
      updatePomodoro('focusMinutes', pomodoroSettings.focusMinutes);
      updatePomodoro('shortBreakMinutes', pomodoroSettings.shortBreakMinutes);
      updatePomodoro('longBreakMinutes', pomodoroSettings.longBreakMinutes);
      updatePomodoro('sessionsUntilLongBreak', pomodoroSettings.sessionsUntilLongBreak);
      updateSetting('autoStartPomodoro', pomodoroSettings.autoStartPomodoro);
      updateSetting('autoStartBreaks', pomodoroSettings.autoStartBreaks);
      
      playSound('achievement', 0.5);
      toast({
        title: "Pomodoro Settings Saved",
        description: "Your Pomodoro settings have been saved successfully.",
      });
    } catch (error) {
      playSound('error', 0.6);
      toast({
        title: "Save Failed",
        description: "Failed to save Pomodoro settings. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* General Settings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>General Settings</CardTitle>
          <Button 
            onClick={saveGeneralSettings}
            size="sm"
            className="flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            Save
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4" />
              <Label htmlFor="dark-mode">Dark Mode</Label>
            </div>
            <Switch
              id="dark-mode"
              checked={generalSettings.darkMode}
              onCheckedChange={(checked) => {
                playSound('click', 0.3);
                setGeneralSettings(prev => ({ ...prev, darkMode: checked }));
              }}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <Label htmlFor="notifications">Notifications</Label>
            </div>
            <Switch
              id="notifications"
              checked={generalSettings.notificationsEnabled}
              onCheckedChange={(checked) => {
                playSound('click', 0.3);
                setGeneralSettings(prev => ({ ...prev, notificationsEnabled: checked }));
              }}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4" />
              <Label htmlFor="sound">Sound Effects</Label>
            </div>
            <Switch
              id="sound"
              checked={generalSettings.soundEnabled}
              onCheckedChange={(checked) => {
                playSound('click', 0.3);
                setGeneralSettings(prev => ({ ...prev, soundEnabled: checked }));
              }}
            />
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Sound Volume</Label>
              <Badge variant="outline">{Math.round(generalSettings.volume * 100)}%</Badge>
            </div>
            <Slider
              value={[generalSettings.volume]}
              onValueChange={([value]) => {
                setGeneralSettings(prev => ({ ...prev, volume: value }));
                setVolumeState(value);
                playSound('click', 0.3);
              }}
              max={1}
              min={0}
              step={0.1}
              className="w-full"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => playSound('notification', generalSettings.volume)}
              className="w-full"
            >
              Test Sound
            </Button>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Select 
              value={generalSettings.timezone} 
              onValueChange={(value) => {
                playSound('click', 0.3);
                setGeneralSettings(prev => ({ ...prev, timezone: value }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select timezone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                <SelectItem value="America/Los_Angeles">America/Los_Angeles (PST)</SelectItem>
                <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                <SelectItem value="Europe/Paris">Europe/Paris (CET)</SelectItem>
                <SelectItem value="Asia/Tokyo">Asia/Tokyo (JST)</SelectItem>
                <SelectItem value="Australia/Sydney">Australia/Sydney (AEDT)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="date-format">Date Format</Label>
            <Select 
              value={generalSettings.dateFormat} 
              onValueChange={(value: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD') => {
                playSound('click', 0.3);
                setGeneralSettings(prev => ({ ...prev, dateFormat: value }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select date format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="week-starts">Week Starts On</Label>
            <Select 
              value={generalSettings.weekStartsOn} 
              onValueChange={(value: 'sunday' | 'monday') => {
                playSound('click', 0.3);
                setGeneralSettings(prev => ({ ...prev, weekStartsOn: value }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select week start day" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sunday">Sunday</SelectItem>
                <SelectItem value="monday">Monday</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Goals Settings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Goals & Targets
          </CardTitle>
          <Button 
            onClick={saveGoalsSettings}
            size="sm"
            className="flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            Save
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Daily Study Goal</Label>
              <Badge variant="outline">{goalsSettings.dailyGoalMinutes} min</Badge>
            </div>
            <Slider
              value={[goalsSettings.dailyGoalMinutes]}
              onValueChange={([value]) => {
                playSound('click', 0.2);
                setGoalsSettings(prev => ({ ...prev, dailyGoalMinutes: value }));
              }}
              max={480}
              min={30}
              step={15}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Weekly Study Goal</Label>
              <Badge variant="outline">{goalsSettings.weeklyGoalHours} hours</Badge>
            </div>
            <Slider
              value={[goalsSettings.weeklyGoalHours]}
              onValueChange={([value]) => setGoalsSettings(prev => ({ ...prev, weeklyGoalHours: value }))}
              max={60}
              min={5}
              step={1}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Pomodoro Settings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pomodoro Settings
          </CardTitle>
          <Button 
            onClick={savePomodoroSettings}
            size="sm"
            className="flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            Save
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Focus Duration</Label>
              <Badge variant="outline">{pomodoroSettings.focusMinutes} min</Badge>
            </div>
            <Slider
              value={[pomodoroSettings.focusMinutes]}
              onValueChange={([value]) => setPomodoroSettings(prev => ({ ...prev, focusMinutes: value }))}
              max={60}
              min={15}
              step={5}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Coffee className="h-4 w-4" />
                <Label>Short Break</Label>
              </div>
              <Badge variant="outline">{pomodoroSettings.shortBreakMinutes} min</Badge>
            </div>
            <Slider
              value={[pomodoroSettings.shortBreakMinutes]}
              onValueChange={([value]) => setPomodoroSettings(prev => ({ ...prev, shortBreakMinutes: value }))}
              max={15}
              min={3}
              step={1}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Coffee className="h-4 w-4" />
                <Label>Long Break</Label>
              </div>
              <Badge variant="outline">{pomodoroSettings.longBreakMinutes} min</Badge>
            </div>
            <Slider
              value={[pomodoroSettings.longBreakMinutes]}
              onValueChange={([value]) => setPomodoroSettings(prev => ({ ...prev, longBreakMinutes: value }))}
              max={30}
              min={10}
              step={5}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Long Break After</Label>
              <Badge variant="outline">{pomodoroSettings.sessionsUntilLongBreak} sessions</Badge>
            </div>
            <Slider
              value={[pomodoroSettings.sessionsUntilLongBreak]}
              onValueChange={([value]) => setPomodoroSettings(prev => ({ ...prev, sessionsUntilLongBreak: value }))}
              max={6}
              min={2}
              step={1}
              className="w-full"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <Label htmlFor="auto-start-pomodoro">Auto-start Pomodoro</Label>
            </div>
            <Switch
              id="auto-start-pomodoro"
              checked={pomodoroSettings.autoStartPomodoro}
              onCheckedChange={(checked) => setPomodoroSettings(prev => ({ ...prev, autoStartPomodoro: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coffee className="h-4 w-4" />
              <Label htmlFor="auto-start-breaks">Auto-start Breaks</Label>
            </div>
            <Switch
              id="auto-start-breaks"
              checked={pomodoroSettings.autoStartBreaks}
              onCheckedChange={(checked) => setPomodoroSettings(prev => ({ ...prev, autoStartBreaks: checked }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              onClick={handleExportData}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export Settings
            </Button>
            
            <div className="relative">
              <input
                type="file"
                accept=".json"
                onChange={handleImportData}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Button variant="outline" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Import Settings
              </Button>
            </div>
          </div>

          {importError && (
            <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {importError}
            </div>
          )}

          <Separator />

          <Button 
            variant="destructive" 
            onClick={handleResetSettings}
            className="flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Reset to Defaults
          </Button>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>About Study Tracker</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Version 1.0.0 - Advanced Learning Progress Management System
          </p>
          <p className="text-sm text-muted-foreground">
            Created and developed by <strong>Uday Kumar</strong>
          </p>
          <p className="text-sm text-muted-foreground">
            Designed to help students track learning progress with scientific time management tools and intelligent insights.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Badge variant="secondary">Next.js 15</Badge>
            <Badge variant="secondary">TypeScript</Badge>
            <Badge variant="secondary">Tailwind CSS</Badge>
            <Badge variant="secondary">Zustand</Badge>
            <Badge variant="secondary">Prisma</Badge>
          </div>
          <div className="pt-2">
            <p className="text-xs text-muted-foreground">
              © 2024 Uday Kumar. All rights reserved.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}