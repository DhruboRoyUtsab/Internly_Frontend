export type WorkMode = 'ONSITE' | 'REMOTE' | 'HYBRID';
export type Visibility = 'STANDARD' | 'PREMIUM_EXCLUSIVE';
export type AccessTier = 'GUEST' | 'FREE' | 'PREMIUM' | 'STAFF';

export interface Access {
  tier: AccessTier;
  hasFullAccess: boolean;
  upgradeMessage: string | null;
}

interface PublicBase {
  id: string;
  title: string;
  companyName: string;
  location: string | null;
  workMode: WorkMode;
  duration: string | null;
  deadline: string;
  visibility: Visibility;
  isPremiumExclusive: boolean;
  createdAt: string;
}

/** What guests and free students get. */
export interface InternshipPreview extends PublicBase {
  isLocked: true;
  descriptionPreview: string;
}

/** What Premium students, recruiters and admins get. */
export interface InternshipFull extends PublicBase {
  isLocked: false;
  description: string;
  stipend: number | null;
  openings: number;
  skills: string | null;
  recruiter: { fullName: string | null; bio: string | null; imageUrl: string | null } | null;
}

export type PublicInternship = InternshipPreview | InternshipFull;
