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
import { AdminPage } from '@/components/layouts/AdminPage';
import { AdminListFooter } from '@/components/layouts/AdminListFooter';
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
    <AdminPage>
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

      <AdminListFooter
        noun='comments'
        from={total === 0 ? 0 : 1}
        to={comments.length}
        total={total}
      >
        {hasMoreComments ? (
          <Button
            variant='outline'
            onClick={handleLoadMore}
            disabled={isLoading}
          >
            {isLoading && <Spinner data-icon='inline-start' />}
            Load More
          </Button>
        ) : null}
      </AdminListFooter>
    </AdminPage>
  );
};
