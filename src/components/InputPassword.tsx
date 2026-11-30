import React, { useState } from 'react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { EyeClosedIcon, EyeIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

type InputPasswordProps = Omit<React.ComponentProps<'input'>, 'type'>;

export const InputPassword: React.FC<InputPasswordProps> = ({
  className,
  autoComplete = 'current-password',
  id,
  disabled,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <InputGroup className={cn('min-w-0', className)}>
      <InputGroupInput
        {...props}
        id={id}
        disabled={disabled}
        autoComplete={autoComplete}
        type={showPassword ? 'text' : 'password'}
        className={cn(
          'min-w-0 placeholder:tracking-normal',
          !showPassword && 'tracking-widest',
        )}
      />
      <InputGroupAddon
        align='inline-end'
        className='has-[>button]:mr-0!'
      >
        <InputGroupButton
          size='icon-sm'
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          aria-controls={id}
          disabled={disabled}
          onClick={() => setShowPassword((value) => !value)}
        >
          {showPassword ? <EyeClosedIcon /> : <EyeIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
};
