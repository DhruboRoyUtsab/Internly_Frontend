import type { Metadata } from 'next';
import { RegisterView } from './register-view';

export const metadata: Metadata = {
  title: 'Create a student account',
  description: 'Join Internly for free, prove you are a student and apply for internships.',
};

export default function RegisterStudentPage() {
  return <RegisterView role="student" />;
}
