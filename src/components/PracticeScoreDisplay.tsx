import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Trophy, Award, Star, CircleCheck } from 'lucide-react';
import { formatTime } from '../utils/formatTime';
import { useTranslation } from '@/lib/i18n/utils';

// Define the score data structure, similar to ScorePage
export interface ScoreData {
  moduleType: string;
  totalCorrect: number;
  totalQuestions: number;
  accuracy: number;
  completionTime: number;
  details?: {
    pronunciationScore?: number;
    toneScore?: number;
    fluencyScore?: number;
  };
  nextLevelProgress?: number;
  streakDays?: number;
  xpEarned?: number;
  moduleTitle?: string;
}

const PracticeScoreDisplay: React.FC<{
  scoreData: ScoreData | null;
  onReturn: () => void;
  animateScore: boolean;
}> = ({ scoreData: sData, onReturn, animateScore }) => {
  const { t } = useTranslation();

  // Helper function to get score message for PracticeScoreDisplay
  const getScoreMessage = (sData: ScoreData | null) => {
    if (!sData) return '';
    const percentage =
      sData.totalQuestions > 0
        ? (sData.totalCorrect / sData.totalQuestions) * 100
        : 0;
    if (percentage >= 90)
      return t('pronunciation.scoreDisplay.messages.excellent');
    if (percentage >= 70) return t('pronunciation.scoreDisplay.messages.good');
    if (percentage >= 50) return t('pronunciation.scoreDisplay.messages.fair');
    return t('pronunciation.scoreDisplay.messages.needsImprovement');
  };
  // Helper function to render stars for PracticeScoreDisplay
  const renderStars = (sData: ScoreData | null) => {
    if (!sData) return null;
    const percentage =
      sData.totalQuestions > 0
        ? (sData.totalCorrect / sData.totalQuestions) * 100
        : 0;
    const starCount = Math.round(percentage / 20); // 0-5 stars

    return (
      <div className='flex justify-center space-x-2'>
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={32}
            className={`${
              i < starCount
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-muted-foreground'
            }
                        ${animateScore ? 'animate-scale-in' : 'opacity-0'}`}
            style={{ animationDelay: `${i * 150 + 300}ms` }}
          />
        ))}
      </div>
    );
  };

  if (!sData) {
    return (
      <div className='text-center py-12'>
        <p className='text-xl text-muted-foreground'>
          {t('pronunciation.scoreDisplay.noDataFound')}
        </p>
        <Button onClick={onReturn} className='mt-4'>
          {t('pronunciation.returnToPracticeSelection')}
        </Button>
      </div>
    );
  }

  return (
    <div className='score-display-container max-w-4xl mx-auto px-4 py-8'>
      <h1 className='text-3xl font-bold mb-8 text-center text-foreground'>
        {t('pronunciation.practiceResults')}
      </h1>
      <div className='results-container space-y-8'>
        <Card className='overflow-hidden border-2 border-primary shadow-lg'>
          <CardHeader className='bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-center py-6'>
            <div className='flex justify-center mb-2'>
              <Trophy
                size={48}
                className={`text-yellow-300 ${
                  animateScore ? 'animate-scale-in' : 'opacity-0'
                }`}
              />
            </div>
            <CardTitle className='text-2xl font-bold'>
              {sData.moduleTitle || t('pronunciation.scoreDisplay.moduleTitle')}
            </CardTitle>
            <p className='mt-2 text-white/90'>{getScoreMessage(sData)}</p>
          </CardHeader>
          <CardContent className='pt-6 pb-4'>
            <div className='text-center mb-6'>
              <div className='mb-2'>{renderStars(sData)}</div>
              <div className='text-4xl font-bold mb-1 flex items-center justify-center'>
                <span
                  className={animateScore ? 'animate-fade-in' : 'opacity-0'}
                  style={{ animationDelay: '150ms' }}
                >
                  {sData.totalCorrect}
                </span>
                <span className='mx-2'>/</span>
                <span>{sData.totalQuestions}</span>
              </div>
              <p className='text-muted-foreground'>
                {t('pronunciation.scoreDisplay.score')}
              </p>
            </div>
            <div className='grid grid-cols-2 gap-4 mb-6'>
              <div className='text-center'>
                <div className='text-2xl font-semibold mb-1'>
                  {sData.accuracy}%
                </div>
                <p className='text-muted-foreground'>
                  {t('pronunciation.scoreDisplay.accuracy')}
                </p>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-semibold mb-1'>
                  {formatTime(sData.completionTime)}
                </div>
                <p className='text-muted-foreground'>
                  {t('pronunciation.scoreDisplay.completionTime')}
                </p>
              </div>
            </div>
            <div className='flex items-center justify-between px-4 py-3 bg-muted rounded-lg mb-6'>
              <div className='flex items-center'>
                <Award className='text-accent mr-2' size={24} />
                <span className='font-medium'>
                  {t('pronunciation.scoreDisplay.xpEarned')}
                </span>
              </div>
              <span className='font-bold text-accent'>
                +{sData.xpEarned || 0} XP
              </span>
            </div>
            {sData.streakDays && (
              <div className='flex items-center justify-between px-4 py-3 bg-muted rounded-lg'>
                <div className='flex items-center'>
                  <Award className='text-orange-500 mr-2' size={24} />
                  <span className='font-medium'>
                    {t('pronunciation.scoreDisplay.streakDays')}
                  </span>
                </div>
                <span className='font-bold text-orange-500'>
                  {sData.streakDays} {t('pronunciation.scoreDisplay.days')}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {sData.details &&
          (sData.details.pronunciationScore ||
            sData.details.toneScore ||
            sData.details.fluencyScore) && (
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-8'>
              {sData.details.pronunciationScore !== undefined && (
                <Card className='border-primary'>
                  <CardContent className='pt-6 pb-4'>
                    <div className='text-center'>
                      <div className='inline-flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 text-blue-500 mb-4'>
                        <CircleCheck size={24} />
                      </div>
                      <h3 className='text-lg font-semibold mb-2'>
                        {t('pronunciation.scoreDisplay.pronunciationScore')}
                      </h3>
                      <div className='text-3xl font-bold text-blue-600 mb-2'>
                        {sData.details.pronunciationScore}%
                      </div>
                      <Progress
                        value={sData.details.pronunciationScore}
                        className='h-2 w-full bg-blue-100'
                      />
                    </div>
                  </CardContent>
                </Card>
              )}
              {sData.details.toneScore !== undefined && (
                <Card className='border-primary'>
                  <CardContent className='pt-6 pb-4'>
                    <div className='text-center'>
                      <div className='inline-flex items-center justify-center h-12 w-12 rounded-full bg-purple-100 text-purple-500 mb-4'>
                        <CircleCheck size={24} />
                      </div>
                      <h3 className='text-lg font-semibold mb-2'>
                        {t('pronunciation.scoreDisplay.toneScore')}
                      </h3>
                      <div className='text-3xl font-bold text-purple-600 mb-2'>
                        {sData.details.toneScore}%
                      </div>
                      <Progress
                        value={sData.details.toneScore}
                        className='h-2 w-full bg-purple-100'
                      />
                    </div>
                  </CardContent>
                </Card>
              )}
              {sData.details.fluencyScore !== undefined && (
                <Card className='border-primary'>
                  <CardContent className='pt-6 pb-4'>
                    <div className='text-center'>
                      <div className='inline-flex items-center justify-center h-12 w-12 rounded-full bg-green-100 text-green-500 mb-4'>
                        <CircleCheck size={24} />
                      </div>
                      <h3 className='text-lg font-semibold mb-2'>
                        {t('pronunciation.scoreDisplay.fluencyScore')}
                      </h3>
                      <div className='text-3xl font-bold text-green-600 mb-2'>
                        {sData.details.fluencyScore}%
                      </div>
                      <Progress
                        value={sData.details.fluencyScore}
                        className='h-2 w-full bg-green-100'
                      />
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

        {sData.nextLevelProgress !== undefined && (
          <Card>
            <CardContent className='pt-6 pb-4'>
              <h3 className='text-lg font-semibold mb-3 text-center'>
                {t('pronunciation.scoreDisplay.nextLevelProgress')}
              </h3>
              <div className='mb-2'>
                <Progress
                  value={sData.nextLevelProgress}
                  className='h-2 w-full'
                />
              </div>
              <p className='text-center text-muted-foreground text-sm'>
                {t('pronunciation.scoreDisplay.nextLevelDescription').replace(
                  '{remaining}',
                  (100 - sData.nextLevelProgress).toString()
                )}
              </p>
            </CardContent>
          </Card>
        )}

        <div className='flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4 mt-8'>
          <Button
            onClick={onReturn}
            className='px-8 py-2 bg-primary hover:bg-primary/80 text-primary-foreground'
          >
            {t('pronunciation.returnToPracticeSelection')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PracticeScoreDisplay;
