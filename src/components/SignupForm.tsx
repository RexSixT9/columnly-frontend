import React from 'react';

import { Link, useFetcher, useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect } from 'react';

import { cn, getErrorMessage } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Field,
  FieldError,
  FieldLabel,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';

import { signupBanner } from '@/assets';

import type {
  ActionResponse,
  AuthResponse,
  ValidationError,
} from '@/types';
import { InputPassword } from './InputPassword';
import { Label } from './ui/label';

type signupField = 'email' | 'password' | 'role';

const SIGNUP_FORM = {
  title: 'Create an account',
  description: 'Enter your email and password to create an account',
  submitButton: 'Sign Up',
  footerText: 'Already have an account?',
} as const;

const formSchema = z.object({
  email: z
    .string()
    .nonempty({ message: 'Email is required' })
    .max(60, { message: 'Email must be at most 60 characters' })
    .email({ message: 'Invalid email address' }),
  password: z
    .string()
    .nonempty({ message: 'Password is required' })
    .min(8, { message: 'Password must be at least 8 characters' }),
  role: z.enum(['user', 'admin'], { message: 'Role is required' }),
});

export const SignupForm = ({
  className,
  ...props
}: React.ComponentProps<'div'>) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fetcher = useFetcher();
  const signupResponse = fetcher.data as ActionResponse<AuthResponse>;

  const isLoading = fetcher.state !== 'idle';

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: searchParams.get('email') ?? '',
      password: '',
      role: 'user',
    },
  });

  useEffect(() => {
    if (!signupResponse) return;

    if (signupResponse.ok) {
      navigate('/', { viewTransition: true });
      return;
    }

    if (!signupResponse.err) return;

    if (signupResponse.err.code === 'ValidationError') {
      const validationError = signupResponse.err as ValidationError;

      Object.entries(validationError.errors).forEach((value) => {
        const [, validationError] = value;
        const signupField = validationError.path as signupField;

        form.setError(
          signupField,
          {
            type: 'custom',
            message: validationError.msg,
          },
          { shouldFocus: true },
        );
      });
      return;
    }

    toast.error(
      getErrorMessage(
        signupResponse.err,
        'Unable to create your account. Please try again.',
      ),
    );
  }, [signupResponse, form, navigate]);

  const onSubmit = useCallback(
    async (value: z.infer<typeof formSchema>) => {
      await fetcher.submit(value, {
        method: 'post',
        action: '/signup',
        encType: 'application/json',
      });
    },
    [fetcher],
  );

  return (
    <div
      className={cn('flex flex-col gap-6', className)}
      {...props}
    >
      <Card className='overflow-hidden p-0'>
        <div className='grid p-0 md:grid-cols-2'>
          <form
            id='signup-form'
            className='flex flex-col p-6 md:p-8'
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <CardHeader className='px-0 text-center'>
              <CardTitle>
                <h1 className='text-2xl font-semibold'>{SIGNUP_FORM.title}</h1>
              </CardTitle>
              <CardDescription className='px-6 text-balance'>
                {SIGNUP_FORM.description}
              </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-1 flex-col justify-center gap-6 px-0 py-6'>
              <FieldGroup>
                <Controller
                  control={form.control}
                  name='role'
                  render={({ field, fieldState }) => (
                    <FieldSet
                      className={cn(
                        'grid gap-3',
                        fieldState.invalid && 'text-destructive',
                      )}
                      data-disabled={isLoading}
                    >
                      <FieldLegend
                        variant='label'
                        id='register-as-label'
                        className='mb-0'
                      >
                        Register as
                      </FieldLegend>
                      <RadioGroup
                        aria-labelledby='register-as-label'
                        aria-invalid={fieldState.invalid}
                        disabled={isLoading}
                        onValueChange={field.onChange}
                        value={field.value}
                        className='grid grid-cols-2 gap-0 border border-input rounded-md p-0.5'
                      >
                        {(['user', 'admin'] as const).map((role, index) => (
                          <Label
                            key={role}
                            htmlFor={`role-${role}`}
                            className={cn(
                              'flex h-9 cursor-pointer items-center justify-center rounded-sm capitalize text-muted-foreground hover:text-foreground has-checked:bg-secondary has-checked:text-secondary-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                              index === 0 && 'rounded-s-sm',
                              index === 1 && 'rounded-e-sm',
                            )}
                          >
                            <RadioGroupItem
                              value={role}
                              id={`role-${role}`}
                              className='sr-only'
                            />
                            {role}
                          </Label>
                        ))}
                      </RadioGroup>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldSet>
                  )}
                />
                <Controller
                  control={form.control}
                  name='email'
                  render={({ field, fieldState }) => (
                    <Field
                      className='grid gap-3'
                      data-invalid={fieldState.invalid}
                      data-disabled={isLoading}
                    >
                      <FieldLabel htmlFor='form-email'>Email</FieldLabel>
                      <Input
                        {...field}
                        id='form-email'
                        placeholder='you@example.com'
                        autoComplete='email'
                        aria-invalid={fieldState.invalid}
                        disabled={isLoading}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name='password'
                  render={({ field, fieldState }) => (
                    <Field
                      className='grid gap-3'
                      data-invalid={fieldState.invalid}
                      data-disabled={isLoading}
                    >
                      <FieldLabel htmlFor='form-password'>Password</FieldLabel>
                      <InputPassword
                        {...field}
                        id='form-password'
                        autoComplete='new-password'
                        aria-invalid={fieldState.invalid}
                        placeholder='********'
                        disabled={isLoading}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </FieldGroup>
              <Button
                type='submit'
                disabled={isLoading}
                className='w-full'
              >
                {isLoading ? (
                  <Spinner data-icon='inline-start' />
                ) : (
                  SIGNUP_FORM.submitButton
                )}
              </Button>
            </CardContent>
            <CardFooter className='justify-center px-0 pt-0'>
              <p className='text-sm'>
                {SIGNUP_FORM.footerText}{' '}
                <Link
                  to='/login'
                  className='text-primary hover:underline underline-offset-4'
                  viewTransition
                >
                  Sign In
                </Link>
              </p>
            </CardFooter>
          </form>
          <figure className='bg-muted relative hidden md:block'>
            <img
              src={signupBanner}
              width={400}
              height={400}
              alt='Signup Banner'
              className='absolute inset-0 size-full object-cover'
            />
          </figure>
        </div>
      </Card>
      <div className='text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4'>
        By clicking continue , you agree to our{' '}
        <a
          href='/terms'
          target='_blank'
          rel='noopener noreferrer'
        >
          Terms of Service
        </a>{' '}
        and{' '}
        <a
          href='/privacy'
          target='_blank'
          rel='noopener noreferrer'
        >
          Privacy Policy
        </a>
        .
      </div>
    </div>
  );
};
