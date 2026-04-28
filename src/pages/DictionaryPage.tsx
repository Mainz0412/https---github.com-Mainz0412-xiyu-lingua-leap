import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import SiteLayout from '@/components/SiteLayout';
import { apiService } from '../api';
import { DictionaryEntry } from '../types';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { useTranslation } from '@/lib/i18n/utils';
import { useSearchParams } from 'react-router-dom';
import StrokeOrderAnimation from '@/components/StrokeOrderAnimation';

const DictionaryPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [results, setResults] = useState<DictionaryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 10;
  const [showStrokeOrder, setShowStrokeOrder] = useState<string | null>(null);
  const { toast } = useToast();

  const handlePlayAudio = async (word: string) => {
    try {
      const url = await apiService.getDictionaryAudioByWord(word);
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok) {
        const text = (await response.text()).slice(0, 200);
        throw new Error(
          `音频请求失败: HTTP ${response.status}; body=${text || 'empty'}`
        );
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('audio')) {
        const text = (await response.text()).slice(0, 200);
        throw new Error(
          `音频响应类型异常: ${contentType || 'unknown'}; body=${text || 'empty'}`
        );
      }

      const audioBlob = await response.blob();
      if (audioBlob.size === 0) {
        throw new Error('音频文件为空');
      }

      const objectUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(objectUrl);
      audio.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        toast({
          title: t('pronunciation.errors.audioPlayError'),
          description: `${t('pronunciation.errors.audioPlayErrorDescription')} (${url})`,
          variant: 'destructive',
        });
      };
      audio.onended = () => URL.revokeObjectURL(objectUrl);
      await audio.play();
    } catch (err) {
      const details = err instanceof Error ? err.message : 'unknown error';
      toast({
        title: t('pronunciation.errors.audioPlayError'),
        description: `${t('pronunciation.errors.audioPlayErrorDescription')}：${details}`,
        variant: 'destructive',
      });
    }
  };

  const fetchEntries = async (searchQuery: string, currentPage: number) => {
    try {
      setLoading(true);
      const data = await apiService.searchDictionary(
        searchQuery,
        currentPage,
        perPage
      );
      setResults(data.entries);
      setTotal(data.total);
    } catch {
      toast({
        title: t('dictionary.errors.searchFailed'),
        description: t('dictionary.errors.searchFailedDescription'),
      });
    } finally {
      setLoading(false);
      setShowStrokeOrder(null);
    }
  };

  const handleSearch = () => {
    setPage(1);
    const q = query.trim();
    if (q) {
      setSearchParams({ q });
    } else {
      setSearchParams({});
    }
  };

  useEffect(() => {
    const currentQuery = searchParams.get('q') || '';
    setQuery(currentQuery);
    fetchEntries(currentQuery, page).catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, page]);

  const handleStrokes = (word: string) => {
    setShowStrokeOrder(prev => (prev === word ? null : word));
  };

  return (
    <SiteLayout>
      <div className='p-4 max-w-3xl mx-auto'>
        <div className='flex items-center gap-2 mb-4'>
          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder={t('dictionary.searchPlaceholder')}
          />
          <Button onClick={handleSearch} disabled={loading}>
            {loading
              ? t('dictionary.searchingButton')
              : t('dictionary.searchButton')}
          </Button>
        </div>
        <div className='space-y-4'>
          {loading && (
            <div className='space-y-2'>
              <Skeleton className='h-4 w-1/2' />
              <Skeleton className='h-4 w-2/3' />
              <Skeleton className='h-4 w-1/3' />
            </div>
          )}
          {!loading &&
            results.map(entry => (
              <Card key={`${entry.id}-${entry.word}-${entry.pinyin}`}>
                <CardHeader>
                  <CardTitle className='text-2xl'>{entry.word}</CardTitle>
                  <CardDescription>{entry.pinyin}</CardDescription>
                </CardHeader>
                <CardContent className='space-y-2'>
                  {showStrokeOrder === entry.word && (
                    <Alert>
                      <AlertTitle>{t('dictionary.strokeOrder')}</AlertTitle>
                      <AlertDescription>
                        <StrokeOrderAnimation
                          text={entry.word}
                          loadingText={t('dictionary.strokeOrderLoading')}
                          emptyText={t('dictionary.strokeOrderNoChinese')}
                          errorText={t('dictionary.strokeOrderLoadFailed')}
                        />
                      </AlertDescription>
                    </Alert>
                  )}
                  <p>{entry.definition}</p>
                  {entry.example && (
                    <p className='text-sm text-muted-foreground'>
                      {entry.example}
                    </p>
                  )}
                </CardContent>
                <CardFooter className='flex gap-2'>
                  <Button size='sm' onClick={() => handlePlayAudio(entry.word)}>
                    {t('dictionary.followReading')}
                  </Button>
                  <Button size='sm' onClick={() => handleStrokes(entry.word)}>
                    {t('dictionary.writeCharacter')}
                  </Button>
                  <Button size='sm' variant='secondary' asChild>
                    <a
                      href={`https://baike.baidu.com/item/${encodeURIComponent(
                        entry.word
                      )}`}
                      target='_blank'
                      rel='noopener noreferrer'
                    >
                      {t('dictionary.baikeLink')}
                    </a>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          {!loading && results.length === 0 && query && (
            <Alert variant='destructive'>
              <AlertTitle>{t('dictionary.noResults')}</AlertTitle>
              <AlertDescription>
                {t('dictionary.noResultsDescription')}
              </AlertDescription>
            </Alert>
          )}
          {!loading && results.length > 0 && (
            <Pagination className='mt-4'>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href='#'
                    onClick={e => {
                      e.preventDefault();
                      if (page > 1) setPage(page - 1);
                    }}
                  />
                </PaginationItem>
                {Array.from({ length: Math.ceil(total / perPage) }, (_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      href='#'
                      isActive={page === i + 1}
                      onClick={e => {
                        e.preventDefault();
                        setPage(i + 1);
                      }}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    href='#'
                    onClick={e => {
                      e.preventDefault();
                      if (page < Math.ceil(total / perPage)) setPage(page + 1);
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </div>
      </div>
    </SiteLayout>
  );
};

export default DictionaryPage;
