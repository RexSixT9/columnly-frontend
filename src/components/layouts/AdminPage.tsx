import { cn } from '@/lib/utils';

type AdminPageProps = React.ComponentProps<'div'> & {
  size?: 'default' | 'narrow';
};

export const AdminPage = ({
  className,
  size = 'default',
  ...props
}: AdminPageProps) => {
  return (
    <div
      className={cn(
        'mx-auto flex w-full min-w-0 flex-col gap-6 p-4 sm:p-6 lg:p-8',
        size === 'default' ? 'max-w-7xl' : 'max-w-3xl',
        className,
      )}
      {...props}
    />
  );
};
