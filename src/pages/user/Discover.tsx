import { Link, useLoaderData, useNavigation } from 'react-router';
import {
  ArrowRightIcon,
  BookOpenIcon,
  Clock3Icon,
  TrendingUpIcon,
} from 'lucide-react';

import { BlogCard } from '@/components/BlogCard';
import { Page } from '@/components/Page';
import { PageHeader } from '@/components/PageHeader';
import { BlogGridSkeleton } from '@/components/feedback/ContentSkeletons';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { getUsername } from '@/lib/utils';

import type { DiscoveryMode } from '@/routes/loaders/user/discover';
import type { Blog, PaginatedResponse } from '@/types';

/** Keep these discovery views light even when many posts are available. */
const VISIBLE_BLOGS = 12;

const COPY = {
  latest: {
    title: 'Latest stories',
    description: 'Fresh ideas and new writing from the Columnly community.',
    note: 'Ordered by publish date, newest first.',
    emptyTitle: 'No stories published yet',
    emptyDescription:
      'New articles will appear here as soon as they are published.',
  },
  popular: {
    title: 'Most appreciated',
    description: 'The articles readers like and discuss the most.',
    note: 'Ranked by likes, comments, and views across recent articles.',
    emptyTitle: 'Nothing to rank yet',
    emptyDescription:
      'Once readers start liking and commenting, the standout posts will show up here.',
  },
} as const;

export const Discover = ({ mode }: { mode: DiscoveryMode }) => {
  const loaderData = useLoaderData() as PaginatedResponse<Blog, 'blogs'>;
  const navigation = useNavigation();
  const copy = COPY[mode];
  const Icon = mode === 'latest' ? Clock3Icon : TrendingUpIcon;

  const blogs = (loaderData?.blogs ?? []).slice(0, VISIBLE_BLOGS);
  const isLoading = navigation.state === 'loading';

  return (
    <Page>
      <section className='container flex min-w-0 flex-col gap-6'>
        <PageHeader
          title={copy.title}
          description={copy.description}
          actions={
            <Button
              variant='outline'
              asChild
            >
              <Link
                to='/blogs'
                viewTransition
              >
                Browse all blogs
                <ArrowRightIcon data-icon='inline-end' />
              </Link>
            </Button>
          }
        />

        <p className='flex items-center gap-2 text-sm text-muted-foreground'>
          <Icon
            className='size-4 shrink-0'
            aria-hidden='true'
          />
          {copy.note}
        </p>

        {isLoading ? (
          <BlogGridSkeleton count={9} />
        ) : blogs.length === 0 ? (
          <Empty className='min-w-0 py-12'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <BookOpenIcon />
              </EmptyMedia>
              <EmptyTitle>{copy.emptyTitle}</EmptyTitle>
              <EmptyDescription>{copy.emptyDescription}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                variant='outline'
                asChild
              >
                <Link
                  to='/blogs'
                  viewTransition
                >
                  Browse all blogs
                  <ArrowRightIcon data-icon='inline-end' />
                </Link>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <ul className='grid min-w-0 gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3'>
            {blogs.map((blog) => (
              <li
                key={blog._id}
                className='min-w-0'
              >
                <BlogCard
                  bannerUrl={blog.banner?.url ?? ''}
                  bannerWidth={blog.banner?.width ?? 640}
                  bannerHeight={blog.banner?.height ?? 360}
                  title={blog.title}
                  content={blog.content}
                  slug={blog.slug}
                  authorName={getUsername(blog.author)}
                  publishedAt={
                    blog.publishedAt ??
                    blog.updatedAt ??
                    blog.createdAt ??
                    new Date().toISOString()
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </Page>
  );
};

export const Latest = () => <Discover mode='latest' />;
export const Popular = () => <Discover mode='popular' />;
