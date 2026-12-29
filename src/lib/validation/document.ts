import { z } from 'zod';

// Same rules as the back end's src/student-verification/document-file.ts.

export const DOCUMENT_ACCEPT = 'application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png';
export const DOCUMENT_RULES = 'PDF, JPG or PNG, up to 5 MB';
const MAX_BYTES = 5 * 1024 * 1024;

const SIGNATURES = [
  [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  [0xff, 0xd8, 0xff], // JPG
  [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], // PNG
];

/** Reads the first bytes, because a renamed file keeps its real content. Use `safeParseAsync`. */
async function isAllowedType(file: File): Promise<boolean> {
  const start = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  return SIGNATURES.some((signature) => signature.every((byte, index) => start[index] === byte));
}

export const documentSchema = z
  .file('Choose your student document.')
  .min(1, { error: 'This file is empty.', abort: true })
  .max(MAX_BYTES, { error: 'This file is larger than 5 MB.', abort: true })
  .refine(isAllowedType, 'This is not a PDF, JPG or PNG file.');
