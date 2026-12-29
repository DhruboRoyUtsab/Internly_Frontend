export type ApplicationStatus = 'APPLIED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'OFFERED' | 'REJECTED';

export type WorkMode = 'ONSITE' | 'REMOTE' | 'HYBRID';

/** The parts of an internship that every student may see. */
export interface InternshipSummary {
  id: string;
  title: string;
  companyName: string;
  location: string | null;
  workMode: WorkMode;
  duration: string | null;
  deadline: string;
}

/** `internship` in `GET /public/internships/:id`. `isLocked` is false for Premium students. */
export type PublicInternship = InternshipSummary & {
  isPremiumExclusive: boolean;
  isLocked: boolean;
};

export interface Application {
  id: string;
  internshipId: string;
  coverLetterText: string;
  status: ApplicationStatus;
  appliedAt: string;
  resumeFile: { id: string; fileName: string; mimeType: string; size: number } | null;
  /** Null once the internship was deleted. */
  internship: InternshipSummary | null;
}

/** `GET /applications/:id/history`, oldest first. */
export interface StatusChange {
  id: string;
  toStatus: ApplicationStatus;
  note: string | null;
  createdAt: string;
}
