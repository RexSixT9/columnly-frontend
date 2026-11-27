import { useCallback, useEffect } from 'react';
import { useLoaderData, useNavigation, useSearchParams } from 'react-router';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  FileTextIcon,
} from 'lucide-react';

import BlogTable from '@/components/BlogTable';
import { columns } from '@/components/blog-table-columns';
import { PageHeader } from '@/components/PageHeader';
import { TableSkeleton } from '@/components/feedback/ContentSkeletons';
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
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

import {
  DEFAULT_BLOGS_LIMIT,
  MAX_BLOGS_LIMIT,
} from '@/routes/loaders/admin/blogs';
import type { Blog, PaginatedResponse } from '@/types';

const LIMIT = [5, 10, 20, 50];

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

    if (changed) {
      setSearchParams(nextParams, {
        replace: true,
        preventScrollReset: true,
      });
    }
  }, [currentLimit, currentOffset, searchParams, setSearchParams]);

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

  return (
    <div className='container flex flex-col gap-6 p-4 sm:p-6'>
      <PageHeader
        title='All Blogs'
        description='Create, edit, publish, and manage every article.'
      />

      <div className='overflow-x-auto'>
        {isLoading ? (
          <TableSkeleton rows={Math.min(currentLimit, 10)} />
        ) : blogs.length === 0 && total > 0 ? (
          <Empty className='py-12'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <FileTextIcon />
              </EmptyMedia>
              <EmptyTitle>No blogs on this page</EmptyTitle>
              <EmptyDescription>
                The page you requested is no longer available. Return to the
                first page to continue browsing.
              </EmptyDescription>
            </EmptyHeader>
            <Button
              variant='outline'
              onClick={() => goToPage(0)}
            >
              Go to first page
            </Button>
          </Empty>
        ) : (
          <BlogTable
            columns={columns}
            data={blogs}
          />
        )}
      </div>

      <div className='flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center'>
        <p className='text-sm font-medium text-muted-foreground'>
          Showing {showingFrom} - {showingTo} of {total} blogs
        </p>

        <div className='flex w-full flex-wrap items-center justify-end gap-3 sm:w-auto sm:gap-8'>
          <FieldGroup className='w-auto gap-2'>
            <Field className='flex-row items-center gap-2'>
              <FieldLabel htmlFor='blogs-limit'>Blogs per page:</FieldLabel>
              <Select
                value={String(currentLimit)}
                onValueChange={handleLimitChange}
                disabled={isLoading}
              >
                <SelectTrigger
                  className='w-20'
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
            </Field>
          </FieldGroup>

          <span className='text-sm font-medium'>
            Page {currentPage} of {totalPages}
          </span>

          <div className='flex items-center gap-2'>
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
        </div>
      </div>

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
    </div>
  );
};
