import React, { useEffect } from 'react';
import { useCallback } from 'react';
import { useFetcher } from 'react-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from './ui/input-group';
import { Separator } from './ui/separator';
import { InputPassword } from './InputPassword';

import { cn } from '../lib/utils';
import { useUser } from '@/hooks/useUser';
import { Spinner } from '@/components/ui/spinner';
import { AtSignIcon, MailIcon } from 'lucide-react';

import type { DialogProps } from '@radix-ui/react-dialog';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import type { ActionResponse } from '@/types';
import { toast } from 'sonner';

const profileFormSchema = z.object({
  firstName: z
    .string()
    .max(20, { message: 'First name must be at most 20 characters' })
    .optional(),
  lastName: z
    .string()
    .max(20, { message: 'Last name must be at most 20 characters' })
    .optional(),
  email: z.string().email({ message: 'Invalid email address' }).optional(),
  username: z
    .string()
    .max(20, { message: 'Username must be at most 20 characters' })
    .optional(),
});

const passwordFormSchema = z
  .object({
    password: z
      .string()
      .nonempty({ message: 'Password is required' })
      .min(8, { message: 'Password must be at least 8 characters' }),
    confirmPassword: z
      .string()
      .min(8, { message: 'Please confirm your new password' })
      .nonempty({ message: 'Please confirm your new password' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const ProfileSettingsForm = () => {
  const fetcher = useFetcher();
  const user = useUser();

  const data = fetcher.data as ActionResponse;
  const loading = fetcher.state !== 'idle';

  useEffect(() => {
    if (data && data.ok) {
      toast.success('Profile updated successfully');
    }
  }, [data]);

  const defaultValues = {
    firstName: '',
    lastName: '',
    email: user?.email || '',
    username: user?.username || '',
  };

  const form = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues,
  });

  const onSubmit = useCallback(
    async (data: z.infer<typeof profileFormSchema>) => {
      await fetcher.submit(data, {
        method: 'post',
        action: '/settings',
        encType: 'application/json',
      });
    },
    [fetcher],
  );

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className='flex flex-col gap-6'
    >
      <div>
        <h3 className='font-semibold'>Profile Settings</h3>
        <p className='text-sm text-muted-foreground'>
          Update your profile information.
        </p>
        <Separator className='my-5' />
      </div>
      <FieldGroup className='gap-4'>
        <FieldSet
          className='grid items-start gap-4 lg:grid-cols-[1fr_2fr]'
          data-disabled={loading}
        >
          <FieldLegend
            variant='label'
            className={cn(
              'mb-0 text-sm leading-none font-medium',
              (form.formState.errors.firstName ||
                form.formState.errors.lastName) &&
                'text-destructive',
            )}
          >
            Name
          </FieldLegend>
          <div className='grid gap-4 md:grid-cols-2'>
            <Controller
              control={form.control}
              name='firstName'
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  data-disabled={loading}
                >
                  <FieldLabel
                    htmlFor='firstName'
                    className='md:sr-only'
                  >
                    First Name
                  </FieldLabel>
                  <Input
                    type='text'
                    {...field}
                    id='firstName'
                    aria-invalid={fieldState.invalid}
                    placeholder='John'
                    disabled={loading}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name='lastName'
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  data-disabled={loading}
                >
                  <FieldLabel
                    htmlFor='lastName'
                    className='md:sr-only'
                  >
                    Last Name
                  </FieldLabel>
                  <Input
                    {...field}
                    type='text'
                    id='lastName'
                    aria-invalid={fieldState.invalid}
                    placeholder='Doe'
                    disabled={loading}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        </FieldSet>
        <Separator className='my-1' />
        <Controller
          defaultValue={user?.email}
          control={form.control}
          name='email'
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid}
              data-disabled={loading}
              className='grid gap-2 items-start lg:grid-cols-[1fr_2fr]'
            >
              <FieldLabel htmlFor='email'>Email</FieldLabel>
              <div className='flex min-w-0 flex-col gap-2'>
                <InputGroup>
                  <InputGroupInput
                    {...field}
                    type='email'
                    id='email'
                    aria-invalid={fieldState.invalid}
                    placeholder='john.doe@example.com'
                    disabled={loading}
                  />
                  <InputGroupAddon>
                    <MailIcon />
                  </InputGroupAddon>
                </InputGroup>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </div>
            </Field>
          )}
        />
      <Separator className='my-5' />
        <Controller
          defaultValue={user?.username}
          control={form.control}
          name='username'
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid}
              data-disabled={loading}
              className='grid gap-2 items-start lg:grid-cols-[1fr_2fr]'
            >
              <FieldLabel htmlFor='username'>Username</FieldLabel>
              <div className='flex min-w-0 flex-col gap-2'>
                <InputGroup>
                  <InputGroupInput
                    {...field}
                    type='text'
                    id='username'
                    aria-invalid={fieldState.invalid}
                    placeholder='john.doe'
                    disabled={loading}
                  />
                  <InputGroupAddon>
                    <AtSignIcon />
                  </InputGroupAddon>
                </InputGroup>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </div>
            </Field>
          )}
        />
      </FieldGroup>
      <Separator className='my-5' />
      <div className='flex justify-end gap-3'>
        <Button
          variant='outline'
          asChild
        >
          <DialogClose>Cancel</DialogClose>
        </Button>

        <Button
          type='submit'
          disabled={loading}
        >
          {loading && <Spinner data-icon='inline-start' />}
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
};

