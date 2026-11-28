import { useEffect } from 'react';
import { Link, useFetcher, useNavigation } from 'react-router';
import { ArrowLeftIcon } from 'lucide-react';
import { toast } from 'sonner';

import { getErrorMessage } from '@/lib/utils';
import { BlogForm } from '@/components/BlogForm';
import { PageHeader } from '@/components/PageHeader';
import { BlogFormSkeleton } from '@/components/feedback/ContentSkeletons';
import { Button } from '@/components/ui/button';

import type { ActionResponse, BlogCreateResponse } from '@/types';

export const BlogCreate = () => {
  const fetcher = useFetcher();
  const navigation = useNavigation();
  const isSubmitting = fetcher.state === 'submitting';
  const isLoading = navigation.state === 'loading';
  const result = fetcher.data as
    | ActionResponse<BlogCreateResponse>
    | undefined;

  useEffect(() => {
    if (!result) return;

    if (result.ok) {
      toast.success('Blog post created successfully!', {
        description: 'Check the blog list for your new post.',
      });
      return;
    }

    toast.error(getErrorMessage(result.err, 'Failed to create blog post.'), {
      description: 'Please try again.',
    });
  }, [result]);

  return (
    <div className='mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 sm:p-6'>
      <PageHeader
        title='Create Blog'
        description='Write, save a draft, or publish your next article.'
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

      {isLoading ? (
        <BlogFormSkeleton />
      ) : (
        <BlogForm
          isSubmitting={isSubmitting}
          onSubmit={({ title, content, banner_image }, status) => {
            if (!banner_image)
              return toast.error('Please upload a banner image.');

            const formData = new FormData();
            formData.append('title', title);
            formData.append('content', content);
            formData.append('banner_image', banner_image);
            formData.append('status', status);

            void fetcher.submit(formData, {
              method: 'post',
              encType: 'multipart/form-data',
            });
          }}
        />
      )}
    </div>
  );
};
