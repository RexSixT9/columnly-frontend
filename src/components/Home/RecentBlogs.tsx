import { useLoaderData, useNavigation } from 'react-router';
import { motion } from 'motion/react';

import { cn, getUsername } from '@/lib/utils';
import type { Variants } from 'motion/react';
import type { HomeLoaderResponse } from '@/routes/loaders/user/home';
import { BlogCard } from '@/components/BlogCard';
import { BlogGridSkeleton } from '@/components/feedback/ContentSkeletons';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { BookOpenIcon } from 'lucide-react';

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

const RecentBlogs = ({
  className,
  ...props
}: React.ComponentProps<'section'>) => {
  const { recentBlogs } = useLoaderData<HomeLoaderResponse>();
  const navigation = useNavigation();
  const blogs = recentBlogs?.blogs ?? [];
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
          Recent Blogs
        </motion.h2>

        {isLoading ? (
          <BlogGridSkeleton
            count={4}
            layout='recent'
          />
        ) : isEmpty ? (
          <Empty className='py-12'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <BookOpenIcon />
              </EmptyMedia>
              <EmptyTitle>No recent blogs</EmptyTitle>
              <EmptyDescription>
                No recently published blogs found. Try checking the All Blogs
                section.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <motion.ul
            className='grid gap-4 lg:grid-cols-2 lg:grid-rows-3'
            initial='from'
            whileInView='to'
            viewport={{ once: true }}
            variants={listVariants}
          >
            {blogs.map(
              (
                {
                  slug,
                  banner,
                  title,
                  content,
                  author,
                  publishedAt,
                  updatedAt,
                  createdAt,
                },
                index,
              ) => (
                <motion.li
                  key={slug}
                  className={cn('min-w-0', index === 0 && 'lg:row-span-3')}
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
                    size={index > 0 ? 'sm' : 'default'}
                  />
                </motion.li>
              ),
            )}
          </motion.ul>
        )}
      </div>
    </section>
  );
};

export default RecentBlogs;
