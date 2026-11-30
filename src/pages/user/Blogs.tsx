import { motion } from 'motion/react';
import { useLoaderData, useNavigation, useSearchParams } from 'react-router';
import { cn, getUsername } from '@/lib/utils';

import { BlogCard } from '@/components/BlogCard';
import { Page } from '@/components/Page';
import { BlogGridSkeleton } from '@/components/feedback/ContentSkeletons';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

import { BookOpenIcon } from 'lucide-react';

import type { Variants } from 'motion/react';
import type { Blog as BlogType, PaginatedResponse } from '@/types';

const PAGE_SIZE = 9;

const listVariants: Variants = {
  to: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants: Variants = {
  from: { opacity: 0 },
  to: {
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
};

const Blogs = ({ className, ...props }: React.ComponentProps<'section'>) => {
  const loaderData = useLoaderData() as PaginatedResponse<BlogType, 'blogs'>;
  const [searchParams, setSearchParams] = useSearchParams();
  const navigation = useNavigation();

  const blogs = loaderData?.blogs ?? [];
  const total = loaderData?.total ?? 0;
  const isEmpty = blogs.length === 0;
  const hasMore = blogs.length < total;
  const isLoading = navigation.state === 'loading';

  const handleSeeMore = () => {
    const requestedLimit = Number(searchParams.get('limit'));
    const currentLimit =
      Number.isFinite(requestedLimit) && requestedLimit > 0
        ? requestedLimit
        : PAGE_SIZE;
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set('limit', String(currentLimit + PAGE_SIZE));
    setSearchParams(nextParams);
  };

  return (
    <Page>
      <section
        className={cn('section', className)}
        {...props}
      >
        <div className='container'>
          <motion.h2
            className='section-title'
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: 0.5, ease: 'easeOut' },
            }}
          >
            All Blogs
          </motion.h2>

          {isLoading ? (
            <BlogGridSkeleton count={Math.max(blogs.length, PAGE_SIZE)} />
          ) : isEmpty ? (
            <Empty className='py-12'>
              <EmptyHeader>
                <EmptyMedia variant='icon'>
                  <BookOpenIcon />
                </EmptyMedia>
                <EmptyTitle>No blogs found</EmptyTitle>
                <EmptyDescription>
                  There are no blogs to display. Try refreshing or check back
                  later.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <motion.ul
              className='grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
              initial='from'
              whileInView='to'
              viewport={{ once: true }}
              variants={listVariants}
            >
              {blogs.map(
                ({
                  slug,
                  banner,
                  title,
                  content,
                  author,
                  publishedAt,
                  updatedAt,
                  createdAt,
                }) => (
                  <motion.li
                    key={slug}
                    className='min-w-0'
                    variants={itemVariants}
                  >
                    <BlogCard
                      bannerUrl={banner?.url ?? ''}
                      bannerWidth={banner?.width ?? 640}
                      bannerHeight={banner?.height ?? 360}
                      title={title}
                      content={content}
                      slug={slug}
                      authorName={getUsername(author)}
                      publishedAt={
                        publishedAt ??
                        updatedAt ??
                        createdAt ??
                        new Date().toISOString()
                      }
                    />
                  </motion.li>
                ),
              )}
            </motion.ul>
          )}

          {hasMore && (
            <motion.div
              className='flex justify-center mt-8 md:mt-10'
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                transition: { duration: 0.5 },
              }}
            >
              <Button
                variant='default'
                size='lg'
                onClick={handleSeeMore}
                disabled={isLoading}
              >
                {isLoading && <Spinner data-icon='inline-start' />}
                See More
              </Button>
            </motion.div>
          )}
        </div>
      </section>
    </Page>
  );
};

export default Blogs;
