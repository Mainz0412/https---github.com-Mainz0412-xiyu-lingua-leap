import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SiteLayout from '@/components/SiteLayout';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Volume2,
  Download,
  Share2,
  Play,
  BookOpen,
  Clock,
  Heart,
  Bookmark,
  MessageCircle,
  Send,
  ThumbsUp,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/utils';
import {
  getListeningDetail,
  getRelatedListening,
  getListeningComments,
  addListeningComment,
  likeListening,
} from '@/api/listening';
import {
  type ListeningDetail,
  type ListeningRecommendation,
  type ListeningComment,
} from '@/types';

const ListeningContentPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [content, setContent] = useState<ListeningDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [related, setRelated] = useState<ListeningRecommendation[]>([]);
  const [comments, setComments] = useState<ListeningComment[]>([]);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const [detailData, relatedData, commentsData] = await Promise.all([
          getListeningDetail(Number(id)),
          getRelatedListening(Number(id)),
          getListeningComments(Number(id)),
        ]);
        setContent(detailData);
        setRelated(relatedData);
        setComments(commentsData);
      } catch {
        setContent(null);
        setRelated([]);
        setComments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);
  return (
    <SiteLayout>
      <div className='space-y-6'>
        <Button variant='ghost' asChild className='mb-4'>
          <Link to='/listening'>
            <ArrowLeft className='mr-2 h-4 w-4' />{' '}
            {t('listening.content.backToListening')}
          </Link>
        </Button>
        <Card className='shadow-lg'>
          <CardHeader>
            <div className='flex flex-col lg:flex-row gap-4'>
              <div className='flex-1'>
                <CardTitle className='text-2xl mb-2'>
                  {loading || !content ? (
                    <Skeleton className='h-6 w-48' />
                  ) : (
                    content.title
                  )}
                </CardTitle>
                <CardDescription className='text-base mb-3'>
                  {loading || !content ? (
                    <Skeleton className='h-4 w-full' />
                  ) : (
                    content.description
                  )}
                </CardDescription>
                {content && (
                  <div className='flex flex-wrap gap-2 mb-3'>
                    <Badge variant='outline'>{content.source}</Badge>
                    <Badge variant='secondary'>{'中级'}</Badge>
                    <Badge
                      variant='outline'
                      className='flex items-center gap-1'
                    >
                      <Clock className='h-3 w-3' />
                      {content.duration}
                    </Badge>
                  </div>
                )}
              </div>
              <div className='flex flex-col gap-2 lg:w-48'>
                <Button asChild className='w-full' disabled={!content}>
                  <a href={content?.mediaUrl} download>
                    <Download className='mr-2 h-4 w-4' />{' '}
                    {t('listening.content.actions.download')}
                  </a>
                </Button>
                <Button
                  variant='outline'
                  className='w-full'
                  onClick={() =>
                    navigator.clipboard.writeText(window.location.href)
                  }
                >
                  <Share2 className='mr-2 h-4 w-4' />{' '}
                  {t('listening.content.actions.share')}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardFooter className='border-t pt-4'>
            <div className='flex items-center justify-between w-full'>
              <div className='flex gap-4'>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={async () => {
                    if (!content || liked) return;
                    await likeListening(content.id);
                    setLiked(true);
                    setContent({ ...content, likes: content.likes + 1 });
                  }}
                  className={liked ? 'text-red-500' : ''}
                >
                  <Heart
                    className='mr-2 h-4 w-4'
                    fill={liked ? 'currentColor' : 'none'}
                  />
                  {content ? content.likes : 0}
                </Button>
                <Button variant='ghost' size='sm'>
                  <MessageCircle className='mr-2 h-4 w-4' />
                  {comments.length}
                </Button>
                <Button variant='ghost' size='sm'>
                  <Share2 className='mr-2 h-4 w-4' />3
                </Button>
              </div>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => setBookmarked(!bookmarked)}
                className={bookmarked ? 'text-yellow-500' : ''}
              >
                <Bookmark
                  className='h-5 w-5'
                  fill={bookmarked ? 'currentColor' : 'none'}
                />
              </Button>
            </div>
          </CardFooter>
        </Card>
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          <div className='lg:col-span-2 space-y-6'>
            <Card className='shadow-lg'>
              <CardHeader>
                <CardTitle className='flex items-center'>
                  <Volume2 className='mr-2 h-5 w-5' />{' '}
                  {t('listening.content.audioPlay')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading || !content ? (
                  <Skeleton className='h-32 w-full' />
                ) : (
                  <audio controls className='w-full' src={content.mediaUrl}>
                    Your browser does not support the audio element.
                  </audio>
                )}
              </CardContent>
            </Card>

            <Card className='shadow-lg'>
              <CardHeader className='flex flex-row items-center justify-between'>
                <div className='flex items-center'>
                  <BookOpen className='mr-2 h-5 w-5' />
                  {t('listening.content.transcript')}
                </div>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => setShowTranscript(!showTranscript)}
                >
                  {showTranscript
                    ? t('listening.content.hideTranscript')
                    : t('listening.content.showTranscript')}
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className='h-[400px]'>
                  <div
                    className={`prose prose-slate dark:prose-invert max-w-none pr-4 whitespace-pre-wrap ${showTranscript ? '' : 'blur-sm select-none'}`}
                  >
                    {content?.content}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
          <div className='space-y-6'>
            <Card className='shadow-lg'>
              <CardHeader>
                <CardTitle className='text-lg'>
                  {t('listening.content.studyTips')}
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3 text-sm'>
                <div className='flex items-start gap-2'>
                  <div className='w-6 h-6 rounded-full bg-teal-100 dark:bg-teal-700/30 flex items-center justify-center flex-shrink-0 mt-0.5'>
                    <span className='text-xs font-semibold text-teal-600 dark:text-teal-400'>
                      1
                    </span>
                  </div>
                  <p>{t('listening.content.studySteps.step1')}</p>
                </div>
                <div className='flex items-start gap-2'>
                  <div className='w-6 h-6 rounded-full bg-teal-100 dark:bg-teal-700/30 flex items-center justify-center flex-shrink-0 mt-0.5'>
                    <span className='text-xs font-semibold text-teal-600 dark:text-teal-400'>
                      2
                    </span>
                  </div>
                  <p>{t('listening.content.studySteps.step2')}</p>
                </div>
                <div className='flex items-start gap-2'>
                  <div className='w-6 h-6 rounded-full bg-teal-100 dark:bg-teal-700/30 flex items-center justify-center flex-shrink-0 mt-0.5'>
                    <span className='text-xs font-semibold text-teal-600 dark:text-teal-400'>
                      3
                    </span>
                  </div>
                  <p>{t('listening.content.studySteps.step3')}</p>
                </div>
              </CardContent>
            </Card>
            <Card className='shadow-lg'>
              <CardHeader>
                <CardTitle className='text-lg'>
                  {t('listening.content.relatedContent')}
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                {related.map(item => (
                  <Link
                    key={item.id}
                    to={`/listening/${item.id}`}
                    className='flex items-center justify-between p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-800'
                  >
                    <span className='text-sm font-medium'>{item.title}</span>
                    <Play className='h-4 w-4 text-muted-foreground' />
                  </Link>
                ))}
              </CardContent>
            </Card>
            <Card className='shadow-lg'>
              <CardHeader>
                <CardTitle className='flex items-center'>
                  <MessageCircle className='mr-2 h-5 w-5' />{' '}
                  {t('listening.content.comments')} ({comments.length})
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex gap-3'>
                  <Avatar className='h-8 w-8'>
                    <AvatarFallback>
                      {t('listening.content.currentUser')}
                    </AvatarFallback>
                  </Avatar>
                  <div className='flex-1 space-y-2'>
                    <Textarea
                      placeholder={t('listening.content.writeThoughts')}
                      value={newComment}
                      onChange={e => setNewComment(e.target.value)}
                      className='min-h-[80px]'
                    />
                    <Button
                      size='sm'
                      disabled={!newComment.trim() || !content}
                      onClick={async () => {
                        if (!content || !newComment.trim()) return;
                        const c = await addListeningComment(
                          content.id,
                          t('listening.content.currentUser'),
                          newComment
                        );
                        setComments(prev => [...prev, c]);
                        setNewComment('');
                      }}
                    >
                      <Send className='mr-2 h-4 w-4' />{' '}
                      {t('listening.content.publishComment')}
                    </Button>
                  </div>
                </div>
                <ScrollArea className='h-[400px]'>
                  <div className='space-y-4 pr-4'>
                    {comments.map(comment => (
                      <div
                        key={comment.id}
                        className='flex gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800'
                      >
                        <Avatar className='h-8 w-8'>
                          <AvatarImage
                            src={comment.author.avatar || undefined}
                            alt={comment.author.name}
                          />
                          <AvatarFallback>
                            {comment.author.name.substring(0, 1)}
                          </AvatarFallback>
                        </Avatar>
                        <div className='flex-1'>
                          <div className='flex items-center gap-2 mb-1'>
                            <span className='font-medium text-sm'>
                              {comment.author.name}
                            </span>
                            <span className='text-xs text-muted-foreground'>
                              {comment.timestamp}
                            </span>
                          </div>
                          <p className='text-sm text-slate-700 dark:text-slate-300 mb-2'>
                            {comment.content}
                          </p>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='h-6 px-2 text-xs'
                          >
                            <ThumbsUp className='mr-1 h-3 w-3' />{' '}
                            {comment.likes}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
};

export default ListeningContentPage;
