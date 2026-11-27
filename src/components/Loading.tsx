import { useNavigation } from 'react-router';

import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

export const Loading = ({ className }: React.ComponentProps<'div'>) => {
  const navigation = useNavigation();

  if (navigation.state !== 'loading') return null;

  return (
    <div
      role='status'
      aria-label='Loading page'
      className={cn(
        'fixed top-20 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-muted px-3 py-2 text-xs text-muted-foreground shadow-md sm:top-21',
        className,
      )}
    >
      <Spinner />
      Loading
    </div>
  );
};
