import React from 'react';
import { useCallback, useEffect, useRef } from 'react';

import { Link, useFetcher, useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { cn, getErrorMessage } from '@/lib/utils';
import {
  applyAuthValidationErrors,
  getSafeRedirect,
  isValidationError,
} from '@/lib/auth';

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
} from '@/components/ui/field';
import { toast } from 'sonner';

import { signupBanner } from '@/assets';

import type {
  ActionResponse,
  AuthResponse,
} from '@/types';
import { InputPassword } from './InputPassword';

const SIGNUP_FORM = {
  title: 'Create an account',
  description: 'Enter your email and password to create an account',
  submitButton: 'Sign Up',
  footerText: 'Already have an account?',
} as const;

const formSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, { message: 'Email is required' })
    .max(50, { message: 'Email must be at most 50 characters' })
    .email({ message: 'Invalid email address' }),
  password: z
    .string()
    .min(1, { message: 'Password is required' })
    .min(8, { message: 'Password must be at least 8 characters' }),
});

type SignupValues = z.infer<typeof formSchema>;

export const SignupForm = ({
  className,
  ...props
}: React.ComponentProps<'div'>) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fetcher = useFetcher();
  const signupResponse = fetcher.data as ActionResponse<AuthResponse>;

  const isLoading = fetcher.state !== 'idle';
  const handledResponse = useRef<ActionResponse<AuthResponse> | null>(null);

  const form = useForm<SignupValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: searchParams.get('email') ?? '',
      password: '',
    },
  });

  useEffect(() => {
    if (!signupResponse || handledResponse.current === signupResponse) return;
    handledResponse.current = signupResponse;

    if (signupResponse.ok) {
      toast.success('Account created successfully!');
      navigate(getSafeRedirect(searchParams.get('redirect')), {
        viewTransition: true,
      });
      return;
    }

    if (!signupResponse.err) return;

    if (isValidationError(signupResponse.err)) {
      applyAuthValidationErrors<SignupValues>({
        error: signupResponse.err,
        fields: ['email', 'password'],
        setError: form.setError,
        onFormError: (message) => toast.error(message),
      });
      return;
    }

    toast.error(
      getErrorMessage(
        signupResponse.err,
        'Unable to create your account. Please try again.',
      ),
    );
  }, [signupResponse, form, navigate, searchParams]);

  const onSubmit = useCallback(
    async (values: SignupValues) => {
      await fetcher.submit(values, {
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
            noValidate
            aria-busy={isLoading}
          >
            <CardHeader className='px-0 text-center'>
              <CardTitle>
                <h1 className='text-2xl font-semibold'>{SIGNUP_FORM.title}</h1>
              </CardTitle>
              <CardDescription className='text-balance'>
                {SIGNUP_FORM.description}
              </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-1 flex-col justify-center gap-6 px-0 py-6'>
              <FieldGroup>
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
                        type='email'
                        inputMode='email'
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
                {isLoading && <Spinner data-icon='inline-start' />}
                {SIGNUP_FORM.submitButton}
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
        By continuing, you agree to our{' '}
        <Link
          to='/terms'
          viewTransition
        >
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link
          to='/privacy'
          viewTransition
        >
          Privacy Policy
        </Link>
        .
      </div>
    </div>
  );
};
