import { useEffect } from 'react';
import { useFetcher } from 'react-router';
import { toast } from 'sonner';
import { cn, getErrorMessage } from '@/lib/utils';
import { BlogForm } from '@/components/BlogForm';

import type { ActionResponse, BlogCreateResponse } from '@/types';

export const BlogCreate = () => {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === 'submitting';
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
    <div
      className={cn(
        'max-w-3xl w-full mx-auto p-4',
        isSubmitting && 'pointer-events-none opacity-70',
      )}
    >
      <BlogForm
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
    </div>
  );
};
