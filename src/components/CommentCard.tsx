import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { formatDistanceToNowStrict } from 'date-fns';
import Avatar from 'react-avatar';

import { Button } from '@/components/ui/button';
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

import { TrashIcon, SquareArrowOutUpRightIcon } from 'lucide-react';
import type { User, Blog } from '@/types';

export type CommentCardVariant = 'public' | 'admin';

type CommentCardProps = {
  content: string;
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
  variant = 'public',
  onDelete,
  canDelete = false,
  isDeleting = false,
}: CommentCardProps) => {
  const isAdminCard = variant === 'admin';
  const textId = useId();
  const textRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  const createdAtLabel = formatDistanceToNowStrict(new Date(createdAt), {
    addSuffix: true,
  });

  useEffect(() => {
    const element = textRef.current;
    if (!element || expanded) return;

    const measure = () => {
      setIsClamped(element.scrollHeight > element.clientHeight + 1);
    };

    measure();

    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [content, expanded]);

  return (
    <div className='@container min-w-0'>
      <div
        className={cn(
          'group flex min-w-0 flex-col items-start gap-3 rounded-xl p-3 hover:bg-accent/25 @md:flex-row @md:items-start @md:gap-4',
          isAdminCard &&
            'border border-border/70 bg-card/50 p-4 hover:bg-accent/40 @md:items-start',
        )}
      >
        <div className='shrink-0'>
          <Avatar
            name={user?.username ?? ''}
            size={isAdminCard ? '44' : '40'}
            round
          />
        </div>

        <div className='flex min-w-0 flex-1 flex-col gap-2'>
          <div className='flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground'>
            {user ? (
              <span className='min-w-0 max-w-full font-medium wrap-anywhere text-foreground'>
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
              <span
                title={user.email}
                className='max-w-48 min-w-0 truncate text-xs'
              >
                {user.email}
              </span>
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
                  className='shrink-0 cursor-default whitespace-nowrap'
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

          <div className='flex min-w-0 flex-col items-start gap-1'>
            <p
              id={textId}
              ref={textRef}
              className={cn(
                'min-w-0 whitespace-pre-line text-sm leading-relaxed wrap-anywhere text-foreground',
                !expanded && (isAdminCard ? 'line-clamp-8' : 'line-clamp-6'),
                isAdminCard &&
                  'rounded-lg border border-border/60 bg-muted/40 px-3 py-2',
              )}
            >
              {content}
            </p>
            {isClamped && (
              <Button
                variant='link'
                size='sm'
                className='h-auto p-0 text-xs'
                aria-expanded={expanded}
                aria-controls={textId}
                onClick={() => setExpanded((value) => !value)}
              >
                {expanded ? 'Show less' : 'Show more'}
              </Button>
            )}
          </div>

          {(isAdminCard || (canDelete && onDelete)) && (
            <div className='mt-1 flex min-h-8 min-w-0 flex-wrap items-center gap-3'>
              {isAdminCard && blog && (
                <Button
                  variant='link'
                  size='sm'
                  asChild
                >
                  <Link
                    to={`/blogs/${blog.slug}`}
                    viewTransition
                    aria-label={`Go to blog: ${blog.title}`}
                  >
                    Go to blog
                    <SquareArrowOutUpRightIcon data-icon='inline-end' />
                  </Link>
                </Button>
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
                      <AlertDialogTitle>
                        Delete comment by {user?.username ?? 'deleted user'}?
                      </AlertDialogTitle>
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
          )}
        </div>
      </div>
    </div>
  );
};
