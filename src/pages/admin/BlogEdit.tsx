import { useEffect } from 'react';
import { Link, useLoaderData, useFetcher, useNavigation } from 'react-router';
import { ArrowLeftIcon } from 'lucide-react';
import { toast } from 'sonner';

import { getErrorMessage } from '@/lib/utils';
import { BlogForm } from '@/components/BlogForm';
import { PageHeader } from '@/components/PageHeader';
import { BlogFormSkeleton } from '@/components/feedback/ContentSkeletons';
import { Button } from '@/components/ui/button';

import type { ActionResponse, Blog } from '@/types';

export const BlogEdit = () => {
  const loaderData = useLoaderData() as { blog: Blog };
  const fetcher = useFetcher();
  const navigation = useNavigation();
  const result = fetcher.data as ActionResponse | undefined;
  const blog = loaderData.blog;

  useEffect(() => {
    if (!result) return;

    if (result.ok) {
      toast.success('Blog post updated successfully!', {
        description: 'Your changes have been saved.',
      });
      return;
    }

    toast.error(getErrorMessage(result.err, 'Failed to update blog post.'), {
      description: 'Please try again.',
    });
  }, [result]);

  return (
    <div className='mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 sm:p-6'>
      <PageHeader
        title='Edit Blog'
        description='Update the article, banner, or publishing status.'
        actions={
          <Button
            variant='outline'
            asChild
          >
            <Link
              to='/admin/blogs'
              viewTransition
            >
              <ArrowLeftIcon data-icon='inline-start' />
              Back to Blogs
            </Link>
          </Button>
        }
      />

      {navigation.state === 'loading' ? (
        <BlogFormSkeleton />
      ) : (
        <BlogForm
          isSubmitting={fetcher.state === 'submitting'}
          defaultValues={{
            title: blog.title,
            content: blog.content,
            bannerUrl: blog.banner?.url ?? '',
            status: blog.status,
          }}
          onSubmit={({ title, content, banner_image }, status) => {
            const formData = new FormData();

            if (banner_image) formData.append('banner_image', banner_image);
            if (title !== blog.title) formData.append('title', title);
            if (content !== blog.content) formData.append('content', content);
            if (status !== blog.status) formData.append('status', status);

            void fetcher.submit(formData, {
              method: 'put',
              encType: 'multipart/form-data',
            });
          }}
        />
      )}
    </div>
  );
};
