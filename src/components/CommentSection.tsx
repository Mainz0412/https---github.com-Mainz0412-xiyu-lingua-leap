import React, { useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiService } from '../api';
import { CommunityComment } from '../types';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/lib/i18n/utils';
import { useAuthStore } from '@/stores/auth.store';

export const CommentSection: React.FC<{ postId: number }> = ({ postId }) => {
  const { t } = useTranslation();
  const { userState } = useAuthStore();
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [text, setText] = useState('');
  const { toast } = useToast();

  const loadComments = useCallback(async () => {
    try {
      const data = await apiService.getComments(postId);
      setComments(data);
    } catch {
      toast({ title: t('community.comments.loadError') });
    }
  }, [postId, toast, t]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleAdd = async () => {
    if (!text.trim()) return;
    try {
      const author =
        userState.isLoggedIn && userState.username
          ? userState.username
          : t('community.post.anonymousUser');
      const comment = await apiService.createComment(postId, author, text);
      setComments(prev => [...prev, comment]);
      setText('');
    } catch {
      toast({ title: t('community.comments.submitError') });
    }
  };

  return (
    <div className='space-y-2'>
      {comments.map(c => (
        <div key={c.id} className='text-sm border-b pb-1'>
          <span className='font-medium mr-2'>{c.author}</span>
          {c.content}
        </div>
      ))}
      <div className='flex gap-2'>
        <Input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={t('community.comments.commentPlaceholder')}
        />
        <Button size='sm' onClick={handleAdd}>
          {t('community.comments.sendButton')}
        </Button>
      </div>
    </div>
  );
};

export default CommentSection;
