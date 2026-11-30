import { useCallback, useEffect } from 'react';
import { useLoaderData, useNavigation, useSearchParams } from 'react-router';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  FileTextIcon,
} from 'lucide-react';

import { AdminBlogList } from '@/components/AdminBlogList';
import { AdminPage } from '@/components/layouts/AdminPage';
import { AdminListFooter } from '@/components/layouts/AdminListFooter';
import { PageHeader } from '@/components/PageHeader';
import {
  AdminBlogListSkeleton,
  TableSkeleton,
} from '@/components/feedback/ContentSkeletons';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FieldLabel } from '@/components/ui/field';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

import {
  DEFAULT_BLOGS_LIMIT,
  MAX_BLOGS_LIMIT,
  type BlogStatusFilter,
} from '@/routes/loaders/admin/blogs';
import type { Blog, PaginatedResponse } from '@/types';

const LIMIT = [5, 10, 20, 50];
const STATUS_FILTERS: { value: BlogStatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'draft', label: 'Drafts' },
  { value: 'published', label: 'Published' },
];

export const Blogs = () => {
  const navigation = useNavigation();
  const loaderData = useLoaderData() as PaginatedResponse<Blog, 'blogs'>;
  const [searchParams, setSearchParams] = useSearchParams();

  const { blogs, total } = loaderData;
  const currentLimit =
    Number.isInteger(loaderData.limit) && loaderData.limit > 0
      ? loaderData.limit
      : DEFAULT_BLOGS_LIMIT;
  const currentOffset =
    Number.isInteger(loaderData.offset) && loaderData.offset >= 0
      ? loaderData.offset
      : 0;
  const rawStatus = searchParams.get('status');
  const currentStatus: BlogStatusFilter =
    rawStatus === 'draft' || rawStatus === 'published' ? rawStatus : 'all';

  const limitOptions = [...new Set([...LIMIT, currentLimit])].sort(
    (a, b) => a - b,
  );
  const totalPages = total === 0 ? 1 : Math.ceil(total / currentLimit);
  const currentPage =
    total === 0
      ? 1
      : Math.min(totalPages, Math.floor(currentOffset / currentLimit) + 1);

  const showingFrom = total === 0 ? 0 : currentOffset + 1;
  const showingTo = Math.min(total, currentOffset + currentLimit);
  const isLoading = navigation.state === 'loading';

  // Keep the URL as the source of truth. This also repairs manually entered
  // or stale pagination values before the table is shown.
  useEffect(() => {
    const nextParams = new URLSearchParams(searchParams);
    let changed = false;

    if (searchParams.get('limit') !== String(currentLimit)) {
      nextParams.set('limit', String(currentLimit));
      changed = true;
    }
    if (searchParams.get('offset') !== String(currentOffset)) {
      nextParams.set('offset', String(currentOffset));
      changed = true;
    }

    const normalizedStatus = currentStatus === 'all' ? null : currentStatus;
    if (rawStatus !== normalizedStatus) {
      if (normalizedStatus) nextParams.set('status', normalizedStatus);
      else nextParams.delete('status');
      changed = true;
    }

    if (changed) {
      setSearchParams(nextParams, {
        replace: true,
        preventScrollReset: true,
      });
    }
  }, [
    currentLimit,
    currentOffset,
    currentStatus,
    rawStatus,
    searchParams,
    setSearchParams,
  ]);

  const goToPage = useCallback(
    (offset: number, limit = currentLimit) => {
      const safeLimit = Math.min(
        MAX_BLOGS_LIMIT,
        Math.max(1, Math.trunc(limit)),
      );
      const lastOffset =
        total === 0 ? 0 : Math.floor((total - 1) / safeLimit) * safeLimit;
      const safeOffset = Math.max(0, Math.min(offset, lastOffset));
      const nextParams = new URLSearchParams(searchParams);

      nextParams.set('limit', String(safeLimit));
      nextParams.set('offset', String(safeOffset));
      setSearchParams(nextParams, { preventScrollReset: true });
    },
    [currentLimit, searchParams, setSearchParams, total],
  );

  const handleLimitChange = useCallback(
    (value: string) => {
      const nextLimit = Number(value);
      if (!Number.isInteger(nextLimit) || nextLimit < 1) return;

      // Preserve the first visible item's page when the page size changes.
      goToPage(Math.floor(currentOffset / nextLimit) * nextLimit, nextLimit);
    },
    [currentOffset, goToPage],
  );

  const handleStatusChange = useCallback(
    (value: string) => {
      const nextStatus: BlogStatusFilter =
        value === 'draft' || value === 'published' ? value : 'all';
      const nextParams = new URLSearchParams(searchParams);

      if (nextStatus === 'all') nextParams.delete('status');
      else nextParams.set('status', nextStatus);

      // A new filter starts from the first page; the URL keeps the limit.
      nextParams.set('offset', '0');
      setSearchParams(nextParams, { preventScrollReset: true });
    },
    [searchParams, setSearchParams],
  );

  const isFiltered = currentStatus !== 'all';
  const emptyTitle =
    total > 0
      ? 'No blogs on this page'
      : currentStatus === 'draft'
        ? 'No drafts found'
        : currentStatus === 'published'
          ? 'No published blogs found'
          : 'No blogs yet';
  const emptyDescription =
    total > 0
      ? 'The page you requested is no longer available. Return to the first page to continue browsing.'
      : isFiltered
        ? 'Try a different status filter to see other articles.'
        : 'Articles will appear here once you create and publish them.';

  return (
    <AdminPage>
      <PageHeader
        title='All Blogs'
        description='Create, edit, publish, and manage every article.'
        actions={
          <div className='flex min-w-0 items-center gap-2'>
            <FieldLabel
              htmlFor='blogs-status'
              className='shrink-0 text-xs sm:text-sm'
            >
              Status:
            </FieldLabel>
            <Select
              value={currentStatus}
              onValueChange={handleStatusChange}
              disabled={isLoading}
            >
              <SelectTrigger
                className='w-36 shrink-0'
                id='blogs-status'
                size='sm'
              >
                <SelectValue placeholder='Status' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {STATUS_FILTERS.map(({ value, label }) => (
                    <SelectItem
                      key={value}
                      value={value}
                    >
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        }
      />

      {isLoading ? (
        <>
          <div className='hidden min-w-0 md:block'>
            <TableSkeleton rows={Math.min(currentLimit, 10)} />
          </div>
          <div className='min-w-0 md:hidden'>
            <AdminBlogListSkeleton rows={Math.min(currentLimit, 10)} />
          </div>
        </>
      ) : blogs.length === 0 ? (
        <Empty className='min-w-0 py-12'>
          <EmptyHeader>
            <EmptyMedia variant='icon'>
              <FileTextIcon />
            </EmptyMedia>
            <EmptyTitle>{emptyTitle}</EmptyTitle>
            <EmptyDescription>{emptyDescription}</EmptyDescription>
          </EmptyHeader>
          {total > 0 ? (
            <EmptyContent>
              <Button
                variant='outline'
                onClick={() => goToPage(0)}
              >
                Go to first page
              </Button>
            </EmptyContent>
          ) : isFiltered ? (
            <EmptyContent>
              <Button
                variant='outline'
                onClick={() => handleStatusChange('all')}
              >
                Show all statuses
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <AdminBlogList blogs={blogs} />
      )}

      <AdminListFooter
        noun='blogs'
        from={showingFrom}
        to={showingTo}
        total={total}
      >
        <div className='flex min-w-0 items-center gap-2'>
          <FieldLabel
            htmlFor='blogs-limit'
            className='shrink-0 text-xs sm:text-sm'
          >
            Blogs per page:
          </FieldLabel>
          <Select
            value={String(currentLimit)}
            onValueChange={handleLimitChange}
            disabled={isLoading}
          >
            <SelectTrigger
              className='w-20 shrink-0'
              id='blogs-limit'
              size='sm'
            >
              <SelectValue placeholder='Limit' />
            </SelectTrigger>
            <SelectContent side='top'>
              <SelectGroup>
                {limitOptions.map((limit) => (
                  <SelectItem
                    key={limit}
                    value={String(limit)}
                  >
                    {limit}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <nav
          aria-label='Blog pagination'
          className='flex min-w-0 flex-wrap items-center justify-between gap-2 sm:justify-end'
        >
          <span className='text-sm font-medium whitespace-nowrap'>
            Page {currentPage} of {totalPages}
          </span>

          <div className='flex shrink-0 items-center gap-1.5'>
            <Button
              variant='outline'
              size='icon-sm'
              disabled={currentPage <= 1 || isLoading}
              aria-label='First Page'
              onClick={() => goToPage(0)}
            >
              <ChevronsLeftIcon />
            </Button>

            <Button
              variant='outline'
              size='icon-sm'
              disabled={currentPage <= 1 || isLoading}
              aria-label='Previous Page'
              onClick={() => goToPage(currentOffset - currentLimit)}
            >
              <ChevronLeftIcon />
            </Button>

            <Button
              variant='outline'
              size='icon-sm'
              disabled={currentPage >= totalPages || isLoading}
              aria-label='Next Page'
              onClick={() => goToPage(currentOffset + currentLimit)}
            >
              <ChevronRightIcon />
            </Button>

            <Button
              variant='outline'
              size='icon-sm'
              disabled={currentPage >= totalPages || isLoading}
              aria-label='Last Page'
              onClick={() =>
                goToPage(Math.floor((total - 1) / currentLimit) * currentLimit)
              }
            >
              <ChevronsRightIcon />
            </Button>
          </div>
        </nav>
      </AdminListFooter>

      {isLoading && (
        <span
          className='sr-only'
          role='status'
          aria-live='polite'
        >
          <Spinner />
          Loading blogs
        </span>
      )}
    </AdminPage>
  );
};
