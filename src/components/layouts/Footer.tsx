import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { IconBrandGithub, IconBrandInstagram } from '@tabler/icons-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Logo from './Logo';

const LEGAL_LINKS = [
  { label: 'Terms of Service', to: '/terms' },
  { label: 'Privacy Policy', to: '/privacy' },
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

export const Footer = ({
  className,
  ...props
}: ComponentProps<'footer'>) => {
  return (
    <footer
      className={cn('border-t border-border', className)}
      {...props}
    >
      <div className='container flex flex-wrap items-center justify-center gap-x-6 gap-y-4 py-6 sm:justify-between'>
        <div className='flex min-w-0 flex-col items-center gap-1 sm:items-start'>
          <Logo />
          <p className='text-xs text-muted-foreground text-balance'>
            © {new Date().getFullYear()} Columnly.
          </p>
        </div>

        <nav
          aria-label='Legal'
          className='text-muted-foreground flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs'
        >
          {LEGAL_LINKS.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              viewTransition
              className='underline-offset-4 transition-colors hover:text-foreground hover:underline'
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
                className='size-11 rounded-full sm:size-9'
              >
                <a
                  href={url}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  <Icon data-icon='inline-start' />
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
