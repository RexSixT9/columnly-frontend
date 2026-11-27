import { useEffect } from 'react';
import { useLoaderData, useFetcher } from 'react-router';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/utils';
import { BlogForm } from '@/components/BlogForm';

import type { ActionResponse, Blog } from '@/types';

export const BlogEdit = () => {
  const loaderData = useLoaderData() as { blog: Blog };
  const fetcher = useFetcher();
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
    <div className={'max-w-3xl w-full mx-auto p-4'}>
      <BlogForm
        defaultValues={{
          title: blog.title,
          content: blog.content,
          bannerUrl: blog.banner.url,
          status: blog.status,
        }}
        onSubmit={({ title, content, banner_image }, status) => {
          const formData = new FormData();

          if (banner_image) {
            formData.append('banner_image', banner_image);
          }
          if (title !== blog.title) formData.append('title', title);
          if (content !== blog.content) formData.append('content', content);
          if (status !== blog.status) formData.append('status', status);

          void fetcher.submit(formData, {
            method: 'put',
            encType: 'multipart/form-data',
          });
        }}
      />
    </div>
  );
};
