import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '@/lib/i18n/utils';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PlayCircle } from 'lucide-react';

export interface ListeningItem {
  id: number | string;
  title: string;
  cover: string;
  description?: string;
  source?: string;
}

interface ListeningItemCardProps {
  item: ListeningItem;
  showPlayButton?: boolean;
  to?: string;
}

const ListeningItemCard: React.FC<ListeningItemCardProps> = ({
  item,
  showPlayButton = true,
  to,
}) => (
  <div className={to ? 'cursor-pointer' : undefined}>
    {to ? (
      <Link to={to} className='block'>
        <Card className='overflow-hidden'>
          <ListeningCardContent item={item} showPlayButton={showPlayButton} />
        </Card>
      </Link>
    ) : (
      <Card className='overflow-hidden'>
        <ListeningCardContent item={item} showPlayButton={showPlayButton} />
      </Card>
    )}
  </div>
);

const ListeningCardContent: React.FC<{
  item: ListeningItem;
  showPlayButton: boolean;
}> = ({ item, showPlayButton }) => (
  <>
    <div className='relative'>
      <img
        src={item.cover}
        alt={item.title}
        className='w-full h-40 object-cover'
      />
      {showPlayButton && (
        <div className='absolute inset-0 bg-black/30 flex items-center justify-center'>
          <PlayCircle className='w-12 h-12 text-white' />
        </div>
      )}
    </div>
    <CardHeader className='p-4'>
      <CardTitle className='text-base'>{item.title}</CardTitle>
    </CardHeader>
    {(item.description || item.source) && (
      <>
        <CardContent className='p-4 pt-0'>
          {item.description && (
            <p className='text-sm text-muted-foreground'>{item.description}</p>
          )}
        </CardContent>
        {item.source && (
          <CardFooter className='p-4 pt-0'>
            <p className='text-xs text-muted-foreground'>{item.source}</p>
          </CardFooter>
        )}
      </>
    )}
  </>
);

export default ListeningItemCard;
