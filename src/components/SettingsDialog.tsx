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
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { InputGroup, InputGroupAddon, InputGroupInput } from './ui/input-group';
import { Separator } from './ui/separator';
import { InputPassword } from './InputPassword';

import { cn } from '../lib/utils';
import { useUser } from '@/hooks/useUser';
import { Spinner } from '@/components/ui/spinner';
import { AtSignIcon, MailIcon } from 'lucide-react';

import type { DialogProps } from '@radix-ui/react-dialog';
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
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

const settingsLabelClass =
  '@md/field-group:w-40! @md/field-group:shrink-0! @md/field-group:grow-0!';

const SettingsSectionHeader = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <div className='flex flex-col gap-1'>
    <h3 className='font-semibold'>{title}</h3>
    <p className='text-sm text-muted-foreground'>{description}</p>
  </div>
);

const SettingsFormFooter = ({ loading }: { loading: boolean }) => (
  <div className='flex flex-wrap justify-end gap-3'>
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
      {loading ? 'Saving...' : 'Save changes'}
    </Button>
  </div>
);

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
      className='flex flex-col gap-5'
    >
      <SettingsSectionHeader
        title='Profile Settings'
        description='Update your profile information.'
      />
      <Separator />
      <FieldGroup className='gap-4'>
        <Field
          orientation='responsive'
          data-invalid={Boolean(
            form.formState.errors.firstName || form.formState.errors.lastName,
          )}
          data-disabled={loading}
        >
          <FieldTitle
            className={cn(
              settingsLabelClass,
              (form.formState.errors.firstName ||
                form.formState.errors.lastName) &&
                'text-destructive',
            )}
          >
            Name
          </FieldTitle>
          <FieldContent className='min-w-0'>
            <div className='flex min-w-0 flex-col gap-4 @md/field-group:flex-row'>
              <Controller
                control={form.control}
                name='firstName'
                render={({ field, fieldState }) => (
                  <Field
                    className='min-w-0 flex-1'
                    data-invalid={fieldState.invalid}
                    data-disabled={loading}
                  >
                    <FieldLabel
                      htmlFor='firstName'
                      className='text-xs text-muted-foreground'
                    >
                      First Name
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        className='min-w-0'
                        type='text'
                        {...field}
                        id='firstName'
                        aria-invalid={fieldState.invalid}
                        placeholder='John'
                        disabled={loading}
                      />
                    </InputGroup>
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
                    className='min-w-0 flex-1'
                    data-invalid={fieldState.invalid}
                    data-disabled={loading}
                  >
                    <FieldLabel
                      htmlFor='lastName'
                      className='text-xs text-muted-foreground'
                    >
                      Last Name
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        className='min-w-0'
                        {...field}
                        type='text'
                        id='lastName'
                        aria-invalid={fieldState.invalid}
                        placeholder='Doe'
                        disabled={loading}
                      />
                    </InputGroup>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </FieldContent>
        </Field>
        <Separator className='my-1' />
        <Controller
          defaultValue={user?.email}
          control={form.control}
          name='email'
          render={({ field, fieldState }) => (
            <Field
              orientation='responsive'
              data-invalid={fieldState.invalid}
              data-disabled={loading}
            >
              <FieldLabel
                htmlFor='email'
                className={settingsLabelClass}
              >
                Email
              </FieldLabel>
              <FieldContent className='min-w-0'>
                <InputGroup>
                  <InputGroupInput
                    className='min-w-0'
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
              </FieldContent>
            </Field>
          )}
        />
        <Separator className='my-1' />
        <Controller
          defaultValue={user?.username}
          control={form.control}
          name='username'
          render={({ field, fieldState }) => (
            <Field
              orientation='responsive'
              data-invalid={fieldState.invalid}
              data-disabled={loading}
            >
              <FieldLabel
                htmlFor='username'
                className={settingsLabelClass}
              >
                Username
              </FieldLabel>
              <FieldContent className='min-w-0'>
                <InputGroup>
                  <InputGroupInput
                    className='min-w-0'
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
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>
      <Separator />
      <SettingsFormFooter loading={loading} />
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
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className='flex flex-col gap-5'
    >
      <SettingsSectionHeader
        title='Password Settings'
        description='Update your account password.'
      />
      <Separator />
      <FieldGroup className='gap-4'>
        <Controller
          control={form.control}
          name='password'
          render={({ field, fieldState }) => (
            <Field
              orientation='responsive'
              data-invalid={fieldState.invalid}
              data-disabled={loading}
            >
              <FieldLabel
                htmlFor='new-password'
                className={settingsLabelClass}
              >
                New Password
              </FieldLabel>
              <FieldContent className='min-w-0'>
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
              </FieldContent>
            </Field>
          )}
        />
        <Separator className='my-1' />
        <Controller
          control={form.control}
          name='confirmPassword'
          render={({ field, fieldState }) => (
            <Field
              orientation='responsive'
              data-invalid={fieldState.invalid}
              data-disabled={loading}
            >
              <FieldLabel
                htmlFor='confirm-password'
                className={settingsLabelClass}
              >
                Confirm Password
              </FieldLabel>
              <FieldContent className='min-w-0'>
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
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>
      <Separator />
      <SettingsFormFooter loading={loading} />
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
      <DialogContent className='flex max-h-[calc(100dvh-2rem)] flex-col gap-4! overflow-hidden p-4! min-[240px]:gap-6! min-[240px]:p-6! sm:max-w-4xl!'>
        <DialogHeader>
          <DialogTitle className='text-sm min-[240px]:text-2xl'>
            Settings
          </DialogTitle>
          <DialogDescription className='sr-only'>
            Manage your profile and password settings.
          </DialogDescription>
        </DialogHeader>
        <Tabs
          defaultValue='profile'
          className='min-h-0 min-w-0 flex-1 gap-5'
        >
          <TabsList className='grid h-auto w-full grid-cols-1 group-data-horizontal/tabs:h-auto min-[240px]:grid-cols-2 min-[240px]:group-data-horizontal/tabs:h-9'>
            <TabsTrigger
              value='profile'
              className='h-9 min-w-0 px-1! text-xs! min-[240px]:h-[calc(100%-1px)] min-[240px]:px-2! min-[240px]:text-sm!'
            >
              Profile
            </TabsTrigger>
            <TabsTrigger
              value='password'
              className='h-9 min-w-0 px-1! text-xs! min-[240px]:h-[calc(100%-1px)] min-[240px]:px-2! min-[240px]:text-sm!'
            >
              Password
            </TabsTrigger>
          </TabsList>
          <TabsContent
            value='profile'
            className='min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto'
          >
            <ProfileSettingsForm />
          </TabsContent>
          <TabsContent
            value='password'
            className='min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto'
          >
            <PasswordSettingsForm />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;
