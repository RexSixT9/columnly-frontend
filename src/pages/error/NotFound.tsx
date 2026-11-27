import { Link } from 'react-router';
import { CompassIcon, HouseIcon } from 'lucide-react';

import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

export const NotFound = () => (
  <Page className='flex-1'>
    <section className='container flex min-w-0 flex-1 items-center justify-center'>
      <Empty className='w-full max-w-lg border bg-card py-10'>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <CompassIcon />
          </EmptyMedia>
          <EmptyTitle className='text-2xl'>404 — Page not found</EmptyTitle>
          <EmptyDescription>
            That page does not exist or may have moved. You can head home or
            browse the published stories instead.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className='flex w-full flex-col gap-2 sm:flex-row sm:justify-center'>
            <Button
              variant='outline'
              asChild
            >
              <Link
                to='/'
                viewTransition
              >
                <HouseIcon data-icon='inline-start' />
                Back to Home
              </Link>
            </Button>
            <Button
              asChild
              className='w-full sm:w-auto'
            >
              <Link
                to='/blogs'
                viewTransition
              >
                Browse Blogs
              </Link>
            </Button>
          </div>
        </EmptyContent>
      </Empty>
    </section>
  </Page>
);

export default NotFound;
