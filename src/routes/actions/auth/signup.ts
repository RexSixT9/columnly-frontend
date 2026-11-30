import type { ActionFunction } from 'react-router';
import { AxiosError } from 'axios';
import type { ActionResponse, AuthResponse, ErrorResponse } from '@/types';

import { columnlyApi } from '@/api';
import { setAccessToken } from '@/lib/tokenStore';
import { setStoredUser } from '@/hooks/useUser';

const NETWORK_ERROR: ErrorResponse = {
  code: 'ServerError',
  message: 'Unable to reach the server. Check your connection and try again.',
};

export const signupAction: ActionFunction = async ({ request }) => {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return {
      ok: false,
      err: { code: 'BadRequest', message: 'Invalid request. Please try again.' },
    } as ActionResponse<AuthResponse>;
  }

  try {
    const response = await columnlyApi.post('/auth/register', payload, {
      withCredentials: true,
    });
    const responseData = response.data as {
      accessToken: string;
      data: AuthResponse['user'];
    };
    const authResponse: AuthResponse = {
      accessToken: responseData.accessToken,
      user: responseData.data,
    };

    setAccessToken(authResponse.accessToken);
    setStoredUser(authResponse.user);

    return {
      ok: true,
      data: authResponse,
    } as ActionResponse<AuthResponse>;
  } catch (error) {
    if (error instanceof AxiosError) {
      const responseError = error.response?.data as ErrorResponse | undefined;
      if (responseError && typeof responseError.message === 'string') {
        return {
          ok: false,
          err: responseError,
        } as ActionResponse<AuthResponse>;
      }

      return {
        ok: false,
        err: NETWORK_ERROR,
      } as ActionResponse<AuthResponse>;
    }

    return {
      ok: false,
      err: {
        code: 'ServerError',
        message: 'Unable to create your account. Please try again.',
      },
    } as ActionResponse<AuthResponse>;
  }
};
