import React from 'react';
import { cn } from '@/lib/utils';

export const Page = ({
  className,
  children,
  ...props
}: React.ComponentProps<'div'>) => {
  return (
    <div
      className={cn('flex flex-col pt-20 pb-10 sm:pt-24 sm:pb-12', className)}
      {...props}
    >
      {children}
    </div>
  );
};
