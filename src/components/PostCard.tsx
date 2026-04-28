import React from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ThumbsUp, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CommunityPost } from '../types';
import { useTranslation } from '@/lib/i18n/utils';

interface PostCardProps {
  post: CommunityPost;
  onLike?: (id: number) => void;
  showActions?: boolean;
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  onLike,
  showActions = true,
}) => {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader className='flex flex-row items-center gap-3 p-4 pb-2 space-y-0'>
        <Avatar className='h-8 w-8'>
          <AvatarImage src={post.avatar} />
          <AvatarFallback>{post.author.slice(0, 1)}</AvatarFallback>
        </Avatar>
        <div className='flex-1'>
          <CardTitle className='text-base font-medium'>{post.author}</CardTitle>
          <span className='text-xs text-muted-foreground'>
            {new Date(post.timestamp * 1000).toLocaleString()}
          </span>
        </div>
      </CardHeader>
      <CardContent className='space-y-2 p-4 pt-0'>
        {post.image && (
          <img
            src={post.image}
            alt={post.title}
            className='rounded-md mb-2 w-full object-cover max-h-64'
          />
        )}
        <Link to={`/community/${post.id}`} className='block'>
          <p className='whitespace-pre-wrap'>{post.content}</p>
        </Link>
      </CardContent>
      {showActions && (
        <CardFooter className='flex gap-2 p-4 pt-2'>
          <Button variant='ghost' size='sm' onClick={() => onLike?.(post.id)}>
            <ThumbsUp className='mr-1 h-4 w-4' /> {post.likes}
          </Button>
          <Button asChild variant='ghost' size='sm'>
            <Link to={`/community/${post.id}`}>
              <MessageCircle className='mr-1 h-4 w-4' />{' '}
              {t('community.actions.comment')}
            </Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};

export default PostCard;
