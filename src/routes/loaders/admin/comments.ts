import { data, redirect } from 'react-router';
import { columnlyApi } from '@/api';
import { getAccessToken } from '@/lib/tokenStore';
import type { LoaderFunction } from 'react-router';
import { AxiosError } from 'axios';

const ALLOWED_PARAMS = ['limit', 'offset'];

const allCommentsLoader: LoaderFunction = async ({ request }) => {
  const url = new URL(request.url);

  const accessToken = getAccessToken();
  if (!accessToken) return redirect('/');

  try {
    const { data } = await columnlyApi.get('/comments', {
      params: Object.fromEntries(
        [...url.searchParams].filter(([key]) => ALLOWED_PARAMS.includes(key)),
      ),
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return data;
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

export default allCommentsLoader;
