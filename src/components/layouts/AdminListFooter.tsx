import { cn } from '@/lib/utils';

type AdminListFooterProps = React.ComponentProps<'div'> & {
  noun: string;
  from: number;
  to: number;
  total: number;
};

export const AdminListFooter = ({
  noun,
  from,
  to,
  total,
  className,
  children,
  ...props
}: AdminListFooterProps) => {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-xl border p-3 text-sm sm:p-4 lg:flex-row lg:items-center lg:justify-between lg:gap-4',
        className,
      )}
      {...props}
    >
      <p className='min-w-0 font-medium text-muted-foreground'>
        Showing {from} - {to} of {total} {noun}
      </p>

      {children ? (
        <div className='flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4'>
          {children}
        </div>
      ) : null}
    </div>
  );
};
