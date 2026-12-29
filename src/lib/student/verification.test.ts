import { describe, expect, it } from 'vitest';
import { formatBytes, formatDateTime, formatMonth } from '@/lib/format';
import { documentSchema } from '@/lib/validation/document';
import type { Verification } from './types';
import { documentLink, requestSteps, submittedAt } from './verification';

const MB = 1024 * 1024;
const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPG = [0xff, 0xd8, 0xff];

const file = (bytes: number[], size = 100, name = 'id.pdf') => {
  const data = new Uint8Array(size);
  data.set(bytes);
  return new File([data], name);
};
const errorOf = async (value: unknown) =>
  (await documentSchema.safeParseAsync(value)).error?.issues.map((issue) => issue.message);

describe('documentSchema', () => {
  it.each([
    ['PDF', PDF],
    ['PNG', PNG],
    ['JPG', JPG],
  ])('accepts a %s of up to 5 MB, whatever its name', async (_type, bytes) => {
    expect(await errorOf(file(bytes, 5 * MB, 'scan'))).toBeUndefined();
  });

  it('gives one clear reason for each refusal', async () => {
    expect(await errorOf(null)).toEqual(['Choose your student document.']);
    expect(await errorOf(new File([], 'id.pdf'))).toEqual(['This file is empty.']);
    expect(await errorOf(file(PDF, 5 * MB + 1))).toEqual(['This file is larger than 5 MB.']);
    expect(await errorOf(new File(['<html>'], 'id.pdf', { type: 'application/pdf' }))).toEqual([
      'This is not a PDF, JPG or PNG file.',
    ]);
  });
});

const request: Verification = {
  id: 'v1',
  userId: 'u1',
  status: 'PENDING',
  adminNote: null,
  createdAt: '2026-11-20T04:15:00Z',
  reviewedAt: null,
  document: {
    fileName: 'student-id.pdf',
    mimeType: 'application/pdf',
    size: 1,
    uploadedAt: '2026-11-20T04:15:00Z',
  },
  documentUrl: null,
};
const reviewedAt = '2026-11-21T03:40:00Z';

describe('requestSteps', () => {
  const summary = (values: Partial<Verification>) =>
    requestSteps({ ...request, ...values }).map((step) => [step.state, step.title, step.text]);

  it('shows a request waiting for review', () => {
    expect(summary({})).toEqual([
      ['done', 'Document submitted', '20 Nov 2026, 10:15 AM'],
      ['current', 'Admin review', 'An admin is checking your details.'],
      ['upcoming', 'Decision', 'You will see the result here.'],
    ]);
  });

  it('shows the decision', () => {
    expect(summary({ status: 'APPROVED', reviewedAt, adminNote: 'Looks valid' }).slice(1)).toEqual([
      ['done', 'Admin review', '21 Nov 2026, 9:40 AM'],
      ['done', 'Approved', 'Note from admin: Looks valid'],
    ]);
    expect(summary({ status: 'REJECTED', reviewedAt }).slice(1)).toEqual([
      ['rejected', 'Not approved', '21 Nov 2026, 9:40 AM'],
    ]);
  });
});

describe('document', () => {
  it('uses the time of the newest upload', () => {
    const document = { ...request.document!, uploadedAt: '2026-11-25T00:00:00Z' };
    expect(submittedAt({ ...request, document })).toBe('2026-11-25T00:00:00Z');
    expect(submittedAt({ ...request, document: null })).toBe(request.createdAt);
  });

  it('opens uploads through our server and only safe old links', () => {
    expect(documentLink(request)).toEqual({
      name: 'student-id.pdf',
      href: '/api/backend/student-verification/v1/document',
    });
    const old = { ...request, document: null };
    expect(documentLink({ ...old, documentUrl: 'https://drive.test/a' }).href).toBe(
      'https://drive.test/a',
    );
    expect(documentLink({ ...old, documentUrl: 'javascript:alert(1)' }).href).toBeNull();
  });
});

it('formats sizes and times', () => {
  expect([0, 900, 340 * 1024, MB - 1, 1.2 * MB].map(formatBytes)).toEqual([
    '0 bytes',
    '900 bytes',
    '340 KB',
    '1.0 MB',
    '1.2 MB',
  ]);
  expect(formatDateTime('2026-11-20T18:05:00Z')).toBe('21 Nov 2026, 12:05 AM');
  expect(formatMonth('2026-01')).toEqual({ label: 'Jan', name: 'January 2026' });
});
