import { useState } from 'react';
import { formatDistanceToNowStrict } from 'date-fns';
import { toast } from 'sonner';
import { useRevalidator } from 'react-router';
import { AxiosError } from 'axios';

import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Avatar from 'react-avatar';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { Trash2Icon } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { columnlyApi } from '@/api';
import { getAuthHeaders, getErrorMessage } from '@/lib/utils';
import type { UserResponse } from '@/hooks/useUser';

type props = {
  userId: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'user' | 'admin';
  createdAt: string;
  loggedInUser?: UserResponse;
};

const UserCard = ({
  userId,
  username,
  email,
  firstName,
  lastName,
  role,
  createdAt,
  loggedInUser,
}: props) => {
  const revalidator = useRevalidator();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      await columnlyApi.delete(`/users/${userId}`, {
        headers: getAuthHeaders(),
      });
      toast.success('User deleted successfully', {
        description: `${username} has been deleted.`,
      });
      void revalidator.revalidate();
    } catch (error) {
      const err =
        error instanceof AxiosError ? (error.response?.data ?? error) : error;
      toast.error(getErrorMessage(err, 'Failed to delete user'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className='group py-4'>
      <CardHeader className='px-4'>
        <div className='flex items-start gap-4'>
          <Avatar
            size='40'
            name={firstName || lastName ? [firstName, lastName].join(' ') : email}
            className='rounded-lg'
          />
          <div className='min-w-0'>
            <div className='flex min-w-0 flex-wrap items-center gap-2'>
              <CardTitle className='min-w-0 wrap-anywhere'>
                {firstName || lastName
                  ? [firstName, lastName].join(' ')
                  : username}
              </CardTitle>
              {role === 'admin' && (
                <Badge
                  variant='outline'
                  className='capitalize'
                >
                  {role}
                </Badge>
              )}
            </div>
            <CardDescription className='wrap-anywhere'>{email}</CardDescription>
            <div className='text-xs text-muted-foreground mt-2'>
              <Tooltip delayDuration={250}>
                <TooltipTrigger>
                  Joined{' '}
                  {formatDistanceToNowStrict(new Date(createdAt), {
                    addSuffix: true,
                  })}
                </TooltipTrigger>
                <TooltipContent side='right'>
                  {new Date(createdAt).toLocaleString('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {loggedInUser && loggedInUser.username !== username && (
          <CardAction className='self-center'>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label={`Delete ${username}`}
                  disabled={isDeleting}
                  className='opacity-100 xl:opacity-0 xl:group-hover:opacity-100 xl:focus-visible:opacity-100'
                >
                  {isDeleting ? <Spinner /> : <Trash2Icon />}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Delete user @{username}?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently removes the account. This action cannot be
                    undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    disabled={isDeleting}
                    onClick={() => {
                      void handleDelete();
                    }}
                  >
                    Delete user
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardAction>
        )}
      </CardHeader>
    </Card>
  );
};

export default UserCard;
