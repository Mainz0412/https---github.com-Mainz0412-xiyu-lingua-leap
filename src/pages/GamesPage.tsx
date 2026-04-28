import React from 'react';
import SiteLayout from '@/components/SiteLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Gamepad2, Swords, BookOpen, Trophy } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/utils';

const GamesPage: React.FC = () => {
  const { t } = useTranslation();
  const games = [
    {
      id: 'hundred-words',
      title: t('games.list.hundredWords.title'),
      description: t('games.list.hundredWords.description'),
      icon: <BookOpen className='h-8 w-8' />,
      path: '/hundred-words',
      color: 'bg-blue-500',
      available: true,
    },
    {
      id: 'duel',
      title: t('games.list.duel.title'),
      description: t('games.list.duel.description'),
      icon: <Swords className='h-8 w-8' />,
      path: '/games/duel',
      color: 'bg-red-500',
      available: true,
    },
    {
      id: 'pronunciation-challenge',
      title: t('games.list.pronunciationChallenge.title'),
      description: t('games.list.pronunciationChallenge.description'),
      icon: <Trophy className='h-8 w-8' />,
      path: '/pronunciation-challenge',
      color: 'bg-yellow-500',
      available: false,
    },
    {
      id: 'word-puzzle',
      title: t('games.list.wordPuzzle.title'),
      description: t('games.list.wordPuzzle.description'),
      icon: <Gamepad2 className='h-8 w-8' />,
      path: '/word-puzzle',
      color: 'bg-green-500',
      available: false,
    },
  ];

  return (
    <SiteLayout>
      <div className='max-w-4xl mx-auto p-6 space-y-6'>
        <div className='text-center space-y-2'>
          <h1 className='text-3xl font-bold'>{t('games.center.title')}</h1>
          <p className='text-muted-foreground'>{t('games.center.subtitle')}</p>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          {games.map(game => (
            <Card
              key={game.id}
              className={`relative overflow-hidden transition-all duration-200 hover:shadow-lg ${
                game.available
                  ? 'hover:scale-105 cursor-pointer'
                  : 'opacity-60 cursor-not-allowed'
              }`}
            >
              <CardHeader className='pb-3'>
                <div className='flex items-center gap-3'>
                  <div
                    className={`p-3 rounded-lg text-white ${game.color} ${
                      !game.available && 'grayscale'
                    }`}
                  >
                    {game.icon}
                  </div>
                  <div className='flex-1'>
                    <CardTitle className='text-xl'>{game.title}</CardTitle>
                    {!game.available && (
                      <span className='text-sm text-muted-foreground'>
                        {t('games.list.comingSoon')}
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className='space-y-4'>
                <p className='text-muted-foreground'>{game.description}</p>
                {game.available ? (
                  <Button asChild className='w-full'>
                    <Link to={game.path}>{t('games.list.startGame')}</Link>
                  </Button>
                ) : (
                  <Button disabled className='w-full'>
                    {t('games.list.comingSoonButton')}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='bg-muted/50 rounded-lg p-6 text-center space-y-3'>
          <h2 className='text-xl font-semibold'>
            {t('games.center.studyTips.title')}
          </h2>
          <p className='text-muted-foreground max-w-2xl mx-auto'>
            {t('games.center.studyTips.description')}
          </p>
        </div>
      </div>
    </SiteLayout>
  );
};

export default GamesPage;
