import { useEffect, useRef, useState } from 'react';
import { Link, useFetcher, useNavigate, useNavigation } from 'react-router';
import { ArrowLeftIcon } from 'lucide-react';
import { toast } from 'sonner';

import { getErrorMessage } from '@/lib/utils';
import { BlogForm } from '@/components/BlogForm';
import { AdminPage } from '@/components/layouts/AdminPage';
import { PageHeader } from '@/components/PageHeader';
import { BlogFormSkeleton } from '@/components/feedback/ContentSkeletons';
import { Button } from '@/components/ui/button';

import type { ActionResponse, Blog, BlogCreateResponse } from '@/types';

type CreateStatus = Blog['status'];

export const BlogCreate = () => {
  const navigate = useNavigate();
  const fetcher = useFetcher();
  const navigation = useNavigation();
  const isSubmitting = fetcher.state === 'submitting';
  const isLoading = navigation.state === 'loading';
  const result = fetcher.data as ActionResponse<BlogCreateResponse> | undefined;
  const [submittedStatus, setSubmittedStatus] = useState<CreateStatus>('draft');
  const handledResult = useRef<ActionResponse<BlogCreateResponse> | undefined>(
    undefined,
  );

  useEffect(() => {
    if (!result || handledResult.current === result) return;
    handledResult.current = result;

    if (result.ok) {
      toast.success(
        submittedStatus === 'published'
          ? 'Blog published successfully!'
          : 'Draft saved successfully!',
        {
          description: 'Returning to the blog list.',
        },
      );
      navigate('/admin/blogs');
      return;
    }

    toast.error(getErrorMessage(result.err, 'Failed to create blog post.'), {
      description: 'Please try again.',
    });
  }, [navigate, result, submittedStatus]);

  return (
    <AdminPage size='narrow'>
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

            setSubmittedStatus(status);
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
    </AdminPage>
  );
};
