import { z } from 'zod';

// Same limits as the back end's recruiter.profile.dto.ts and profile-image.ts.
// An emptied field is sent as null, which clears it.

export const PHOTO_ACCEPT = 'image/jpeg,image/png,.jpg,.jpeg,.png';
export const PHOTO_RULES = 'JPG or PNG, up to 2 MB';
const MAX_BYTES = 2 * 1024 * 1024;

const SIGNATURES = [
  [0xff, 0xd8, 0xff], // JPG
  [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], // PNG
];

/** Reads the first bytes, because a renamed file keeps its real content. Use `safeParseAsync`. */
async function isImage(file: File): Promise<boolean> {
  const start = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  return SIGNATURES.some((signature) => signature.every((byte, index) => start[index] === byte));
}

export const photoSchema = z
  .file()
  .min(1, { error: 'This file is empty.', abort: true })
  .max(MAX_BYTES, { error: 'This photo is larger than 2 MB.', abort: true })
  .refine(isImage, 'This is not a JPG or PNG image.');

const isWebAddress = (value: string) => {
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.');
  } catch {
    return false;
  }
};

export const recruiterSchema = z.object({
  fullname: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(100, 'Use 100 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => !value || /^(?=(?:\D*\d){7})\+?[0-9\s\-()]{7,20}$/.test(value),
      'Enter a phone number, like +880 1700 000000.',
    )
    .transform((value) => value || null),
  ImageUrl: z
    .string()
    .trim()
    .max(255, 'Use 255 characters or fewer.')
    .refine((value) => !value || isWebAddress(value), 'Start the link with https:// or http://.')
    .transform((value) => value || null),
  bio: z
    .string()
    .trim()
    .max(1000, 'Use 1000 characters or fewer.')
    .transform((value) => value || null),
});

export type RecruiterInput = z.input<typeof recruiterSchema>;
export type RecruiterValues = z.output<typeof recruiterSchema>;
