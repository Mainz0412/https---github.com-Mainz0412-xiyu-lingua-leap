import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import SiteLayout from '@/components/SiteLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import ListeningItemCard from '@/components/ListeningItemCard';
import AlbumCategoryList from '@/components/AlbumCategoryList';
import {
  getDailySummary,
  getListeningRecommendations,
  getDailyOverview,
  getHskListeningSets,
} from '../api/listening';
import { ListeningRecommendation, DailyOverview } from '../types';
import { useTranslation } from '@/lib/i18n/utils';

const DailyListeningPage: React.FC = () => {
  const { t } = useTranslation();
  const [summary, setSummary] = useState<string[]>([]);
  const [recs, setRecs] = useState<ListeningRecommendation[]>([]);
  const [hskSets, setHskSets] = useState<ListeningRecommendation[]>([]);
  const [dailyOverview, setDailyOverview] = useState<DailyOverview | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [summaryData, recsData, overviewData, hskData] =
          await Promise.all([
            getDailySummary(),
            getListeningRecommendations(),
            getDailyOverview(),
            getHskListeningSets(),
          ]);
        setSummary(summaryData);
        setRecs(recsData);
        setDailyOverview(overviewData);
        setHskSets(hskData);
      } catch (err) {
        setError(t('listening.daily.loadError'));
        toast.error(t('listening.daily.loadError'));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [t]);

  return (
    <SiteLayout>
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 p-4'>
        <ScrollArea className='lg:col-span-2 h-[calc(100vh-180px)] pr-4'>
          <div className='space-y-6'>
            {error && (
              <div className='text-destructive text-center'>{error}</div>
            )}
            <Card className='overflow-hidden'>
              <CardHeader className='p-4 bg-teal-50 dark:bg-teal-900/30'>
                <CardTitle className='text-teal-700 dark:text-teal-300'>
                  {loading || !dailyOverview ? (
                    <Skeleton className='h-6 w-48' />
                  ) : (
                    dailyOverview.title
                  )}
                </CardTitle>
              </CardHeader>
              {loading || !dailyOverview ? (
                <Skeleton className='w-full h-48' />
              ) : (
                <img
                  src={dailyOverview.imageUrl}
                  alt={dailyOverview.title}
                  className='w-full h-48 object-cover'
                />
              )}
              <CardContent className='p-4'>
                <p className='text-sm text-muted-foreground mb-2'>
                  {loading || !dailyOverview ? (
                    <Skeleton className='h-4 w-full' />
                  ) : (
                    dailyOverview.description
                  )}
                </p>
                {loading ? (
                  <div className='space-y-2'>
                    <Skeleton className='h-4 w-3/4' />
                    <Skeleton className='h-4 w-1/2' />
                    <Skeleton className='h-4 w-2/3' />
                  </div>
                ) : (
                  <ul className='list-disc pl-4 space-y-1 text-sm'>
                    {summary.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <div>
              <h2 className='text-xl font-semibold mb-3'>
                {t('listening.daily.hotRecommendations')}
              </h2>
              <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
                {loading
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className='space-y-2'>
                        <Skeleton className='w-full h-32 rounded' />
                        <Skeleton className='h-4 w-full' />
                      </div>
                    ))
                  : recs.map(r => (
                      <ListeningItemCard
                        key={r.id}
                        item={{ ...r, cover: r.cover }}
                        to={`/listening/${r.id}`}
                      />
                    ))}
              </div>
            </div>

            <div>
              <h2 className='text-xl font-semibold mb-3'>
                {t('listening.daily.hskExams')}
              </h2>
              <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className='space-y-2'>
                        <Skeleton className='w-full h-32 rounded' />
                        <Skeleton className='h-4 w-full' />
                      </div>
                    ))
                  : hskSets.map(r => (
                      <ListeningItemCard
                        key={r.id}
                        item={{ ...r, cover: r.cover }}
                        to={`/listening/${r.id}`}
                      />
                    ))}
              </div>
            </div>
          </div>
        </ScrollArea>
        <div className='hidden lg:block'>
          <AlbumCategoryList />
        </div>
        <div className='lg:hidden'>
          <AlbumCategoryList />
        </div>
      </div>
    </SiteLayout>
  );
};

export default DailyListeningPage;
