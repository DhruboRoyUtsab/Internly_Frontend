/** `GET /student-profile/me`. Every detail is empty until the student fills it in. */
export interface StudentProfile {
  id: string;
  userId: string;
  institution: string | null;
  degreeProgram: string | null;
  department: string | null;
  studyYear: number | null;
  graduationYear: number | null;
  /** "Java, SQL"; read it with splitTags(). */
  skills: string | null;
  interests: string | null;
  portfolioUrl: string | null;
}

/** `GET /student-verification/me` */
export interface Verification {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
  /** Null only for requests from before file upload, which have `documentUrl`. */
  document: { fileName: string; mimeType: string; size: number; uploadedAt: string } | null;
  documentUrl: string | null;
}
