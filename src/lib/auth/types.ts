export type Role = 'STUDENT' | 'RECRUITER' | 'ADMIN';

export const roleNames = { STUDENT: 'Student', RECRUITER: 'Recruiter', ADMIN: 'Admin' };

/** `GET /users/me` */
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  status: 'ACTIVE' | 'SUSPENDED';
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}
