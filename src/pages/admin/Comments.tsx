import { useCallback, useState } from 'react';
import {
  useLoaderData,
  useNavigation,
  useRevalidator,
  useSearchParams,
} from 'react-router';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { CommentList } from '@/components/CommentList';
import { PageHeader } from '@/components/PageHeader';
import { columnlyApi } from '@/api';
import { getAuthHeaders, getErrorMessage } from '@/lib/utils';

import type { Comment, PaginatedResponse } from '@/types';

const PAGE_SIZE = 10;

export const Comments = () => {
  const loaderData = useLoaderData() as PaginatedResponse<Comment, 'comments'>;
  const [searchParams, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const revalidator = useRevalidator();

  const { limit, total, comments } = loaderData;
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(
    null,
  );

  const hasMoreComments = comments.length < total;
  const isLoading =
    navigation.state === 'loading' || revalidator.state === 'loading';

  const handleLoadMore = useCallback(() => {
    const nextParams = new URLSearchParams(searchParams);
    const currentLimit =
      Number(searchParams.get('limit')) || limit || PAGE_SIZE;
    nextParams.set('limit', String(currentLimit + PAGE_SIZE));
    setSearchParams(nextParams);
  }, [limit, searchParams, setSearchParams]);

  const handleDelete = useCallback(
    async (comment: Comment) => {
      if (deletingCommentId !== null) return;

      setDeletingCommentId(comment._id);

      try {
        await columnlyApi.delete(`/comments/${comment._id}`, {
          headers: getAuthHeaders(),
        });
        toast.success('Comment removed successfully.');
        void revalidator.revalidate();
      } catch (error) {
        const err =
          error instanceof AxiosError ? (error.response?.data ?? error) : error;
        toast.error(getErrorMessage(err, 'Failed to remove comment.'));
      } finally {
        setDeletingCommentId(null);
      }
    },
    [deletingCommentId, revalidator],
  );

  return (
    <div className='mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8'>
      <PageHeader
        title='All Comments'
        description='Review comments from every blog across Columnly.'
      />

      <CommentList
        comments={comments}
        isLoading={isLoading}
        variant='admin'
        emptyTitle='No comments yet'
        emptyDescription='Comments from readers will appear here.'
        onDelete={handleDelete}
        deletingCommentId={deletingCommentId}
      />

      {comments.length > 0 && (
        <div className='flex justify-center'>
          {hasMoreComments ? (
            <Button
              variant='outline'
              onClick={handleLoadMore}
              disabled={isLoading}
            >
              {isLoading && <Spinner data-icon='inline-start' />}
              Load More
            </Button>
          ) : (
            <div className='flex flex-col items-center gap-1 text-center text-sm'>
              <p className='font-medium'>All comments loaded</p>
              <p className='text-muted-foreground'>
                You have reached the end of the comment list.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
