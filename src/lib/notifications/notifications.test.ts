import { describe, expect, it } from 'vitest';
import { notificationFilters, notificationHref, notificationText } from './notifications';

describe('notifications', () => {
  it('links to the page each one is about', () => {
    const href = (type: string, relatedEntityId: string | null = '1') =>
      notificationHref({ type, relatedEntityId });
    expect(href('APPLICATION_STATUS_UPDATED')).toBe('/student/applications/1');
    expect(href('APPLICATION_RECEIVED')).toBe('/recruiter/applicants/1');
    expect(href('INTERNSHIP_MATCH')).toBe('/internships/1');
    expect(href('INTERNSHIP_REMOVED')).toBe('/student/applications/1');
    expect(href('VERIFICATION_APPROVED')).toBe('/student/verification');
    expect(href('VERIFICATION_REJECTED')).toBe('/student/verification');
    expect(href('INTERNSHIP_MATCH', null)).toBeNull();
    expect(href('toString')).toBeNull();
  });

  it('writes the status in words', () => {
    expect(notificationText('Your application for "A" at B is now UNDER_REVIEW.')).toBe(
      'Your application for "A" at B is now Under review.',
    );
    expect(notificationText('The office is now OPEN.')).toBe('The office is now OPEN.');
  });

  it('reads filters from the URL', () => {
    expect(notificationFilters.parse({ show: 'unread', page: '3' })).toEqual({
      show: 'unread',
      page: 3,
    });
    expect(notificationFilters.parse({ show: 'x' })).toEqual({ show: '', page: 1 });
  });
});
