import { Link, useLoaderData, useNavigation } from 'react-router';
import type { LucideIcon } from 'lucide-react';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  TextIcon,
  UserRoundIcon,
  MessageSquareIcon,
  UserIcon,
} from 'lucide-react';

import { useUser } from '@/hooks/useUser';
import type { Blog, Comment, User } from '@/types';
import BlogTable from '@/components/BlogTable';
import { columns } from '@/components/blog-table-columns';
import { CommentList } from '@/components/CommentList';
import UserCard from '@/components/UserCard';
import { PageHeader } from '@/components/PageHeader';
import {
  MetricCardSkeleton,
  TableSkeleton,
  UserGridSkeleton,
} from '@/components/feedback/ContentSkeletons';

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: number;
};

const StatCard = ({ icon: Icon, label, value }: StatCardProps) => (
  <Card className='gap-3 py-4'>
    <CardHeader className='flex flex-row items-center gap-3 px-4 pb-0'>
      <div className='flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground'>
        <Icon className='size-4' />
      </div>
      <CardTitle>{label}</CardTitle>
    </CardHeader>
    <CardContent className='px-4'>
      <div className='text-3xl font-semibold tracking-tight'>{value}</div>
    </CardContent>
  </Card>
);

type SectionCardProps = {
  icon: LucideIcon;
  title: string;
  actionTo: string;
  children: React.ReactNode;
};

const SectionCard = ({
  icon: Icon,
  title,
  actionTo,
  children,
}: SectionCardProps) => (
  <Card className='gap-4 py-4'>
    <CardHeader className='flex flex-row items-center gap-3 px-4 pb-0'>
      <div className='flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground'>
        <Icon className='size-4' />
      </div>
      <CardTitle>{title}</CardTitle>
      <CardAction className='ms-auto'>
        <Button
          asChild
          size='sm'
          variant='link'
        >
          <Link to={actionTo}>View All</Link>
        </Button>
      </CardAction>
    </CardHeader>
    <CardContent className='px-4'>{children}</CardContent>
  </Card>
);

export const Dashboard = () => {
  const loaderData = useLoaderData() as {
    blogsCount: number;
    usersCount: number;
    commentsCount: number;
    blogs: Blog[];
    comments: Comment[];
    users: User[];
  };
  const navigation = useNavigation();
  const loggedInUser = useUser();
  const isLoading = navigation.state === 'loading';

  return (
    <div className='mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8'>
      <PageHeader
        title='Dashboard'
        description='A quick overview of activity across Columnly.'
      />

      <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
        {isLoading ? (
          <>
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              icon={TextIcon}
              label='Blogs'
              value={loaderData.blogsCount}
            />
            <StatCard
              icon={UserRoundIcon}
              label='Users'
              value={loaderData.usersCount}
            />
            <StatCard
              icon={MessageSquareIcon}
              label='Comments'
              value={loaderData.commentsCount}
            />
          </>
        )}
      </div>

      <SectionCard
        icon={TextIcon}
        title='Recent Blogs'
        actionTo='/admin/blogs'
      >
        <div className='overflow-x-auto'>
          {isLoading ? (
            <TableSkeleton rows={3} />
          ) : (
            <BlogTable
              data={loaderData.blogs}
              columns={columns}
            />
          )}
        </div>
      </SectionCard>

      <div className='grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]'>
        <SectionCard
          icon={MessageSquareIcon}
          title='Recent Comments'
          actionTo='/admin/comments'
        >
          <CommentList
            comments={loaderData.comments ?? []}
            isLoading={isLoading}
            emptyTitle='No comments yet'
            emptyDescription='Recent reader comments will show up here.'
          />
        </SectionCard>

        <SectionCard
          icon={UserIcon}
          title='Latest Users'
          actionTo='/admin/users'
        >
          {isLoading ? (
            <UserGridSkeleton count={3} />
          ) : (
            <div className='flex flex-col gap-2'>
              {loaderData.users?.map(
                ({
                  _id,
                  username,
                  email,
                  firstName,
                  lastName,
                  role,
                  createdAt,
                }) => (
                  <UserCard
                    key={_id}
                    userId={_id}
                    username={username}
                    email={email}
                    firstName={firstName}
                    lastName={lastName}
                    role={role}
                    createdAt={createdAt}
                    loggedInUser={loggedInUser}
                  />
                ),
              )}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
};
