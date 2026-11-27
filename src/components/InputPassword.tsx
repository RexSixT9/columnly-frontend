import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { EyeClosedIcon, EyeIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

type InputPasswordProps = Omit<React.ComponentProps<'input'>, 'type'>;

export const InputPassword: React.FC<InputPasswordProps> = ({
  className,
  autoComplete = 'current-password',
  id,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className='relative'>
      <Input
        {...props}
        id={id}
        autoComplete={autoComplete}
        type={showPassword ? 'text' : 'password'}
        className={cn(
          'pe-12 placeholder:tracking-normal',
          !showPassword && 'tracking-widest',
          className,
        )}
      />
      <Toggle
        className='absolute top-1/2 -translate-y-1/2 right-0.5 size-8'
        type='button'
        pressed={showPassword}
        onPressedChange={setShowPassword}
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        aria-controls={id}
      >
        {showPassword ? <EyeClosedIcon /> : <EyeIcon />}
      </Toggle>
    </div>
  );
};
