import { useLoaderData, useNavigation, Link } from 'react-router';
import { motion } from 'motion/react';
import { cn, getUsername } from '@/lib/utils';

import { BlogCard } from '@/components/BlogCard';
import { BlogGridSkeleton } from '@/components/feedback/ContentSkeletons';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { BookOpenIcon } from 'lucide-react';

import type { Variants } from 'motion/react';
import type { HomeLoaderResponse } from '@/routes/loaders/user/home';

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

const AllBlogs = ({ className, ...props }: React.ComponentProps<'section'>) => {
  const { allBlogs } = useLoaderData<HomeLoaderResponse>();
  const navigation = useNavigation();
  const blogs = allBlogs?.blogs ?? [];
  const isLoading =
    navigation.state === 'loading' && navigation.location?.pathname === '/';
  const isEmpty = blogs.length === 0;

  return (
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
          <BlogGridSkeleton count={6} />
        ) : isEmpty ? (
          <Empty className='py-12'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <BookOpenIcon />
              </EmptyMedia>
              <EmptyTitle>No blogs yet</EmptyTitle>
              <EmptyDescription>
                There are no blogs to show right now. Try checking back later.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <motion.ul
            className='grid gap-4 lg:grid-cols-2 xl:grid-cols-3'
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

        <motion.div
          className='flex justify-center mt-8 md:mt-10'
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: 0.5, ease: 'easeOut' },
          }}
        >
          <Button
            asChild
            variant='default'
            size='lg'
          >
            <Link to='/blogs'>View All Blogs</Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default AllBlogs;
