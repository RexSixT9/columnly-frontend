import type { LoaderFunction, MiddlewareFunction } from 'react-router';

import { columnlyApi } from '@/api';
import { getAccessToken, setAccessToken } from '@/lib/tokenStore';

let refreshAttempted = false;

const refreshOnce = async (): Promise<void> => {
  if (refreshAttempted || getAccessToken()) return;
  refreshAttempted = true;

  try {
    const { data } = await columnlyApi.post(
      '/auth/refresh-token',
      {},
      { withCredentials: true },
    );
    if (data?.accessToken) setAccessToken(data.accessToken);
  } catch {
    // No valid cookie: stay signed out and let the route proceed.
  }
};

/** Restore a session once per page load using the HTTP-only refresh cookie. */
export const bootstrapRefreshLoader: LoaderFunction = async () => {
  await refreshOnce();
  return null;
};

/** Runs before route loaders so they see the restored token. */
export const bootstrapRefreshMiddleware: MiddlewareFunction = async (
  _args,
  next,
) => {
  await refreshOnce();
  return next();
};
