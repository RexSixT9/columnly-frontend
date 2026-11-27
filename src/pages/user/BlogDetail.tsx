import { useCallback, useMemo, useState } from 'react';
import { useLoaderData, useNavigate, useRevalidator } from 'react-router';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Markdown } from 'tiptap-markdown';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import Avatar from 'react-avatar';

import { Button } from '@/components/ui/button';
import { Page } from '@/components/Page';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CommentForm } from '@/components/CommentForm';
import { CommentList } from '@/components/CommentList';
import { useUser } from '@/hooks/useUser';
import { columnlyApi } from '@/api';
import {
  cn,
  getApiErrorCode,
  getAuthHeaders,
  getErrorMessage,
  getReadingTime,
  getUsername,
  htmlToText,
  isBlogLiked,
  setBlogLiked,
} from '@/lib/utils';
import type { PublicBlogDetailData } from '@/routes/loaders/user/blogDetailWithComments';

import {
  ArrowLeftIcon,
  Link2Icon,
  MessageSquareIcon,
  Share2Icon,
  ThumbsUpIcon,
} from 'lucide-react';
import {
  IconBrandFacebook,
  IconBrandLinkedin,
  IconBrandTwitter,
} from '@tabler/icons-react';

import type { Comment } from '@/types';
import type { DropdownMenuProps } from '@radix-ui/react-dropdown-menu';

interface ShareDropdownProps extends DropdownMenuProps {
  blogTitle: string;
}

