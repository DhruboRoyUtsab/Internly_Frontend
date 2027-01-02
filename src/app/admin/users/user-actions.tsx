'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAdminAction } from '@/components/admin/admin-page';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/display';
import { Modal } from '@/components/ui/modal';
import { Person } from '@/components/ui/person';
import { RadioCards } from '@/components/ui/radio-cards';
import { api } from '@/lib/api/client';
import { roleNames, type Role, type User } from '@/lib/auth/types';
import { cn } from '@/lib/cn';

const patch = (path: `/${string}`, body?: object) => api(path, { method: 'PATCH', body });

export function UserActions({ user, card = false }: { user: User; card?: boolean }) {
  const [dialog, setDialog] = useState<'role' | 'suspend' | 'delete'>();
  const activate = useAdminAction();
  const close = () => setDialog(undefined);
  const wide = cn(card && 'flex-1');

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        variant={card ? 'secondary' : 'ghost'}
        size="m"
        className={wide}
        onClick={() => setDialog('role')}
      >
        Change role
      </Button>
      {user.status === 'ACTIVE' ? (
        <Button variant="secondary" size="m" className={wide} onClick={() => setDialog('suspend')}>
          Suspend
        </Button>
      ) : (
        <Button
          variant="secondary"
          size="m"
          className={wide}
          loading={activate.pending}
          onClick={() =>
            activate.run(() => patch(`/admin/users/${user.id}/activate`), {
              title: 'Account reactivated',
              text: `${user.fullName} can sign in again.`,
            })
          }
        >
          Activate
        </Button>
      )}
      <Button
        variant="secondary"
        size="icon"
        aria-label={`Delete ${user.fullName}`}
        className="text-danger"
        onClick={() => setDialog('delete')}
      >
        <Trash2 aria-hidden />
      </Button>

      {dialog === 'role' && <RoleDialog user={user} onClose={close} />}
      {dialog === 'suspend' && <SuspendDialog user={user} onClose={close} />}
      {dialog === 'delete' && (
        <DeleteDialog
          noun="user"
          id={user.id}
          resource="/users"
          onClose={close}
          person={
            <Person
              name={user.fullName}
              email={user.email}
              size="m"
              end={
                <Badge tone={user.status === 'ACTIVE' ? 'success' : 'danger'} dot>
                  {user.status === 'ACTIVE' ? 'Active' : 'Suspended'}
                </Badge>
              }
            />
          }
          hide={{
            title: 'Hide account',
            text: 'The user cannot sign in. A Premium subscription does not renew. Data stays in the database. Only a developer can bring it back.',
            notice: { title: 'User hidden', text: `${user.fullName} can no longer sign in.` },
          }}
          erase={{
            text: 'Erases the account with its profile, verification and payments, and ends a Premium subscription. This cannot be undone.',
            notice: { title: 'User deleted', text: `The account of ${user.fullName} was erased.` },
          }}
        />
      )}
    </div>
  );
}

const roleOptions: { value: Role; title: string; text: string }[] = [
  {
    value: 'STUDENT',
    title: 'Student',
    text: 'Can apply to internships after verification.',
  },
  {
    value: 'RECRUITER',
    title: 'Recruiter',
    text: 'Can post internships and review applicants. A recruiter profile is created if missing.',
  },
  {
    value: 'ADMIN',
    title: 'Admin',
    text: 'Full access to users, verifications and payments.',
  },
];

function RoleDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const [role, setRole] = useState(user.role);
  const { run, pending, error } = useAdminAction(onClose);

  const save = () => {
    const name = roleNames[role].toLowerCase();
    run(() => patch(`/admin/users/${user.id}/role`, { role }), {
      title: 'Role saved',
      text: `${user.fullName} is now ${role === 'ADMIN' ? 'an' : 'a'} ${name}.`,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Change role"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={save} loading={pending} disabled={role === user.role}>
            Save role
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Person
          name={user.fullName}
          email={user.email}
          size="m"
          end={<Badge>{roleNames[user.role]}</Badge>}
        />
        <RadioCards
          legend="New role"
          hideLegend
          options={roleOptions}
          value={role}
          onChange={setRole}
          disabled={pending}
        />
        {user.role === 'STUDENT' && role !== 'STUDENT' && (
          <p className="text-body-s text-ink-2">A Premium subscription does not renew any more.</p>
        )}
        {user.role === 'RECRUITER' && role !== 'RECRUITER' && (
          <p className="text-body-s text-ink-2">
            Students no longer see the internships of this recruiter.
          </p>
        )}
        <FormAlert message={error} />
      </div>
    </Modal>
  );
}

function SuspendDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const { run, pending, error } = useAdminAction(onClose);
  return (
    <Modal
      open
      onClose={onClose}
      title="Suspend this account?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={pending}
            onClick={() =>
              run(() => patch(`/admin/users/${user.id}/suspend`), {
                title: 'Account suspended',
                text: `${user.fullName} is signed out and cannot sign in.`,
              })
            }
          >
            Suspend account
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Person
          name={user.fullName}
          email={user.email}
          size="m"
          end={
            <Badge tone="success" dot>
              Active
            </Badge>
          }
        />
        <p className="wrap-break-word text-ink-2">
          {user.fullName} will be signed out right away and cannot sign in again until you
          reactivate the account. Profile and applications are kept. A Premium subscription does not
          renew any more.
        </p>
        <FormAlert message={error} />
      </div>
    </Modal>
  );
}
