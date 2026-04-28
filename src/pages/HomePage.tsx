import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Users,
  Rss,
  BookText,
  Sparkles,
  MessageSquareText,
  TrendingUp,
  CalendarDays,
  PlayCircle,
  Newspaper,
  GraduationCap,
  Lightbulb,
  Quote,
  ChevronRight,
  Headphones,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import SiteLayout from '@/components/SiteLayout';
import { home, community, listening } from '@/api';
import { useTranslation } from '@/lib/i18n/utils';
import type {
  HotTopic,
  DailyPoetry,
  RecommendedVocabulary,
  ListeningItem,
  HomePagePost,
} from '@/types';

// 图标映射
const iconMap = {
  CalendarDays,
  BookText,
  MessageSquareText,
  Sparkles,
  Lightbulb,
  Newspaper,
  Quote,
  GraduationCap,
};

const HotTopicsSidebar = () => {
  const { t } = useTranslation();
  const [hotTopics, setHotTopics] = useState<HotTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHotTopics = async () => {
      try {
        const data = await home.getHotTopics();
        setHotTopics(data);
      } catch (err) {
        setError(t('home.hotTopics.loadError'));
        console.error('Error fetching hot topics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHotTopics();
  }, [t]);

  if (loading) {
    return (
      <Card className='shadow-lg border-slate-200 dark:border-slate-700'>
        <CardHeader className='bg-slate-100 dark:bg-slate-800 rounded-t-lg border-b dark:border-slate-700'>
          <CardTitle className='flex items-center text-lg text-slate-700 dark:text-slate-200'>
            <TrendingUp className='mr-2 h-5 w-5 text-teal-500' />{' '}
            {t('home.hotTopics.title')}
          </CardTitle>
          <CardDescription className='text-slate-500 dark:text-slate-400'>
            {t('home.hotTopics.subtitle')}
          </CardDescription>
        </CardHeader>
        <CardContent className='p-4'>
          <div className='space-y-3'>
            {[...Array(5)].map((_, index) => (
              <div key={index} className='flex items-center space-x-3'>
                <Skeleton className='h-5 w-5' />
                <Skeleton className='h-4 flex-1' />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className='shadow-lg border-slate-200 dark:border-slate-700'>
        <CardHeader className='bg-slate-100 dark:bg-slate-800 rounded-t-lg border-b dark:border-slate-700'>
          <CardTitle className='flex items-center text-lg text-slate-700 dark:text-slate-200'>
            <TrendingUp className='mr-2 h-5 w-5 text-teal-500' />{' '}
            {t('home.hotTopics.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-4'>
          <p className='text-red-500 text-sm'>{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className='shadow-lg border-slate-200 dark:border-slate-700'>
      <CardHeader className='bg-slate-100 dark:bg-slate-800 rounded-t-lg border-b dark:border-slate-700'>
        <CardTitle className='flex items-center text-lg text-slate-700 dark:text-slate-200'>
          <TrendingUp className='mr-2 h-5 w-5 text-teal-500' />{' '}
          {t('home.hotTopics.title')}
        </CardTitle>
        <CardDescription className='text-slate-500 dark:text-slate-400'>
          {t('home.hotTopics.subtitle')}
        </CardDescription>
      </CardHeader>
      <CardContent className='p-4'>
        <ul className='space-y-3'>
          {hotTopics.map(topic => {
            const IconComponent =
              iconMap[topic.icon as keyof typeof iconMap] || Lightbulb;
            return (
              <li key={topic.id} className='group'>
                <Link
                  to={topic.url || '#'}
                  className='flex items-center justify-between p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors'
                >
                  <div className='flex items-center'>
                    <IconComponent className='mr-3 h-5 w-5 text-slate-500 dark:text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400' />
                    <span className='text-sm text-slate-700 dark:text-slate-300 group-hover:text-teal-700 dark:group-hover:text-teal-300'>
                      {topic.title}
                    </span>
                  </div>
                  <ChevronRight className='h-4 w-4 text-slate-400 dark:text-slate-500 group-hover:text-teal-500' />
                </Link>
              </li>
            );
          })}
        </ul>
      </CardContent>
      <CardFooter className='p-4 border-t dark:border-slate-700'>
        <Button variant='outline' className='w-full' asChild>
          <Link to='/community'>
            {t('home.hotTopics.viewMore')}{' '}
            <ArrowRight className='ml-2 h-4 w-4' />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const [dailyPoetry, setDailyPoetry] = useState<DailyPoetry | null>(null);
  const [communityPosts, setCommunityPosts] = useState<HomePagePost[]>([]);
  const [listeningItems, setListeningItems] = useState<ListeningItem[]>([]);
  const [recommendedVocabulary, setRecommendedVocabulary] = useState<
    RecommendedVocabulary[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [poetryData, postsData, listeningData, vocabularyData] =
          await Promise.allSettled([
            home.getDailyPoetry(),
            community.getPosts(),
            home.getListeningItems(),
            home.getRecommendedVocabulary(),
          ]);

        if (poetryData.status === 'fulfilled') {
          setDailyPoetry(poetryData.value);
        } else {
          setErrors(prev => ({ ...prev, poetry: t('home.errors.poetry') }));
        }

        if (postsData.status === 'fulfilled') {
          // 转换社区帖子数据格式以适配HomePage
          const transformedPosts: HomePagePost[] = postsData.value
            .slice(0, 2)
            .map(post => ({
              id: post.id.toString(),
              author: post.author,
              avatar: post.avatar || '',
              time:
                new Date(post.timestamp * 1000).toLocaleString('zh-CN', {
                  hour: 'numeric',
                  minute: 'numeric',
                  hour12: false,
                }) + t('home.time.ago'),
              title: post.title || post.content.substring(0, 30) + '...',
              contentSnippet:
                post.content.length > 50
                  ? post.content.substring(0, 50) + '...'
                  : post.content,
              image: post.image || '',
              tags: post.tags || [t('home.community.title')],
              likes: post.likes,
              comments: post.comments || 0,
            }));
          setCommunityPosts(transformedPosts);
        } else {
          setErrors(prev => ({ ...prev, posts: t('home.errors.posts') }));
        }

        if (listeningData.status === 'fulfilled') {
          setListeningItems(listeningData.value);
        } else {
          setErrors(prev => ({
            ...prev,
            listening: t('home.errors.listening'),
          }));
        }

        if (vocabularyData.status === 'fulfilled') {
          setRecommendedVocabulary(vocabularyData.value);
        } else {
          setErrors(prev => ({
            ...prev,
            vocabulary: t('home.errors.vocabulary'),
          }));
        }
      } catch (error) {
        console.error('Error fetching homepage data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [t]);

  return (
    <SiteLayout>
      <div className='grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8'>
        <ScrollArea className='xl:col-span-2 h-[calc(100vh-140px)] xl:h-auto'>
          <div className='space-y-6 lg:space-y-8'>
            {/* 每日诗词卡片 */}
            <Card className='shadow-xl border-transparent overflow-hidden bg-gradient-to-br from-teal-500 to-cyan-500 text-white dark:from-teal-700 dark:to-cyan-700'>
              <CardContent className='p-6 md:p-8 flex flex-col items-center text-center relative'>
                <Quote className='absolute top-4 left-4 h-8 w-8 text-white/30' />
                <Quote className='absolute bottom-4 right-4 h-8 w-8 text-white/30 transform scale-x-[-1]' />
                {loading || !dailyPoetry ? (
                  <div className='space-y-3 w-full'>
                    <Skeleton className='h-8 w-3/4 mx-auto bg-white/20' />
                    <Skeleton className='h-4 w-1/2 mx-auto bg-white/20' />
                    <Skeleton className='h-8 w-32 mx-auto bg-white/20' />
                  </div>
                ) : errors.poetry ? (
                  <p className='text-white/80'>{errors.poetry}</p>
                ) : (
                  <>
                    <h2 className='text-3xl md:text-4xl font-serif italic mb-3'>
                      {dailyPoetry.content}
                    </h2>
                    <p className='text-sm opacity-80 mb-4'>
                      —— {dailyPoetry.source}
                    </p>
                    <Button
                      variant='secondary'
                      size='sm'
                      asChild
                      className='bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm'
                    >
                      <Link
                        to={`/dictionary?q=${
                          dailyPoetry.word
                            ? encodeURIComponent(dailyPoetry.word)
                            : ''
                        }`}
                      >
                        <BookText className='mr-2 h-4 w-4' />{' '}
                        {t('home.dailyPoetry.learnBackground')}
                      </Link>
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            {/* 社区精选 */}
            <div>
              <h2 className='text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center'>
                <Users className='mr-3 h-7 w-7 text-teal-500' />{' '}
                {t('home.community.title')}
              </h2>
              {loading ? (
                <div className='grid md:grid-cols-2 gap-6'>
                  {[...Array(2)].map((_, index) => (
                    <Card
                      key={index}
                      className='shadow-lg border-slate-200 dark:border-slate-700'
                    >
                      <CardHeader className='p-0'>
                        <Skeleton className='w-full h-48 rounded-t-lg' />
                      </CardHeader>
                      <CardContent className='p-4 space-y-3'>
                        <div className='flex items-center space-x-3'>
                          <Skeleton className='h-9 w-9 rounded-full' />
                          <div className='space-y-1'>
                            <Skeleton className='h-4 w-20' />
                            <Skeleton className='h-3 w-16' />
                          </div>
                        </div>
                        <Skeleton className='h-6 w-full' />
                        <Skeleton className='h-4 w-full' />
                        <div className='flex space-x-2'>
                          <Skeleton className='h-6 w-12' />
                          <Skeleton className='h-6 w-12' />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : errors.posts ? (
                <p className='text-red-500'>{errors.posts}</p>
              ) : (
                <div className='grid md:grid-cols-2 gap-6'>
                  {communityPosts.map(post => (
                    <Card
                      key={post.id}
                      className='shadow-lg hover:shadow-xl transition-shadow duration-300 border-slate-200 dark:border-slate-700 dark:bg-slate-800'
                    >
                      {post.image && (
                        <CardHeader className='p-0'>
                          <img
                            src={post.image}
                            alt={post.title}
                            className='w-full h-48 object-cover rounded-t-lg'
                          />
                        </CardHeader>
                      )}
                      <CardContent className='p-4'>
                        <div className='flex items-center mb-2'>
                          <Avatar className='h-9 w-9 mr-3'>
                            <AvatarImage
                              src={post.avatar || undefined}
                              alt={post.author}
                            />
                            <AvatarFallback>
                              {post.author.substring(0, 1)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className='text-sm font-medium text-slate-700 dark:text-slate-200'>
                              {post.author}
                            </p>
                            <p className='text-xs text-slate-500 dark:text-slate-400'>
                              {post.time}
                            </p>
                          </div>
                        </div>
                        <h3 className='text-lg font-semibold mb-1 text-slate-800 dark:text-slate-100 leading-tight'>
                          {post.title}
                        </h3>
                        <p className='text-sm text-slate-600 dark:text-slate-300 mb-3 line-clamp-2'>
                          {post.contentSnippet}
                        </p>
                        <div className='flex flex-wrap gap-2 mb-3'>
                          {post.tags.map(tag => (
                            <Badge
                              key={tag}
                              variant='secondary'
                              className='text-xs bg-teal-100 text-teal-700 dark:bg-teal-700/30 dark:text-teal-200'
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                      <CardFooter className='p-4 border-t dark:border-slate-700 flex justify-between items-center'>
                        <div className='flex gap-4 text-sm text-slate-500 dark:text-slate-400'>
                          <span>❤️ {post.likes}</span>
                          <span>💬 {post.comments}</span>
                        </div>
                        <Button
                          variant='ghost'
                          size='sm'
                          asChild
                          className='text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300'
                        >
                          <Link to={`/community/${post.id}`}>
                            {t('home.community.viewDetails')}{' '}
                            <ArrowRight className='ml-1 h-4 w-4' />
                          </Link>
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* 每日中文听力 */}
            <div>
              <h2 className='text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center'>
                <Rss className='mr-3 h-7 w-7 text-teal-500' />{' '}
                {t('home.listening.title')}
              </h2>
              <Card className='shadow-lg border-slate-200 dark:border-slate-700 dark:bg-slate-800'>
                <CardHeader>
                  <CardTitle className='text-slate-700 dark:text-slate-200'>
                    {t('home.listening.subtitle')}
                  </CardTitle>
                  <CardDescription className='text-slate-500 dark:text-slate-400'>
                    {t('home.listening.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  {loading ? (
                    [...Array(3)].map((_, index) => (
                      <div
                        key={index}
                        className='flex items-center justify-between p-3'
                      >
                        <div className='flex items-center space-x-3'>
                          <Skeleton className='h-6 w-6' />
                          <div className='space-y-1'>
                            <Skeleton className='h-4 w-48' />
                            <Skeleton className='h-3 w-32' />
                          </div>
                        </div>
                        <Skeleton className='h-8 w-8' />
                      </div>
                    ))
                  ) : errors.listening ? (
                    <p className='text-red-500'>{errors.listening}</p>
                  ) : (
                    listeningItems.map(item => {
                      const IconComponent =
                        iconMap[item.icon as keyof typeof iconMap] || Newspaper;
                      return (
                        <div
                          key={item.id}
                          className='flex items-center justify-between p-3 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors group'
                        >
                          <div className='flex items-center'>
                            <IconComponent className='mr-3 h-6 w-6 text-teal-500 dark:text-teal-400' />
                            <div>
                              <h3 className='font-medium text-sm text-slate-700 dark:text-slate-200 group-hover:text-teal-700 dark:group-hover:text-teal-300'>
                                {item.title}
                              </h3>
                              <p className='text-xs text-slate-500 dark:text-slate-400'>
                                {item.source} • {item.duration}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant='ghost'
                            size='icon'
                            className='text-slate-500 group-hover:text-teal-600 dark:text-slate-400 dark:group-hover:text-teal-400'
                            asChild
                          >
                            <Link to={`/listening/${item.id}`}>
                              <PlayCircle className='h-5 w-5' />
                            </Link>
                          </Button>
                        </div>
                      );
                    })
                  )}
                </CardContent>
                <CardFooter className='border-t dark:border-slate-700 p-4'>
                  <Button
                    variant='default'
                    className='w-full bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white'
                    asChild
                  >
                    <Link to='/listening'>
                      <Headphones className='mr-2 h-4 w-4' />{' '}
                      {t('home.listening.enterSection')}
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </ScrollArea>

        {/* 侧边栏 */}
        <div className='hidden xl:block space-y-6 lg:space-y-8'>
          <HotTopicsSidebar />

          {/* 今日推荐词汇 */}
          <Card className='shadow-lg border-slate-200 dark:border-slate-700'>
            <CardHeader className='bg-slate-100 dark:bg-slate-800 rounded-t-lg border-b dark:border-slate-700'>
              <CardTitle className='flex items-center text-lg text-slate-700 dark:text-slate-200'>
                <Sparkles className='mr-2 h-5 w-5 text-amber-500' />
                {t('home.vocabulary.title')}
              </CardTitle>
            </CardHeader>
            <CardContent className='p-4 space-y-2'>
              {loading ? (
                [...Array(2)].map((_, index) => (
                  <div key={index} className='space-y-1'>
                    <Skeleton className='h-4 w-full' />
                  </div>
                ))
              ) : errors.vocabulary ? (
                <p className='text-red-500 text-sm'>{errors.vocabulary}</p>
              ) : (
                recommendedVocabulary.map(vocab => (
                  <p key={vocab.id} className='text-sm'>
                    <Link
                      to={`/dictionary?q=${encodeURIComponent(vocab.word)}`}
                      className='text-teal-600 dark:text-teal-400 hover:underline'
                    >
                      {vocab.word} ({vocab.pinyin})
                    </Link>{' '}
                    - {vocab.definition}
                  </p>
                ))
              )}
              <Button
                variant='link'
                size='sm'
                className='p-0 h-auto text-teal-600 dark:text-teal-400'
                asChild
              >
                <Link to='/dictionary'> {t('home.vocabulary.learnMore')} </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* 移动端热议话题 */}
        <div className='xl:hidden mt-6'>
          <HotTopicsSidebar />
        </div>
      </div>
    </SiteLayout>
  );
};

export default HomePage;
