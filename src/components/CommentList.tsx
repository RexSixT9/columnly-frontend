import { Fragment } from 'react';
import { MessageSquareIcon } from 'lucide-react';

import { CommentCard, type CommentCardVariant } from '@/components/CommentCard';
import { CommentListSkeleton } from '@/components/feedback/ContentSkeletons';
import { Separator } from '@/components/ui/separator';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { cn } from '@/lib/utils';
import type { Comment } from '@/types';

type CommentListProps = {
  comments: Comment[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  variant?: CommentCardVariant;
  onDelete?: (comment: Comment) => void;
  canDelete?: (comment: Comment) => boolean;
  deletingCommentId?: string | null;
  footer?: React.ReactNode;
  className?: string;
};

export const CommentList = ({
  comments,
  isLoading = false,
  emptyTitle = 'No comments yet',
  emptyDescription = 'Comments will appear here once someone joins the conversation.',
  variant = 'public',
  onDelete,
  canDelete,
  deletingCommentId,
  footer,
  className,
}: CommentListProps) => {
  if (isLoading) return <CommentListSkeleton />;

  if (!comments.length) {
    return (
      <Empty className='min-w-0 py-10'>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <MessageSquareIcon />
          </EmptyMedia>
          <EmptyTitle>{emptyTitle}</EmptyTitle>
          <EmptyDescription>{emptyDescription}</EmptyDescription>
        </EmptyHeader>
        {footer}
      </Empty>
    );
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      {comments.map((comment, index) => (
        <Fragment key={comment._id}>
          <CommentCard
            content={comment.content}
            likesCount={comment.likesCount}
            user={comment.user}
            blog={comment.blog}
            createdAt={comment.createdAt}
            variant={variant}
            canDelete={canDelete?.(comment) ?? Boolean(onDelete)}
            isDeleting={deletingCommentId === comment._id}
            onDelete={onDelete ? () => onDelete(comment) : undefined}
          />
          {index < comments.length - 1 && <Separator />}
        </Fragment>
      ))}
    </div>
  );
};
