import { SignupForm } from '@/components/SignupForm';

export const Signup = () => {
  return (
    <div className='flex min-h-dvh items-center justify-center p-4 sm:p-6'>
      <div className='w-full max-w-sm md:max-w-3xl'>
        <SignupForm />
      </div>
    </div>
  );
};
