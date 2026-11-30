import { data } from 'react-router';

import { columnlyApi } from '@/api';

import type { LoaderFunction } from 'react-router';
import type { Blog, PaginatedResponse } from '@/types';

import { AxiosError } from 'axios';

export interface HomeLoaderResponse {
  recentBlogs: PaginatedResponse<Blog, 'blogs'>;
  allBlogs: PaginatedResponse<Blog, 'blogs'>;
}

const publishedOnly = (blogs: Blog[] = []): Blog[] =>
  blogs.filter((blog) => blog.status === 'published');

const homeLoader: LoaderFunction = async () => {
  try {
    const { data: recentBlogs } = await columnlyApi.get<
      PaginatedResponse<Blog, 'blogs'>
    >('/blogs', {
      params: { limit: 4, status: 'published' },
    });

    const { data: allBlogs } = await columnlyApi.get<
      PaginatedResponse<Blog, 'blogs'>
    >('/blogs', {
      params: { limit: 9, status: 'published' },
    });

    return {
      recentBlogs: { ...recentBlogs, blogs: publishedOnly(recentBlogs.blogs) },
      allBlogs: { ...allBlogs, blogs: publishedOnly(allBlogs.blogs) },
    } as HomeLoaderResponse;
  } catch (error) {
    if (error instanceof AxiosError) {
      throw data(error.response?.data.message || error.message, {
        status: error.response?.status || error.status,
        statusText: error.response?.data.code || error.code,
      });
    }
    throw error;
  }
};

export default homeLoader;
