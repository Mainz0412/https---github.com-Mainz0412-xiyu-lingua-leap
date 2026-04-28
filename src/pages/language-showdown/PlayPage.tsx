'use client';

import { useState, useEffect, useCallback } from 'react';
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
import { ArrowLeft, Mic, Loader2, Info, Bot } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAudioStore } from '../../stores/audio.store';
import { useAuthStore } from '../../stores/auth.store';
import { AudioRecorder } from '../../utils/audioRecorder';

const MAX_ROUNDS = 5;

interface Player {
  id: string;
  name: string;
  avatar?: string;
  score: number;
  isBot?: boolean;
  isMe?: boolean;
  isHost?: boolean;
  // New fields for ccpp logic
  audioData?: Blob;
  pronunciationScore?: number;
  isFastest?: boolean;
}

type GameState =
  | 'loading'
  | 'waiting_for_players'
  | 'ready_to_start'
  | 'countdown'
  | 'recording'
  | 'judging'
  | 'results'
  | 'game_over';

export default function LanguageShowdownPlayPage() {
  const navigate = useNavigate();
  const params = useParams();
  const { userState } = useAuthStore();
  const [players, setPlayers] = useState<Player[]>([]);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [gameState, setGameState] = useState<GameState>('loading');
  const [round, setRound] = useState(1);
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [gameLog, setGameLog] = useState<string[]>([]);
  const [sentence, setSentence] = useState('床前明月光，疑是地上霜。');

  const { getRecorderInstance } = useAudioStore();
  const [recorder, setRecorder] = useState<AudioRecorder | null>(null);
  const [recorderError, setRecorderError] = useState<string | null>(null);

  const initializeDefaultPlayers = useCallback(() => {
    const defaultP: Player[] = [
      {
        id: '1',
        name:
          userState.isLoggedIn && userState.username
            ? userState.username
            : '西西',
        avatar: userState.isLoggedIn ? userState.avatar : undefined,
        score: 0,
        isMe: true,
        isHost: true,
      },
      {
        id: '2',
        name: '西瓜',
        score: 0,
        isBot: true,
        isMe: false,
      },
      {
        id: '3',
        name: '机器人A',
        score: 0,
        isBot: true,
        isMe: false,
      },
    ];
    setPlayers(defaultP);
    setMyPlayerId('1');
    setGameState('ready_to_start');
  }, [userState.username, userState.avatar, userState.isLoggedIn]);

  useEffect(() => {
    getRecorderInstance().then(instance => {
      if (instance) {
        setRecorder(instance);
      } else {
        setRecorderError('无法初始化录音设备。请检查浏览器权限。');
      }
    });
  }, [getRecorderInstance]);

  useEffect(() => {
    initializeDefaultPlayers();
    addLog('欢迎来到同步朗读挑战！');
  }, [initializeDefaultPlayers]);

  const me = players.find(p => p.id === myPlayerId);

  const addLog = useCallback((message: string) => {
    setGameLog(prev => [message, ...prev.slice(0, 4)]);
  }, []);

  const handleStartRound = useCallback(async () => {
    if (!recorder) {
      setRecorderError('录音设备尚未准备好。');
      addLog('错误：录音设备未就绪');
      return;
    }
    setGameState('countdown');
    addLog('游戏即将开始...');

    let countdownVal = 3;
    setCountdown(countdownVal);
    const countdownTimer = setInterval(() => {
      countdownVal -= 1;
      setCountdown(countdownVal);
      if (countdownVal > 0) {
        addLog(`${countdownVal}...`);
      } else {
        clearInterval(countdownTimer);
        setGameState('recording');
        addLog('开始朗读！');
        recorder.startRecording({ maxDuration: 5000 });
        setIsRecording(true);
      }
    }, 1000);
  }, [recorder, addLog]);

  const handleRecordingComplete = useCallback(async () => {
    if (!recorder) return;

    const audioBlob = await recorder.stopRecording();
    setIsRecording(false);
    addLog('录音结束，正在评判...');
    setGameState('judging');

    // Simulate ccpp processing
    setTimeout(() => {
      const fastestPlayerIndex = Math.floor(Math.random() * players.length);
      const updatedPlayers = players.map((p, index) => {
        const pronunciationScore = Math.floor(Math.random() * 31) + 70; // 70-100
        const finalScore = p.score + pronunciationScore;
        return {
          ...p,
          pronunciationScore,
          score: finalScore,
          isFastest: index === fastestPlayerIndex,
        };
      });

      setPlayers(updatedPlayers);
      const fastestPlayer = updatedPlayers[fastestPlayerIndex];
      addLog(
        `评判完成！${fastestPlayer.name} 抢答成功！各玩家得分已更新。`
      );
      setGameState('results');
    }, 2000);
  }, [recorder, players, addLog]);

  const handleNextRound = useCallback(() => {
    const gameIsOver = round + 1 > MAX_ROUNDS;
    if (gameIsOver) {
      setGameState('game_over');
      addLog('游戏结束!');
      localStorage.setItem(
        `languageShowdownResults-${params.gameId}`,
        JSON.stringify(players.sort((a, b) => b.score - a.score))
      );
    } else {
      setRound(prev => prev + 1);
      setPlayers(
        players.map(p => ({
          ...p,
          pronunciationScore: undefined,
          isFastest: false,
        }))
      );
      setGameState('ready_to_start');
      addLog(`第 ${round + 1} 回合准备开始!`);
    }
  }, [round, players, params.gameId, addLog]);

  useEffect(() => {
    if (gameState === 'recording' && isRecording) {
      const timer = setTimeout(() => {
        handleRecordingComplete();
      }, 5000); // Corresponds to maxDuration
      return () => clearTimeout(timer);
    }
  }, [gameState, isRecording, handleRecordingComplete]);

  if (gameState === 'loading') {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <Loader2 className='h-12 w-12 animate-spin text-orange-500' />{' '}
        <p className='ml-4 text-xl'>正在加载游戏...</p>
      </div>
    );
  }

  if (gameState === 'game_over') {
    navigate(`/games/duel/results/${params.gameId}`, { replace: true });
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <Loader2 className='h-12 w-12 animate-spin text-orange-500' />{' '}
        <p className='ml-4 text-xl'>正在前往结算页面...</p>
      </div>
    );
  }

  if (!me) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <Loader2 className='h-12 w-12 animate-spin text-orange-500' />{' '}
        <p className='ml-4 text-xl'>正在加载您的信息...</p>
      </div>
    );
  }

  return (
    <div className='max-w-5xl mx-auto space-y-6 p-4'>
      <Button variant='ghost' asChild className='mb-2'>
        <Link to='/games'>
          <ArrowLeft className='mr-2 h-4 w-4' />
          退出游戏
        </Link>
      </Button>

      <Card className='shadow-lg bg-gradient-to-r from-orange-500 to-amber-500 text-white'>
        <CardHeader>
          <div className='flex justify-between items-center'>
            <CardTitle className='text-2xl'>
              同步朗读挑战 - 第 {round}/{MAX_ROUNDS} 回合
            </CardTitle>
            <Badge
              variant='secondary'
              className='text-base px-3 py-1 bg-white/20 backdrop-blur-sm'
            >
              总分: {me?.score || 0}
            </Badge>
          </div>
          <CardDescription className='text-orange-100'>
            根据提示词朗读，比拼发音和速度！
          </CardDescription>
        </CardHeader>
      </Card>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <div className='md:col-span-1 space-y-3'>
          <h3 className='text-xl font-semibold text-slate-700 dark:text-slate-200'>
            玩家积分榜
          </h3>
          {players
            .sort((a, b) => b.score - a.score)
            .map(player => (
              <Card
                key={player.id}
                className={`transition-all duration-300 ${isRecording ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'} ${player.isFastest ? 'border-2 border-amber-400 shadow-amber-300/50' : ''}`}
              >
                <CardContent className='p-3 flex items-center justify-between'>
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
                      <p
                        className={`font-medium ${player.id === myPlayerId ? 'text-orange-600 dark:text-orange-400' : ''}`}
                      >
                        {player.name}{' '}
                        {player.isBot && player.name !== '西瓜' && '(Bot)'}
                      </p>
                      <p className='text-xs text-muted-foreground'>
                        总分: {player.score}
                      </p>
                    </div>
                  </div>
                  <div className='text-right'>
                    {player.pronunciationScore && (
                      <p className='text-sm font-semibold text-green-600'>
                        +{player.pronunciationScore}
                      </p>
                    )}
                    {player.isFastest && (
                      <Badge variant='destructive'>最快</Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>

        <div className='md:col-span-2 space-y-6'>
          <Card className='shadow-xl'>
            <CardHeader>
              <CardTitle>请朗读以下句子</CardTitle>
              <CardDescription>{sentence}</CardDescription>
            </CardHeader>
            <CardContent className='text-center space-y-4'>
              {gameState === 'ready_to_start' && me?.isHost && (
                <Button
                  onClick={handleStartRound}
                  size='lg'
                  className='bg-orange-500 hover:bg-orange-600'
                >
                  开始本回合
                </Button>
              )}
              {gameState === 'ready_to_start' && !me?.isHost && (
                <div className='p-6 text-center'>
                  <Loader2 className='h-8 w-8 animate-spin text-orange-500 mx-auto mb-3' />
                  <p className='text-lg'>等待房主开始...</p>
                </div>
              )}
              {gameState === 'countdown' && (
                <div className='p-6 text-center'>
                  <p className='text-6xl font-bold animate-ping'>{countdown}</p>
                </div>
              )}
              {gameState === 'recording' && (
                <div>
                  <Button
                    size='lg'
                    disabled
                    className='w-24 h-24 rounded-full bg-red-500 animate-pulse'
                  >
                    <Mic className='h-10 w-10' />
                  </Button>
                  <p className='text-sm text-muted-foreground mt-2'>
                    正在录音...
                  </p>
                </div>
              )}
              {gameState === 'judging' && (
                <div className='p-10 text-center'>
                  <Loader2 className='h-12 w-12 animate-spin text-orange-500 mx-auto mb-4' />
                  <p className='text-xl'>正在评判...</p>
                </div>
              )}
              {gameState === 'results' && (
                <div className='p-6 text-center'>
                  <h3 className='text-xl font-semibold mb-4'>本回合结果</h3>
                  <Button
                    onClick={handleNextRound}
                    className='bg-orange-500 hover:bg-orange-600'
                  >
                    {round === MAX_ROUNDS
                      ? '查看最终结果'
                      : '准备下一回合'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='text-base flex items-center'>
                <Info className='mr-2 h-4 w-4' />
                游戏日志
              </CardTitle>
            </CardHeader>
            <CardContent className='text-sm text-muted-foreground space-y-1 max-h-32 overflow-y-auto'>
              {gameLog.length === 0 && <p>游戏即将开始...</p>}
              {gameLog.map((log, index) => (
                <p key={index}>{log}</p>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
