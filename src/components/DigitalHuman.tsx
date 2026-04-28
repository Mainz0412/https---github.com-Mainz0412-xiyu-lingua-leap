import React, { useEffect, useRef, useState } from 'react';
import { useAppState } from '../hooks/useAppState';
import { useDigitalHumanStore } from '../stores/digitalHuman.store';
import { apiService } from '../api';
import { useToast } from '@/hooks/use-toast';

interface Subtitle {
  text: string;
  timestamp: number;
}

const DigitalHuman: React.FC = () => {
  const { showDigitalHuman } = useAppState();
  const { digitalHumanMessage, digitalHumanSpeaking } = useDigitalHumanStore();

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [videoUrl, setVideoUrl] = useState<string>('/public/placeholder.svg');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [digitalHumanState, setDigitalHumanState] = useState<string>('neutral');
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [currentSubtitle, setCurrentSubtitle] = useState<string>('');
  const { toast } = useToast();

  // 处理数字人响应
  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!video || !audio) return;

    if (digitalHumanSpeaking && digitalHumanMessage) {
      // 调用API获取视频流URL
      const fetchDigitalHumanVideo = async () => {
        try {
          const emotion = digitalHumanMessage.includes('太好了')
            ? 'happy'
            : digitalHumanMessage.includes('再试一次')
              ? 'encouraging'
              : 'neutral';

          const response = await apiService.getDigitalHumanStream(
            digitalHumanMessage,
            emotion
          );

          setVideoUrl(response.videoUrl);
          setAudioUrl(response.audioUrl);
          setDigitalHumanState(response.state);
          setSubtitles(response.subtitles);

          // 播放音频
          if (audio && response.audioUrl) {
            audio.src = response.audioUrl;
            audio.oncanplay = () => {
              audio.play().catch(error => {
                console.error('播放音频失败:', error);
              });
            };
          }

          // 实际项目中，这里可能需要与真实的数字人视频流进行交互
          // 在本例中，我们使用占位符视频
          console.log('Digital human speaking:', digitalHumanMessage);
        } catch (error) {
          console.error('获取数字人视频失败:', error);
          toast({
            title: '视频加载错误',
            description: '无法加载数字人视频',
            variant: 'destructive',
            duration: 3000,
          });
        }
      };

      fetchDigitalHumanVideo();
    } else {
      // 停止播放
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      setCurrentSubtitle('');
    }
  }, [digitalHumanSpeaking, digitalHumanMessage, toast]);

  // 处理字幕显示
  useEffect(() => {
    if (!subtitles.length || !digitalHumanSpeaking) return;

    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      const currentTime = audio.currentTime * 1000; // 转换为毫秒

      // 查找当前应该显示的字幕
      const currentSub = subtitles.find((sub, index) => {
        const nextSub = subtitles[index + 1];
        return (
          currentTime >= sub.timestamp &&
          (!nextSub || currentTime < nextSub.timestamp)
        );
      });

      if (currentSub) {
        setCurrentSubtitle(currentSub.text);
      } else {
        setCurrentSubtitle('');
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [subtitles, digitalHumanSpeaking]);

  // 音频播放结束处理
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      setCurrentSubtitle('');
    };

    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  if (!showDigitalHuman) return null;

  return (
    <div className='digital-human-container px-4'>
      {digitalHumanMessage && (
        <div className='speech-bubble animate-fade-in'>
          <p className='text-sm'>{currentSubtitle || digitalHumanMessage}</p>
        </div>
      )}
      <div className={`digital-human-video state-${digitalHumanState}`}>
        {/* 数字人视频/图像 */}
        <video
          ref={videoRef}
          className='w-full h-full object-cover'
          muted
          playsInline
          poster={videoUrl}
        />

        {/* 隐藏的音频元素，用于播放数字人语音 */}
        <audio ref={audioRef} src={audioUrl || ''} hidden />
      </div>
    </div>
  );
};

export default DigitalHuman;