export const ShareDropdown = ({
  blogTitle,
  children,
  ...props
}: ShareDropdownProps) => {
  const blogUrl = window.location.href;
  const shareText = `Check out this blog post: "${blogTitle}" - ${blogUrl}`;

  const SHARE_LINKS = useMemo(() => {
    return {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(blogUrl)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
      linkedin: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(blogUrl)}&title=${encodeURIComponent(blogTitle)}`,
    };
  }, [blogUrl, blogTitle, shareText]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(blogUrl);
      toast.success('Blog URL copied to clipboard');
    } catch (err) {
      toast.error('Failed to copy URL');
      console.error('Failed to copy URL:', err);
    }
  }, [blogUrl]);

  const shareOnSocial = useCallback((platformUrl: string) => {
    window.open(platformUrl, '_blank', 'noopener,noreferrer');
  }, []);

  return (
    <DropdownMenu {...props}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent className='min-w-40'>
        <DropdownMenuGroup>
          <DropdownMenuItem
            onSelect={() => shareOnSocial(SHARE_LINKS.facebook)}
          >
            <IconBrandFacebook />
            Facebook
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => shareOnSocial(SHARE_LINKS.twitter)}>
            <IconBrandTwitter />
            Twitter
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => shareOnSocial(SHARE_LINKS.linkedin)}
          >
            <IconBrandLinkedin />
            LinkedIn
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleCopy}>
            <Link2Icon />
            Copy Link
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const BlogDetail = () => {
  const navigate = useNavigate();
  const loggedInUser = useUser();
  const { blog, comments } = useLoaderData() as PublicBlogDetailData;

  const revalidator = useRevalidator();
  const userEmail = loggedInUser?.email;

  // Mutation results are applied optimistically, then released once the route
  // loader confirms them. This avoids an effect that would overwrite pending
  // updates while a revalidation is still in flight.
  const [likeCountOverride, setLikeCountOverride] = useState<{
    blogId: string;
    count: number;
  } | null>(null);
  const [commentCountOverride, setCommentCountOverride] = useState<{
    blogId: string;
    count: number;
  } | null>(null);
  const [, setLikeVersion] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(
    null,
  );

  const likesCount =
    likeCountOverride?.blogId === blog._id
      ? likeCountOverride.count
      : (blog.likesCount ?? 0);
  const commentsCount =
    commentCountOverride?.blogId === blog._id
      ? commentCountOverride.count
      : Math.max(blog.commentsCount ?? 0, comments.length);
  // Re-read the local cache on every render; setLikeVersion below forces a
  // re-render whenever a like mutation changes it.
  const isLiked = userEmail
    ? isBlogLiked({ email: userEmail }, blog._id)
    : false;

  const revalidate = useCallback(async () => {
    try {
      await revalidator.revalidate();
      // Let the router commit the fresh loader data before dropping the
      // optimistic value, so the counter never flickers backwards.
      requestAnimationFrame(() => {
        setLikeCountOverride(null);
        setCommentCountOverride(null);
      });
    } catch {
      // Keep the optimistic value when revalidation fails; the route error
      // boundary reports loader failures.
    }
  }, [revalidator]);

  const editor = useEditor({
    extensions: [StarterKit, Markdown],
    content: blog?.content,
    editable: false,
    autofocus: false,
  });

  const readingTime = useMemo(
    () => getReadingTime(htmlToText(blog.content)),
    [blog.content],
  );

  const handleLike = useCallback(async () => {
    if (isLiking || !loggedInUser) return;

    const willLike = !isLiked;
    setIsLiking(true);

    try {
      if (willLike) {
        const { data } = await columnlyApi.post<{ likesCount?: number }>(
          `/likes/blog/${blog._id}`,
          undefined,
          { headers: getAuthHeaders() },
        );

        setLikeCountOverride({
          blogId: blog._id,
          count:
            typeof data?.likesCount === 'number'
              ? data.likesCount
              : likesCount + 1,
        });
        setBlogLiked(loggedInUser, blog._id, true);
      } else {
        const { data } = await columnlyApi.delete<{ likesCount?: number }>(
          `/likes/blog/${blog._id}`,
          { headers: getAuthHeaders() },
        );

        setLikeCountOverride({
          blogId: blog._id,
          count:
            typeof data?.likesCount === 'number'
              ? Math.max(0, data.likesCount)
              : Math.max(0, likesCount - 1),
        });
        setBlogLiked(loggedInUser, blog._id, false);
      }

      setLikeVersion((version) => version + 1);
      void revalidate();
    } catch (error) {
      const code = getApiErrorCode(error);

      // The API has no "did I like this?" endpoint, so an out-of-sync local
      // state can produce these responses. Treat them as state corrections.
      if (code === 'AlreadyLiked' || code === 'NotLiked') {
        const liked = code === 'AlreadyLiked';
        setBlogLiked(loggedInUser, blog._id, liked);
        setLikeVersion((version) => version + 1);
        toast.info(
          liked
            ? 'You have already liked this article.'
            : 'You had already removed your like.',
        );
        void revalidate();
      } else {
        const err =
          error instanceof AxiosError ? (error.response?.data ?? error) : error;
        toast.error(getErrorMessage(err, 'Failed to update like.'));
      }
    } finally {
      setIsLiking(false);
    }
  }, [blog._id, isLiked, isLiking, likesCount, loggedInUser, revalidate]);

  const handleCommentSubmit = useCallback(
    async (content: string) => {
      setIsSubmittingComment(true);

      try {
        await columnlyApi.post(
          `/comments/blog/${blog._id}`,
          { content },
          { headers: getAuthHeaders() },
        );

        setCommentCountOverride({
          blogId: blog._id,
          count: commentsCount + 1,
        });
        toast.success('Comment posted successfully.');
        void revalidate();
        return true;
      } catch (error) {
        const err =
          error instanceof AxiosError ? (error.response?.data ?? error) : error;
        toast.error(getErrorMessage(err, 'Failed to post comment.'));
        return false;
      } finally {
        setIsSubmittingComment(false);
      }
    },
    [blog._id, commentsCount, revalidate],
  );

  const handleCommentDelete = useCallback(
    async (comment: Comment) => {
      setDeletingCommentId(comment._id);

      try {
        await columnlyApi.delete(`/comments/${comment._id}`, {
          headers: getAuthHeaders(),
        });

        setCommentCountOverride({
          blogId: blog._id,
          count: Math.max(0, commentsCount - 1),
        });
        toast.success('Comment removed successfully.');
        void revalidate();
      } catch (error) {
        const err =
          error instanceof AxiosError ? (error.response?.data ?? error) : error;
        toast.error(getErrorMessage(err, 'Failed to remove comment.'));
      } finally {
        setDeletingCommentId(null);
      }
    },
    [blog._id, commentsCount, revalidate],
  );

  return (
    <Page>
      <article className='relative container mx-auto max-w-180 px-4 pt-6 pb-12 sm:px-6 lg:px-8'>
        <div className='flex flex-col gap-6'>
          <Button
            variant='outline'
            size='icon'
            onClick={() => navigate(-1)}
            aria-label='Go back'
            className='sm:sticky sm:top-20 sm:z-10 self-start'
          >
            <ArrowLeftIcon />
          </Button>

          <div className='flex min-w-0 flex-col gap-4'>
            <h1 className='min-w-0 text-3xl leading-tight font-semibold wrap-anywhere text-balance md:text-4xl'>
              {blog.title}
            </h1>

            <div className='flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground'>
              <div className='flex items-center gap-2'>
                <Avatar
                  name={blog.author.email}
                  size='32'
                  round
                />
                <span className='font-medium text-foreground'>
                  {getUsername(blog.author)}
                </span>
              </div>

              <Separator
                orientation='vertical'
                className='hidden rounded-full data-[orientation=vertical]:size-1 sm:block'
              />

              <span>{readingTime} min read</span>

              <Separator
                orientation='vertical'
                className='hidden rounded-full data-[orientation=vertical]:size-1 sm:block'
              />

              <time dateTime={blog.publishedAt}>
                {blog.publishedAt
                  ? new Date(blog.publishedAt).toLocaleDateString('en-US', {
                      dateStyle: 'medium',
                    })
                  : 'Not published'}
              </time>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
              <Button
                variant={isLiked ? 'secondary' : 'ghost'}
                aria-pressed={isLiked}
                aria-label={isLiked ? 'Unlike article' : 'Like article'}
                title={
                  loggedInUser ? undefined : 'Sign in to like this article'
                }
                disabled={!loggedInUser || isLiking}
                onClick={handleLike}
              >
                {isLiking ? (
                  <Spinner data-icon='inline-start' />
                ) : (
                  <ThumbsUpIcon
                    data-icon='inline-start'
                    className={cn(isLiked && 'fill-current')}
                  />
                )}
                {likesCount}
              </Button>

              <Button
                variant='ghost'
                asChild
              >
                <a href='#comments'>
                  <MessageSquareIcon data-icon='inline-start' />
                  {commentsCount}
                </a>
              </Button>

              <ShareDropdown blogTitle={blog.title}>
                <Button
                  variant='ghost'
                  className='sm:ms-auto'
                >
                  <Share2Icon data-icon='inline-start' />
                  Share
                </Button>
              </ShareDropdown>
            </div>
          </div>

          <Separator className='opacity-40' />

          <AspectRatio
            ratio={21 / 9}
            className='w-full overflow-hidden rounded-xl bg-border'
          >
            {blog.banner?.url ? (
              <img
                src={blog.banner.url}
                width={blog.banner.width ?? 1280}
                height={blog.banner.height ?? 540}
                alt={`Banner image for ${blog.title}`}
                loading='lazy'
                className='size-full object-cover'
              />
            ) : (
              <div className='flex size-full items-center justify-center bg-muted-foreground/10 text-sm text-muted-foreground'>
                No image available
              </div>
            )}
          </AspectRatio>

          <div className='wrap-break-word max-w-full'>
            <EditorContent editor={editor} />
          </div>
        </div>

        <Separator className='my-8' />

        <section
          id='comments'
          className='flex scroll-mt-24 flex-col gap-4'
        >
          <div className='flex flex-col gap-1'>
            <h2 className='text-xl font-semibold tracking-tight'>Comments</h2>
            <p className='text-sm text-muted-foreground'>
              Share a thought or join the discussion.
            </p>
          </div>

          <CommentForm
            isSubmitting={isSubmittingComment}
            disabled={!loggedInUser}
            onSubmit={handleCommentSubmit}
          />

          {!loggedInUser && (
            <p className='text-sm text-muted-foreground'>
              Sign in to post a comment.
            </p>
          )}

          <CommentList
            comments={comments}
            onDelete={handleCommentDelete}
            canDelete={(comment) =>
              Boolean(
                loggedInUser &&
                comment.user &&
                (loggedInUser.role === 'admin' ||
                  comment.user.username === loggedInUser.username),
              )
            }
            deletingCommentId={deletingCommentId}
            emptyTitle='No comments yet'
            emptyDescription='Be the first to share your thoughts on this article.'
          />
        </section>
      </article>
    </Page>
  );
};
