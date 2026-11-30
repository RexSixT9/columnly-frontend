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
import { AdminPage } from '@/components/layouts/AdminPage';
import { AdminListFooter } from '@/components/layouts/AdminListFooter';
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
    <AdminPage>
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

      <AdminListFooter
        noun='users'
        from={total === 0 ? 0 : 1}
        to={users.length}
        total={total}
      >
        {hasMoreUsers ? (
          <Button
            variant='outline'
            onClick={handleLoadMore}
            disabled={isLoading}
          >
            {isLoading && <Spinner data-icon='inline-start' />}
            Load More
          </Button>
        ) : null}
      </AdminListFooter>
    </AdminPage>
  );
};
