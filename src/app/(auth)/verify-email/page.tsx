import type { Metadata } from 'next';
import { VerifyEmailView } from './verify-email-view';

export const metadata: Metadata = {
  title: 'Verify your email',
  description: 'Confirm your email address to finish creating your Internly account.',
};

export default function VerifyEmailPage() {
  return <VerifyEmailView />;
}
