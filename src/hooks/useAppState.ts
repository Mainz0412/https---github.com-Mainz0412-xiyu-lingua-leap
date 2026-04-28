import { useCallback } from 'react';
import { useAuthStore } from '../stores/auth.store';
import { useThemeStore } from '../stores/theme.store';
import { useDigitalHumanStore } from '../stores/digitalHuman.store';
import { useAppStore } from '../stores/app.store';
import { useAudioStore } from '../stores/audio.store';
import { ProficiencyLevel, AppModule } from '../types';
import type { UserPreferences, LearningProgress } from '../stores/app.store';
import type { UserState } from '../stores/auth.store';
import type { ThemePreferences } from '../stores/theme.store';

/**
 * 增强的应用状态管理 hook
 * 聚合来自多个 Zustand stores 的状态，提供统一的 API
 * 保持与原始 useAppState 完全相同的接口，确保组件无需修改
 */
export const useAppState = () => {
  // 从各个 stores 获取状态
  const {
    userState,
    isLoading: authLoading,
    login,
    logout,
    setUserState,
    checkAuth,
  } = useAuthStore();

  const {
    themePreferences,
    isLoading: themeLoading,
    setTheme,
    setLanguage,
    updateThemePreferences,
    initializeTheme,
  } = useThemeStore();

  const {
    digitalHumanMessage,
    digitalHumanSpeaking,
    setDigitalHumanMessage,
    setDigitalHumanSpeaking,
    updateDigitalHumanState,
    resetDigitalHuman,
  } = useDigitalHumanStore();

  const {
    globalLoading,
    currentModule,
    userPreferences,
    learningProgress,
    isLoading: appLoading,
    setGlobalLoading,
    setCurrentModule,
    updateUserPreferences,
    updateLearningProgress,
    resetAllData: resetAppData,
    initializeApp,
  } = useAppStore();

  const {
    audioService,
    recorderInitializing,
    isRecorderReady,
    getRecorderInstance,
    destroyRecorder,
  } = useAudioStore();

  // 学习进度相关的便捷方法
  const addCompletedLesson = useCallback(
    (lessonId: string) => {
      updateLearningProgress({
        completedLessons: [...learningProgress.completedLessons, lessonId],
      });
    },
    [updateLearningProgress, learningProgress.completedLessons]
  );

  const addStudyTime = useCallback(
    (minutes: number) => {
      updateLearningProgress({
        totalStudyTime: learningProgress.totalStudyTime + minutes,
      });
    },
    [updateLearningProgress, learningProgress.totalStudyTime]
  );

  const updateStreak = useCallback(
    (streak: number) => {
      updateLearningProgress({ currentStreak: streak });
    },
    [updateLearningProgress]
  );

  const incrementVocabulary = useCallback(
    (count: number = 1) => {
      updateLearningProgress({
        vocabularyMastered: learningProgress.vocabularyMastered + count,
      });
    },
    [updateLearningProgress, learningProgress.vocabularyMastered]
  );

  const updatePronunciationScore = useCallback(
    (score: number) => {
      updateLearningProgress({ pronunciationScore: score });
    },
    [updateLearningProgress]
  );

  // 用户偏好相关的便捷方法
  const toggleDigitalHuman = useCallback(() => {
    updateUserPreferences({
      showDigitalHuman: !userPreferences.showDigitalHuman,
    });
  }, [updateUserPreferences, userPreferences.showDigitalHuman]);

  const setProficiencyLevel = useCallback(
    (level: ProficiencyLevel) => {
      updateUserPreferences({ proficiencyLevel: level });
    },
    [updateUserPreferences]
  );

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

  // 向后兼容的 setter 方法
  const setShowDigitalHuman = useCallback(
    (show: boolean | ((prev: boolean) => boolean)) => {
      const newShow =
        typeof show === 'function'
          ? show(userPreferences.showDigitalHuman)
          : show;
      updateUserPreferences({ showDigitalHuman: newShow });
    },
    [userPreferences.showDigitalHuman, updateUserPreferences]
  );

  // 计算属性
  const isLessonCompleted = useCallback(
    (lessonId: string) => {
      return learningProgress.completedLessons.includes(lessonId);
    },
    [learningProgress.completedLessons]
  );

  const getCompletionRate = useCallback(
    (totalLessons: number) => {
      if (totalLessons === 0) return 0;
      return (learningProgress.completedLessons.length / totalLessons) * 100;
    },
    [learningProgress.completedLessons.length]
  );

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

  // 数据导出和导入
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

  // 重置所有数据的方法
  const resetAllData = useCallback(async () => {
    resetAppData();
    resetDigitalHuman();
    logout();
    destroyRecorder();
    console.log('All app data has been reset');
  }, [resetAppData, resetDigitalHuman, logout, destroyRecorder]);

  // 聚合的加载状态
  const isLoading = authLoading || themeLoading || appLoading;

  return {
    // === 认证相关状态 ===
    userState,
    login,
    logout,
    setUserState,
    checkAuth,

    // === 主题相关状态 ===
    themePreferences,
    setTheme,
    setLanguage,
    updateThemePreferences,
    initializeTheme,

    // === 数字人相关状态 ===
    digitalHumanMessage,
    digitalHumanSpeaking,
    setDigitalHumanMessage,
    setDigitalHumanSpeaking,
    updateDigitalHumanState,
    resetDigitalHuman,

    // === 应用级状态 ===
    globalLoading,
    setGlobalLoading,
    currentModule,
    setCurrentModule,

    // === 用户偏好和学习进度 ===
    userPreferences,
    learningProgress,

    // === 向后兼容的属性 ===
    proficiencyLevel: userPreferences.proficiencyLevel,
    setProficiencyLevel,
    showDigitalHuman: userPreferences.showDigitalHuman,
    setShowDigitalHuman,

    // === 学习进度方法 ===
    addCompletedLesson,
    addStudyTime,
    updateStreak,
    incrementVocabulary,
    updatePronunciationScore,

    // === 用户偏好方法 ===
    toggleDigitalHuman,
    toggleSound,
    toggleAutoSave,

    // === 计算属性 ===
    isLessonCompleted,
    getCompletionRate,
    getStudyTimeInHours,
    getDaysSinceLastStudy,
    isStreakActive,

    // === 音频服务 ===
    audioService,
    recorderInitializing,
    isRecorderReady,
    getRecorderInstance,

    // === 数据管理 ===
    exportUserData,
    importUserData,
    resetAllData,

    // === 更新方法（直接暴露以备高级用法） ===
    updateUserPreferences,
    updateLearningProgress,

    // === 应用设置 ===
    isLoading,
    initializeApp,
  };
};

export default useAppState;
