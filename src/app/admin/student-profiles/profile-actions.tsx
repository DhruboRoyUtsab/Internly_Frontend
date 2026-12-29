'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { Button } from '@/components/ui/button';
import { Badge, Detail, chipStyles } from '@/components/ui/display';
import { Modal } from '@/components/ui/modal';
import { Person } from '@/components/ui/person';
import { ErrorState, Skeleton } from '@/components/ui/states';
import { useApi } from '@/hooks/use-api';
import { ApiError } from '@/lib/api/envelope';
import { cn } from '@/lib/cn';
import { hasDetails, verificationBadges, webUrl } from '@/lib/student/profile';
import type { ProfileWithUser, Verification } from '@/lib/student/types';
import { splitTags } from '@/lib/tags';

export function ProfileActions({
  profile,
  card = false,
}: {
  profile: ProfileWithUser;
  card?: boolean;
}) {
  const [open, setOpen] = useState<'view' | 'delete'>();
  const close = () => setOpen(undefined);
  const name = profile.user?.fullName ?? 'Hidden account';

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        variant="secondary"
        size="m"
        className={cn(card && 'flex-1')}
        onClick={() => setOpen('view')}
      >
        View
        <span className="sr-only">{name}</span>
      </Button>
      <Button
        variant="secondary"
        size="icon"
        aria-label={`Delete the profile of ${name}`}
        className="text-danger"
        onClick={() => setOpen('delete')}
      >
        <Trash2 aria-hidden />
      </Button>

      {open === 'view' && <ProfileDrawer listed={profile} name={name} onClose={close} />}
      {open === 'delete' && (
        <DeleteDialog
          noun="profile"
          id={profile.id}
          resource="/student-profile"
          onClose={close}
          person={
            <Person
              name={name}
              email={profile.user?.email}
              size="m"
              end={<Badge>{hasDetails(profile) ? 'Filled in' : 'No details'}</Badge>}
            />
          }
          hide={{
            title: 'Hide profile',
            text: 'Removed from every list but kept in the database. Only a developer can bring it back.',
            notice: {
              title: 'Profile hidden',
              text: `The profile of ${name} was hidden. The account still exists.`,
            },
          }}
          erase={{
            text: 'The profile is erased. The user account stays. This cannot be undone.',
            notice: {
              title: 'Profile deleted',
              text: `The profile of ${name} was erased. The account still exists.`,
            },
          }}
        />
      )}
    </div>
  );
}

function ProfileDrawer({
  listed,
  name,
  onClose,
}: {
  listed: ProfileWithUser;
  name: string;
  onClose: () => void;
}) {
  const profile = useApi<ProfileWithUser>(`/student-profile/${listed.id}`);
  const verification = useApi<Verification>(`/student-verification/user/${listed.userId}`);
  // 404 means no request yet. After any other error the badge is left out.
  const none = verification.error instanceof ApiError && verification.error.status === 404;
  const status = verification.data?.status ?? (none ? 'NONE' : undefined);

  return (
    <Modal
      open
      variant="drawer"
      onClose={onClose}
      title="Student profile"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-6">
        <Person
          name={name}
          email={listed.user?.email}
          size="m"
          end={
            status && (
              <Badge tone={verificationBadges[status].tone} dot>
                {verificationBadges[status].label}
              </Badge>
            )
          }
        />
        <hr className="border-line" />
        {profile.data ? (
          <ProfileDetails profile={profile.data} />
        ) : profile.loading ? (
          <div role="status" className="flex flex-col gap-5">
            <span className="sr-only">Loading</span>
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12 w-2/3" />
          </div>
        ) : (
          <ErrorState
            title="Could not load this profile"
            action={
              <Button variant="secondary" size="m" onClick={profile.retry}>
                Try again
              </Button>
            }
          >
            It may have been deleted, or the connection failed.
          </ErrorState>
        )}
      </div>
    </Modal>
  );
}

function ProfileDetails({ profile }: { profile: ProfileWithUser }) {
  const portfolio = webUrl(profile.portfolioUrl);
  return (
    <>
      <dl className="grid gap-5 sm:grid-cols-2">
        <Detail label="Institution">{profile.institution}</Detail>
        <Detail label="Degree program">{profile.degreeProgram}</Detail>
        <Detail label="Department">{profile.department}</Detail>
        <Detail label="Study year">{profile.studyYear && `Year ${profile.studyYear}`}</Detail>
        <Detail label="Graduation year">{profile.graduationYear}</Detail>
        <Detail label="Portfolio">
          {portfolio ? (
            <a
              href={portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              {portfolio.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            profile.portfolioUrl
          )}
        </Detail>
      </dl>
      <Tags title="Skills" text={profile.skills} />
      <Tags title="Interests" text={profile.interests} />
    </>
  );
}

function Tags({ title, text }: { title: string; text: string | null }) {
  const tags = splitTags(text);
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-sans text-body-s font-semibold">{title}</h3>
      {tags.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className={chipStyles}>
              <span className="min-w-0 wrap-anywhere">{tag}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-body-s text-caption">Not added</p>
      )}
    </div>
  );
}
