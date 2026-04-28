import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { apiService } from '../api';
import { CommunityPost } from '../types';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/lib/i18n/utils';

const CommunityHotTopics: React.FC = () => {
  const { t } = useTranslation();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const data = await apiService.getTrending();
        setPosts(data.slice(0, 5));
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('community.hotTopics.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className='space-y-2'>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className='h-4 w-full' />
            ))}
          </div>
        ) : (
          <ol className='space-y-2 text-sm'>
            {posts.map((p, idx) => (
              <li key={p.id}>
                <Link to={`/community/${p.id}`} className='hover:text-primary'>
                  {idx + 1}. {p.content.slice(0, 20)}
                </Link>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
};

export default CommunityHotTopics;
