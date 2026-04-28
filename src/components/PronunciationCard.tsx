import * as React from 'react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Progress } from '@/components/ui/progress';
import { PronunciationWord } from '../types';
import { useDigitalHumanStore } from '../stores/digitalHuman.store';
import { useAppState } from '../hooks/useAppState';
import { Button } from '@/components/ui/button';
import { Mic, Volume2, CircleStop } from 'lucide-react';
import { apiService } from '../api';
import { AudioRecorder } from '../utils/audioRecorder';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/lib/i18n/utils';

interface PronunciationCardProps {
  word: PronunciationWord;
  onCorrect: (score: number) => void;
  onIncorrect: (score: number) => void;
  isLastWord?: boolean;
}

const MAX_RECORDING_DURATION_MS = 10000; // 10 seconds

const PronunciationCard: React.FC<PronunciationCardProps> = ({
  word,
  onCorrect,
  onIncorrect,
  isLastWord = false,
}) => {
  const { t } = useTranslation();
  const { setDigitalHumanMessage, setDigitalHumanSpeaking } =
    useDigitalHumanStore();
  const { getRecorderInstance } = useAppState();
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [currentRecorder, setCurrentRecorder] = useState<AudioRecorder | null>(
    null
  );
  const [evaluationResult, setEvaluationResult] = useState<{
    isCorrect: boolean;
    feedback: string;
    scoreDetails?: any;
    wordDetails?: any[];
  } | null>(null);
  const { toast } = useToast();

  const recordingIntervalRef = useRef<number | null>(null);
  const recordingTimeoutRef = useRef<number | null>(null);
  const recordingStartTimeRef = useRef<number>(0);

  // Cleanup timers and recorder on component unmount
  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (recordingTimeoutRef.current) {
        clearTimeout(recordingTimeoutRef.current);
      }
      if (currentRecorder && currentRecorder.isRecordingActive()) {
        currentRecorder.stopRecording().catch((error: unknown) => {
          console.error('Error stopping recorder on unmount:', error);
        });
      }
      recordingStartTimeRef.current = 0;
    };
  }, [currentRecorder]);

  // 获取词汇示例音频
  useEffect(() => {
    const fetchWordAudio = async () => {
      try {
        const url = await apiService.getWordAudio(word.id);
        setAudioUrl(url);
      } catch (error) {
        console.error('获取词汇音频失败:', error);
      }
    };

    fetchWordAudio();
  }, [word.id]);

  const playDemoAudio = async () => {
    try {
      setIsPlaying(true);

      // Fix: Use state variable audioUrl instead of this.audioUrl
      const url = audioUrl || (await apiService.getWordAudio(word.id));

      const audio = new Audio(url);
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => {
        setIsPlaying(false);
        toast({
          title: t('pronunciation.errors.audioPlayError'),
          description: t('pronunciation.errors.audioPlayErrorDescription'),
          variant: 'destructive',
          duration: 3000,
        });
      };

      await audio.play();
    } catch (error) {
      console.error('播放音频失败:', error);
      setIsPlaying(false);
      toast({
        title: t('pronunciation.errors.audioPlayError'),
        description: t('pronunciation.errors.audioPlayErrorDescription'),
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  // Removed useEffect for recorder initialization as it's now handled in HundredWordsPage

  // 开始录音
  const handleStartListening = async () => {
    // 获取录音器实例（按需初始化）
    const recorder = await getRecorderInstance();
    if (!recorder) {
      toast({
        title: t('pronunciation.errors.recordingUnavailable'),
        description: t('pronunciation.errors.recordingUnavailableDescription'),
        variant: 'destructive',
        duration: 3000,
      });
      return;
    }

    // 保存当前录音器实例
    setCurrentRecorder(recorder);

    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
    }

    recorder.startRecording({ maxDuration: MAX_RECORDING_DURATION_MS });
    setIsListening(true);
    setRecordingDuration(0);
    setDigitalHumanMessage(t('pronunciation.recording'));
    setDigitalHumanSpeaking(true);

    recordingTimeoutRef.current = window.setTimeout(() => {
      if (recorder && recorder.isRecordingActive()) {
        handleStopListening();
      }
    }, MAX_RECORDING_DURATION_MS);
  };

  // 停止录音并进行验证
  const handleStopListening = useCallback(async () => {
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
      recordingTimeoutRef.current = null;
    }

    if (!currentRecorder) {
      setIsListening(false);
      setDigitalHumanSpeaking(false);
      return;
    }

    const audioBlob = await currentRecorder.stopRecording();

    if (!audioBlob) {
      setIsListening(false);
      setDigitalHumanSpeaking(false);
      return;
    }

    try {
      // 上传录音
      await apiService.uploadUserRecording(audioBlob, {
        wordId: word.id,
        timestamp: Date.now(),
      });

      // 调用API验证发音
      const result = await apiService.verifyPronunciation(word.id, audioBlob);
      setEvaluationResult(result);

      if (result.isCorrect) {
        const feedbackWithScore = `太好了！${
          result.feedback
        } 发音评分：${result.scoreDetails?.overall || 0}分`;
        setDigitalHumanMessage(feedbackWithScore);
      } else {
        const feedbackWithScore = `${result.feedback} 发音评分：${
          result.scoreDetails?.overall || 0
        }分。正确的发音是 "${word.pinyin}"`;
        setDigitalHumanMessage(feedbackWithScore);
      }
    } catch (error) {
      console.error('发音验证失败:', error);
      setDigitalHumanMessage(t('pronunciation.errors.verificationFailed'));
    } finally {
      setIsListening(false);
      setDigitalHumanSpeaking(false);
      setRecordingDuration(0); // Reset duration after stopping
    }
  }, [
    currentRecorder,
    onCorrect,
    onIncorrect,
    setDigitalHumanMessage,
    setDigitalHumanSpeaking,
    t,
    word.id,
    word.pinyin,
  ]);

  // Update timer while recording
  useEffect(() => {
    if (isListening) {
      recordingStartTimeRef.current = Date.now();
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      recordingIntervalRef.current = window.setInterval(() => {
        const elapsed = Date.now() - recordingStartTimeRef.current;
        setRecordingDuration(elapsed);
        if (elapsed >= MAX_RECORDING_DURATION_MS) {
          handleStopListening();
        }
      }, 100);
    } else {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
      recordingStartTimeRef.current = 0;
    }

    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    };
  }, [isListening, handleStopListening]);

  // 格式化录音时间显示 (can be removed if not used, but kept for now)
  const formatTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds
      .toString()
      .padStart(2, '0')}`;
  };
  
  const handleNextWord = () => {
    if (!evaluationResult) return;
    
    const score = evaluationResult.scoreDetails?.overall || 0;
    if (evaluationResult.isCorrect) {
      onCorrect(score);
    } else {
      onIncorrect(score);
    }
    setEvaluationResult(null);
  };

  const handleRetry = () => {
    setEvaluationResult(null);
    setDigitalHumanMessage(t('pronunciation.welcomeBack'));
  };

  return (
    <div className='xiyu-card max-w-md mx-auto p-6 animate-fade-in'>
      <div className='hanzi-display'>{word.chinese}</div>
      <div className='pinyin-display'>{word.pinyin}</div>
      <div className='english-display'>{word.english}</div>

      <div className='mt-6 flex justify-center gap-4'>
        <Button
          onClick={playDemoAudio}
          disabled={isPlaying || isListening}
          className='rounded-full px-4 py-4 h-auto bg-primary hover:bg-primary/80 text-primary-foreground'
        >
          <Volume2 className='mr-2' />
          {t('pronunciation.listenPronunciation')}
        </Button>

        {isListening ? (
          <Button
            onClick={handleStopListening}
            className='rounded-full px-6 py-6 h-auto bg-destructive hover:bg-destructive/80 text-destructive-foreground'
          >
            <CircleStop className='mr-2' />
            {t('pronunciation.stopRecording')}
          </Button>
        ) : (
          <Button
            onClick={handleStartListening}
            disabled={isPlaying || isListening}
            className='rounded-full px-6 py-6 h-auto bg-destructive hover:bg-destructive/80 text-destructive-foreground'
          >
            <Mic className='mr-2' />
            {t('pronunciation.startRecording')}
          </Button>
        )}
      </div>

      {isListening && (
        <div className='mt-4 mb-2'>
          <div className='flex items-center justify-between mb-1'>
            <span className='text-sm text-muted-foreground'>
              {t('pronunciation.recording')}
            </span>
            <span className='text-sm font-medium tabular-nums'>
              {`${Math.floor(
                Math.min(recordingDuration, MAX_RECORDING_DURATION_MS) / 1000
              )}s / ${MAX_RECORDING_DURATION_MS / 1000}s`}
            </span>
          </div>
          <div className='[&>div>div]:bg-primary'>
            {' '}
            {/* Apply primary color to the inner indicator */}
            <Progress
              value={
                (Math.min(recordingDuration, MAX_RECORDING_DURATION_MS) /
                  MAX_RECORDING_DURATION_MS) *
                100
              }
              className='w-full h-2'
            />
          </div>
        </div>
      )}

      {/* 结果显示区域 */}
      {evaluationResult && (
        <div className='mt-8 p-4 rounded-xl bg-muted/30 border border-border animate-in fade-in slide-in-from-bottom-4 duration-500'>
          <div className='flex items-center justify-between mb-4'>
            <div className='flex items-center gap-3'>
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${
                  evaluationResult.isCorrect
                    ? 'bg-green-100 text-green-600'
                    : 'bg-red-100 text-red-600'
                }`}
              >
                {evaluationResult.scoreDetails?.overall || 0}
              </div>
              <div>
                <div className='text-sm font-medium'>
                  {evaluationResult.feedback || (evaluationResult.isCorrect ? '太棒了！' : '还需要努力')}
                </div>
                <div className='text-xs text-muted-foreground'>综合评分</div>
              </div>
            </div>
            <div className='text-right'>
              <div className='text-xs text-muted-foreground mb-1'>精确度</div>
              <div className='text-sm font-semibold'>
                {evaluationResult.scoreDetails?.accuracy || 0}%
              </div>
            </div>
          </div>

          <div className='flex flex-wrap gap-2 justify-center mb-6'>
            {evaluationResult.wordDetails?.map((char: any, idx: number) => {
              let bgColor = 'bg-secondary';
              let textColor = 'text-secondary-foreground';
              let label = '';

              if (char.is_correct) {
                bgColor = 'bg-green-500';
                textColor = 'text-white';
              } else if (char.error_type === 'mispronounced') {
                bgColor = 'bg-yellow-500';
                textColor = 'text-white';
                label = '发音偏差';
              } else if (char.error_type === 'missing') {
                bgColor = 'bg-red-500';
                textColor = 'text-white';
                label = '漏读';
              } else if (char.error_type) {
                bgColor = 'bg-red-500';
                textColor = 'text-white';
                label = '错读';
              }

              return (
                <div key={idx} className='flex flex-col items-center gap-1'>
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold shadow-sm ${bgColor} ${textColor} transition-all hover:scale-105`}
                  >
                    {char.content}
                  </div>
                  {label && <span className='text-[10px] text-red-500 font-medium'>{label}</span>}
                </div>
              );
            })}
          </div>

          <div className='flex gap-3'>
            <Button
              onClick={handleRetry}
              variant='outline'
              className='flex-1 rounded-lg h-10 border-primary/20 hover:bg-primary/5'
            >
              重新录音
            </Button>
            <Button
              onClick={handleNextWord}
              className={`flex-1 rounded-lg h-10 ${
                evaluationResult.isCorrect
                  ? 'bg-primary hover:bg-primary/90'
                  : 'bg-muted-foreground hover:bg-muted-foreground/90'
              }`}
            >
              {evaluationResult.isCorrect ? (isLastWord ? '完成练习' : '下一词') : '跳过并继续'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PronunciationCard;
