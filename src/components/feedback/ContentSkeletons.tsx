import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type BlogGridSkeletonProps = {
  count?: number;
  layout?: 'default' | 'recent';
  className?: string;
};

export const BlogCardSkeleton = ({ className }: { className?: string }) => (
  <div className={cn('flex flex-col gap-3 overflow-hidden rounded-xl border p-3', className)}>
    <Skeleton className='aspect-[21/9] w-full rounded-lg' />
    <Skeleton className='h-5 w-4/5' />
    <Skeleton className='h-4 w-full' />
    <Skeleton className='h-4 w-2/3' />
    <div className='flex items-center gap-2 pt-1'>
      <Skeleton className='size-7 rounded-full' />
      <Skeleton className='h-3 w-24' />
    </div>
  </div>
);

export const BlogGridSkeleton = ({
  count = 6,
  layout = 'default',
  className,
}: BlogGridSkeletonProps) => (
  <div
    aria-label='Loading blogs'
    aria-busy='true'
    className={cn(
      'grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
      layout === 'recent' && 'lg:grid-cols-2 lg:grid-rows-3',
      className,
    )}
  >
    {Array.from({ length: count }, (_, index) => (
      <BlogCardSkeleton
        key={index}
        className={cn(layout === 'recent' && index === 0 && 'lg:row-span-3')}
      />
    ))}
  </div>
);

export const TableSkeleton = ({
  rows = 5,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) => (
  <div
    aria-label='Loading data'
    aria-busy='true'
    className='flex min-w-0 flex-col gap-3'
  >
    <div className='grid grid-cols-[minmax(0,1fr)_40px] gap-4 border-b pb-3 sm:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_40px]'>
      <Skeleton className='h-3 w-16' />
      {Array.from({ length: Math.max(columns - 2, 0) }, (_, index) => (
        <Skeleton
          key={index}
          className='hidden h-3 w-16 sm:block'
        />
      ))}
      <Skeleton className='h-3 w-8' />
    </div>
    {Array.from({ length: rows }, (_, rowIndex) => (
      <div
        key={rowIndex}
        className='grid grid-cols-[minmax(0,1fr)_40px] items-center gap-4 sm:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_40px]'
      >
        <div className='flex min-w-0 items-center gap-3'>
          <Skeleton className='h-11 w-20 shrink-0 rounded-md' />
          <div className='flex min-w-0 flex-1 flex-col gap-2'>
            <Skeleton className='h-4 w-3/4' />
            <Skeleton className='h-3 w-1/2' />
          </div>
        </div>
        <Skeleton className='hidden h-4 w-20 sm:block' />
        <Skeleton className='hidden h-5 w-16 rounded-full sm:block' />
        <Skeleton className='hidden h-4 w-20 sm:block' />
        <Skeleton className='size-8 rounded-md' />
      </div>
    ))}
  </div>
);

export const MetricCardSkeleton = () => (
  <div className='flex flex-col gap-4 rounded-xl border py-4'>
    <div className='flex items-center gap-3 px-4'>
      <Skeleton className='size-9 rounded-lg' />
      <Skeleton className='h-5 w-20' />
    </div>
    <Skeleton className='mx-4 h-9 w-16' />
  </div>
);

export const CommentCardSkeleton = () => (
  <div
    aria-label='Loading comments'
    aria-busy='true'
    className='@container min-w-0'
  >
    <div className='flex min-w-0 flex-col gap-3 rounded-xl p-4 @md:flex-row'>
      <Skeleton className='size-10 shrink-0 rounded-full' />
      <div className='flex min-w-0 flex-1 flex-col gap-2'>
        <Skeleton className='h-3 w-40 max-w-full' />
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-2/3' />
        <Skeleton className='mt-1 h-7 w-28' />
      </div>
    </div>
  </div>
);

export const CommentListSkeleton = ({ count = 3 }: { count?: number }) => (
  <div className='flex flex-col gap-2'>
    {Array.from({ length: count }, (_, index) => (
      <CommentCardSkeleton key={index} />
    ))}
  </div>
);

export const UserCardSkeleton = () => (
  <div className='flex items-center gap-4 rounded-xl border py-4'>
    <div className='flex flex-1 items-center gap-4 px-4'>
      <Skeleton className='size-10 shrink-0 rounded-lg' />
      <div className='flex min-w-0 flex-1 flex-col gap-2'>
        <Skeleton className='h-4 w-32' />
        <Skeleton className='h-3 w-48 max-w-full' />
        <Skeleton className='h-3 w-24' />
      </div>
      <Skeleton className='size-8 shrink-0 rounded-md' />
    </div>
  </div>
);

export const UserGridSkeleton = ({ count = 6 }: { count?: number }) => (
  <div
    aria-label='Loading users'
    aria-busy='true'
    className='grid gap-3 lg:grid-cols-2 xl:grid-cols-3'
  >
    {Array.from({ length: count }, (_, index) => (
      <UserCardSkeleton key={index} />
    ))}
  </div>
);

export const AdminBlogListSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div
    aria-label='Loading blogs'
    aria-busy='true'
    className='flex min-w-0 flex-col gap-3'
  >
    {Array.from({ length: rows }, (_, index) => (
      <div
        key={index}
        className='flex min-w-0 flex-col gap-3 rounded-xl border p-4'
      >
        <Skeleton className='aspect-[21/9] w-full rounded-lg' />
        <Skeleton className='h-5 w-4/5' />
        <Skeleton className='h-3 w-full' />
        <div className='flex items-center gap-2'>
          <Skeleton className='size-6 rounded-md' />
          <Skeleton className='h-3 w-24' />
          <Skeleton className='ms-auto h-5 w-16 rounded-full' />
        </div>
      </div>
    ))}
  </div>
);

export const BlogDetailSkeleton = () => (
  <div
    aria-label='Loading article'
    aria-busy='true'
    className='container mx-auto flex max-w-180 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8'
  >
    <Skeleton className='h-9 w-2/3' />
    <div className='flex items-center gap-3'>
      <Skeleton className='size-8 rounded-full' />
      <Skeleton className='h-4 w-28' />
      <Skeleton className='h-3 w-20' />
    </div>
    <Skeleton className='aspect-[21/9] w-full rounded-xl' />
    <div className='flex flex-col gap-3'>
      <Skeleton className='h-4 w-full' />
      <Skeleton className='h-4 w-11/12' />
      <Skeleton className='h-4 w-4/5' />
      <Skeleton className='h-4 w-full' />
      <Skeleton className='h-4 w-2/3' />
    </div>
  </div>
);

export const BlogFormSkeleton = () => (
  <div
    aria-label='Loading blog editor'
    aria-busy='true'
    className='flex flex-col gap-5'
  >
    <Skeleton className='h-60 w-full rounded-xl' />
    <Skeleton className='h-10 w-3/4' />
    <Skeleton className='h-80 w-full rounded-xl' />
    <div className='flex justify-end gap-2'>
      <Skeleton className='h-9 w-28' />
      <Skeleton className='h-9 w-24' />
    </div>
  </div>
);
