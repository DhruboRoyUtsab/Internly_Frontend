'use client';

import type { ReactNode } from 'react';
import { Alert } from './display';

/** The action that caused the alert is often further down, so bring the alert into view. */
const reveal = (node: HTMLElement | null) => node?.scrollIntoView({ block: 'center' });

/** Result of an action, shown at the top of the page. */
export function SuccessAlert({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div ref={reveal}>
      <Alert tone="success" title={title}>
        {children}
      </Alert>
    </div>
  );
}
