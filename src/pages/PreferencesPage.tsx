import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout from '@/components/SiteLayout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import {
  ArrowLeft,
  Volume2,
  Bell,
  Eye,
  Globe,
  Palette,
  Save,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/utils';

const PreferencesPage: React.FC = () => {
  const { t } = useTranslation();
  const [preferences, setPreferences] = useState({
    language: 'zh-CN',
    theme: 'system',
    fontSize: [16],
    audioSpeed: [1.0],
    autoPlay: true,
    notifications: {
      dailyReminder: true,
      newContent: true,
      communityUpdates: false,
      achievements: true,
    },
    privacy: {
      profileVisible: true,
      showProgress: true,
      allowMessages: true,
    },
    learning: {
      difficultyLevel: 'intermediate',
      studyGoal: '30',
      preferredContent: 'mixed',
    },
  });

  const handleSave = () => {
    console.log('Saving preferences:', preferences);
  };

  const updatePreference = (
    path: string,
    value: string | number | boolean | number[]
  ) => {
    setPreferences(prev => {
      const keys = path.split('.');
      const newPrefs = { ...prev } as typeof prev;
      let current: Record<string, unknown> = newPrefs;
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...(current[keys[i]] as Record<string, unknown>) };
        current = current[keys[i]] as Record<string, unknown>;
      }
      current[keys[keys.length - 1]] = value;
      return newPrefs;
    });
  };

  return (
    <SiteLayout>
      <div className='max-w-4xl mx-auto space-y-6'>
        <Button variant='ghost' asChild className='mb-4'>
          <Link to='/'>
            <ArrowLeft className='mr-2 h-4 w-4' />{' '}
            {t('settings.preferences.backToHome')}
          </Link>
        </Button>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold text-slate-800 dark:text-slate-100'>
              {t('settings.preferences.title')}
            </h1>
            <p className='text-slate-600 dark:text-slate-400 mt-2'>
              {t('settings.preferences.subtitle')}
            </p>
          </div>
          <Button
            onClick={handleSave}
            className='bg-teal-600 hover:bg-teal-700'
          >
            <Save className='mr-2 h-4 w-4' />{' '}
            {t('settings.preferences.saveSettings')}
          </Button>
        </div>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          <Card className='shadow-lg'>
            <CardHeader>
              <CardTitle className='flex items-center'>
                <Globe className='mr-2 h-5 w-5' />{' '}
                {t('settings.preferences.general')}
              </CardTitle>
              <CardDescription>
                {t('settings.preferences.generalDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='space-y-2'>
                <Label htmlFor='language'>
                  {t('settings.preferences.interfaceLanguage')}
                </Label>
                <Select
                  value={preferences.language}
                  onValueChange={val => updatePreference('language', val)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='zh-CN'>
                      {t('settings.preferences.simplifiedChinese')}
                    </SelectItem>
                    <SelectItem value='zh-TW'>
                      {t('settings.preferences.traditionalChinese')}
                    </SelectItem>
                    <SelectItem value='en'>
                      {t('settings.preferences.english')}
                    </SelectItem>
                    <SelectItem value='ja'>
                      {t('settings.preferences.japanese')}
                    </SelectItem>
                    <SelectItem value='ko'>
                      {t('settings.preferences.korean')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='theme'>
                  {t('settings.preferences.themeAppearance')}
                </Label>
                <Select
                  value={preferences.theme}
                  onValueChange={val => updatePreference('theme', val)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='light'>
                      {t('settings.preferences.lightMode')}
                    </SelectItem>
                    <SelectItem value='dark'>
                      {t('settings.preferences.darkMode')}
                    </SelectItem>
                    <SelectItem value='system'>
                      {t('settings.preferences.followSystem')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-3'>
                <Label>
                  {t('settings.preferences.fontSize')}:{' '}
                  {preferences.fontSize[0]}px
                </Label>
                <Slider
                  value={preferences.fontSize}
                  onValueChange={val => updatePreference('fontSize', val)}
                  max={24}
                  min={12}
                  step={1}
                  className='w-full'
                />
              </div>
            </CardContent>
          </Card>
          <Card className='shadow-lg'>
            <CardHeader>
              <CardTitle className='flex items-center'>
                <Volume2 className='mr-2 h-5 w-5' />{' '}
                {t('settings.preferences.audio')}
              </CardTitle>
              <CardDescription>
                {t('settings.preferences.audioDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='space-y-3'>
                <Label>
                  {t('settings.preferences.playbackSpeed')}:{' '}
                  {preferences.audioSpeed[0]}x
                </Label>
                <Slider
                  value={preferences.audioSpeed}
                  onValueChange={val => updatePreference('audioSpeed', val)}
                  max={2.0}
                  min={0.5}
                  step={0.1}
                  className='w-full'
                />
              </div>
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <Label>{t('settings.preferences.autoPlay')}</Label>
                  <p className='text-sm text-muted-foreground'>
                    {t('settings.preferences.autoPlayDescription')}
                  </p>
                </div>
                <Switch
                  checked={preferences.autoPlay}
                  onCheckedChange={val => updatePreference('autoPlay', val)}
                />
              </div>
            </CardContent>
          </Card>
          <Card className='shadow-lg'>
            <CardHeader>
              <CardTitle className='flex items-center'>
                <Bell className='mr-2 h-5 w-5' />{' '}
                {t('settings.preferences.notifications')}
              </CardTitle>
              <CardDescription>
                {t('settings.preferences.notificationsDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <Label>{t('settings.preferences.dailyReminder')}</Label>
                  <p className='text-sm text-muted-foreground'>
                    {t('settings.preferences.dailyReminderDescription')}
                  </p>
                </div>
                <Switch
                  checked={preferences.notifications.dailyReminder}
                  onCheckedChange={val =>
                    updatePreference('notifications.dailyReminder', val)
                  }
                />
              </div>
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <Label>{t('settings.preferences.newContent')}</Label>
                  <p className='text-sm text-muted-foreground'>
                    {t('settings.preferences.newContentDescription')}
                  </p>
                </div>
                <Switch
                  checked={preferences.notifications.newContent}
                  onCheckedChange={val =>
                    updatePreference('notifications.newContent', val)
                  }
                />
              </div>
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <Label>{t('settings.preferences.communityUpdates')}</Label>
                  <p className='text-sm text-muted-foreground'>
                    {t('settings.preferences.communityUpdatesDescription')}
                  </p>
                </div>
                <Switch
                  checked={preferences.notifications.communityUpdates}
                  onCheckedChange={val =>
                    updatePreference('notifications.communityUpdates', val)
                  }
                />
              </div>
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <Label>{t('settings.preferences.achievements')}</Label>
                  <p className='text-sm text-muted-foreground'>
                    {t('settings.preferences.achievementsDescription')}
                  </p>
                </div>
                <Switch
                  checked={preferences.notifications.achievements}
                  onCheckedChange={val =>
                    updatePreference('notifications.achievements', val)
                  }
                />
              </div>
            </CardContent>
          </Card>
          <Card className='shadow-lg'>
            <CardHeader>
              <CardTitle className='flex items-center'>
                <Eye className='mr-2 h-5 w-5' />{' '}
                {t('settings.preferences.privacy')}
              </CardTitle>
              <CardDescription>
                {t('settings.preferences.privacyDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <Label>{t('settings.preferences.publicProfile')}</Label>
                  <p className='text-sm text-muted-foreground'>
                    {t('settings.preferences.publicProfileDescription')}
                  </p>
                </div>
                <Switch
                  checked={preferences.privacy.profileVisible}
                  onCheckedChange={val =>
                    updatePreference('privacy.profileVisible', val)
                  }
                />
              </div>
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <Label>{t('settings.preferences.showProgress')}</Label>
                  <p className='text-sm text-muted-foreground'>
                    {t('settings.preferences.showProgressDescription')}
                  </p>
                </div>
                <Switch
                  checked={preferences.privacy.showProgress}
                  onCheckedChange={val =>
                    updatePreference('privacy.showProgress', val)
                  }
                />
              </div>
              <div className='flex items-center justify-between'>
                <div className='space-y-0.5'>
                  <Label>{t('settings.preferences.allowMessages')}</Label>
                  <p className='text-sm text-muted-foreground'>
                    {t('settings.preferences.allowMessagesDescription')}
                  </p>
                </div>
                <Switch
                  checked={preferences.privacy.allowMessages}
                  onCheckedChange={val =>
                    updatePreference('privacy.allowMessages', val)
                  }
                />
              </div>
            </CardContent>
          </Card>
          <Card className='shadow-lg lg:col-span-2'>
            <CardHeader>
              <CardTitle className='flex items-center'>
                <Palette className='mr-2 h-5 w-5' />{' '}
                {t('settings.preferences.learning')}
              </CardTitle>
              <CardDescription>
                {t('settings.preferences.learningDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              <div className='space-y-2'>
                <Label htmlFor='difficulty'>
                  {t('settings.preferences.difficultyLevel')}
                </Label>
                <Select
                  value={preferences.learning.difficultyLevel}
                  onValueChange={val =>
                    updatePreference('learning.difficultyLevel', val)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='beginner'>
                      {t('settings.preferences.beginner')}
                    </SelectItem>
                    <SelectItem value='intermediate'>
                      {t('settings.preferences.intermediate')}
                    </SelectItem>
                    <SelectItem value='advanced'>
                      {t('settings.preferences.advanced')}
                    </SelectItem>
                    <SelectItem value='native'>
                      {t('settings.preferences.nativeLevel')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='studyGoal'>
                  {t('settings.preferences.dailyGoal')}
                </Label>
                <Select
                  value={preferences.learning.studyGoal}
                  onValueChange={val =>
                    updatePreference('learning.studyGoal', val)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='15'>
                      {t('settings.preferences.15minutes')}
                    </SelectItem>
                    <SelectItem value='30'>
                      {t('settings.preferences.30minutes')}
                    </SelectItem>
                    <SelectItem value='60'>
                      {t('settings.preferences.1hour')}
                    </SelectItem>
                    <SelectItem value='120'>
                      {t('settings.preferences.2hours')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='contentType'>
                  {t('settings.preferences.contentType')}
                </Label>
                <Select
                  value={preferences.learning.preferredContent}
                  onValueChange={val =>
                    updatePreference('learning.preferredContent', val)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='mixed'>
                      {t('settings.preferences.mixedContent')}
                    </SelectItem>
                    <SelectItem value='listening'>
                      {t('settings.preferences.listeningPriority')}
                    </SelectItem>
                    <SelectItem value='reading'>
                      {t('settings.preferences.readingPriority')}
                    </SelectItem>
                    <SelectItem value='culture'>
                      {t('settings.preferences.cultureContent')}
                    </SelectItem>
                    <SelectItem value='news'>
                      {t('settings.preferences.newsContent')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </SiteLayout>
  );
};

export default PreferencesPage;
