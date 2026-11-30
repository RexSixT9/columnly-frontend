import { redirect } from 'react-router';
import type { ActionFunction } from 'react-router';
import { AxiosError } from 'axios';

import { columnlyApi } from '@/api';
import { getAccessToken } from '@/lib/tokenStore';
import type { ActionResponse, Blog } from '@/types';

type StatusPayload = {
  blog: Blog;
  status: Blog['status'];
};

const isStatus = (value: FormDataEntryValue | null): value is Blog['status'] =>
  value === 'draft' || value === 'published';

export const blogStatusAction: ActionFunction = async ({ request, params }) => {
  const formData = await request.formData();
  const status = formData.get('status');

  if (!isStatus(status)) {
    return {
      ok: false,
      err: {
        code: 'BadRequest',
        message: 'Status must be either draft or published.',
      },
    } as ActionResponse;
  }

  const slug = params.slug;
  if (!slug) {
    return {
      ok: false,
      err: { code: 'BadRequest', message: 'Blog slug is missing.' },
    } as ActionResponse;
  }

  const accessToken = getAccessToken();
  if (!accessToken) return redirect('/');

  try {
    const response = await columnlyApi.put(`/blogs/${slug}`, formData, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const blog = (response.data.blog ?? response.data) as Blog;
    const appliedStatus = blog.status;

    if (appliedStatus !== status) {
      return {
        ok: false,
        err: {
          code: 'Conflict',
          message: 'The server did not apply the requested status.',
        },
      } as ActionResponse;
    }

    return {
      ok: true,
      data: { blog, status: appliedStatus },
    } as ActionResponse<StatusPayload>;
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
