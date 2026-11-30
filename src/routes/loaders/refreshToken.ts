import type { LoaderFunction } from 'react-router';
import { data, redirect } from 'react-router';
import { columnlyApi } from '@/api';
import { getSafeRedirect } from '@/lib/auth';
import { clearAccessToken, setAccessToken } from '@/lib/tokenStore';
import { clearStoredUser } from '@/hooks/useUser';

import { AxiosError } from 'axios';

export const refreshTokenLoader: LoaderFunction = async ({ request }) => {
  const url = new URL(request.url);
  const redirectUri = getSafeRedirect(url.searchParams.get('redirect'));

  try {
    const { data } = await columnlyApi.post(
      '/auth/refresh-token',
      {},
      {
        withCredentials: true,
      },
    );
    setAccessToken(data.accessToken);
    return redirect(redirectUri);
  } catch (error) {
    if (error instanceof AxiosError) {
      // Any 401 means the refresh cookie is missing, expired, invalid or was
      // rotated and replayed. In every case the local session is no longer valid.
      if (error.response?.status === 401) {
        clearAccessToken();
        clearStoredUser();
        return redirect(`/login?redirect=${encodeURIComponent(redirectUri)}`);
      }

      throw data(error.response?.data?.message || error.message, {
        status: error.response?.status || error.status,
        statusText: error.response?.data?.code || error.code,
      });
    }
    throw error;
  }
};
