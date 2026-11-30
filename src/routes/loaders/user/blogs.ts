import { data } from 'react-router';

import { columnlyApi } from '@/api';

import type { LoaderFunction } from 'react-router';
import type { Blog, PaginatedResponse } from '@/types';

import { AxiosError } from 'axios';

const userBlogLoader: LoaderFunction = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const allowed = ['limit', 'offset'];
    const params = Object.fromEntries(
      [...url.searchParams].filter(([key]) => allowed.includes(key)),
    );
    const response = await columnlyApi.get<PaginatedResponse<Blog, 'blogs'>>(
      '/blogs',
      { params: { ...params, status: 'published' } },
    );

    const result = response.data;

    return {
      ...result,
      blogs: result.blogs.filter((blog) => blog.status === 'published'),
    };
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

export default userBlogLoader;
