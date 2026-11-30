import { Link } from 'react-router';
import { useEffect, useRef, useState } from 'react';

import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { MenuIcon, XIcon } from 'lucide-react';
import Logo from './layouts/Logo';
import { NavBar } from './layouts/NavBar';
import { useUser } from '@/hooks/useUser';
import { ThemeToggle } from './ThemeToggle';
import UserMenu from './UserMenu';

export const Header = ({
  className,
  ...props
}: React.ComponentProps<'header'>) => {
  const user = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Link clicks close the menu via the click handler on the panel below;
  // Escape closes it from anywhere.

  useEffect(() => {
    if (!isMenuOpen) return;

    const toggleButton = toggleRef.current;
    const backgroundRegions = Array.from(
      document.querySelectorAll<HTMLElement>('main, footer'),
    );
    backgroundRegions.forEach((region) => region.toggleAttribute('inert', true));

    menuRef.current
      ?.querySelector<HTMLElement>('a[href], button:not([disabled])')
      ?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      backgroundRegions.forEach((region) => region.removeAttribute('inert'));
      toggleButton?.focus();
    };
  }, [isMenuOpen]);

  return (
    <header
      {...props}
      className={cn(
        'border-b fixed top-0 left-0 w-full h-16 grid items-center bg-background z-40 ',
        className,
      )}
    >
      <div className='container py-3 flex items-center gap-4'>
        <Logo />

        <div
          id='mobile-navigation'
          ref={menuRef}
          onClick={() => setIsMenuOpen(false)}
          className={cn(
            'grow max-md:absolute max-md:top-16 max-md:left-0 max-md:max-h-[calc(100dvh-4rem)] max-md:w-full max-md:overflow-y-auto max-md:[scrollbar-gutter:stable] max-md:overscroll-contain max-md:border-b max-md:bg-background md:flex md:items-center md:justify-between',
            !isMenuOpen && 'max-md:hidden',
          )}
        >
          <NavBar className='max-md:p-3 md:ms-4' />

          {!user && (
            <>
              <Separator className='md:hidden' />
              <div className='flex flex-col-reverse gap-y-3 gap-x-2 md:flex-row md:items-center max-md:p-3'>
                <Button
                  variant='outline'
                  asChild
                >
                  <Link
                    to='/login'
                    viewTransition
                  >
                    Login
                  </Link>
                </Button>
                <Button
                  variant='default'
                  asChild
                >
                  <Link
                    to='/signup'
                    viewTransition
                  >
                    Get Started
                  </Link>
                </Button>
              </div>
            </>
          )}
        </div>
        <div className='flex items-center gap-1 ms-auto'>
          <ThemeToggle />
          <Button
            ref={toggleRef}
            variant='ghost'
            size='icon'
            className='ml-auto md:hidden'
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls='mobile-navigation'
          >
            {isMenuOpen ? <XIcon /> : <MenuIcon />}
          </Button>
          <UserMenu />
        </div>
      </div>
    </header>
  );
};
