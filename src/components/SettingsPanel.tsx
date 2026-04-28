import React, { useState, useCallback } from 'react';
import {
  useAppStore,
  UserPreferences,
  LearningProgress,
} from '../stores/app.store';
import { useThemeStore, ThemePreferences } from '../stores/theme.store';
import { useAuthStore, UserState } from '../stores/auth.store';
import { useAudioStore } from '../stores/audio.store';
import { useDigitalHumanStore } from '../stores/digitalHuman.store';
import { persistenceManager } from '../utils/persistenceManager';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Download,
  Upload,
  RotateCcw,
  HardDrive,
  User,
  Settings,
  Volume2,
} from 'lucide-react';
import { ProficiencyLevel } from '../types';
import { useTranslation } from '@/lib/i18n/utils';

/**
 * 设置面板组件
 * 提供用户偏好设置、数据管理等功能
 */
const SettingsPanel: React.FC = () => {
  const {
    userPreferences,
    learningProgress,
    updateUserPreferences,
    updateLearningProgress,
    resetAllData: resetAppData,
  } = useAppStore();
  const { themePreferences, setTheme, setLanguage, updateThemePreferences } =
    useThemeStore();
  const { userState, logout, setUserState } = useAuthStore();
  const { destroyRecorder } = useAudioStore();
  const { resetDigitalHuman } = useDigitalHumanStore();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // 从 useAppState 迁移过来的辅助函数和 actions
  const setProficiencyLevel = useCallback(
    (level: ProficiencyLevel) => {
      updateUserPreferences({ proficiencyLevel: level });
    },
    [updateUserPreferences]
  );

  const toggleDigitalHuman = useCallback(() => {
    updateUserPreferences({
      showDigitalHuman: !userPreferences.showDigitalHuman,
    });
  }, [updateUserPreferences, userPreferences.showDigitalHuman]);

  const toggleSound = useCallback(() => {
    updateUserPreferences({
      soundEnabled: !userPreferences.soundEnabled,
    });
  }, [updateUserPreferences, userPreferences.soundEnabled]);

  const toggleAutoSave = useCallback(() => {
    updateUserPreferences({
      autoSaveProgress: !userPreferences.autoSaveProgress,
    });
  }, [updateUserPreferences, userPreferences.autoSaveProgress]);

  const getStudyTimeInHours = useCallback(() => {
    return Math.round((learningProgress.totalStudyTime / 60) * 10) / 10;
  }, [learningProgress.totalStudyTime]);

  const getDaysSinceLastStudy = useCallback(() => {
    if (!learningProgress.lastStudyDate) return null;
    const lastStudy = new Date(learningProgress.lastStudyDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - lastStudy.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }, [learningProgress.lastStudyDate]);

  const isStreakActive = useCallback(() => {
    const daysSince = getDaysSinceLastStudy();
    return daysSince !== null && daysSince <= 1;
  }, [getDaysSinceLastStudy]);

  const exportUserData = useCallback(() => {
    return {
      userState,
      themePreferences,
      userPreferences,
      learningProgress,
      exportDate: new Date().toISOString(),
      version: '1.0.0',
    };
  }, [userState, themePreferences, userPreferences, learningProgress]);

  const importUserData = useCallback(
    (data: unknown) => {
      try {
        if (data && typeof data === 'object' && data !== null) {
          const dataObj = data as Record<string, unknown>;

          if (dataObj.userState && typeof dataObj.userState === 'object') {
            setUserState(dataObj.userState as UserState);
          }

          if (
            dataObj.themePreferences &&
            typeof dataObj.themePreferences === 'object'
          ) {
            updateThemePreferences(
              dataObj.themePreferences as Partial<ThemePreferences>
            );
          }

          if (
            dataObj.userPreferences &&
            typeof dataObj.userPreferences === 'object'
          ) {
            updateUserPreferences(
              dataObj.userPreferences as Partial<UserPreferences>
            );
          }

          if (
            dataObj.learningProgress &&
            typeof dataObj.learningProgress === 'object'
          ) {
            updateLearningProgress(
              dataObj.learningProgress as Partial<LearningProgress>
            );
          }
        }
        return true;
      } catch (error) {
        console.error('Failed to import user data:', error);
        return false;
      }
    },
    [
      setUserState,
      updateThemePreferences,
      updateUserPreferences,
      updateLearningProgress,
    ]
  );

  const resetAllData = useCallback(async () => {
    resetAppData();
    resetDigitalHuman();
    logout();
    destroyRecorder();
    console.log('All app data has been reset');
  }, [resetAppData, resetDigitalHuman, logout, destroyRecorder]);

  // 处理语言变更
  const handleLanguageChange = (value: 'zh' | 'en') => {
    setLanguage(value);
  };

  // 处理数据导出
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = exportUserData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `xiyu-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: t('settings.panel.exportSuccess'),
        description: t('settings.panel.exportSuccessDescription'),
      });
    } catch (error) {
      toast({
        title: t('settings.panel.exportError'),
        description: t('settings.panel.exportErrorDescription'),
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  // 处理数据导入
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async e => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      setIsImporting(true);
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        const success = importUserData(data);

        if (success) {
          toast({
            title: t('settings.panel.importSuccess'),
            description: t('settings.panel.importSuccessDescription'),
          });
          // 刷新页面以应用新数据
          window.location.reload();
        } else {
          throw new Error('Import failed');
        }
      } catch (error) {
        toast({
          title: t('settings.panel.importError'),
          description: t('settings.panel.importErrorDescription'),
          variant: 'destructive',
        });
      } finally {
        setIsImporting(false);
      }
    };
    input.click();
  };
  // 处理数据重置
  const handleReset = async () => {
    if (!confirm(t('settings.panel.confirmReset'))) {
      return;
    }

    setIsResetting(true);
    try {
      await resetAllData();
      toast({
        title: t('settings.panel.resetSuccess'),
        description: t('settings.panel.resetSuccessDescription'),
      });
      // 刷新页面
      window.location.reload();
    } catch (error) {
      toast({
        title: t('settings.panel.resetError'),
        description: t('settings.panel.resetErrorDescription'),
        variant: 'destructive',
      });
    } finally {
      setIsResetting(false);
    }
  };

  // 获取存储统计信息
  const storageStats = persistenceManager.getStorageStats();
  const storageUsedMB = (storageStats.used / (1024 * 1024)).toFixed(2);
  const storageTotalMB = (storageStats.total / (1024 * 1024)).toFixed(2);

  return (
    <div className='space-y-6'>
      {/* 用户信息 */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <User className='h-5 w-5' />
            {t('settings.panel.userInfo')}
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <Label className='text-sm font-medium'>
                {t('settings.panel.loginStatus')}
              </Label>
              <p className='text-sm text-muted-foreground'>
                {userState.isLoggedIn ? (
                  <Badge variant='default'>
                    {t('settings.panel.loggedIn')}
                  </Badge>
                ) : (
                  <Badge variant='secondary'>
                    {t('settings.panel.notLoggedIn')}
                  </Badge>
                )}
              </p>
            </div>
            {userState.username && (
              <div>
                <Label className='text-sm font-medium'>
                  {t('settings.panel.username')}
                </Label>
                <p className='text-sm text-muted-foreground'>
                  {userState.username}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 学习统计 */}
      <Card>
        <CardHeader>
          <CardTitle>{t('settings.panel.learningStats')}</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
            <div className='text-center'>
              <p className='text-2xl font-bold text-primary'>
                {learningProgress.completedLessons.length}
              </p>
              <p className='text-sm text-muted-foreground'>
                {t('settings.panel.completedLessons')}
              </p>
            </div>
            <div className='text-center'>
              <p className='text-2xl font-bold text-primary'>
                {getStudyTimeInHours()}
              </p>
              <p className='text-sm text-muted-foreground'>
                {t('settings.panel.studyTimeHours')}
              </p>
            </div>
            <div className='text-center'>
              <p className='text-2xl font-bold text-primary'>
                {learningProgress.currentStreak}
              </p>
              <p className='text-sm text-muted-foreground'>
                {t('settings.panel.streakDays')}
              </p>
            </div>
            <div className='text-center'>
              <p className='text-2xl font-bold text-primary'>
                {learningProgress.vocabularyMastered}
              </p>
              <p className='text-sm text-muted-foreground'>
                {t('settings.panel.vocabularyMastered')}
              </p>
            </div>
          </div>

          {learningProgress.lastStudyDate && (
            <div className='pt-2 border-t'>
              <p className='text-sm text-muted-foreground'>
                {t('settings.panel.lastStudy').replace(
                  '{days}',
                  getDaysSinceLastStudy()?.toString() || '0'
                )}
                {isStreakActive() && (
                  <Badge variant='default' className='ml-2'>
                    {t('settings.panel.activeStreak')}
                  </Badge>
                )}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 应用设置 */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Settings className='h-5 w-5' />
            {t('settings.panel.appSettings')}
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-6'>
          {/* 主题设置 */}
          <div className='space-y-2'>
            <Label>{t('settings.panel.theme')}</Label>
            <Select value={themePreferences.theme} onValueChange={setTheme}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='light'>
                  {t('settings.panel.light')}
                </SelectItem>
                <SelectItem value='dark'>{t('settings.panel.dark')}</SelectItem>
                <SelectItem value='system'>
                  {t('settings.panel.system')}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 语言设置 */}
          <div className='space-y-2'>
            <Label>{t('settings.panel.interfaceLanguage')}</Label>
            <Select
              value={themePreferences.language}
              onValueChange={handleLanguageChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='zh'>
                  {t('settings.panel.chinese')}
                </SelectItem>
                <SelectItem value='en'>
                  {t('settings.panel.english')}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 水平设置 */}
          <div className='space-y-2'>
            <Label>{t('settings.panel.chineseProficiency')}</Label>
            <Select
              value={userPreferences.proficiencyLevel}
              onValueChange={(value: ProficiencyLevel) =>
                setProficiencyLevel(value)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='beginner'>
                  {t('settings.panel.beginnerLevel')}
                </SelectItem>
                <SelectItem value='hsk1-2'>
                  {t('settings.panel.hsk1-2')}
                </SelectItem>
                <SelectItem value='hsk3-4'>
                  {t('settings.panel.hsk3-4')}
                </SelectItem>
                <SelectItem value='hsk5-6'>
                  {t('settings.panel.hsk5-6')}
                </SelectItem>
                <SelectItem value='advanced'>
                  {t('settings.panel.advancedLevel')}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* 功能开关 */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <div className='space-y-0.5'>
                <Label>{t('settings.panel.showDigitalHuman')}</Label>
                <p className='text-sm text-muted-foreground'>
                  {t('settings.panel.showDigitalHumanDescription')}
                </p>
              </div>
              <Switch
                checked={userPreferences.showDigitalHuman}
                onCheckedChange={toggleDigitalHuman}
              />
            </div>

            <div className='flex items-center justify-between'>
              <div className='space-y-0.5'>
                <Label className='flex items-center gap-2'>
                  <Volume2 className='h-4 w-4' />
                  {t('settings.panel.soundEffects')}
                </Label>
                <p className='text-sm text-muted-foreground'>
                  {t('settings.panel.soundEffectsDescription')}
                </p>
              </div>
              <Switch
                checked={userPreferences.soundEnabled}
                onCheckedChange={toggleSound}
              />
            </div>

            <div className='flex items-center justify-between'>
              <div className='space-y-0.5'>
                <Label>{t('settings.panel.autoSaveProgress')}</Label>
                <p className='text-sm text-muted-foreground'>
                  {t('settings.panel.autoSaveProgressDescription')}
                </p>
              </div>
              <Switch
                checked={userPreferences.autoSaveProgress}
                onCheckedChange={toggleAutoSave}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 数据管理 */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <HardDrive className='h-5 w-5' />
            {t('settings.panel.dataManagement')}
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          {/* 存储信息 */}
          <div className='p-3 bg-muted rounded-lg'>
            <p className='text-sm font-medium'>
              {t('settings.panel.storageUsage')}
            </p>
            <p className='text-sm text-muted-foreground'>
              {t('settings.panel.storageUsed')
                .replace('{used}', storageUsedMB)
                .replace('{total}', storageTotalMB)}
            </p>
            <div className='w-full bg-background rounded-full h-2 mt-2'>
              <div
                className='bg-primary h-2 rounded-full transition-all duration-300'
                style={{
                  width: `${(storageStats.used / storageStats.total) * 100}%`,
                }}
              ></div>
            </div>
          </div>

          {/* 数据操作按钮 */}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
            <Button
              variant='outline'
              onClick={handleExport}
              disabled={isExporting}
              className='flex items-center gap-2'
            >
              <Download className='h-4 w-4' />
              {isExporting
                ? t('settings.panel.exporting')
                : t('settings.panel.exportData')}
            </Button>

            <Button
              variant='outline'
              onClick={handleImport}
              disabled={isImporting}
              className='flex items-center gap-2'
            >
              <Upload className='h-4 w-4' />
              {isImporting
                ? t('settings.panel.importing')
                : t('settings.panel.importData')}
            </Button>

            <Button
              variant='destructive'
              onClick={handleReset}
              disabled={isResetting}
              className='flex items-center gap-2'
            >
              <RotateCcw className='h-4 w-4' />
              {isResetting
                ? t('settings.panel.resetting')
                : t('settings.panel.resetData')}
            </Button>
          </div>

          <p className='text-xs text-muted-foreground'>
            {t('settings.panel.dataDescription')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPanel;
