import {
  Bell,
  Briefcase,
  Clock,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

interface PanelContent {
  heading: string;
  features: { icon: LucideIcon; title: string; text: string }[];
  footnote: string;
}

const panels = {
  student: {
    heading: 'Real students, real internships.',
    features: [
      {
        icon: GraduationCap,
        title: 'Verified students only',
        text: 'An admin checks every student document.',
      },
      {
        icon: Clock,
        title: 'See every status change',
        text: 'From applied to offered, with dates.',
      },
      { icon: Bell, title: 'Get notified', text: 'Updates by email and in the app.' },
    ],
    footnote: 'Free for students. Accounts are verified before anyone can apply.',
  },
  recruiter: {
    heading: 'Hire interns who are really students.',
    features: [
      {
        icon: Briefcase,
        title: 'Post in minutes',
        text: 'Set the work mode, stipend, openings and deadline.',
      },
      {
        icon: ShieldCheck,
        title: 'Verified applicants',
        text: 'Only approved students can apply to you.',
      },
      {
        icon: Clock,
        title: 'One clear pipeline',
        text: 'Review, shortlist, then offer or reject.',
      },
    ],
    footnote: 'Your recruiter profile is created with your account.',
  },
  security: {
    heading: 'Your account, kept safe.',
    features: [
      {
        icon: Mail,
        title: 'Sent to your inbox only',
        text: 'Each token works once and then expires.',
      },
      {
        icon: Lock,
        title: 'Passwords stay private',
        text: 'We store a hash, never the password itself.',
      },
      {
        icon: ShieldCheck,
        title: 'You stay in control',
        text: 'Change your password any time in settings.',
      },
    ],
    footnote: 'Internly will never ask for your password by email.',
  },
} satisfies Record<string, PanelContent>;

export type PanelName = keyof typeof panels;

/** Right half of the card on the auth screens. Desktop only. */
export function AuthPanel({ name }: { name: PanelName }) {
  const { heading, features, footnote } = panels[name];
  return (
    <aside className="hidden w-[400px] shrink-0 flex-col justify-center gap-8 bg-primary-tint p-10 lg:flex">
      <p className="text-h2">{heading}</p>
      <ul className="flex flex-col gap-6">
        {features.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-accent">
              <Icon aria-hidden className="size-5" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="font-semibold">{title}</span>
              <span className="text-body-s text-caption">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="border-t border-line-strong pt-6 text-body-s text-caption">{footnote}</p>
    </aside>
  );
}
