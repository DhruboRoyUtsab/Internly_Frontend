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
  status: 'ACTIVE' | 'INACTIVE';
  visibility: 'STANDARD' | 'PREMIUM_EXCLUSIVE';
}

/** `internship` in `GET /public/internships/:id`. `isLocked` is false for Premium students. */
export type PublicInternship = InternshipSummary & {
  isPremiumExclusive: boolean;
  isLocked: boolean;
};

/** What a recruiter sees of the student. `user` is null once the account was hidden. */
export interface Applicant {
  id: string;
  institution: string | null;
  degreeProgram: string | null;
  department: string | null;
  studyYear: number | null;
  graduationYear: number | null;
  skills: string | null;
  portfolioUrl: string | null;
  user: { id: string; fullName: string; email: string } | null;
}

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

/** For the recruiter. `studentProfile` is null once the profile was deleted. */
export type ReceivedApplication = Omit<Application, 'internship'> & {
  studentProfile: Applicant | null;
};

/** `GET /applications/:id/history`, oldest first. */
export interface StatusChange {
  id: string;
  toStatus: ApplicationStatus;
  note: string | null;
  createdAt: string;
}
