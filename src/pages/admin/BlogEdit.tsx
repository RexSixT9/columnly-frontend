import { useEffect, useRef, useState } from 'react';
import {
  Link,
  useFetcher,
  useLoaderData,
  useNavigate,
  useNavigation,
} from 'react-router';
import { ArrowLeftIcon } from 'lucide-react';
import { toast } from 'sonner';

import { getErrorMessage } from '@/lib/utils';
import { BlogForm } from '@/components/BlogForm';
import { AdminPage } from '@/components/layouts/AdminPage';
import { PageHeader } from '@/components/PageHeader';
import { BlogFormSkeleton } from '@/components/feedback/ContentSkeletons';
import { Button } from '@/components/ui/button';

import type { ActionResponse, Blog } from '@/types';

export const BlogEdit = () => {
  const navigate = useNavigate();
  const loaderData = useLoaderData() as { blog: Blog };
  const fetcher = useFetcher();
  const navigation = useNavigation();
  const result = fetcher.data as ActionResponse | undefined;
  const blog = loaderData.blog;
  const [submittedStatus, setSubmittedStatus] = useState<Blog['status']>(
    blog.status,
  );
  const handledResult = useRef<ActionResponse | undefined>(undefined);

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

    toast.error(getErrorMessage(result.err, 'Failed to update blog post.'), {
      description: 'Please try again.',
    });
  }, [navigate, result, submittedStatus]);

  return (
    <AdminPage size='narrow'>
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
            setSubmittedStatus(status);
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
    </AdminPage>
  );
};
