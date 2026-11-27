import { Link } from 'react-router';
import { formatDistanceToNowStrict } from 'date-fns';
import Avatar from 'react-avatar';

import BlogActionDropdown from '@/components/BlogActionDropdown';
import BlogTable from '@/components/BlogTable';
import { columns } from '@/components/blog-table-columns';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn, getUsername, htmlToText } from '@/lib/utils';
import type { Blog } from '@/types';

type AdminBlogListProps = {
  blogs: Blog[];
};

const AdminBlogCard = ({ blog }: { blog: Blog }) => {
  const isPublished = blog.status === 'published';

  return (
    <Card
      size='sm'
      className='min-w-0'
    >
      <CardHeader className='grid-cols-[1fr_auto] gap-2'>
        <div className='min-w-0'>
          <Link
            to={`/blogs/${blog.slug}`}
            viewTransition
            className='block min-w-0'
          >
            <CardTitle className='wrap-anywhere leading-snug group-hover/card:underline'>
              {blog.title}
            </CardTitle>
          </Link>
        </div>

        <CardAction>
          <BlogActionDropdown blog={blog} />
        </CardAction>

        <CardDescription className='col-span-2 line-clamp-2 wrap-anywhere'>
          {htmlToText(blog.content)}
        </CardDescription>
      </CardHeader>

      <CardContent className='flex min-w-0 flex-col gap-3'>
        {blog.banner?.url ? (
          <Link
            to={`/blogs/${blog.slug}`}
            viewTransition
            aria-label={`View ${blog.title}`}
            className='block min-w-0 overflow-hidden rounded-lg'
          >
            <img
              src={blog.banner.url}
              alt={blog.title}
              width={blog.banner.width}
              height={blog.banner.height}
              loading='lazy'
              className='aspect-[21/9] w-full object-cover'
            />
          </Link>
        ) : null}

        <div className='flex min-w-0 items-center gap-2'>
          <Avatar
            name={blog.author?.email ?? ''}
            size='24'
            className='shrink-0 rounded-md'
          />
          <span className='min-w-0 truncate text-sm'>
            {getUsername(blog.author)}
          </span>
        </div>
      </CardContent>

      <CardFooter className='flex flex-wrap items-center justify-between gap-2 border-t'>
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
          {blog.status}
        </Badge>
        <time
          dateTime={blog.updatedAt}
          className='text-xs text-muted-foreground'
        >
          Updated{' '}
          {formatDistanceToNowStrict(new Date(blog.updatedAt), {
            addSuffix: true,
          })}
        </time>
      </CardFooter>
    </Card>
  );
};

export const AdminBlogList = ({ blogs }: AdminBlogListProps) => (
  <>
    <div className='hidden min-w-0 md:block'>
      <BlogTable
        columns={columns}
        data={blogs}
      />
    </div>

    <div className='flex min-w-0 flex-col gap-3 md:hidden'>
      {blogs.map((blog) => (
        <AdminBlogCard
          key={blog._id}
          blog={blog}
        />
      ))}
    </div>
  </>
);
