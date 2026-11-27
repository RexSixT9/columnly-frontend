import { motion } from 'motion/react';
import { useNavigate } from 'react-router';

import { cn } from '@/lib/utils';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';

import type { Variants } from 'motion/react';
import type { FormEvent } from 'react';

const HERO = {
  headline: 'Discover, Share, and Connect on Columnly',
  text: 'Join a vibrant community of writers and readers. Explore insightful articles, share your thoughts, and connect with like-minded individuals.',
  cta: 'Get Started',
} as const;

const containerVariants: Variants = {
  to: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const childrenVariants: Variants = {
  from: { opacity: 0, y: 8 },
  to: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: 'easeOut',
    },
  },
};

export const Hero = ({
  className,
  ...props
}: React.ComponentProps<'section'>) => {
  const navigate = useNavigate();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') ?? '').trim();
    const searchParams = new URLSearchParams();

    if (email) searchParams.set('email', email);

    navigate({
      pathname: '/signup',
      search: searchParams.toString(),
    });
  };

  return (
    <section
      className={cn('section py-8 sm:py-10 md:py-16 lg:py-24', className)}
      {...props}
    >
      <motion.div
        className='container'
        initial='from'
        whileInView='to'
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <motion.h1
          className='text-3xl font-semibold text-center text-balance md:text-4xl'
          variants={childrenVariants}
        >
          {HERO.headline}
        </motion.h1>
        <motion.p
          className='text-center text-balance text-muted-foreground mt-4 mb-8 md:mt-6 md:text-xl'
          variants={childrenVariants}
        >
          {HERO.text}
        </motion.p>
        <motion.form
          className='mx-auto w-full max-w-md'
          variants={childrenVariants}
          onSubmit={handleSubmit}
        >
          <FieldGroup className='flex-col gap-3 sm:flex-row sm:items-center'>
            <Field className='flex-1 gap-0'>
              <FieldLabel
                htmlFor='hero-email'
                className='sr-only'
              >
                Email address
              </FieldLabel>
              <Input
                id='hero-email'
                type='email'
                name='email'
                autoComplete='email'
                placeholder='Enter your email'
                required
                className='w-full'
              />
            </Field>
            <Button
              type='submit'
              className='shrink-0'
            >
              {HERO.cta}
            </Button>
          </FieldGroup>
        </motion.form>
      </motion.div>
    </section>
  );
};
