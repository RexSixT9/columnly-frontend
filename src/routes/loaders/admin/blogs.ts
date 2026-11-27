import { data } from 'react-router';
import { columnlyApi } from '@/api';
import type { LoaderFunction } from 'react-router';
import type { PaginatedResponse, Blog } from '@/types';
import { AxiosError } from 'axios';

/** The API validates `limit` as an integer from 1 to 50. */
export const MAX_BLOGS_LIMIT = 50;
export const DEFAULT_BLOGS_LIMIT = 10;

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

const allBlogsLoader: LoaderFunction = async ({ request }) => {
  const url = new URL(request.url);
  const parsedLimit = toPositiveInteger(
    url.searchParams.get('limit'),
    MAX_BLOGS_LIMIT,
  );
  const parsedOffset = toNonNegativeInteger(url.searchParams.get('offset'));
  const limit = Number.isNaN(parsedLimit) ? DEFAULT_BLOGS_LIMIT : parsedLimit;
  const offset = Number.isNaN(parsedOffset) ? 0 : parsedOffset;

  try {
    const response = await columnlyApi.get('/blogs', {
      params: { limit, offset },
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
