import * as React from 'react';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAppState } from '../hooks/useAppState';
import LevelSelector from '../components/LevelSelector';
import PronunciationCard from '../components/PronunciationCard';
import { ProficiencyLevel, PronunciationWord } from '../types';
import { apiService } from '../api';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Award, Star, CircleCheck } from 'lucide-react';
import { formatTime } from '../utils/formatTime';
import SiteLayout from '@/components/SiteLayout';
import PracticeScoreDisplay, {
  ScoreData,
} from '@/components/PracticeScoreDisplay';
import { useTranslation } from '@/lib/i18n/utils'; // 修正导入语法
import GlobalLoadingIndicator from '@/components/GlobalLoadingIndicator'; // 新增导入

const DIGITAL_HUMAN_SPEAKING_DURATION = 3000;
const RECORDER_READY_CHECK_DELAY = 100;
const SCORE_ANIMATION_DELAY = 100;
const NEXT_WORD_DELAY = 1500;
const DIGITAL_HUMAN_NEXT_WORD_DURATION = 2000;
const RETRY_WORD_DELAY = 1500;
const DIGITAL_HUMAN_RETRY_WORD_DURATION = 2000;

const HundredWordsPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    proficiencyLevel,
    setProficiencyLevel,
    digitalHumanMessage,
    setDigitalHumanMessage,
    setDigitalHumanSpeaking,
    getRecorderInstance,
    recorderInitializing,
  } = useAppState();

  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [filteredWords, setFilteredWords] = useState<PronunciationWord[]>([]);
  const [score, setScore] = useState(0);
  const [wordScores, setWordScores] = useState<number[]>([]);
  const [practiceStarted, setPracticeStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const { toast } = useToast();
  const [showScoreDisplay, setShowScoreDisplay] = useState(false);
  const [currentScoreData, setCurrentScoreData] = useState<ScoreData | null>(
    null
  );
  const [animateScore, setAnimateScore] = useState(false);

  useEffect(() => {
    // Set welcome message
    setDigitalHumanMessage(t('pronunciation.welcomeMessage'));
    setDigitalHumanSpeaking(true);

    setTimeout(() => {
      setDigitalHumanSpeaking(false);
    }, DIGITAL_HUMAN_SPEAKING_DURATION);
  }, [setDigitalHumanMessage, setDigitalHumanSpeaking, t]);

  // 移除录音器状态监听的useEffect，因为现在是按需初始化
  // 录音器状态将在用户实际需要时处理

  useEffect(() => {
    const fetchWords = async () => {
      try {
        setLoading(true);
        const words = await apiService.getPronunciationWords(proficiencyLevel);
        if (words && words.length > 0) {
          setFilteredWords(words);
          setCurrentWordIndex(0);
          setPracticeStarted(false);
          setScore(0);
          setWordScores([]);
        } else {
          setFilteredWords([]);
          setCurrentWordIndex(0);
          setPracticeStarted(false);
          setScore(0);
          toast({
            title: t('pronunciation.errors.noVocabulary'),
            description: t('pronunciation.errors.noVocabularyDescription'),
            variant: 'default',
            duration: 3000,
          });
        }
      } catch (error) {
        console.error('获取词汇数据失败:', error);
        setFilteredWords([]);
        toast({
          title: t('pronunciation.errors.dataLoadError'),
          description: t('pronunciation.errors.dataLoadErrorDescription'),
          variant: 'destructive',
          duration: 3000,
        });
      } finally {
        setLoading(false);
      }
    };

    if (proficiencyLevel) {
      fetchWords();
    }
  }, [proficiencyLevel, toast, t]);

  const handleLevelSelect = (level: ProficiencyLevel) => {
    setProficiencyLevel(level);
  };

  useEffect(() => {
    let timer: NodeJS.Timeout | undefined;
    if (practiceStarted && startTime !== null && !showScoreDisplay) {
      timer = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [practiceStarted, startTime, showScoreDisplay]);

  const handleStartPractice = () => {
    if (filteredWords.length === 0) {
      toast({
        title: t('pronunciation.errors.cannotStartPractice'),
        description: t('pronunciation.errors.cannotStartPracticeDescription'),
        variant: 'default',
        duration: 3000,
      });
      setDigitalHumanMessage(t('pronunciation.noVocabularyAvailable'));
      setDigitalHumanSpeaking(true);
      setTimeout(
        () => setDigitalHumanSpeaking(false),
        DIGITAL_HUMAN_SPEAKING_DURATION
      );
      return;
    }

    // 移除录音器预检查，因为现在是按需初始化
    // 录音器将在PronunciationCard中首次使用时初始化

    // 直接开始练习
    setPracticeStarted(true);
    setElapsedTime(0);
    setStartTime(Date.now());
    setDigitalHumanMessage(
      t('pronunciation.startPracticeWord').replace(
        '{word}',
        filteredWords[0]?.chinese || ''
      )
    );
    setDigitalHumanSpeaking(true);

    setTimeout(() => {
      setDigitalHumanSpeaking(false);
    }, DIGITAL_HUMAN_SPEAKING_DURATION);
  };

  const finishPractice = useCallback(async () => {
    if (startTime === null) return;

    const completionTime = Math.floor((Date.now() - startTime) / 1000);
    let scorePayload: ScoreData;

    try {
      // const sessionId = `pronunciation_${Date.now()}`;
      // // Assuming getSessionScore might not be relevant if score is already tracked locally
      // // Or, it might fetch other details like streak, xp, etc.
      // // For now, we'll keep it but use the local `score` for `totalCorrect`.
      // const scoreDetails = await apiService.getSessionScore(sessionId);

      const averageScoreFromWords = wordScores.length > 0 
        ? Math.round(wordScores.reduce((a, b) => a + b, 0) / wordScores.length)
        : Math.round((score / filteredWords.length) * 100 || 0);

      scorePayload = {
        moduleType: 'pronunciation',
        moduleTitle: '百字斩',
        totalCorrect: score,
        totalQuestions: filteredWords.length,
        accuracy: averageScoreFromWords,
        completionTime: completionTime,
        xpEarned: score * 10,
      };
    } catch (error) {
      console.error('获取得分详情失败:', error);
      toast({
        title: '获取详细评分失败',
        description: '将显示基础评分信息。',
        variant: 'default',
        duration: 3000,
      });
      const averageScoreFromWords = wordScores.length > 0 
        ? Math.round(wordScores.reduce((a, b) => a + b, 0) / wordScores.length)
        : Math.round((score / filteredWords.length) * 100 || 0);

      scorePayload = {
        moduleType: 'pronunciation',
        moduleTitle: '百字斩',
        totalCorrect: score,
        totalQuestions: filteredWords.length,
        accuracy: averageScoreFromWords,
        completionTime: completionTime,
        xpEarned: score * 10,
      };
    }
    setCurrentScoreData(scorePayload);
    setShowScoreDisplay(true);
    setAnimateScore(false); // Reset animation state
    setTimeout(() => setAnimateScore(true), SCORE_ANIMATION_DELAY); // Trigger animation

    setDigitalHumanMessage(
      t('pronunciation.practiceComplete')
        .replace('{correct}', scorePayload.totalCorrect.toString())
        .replace('{total}', scorePayload.totalQuestions.toString())
    );
    setDigitalHumanSpeaking(true);
    setTimeout(
      () => setDigitalHumanSpeaking(false),
      DIGITAL_HUMAN_SPEAKING_DURATION
    );
  }, [
    startTime,
    score,
    wordScores,
    filteredWords,
    toast,
    setDigitalHumanMessage,
    setDigitalHumanSpeaking,
    setCurrentScoreData,
    setShowScoreDisplay,
    setAnimateScore,
    t,
  ]);

  const handleReturnToPracticeSelection = () => {
    setShowScoreDisplay(false);
    setCurrentScoreData(null);
    setPracticeStarted(false);
    setCurrentWordIndex(0);
    setScore(0);
    setWordScores([]);
    setStartTime(null);
    setElapsedTime(0);
    // proficiencyLevel is kept so user can retry same level or change
    // Recorder instance is NOT destroyed here to allow reuse within the session.
    // It will be destroyed when the HundredWordsPage component unmounts.

    setDigitalHumanMessage(t('pronunciation.welcomeBack'));
    setDigitalHumanSpeaking(true);
    setTimeout(
      () => setDigitalHumanSpeaking(false),
      DIGITAL_HUMAN_SPEAKING_DURATION
    );
  };

  const handleCorrectPronunciation = useCallback((wordScore: number) => {
    const newScore = score + 1;
    setScore(newScore);
    setWordScores(prev => [...prev, wordScore]);

    // 记录学习进度
    apiService.recordProgress(
      'pronunciation',
      filteredWords[currentWordIndex].id,
      {
        isCorrect: true,
        attemptCount: 1,
      }
    );

    if (currentWordIndex + 1 < filteredWords.length) {
      setCurrentWordIndex(prev => prev + 1);
      
      setDigitalHumanMessage(
        t('pronunciation.nextWord').replace(
          '{word}',
          filteredWords[currentWordIndex + 1]?.chinese || ''
        )
      );
      setDigitalHumanSpeaking(true);

      setTimeout(() => {
        setDigitalHumanSpeaking(false);
      }, DIGITAL_HUMAN_NEXT_WORD_DURATION);
    } else {
      // This is the last word, and it was answered correctly.
      // Update index to filteredWords.length to allow UI to render n/n progress.
      // The useEffect below will handle calling finishPractice.
      setCurrentWordIndex(filteredWords.length);
    }
  }, [
    score,
    filteredWords,
    currentWordIndex,
    setDigitalHumanMessage,
    setDigitalHumanSpeaking,
    t,
  ]);

  // useEffect to handle finishing practice after currentWordIndex is set to filteredWords.length
  useEffect(() => {
    if (
      currentWordIndex === filteredWords.length &&
      practiceStarted &&
      !showScoreDisplay &&
      filteredWords.length > 0 // Ensure there are words to practice
    ) {
      finishPractice();
    }
  }, [
    currentWordIndex,
    practiceStarted,
    showScoreDisplay,
    filteredWords.length,
    finishPractice,
  ]);

  const handleIncorrectPronunciation = useCallback((wordScore: number) => {
    setWordScores(prev => [...prev, wordScore]);
    // 记录学习进度
    apiService.recordProgress(
      'pronunciation',
      filteredWords[currentWordIndex].id,
      {
        isCorrect: false,
        attemptCount: 1,
      }
    );

    // Simply set the message, no delay needed as user stays on same word
    setDigitalHumanMessage(
      t('pronunciation.retryWord').replace(
        '{word}',
        filteredWords[currentWordIndex]?.chinese || ''
      )
    );
    setDigitalHumanSpeaking(true);

    setTimeout(() => {
      setDigitalHumanSpeaking(false);
    }, DIGITAL_HUMAN_RETRY_WORD_DURATION);
  }, [
    filteredWords,
    currentWordIndex,
    setDigitalHumanMessage,
    setDigitalHumanSpeaking,
    t,
  ]);

  return (
    <SiteLayout>
      {/* 在 SiteLayout 内部渲染 GlobalLoadingIndicator，并根据 recorderInitializing 状态传递 isLoading */}
      <GlobalLoadingIndicator isLoading={recorderInitializing} />
      <div className='pronunciation-page max-w-4xl mx-auto'>
        {/* 1. 主标题: 仅在非计分板视图时显示 */}
        {!showScoreDisplay && (
          <h1 className='text-3xl font-bold mb-8 text-center text-foreground'>
            {t('pronunciation.title')}
          </h1>
        )}

        {/* 移除 recorderInitializing 时的加载动画，因为现在使用 GlobalLoadingIndicator */}
        {!practiceStarted ? (
          // 2. 级别选择器和开始按钮 (未开始练习时)
          <div className='mb-8'>
            <LevelSelector onLevelSelect={handleLevelSelect} />
            {loading ? (
              <div className='mt-8 text-center flex flex-col items-center'>
                <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
                <p className='mt-2 text-foreground'>
                  {t('pronunciation.loadingVocabulary')}
                </p>
              </div>
            ) : (
              <>
                {filteredWords.length > 0 && proficiencyLevel && (
                  <div className='mt-8 text-center'>
                    <p className='mb-4'>
                      已为您准备了 {filteredWords.length} 个{' '}
                      {proficiencyLevel === 'beginner'
                        ? '初级'
                        : proficiencyLevel === 'hsk1-2'
                          ? 'HSK 1-2级'
                          : proficiencyLevel === 'hsk3-4'
                            ? 'HSK 3-4级'
                            : proficiencyLevel === 'hsk5-6'
                              ? 'HSK 5-6级'
                              : '高级'}{' '}
                      词语练习
                    </p>
                    <button
                      className='xiyu-button xiyu-button-primary'
                      onClick={handleStartPractice}
                      disabled={loading} // Disable button when loading (though it's hidden by loader)
                    >
                      {t('pronunciation.startPractice')}
                    </button>
                  </div>
                )}
                {filteredWords.length === 0 &&
                  proficiencyLevel &&
                  !loading && ( // Ensure !loading is checked here as well
                    <div className='mt-8 text-center'>
                      <p className='text-muted-foreground'>
                        {t('pronunciation.noVocabularyForLevel')}
                      </p>
                    </div>
                  )}
              </>
            )}
          </div>
        ) : (
          // 3. 练习中或显示分数
          <div className='practice-area'>
            {/* 3.1 进度条: 始终显示 (如果 practiceStarted 和 filteredWords.length > 0) */}
            {practiceStarted && filteredWords.length > 0 && (
              <div className='progress-bar mb-8'>
                <div className='flex justify-between items-center mb-2'>
                  <span>{t('pronunciation.progress')}</span>
                  <div className='flex space-x-4 items-center'>
                    <span>{formatTime(elapsedTime)}</span>
                    <span>
                      {showScoreDisplay
                        ? filteredWords.length
                        : currentWordIndex}{' '}
                      / {filteredWords.length}
                    </span>
                  </div>
                </div>
                <div className='w-full h-2 bg-muted rounded-full'>
                  <div
                    className='h-2 bg-primary rounded-full transition-all'
                    style={{
                      width: `${
                        showScoreDisplay
                          ? 100
                          : filteredWords.length > 0
                            ? (currentWordIndex / filteredWords.length) * 100
                            : 0
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            )}

            {/* 3.2 内容区域: PronunciationCard 或 PracticeScoreDisplay */}
            {
              showScoreDisplay && currentScoreData ? (
                <PracticeScoreDisplay
                  scoreData={currentScoreData}
                  onReturn={handleReturnToPracticeSelection}
                  animateScore={animateScore}
                />
              ) : currentWordIndex < filteredWords.length &&
                filteredWords.length > 0 ? (
                // PronunciationCard: 仅在练习中 (currentWordIndex < total) 且未显示分数时显示
                <PronunciationCard
                  key={filteredWords[currentWordIndex].id}
                  word={filteredWords[currentWordIndex]}
                  onCorrect={handleCorrectPronunciation}
                  onIncorrect={handleIncorrectPronunciation}
                  isLastWord={currentWordIndex === filteredWords.length - 1}
                />
              ) : null /* 当 currentWordIndex === filteredWords.length 且 !showScoreDisplay (n/n 状态)，不显示卡片 */
            }

            {/* 当前得分: 仅在练习中 (currentWordIndex < total) 且未显示分数时显示 */}
            {!showScoreDisplay &&
              currentWordIndex < filteredWords.length &&
              filteredWords.length > 0 && (
                <div className='score-display mt-8 text-center'>
                  <p className='text-lg font-medium'>
                    {t('pronunciation.currentScore')}{' '}
                    <span className='text-primary'>{score}</span> /{' '}
                    {filteredWords.length}
                  </p>
                </div>
              )}
          </div>
        )}
      </div>
    </SiteLayout>
  );
};

export default HundredWordsPage;
