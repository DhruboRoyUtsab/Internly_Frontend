import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthHeading, AuthShell, LinkRow, textLink } from '@/components/auth/auth-shell';
import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your Internly student, recruiter or admin account.',
};

export default function LoginPage() {
  return (
    <AuthShell
      panel="student"
      top={{ text: 'New to Internly?', label: 'Create account', href: '/register' }}
    >
      <AuthHeading title="Welcome back">
        Sign in to your student, recruiter or admin account.
      </AuthHeading>
      <LoginForm />
      <LinkRow text="New here?">
        <Link href="/register" className={textLink}>
          Create a free account
        </Link>
      </LinkRow>
    </AuthShell>
  );
}
