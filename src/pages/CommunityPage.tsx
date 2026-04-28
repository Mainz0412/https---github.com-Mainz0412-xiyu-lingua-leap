import React, { useEffect, useState, useCallback } from 'react';
import SiteLayout from '@/components/SiteLayout';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiService } from '../api';
import { CommunityPost } from '../types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import PostCard from '@/components/PostCard';
import CommunityHotTopics from '@/components/CommunityHotTopics';
import { useTranslation } from '@/lib/i18n/utils';
import { useAuthStore } from '@/stores/auth.store';

const CommunityPage: React.FC = () => {
  const { t } = useTranslation();
  const { userState } = useAuthStore();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [trending, setTrending] = useState<CommunityPost[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const { toast } = useToast();

  const loadPosts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiService.getPosts();
      setPosts(data);
      setError(null);
    } catch {
      setError(t('community.post.loadError'));
      toast({ title: t('community.post.loadPostsError') });
    } finally {
      setLoading(false);
    }
  }, [toast, t]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    const loadTrending = async () => {
      try {
        const data = await apiService.getTrending();
        setTrending(data);
      } catch {
        // ignore trending errors
      }
    };
    loadTrending();
  }, []);

  const handlePost = async () => {
    if (!content.trim() || posting) return;
    try {
      setPosting(true);
      const author =
        userState.isLoggedIn && userState.username
          ? userState.username
          : t('community.post.anonymousUser');
      const avatar = userState.isLoggedIn ? userState.avatar : undefined;
      const post = await apiService.createPost(author, content, avatar);
      setPosts(prev => [post, ...prev]);
      setContent('');
    } catch {
      toast({ title: t('community.post.publishError') });
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (postId: number) => {
    try {
      const updated = await apiService.likePost(postId);
      setPosts(prev => prev.map(p => (p.id === postId ? updated : p)));
      setTrending(prev => prev.map(p => (p.id === postId ? updated : p)));
    } catch {
      toast({ title: t('community.post.likeError') });
    }
  };

  return (
    <SiteLayout>
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 p-4'>
        <div className='lg:col-span-2 space-y-4'>
          <div className='flex flex-col gap-2 mb-2'>
            <Textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder={t('community.post.placeholder')}
              disabled={posting}
            />
            <Button onClick={handlePost} disabled={posting}>
              {posting
                ? t('community.post.publishingButton')
                : t('community.post.publishButton')}
            </Button>
          </div>
          <Tabs defaultValue='latest'>
            <TabsList className='grid w-full grid-cols-2 mb-4'>
              <TabsTrigger value='latest'>
                {t('community.tabs.latest')}
              </TabsTrigger>
              <TabsTrigger value='trending'>
                {t('community.tabs.trending')}
              </TabsTrigger>
            </TabsList>
            <ScrollArea className='h-[calc(100vh-260px)] pr-2'>
              <div className='space-y-4'>
                <TabsContent value='latest'>
                  {loading ? (
                    <div className='space-y-4'>
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Card key={i} className='space-y-2'>
                          <CardHeader className='flex items-center gap-2'>
                            <Skeleton className='h-8 w-8 rounded-full' />
                            <Skeleton className='h-4 w-1/4' />
                          </CardHeader>
                          <CardContent className='space-y-2'>
                            <Skeleton className='h-4 w-full' />
                            <Skeleton className='h-4 w-3/4' />
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : error ? (
                    <div className='text-destructive text-center'>{error}</div>
                  ) : (
                    posts.map(post => (
                      <PostCard key={post.id} post={post} onLike={handleLike} />
                    ))
                  )}
                </TabsContent>
                <TabsContent value='trending'>
                  {trending.map(post => (
                    <PostCard key={post.id} post={post} onLike={handleLike} />
                  ))}
                </TabsContent>
              </div>
            </ScrollArea>
          </Tabs>
        </div>
        <div className='hidden lg:block'>
          <CommunityHotTopics />
        </div>
        <div className='lg:hidden'>
          <CommunityHotTopics />
        </div>
      </div>
    </SiteLayout>
  );
};

export default CommunityPage;
