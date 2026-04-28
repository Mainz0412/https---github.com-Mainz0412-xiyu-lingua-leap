import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mic,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import SiteLayout from '@/components/SiteLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import {
  AudioCollectionUploadResponse,
  uploadAudioCollection,
} from '@/api/audioCollection';

const MAX_DURATION_MS = 10_000;
const MAX_TEXT_LENGTH = 60;

const AudioCollectionPage: React.FC = () => {
  const { toast } = useToast();
  const [language, setLanguage] = useState('');
  const [spokenText, setSpokenText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [lastResult, setLastResult] =
    useState<AudioCollectionUploadResponse | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const elapsedTimerRef = useRef<number | null>(null);
  const autoStopTimerRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  const previewUrlRef = useRef<string | null>(null);
  const isStoppingRef = useRef(false);

  const clearTimers = () => {
    if (elapsedTimerRef.current) {
      window.clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
    if (autoStopTimerRef.current) {
      window.clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  };

  const releaseStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const setPreviewFromBlob = (blob: Blob) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    const nextUrl = URL.createObjectURL(blob);
    previewUrlRef.current = nextUrl;
    setAudioPreviewUrl(nextUrl);
  };

  const stopRecording = async () => {
    if (isStoppingRef.current) return;
    isStoppingRef.current = true;
    clearTimers();

    const recorder = recorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      setIsRecording(false);
      setElapsedMs(0);
      releaseStream();
      recorderRef.current = null;
      isStoppingRef.current = false;
      return;
    }

    await new Promise<void>(resolve => {
      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        if (blob.size > 0) {
          setAudioBlob(blob);
          setPreviewFromBlob(blob);
        }
        setIsRecording(false);
        setElapsedMs(0);
        releaseStream();
        recorderRef.current = null;
        isStoppingRef.current = false;
        resolve();
      };
      recorder.stop();
    });
  };

  const startRecording = async () => {
    if (isRecording) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast({
        title: '当前环境不支持录音',
        description: '请在 HTTPS 或 localhost 环境下使用最新版浏览器。',
        variant: 'destructive',
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = event => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorderRef.current = recorder;
      setAudioBlob(null);
      setLastResult(null);
      recorder.start(300);
      setIsRecording(true);
      setElapsedMs(0);
      startedAtRef.current = Date.now();

      elapsedTimerRef.current = window.setInterval(() => {
        const now = Date.now();
        setElapsedMs(Math.min(now - startedAtRef.current, MAX_DURATION_MS));
      }, 100);

      autoStopTimerRef.current = window.setTimeout(() => {
        stopRecording().catch(err => {
          console.error('自动停止录音失败:', err);
        });
      }, MAX_DURATION_MS);
    } catch (error) {
      console.error('启动录音失败:', error);
      releaseStream();
      toast({
        title: '无法启动录音',
        description: '请检查浏览器麦克风权限是否已允许。',
        variant: 'destructive',
      });
    }
  };

  const clearRecording = async () => {
    if (isRecording) {
      await stopRecording();
    }
    setAudioBlob(null);
    setLastResult(null);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
      setAudioPreviewUrl(null);
    }
  };

  const uploadWithRetry = async (blob: Blob, maxAttempts = 2) => {
    let latestError: unknown = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        return await uploadAudioCollection(blob, {
          language,
          spokenText: spokenText,
        });
      } catch (error) {
        latestError = error;
      }
    }

    throw latestError;
  };

  const handleUpload = async () => {
    if (!audioBlob) return;
    if (!language.trim() || !spokenText.trim()) {
      toast({
        title: '请先填写信息',
        description: '请填写语言/方言和朗读字词后再上传。',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    try {
      const result = await uploadWithRetry(audioBlob, 2);
      setLastResult(result);
      toast({
        title: result.duplicateByHash ? '检测到重复音频' : '上传成功',
        description: result.message,
      });
    } catch (error) {
      console.error('上传失败:', error);
      toast({
        title: '上传失败',
        description: error instanceof Error ? error.message : '请稍后重试。',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      releaseStream();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const canUpload = Boolean(
    audioBlob && !isUploading && language.trim() && spokenText.trim()
  );

  return (
    <SiteLayout>
      <div className='mx-auto max-w-3xl space-y-6'>
        <Card className='shadow-lg border-slate-200 dark:border-slate-700'>
          <CardHeader>
            <CardTitle className='text-2xl'>音频采集</CardTitle>
          </CardHeader>
          <CardContent className='space-y-5'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-slate-700 dark:text-slate-200'>
                  语言/方言
                </label>
                <Input
                  value={language}
                  maxLength={MAX_TEXT_LENGTH}
                  onChange={event => setLanguage(event.target.value)}
                  placeholder='例如：粤语、闽南语、泰语'
                />
              </div>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-slate-700 dark:text-slate-200'>
                  朗读字词
                </label>
                <Input
                  value={spokenText}
                  maxLength={MAX_TEXT_LENGTH}
                  onChange={event => setSpokenText(event.target.value)}
                  placeholder='例如：你好'
                />
              </div>
            </div>

            <div className='flex flex-wrap gap-2'>
              <Badge variant={isRecording ? 'destructive' : 'secondary'}>
                {isRecording ? '录音中' : '待录音'}
              </Badge>
              <Badge variant='outline'>单段最长 10 秒</Badge>
              {audioBlob && (
                <Badge variant='outline'>
                  已录制 {(audioBlob.size / 1024).toFixed(1)} KB
                </Badge>
              )}
            </div>

            {isRecording && (
              <div className='space-y-2'>
                <div className='flex items-center justify-between text-sm text-slate-600 dark:text-slate-300'>
                  <span>录音时长</span>
                  <span className='tabular-nums'>
                    {(elapsedMs / 1000).toFixed(1)}s / 10.0s
                  </span>
                </div>
                <Progress value={(elapsedMs / MAX_DURATION_MS) * 100} />
              </div>
            )}

            <div className='flex flex-wrap gap-3'>
              {isRecording ? (
                <Button onClick={() => void stopRecording()}>
                  <Square className='mr-2 h-4 w-4' />
                  停止录音
                </Button>
              ) : (
                <Button onClick={() => void startRecording()}>
                  <Mic className='mr-2 h-4 w-4' />
                  开始录音
                </Button>
              )}

              <Button
                variant='outline'
                onClick={() => void clearRecording()}
                disabled={!audioBlob && !isRecording}
              >
                <Trash2 className='mr-2 h-4 w-4' />
                清空
              </Button>

              <Button onClick={() => void handleUpload()} disabled={!canUpload}>
                {isUploading ? (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                ) : (
                  <Upload className='mr-2 h-4 w-4' />
                )}
                上传到服务器
              </Button>
            </div>

            {audioPreviewUrl && (
              <div className='rounded-md border border-slate-200 dark:border-slate-700 p-3'>
                <p className='mb-2 text-sm text-slate-600 dark:text-slate-300'>
                  录音预览
                </p>
                <audio controls src={audioPreviewUrl} className='w-full' />
              </div>
            )}
          </CardContent>
        </Card>

        {lastResult && (
          <Card className='border-slate-200 dark:border-slate-700'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-base'>
                {lastResult.duplicateByHash ? (
                  <AlertCircle className='h-5 w-5 text-amber-500' />
                ) : (
                  <CheckCircle2 className='h-5 w-5 text-emerald-500' />
                )}
                最近一次上传结果
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2 text-sm text-slate-700 dark:text-slate-200'>
              <p>文件名：{lastResult.storedFileName}</p>
              <p>上传时间：{new Date(lastResult.uploadedAt).toLocaleString()}</p>
              <p>{lastResult.message}</p>
              {lastResult.duplicateNameDetected && (
                <p className='text-amber-600 dark:text-amber-400'>
                  检测到重名，系统已自动改名保存。
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </SiteLayout>
  );
};

export default AudioCollectionPage;
