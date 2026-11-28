import { useCallback } from 'react';
import { useLoaderData, useNavigation, useSearchParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { UserRoundIcon } from 'lucide-react';

import UserCard from '@/components/UserCard';
import { PageHeader } from '@/components/PageHeader';
import { UserGridSkeleton } from '@/components/feedback/ContentSkeletons';
import { useUser } from '@/hooks/useUser';
import type { PaginatedResponse, User } from '@/types';

const PAGE_SIZE = 9;

export const Users = () => {
  const loaderData = useLoaderData() as PaginatedResponse<User, 'users'>;
  const [searchParams, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const loggedInUser = useUser()!;

  const { limit, total, users } = loaderData;
  const hasMoreUsers = users.length < total;
  const isLoading = navigation.state === 'loading';

  const handleLoadMore = useCallback(() => {
    const nextParams = new URLSearchParams(searchParams);
    const currentLimit =
      Number(searchParams.get('limit')) || limit || PAGE_SIZE;
    nextParams.set('limit', String(currentLimit + PAGE_SIZE));
    setSearchParams(nextParams);
  }, [limit, searchParams, setSearchParams]);

  return (
    <div className='mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8'>
      <PageHeader
        title='All Users'
        description='Browse accounts and remove users when needed.'
      />

      {isLoading ? (
        <UserGridSkeleton count={6} />
      ) : users.length === 0 ? (
        <Empty className='py-12'>
          <EmptyHeader>
            <EmptyMedia variant='icon'>
              <UserRoundIcon />
            </EmptyMedia>
            <EmptyTitle>No users found</EmptyTitle>
            <EmptyDescription>
              Registered users will appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className='grid gap-3 lg:grid-cols-2 xl:grid-cols-3'>
          {users.map(
            ({
              _id,
              username,
              firstName,
              lastName,
              email,
              role,
              createdAt,
            }) => (
              <UserCard
                key={_id}
                userId={_id}
                role={role}
                username={username}
                firstName={firstName}
                lastName={lastName}
                email={email}
                createdAt={createdAt}
                loggedInUser={loggedInUser}
              />
            ),
          )}
        </div>
      )}

      {users.length > 0 && (
        <div className='flex justify-center'>
          {hasMoreUsers ? (
            <Button
              variant='outline'
              onClick={handleLoadMore}
              disabled={isLoading}
            >
              {isLoading && <Spinner data-icon='inline-start' />}
              Load More
            </Button>
          ) : (
            <div className='flex flex-col items-center gap-1 text-center text-sm'>
              <p className='font-medium'>All users loaded</p>
              <p className='text-muted-foreground'>
                You have reached the end of the user list.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
