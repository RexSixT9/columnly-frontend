import { cn } from '@/lib/utils';

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
};

export const PageHeader = ({
  title,
  description,
  actions,
  className,
}: PageHeaderProps) => {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className='flex min-w-0 flex-col gap-1'>
        <h1 className='text-2xl font-semibold tracking-tight sm:text-3xl'>
          {title}
        </h1>
        {description && (
          <p className='text-sm text-muted-foreground text-balance'>
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className='flex flex-wrap items-center gap-2'>{actions}</div>
      )}
    </div>
  );
};
