import type { Metadata } from 'next';
import { RegisterView } from '../register-view';

export const metadata: Metadata = {
  title: 'Create a recruiter account',
  description: 'Post internships on Internly and review verified student applicants.',
};

export default function RegisterRecruiterPage() {
  return <RegisterView role="recruiter" />;
}
