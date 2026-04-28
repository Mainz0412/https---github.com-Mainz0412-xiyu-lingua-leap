'use client';

import { Badge } from '../../components/ui/badge';
import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '../../components/ui/avatar';
import { Trophy, RotateCcw, Home, Bot } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store';

interface Player {
  id: string;
  name: string;
  avatar?: string;
  score: number;
  isBot?: boolean;
}

export default function LanguageShowdownResultsPage() {
  const params = useParams();
  const [sortedPlayers, setSortedPlayers] = useState<Player[]>([]);
  const { userState } = useAuthStore();

  useEffect(() => {
    const resultsData = localStorage.getItem(
      `languageShowdownResults-${params.gameId}`
    );
    if (resultsData) {
      try {
        setSortedPlayers(JSON.parse(resultsData));
      } catch (e) {
        console.error('Failed to parse results data', e);
        setSortedPlayers([]);
      }
    } else {
      // Fallback for direct navigation
      setSortedPlayers(
        [
          {
            id: '1',
            name:
              userState.isLoggedIn && userState.username
                ? userState.username
                : '西西',
            avatar: userState.isLoggedIn ? userState.avatar : undefined,
            score: 120,
          },
          {
            id: '2',
            name: '芋头',
            score: 90,
            isBot: true,
          },
          {
            id: '3',
            name: '机器人A',
            score: 75,
            isBot: true,
          },
        ].sort((a, b) => b.score - a.score)
      );
    }
  }, [
    params.gameId,
    userState.username,
    userState.avatar,
    userState.isLoggedIn,
  ]);

  if (sortedPlayers.length === 0) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        加载结果中...
      </div>
    );
  }

  const winner = sortedPlayers[0];

  return (
    <div className='min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 dark:from-slate-900 dark:to-slate-800 p-4'>
      <Card className='w-full max-w-lg shadow-2xl text-center'>
        <CardHeader className='bg-gradient-to-r from-orange-500 to-amber-500 rounded-t-lg p-8'>
          <Trophy className='h-20 w-20 text-white mx-auto mb-4' />
          <CardTitle className='text-4xl font-bold text-white'>
            游戏结束！
          </CardTitle>
          {winner && (
            <CardDescription className='text-xl text-orange-100 mt-2'>
              恭喜 <strong className='text-white'>{winner.name}</strong>{' '}
              获得了胜利！
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className='p-6 space-y-6'>
          <h3 className='text-xl font-semibold text-slate-700 dark:text-slate-200'>
            最终排名
          </h3>
          <div className='space-y-3'>
            {sortedPlayers.map((player, index) => (
              <div
                key={player.id}
                className={`flex items-center p-3 rounded-lg border ${
                  index === 0
                    ? 'bg-amber-100 dark:bg-amber-800 border-amber-400'
                    : 'bg-slate-50 dark:bg-slate-800'
                }`}
              >
                <span
                  className={`text-2xl font-bold w-10 ${
                    index === 0
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-500'
                  }`}
                >
                  {index + 1}
                </span>
                <Avatar className='h-12 w-12 mx-3'>
                  {player.avatar && (
                    <AvatarImage src={player.avatar} alt={player.name} />
                  )}
                  <AvatarFallback>
                    {player.isBot && player.name !== '西瓜' ? (
                      <Bot className='h-5 w-5' />
                    ) : (
                      player.name.substring(0, 1)
                    )}
                  </AvatarFallback>
                </Avatar>
                <div className='flex-1 text-left'>
                  <p
                    className={`font-medium text-lg ${
                      index === 0
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {player.name}{' '}
                    {player.isBot && player.name !== '西瓜' && '(Bot)'}
                  </p>
                </div>
                <Badge
                  variant={index === 0 ? 'default' : 'secondary'}
                  className={`text-lg px-3 py-1 ${
                    index === 0 ? 'bg-amber-500 text-white' : ''
                  }`}
                >
                  {player.score}分
                </Badge>
              </div>
            ))}
          </div>
          <div className='flex flex-col sm:flex-row gap-3 pt-4'>
            <Button
              size='lg'
              asChild
              className='flex-1 bg-orange-500 hover:bg-orange-600'
            >
              <Link to={`/games/duel/lobby/new`}>
                <RotateCcw className='mr-2 h-5 w-5' /> 再玩一局
              </Link>
            </Button>
            <Button size='lg' variant='outline' asChild className='flex-1'>
              <Link to='/games'>
                <Home className='mr-2 h-5 w-5' /> 返回游戏中心
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