const PasswordSettingsForm = () => {
  const fetcher = useFetcher();
  const data = fetcher.data as ActionResponse;
  const loading = fetcher.state !== 'idle';

  useEffect(() => {
    if (!data?.ok) return;

    if (data.requiresLogin) {
      toast.success('Password updated. Please sign in again.');
      window.location.assign('/login');
      return;
    }

    toast.success('Password updated successfully');
  }, [data]);

  const form = useForm<z.infer<typeof passwordFormSchema>>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = useCallback(
    async (data: z.infer<typeof passwordFormSchema>) => {
      await fetcher.submit(data, {
        method: 'post',
        action: '/settings',
        encType: 'application/json',
      });
    },
    [fetcher],
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <h3 className='font-semibold'>Password Settings</h3>
        <p className='text-sm text-muted-foreground'>
          Update your account password.
        </p>
        <Separator className='my-5' />
      </div>

      <FieldGroup className='gap-4'>
        <Controller
          control={form.control}
          name='password'
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid}
              data-disabled={loading}
              className='grid gap-2 items-start lg:grid-cols-[1fr_2fr]'
            >
              <FieldLabel htmlFor='new-password'>New Password</FieldLabel>
              <div className='flex min-w-0 flex-col gap-2'>
                <InputPassword
                  {...field}
                  id='new-password'
                  autoComplete='new-password'
                  aria-invalid={fieldState.invalid}
                  placeholder='••••••••'
                  disabled={loading}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </div>
            </Field>
          )}
        />
        <Separator className='my-1' />
        <Controller
          control={form.control}
          name='confirmPassword'
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid}
              data-disabled={loading}
              className='grid gap-2 items-start lg:grid-cols-[1fr_2fr]'
            >
              <FieldLabel htmlFor='confirm-password'>Confirm Password</FieldLabel>
              <div className='flex min-w-0 flex-col gap-2'>
                <InputPassword
                  {...field}
                  id='confirm-password'
                  autoComplete='new-password'
                  aria-invalid={fieldState.invalid}
                  placeholder='••••••••'
                  disabled={loading}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </div>
            </Field>
          )}
        />
      </FieldGroup>
      <Separator className='my-5' />
      <div className='flex justify-end gap-3'>
        <Button
          variant='outline'
          asChild
        >
          <DialogClose>Cancel</DialogClose>
        </Button>

        <Button
          type='submit'
          disabled={loading}
        >
          {loading && <Spinner data-icon='inline-start' />}
          {loading ? 'Updating...' : 'Update Changes'}
        </Button>
      </div>
    </form>
  );
};

const SettingsDialog = ({
  children,
  ...props
}: React.PropsWithChildren<DialogProps>) => {
  return (
    <Dialog {...props}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className='flex max-h-[calc(100dvh-2rem)] flex-col overflow-y-auto sm:max-w-4xl'>
        <DialogHeader>
          <DialogTitle>
            <h2 className='text-2xl'>Settings</h2>
          </DialogTitle>
          <DialogDescription className='sr-only'>
            Manage your profile and password settings.
          </DialogDescription>
        </DialogHeader>
        <Tabs
          defaultValue='profile'
          className='gap-5'
        >
          <TabsList className='w-full'>
            <TabsTrigger value='profile'>Profile</TabsTrigger>
            <TabsTrigger value='password'>Password</TabsTrigger>
          </TabsList>
          <TabsContent value='profile'>
            <ProfileSettingsForm />
          </TabsContent>
          <TabsContent value='password'>
            <PasswordSettingsForm />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;
