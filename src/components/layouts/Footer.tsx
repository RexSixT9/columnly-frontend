import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { IconBrandGithub, IconBrandInstagram } from '@tabler/icons-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Logo from './Logo';

const LEGAL_LINKS = [
  { label: 'Terms of Service', shortLabel: 'Terms', to: '/terms' },
  { label: 'Privacy Policy', shortLabel: 'Privacy', to: '/privacy' },
];

const SOCIAL_LINKS = [
  {
    url: 'https://github.com',
    Icon: IconBrandGithub,
    label: 'GitHub',
  },
  {
    url: 'https://www.instagram.com',
    Icon: IconBrandInstagram,
    label: 'Instagram',
  },
];

const legalLinkClass =
  'inline-flex min-h-11 items-center rounded-sm text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

export const Footer = ({
  className,
  ...props
}: ComponentProps<'footer'>) => {
  return (
    <footer
      className={cn('border-t border-border bg-background', className)}
      {...props}
    >
      {/* Mobile: one quiet row. Keep labels short and targets finger-sized. */}
      <div className='container flex flex-col items-start gap-1 py-4 pb-[calc(1rem_+_env(safe-area-inset-bottom,0px))] min-[280px]:flex-row min-[280px]:items-center min-[280px]:justify-between sm:hidden'>
        <p className='text-xs text-muted-foreground'>
          © {new Date().getFullYear()} Columnly.
        </p>

        <nav
          aria-label='Legal'
          className='flex items-center gap-1'
        >
          {LEGAL_LINKS.map(({ label, shortLabel, to }) => (
            <Link
              key={to}
              to={to}
              viewTransition
              aria-label={label}
              className={legalLinkClass}
            >
              {shortLabel}
            </Link>
          ))}
        </nav>
      </div>

      {/* Larger screens keep the fuller three-column footer. */}
      <div className='container hidden flex-wrap items-center justify-between gap-x-6 gap-y-4 py-6 sm:flex'>
        <div className='flex min-w-0 flex-col items-start gap-1'>
          <Logo />
          <p className='text-xs text-muted-foreground text-balance'>
            © {new Date().getFullYear()} Columnly.
          </p>
        </div>

        <nav
          aria-label='Legal'
          className='text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs'
        >
          {LEGAL_LINKS.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              viewTransition
              className={legalLinkClass}
              title={label}
            >
              {label}
            </Link>
          ))}
        </nav>

        <ul
          aria-label='Social links'
          className='flex items-center gap-1'
        >
          {SOCIAL_LINKS.map(({ label, url, Icon }) => (
            <li key={label}>
              <Button
                aria-label={label}
                title={label}
                asChild
                variant='ghost'
                size='icon'
                className='size-9 rounded-full'
              >
                <a
                  href={url}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  <Icon className='size-4' />
                </a>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
