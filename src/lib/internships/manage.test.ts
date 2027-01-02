import { describe, expect, it } from 'vitest';
import { internshipSchema } from '@/lib/validation/internship';
import { toDateField, toDeadline } from './dates';
import { manageFilters, manageQuery } from './manage';

const form = {
  title: 'Backend Intern',
  companyName: 'Novatech Ltd',
  description: 'Build and maintain NestJS services.',
  workMode: 'HYBRID',
  location: '',
  duration: '3 months',
  stipend: '15000',
  openings: '2',
  skills: ['Node.js', 'SQL'],
  visibility: 'STANDARD',
  deadline: '2027-01-20',
  status: 'ACTIVE',
};

describe('internshipSchema', () => {
  it('turns the form into what the API takes', () => {
    expect(internshipSchema.parse(form)).toMatchObject({
      location: null,
      stipend: 15000,
      openings: 2,
      skills: 'Node.js, SQL',
    });
  });

  it('refuses what the API would refuse', () => {
    const result = internshipSchema.safeParse({
      ...form,
      title: 'Dev',
      openings: '0',
      deadline: '2027-02-31',
    });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([
      'title',
      'openings',
      'deadline',
    ]);
  });
});

describe('deadlines', () => {
  it('keeps the chosen day in Bangladesh', () => {
    expect(toDateField(toDeadline('2027-01-20'))).toBe('2027-01-20');
  });
});

describe('manage filters', () => {
  it('drops unusable values and renames q for the API', () => {
    const filters = manageFilters.parse({ q: ' dev ', workMode: 'MOON', page: '-2' });
    expect(manageQuery(filters)).toBe('search=dev&page=1&limit=10');
  });
});
