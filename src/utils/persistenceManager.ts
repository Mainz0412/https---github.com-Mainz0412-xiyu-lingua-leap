/**
 * 数据持久化管理器
 * 提供安全的本地存储操作和数据迁移功能
 */

import {
  STORAGE_KEYS,
  CURRENT_DATA_VERSION,
  DEFAULT_CONFIG,
  type StorageConfig,
} from '../config/storage.config';

// 重新导出配置常量以保持向后兼容性
export { STORAGE_KEYS, CURRENT_DATA_VERSION };

/**
 * 安全的本地存储操作类
 */
export class SafeLocalStorage {
  private config: StorageConfig;

  constructor(config: StorageConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * 检查本地存储是否可用
   */
  isAvailable(): boolean {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 获取存储空间使用情况
   */
  getStorageInfo(): { used: number; available: number; total: number } {
    if (!this.isAvailable()) {
      return { used: 0, available: 0, total: 0 };
    }

    let used = 0;
    for (const key in localStorage) {
      if (Object.prototype.hasOwnProperty.call(localStorage, key)) {
        used += localStorage[key].length + key.length;
      }
    }

    // 大多数浏览器的 localStorage 限制是 5-10MB
    const total = 5 * 1024 * 1024; // 假设 5MB
    const available = total - used;

    return { used, available, total };
  }

  /**
   * 安全地读取数据
   */
  async getItem(key: string): Promise<string | null> {
    if (!this.isAvailable()) {
      console.warn('LocalStorage is not available');
      return null;
    }

    for (let attempt = 0; attempt < this.config.maxRetries!; attempt++) {
      try {
        const value = localStorage.getItem(key);
        return value;
      } catch (error) {
        console.warn(
          `Failed to read from localStorage (attempt ${attempt + 1}):`,
          error
        );
        if (attempt < this.config.maxRetries! - 1) {
          await this.delay(this.config.retryDelay!);
        }
      }
    }

    return null;
  }

  /**
   * 安全地写入数据
   */
  async setItem(key: string, value: string): Promise<boolean> {
    if (!this.isAvailable()) {
      console.warn('LocalStorage is not available');
      return false;
    }

    // 检查存储空间
    const storageInfo = this.getStorageInfo();
    const dataSize = value.length + key.length;

    if (dataSize > storageInfo.available) {
      console.warn('Insufficient storage space');
      // 尝试清理过期的缓存数据
      await this.cleanupExpiredCache();

      // 重新检查
      const newStorageInfo = this.getStorageInfo();
      if (dataSize > newStorageInfo.available) {
        console.error('Still insufficient storage space after cleanup');
        return false;
      }
    }

    for (let attempt = 0; attempt < this.config.maxRetries!; attempt++) {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch (error) {
        console.warn(
          `Failed to write to localStorage (attempt ${attempt + 1}):`,
          error
        );
        if (attempt < this.config.maxRetries! - 1) {
          await this.delay(this.config.retryDelay!);
        }
      }
    }

    return false;
  }

  /**
   * 安全地删除数据
   */
  async removeItem(key: string): Promise<boolean> {
    if (!this.isAvailable()) {
      return false;
    }

    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.warn(`Failed to remove from localStorage:`, error);
      return false;
    }
  }

  /**
   * 清理过期的缓存数据
   */
  async cleanupExpiredCache(): Promise<void> {
    if (!this.isAvailable()) return;

    const now = Date.now();
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      // 清理临时数据（超过1天）
      if (key.startsWith(STORAGE_KEYS.TEMP_PREFIX)) {
        try {
          const data = JSON.parse(localStorage.getItem(key) || '{}');
          if (data.timestamp && now - data.timestamp > 24 * 60 * 60 * 1000) {
            keysToRemove.push(key);
          }
        } catch {
          // 如果解析失败，也删除
          keysToRemove.push(key);
        }
      }

      // 清理过期缓存（超过7天）
      if (key.startsWith(STORAGE_KEYS.CACHE_PREFIX)) {
        try {
          const data = JSON.parse(localStorage.getItem(key) || '{}');
          if (
            data.timestamp &&
            now - data.timestamp > 7 * 24 * 60 * 60 * 1000
          ) {
            keysToRemove.push(key);
          }
        } catch {
          keysToRemove.push(key);
        }
      }
    }

    // 删除过期数据
    for (const key of keysToRemove) {
      await this.removeItem(key);
    }

    console.log(`Cleaned up ${keysToRemove.length} expired cache entries`);
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * 数据持久化管理器
 */
export class PersistenceManager {
  private storage: SafeLocalStorage;

  constructor(config?: StorageConfig) {
    this.storage = new SafeLocalStorage(config);
  }

  /**
   * 保存对象数据
   */
  async saveData<T>(
    key: string,
    data: T,
    options?: { compress?: boolean; encrypt?: boolean }
  ): Promise<boolean> {
    try {
      const serializedData = JSON.stringify(data);

      // 这里可以添加压缩和加密逻辑
      if (options?.compress) {
        // 实现压缩逻辑
      }

      if (options?.encrypt) {
        // 实现加密逻辑
      }

      return await this.storage.setItem(key, serializedData);
    } catch (error) {
      console.error(`Failed to save data for key ${key}:`, error);
      return false;
    }
  }

  /**
   * 加载对象数据
   */
  async loadData<T>(
    key: string,
    defaultValue: T,
    options?: { decompress?: boolean; decrypt?: boolean }
  ): Promise<T> {
    try {
      const serializedData = await this.storage.getItem(key);
      if (!serializedData) return defaultValue;

      const data = serializedData;

      // 这里可以添加解压缩和解密逻辑
      if (options?.decrypt) {
        // 实现解密逻辑
      }

      if (options?.decompress) {
        // 实现解压缩逻辑
      }

      const parsed = JSON.parse(data);

      // 合并默认值以确保新字段的兼容性
      if (
        typeof defaultValue === 'object' &&
        defaultValue !== null &&
        !Array.isArray(defaultValue)
      ) {
        return { ...defaultValue, ...parsed };
      }

      return parsed;
    } catch (error) {
      console.warn(`Failed to load data for key ${key}:`, error);
      return defaultValue;
    }
  }

  /**
   * 删除数据
   */
  async removeData(key: string): Promise<boolean> {
    return await this.storage.removeItem(key);
  }

  /**
   * 批量保存数据
   */
  async saveBatch(
    dataMap: Record<string, unknown>
  ): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};

    for (const [key, data] of Object.entries(dataMap)) {
      results[key] = await this.saveData(key, data);
    }

    return results;
  }

