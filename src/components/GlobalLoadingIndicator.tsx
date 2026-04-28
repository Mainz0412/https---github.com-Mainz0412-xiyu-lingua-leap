import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../stores/app.store';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface GlobalLoadingIndicatorProps {
  isLoading?: boolean; // 可选，如果不提供则使用全局状态
}

const PROGRESS_START_DELAY = 100;
const HIDE_DELAY = 300;

const GlobalLoadingIndicator: React.FC<GlobalLoadingIndicatorProps> = ({
  isLoading: propIsLoading,
}) => {
  const globalLoading = useAppStore(state => state.globalLoading);

  // 使用传入的 isLoading 或全局状态
  const isLoading = propIsLoading !== undefined ? propIsLoading : globalLoading;
  const [progressValue, setProgressValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // 清理上一个定时器（如果存在）
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (isLoading) {
      setIsVisible(true);
      setProgressValue(0); // 从0开始
      // 模拟加载进度，逐渐增加到99%
      const interval = setInterval(() => {
        setProgressValue(prev => {
          const newProgress = prev + Math.random() * 10; // 随机增加
          return newProgress < 99 ? newProgress : 99; // 不超过99%
        });
      }, 500); // 每0.5秒更新一次
      timerRef.current = interval;
    } else {
      // 如果之前是正在加载的状态 (isVisible 为 true)
      if (isVisible) {
        setProgressValue(100); // 快速完成到100%
        timerRef.current = setTimeout(() => {
          setIsVisible(false);
          setProgressValue(0); // 消失后重置
        }, HIDE_DELAY); // 延迟消失，让用户看到100%
      } else {
        // 如果初始 isLoading 就是 false，则不显示且进度为0
        setProgressValue(0);
        setIsVisible(false);
      }
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isLoading, isVisible]); // isVisible 加入依赖项，确保 isLoading 从 true -> false 时正确处理

  if (!isVisible && progressValue === 0) {
    // 仅当完全不可见且进度重置后才返回 null
    return null;
  }

  return (
    <div
      className={cn(
        'fixed top-0 left-0 w-full h-1 z-50',
        'bg-transparent transition-opacity duration-300 ease-in-out',
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none' // 使用 opacity 实现平滑消失
      )}
      style={{
        // 当 isVisible 为 false 时，确保组件在过渡结束后不占用空间
        // pointerEvents none 避免在透明时仍可交互
        // 如果需要更复杂的消失动画（如高度变化），可以在这里或 className 中调整
        transitionDelay: isVisible ? '0ms' : '0ms', // 消失时无延迟，立即开始透明度动画
      }}
    >
      <Progress
        value={progressValue}
        className={cn(
          'h-full w-full transition-all duration-500 ease-in-out' // 平滑进度变化
          // 根据需求，可以为不同进度阶段设置不同颜色，但 Shadcn UI Progress 可能需要自定义样式
        )}
      />
    </div>
  );
};

export default GlobalLoadingIndicator;
