import {
  Banknote,
  Bell,
  Briefcase,
  ChartColumn,
  CircleCheck,
  CreditCard,
  FileText,
  GraduationCap,
  RefreshCw,
  Settings2,
  Sparkles,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon?: LucideIcon;
}

// The agreed URL of every main page. Change a URL here and in its folder together.

export const guestNav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Internships', href: '/internships' },
  { label: 'Premium', href: '/pricing' },
];

export const studentNav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Internships', href: '/internships' },
  { label: 'For you', href: '/student/recommendations' },
  { label: 'Applications', href: '/student/applications' },
  { label: 'Saved', href: '/student/saved' },
];

export const studentMenu: NavItem[] = [
  { label: 'Dashboard', href: '/student', icon: ChartColumn },
  { label: 'My profile', href: '/student/profile', icon: User },
  { label: 'Verification', href: '/student/verification', icon: CircleCheck },
  { label: 'Alert preferences', href: '/student/alerts', icon: Bell },
  { label: 'Subscription', href: '/student/subscription', icon: Sparkles },
  { label: 'Account settings', href: '/account', icon: Settings2 },
];

export const recruiterNav: NavItem[] = [
  { label: 'Overview', href: '/recruiter/dashboard' },
  { label: 'My internships', href: '/recruiter/internships' },
  { label: 'My profile', href: '/recruiter/profile' },
];

export const recruiterMenu: NavItem[] = [
  { label: 'My profile', href: '/recruiter/profile', icon: User },
  { label: 'Account settings', href: '/account', icon: Settings2 },
];

export const adminNav: NavItem[] = [
  { label: 'Overview', href: '/admin', icon: ChartColumn },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Student profiles', href: '/admin/student-profiles', icon: GraduationCap },
  { label: 'Verifications', href: '/admin/verifications', icon: CircleCheck },
  { label: 'Internships', href: '/admin/internships', icon: Briefcase },
  { label: 'Premium plans', href: '/admin/plans', icon: CreditCard },
  { label: 'Subscriptions', href: '/admin/subscriptions', icon: RefreshCw },
  { label: 'Payments', href: '/admin/payments', icon: Banknote },
  { label: 'Audit log', href: '/admin/audit-logs', icon: FileText },
];
