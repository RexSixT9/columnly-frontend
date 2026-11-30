import { redirect } from 'react-router';
import type { ActionFunction } from 'react-router';
import { AxiosError } from 'axios';
import type { ActionResponse, BlogCreateResponse } from '@/types';

import { columnlyApi } from '@/api';
import { getAccessToken } from '@/lib/tokenStore';

export const blogCreateAction: ActionFunction = async ({ request }) => {
  const formData = await request.formData();

  const accessToken = getAccessToken();
  if (!accessToken) return redirect('/');
  try {
    const response = await columnlyApi.post('/blogs', formData, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    const responseData = response.data as BlogCreateResponse;
    return {
      ok: true,
      data: responseData,
    } as ActionResponse<BlogCreateResponse>;
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        ok: false,
        err: error.response?.data,
      } as ActionResponse;
    }
    throw error;
  }
};
