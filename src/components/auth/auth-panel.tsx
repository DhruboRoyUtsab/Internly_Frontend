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
import { Avatar, Badge } from '@/components/ui/display';
import { cn } from '@/lib/cn';

interface PanelContent {
  heading: string;
  /** Shows the sample application card. */
  preview: boolean;
  features: { icon: LucideIcon; title: string; text: string }[];
  footnote: string;
}

const panels = {
  student: {
    heading: 'Real students, real internships.',
    preview: true,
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
    preview: true,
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
    preview: false,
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

const steps = [
  { label: 'Applied', done: true },
  { label: 'Under review', done: true },
  { label: 'Shortlisted', done: true, current: true },
  { label: 'Offered', done: false },
];

function ApplicationPreview() {
  return (
    <div aria-hidden className="flex flex-col gap-5 rounded-lg bg-surface p-5 shadow-overlay">
      <div className="flex items-center gap-3">
        <Avatar name="Bishal Paul" size="m" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">Bishal Paul</p>
          <p className="truncate text-body-s text-caption">Backend Developer Intern</p>
        </div>
        <Badge tone="success" dot>
          Verified student
        </Badge>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {steps.map(({ label, done, current }) => (
          <div key={label} className="flex flex-col gap-2">
            <span className={cn('h-1 rounded-full', done ? 'bg-primary' : 'bg-line')} />
            <span
              className={cn('text-note-s font-semibold', current ? 'text-ink' : 'text-caption')}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Dark half of the auth screens. Desktop only. */
export function AuthPanel({ name }: { name: PanelName }) {
  const { heading, preview, features, footnote } = panels[name];
  return (
    <aside className="sticky top-0 hidden h-dvh w-[46%] shrink-0 items-center justify-center overflow-hidden bg-primary-dark px-10 text-surface lg:flex">
      <span
        aria-hidden
        className="absolute top-[69%] -left-[120px] size-[400px] rounded-full bg-accent opacity-20 blur-[70px]"
      />
      <span
        aria-hidden
        className="absolute -top-[120px] -right-[158px] size-[420px] rounded-full bg-primary opacity-50 blur-[70px]"
      />
      <div className="relative flex w-full max-w-[456px] flex-col gap-10">
        {preview && <ApplicationPreview />}
        <p className="font-heading text-h1">{heading}</p>
        <ul className="flex flex-col gap-6">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-4">
              <span className="grid size-[46px] shrink-0 place-items-center rounded-md bg-on-dark-tile text-accent">
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-semibold">{title}</span>
                <span className="text-body-s opacity-78">{text}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-6">
          <hr className="border-on-dark-line" />
          <p className="text-body-s opacity-78">{footnote}</p>
        </div>
      </div>
    </aside>
  );
}
