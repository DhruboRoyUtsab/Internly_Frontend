'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Detail } from '@/components/ui/display';
import { Modal } from '@/components/ui/modal';
import { actionName, actorName, auditValue } from '@/lib/billing/billing';
import type { AuditLog } from '@/lib/billing/types';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';

export function AuditDetails({ log, card = false }: { log: AuditLog; card?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="secondary"
        size="m"
        className={cn(card && 'w-full')}
        onClick={() => setOpen(true)}
      >
        View
        <span className="sr-only">{actionName(log.action)}</span>
      </Button>
      <Modal
        open={open}
        variant="drawer"
        onClose={() => setOpen(false)}
        title={actionName(log.action)}
      >
        <div className="flex flex-col gap-6 text-left text-body whitespace-normal">
          <dl className="flex flex-col gap-5">
            <Detail label="By">{actorName(log)}</Detail>
            <Detail label="Time">{formatDateTime(log.createdAt)}</Detail>
            {log.entityId && <Detail label={`${log.entityName} ID`}>{log.entityId}</Detail>}
          </dl>
          <Values title="Before" values={log.oldValues} />
          <Values title="After" values={log.newValues} />
        </div>
      </Modal>
    </>
  );
}

function Values({ title, values }: { title: string; values: AuditLog['oldValues'] }) {
  const entries = Object.entries(values ?? {});
  if (entries.length === 0) return null;
  return (
    <section className="flex flex-col gap-4 border-t border-line pt-5">
      <h3 className="text-h3">{title}</h3>
      <dl className="flex flex-col gap-4">
        {entries.map(([key, value]) => (
          <Detail key={key} label={key}>
            {auditValue(value)}
          </Detail>
        ))}
      </dl>
    </section>
  );
}
