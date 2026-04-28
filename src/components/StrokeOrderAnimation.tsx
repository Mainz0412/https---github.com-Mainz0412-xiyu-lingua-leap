import React, { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface StrokeOrderAnimationProps {
  text: string;
  loadingText: string;
  emptyText: string;
  errorText: string;
  className?: string;
}

type DrawWriter = {
  pauseAnimation: () => void;
};

const isChineseCharacter = (char: string) => /[\u4e00-\u9fff]/.test(char);

const StrokeOrderAnimation: React.FC<StrokeOrderAnimationProps> = ({
  text,
  loadingText,
  emptyText,
  errorText,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<DrawWriter | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );

  const drawText = useMemo(
    () => Array.from(text).filter(isChineseCharacter).join(''),
    [text]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    writerRef.current?.pauseAnimation();
    writerRef.current = null;
    container.innerHTML = '';

    if (!drawText) return;

    setStatus('loading');
    let cancelled = false;

    const renderStrokeAnimation = async () => {
      try {
        const { default: draw } = await import('cnchar-draw');
        if (cancelled || !containerRef.current) return;

        const writer = draw(drawText, {
          el: containerRef.current,
          type: draw.TYPE.ANIMATION,
          clear: true,
          style: {
            length: 92,
            padding: 12,
            showOutline: true,
            showCharacter: false,
            strokeColor: '#374151',
            outlineColor: '#D1D5DB',
            backgroundColor: '#FFFFFF',
          },
          line: {
            lineStraight: true,
            lineCross: true,
            lineWidth: 1,
            lineColor: '#D1D5DB',
            lineDash: true,
            border: true,
            borderWidth: 1,
            borderColor: '#D1D5DB',
            borderDash: false,
          },
          animation: {
            autoAnimate: true,
            stepByStep: true,
            loopAnimate: true,
            strokeAnimationSpeed: 1.25,
            delayBetweenStrokes: 350,
            delayBetweenLoops: 900,
          },
        });

        if (!writer) {
          setStatus('error');
          return;
        }

        writerRef.current = writer;
        setStatus('ready');
      } catch (error) {
        console.error('加载笔顺动画失败:', error);
        setStatus('error');
      }
    };

    void renderStrokeAnimation();

    return () => {
      cancelled = true;
      writerRef.current?.pauseAnimation();
      writerRef.current = null;
      container.innerHTML = '';
    };
  }, [drawText]);

  if (!drawText) {
    return (
      <p className='mt-2 text-sm text-muted-foreground' role='status'>
        {emptyText}
      </p>
    );
  }

  return (
    <div className={cn('mt-2 rounded border bg-muted/20 p-2', className)}>
      {status === 'loading' && (
        <p className='px-2 py-1 text-sm text-muted-foreground' role='status'>
          {loadingText}
        </p>
      )}
      {status === 'error' && (
        <p className='px-2 py-1 text-sm text-destructive' role='status'>
          {errorText}
        </p>
      )}
      <div
        ref={containerRef}
        className={cn(
          'flex min-w-max gap-2 overflow-x-auto pb-1 [&>svg]:h-[92px] [&>svg]:w-[92px] [&>svg]:shrink-0 [&>svg]:rounded [&>svg]:border',
          status !== 'ready' && 'hidden'
        )}
      />
    </div>
  );
};

export default StrokeOrderAnimation;
