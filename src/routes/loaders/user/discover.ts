import { data } from 'react-router';
import { AxiosError } from 'axios';

import { columnlyApi } from '@/api';

import type { LoaderFunction } from 'react-router';
import type { Blog, PaginatedResponse } from '@/types';

export type DiscoveryMode = 'latest' | 'popular';

/** The blogs endpoint caps `limit` at 50. */
const DISCOVERY_LIMIT = 50;

const toTimestamp = (value?: string | null): number => {
  if (!value) return 0;

  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
};

const engagementScore = (blog: Blog): number =>
  (blog.likesCount ?? 0) * 3 +
  (blog.commentsCount ?? 0) * 2 +
  (blog.viewsCount ?? 0);

export const createDiscoveryLoader =
  (mode: DiscoveryMode): LoaderFunction =>
  async () => {
    try {
      const response = await columnlyApi.get<PaginatedResponse<Blog, 'blogs'>>(
        '/blogs',
        {
          params: { limit: DISCOVERY_LIMIT, status: 'published' },
        },
      );

      const result = response.data;
      const blogs = (result.blogs ?? [])
        .filter((blog) => blog.status === 'published')
        .sort((a, b) => {
          if (mode === 'latest') {
            return (
              toTimestamp(b.publishedAt ?? b.updatedAt) -
              toTimestamp(a.publishedAt ?? a.updatedAt)
            );
          }

          return (
            engagementScore(b) - engagementScore(a) ||
            toTimestamp(b.publishedAt ?? b.updatedAt) -
              toTimestamp(a.publishedAt ?? a.updatedAt)
          );
        });

      return { ...result, blogs };
    } catch (error) {
      if (error instanceof AxiosError) {
        throw data(error.response?.data?.message || error.message, {
          status: error.response?.status || error.status,
          statusText: error.response?.data?.code || error.code,
        });
      }

      throw error;
    }
  };

export const latestBlogsLoader = createDiscoveryLoader('latest');
export const popularBlogsLoader = createDiscoveryLoader('popular');
