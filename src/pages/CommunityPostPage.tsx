import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ArrowLeft,
  ThumbsUp,
  MessageCircle,
  Share2,
  Send,
  Heart,
  Bookmark,
} from 'lucide-react';
import SiteLayout from '@/components/SiteLayout';
import { apiService } from '../api';
import type { CommunityComment, CommunityPost } from '../types';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/lib/i18n/utils';
import { useAuthStore } from '@/stores/auth.store';

const CommunityPostPage: React.FC = () => {
  const { t } = useTranslation();
  const { userState } = useAuthStore();
  const { id } = useParams();
  const postId = Number(id);
  const { toast } = useToast();

  const [post, setPost] = useState<CommunityPost | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [postData, commentsData] = await Promise.all([
        apiService.getPost(postId),
        apiService.getComments(postId),
      ]);
      setPost(postData);
      setComments(commentsData);
    } catch {
      toast({ title: t('community.post.loadError') });
    } finally {
      setLoading(false);
    }
  }, [postId, toast, t]);

  useEffect(() => {
    if (!Number.isNaN(postId)) {
      loadData();
    }
  }, [loadData, postId]);

  const handleLike = async () => {
    if (!post || liked) return;
    try {
      const updated = await apiService.likePost(postId);
      setPost(updated);
      setLiked(true);
    } catch {
      toast({ title: t('community.post.likeError') });
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || commenting) return;
    try {
      setCommenting(true);
      const author =
        userState.isLoggedIn && userState.username
          ? userState.username
          : t('community.post.anonymousUser');
      const comment = await apiService.createComment(
        postId,
        author,
        newComment
      );
      setComments(prev => [...prev, comment]);
      setNewComment('');
    } catch {
      toast({ title: t('community.comments.submitError') });
    } finally {
      setCommenting(false);
    }
  };

  if (loading) {
    return (
      <SiteLayout>
        <div className='p-4 text-center'>{t('community.post.loadError')}</div>
      </SiteLayout>
    );
  }

  if (!post) {
    return (
      <SiteLayout>
        <div className='p-4 text-center'>{t('community.post.loadError')}</div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className='max-w-4xl mx-auto space-y-6'>
        <Button variant='ghost' asChild className='mb-4'>
          <Link to='/community'>
            <ArrowLeft className='mr-2 h-4 w-4' />{' '}
            {t('community.backToCommunity')}
          </Link>
        </Button>
        <Card className='shadow-lg'>
          <CardHeader className='p-4 pb-2'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <Avatar className='h-12 w-12'>
                  <AvatarImage
                    src={post.avatar || undefined}
                    alt={post.author}
                  />
                  <AvatarFallback>{post.author.substring(0, 1)}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className='text-lg flex items-center gap-2'>
                    {post.author}
                  </CardTitle>
                  <CardDescription>
                    {new Date(post.timestamp * 1000).toLocaleString()}
                  </CardDescription>
                </div>
              </div>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => setBookmarked(!bookmarked)}
                className={bookmarked ? 'text-yellow-500' : ''}
              >
                <Bookmark
                  className='h-5 w-5'
                  fill={bookmarked ? 'currentColor' : 'none'}
                />
              </Button>
            </div>
          </CardHeader>
          <CardContent className='space-y-4 p-4 pt-0'>
            {post.title && (
              <h1 className='text-2xl font-bold text-slate-800 dark:text-slate-100'>
                {post.title}
              </h1>
            )}
            {post.image && (
              <img
                src={post.image}
                alt={post.title}
                className='rounded-lg w-full max-h-96 object-cover'
              />
            )}
            <p className='whitespace-pre-wrap'>{post.content}</p>
            {post.tags && (
              <div className='flex flex-wrap gap-2'>
                {post.tags.map(tag => (
                  <Badge
                    key={tag}
                    variant='secondary'
                    className='bg-teal-100 text-teal-700 dark:bg-teal-700/30 dark:text-teal-200'
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
          <CardFooter className='border-t p-4 pt-2'>
            <div className='flex items-center justify-between w-full'>
              <div className='flex gap-4'>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={handleLike}
                  className={liked ? 'text-red-500' : ''}
                >
                  <Heart
                    className='mr-2 h-4 w-4'
                    fill={liked ? 'currentColor' : 'none'}
                  />
                  {post.likes + (liked ? 1 : 0)}
                </Button>
                <Button variant='ghost' size='sm'>
                  <MessageCircle className='mr-2 h-4 w-4' />
                  {post.comments}
                </Button>
                <Button variant='ghost' size='sm'>
                  <Share2 className='mr-2 h-4 w-4' />0
                </Button>
              </div>
            </div>
          </CardFooter>
        </Card>
        <Card className='shadow-lg'>
          <CardHeader className='p-4 pb-2'>
            <CardTitle className='flex items-center'>
              <MessageCircle className='mr-2 h-5 w-5' />{' '}
              {t('community.comments.title')} ({comments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4 p-4 pt-0'>
            <div className='flex gap-3'>
              <Avatar className='h-8 w-8'>
                <AvatarFallback>
                  {t('community.comments.currentUser')}
                </AvatarFallback>
              </Avatar>
              <div className='flex-1 space-y-2'>
                <Textarea
                  placeholder={t('community.comments.placeholder')}
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  className='min-h-[80px]'
                />
                <Button
                  size='sm'
                  onClick={handleAddComment}
                  disabled={!newComment.trim() || commenting}
                >
                  <Send className='mr-2 h-4 w-4' />{' '}
                  {t('community.comments.submitButton')}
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
                        src={comment.avatar || undefined}
                        alt={comment.author}
                      />
                      <AvatarFallback>
                        {comment.author.substring(0, 1)}
                      </AvatarFallback>
                    </Avatar>
                    <div className='flex-1'>
                      <div className='flex items-center gap-2 mb-1'>
                        <span className='font-medium text-sm'>
                          {comment.author}
                        </span>
                        <span className='text-xs text-muted-foreground'>
                          {new Date(comment.timestamp * 1000).toLocaleString()}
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
                        <ThumbsUp className='mr-1 h-3 w-3' />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </SiteLayout>
  );
};

export default CommunityPostPage;
