/**
 * 状态持久化测试工具
 * 用于验证数据存储和恢复功能
 */

import { persistenceManager, STORAGE_KEYS } from './persistenceManager';
import { CURRENT_DATA_VERSION } from '../config/storage.config';
import {
  defaultUserPreferences,
  defaultLearningProgress,
} from '../stores/app.store';
import { defaultUserState } from '../stores/auth.store';
import { defaultThemePreferences } from '../stores/theme.store';

/**
 * 测试数据持久化功能
 */
export async function testPersistence(): Promise<boolean> {
  console.log('开始测试状态持久化功能...');

  try {
    // 1. 测试基本的保存和加载
    console.log('1. 测试基本保存和加载...');
    const testData = { test: 'value', number: 123, array: [1, 2, 3] };
    const saveResult = await persistenceManager.saveData('test_key', testData);
    if (!saveResult) {
      throw new Error('保存测试数据失败');
    }

    const loadedData = await persistenceManager.loadData('test_key', {});
    if (JSON.stringify(loadedData) !== JSON.stringify(testData)) {
      throw new Error('加载的数据与保存的数据不匹配');
    }
    console.log('✓ 基本保存和加载测试通过');

    // 2. 测试用户偏好设置持久化
    console.log('2. 测试用户偏好设置持久化...');
    const testPreferences = {
      ...defaultUserPreferences,
      theme: 'dark' as const,
      language: 'en' as const,
      showDigitalHuman: false,
    };

    await persistenceManager.saveData(
      STORAGE_KEYS.USER_PREFERENCES,
      testPreferences
    );
    const loadedPreferences = await persistenceManager.loadData(
      STORAGE_KEYS.USER_PREFERENCES,
      defaultUserPreferences
    );

    // 注意：theme 和 language 现在在 ThemeContext 中，这里只检查其他属性
    if (
      loadedPreferences.showDigitalHuman !== false ||
      loadedPreferences.proficiencyLevel !== 'advanced'
    ) {
      throw new Error('用户偏好设置持久化失败');
    }
    console.log('✓ 用户偏好设置持久化测试通过');

    // 3. 测试学习进度持久化
    console.log('3. 测试学习进度持久化...');
    const testProgress = {
      ...defaultLearningProgress,
      completedLessons: ['lesson1', 'lesson2', 'lesson3'],
      currentStreak: 5,
      totalStudyTime: 120,
      vocabularyMastered: 50,
    };

    await persistenceManager.saveData(
      STORAGE_KEYS.LEARNING_PROGRESS,
      testProgress
    );
    const loadedProgress = await persistenceManager.loadData(
      STORAGE_KEYS.LEARNING_PROGRESS,
      defaultLearningProgress
    );

    if (
      loadedProgress.completedLessons.length !== 3 ||
      loadedProgress.currentStreak !== 5
    ) {
      throw new Error('学习进度持久化失败');
    }
    console.log('✓ 学习进度持久化测试通过');

    // 4. 测试批量操作
    console.log('4. 测试批量操作...');
    const batchData = {
      batch_test_1: { value: 'test1' },
      batch_test_2: { value: 'test2' },
      batch_test_3: { value: 'test3' },
    };

    const batchSaveResults = await persistenceManager.saveBatch(batchData);
    const allSaved = Object.values(batchSaveResults).every(result => result);
    if (!allSaved) {
      throw new Error('批量保存失败');
    }

    const batchLoadResults = await persistenceManager.loadBatch({
      batch_test_1: { value: '' },
      batch_test_2: { value: '' },
      batch_test_3: { value: '' },
    });

    if (
      (batchLoadResults['batch_test_1'] as { value: string }).value !== 'test1'
    ) {
      throw new Error('批量加载失败');
    }
    console.log('✓ 批量操作测试通过');

    // 5. 测试数据导出和导入
    console.log('5. 测试数据导出和导入...');
    const exportedData = await persistenceManager.exportAllData();
    if (!exportedData || !exportedData.exportDate) {
      throw new Error('数据导出失败');
    }

    // 清除当前数据
    await persistenceManager.clearAllData();

    // 导入数据
    const importResult = await persistenceManager.importAllData(exportedData);
    if (!importResult) {
      throw new Error('数据导入失败');
    }
    console.log('✓ 数据导出和导入测试通过');

    // 6. 测试存储统计
    console.log('6. 测试存储统计...');
    const stats = persistenceManager.getStorageStats();
    if (typeof stats.used !== 'number' || typeof stats.total !== 'number') {
      throw new Error('存储统计获取失败');
    }
    console.log(
      `✓ 存储统计测试通过 (已使用: ${(stats.used / 1024).toFixed(2)} KB)`
    );

    // 清理测试数据
    console.log('清理测试数据...');
    await persistenceManager.removeData('test_key');
    await persistenceManager.removeData('batch_test_1');
    await persistenceManager.removeData('batch_test_2');
    await persistenceManager.removeData('batch_test_3');

    console.log('✅ 所有状态持久化测试通过！');
    return true;
  } catch (error) {
    console.error('❌ 状态持久化测试失败:', error);
    return false;
  }
}

