import zhCN from './zh-CN.json';
import enUS from './en-US.json';
import { useCallback } from 'react';
import { useThemeStore } from '@/stores/theme.store';

type TranslationKey = string;
type TranslationValue = string | Record<string, unknown>;

const dictionaries = {
  zh: zhCN,
  en: enUS,
} as const;

/**
 * 获取嵌套对象中的值
 * @param obj 对象
 * @param path 路径，用点分隔，如 'home.hotTopics.title'
 * @returns 对应的值或 undefined
 */
function getNestedValue(
  obj: Record<string, unknown>,
  path: string
): TranslationValue | undefined {
  const result = path
    .split('.')
    .reduce((current: unknown, key: string): unknown => {
      return current &&
        typeof current === 'object' &&
        current !== null &&
        key in current
        ? (current as Record<string, unknown>)[key]
        : undefined;
    }, obj as unknown);

  return result as TranslationValue | undefined;
}

/**
 * React Hook 形式的翻译函数
 * 为了保持与常见 i18n 库的一致性
 */
export function useTranslation() {
  const language = useThemeStore(state => state.themePreferences.language);

  const translate = useCallback(
    (key: TranslationKey, fallback?: string): string => {
      const dict = dictionaries[language] || zhCN;
      const value = getNestedValue(dict, key);
      if (typeof value === 'string') {
        return value;
      }
      return fallback || key;
    },
    [language]
  );

  return { t: translate };
}
