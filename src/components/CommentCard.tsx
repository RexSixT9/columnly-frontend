import { Link } from 'react-router';
import { formatDistanceToNowStrict } from 'date-fns';
import Avatar from 'react-avatar';

import { Button } from '@/components/ui/button';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import {
  ThumbsUpIcon,
  TrashIcon,
  SquareArrowOutUpRightIcon,
} from 'lucide-react';
import type { User, Blog } from '@/types';

export type CommentCardVariant = 'public' | 'admin';

type CommentCardProps = {
  content: string;
  likesCount: number;
  user: User | null;
  blog: Blog;
  createdAt: string;
  variant?: CommentCardVariant;
  onDelete?: () => void;
  canDelete?: boolean;
  isDeleting?: boolean;
};

export const CommentCard = ({
  content,
  user,
  blog,
  createdAt,
  likesCount,
  variant = 'public',
  onDelete,
  canDelete = false,
  isDeleting = false,
}: CommentCardProps) => {
  const isAdminCard = variant === 'admin';
  const createdAtLabel = formatDistanceToNowStrict(new Date(createdAt), {
    addSuffix: true,
  });

  return (
    <div className='@container'>
      <div
        className={cn(
          'group flex flex-col items-start gap-4 rounded-xl p-3 hover:bg-accent/25 @md:flex-row @md:items-stretch',
          isAdminCard &&
            'border border-border/70 bg-card/50 p-4 hover:bg-accent/40 @md:items-start',
        )}
      >
        <Avatar
          name={user?.username ?? ''}
          size={isAdminCard ? '44' : '40'}
          round
        />

        <div className='flex min-w-0 flex-1 flex-col gap-2'>
          <div className='flex flex-wrap items-center gap-2 text-sm text-muted-foreground'>
            {user ? (
              <span className='font-medium text-foreground'>
                {user.username}
              </span>
            ) : (
              <Tooltip delayDuration={250}>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={0}
                    className='cursor-default italic text-destructive/80'
                  >
                    Deleted user
                  </span>
                </TooltipTrigger>
                <TooltipContent>This user has been deleted.</TooltipContent>
              </Tooltip>
            )}

            {isAdminCard && user?.email && (
              <span className='max-w-48 truncate text-xs'>{user.email}</span>
            )}

            {isAdminCard && user?.role === 'admin' && (
              <Badge
                variant='outline'
                className='px-1.5 py-0 text-[10px] capitalize'
              >
                Admin
              </Badge>
            )}

            <span
              aria-hidden='true'
              className='size-1 rounded-full bg-muted-foreground/50'
            />

            <Tooltip delayDuration={250}>
              <TooltipTrigger asChild>
                <time
                  dateTime={createdAt}
                  tabIndex={0}
                  className='cursor-default'
                >
                  {createdAtLabel}
                </time>
              </TooltipTrigger>
              <TooltipContent>
                {new Date(createdAt).toLocaleString('en-US', {
                  dateStyle: 'long',
                  timeStyle: 'short',
                })}
              </TooltipContent>
            </Tooltip>
          </div>

          <p
            className={cn(
              'max-w-[60ch] text-sm leading-relaxed text-foreground',
              isAdminCard &&
                'rounded-lg border border-border/60 bg-muted/40 px-3 py-2',
            )}
          >
            {content}
          </p>

          <div className='mt-1 flex min-h-8 flex-wrap items-center gap-3'>
            <span
              className='inline-flex items-center gap-1 text-sm text-muted-foreground'
              aria-label={`${likesCount} likes`}
            >
              <ThumbsUpIcon className='size-4' />
              {likesCount}
            </span>

            {isAdminCard && blog && (
              <Link
                to={`/blogs/${blog.slug}`}
                viewTransition
                className='inline-flex min-w-0 items-center gap-1 text-xs font-medium text-primary hover:underline'
              >
                <span className='max-w-[28ch] truncate'>on {blog.title}</span>
                <SquareArrowOutUpRightIcon className='size-3.5 shrink-0' />
              </Link>
            )}

            {canDelete && onDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant='ghost'
                    size='sm'
                    disabled={isDeleting}
                    aria-label={`Remove comment by ${user?.username ?? 'deleted user'}`}
                  >
                    {isDeleting ? (
                      <Spinner data-icon='inline-start' />
                    ) : (
                      <TrashIcon data-icon='inline-start' />
                    )}
                    Remove
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete comment?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This comment will be permanently removed. This action
                      cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      variant='destructive'
                      onClick={onDelete}
                    >
                      Delete comment
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>

        {isAdminCard && blog?.banner?.url && (
          <Link
            to={`/blogs/${blog.slug}`}
            viewTransition
            aria-label={`View blog ${blog.title}`}
            className='block w-full shrink-0 overflow-hidden rounded-lg @md:w-40'
          >
            <AspectRatio
              ratio={21 / 9}
              className='overflow-hidden rounded-lg'
            >
              <img
                alt={blog.title}
                src={blog.banner.url}
                width={blog.banner.width}
                height={blog.banner.height}
                loading='lazy'
                className='size-full object-cover'
              />
            </AspectRatio>
          </Link>
        )}
      </div>
    </div>
  );
};
