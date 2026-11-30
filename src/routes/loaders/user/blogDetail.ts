import { data, redirect } from 'react-router';
import { AxiosError } from 'axios';
import { columnlyApi } from '@/api';
import { getAccessToken } from '@/lib/tokenStore';
import type { LoaderFunction } from 'react-router';

const blogDetailLoader: LoaderFunction = async ({ params }) => {
  const accessToken = getAccessToken();
  if (!accessToken) return redirect('/');

  const slug = params.slug ?? '';
  try {
    const { data } = await columnlyApi.get(`/blogs/${encodeURIComponent(slug)}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return data;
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

export default blogDetailLoader;
