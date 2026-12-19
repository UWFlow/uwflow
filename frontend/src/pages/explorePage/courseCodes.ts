import { CourseSearchFragment } from 'generated/graphql';

import { splitCourseCode } from 'utils/Misc';

// Hasura sends a Postgres text[] as a `{a,b}` string or as an array.
const parseCodes = (codes: unknown): string[] => {
  if (Array.isArray(codes)) return codes;
  if (typeof codes === 'string') {
    return codes.replace(/[{}"]/g, '').split(',').filter(Boolean);
  }
  return [];
};

export const getCourseCodes = ({ code, aliases }: CourseSearchFragment) => [
  code ?? '',
  ...parseCodes(aliases),
];

export const getSubject = (code: string) => splitCourseCode(code)[0];
