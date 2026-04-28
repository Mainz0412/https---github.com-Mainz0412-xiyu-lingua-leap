'use client';

import { CardFooter } from '../../components/ui/card';
import { Label } from '../../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import React, { useState, useEffect } from 'react';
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
import { Badge } from '../../components/ui/badge';
import {
  ArrowLeft,
  CheckCircle,
  Loader2,
  UserPlus,
  Play,
  Bot,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store';

interface Player {
  id: string;
  name: string;
  avatar?: string;
  isReady: boolean;
  isHost: boolean;
  isMe: boolean;
  isBot?: boolean;
  score: number;
}

export default function LanguageShowdownLobbyPage() {
  const navigate = useNavigate();
  const { userState } = useAuthStore();
  const hostPlayer: Player = {
    id: '1',
    name:
      userState.isLoggedIn && userState.username ? userState.username : '西西',
    avatar: userState.isLoggedIn ? userState.avatar : undefined,
    isReady: false,
    isHost: true,
    isMe: true,
    score: 0,
  };
  const [players, setPlayers] = useState<Player[]>([hostPlayer]);
  const [isLoading, setIsLoading] = useState(false);
  const [maxPlayers, setMaxPlayers] = useState(4);

  useEffect(() => {
    setPlayers(prev =>
      prev.map(p =>
        p.isMe && p.isHost
          ? { ...p, name: hostPlayer.name, avatar: hostPlayer.avatar }
          : p
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userState.username, userState.avatar]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPlayers(prev => {
        if (prev.find(p => p.id === 'xigua') || prev.length >= maxPlayers) {
          return prev;
        }
        return [
          ...prev,
          {
            id: 'xigua',
            name: '西瓜',
            isReady: true,
            isHost: false,
            isMe: false,
            isBot: true,
            score: 0,
          },
        ];
      });
    }, 3000);
    return () => clearTimeout(timer);
  }, [maxPlayers]);

  const me = players.find(p => p.isMe);
  const MY_PLAYER_ID = me?.id;

  const handleToggleReady = () => {
    if (!MY_PLAYER_ID) return;
    setPlayers(prevPlayers =>
      prevPlayers.map(p =>
        p.id === MY_PLAYER_ID ? { ...p, isReady: !p.isReady } : p
      )
    );
  };

  const handleAddBot = () => {
    if (players.length >= maxPlayers) return;

    const botNumber = players.filter(p => p.id.startsWith('bot-')).length + 1;
    const botId = `bot-${Date.now().toString().slice(-4)}-${botNumber}`;
    const botName = `机器人${String.fromCharCode(65 + botNumber - 1)}`;
    setPlayers(prev => [
      ...prev,
      {
        id: botId,
        name: botName,
        isReady: true,
        isHost: false,
        isMe: false,
        isBot: true,
        score: 0,
      },
    ]);
  };

  const handleMaxPlayerChange = (value: string) => {
    const newMax = Number.parseInt(value, 10);
    setMaxPlayers(newMax);
    if (players.length > newMax) {
      setPlayers(prev => prev.slice(0, newMax));
    }
  };

  const canStartGame =
    players.every(p => p.isReady) &&
    players.length >= 2 &&
    players.length <= maxPlayers;

  const handleStartGame = () => {
    if (!canStartGame) return;
    setIsLoading(true);

    const gameId = `room-${Date.now().toString().slice(-6)}`;
    localStorage.setItem(
      `showdownPlayers-${gameId}`,
      JSON.stringify(players.map(p => ({ ...p, score: 0 })))
    );
    if (MY_PLAYER_ID) {
      localStorage.setItem(`showdownMyId-${gameId}`, MY_PLAYER_ID);
    }

    setTimeout(() => {
      navigate(`/games/duel/play/${gameId}`);
    }, 1500);
  };

  useEffect(() => {
    const timers = players
      .filter(p => !p.isMe && !p.isHost && !p.isReady && p.isBot)
      .map(playerToReady => {
        return setTimeout(
          () => {
            setPlayers(prev =>
              prev.map(p =>
                p.id === playerToReady.id ? { ...p, isReady: true } : p
              )
            );
          },
          Math.random() * 2000 + 500
        );
      });
    return () => timers.forEach(clearTimeout);
  }, [players]);

  return (
    <div className='max-w-2xl mx-auto space-y-6 p-4'>
      <Button variant='ghost' asChild className='mb-4'>
        <Link to='/games'>
          <ArrowLeft className='mr-2 h-4 w-4' />
          返回游戏中心
        </Link>
      </Button>

      <Card className='shadow-xl'>
        <CardHeader>
          <CardTitle className='text-2xl'>语言对决 - 游戏大厅</CardTitle>
          <CardDescription>创建新房间 - 等待玩家准备就绪...</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          {me?.isHost && (
            <div className='space-y-2'>
              <Label htmlFor='max-players'>房间人数 (包括您自己)</Label>
              <Select
                value={maxPlayers.toString()}
                onValueChange={handleMaxPlayerChange}
              >
                <SelectTrigger id='max-players' className='w-[180px]'>
                  <SelectValue placeholder='选择人数' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='2'>2 人</SelectItem>
                  <SelectItem value='3'>3 人</SelectItem>
                  <SelectItem value='4'>4 人</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <h3 className='font-semibold text-lg'>
            玩家列表 ({players.length}/{maxPlayers})
          </h3>
          <div className='space-y-3 max-h-60 overflow-y-auto'>
            {players.map(player => (
              <div
                key={player.id}
                className='flex items-center justify-between p-3 rounded-lg bg-slate-100 dark:bg-slate-800'
              >
                <div className='flex items-center gap-3'>
                  <Avatar className='h-10 w-10'>
                    {player.avatar && (
                      <AvatarImage src={player.avatar} alt={player.name} />
                    )}
                    <AvatarFallback>
                      {player.isBot && player.name !== '西瓜' ? (
                        <Bot className='h-4 w-4' />
                      ) : (
                        player.name.substring(0, 1)
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className='font-medium'>
                      {player.name}{' '}
                      {player.isHost && (
                        <Badge
                          variant='outline'
                          className='ml-1 text-xs border-amber-500 text-amber-600'
                        >
                          房主
                        </Badge>
                      )}{' '}
                      {player.isMe && '(你)'}{' '}
                      {player.isBot &&
                        player.name !== '西瓜' &&
                        !player.isMe && (
                          <Badge variant='secondary' className='ml-1 text-xs'>
                            Bot
                          </Badge>
                        )}
                    </p>
                  </div>
                </div>
                {player.isReady ? (
                  <Badge
                    variant='default'
                    className='bg-green-500 hover:bg-green-600'
                  >
                    <CheckCircle className='mr-1 h-4 w-4' /> 已准备
                  </Badge>
                ) : (
                  <Badge variant='secondary'>未准备</Badge>
                )}
              </div>
            ))}
          </div>
          {me?.isHost && players.length < maxPlayers && (
            <Button variant='outline' onClick={handleAddBot} className='w-full'>
              <UserPlus className='mr-2 h-4 w-4' /> 添加机器人
            </Button>
          )}
        </CardContent>
        <CardFooter className='flex flex-col sm:flex-row gap-2'>
          <Button
            onClick={handleToggleReady}
            variant={me?.isReady ? 'destructive' : 'default'}
            className='flex-1'
            disabled={!me}
          >
            {me?.isReady ? '取消准备' : '准备好了'}
          </Button>
          {me?.isHost && (
            <Button
              onClick={handleStartGame}
              disabled={!canStartGame || isLoading}
              className='flex-1 bg-orange-500 hover:bg-orange-600'
            >
              {isLoading ? (
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <Play className='mr-2 h-4 w-4' />
              )}
              {isLoading
                ? '正在开始...'
                : `开始游戏 (${players.filter(p => p.isReady).length}/${
                    players.length
                  })`}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
