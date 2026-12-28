import Link from 'next/link';
import { Briefcase, GraduationCap } from 'lucide-react';
import { AuthHeading, AuthShell } from '@/components/auth/auth-shell';
import { cn } from '@/lib/cn';
import { RegisterForm } from './register-form';

const roles = [
  { role: 'student', label: 'Student', href: '/register', icon: GraduationCap },
  { role: 'recruiter', label: 'Recruiter', href: '/register/recruiter', icon: Briefcase },
] as const;

/** Student and recruiter sign-up are the same screen with different words. */
export function RegisterView({ role }: { role: 'student' | 'recruiter' }) {
  const isStudent = role === 'student';
  return (
    <AuthShell
      panel={role}
      top={{ text: 'Already have an account?', label: 'Sign in', href: '/login' }}
    >
      <nav
        aria-label="Account type"
        className="flex gap-1 rounded-lg border border-line bg-page p-1 text-body-s font-semibold"
      >
        {roles.map(({ role: option, label, href, icon: Icon }) => {
          const selected = option === role;
          return (
            <Link
              key={option}
              href={href}
              replace
              scroll={false}
              aria-current={selected ? 'page' : undefined}
              className={cn(
                'flex h-11 flex-1 items-center justify-center gap-2 rounded-md border',
                selected
                  ? 'border-line bg-surface text-ink shadow-card'
                  : 'border-transparent text-caption hover:text-ink',
              )}
            >
              <Icon aria-hidden className={cn('size-[18px]', selected && 'text-primary')} />
              {label}
            </Link>
          );
        })}
      </nav>
      <AuthHeading title={`Create your ${role} account`}>
        {isStudent
          ? 'It is free. You add your university details next.'
          : 'Post internships and review verified students.'}
      </AuthHeading>
      <RegisterForm role={role} />
    </AuthShell>
  );
}
