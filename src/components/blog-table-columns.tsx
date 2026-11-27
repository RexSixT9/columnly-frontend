import { Link } from 'react-router';
import { formatDistanceToNowStrict } from 'date-fns';
import { cn, getUsername, htmlToText } from '@/lib/utils';

import BlogActionDropdown from '@/components/BlogActionDropdown';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import Avatar from 'react-avatar';

import type { Blog, User } from '@/types';
import type { ColumnDef } from '@tanstack/react-table';

export const columns: ColumnDef<Blog>[] = [
  {
    accessorKey: 'title',
    header: 'Title',
    cell: ({ row }) => {
      const blog = row.original;
      return (
        <Link
          to={`/blogs/${blog.slug}`}
          viewTransition
          className='group flex items-center gap-4'
        >
          <figure className='h-17 w-30 shrink-0 overflow-hidden rounded-md'>
            <img
              className='size-full object-cover'
              alt={blog.title}
              width={blog.banner.width}
              height={blog.banner.height}
              src={blog.banner.url}
              loading='lazy'
            />
          </figure>

          <div>
            <div className='mb-1 max-w-[50ch] truncate font-semibold group-hover:underline'>
              {blog.title}
            </div>
            <p className='line-clamp-2 max-w-[50ch] wrap-anywhere text-wrap text-muted-foreground'>
              {htmlToText(blog.content)}
            </p>
          </div>
        </Link>
      );
    },
  },
  {
    accessorKey: 'author',
    header: 'Author',
    cell: ({ row }) => {
      const author = row.getValue('author') as User;
      return (
        <div className='flex items-center gap-2'>
          <Avatar
            name={author.email}
            size='24'
            className='rounded-md'
          />
          <div>{getUsername(author)}</div>
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as 'draft' | 'published';
      const isPublished = status === 'published';

      return (
        <Badge
          variant={isPublished ? 'default' : 'secondary'}
          className='gap-1.5 capitalize'
        >
          <span
            className={cn(
              'size-1.5 rounded-full',
              isPublished ? 'bg-primary-foreground' : 'bg-secondary-foreground',
            )}
          />
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'updatedAt',
    header: 'Updated At',
    cell: ({ row }) => {
      const updatedAt = row.getValue('updatedAt') as string;
      const date = formatDistanceToNowStrict(new Date(updatedAt), {
        addSuffix: true,
      });

      return (
        <Tooltip delayDuration={250}>
          <TooltipTrigger>{date}</TooltipTrigger>
          <TooltipContent>
            {new Date(updatedAt).toLocaleString('en-US', {
              dateStyle: 'long',
              timeStyle: 'short',
            })}
          </TooltipContent>
        </Tooltip>
      );
    },
  },
  {
    id: 'actions',
    enableHiding: true,
    cell: ({ row }) => <BlogActionDropdown blog={row.original} />,
  },
];
