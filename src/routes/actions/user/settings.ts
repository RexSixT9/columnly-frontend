import { redirect } from 'react-router';

import { columnlyApi } from '@/api';
import { clearAccessToken, getAccessToken } from '@/lib/tokenStore';
import { clearStoredUser, setStoredUser } from '@/hooks/useUser';

import type { ActionFunction } from 'react-router';
import { AxiosError } from 'axios';

export const settingsAction: ActionFunction = async ({ request }) => {
  const data = (await request.json()) as Record<string, unknown>;
  delete data.confirmPassword;
  const passwordChanged =
    typeof data.password === 'string' && data.password.length > 0;

  const accessToken = getAccessToken();
  if (!accessToken) return redirect('/');

  try {
    const response = await columnlyApi.put('/users/current', data, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      withCredentials: true,
    });

    const responseData = response.data;

    // Store only non-sensitive user fields in localStorage
    const respUser = responseData.user || {};
    const safeUser = {
      _id: respUser._id,
      username: respUser.username,
      email: respUser.email,
      role: respUser.role,
      firstName: respUser.firstName,
      lastName: respUser.lastName,
    };

    if (passwordChanged) {
      // The API revokes all refresh tokens and clears the cookie on password
      // change, so this browser can no longer renew its access token.
      clearAccessToken();
      clearStoredUser();
    } else {
      setStoredUser(safeUser);
    }

    return {
      ok: true,
      data: responseData,
      requiresLogin: passwordChanged,
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        ok: false,
        err: error.response?.data,
      };
    }

    throw error;
  }
};
