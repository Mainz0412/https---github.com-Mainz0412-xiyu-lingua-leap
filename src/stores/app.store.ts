import { create } from 'zustand';
import { AppModule, ProficiencyLevel } from '../types';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '../config/storage.config';

// 定义需要持久化的用户偏好设置
interface UserPreferences {
  showDigitalHuman: boolean;
  proficiencyLevel: ProficiencyLevel;
  autoSaveProgress: boolean;
  soundEnabled: boolean;
}

// 定义学习进度数据
interface LearningProgress {
  completedLessons: string[];
  currentStreak: number;
  totalStudyTime: number; // 以分钟为单位
  lastStudyDate: string;
  vocabularyMastered: number;
  pronunciationScore: number;
}

// 应用 Store 状态接口
interface AppState {
  // 全局加载状态
  globalLoading: boolean;

  // 基础应用状态
  currentModule: AppModule;

  // 用户偏好设置（持久化）
  userPreferences: UserPreferences;

  // 学习进度（持久化）
  learningProgress: LearningProgress;

  // 应用初始化状态
  isLoading: boolean;

  // Actions
  setGlobalLoading: (loading: boolean) => void;
  setCurrentModule: (module: AppModule) => void;
  updateUserPreferences: (updates: Partial<UserPreferences>) => void;
  updateLearningProgress: (updates: Partial<LearningProgress>) => void;
  resetAllData: () => void;
  initializeApp: () => Promise<void>;
}

// 默认用户偏好设置
export const defaultUserPreferences: UserPreferences = {
  showDigitalHuman: true,
  proficiencyLevel: 'beginner',
  autoSaveProgress: true,
  soundEnabled: true,
};

// 默认学习进度
export const defaultLearningProgress: LearningProgress = {
  completedLessons: [],
  currentStreak: 0,
  totalStudyTime: 0,
  lastStudyDate: '',
  vocabularyMastered: 0,
  pronunciationScore: 0,
};

// 创建应用 Store
export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // 初始状态
      globalLoading: false,
      currentModule: 'welcome',
      userPreferences: defaultUserPreferences,
      learningProgress: defaultLearningProgress,
      isLoading: false,

      // 设置全局加载状态
      setGlobalLoading: (loading: boolean) => {
        set({ globalLoading: loading });
      },

      // 设置当前模块
      setCurrentModule: (module: AppModule) => {
        set({ currentModule: module });
      },

      // 更新用户偏好设置
      updateUserPreferences: (updates: Partial<UserPreferences>) => {
        const { userPreferences } = get();
        const newPreferences = { ...userPreferences, ...updates };
        set({ userPreferences: newPreferences });
      },

      // 更新学习进度
      updateLearningProgress: (updates: Partial<LearningProgress>) => {
        const { learningProgress } = get();
        const newProgress = { ...learningProgress, ...updates };

        // 自动更新最后学习日期
        if (updates.completedLessons || updates.totalStudyTime) {
          newProgress.lastStudyDate = new Date().toISOString();
        }

        set({ learningProgress: newProgress });
      },

      // 重置所有数据
      resetAllData: () => {
        set({
          userPreferences: defaultUserPreferences,
          learningProgress: defaultLearningProgress,
          currentModule: 'welcome',
          globalLoading: false,
        });
      },

      // 初始化应用
      initializeApp: async () => {
        set({ isLoading: true });
        try {
          // 这里可以添加应用初始化逻辑
          // 例如数据迁移、验证等
          const { userPreferences, learningProgress } = get();

          // 确保数据完整性
          const validatedPreferences: UserPreferences = {
            showDigitalHuman:
              userPreferences.showDigitalHuman ??
              defaultUserPreferences.showDigitalHuman,
            proficiencyLevel:
              userPreferences.proficiencyLevel ||
              defaultUserPreferences.proficiencyLevel,
            autoSaveProgress:
              userPreferences.autoSaveProgress ??
              defaultUserPreferences.autoSaveProgress,
            soundEnabled:
              userPreferences.soundEnabled ??
              defaultUserPreferences.soundEnabled,
          };

          const validatedProgress: LearningProgress = {
            completedLessons:
              learningProgress.completedLessons ||
              defaultLearningProgress.completedLessons,
            currentStreak:
              learningProgress.currentStreak ||
              defaultLearningProgress.currentStreak,
            totalStudyTime:
              learningProgress.totalStudyTime ||
              defaultLearningProgress.totalStudyTime,
            lastStudyDate:
              learningProgress.lastStudyDate ||
              defaultLearningProgress.lastStudyDate,
            vocabularyMastered:
              learningProgress.vocabularyMastered ||
              defaultLearningProgress.vocabularyMastered,
            pronunciationScore:
              learningProgress.pronunciationScore ||
              defaultLearningProgress.pronunciationScore,
          };

          set({
            userPreferences: validatedPreferences,
            learningProgress: validatedProgress,
          });
        } catch (error) {
          console.error('Failed to initialize app:', error);
          // 初始化失败时使用默认值
          set({
            userPreferences: defaultUserPreferences,
            learningProgress: defaultLearningProgress,
          });
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: STORAGE_KEYS.USER_PREFERENCES,
      partialize: state => ({
        userPreferences: state.userPreferences,
        learningProgress: state.learningProgress,
        currentModule: state.currentModule,
      }),
    }
  )
);

// 导出类型
export type { UserPreferences, LearningProgress };
