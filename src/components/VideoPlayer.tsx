import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { formatTime } from '../utils/formatTime';

interface VideoPlayerProps {
  videoUrl: string;
  posterUrl?: string;
  title?: string;
  onComplete?: () => void;
  onError?: () => void;
  autoPlay?: boolean;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  posterUrl,
  title,
  onComplete,
  onError,
  autoPlay = false,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.7);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showControls, setShowControls] = useState<boolean>(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<number | null>(null);

  // Initialize player
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Set volume initially
    video.volume = volume;

    // Event listeners
    const onLoadedMetadata = () => {
      setDuration(video.duration);
      setIsLoading(false);
    };

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };

    const onEnded = () => {
      setIsPlaying(false);
      if (onComplete) onComplete();
    };

    const onErrorEvent = () => {
      setIsLoading(false);
      setIsPlaying(false);
      if (onError) onError();
    };

    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onErrorEvent);

    // Auto play if needed
    if (autoPlay) {
      video.play().catch(error => {
        console.error('自动播放失败:', error);
        setIsPlaying(false);
      });
    }

    return () => {
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('error', onErrorEvent);
    };
  }, [videoUrl, volume, autoPlay, onComplete, onError]);

  // Handle play/pause
  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().catch(error => {
        console.error('播放失败:', error);
      });
      setIsPlaying(true);
    }
  };

  // Handle seeking
  const handleSeek = (value: number[]) => {
    const video = videoRef.current;
    if (!video) return;

    const newTime = value[0];
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Handle volume
  const handleVolumeChange = (value: number[]) => {
    const video = videoRef.current;
    if (!video) return;

    const newVolume = value[0];
    video.volume = newVolume;
    setVolume(newVolume);
    if (newVolume === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
  };

  // Toggle mute
  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isMuted) {
      video.volume = volume > 0 ? volume : 0.5;
      setVolume(video.volume);
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  };

  // Handle fullscreen
  const toggleFullscreen = () => {
    const player = playerRef.current;
    if (!player) return;

    if (!isFullscreen) {
      if (player.requestFullscreen) {
        player
          .requestFullscreen()
          .then(() => {
            setIsFullscreen(true);
          })
          .catch(error => {
            console.error('全屏模式错误:', error);
          });
      }
    } else {
      if (document.exitFullscreen) {
        document
          .exitFullscreen()
          .then(() => {
            setIsFullscreen(false);
          })
          .catch(error => {
            console.error('退出全屏模式错误:', error);
          });
      }
    }
  };

  // Auto-hide controls
  useEffect(() => {
    const showControlsTemporarily = () => {
      setShowControls(true);

      if (controlsTimeoutRef.current !== null) {
        window.clearTimeout(controlsTimeoutRef.current);
      }

      if (isPlaying) {
        controlsTimeoutRef.current = window.setTimeout(() => {
          setShowControls(false);
        }, 3000);
      }
    };

    const player = playerRef.current;
    if (!player) return;

    player.addEventListener('mousemove', showControlsTemporarily);
    player.addEventListener('touchstart', showControlsTemporarily);

    return () => {
      player.removeEventListener('mousemove', showControlsTemporarily);
      player.removeEventListener('touchstart', showControlsTemporarily);

      if (controlsTimeoutRef.current !== null) {
        window.clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying]);

  // Exit fullscreen on unmount
  useEffect(() => {
    return () => {
      if (isFullscreen && document.exitFullscreen) {
        document.exitFullscreen().catch(error => {
          console.error('退出全屏模式错误:', error);
        });
      }
    };
  }, [isFullscreen]);

  return (
    <div
      className='relative w-full aspect-video bg-black rounded-lg overflow-hidden'
      ref={playerRef}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={videoUrl}
        poster={posterUrl}
        className='w-full h-full object-contain'
        playsInline
      />

      {/* Loading Indicator */}
      {isLoading && (
        <div className='absolute inset-0 flex items-center justify-center bg-black/40 dark:bg-black/60'>
          <div className='animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full'></div>
        </div>
      )}

      {/* Video Title */}
      {title && showControls && (
        <div className='absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/70 to-transparent'>
          <h3 className='text-white font-medium'>{title}</h3>
        </div>
      )}

      {/* Controls Overlay */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 flex flex-col justify-end ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        {/* Play/Pause Large Button */}
        <div className='absolute inset-0 flex items-center justify-center pointer-events-none'>
          <Button
            variant='ghost'
            size='lg'
            className={`pointer-events-auto rounded-full bg-black/40 hover:bg-black/60 text-white p-3 transition-opacity duration-300 ${isPlaying ? 'opacity-0' : 'opacity-100'}`}
            onClick={togglePlay}
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} />}
          </Button>
        </div>

        {/* Bottom Controls */}
        <div className='p-4 bg-gradient-to-t from-black/80 to-transparent'>
          {/* Progress Bar */}
          <Slider
            value={[currentTime]}
            min={0}
            max={duration || 100}
            step={0.01}
            onValueChange={handleSeek}
            className='mb-2'
          />

          {/* Control Buttons */}
          <div className='flex items-center justify-between'>
            <div className='flex items-center space-x-3'>
              <Button
                variant='ghost'
                size='icon'
                className='text-white hover:bg-white/20 dark:text-white dark:hover:bg-white/20'
                onClick={togglePlay}
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </Button>

              <div className='flex items-center space-x-2'>
                <Button
                  variant='ghost'
                  size='icon'
                  className='text-white hover:bg-white/20 dark:text-white dark:hover:bg-white/20'
                  onClick={toggleMute}
                >
                  {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </Button>

                <div className='w-20 hidden sm:block'>
                  <Slider
                    value={[isMuted ? 0 : volume]}
                    min={0}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                  />
                </div>
              </div>

              <span className='text-white text-sm'>
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div>
              <Button
                variant='ghost'
                size='icon'
                className='text-white hover:bg-white/20 dark:text-white dark:hover:bg-white/20'
                onClick={toggleFullscreen}
              >
                <Maximize size={20} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
