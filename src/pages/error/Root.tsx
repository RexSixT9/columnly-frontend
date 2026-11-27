import {
  isRouteErrorResponse,
  useRouteError,
  useNavigate,
  Navigate,
  useLocation,
  Link,
} from 'react-router';

import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { CircleAlertIcon, RotateCcwIcon } from 'lucide-react';

import NotFound from './NotFound';

type ErrorLayoutProps = {
  title: string;
  description: string;
  children?: React.ReactNode;
};

const ErrorLayout = ({ title, description, children }: ErrorLayoutProps) => (
  <div
    role='alert'
    className='flex min-h-dvh items-center justify-center p-4 sm:p-6'
  >
    <Empty className='w-full max-w-lg border bg-card py-10'>
      <EmptyHeader>
        <EmptyMedia variant='icon'>
          <CircleAlertIcon />
        </EmptyMedia>
        <EmptyTitle className='text-2xl'>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>{children}</EmptyContent>
    </Empty>
  </div>
);

const ErrorActions = ({
  onGoBack,
}: {
  onGoBack: () => void;
}) => (
  <div className='flex w-full flex-col gap-2 sm:flex-row sm:justify-center'>
    <Button
      variant='outline'
      onClick={onGoBack}
    >
      <RotateCcwIcon data-icon='inline-start' />
      Go Back
    </Button>
    <Button
      asChild
      className='w-full sm:w-auto'
    >
      <Link to='/'>Back to Home</Link>
    </Button>
  </div>
);

export const RootErrorBoundary = () => {
  const error = useRouteError();
  const navigate = useNavigate();
  const location = useLocation();

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) return <NotFound />;

    const tokenExpired =
      error.status === 401 &&
      String(error.data).toLowerCase().includes('token expired');

    if (tokenExpired) {
      return (
        <Navigate
          to={`/refresh-token?redirect=${location.pathname}`}
          replace
        />
      );
    }

    return (
      <ErrorLayout
        title={`${error.status} ${error.statusText}`}
        description={String(error.data)}
      >
        <ErrorActions onGoBack={() => navigate(-1)} />
      </ErrorLayout>
    );
  }

  if (error instanceof Error) {
    return (
      <ErrorLayout
        title='Something went wrong'
        description={error.message || 'An unexpected error occurred.'}
      >
        {import.meta.env.DEV && error.stack ? (
          <pre className='max-h-48 w-full overflow-auto rounded-md bg-muted p-3 text-left text-xs whitespace-pre-wrap'>
            {error.stack}
          </pre>
        ) : null}
        <ErrorActions onGoBack={() => navigate(-1)} />
      </ErrorLayout>
    );
  }

  return (
    <ErrorLayout
      title='Unknown Error'
      description='An unknown error has occurred.'
    >
      <ErrorActions onGoBack={() => navigate(-1)} />
    </ErrorLayout>
  );
};
