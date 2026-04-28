import React, { useState, useRef, useEffect, useCallback } from 'react';
import SiteLayout from '@/components/SiteLayout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Send, Sparkles, MessageCircle, Mic, Square } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AudioRecorder } from '@/utils/audioRecorder';
import { chat } from '@/api/ai';

interface ConversationTurn {
  id: string;
  speaker: 'ai' | 'user';
  text: string;
}

interface RecommendedQuestion {
  text: string;
}

const AIChatPage: React.FC = () => {
  const [history, setHistory] = useState<ConversationTurn[]>([]);
  const [recommendedQuestions, setRecommendedQuestions] = useState<string[]>(
    []
  );
  const [isAiThinking, setIsAiThinking] = useState(true); // Initially true for welcome message
  const [inputValue, setInputValue] = useState('');
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const { toast } = useToast();

  // Initialize AudioRecorder
  useEffect(() => {
    audioRecorderRef.current = new AudioRecorder();
    const initializeRecorder = async () => {
      const success = await audioRecorderRef.current?.initialize();
      if (!success) {
        toast({
          title: '录音功能初始化失败',
          description: '请检查麦克风权限，并确保页面通过HTTPS或localhost访问。',
          variant: 'destructive',
        });
      }
    };
    initializeRecorder();

    return () => {
      audioRecorderRef.current?.destroy();
    };
  }, [toast]);

  // Unified function to handle interactions
  const handleInteraction = useCallback(
    async (options: { text?: string; audioBlob?: Blob }) => {
      const { text, audioBlob } = options;

      if (text) {
        const userTurn: ConversationTurn = {
          id: `user-text-${Date.now()}`,
          speaker: 'user',
          text,
        };
        setHistory(prev => [...prev, userTurn]);
      }
      // For audio, we don't add a user turn with text,
      // but we could add a placeholder like "[语音输入]" if desired.

      setInputValue('');
      setIsAiThinking(true);
      setRecommendedQuestions([]);

      try {
        const response = await chat({
          message: text,
          audioBlob,
        });

        const aiTurn: ConversationTurn = {
          id: `ai-${Date.now()}`,
          speaker: 'ai',
          text: response.reply,
        };

        setHistory(prev => [...prev, aiTurn]);
        setRecommendedQuestions(response.recommendedQuestions);
        setVideoUrl(response.videoUrl);
      } catch (error) {
        console.error('AI chat error:', error);
        toast({
          title: '与AI通信失败',
          description:
            error instanceof Error ? error.message : '请检查网络并重试。',
          variant: 'destructive',
        });
        // Restore some default state on error
        setRecommendedQuestions(['重新开始']);
      } finally {
        setIsAiThinking(false);
      }
    },
    [toast]
  );

  // Fetch initial welcome message
  useEffect(() => {
    const getWelcomeMessage = async () => {
      setIsAiThinking(true);
      try {
        const response = await chat({ initial: true });
        const aiTurn: ConversationTurn = {
          id: `ai-initial-${Date.now()}`,
          speaker: 'ai',
          text: response.reply,
        };
        setHistory([aiTurn]);
        setRecommendedQuestions(response.recommendedQuestions);
        setVideoUrl(response.videoUrl);
      } catch (error) {
        console.error('Failed to get welcome message:', error);
        toast({
          title: '无法连接到AI',
          description: '请刷新页面重试。',
          variant: 'destructive',
        });
      } finally {
        setIsAiThinking(false);
      }
    };
    getWelcomeMessage();
  }, [toast]);

  // Play video when URL changes
  useEffect(() => {
    if (videoUrl && videoRef.current) {
      videoRef.current.src = videoUrl;
      videoRef.current.play().catch(error => {
        console.error('Video play failed:', error);
        // This can happen if user hasn't interacted with the page yet.
        // Modern browsers often block autoplay.
      });
    }
  }, [videoUrl]);

  // Scroll to bottom of chat history
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector(
        'div[data-radix-scroll-area-viewport]'
      );
      if (scrollElement) {
        (scrollElement as HTMLDivElement).scrollTop =
          scrollElement.scrollHeight;
      }
    }
  }, [history]);

  const handleRecordToggle = async () => {
    if (!audioRecorderRef.current) return;

    if (isRecording) {
      const audioBlob = await audioRecorderRef.current.stopRecording();
      setIsRecording(false);
      if (audioBlob) {
        handleInteraction({ audioBlob });
      }
    } else {
      const success = await audioRecorderRef.current.initialize(); // Re-initialize just in case
      if (success) {
        audioRecorderRef.current.startRecording();
        setIsRecording(true);
      }
    }
  };

  return (
    <SiteLayout>
      <div className='grid grid-cols-1 lg:grid-cols-7 gap-6 h-[calc(100vh-120px)]'>
        <div className='lg:col-span-3 flex items-center justify-center'>
          <Card className='w-full max-w-md aspect-[9/16] shadow-2xl rounded-3xl overflow-hidden relative border-4 border-slate-200 dark:border-slate-700 h-full max-h-[calc(100vh-160px)] bg-black'>
            <video
              ref={videoRef}
              className='w-full h-full object-cover'
              playsInline
              onEnded={() => console.log('Video finished playing.')}
            />
            <div className='absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent' />
            <div className='absolute top-6 left-6'>
              <Badge
                variant='destructive'
                className='animate-pulse text-sm px-3 py-1'
              >
                <div className='w-2 h-2 bg-white rounded-full mr-2'></div>
                LIVE
              </Badge>
            </div>
            <div className='absolute bottom-0 left-0 right-0 p-8 text-white'>
              <p className='text-xl font-medium leading-relaxed drop-shadow-lg'>
                {isAiThinking
                  ? '思考中...'
                  : [...history].reverse().find(turn => turn.speaker === 'ai')
                      ?.text || '欢迎！'}
              </p>
            </div>
          </Card>
        </div>

        <div className='lg:col-span-4 flex flex-col h-full bg-white dark:bg-slate-800 shadow-xl rounded-2xl overflow-hidden'>
          <CardHeader className='flex-row items-center justify-between border-b dark:border-slate-700'>
            <div>
              <CardTitle className='flex items-center'>
                <Sparkles className='h-5 w-5 mr-2 text-teal-500' />
                AI 对话面板
              </CardTitle>
              <p className='text-sm text-muted-foreground'>
                选择选项、输入文字或使用麦克风与西芋老师交流
              </p>
            </div>
            <Avatar>
              <AvatarImage src='/xiyu.png' />
              <AvatarFallback>AI</AvatarFallback>
            </Avatar>
          </CardHeader>

          <ScrollArea
            className='flex-1 bg-slate-50 dark:bg-slate-800/50'
            ref={scrollAreaRef}
          >
            <div className='p-4 space-y-4'>
              {history.map(turn => (
                <div
                  key={turn.id}
                  className={cn(
                    'flex items-start gap-2',
                    turn.speaker === 'user' && 'justify-end'
                  )}
                >
                  {turn.speaker === 'ai' && (
                    <Avatar className='w-7 h-7 border'>
                      <AvatarImage src='/xiyu.png' />
                      <AvatarFallback>AI</AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'max-w-xs rounded-xl px-3 py-2 shadow-md text-sm',
                      turn.speaker === 'ai'
                        ? 'bg-white dark:bg-slate-700 rounded-bl-none'
                        : 'bg-teal-600 text-white rounded-br-none'
                    )}
                  >
                    <p>{turn.text}</p>
                  </div>
                  {turn.speaker === 'user' && (
                    <Avatar className='w-7 h-7 border'>
                      <AvatarImage src='/placeholder-user.jpg' />
                      <AvatarFallback>我</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {isAiThinking && (
                <div className='flex items-start gap-2'>
                  <Avatar className='w-7 h-7 border'>
                    <AvatarImage src='/xiyu.png' />
                    <AvatarFallback>AI</AvatarFallback>
                  </Avatar>
                  <div className='max-w-xs rounded-xl px-3 py-2 shadow-md bg-white dark:bg-slate-700 rounded-bl-none flex items-center gap-1'>
                    <span className='w-1.5 h-1.5 bg-teal-500 rounded-full animate-pulse delay-0'></span>
                    <span className='w-1.5 h-1.5 bg-teal-500 rounded-full animate-pulse delay-150'></span>
                    <span className='w-1.5 h-1.5 bg-teal-500 rounded-full animate-pulse delay-300'></span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className='p-3 border-t dark:border-slate-700 space-y-3'>
            <div className='grid grid-cols-1 gap-2'>
              {!isAiThinking &&
                recommendedQuestions.map(q => (
                  <Button
                    key={q}
                    variant='outline'
                    className='justify-start h-auto py-2 text-sm'
                    onClick={() => handleInteraction({ text: q })}
                  >
                    <MessageCircle className='w-3 h-3 mr-2 text-teal-500' />
                    <span className='text-left'>{q}</span>
                  </Button>
                ))}
            </div>

            <div className='relative'>
              <div className='absolute inset-0 flex items-center'>
                <span className='w-full border-t' />
              </div>
              <div className='relative flex justify-center text-xs uppercase'>
                <span className='bg-white dark:bg-slate-800 px-2 text-muted-foreground'>
                  或者
                </span>
              </div>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                if (inputValue.trim()) {
                  handleInteraction({ text: inputValue.trim() });
                }
              }}
              className='flex items-center gap-2'
            >
              <Input
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                placeholder='输入其他问题...'
                className='flex-1 h-9 rounded-full px-3 bg-slate-100 dark:bg-slate-700 focus-visible:ring-teal-500 text-sm'
                disabled={isAiThinking}
              />
              <Button
                type='submit'
                size='icon'
                className='rounded-full bg-teal-600 hover:bg-teal-700 text-white w-9 h-9 flex-shrink-0'
                disabled={isAiThinking || !inputValue.trim()}
              >
                <Send className='h-4 w-4' />
              </Button>
              <Button
                type='button'
                size='icon'
                variant={isRecording ? 'destructive' : 'outline'}
                className='rounded-full w-9 h-9 flex-shrink-0'
                onClick={handleRecordToggle}
                disabled={isAiThinking}
              >
                {isRecording ? (
                  <Square className='h-4 w-4' />
                ) : (
                  <Mic className='h-4 w-4' />
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
};

export default AIChatPage;
