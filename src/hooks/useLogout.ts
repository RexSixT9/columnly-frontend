import { useNavigate } from 'react-router';

import { columnlyApi } from '@/api';
import { clearAccessToken, getAccessToken } from '@/lib/tokenStore';
import { clearStoredUser } from '@/hooks/useUser';

export const useLogout = () => {
  const navigate = useNavigate();

  return async () => {
    const accessToken = getAccessToken();

    if (accessToken) {
      try {
        await columnlyApi.post(
          '/auth/logout',
          {},
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            withCredentials: true,
          },
        );
      } catch {
        // The cookie may already be gone, the token expired, or the request was
        // rate-limited. Clear local session state regardless.
      }
    }

    clearAccessToken();
    clearStoredUser();
    navigate('/', { viewTransition: true });
  };
};
