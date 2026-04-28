import React, { useEffect } from 'react';
import { useAppState } from '../hooks/useAppState';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 应用初始化组件
 * 在应用启动时显示加载状态，确保数据完全加载后再渲染主要内容
 * 现在使用 Zustand stores 进行状态管理
 */
interface AppInitializerProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const AppInitializer: React.FC<AppInitializerProps> = ({
  children,
  fallback,
}) => {
  const { isLoading, initializeApp, checkAuth, initializeTheme } =
    useAppState();

  // 初始化应用
  useEffect(() => {
    const initialize = async () => {
      try {
        // 并行初始化各个模块
        await Promise.all([initializeApp(), checkAuth(), initializeTheme()]);
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initialize();
  }, [initializeApp, checkAuth, initializeTheme]);

  if (isLoading) {
    return fallback || <DefaultLoadingFallback />;
  }

  return <>{children}</>;
};

/**
 * 默认加载回退组件
 */
const DefaultLoadingFallback: React.FC = () => {
  return (
    <div className='min-h-screen flex items-center justify-center bg-background'>
      <Card className='w-full max-w-md mx-4'>
        <CardContent className='p-6'>
          <div className='flex flex-col items-center space-y-4'>
            {/* Logo 骨架 */}
            <div className='flex items-center space-x-2'>
              <Skeleton className='h-8 w-8 rounded' />
              <Skeleton className='h-6 w-24' />
            </div>

            {/* 加载文本 */}
            <div className='text-center space-y-2'>
              <h2 className='text-lg font-semibold text-foreground'>
                正在初始化应用
              </h2>
              <p className='text-sm text-muted-foreground'>
                正在加载您的学习数据...
              </p>
            </div>

            {/* 加载动画 */}
            <div className='flex space-x-1'>
              <div className='w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]'></div>
              <div className='w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]'></div>
              <div className='w-2 h-2 bg-primary rounded-full animate-bounce'></div>
            </div>

            {/* 功能预览骨架 */}
            <div className='w-full space-y-3 pt-4'>
              <div className='space-y-2'>
                <Skeleton className='h-4 w-3/4' />
                <Skeleton className='h-4 w-1/2' />
              </div>
              <div className='grid grid-cols-2 gap-2'>
                <Skeleton className='h-16 w-full rounded' />
                <Skeleton className='h-16 w-full rounded' />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

/**
 * 简化的加载回退组件
 */
export const SimpleLoadingFallback: React.FC = () => {
  return (
    <div className='min-h-screen flex items-center justify-center bg-background'>
      <div className='text-center space-y-4'>
        <div className='flex justify-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
        </div>
        <p className='text-sm text-muted-foreground'>加载中...</p>
      </div>
    </div>
  );
};

/**
 * 带进度的加载回退组件
 */
interface ProgressLoadingFallbackProps {
  progress?: number;
  message?: string;
}

export const ProgressLoadingFallback: React.FC<
  ProgressLoadingFallbackProps
> = ({ progress = 0, message = '正在加载...' }) => {
  return (
    <div className='min-h-screen flex items-center justify-center bg-background'>
      <Card className='w-full max-w-sm mx-4'>
        <CardContent className='p-6'>
          <div className='text-center space-y-4'>
            <h2 className='text-lg font-semibold'>智语星辰</h2>
            <div className='space-y-2'>
              <div className='w-full bg-secondary rounded-full h-2'>
                <div
                  className='bg-primary h-2 rounded-full transition-all duration-300 ease-out'
                  style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                ></div>
              </div>
              <p className='text-sm text-muted-foreground'>{message}</p>
              <p className='text-xs text-muted-foreground'>
                {Math.round(progress)}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AppInitializer;
