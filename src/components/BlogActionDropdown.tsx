import { Link, useFetcher } from 'react-router';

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

import type { Blog } from '@/types';

const BlogActionDropdown = ({ blog }: { blog: Blog }) => {
  const fetcher = useFetcher();
  const isPublished = blog.status === 'published';

  const isChanging = fetcher.state !== 'idle';
  const isUpdating = isChanging && fetcher.formMethod === 'PUT';
  const isDeleting = isChanging && fetcher.formMethod === 'DELETE';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          className='text-muted-foreground data-[state=open]:bg-muted flex size-8'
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
                    ? 'Are you sure you want to unpublish this blog?'
                    : 'Are you sure you want to publish this blog?'}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    const formData = new FormData();
                    formData.append(
                      'status',
                      isPublished ? 'draft' : 'published',
                    );

                    fetcher.submit(formData, {
                      method: 'PUT',
                      action: `/admin/blogs/${blog.slug}/edit`,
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
                <AlertDialogTitle>Delete Blog</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this blog? This action cannot
                  be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant='destructive'
                  onClick={() => {
                    fetcher.submit(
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
                  Delete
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
