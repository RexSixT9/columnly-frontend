import { data, redirect } from 'react-router';
import { columnlyApi } from '@/api';
import { getAccessToken } from '@/lib/tokenStore';
import type { LoaderFunction } from 'react-router';
import type { PaginatedResponse, Blog } from '@/types';
import { AxiosError } from 'axios';

/** The API validates `limit` as an integer from 1 to 50. */
export const MAX_BLOGS_LIMIT = 50;
export const DEFAULT_BLOGS_LIMIT = 10;

export type BlogStatusFilter = Blog['status'] | 'all';

const toPositiveInteger = (value: string | null, max = Infinity): number => {
  if (value === null) return Number.NaN;

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= max
    ? parsed
    : Number.NaN;
};

const toNonNegativeInteger = (value: string | null): number => {
  if (value === null) return Number.NaN;

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : Number.NaN;
};

const toStatusFilter = (value: string | null): BlogStatusFilter =>
  value === 'draft' || value === 'published' ? value : 'all';

const allBlogsLoader: LoaderFunction = async ({ request }) => {
  const accessToken = getAccessToken();
  if (!accessToken) return redirect('/');

  const url = new URL(request.url);
  const parsedLimit = toPositiveInteger(
    url.searchParams.get('limit'),
    MAX_BLOGS_LIMIT,
  );
  const parsedOffset = toNonNegativeInteger(url.searchParams.get('offset'));
  const limit = Number.isNaN(parsedLimit) ? DEFAULT_BLOGS_LIMIT : parsedLimit;
  const offset = Number.isNaN(parsedOffset) ? 0 : parsedOffset;
  const status = toStatusFilter(url.searchParams.get('status'));

  try {
    const response = await columnlyApi.get('/blogs', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      params: {
        limit,
        offset,
        ...(status !== 'all' ? { status } : {}),
      },
    });
    const data = response.data as PaginatedResponse<Blog, 'blogs'>;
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

export default allBlogsLoader;