  /**
   * 批量加载数据
   */
  async loadBatch<T extends Record<string, unknown>>(
    keyDefaultMap: T
  ): Promise<T> {
    const results = {} as T;

    for (const [key, defaultValue] of Object.entries(keyDefaultMap)) {
      results[key as keyof T] = (await this.loadData(
        key,
        defaultValue
      )) as T[keyof T];
    }

    return results;
  }

  /**
   * 数据迁移
   */
  async migrateData(fromVersion: string, toVersion: string): Promise<boolean> {
    try {
      console.log(`Migrating data from version ${fromVersion} to ${toVersion}`);

      // 这里可以添加具体的迁移逻辑
      // 例如：重命名键、转换数据格式、添加新字段等

      // 更新版本号
      await this.saveData(STORAGE_KEYS.DATA_VERSION, toVersion);

      console.log('Data migration completed successfully');
      return true;
    } catch (error) {
      console.error('Data migration failed:', error);
      return false;
    }
  }

  /**
   * 检查并执行数据迁移
   */
  async checkAndMigrate(): Promise<void> {
    const currentVersion = await this.loadData(
      STORAGE_KEYS.DATA_VERSION,
      '0.0.0'
    );

    if (currentVersion !== CURRENT_DATA_VERSION) {
      await this.migrateData(currentVersion, CURRENT_DATA_VERSION);
    }
  }

  /**
   * 导出所有应用数据
   */
  async exportAllData(): Promise<Record<string, unknown>> {
    const data = await this.loadBatch({
      [STORAGE_KEYS.USER_PREFERENCES]: {},
      [STORAGE_KEYS.THEME_PREFERENCES]: {},
      [STORAGE_KEYS.LEARNING_PROGRESS]: {},
      [STORAGE_KEYS.USER_STATE]: {},
      [STORAGE_KEYS.DATA_VERSION]: CURRENT_DATA_VERSION,
    });

    return {
      ...data,
      exportDate: new Date().toISOString(),
      exportVersion: CURRENT_DATA_VERSION,
    };
  }

  /**
   * 导入应用数据
   */
  async importAllData(data: unknown): Promise<boolean> {
    try {
      // 验证数据格式
      if (!data || typeof data !== 'object' || data === null) {
        throw new Error('Invalid data format');
      }

      const dataObj = data as Record<string, unknown>;

      // 保存数据
      const results = await this.saveBatch({
        [STORAGE_KEYS.USER_PREFERENCES]:
          dataObj[STORAGE_KEYS.USER_PREFERENCES] || {},
        [STORAGE_KEYS.THEME_PREFERENCES]:
          dataObj[STORAGE_KEYS.THEME_PREFERENCES] || {},
        [STORAGE_KEYS.LEARNING_PROGRESS]:
          dataObj[STORAGE_KEYS.LEARNING_PROGRESS] || {},
        [STORAGE_KEYS.USER_STATE]: dataObj[STORAGE_KEYS.USER_STATE] || {},
        [STORAGE_KEYS.DATA_VERSION]:
          dataObj[STORAGE_KEYS.DATA_VERSION] || CURRENT_DATA_VERSION,
      });

      // 检查是否所有数据都保存成功
      const allSuccess = Object.values(results).every(success => success);

      if (allSuccess) {
        console.log('Data import completed successfully');
      } else {
        console.warn('Some data failed to import:', results);
      }

      return allSuccess;
    } catch (error) {
      console.error('Data import failed:', error);
      return false;
    }
  }

  /**
   * 清理所有应用数据
   */
  async clearAllData(): Promise<boolean> {
    try {
      const keys = Object.values(STORAGE_KEYS);
      const results = await Promise.all(keys.map(key => this.removeData(key)));

      return results.every(success => success);
    } catch (error) {
      console.error('Failed to clear all data:', error);
      return false;
    }
  }

  /**
   * 获取存储统计信息
   */
  getStorageStats(): { used: number; available: number; total: number } {
    return this.storage.getStorageInfo();
  }
}

// 创建默认实例
export const persistenceManager = new PersistenceManager();

// 导出便捷函数
export const saveData = persistenceManager.saveData.bind(persistenceManager);
export const loadData = persistenceManager.loadData.bind(persistenceManager);
export const removeData =
  persistenceManager.removeData.bind(persistenceManager);
