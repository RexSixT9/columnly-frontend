import { data, redirect } from 'react-router';
import { columnlyApi } from '@/api';
import { getAccessToken } from '@/lib/tokenStore';
import type { LoaderFunction } from 'react-router';
import { AxiosError } from 'axios';

const adminLoader: LoaderFunction = async () => {

  const accessToken = getAccessToken();
  if (!accessToken) return redirect('/');

  try {
    const { data } = await columnlyApi.get('/users/current', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (data.user.role !== 'admin') return redirect('/');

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

export default adminLoader;
