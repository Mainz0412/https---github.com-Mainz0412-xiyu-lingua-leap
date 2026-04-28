import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '../config/storage.config';

// 定义主题偏好设置
export interface ThemePreferences {
  theme: 'light' | 'dark' | 'system';
  language: 'zh' | 'en';
}

// 主题 Store 状态接口
interface ThemeState {
  themePreferences: ThemePreferences;
  isLoading: boolean;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setLanguage: (language: 'zh' | 'en') => void;
  updateThemePreferences: (updates: Partial<ThemePreferences>) => void;
  initializeTheme: () => Promise<void>;
}

// 默认主题偏好设置
export const defaultThemePreferences: ThemePreferences = {
  theme: 'system',
  language: 'zh',
};

// 创建主题 Store
export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      themePreferences: defaultThemePreferences,
      isLoading: false,

      // 设置主题
      setTheme: (theme: 'light' | 'dark' | 'system') => {
        const { themePreferences } = get();
        const newPreferences = { ...themePreferences, theme };
        set({ themePreferences: newPreferences });
      },

      // 设置语言
      setLanguage: (language: 'zh' | 'en') => {
        const { themePreferences } = get();
        const newPreferences = { ...themePreferences, language };
        set({ themePreferences: newPreferences });
      },

      // 更新主题偏好设置
      updateThemePreferences: (updates: Partial<ThemePreferences>) => {
        const { themePreferences } = get();
        const newPreferences = { ...themePreferences, ...updates };
        set({ themePreferences: newPreferences });
      },

      // 初始化主题（用于兼容旧数据格式）
      initializeTheme: async () => {
        set({ isLoading: true });
        try {
          const { themePreferences } = get();

          // 确保所有必要的字段都存在
          const validatedPreferences: ThemePreferences = {
            theme: themePreferences.theme || defaultThemePreferences.theme,
            language:
              themePreferences.language || defaultThemePreferences.language,
          };

          // 如果有变化，更新状态
          if (
            JSON.stringify(themePreferences) !==
            JSON.stringify(validatedPreferences)
          ) {
            set({ themePreferences: validatedPreferences });
          }
        } catch (error) {
          console.error('Failed to initialize theme preferences:', error);
          // 初始化失败时，使用默认值
          set({ themePreferences: defaultThemePreferences });
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: STORAGE_KEYS.THEME_PREFERENCES,
      partialize: state => ({ themePreferences: state.themePreferences }),
    }
  )
);
