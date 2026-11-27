import { LoginForm } from '@/components/LoginForm';

export const Login = () => {
  return (
    <div className='flex min-h-dvh items-center justify-center p-4 sm:p-6'>
      <div className='w-full max-w-sm md:max-w-3xl'>
        <LoginForm />
      </div>
    </div>
  );
};
