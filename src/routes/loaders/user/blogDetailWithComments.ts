import { data } from 'react-router';
import { AxiosError } from 'axios';

import { columnlyApi } from '@/api';
import { getAuthHeaders } from '@/lib/utils';
import type { LoaderFunction } from 'react-router';
import type { Blog, Comment } from '@/types';

export type PublicBlogDetailData = {
  blog: Blog;
  comments: Comment[];
};

const blogDetailWithCommentsLoader: LoaderFunction = async ({ params }) => {
  const slug = encodeURIComponent(params.slug ?? '');

  try {
    const headers = getAuthHeaders();
    const blogResponse = await columnlyApi.get(`/blogs/${slug}`, { headers });
    const blog = (blogResponse.data.blog ?? blogResponse.data) as Blog;

    let comments: Comment[] = [];

    // Skip the request entirely when the blog has no comments; the API
    // treats that case as a 404 rather than an empty list.
    if (blog.commentsCount && blog.commentsCount > 0) {
      try {
        const commentsResponse = await columnlyApi.get(
          `/comments/blog/${slug}`,
          {
            headers,
          },
        );
        comments = commentsResponse.data.comments ?? [];
      } catch (error) {
        const isNotFound =
          error instanceof AxiosError &&
          (error.response?.status === 404 ||
            error.response?.data?.code === 'CommentsNotFound');
        if (!isNotFound) throw error;
      }
    }

    return { blog, comments } as PublicBlogDetailData;
  } catch (error) {
    if (error instanceof AxiosError) {
      throw data(error.response?.data?.message || error.message, {
        status: error.response?.status ?? 500,
        statusText: error.response?.data?.code || 'BLOG_FETCH_FAILED',
      });
    }
    throw error;
  }
};

export default blogDetailWithCommentsLoader;