/**
 * 测试状态恢复功能
 */
export async function testStateRecovery(): Promise<boolean> {
  console.log('开始测试状态恢复功能...');

  try {
    // 模拟应用重启后的状态恢复
    const mockUserPreferences = {
      ...defaultUserPreferences,
      theme: 'dark' as const,
      proficiencyLevel: 'hsk3-4' as const,
      showDigitalHuman: false,
    };

    const mockLearningProgress = {
      ...defaultLearningProgress,
      completedLessons: ['intro', 'lesson1', 'lesson2'],
      currentStreak: 7,
      totalStudyTime: 180,
      lastStudyDate: new Date().toISOString(),
    };

    // 保存模拟数据
    await persistenceManager.saveData(
      STORAGE_KEYS.USER_PREFERENCES,
      mockUserPreferences
    );
    await persistenceManager.saveData(
      STORAGE_KEYS.LEARNING_PROGRESS,
      mockLearningProgress
    );

    // 模拟应用启动时的数据加载
    const recoveredPreferences = await persistenceManager.loadData(
      STORAGE_KEYS.USER_PREFERENCES,
      defaultUserPreferences
    );

    const recoveredProgress = await persistenceManager.loadData(
      STORAGE_KEYS.LEARNING_PROGRESS,
      defaultLearningProgress
    );

    // 验证恢复的数据（注意：theme 现在在 ThemeContext 中）
    if (recoveredPreferences.showDigitalHuman !== false) {
      throw new Error('用户偏好恢复失败');
    }

    if (recoveredProgress.completedLessons.length !== 3) {
      throw new Error('学习进度恢复失败');
    }

    if (recoveredProgress.currentStreak !== 7) {
      throw new Error('学习连续天数恢复失败');
    }

    console.log('✅ 状态恢复测试通过！');
    return true;
  } catch (error) {
    console.error('❌ 状态恢复测试失败:', error);
    return false;
  }
}

/**
 * 运行所有测试
 */
export async function runAllTests(): Promise<void> {
  console.log('🧪 开始运行状态管理测试套件...');
  console.log('=====================================');

  const persistenceResult = await testPersistence();
  const recoveryResult = await testStateRecovery();

  console.log('=====================================');
  console.log('📊 测试结果汇总:');
  console.log(`持久化功能: ${persistenceResult ? '✅ 通过' : '❌ 失败'}`);
  console.log(`状态恢复: ${recoveryResult ? '✅ 通过' : '❌ 失败'}`);

  if (persistenceResult && recoveryResult) {
    console.log('🎉 所有测试通过！状态管理系统工作正常。');
  } else {
    console.log('⚠️  部分测试失败，请检查状态管理实现。');
  }
}

// 在开发环境中自动运行测试
if (process.env.NODE_ENV === 'development') {
  // 延迟执行，确保应用完全加载
  setTimeout(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.search.includes('test=persistence')
    ) {
      runAllTests();
    }
  }, 2000);
}
