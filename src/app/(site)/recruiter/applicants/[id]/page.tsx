import { notFound, redirect } from 'next/navigation';
import { getApplication } from '@/lib/applications/queries';

/** Notifications know the application but not its internship, so they link here. */
export default async function ApplicantLink({ params }: PageProps<'/recruiter/applicants/[id]'>) {
  const { id } = await params;
  const result = await getApplication(id);
  if (!result) notFound();
  redirect(`/recruiter/internships/${result.application.internshipId}/applicants/${id}`);
}
