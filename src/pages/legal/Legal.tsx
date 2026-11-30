import { Link } from 'react-router';
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';

import { Page } from '@/components/Page';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

type LegalSection = {
  heading: string;
  body: string;
};

type LegalDocProps = {
  title: string;
  description: string;
  cardTitle: string;
  sections: LegalSection[];
};

const LAST_UPDATED = 'November 28, 2026';

const LegalDoc = ({
  title,
  description,
  cardTitle,
  sections,
}: LegalDocProps) => (
  <Page>
    <section className='container flex min-w-0 flex-col gap-6'>
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button
            variant='outline'
            asChild
          >
            <Link
              to='/'
              viewTransition
            >
              <ArrowLeftIcon data-icon='inline-start' />
              Back to Home
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>{cardTitle}</CardTitle>
          <CardDescription>Last updated {LAST_UPDATED}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='flex flex-col gap-6'>
            {sections.map(({ heading, body }) => (
              <section
                key={heading}
                className='flex min-w-0 flex-col gap-2'
              >
                <h2 className='text-base font-semibold'>{heading}</h2>
                <p className='text-sm leading-relaxed text-muted-foreground'>
                  {body}
                </p>
              </section>
            ))}
          </div>
        </CardContent>
        <CardFooter className='flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <p className='text-xs text-muted-foreground'>
            Questions about this page should go to the operator of this
            Columnly instance.
          </p>
          <Button
            variant='link'
            asChild
            className='px-0'
          >
            <Link
              to='/blogs'
              viewTransition
            >
              Browse published stories
              <ArrowRightIcon data-icon='inline-end' />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </section>
  </Page>
);

const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: 'Using Columnly',
    body: 'Columnly is a place to publish and read articles. By creating an account or using the site, you agree to use it lawfully and respectfully.',
  },
  {
    heading: 'Accounts',
    body: 'Provide accurate account details and keep your password secure. You are responsible for activity that happens under your account. Roles, including admin access, are assigned by the site operator and cannot be self-selected during sign-up.',
  },
  {
    heading: 'Your content',
    body: 'You retain ownership of articles and comments you publish. By posting, you allow Columnly to store, display, and distribute that content as part of the service. Do not publish content you do not have the right to share.',
  },
  {
    heading: 'Community conduct',
    body: 'Comments, likes, and other interactions should be relevant and respectful. Spam, harassment, and attempts to disrupt the service are not permitted.',
  },
  {
    heading: 'Availability and changes',
    body: 'The service is provided as-is and may change, pause, or stop without notice. Content that violates these terms, or accounts that repeatedly do so, may be removed or restricted.',
  },
  {
    heading: 'Updates to these terms',
    body: 'Changes to these terms will be posted on this page. Continuing to use Columnly after an update means you accept the revised terms.',
  },
];

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    heading: 'Information we store',
    body: 'We store account details such as your email, username, display name, role, and profile settings, along with articles, comments, and interaction counts such as likes and views.',
  },
  {
    heading: 'How we use it',
    body: 'This information is used to sign you in, show your profile and posts, support comments and likes, moderate content, and keep the service secure.',
  },
  {
    heading: 'Cookies and local storage',
    body: 'Sign-in uses a refresh-token cookie managed by the server and an access token kept in memory for the current page session. Signing out clears the local session and asks the server to invalidate the refresh token.',
  },
  {
    heading: 'Sharing',
    body: 'Columnly does not sell personal information. Data is processed by the operators and infrastructure providers needed to run the site.',
  },
  {
    heading: 'Your choices',
    body: 'You can update available profile details in Settings and sign out from the account menu. To request account removal, contact the operator of this Columnly instance.',
  },
  {
    heading: 'Security and retention',
    body: 'We use reasonable safeguards to protect account data, but no online service is completely secure. Information is kept while the account is active and handled according to the operator’s retention practices.',
  },
  {
    heading: 'Updates to this policy',
    body: 'Changes will be posted here with a new last-updated date. The version on this page is the current policy.',
  },
];

export const Terms = () => (
  <LegalDoc
    title='Terms of Service'
    description='The rules for using Columnly, publishing content, and participating in the community.'
    cardTitle='Agreement summary'
    sections={TERMS_SECTIONS}
  />
);

export const Privacy = () => (
  <LegalDoc
    title='Privacy Policy'
    description='What Columnly stores, how it is used, and the choices available to you.'
    cardTitle='Privacy summary'
    sections={PRIVACY_SECTIONS}
  />
);
