import { useEffect, useRef } from 'react';
import { Link, useFetcher, useRevalidator } from 'react-router';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Spinner } from '@/components/ui/spinner';
import {
  MoreHorizontalIcon,
  PencilIcon,
  Send,
  Trash2Icon,
} from 'lucide-react';

import { getErrorMessage } from '@/lib/utils';
import type { ActionResponse, Blog } from '@/types';

type StatusResponse = ActionResponse<{ blog: Blog; status: Blog['status'] }>;

const BlogActionDropdown = ({ blog }: { blog: Blog }) => {
  const statusFetcher = useFetcher<StatusResponse>();
  const deleteFetcher = useFetcher<ActionResponse>();
  const revalidator = useRevalidator();

  const handledStatusResult = useRef<StatusResponse | undefined>(undefined);
  const handledDeleteResult = useRef<ActionResponse | undefined>(undefined);

  const isPublished = blog.status === 'published';
  const isUpdating = statusFetcher.state !== 'idle';
  const isDeleting = deleteFetcher.state !== 'idle';
  const statusResult = statusFetcher.data;
  const deleteResult = deleteFetcher.data;

  useEffect(() => {
    if (!statusResult || handledStatusResult.current === statusResult) return;
    handledStatusResult.current = statusResult;

    if (statusResult.ok) {
      toast.success(
        statusResult.data?.status === 'published'
          ? 'Blog published successfully.'
          : 'Blog moved to drafts.',
      );
      void revalidator.revalidate();
      return;
    }

    toast.error(getErrorMessage(statusResult.err, 'Failed to update status.'));
  }, [revalidator, statusResult]);

  useEffect(() => {
    if (!deleteResult || handledDeleteResult.current === deleteResult) return;
    handledDeleteResult.current = deleteResult;

    if (deleteResult.ok) {
      toast.success('Blog deleted successfully.');
      void revalidator.revalidate();
      return;
    }

    toast.error(getErrorMessage(deleteResult.err, 'Failed to delete blog.'));
  }, [deleteResult, revalidator]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon-sm'
          className='text-muted-foreground data-[state=open]:bg-muted'
          aria-label={`Actions for ${blog.title}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align='end'
        className='min-w-32'
      >
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link
              to={`/admin/blogs/${blog.slug}/edit`}
              viewTransition
              className='flex items-center gap-2'
            >
              <PencilIcon />
              Edit
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem
                onSelect={(event) => event.preventDefault()}
                disabled={isUpdating}
              >
                <Send />
                {isPublished ? 'Unpublish' : 'Publish'}
              </DropdownMenuItem>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {isPublished ? 'Unpublish Blog' : 'Publish Blog'}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {isPublished
                    ? 'Move this article back to drafts? Readers will no longer see it.'
                    : 'Publish this article so readers can find it?'}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  disabled={isUpdating}
                  onClick={() => {
                    const formData = new FormData();
                    formData.append(
                      'status',
                      isPublished ? 'draft' : 'published',
                    );

                    void statusFetcher.submit(formData, {
                      method: 'PUT',
                      action: `/admin/blogs/${blog.slug}/status`,
                      encType: 'multipart/form-data',
                    });
                  }}
                >
                  {isUpdating ? (
                    <Spinner data-icon='inline-start' />
                  ) : (
                    <Send data-icon='inline-start' />
                  )}
                  {isPublished ? 'Unpublish' : 'Publish'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem
                variant='destructive'
                onSelect={(event) => event.preventDefault()}
                disabled={isDeleting}
              >
                <Trash2Icon />
                Delete
              </DropdownMenuItem>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete blog post?</AlertDialogTitle>
                <AlertDialogDescription>
                  “{blog.title}” will be permanently removed. This action cannot
                  be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant='destructive'
                  disabled={isDeleting}
                  onClick={() => {
                    void deleteFetcher.submit(
                      { blogId: blog._id },
                      {
                        action: '/admin/blogs',
                        method: 'DELETE',
                        encType: 'application/json',
                      },
                    );
                  }}
                >
                  {isDeleting ? (
                    <Spinner data-icon='inline-start' />
                  ) : (
                    <Trash2Icon data-icon='inline-start' />
                  )}
                  Delete blog post
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default BlogActionDropdown;
