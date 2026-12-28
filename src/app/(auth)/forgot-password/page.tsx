import type { Metadata } from 'next';
import { Lock } from 'lucide-react';
import { AuthHeading, AuthShell } from '@/components/auth/auth-shell';
import { ForgotPasswordForm } from './forgot-password-form';

export const metadata: Metadata = {
  title: 'Forgot password',
  description: 'Get a token by email to reset your Internly password.',
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell panel="security" top={{ text: 'Remembered it?', label: 'Sign in', href: '/login' }}>
      <AuthHeading icon={Lock} title="Forgot your password?">
        Enter your account email and we will send a reset token.
      </AuthHeading>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
