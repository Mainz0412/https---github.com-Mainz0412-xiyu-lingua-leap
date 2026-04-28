/**
 * 存储配置文件
 * 集中管理所有持久化存储相关的配置
 */

// 存储键名常量
export const STORAGE_KEYS = {
  USER_PREFERENCES: 'xiyu_user_preferences',
  THEME_PREFERENCES: 'xiyu_theme_preferences',
  LEARNING_PROGRESS: 'xiyu_learning_progress',
  USER_STATE: 'xiyu_user_state',
  DATA_VERSION: 'xiyu_data_version',
  CACHE_PREFIX: 'xiyu_cache_',
  TEMP_PREFIX: 'xiyu_temp_',
} as const;

// 当前数据版本
export const CURRENT_DATA_VERSION = '1.0.0';

// 数据存储配置接口
export interface StorageConfig {
  enableCompression?: boolean;
  enableEncryption?: boolean;
  maxRetries?: number;
  retryDelay?: number;
}

// 默认配置
export const DEFAULT_CONFIG: StorageConfig = {
  enableCompression: false,
  enableEncryption: false,
  maxRetries: 3,
  retryDelay: 100,
};
