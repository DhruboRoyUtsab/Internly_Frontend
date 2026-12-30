import { describe, expect, it } from 'vitest';
import { photoSchema, recruiterSchema } from '@/lib/validation/recruiter';
import { photoSrc } from './photo';

describe('recruiterSchema', () => {
  it('clears emptied fields', () => {
    expect(recruiterSchema.parse({ fullname: ' Rita ', phone: '', ImageUrl: '', bio: '' })).toEqual(
      { fullname: 'Rita', phone: null, ImageUrl: null, bio: null },
    );
  });

  it('refuses what the API would refuse', () => {
    const result = recruiterSchema.safeParse({
      fullname: 'R',
      phone: 'call me',
      ImageUrl: 'example.com/me.jpg',
      bio: 'x'.repeat(1001),
    });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([
      'fullname',
      'phone',
      'ImageUrl',
      'bio',
    ]);
  });
});

describe('photos', () => {
  it('reads the real type of a file', async () => {
    const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], 'a');
    expect((await photoSchema.safeParseAsync(png)).success).toBe(true);
    expect((await photoSchema.safeParseAsync(new File(['hello'], 'a.png'))).success).toBe(false);
  });

  it('sends uploaded photos through the proxy and leaves links alone', () => {
    expect(photoSrc('/public/recruiter-images/1')).toBe('/api/backend/public/recruiter-images/1');
    expect(photoSrc('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
  });
});
