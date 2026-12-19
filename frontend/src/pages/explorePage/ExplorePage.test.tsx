import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';

import theme from 'constants/GlobalTheme';

import ExplorePage from './ExplorePage';

jest.mock('@apollo/client', () => ({
  gql: (strings: TemplateStringsArray) => strings.join(''),
  useQuery: () => ({
    data: {
      course_search_index: [
        { code: 'che311', ratings: 5 },
        { code: 'chem310', ratings: 4 },
        { code: 'cs341', ratings: 3 },
        { code: 'cs135', ratings: 2 },
        { code: 'mse311', aliases: '{msci311}', ratings: 1 },
      ],
      prof_search_index: [],
    },
  }),
}));

it('combines exact subjects and aliases with levels and clears the filters', () => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.createElement('div');
  const root = createRoot(container);
  const codes = () =>
    Array.from(
      container.querySelectorAll('a[href^="/course/"]'),
      (link) => link.textContent,
    );
  const click = (label: string) => {
    const button = Array.from(container.querySelectorAll('button')).find(
      (el) => (el.getAttribute('aria-label') || el.textContent) === label,
    );
    if (!button) throw new Error(`Missing button: ${label}`);
    act(() => button.click());
  };

  try {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/explore?subjects=che,CS&exclude=0']}>
          <ThemeProvider theme={theme}>
            <ExplorePage />
          </ThemeProvider>
        </MemoryRouter>,
      );
    });
    expect(codes()).toEqual(['CHE 311', 'CS 341']);
    click('Add subject');
    click('MSCI');
    expect(codes()).toEqual(['CHE 311', 'CS 341', 'MSE 311']);
    click('Remove CHE');
    expect(codes()).toEqual(['CS 341', 'MSE 311']);
    click('Clear Filter');
    expect(codes()).toEqual([
      'CHE 311',
      'CHEM 310',
      'CS 341',
      'CS 135',
      'MSE 311',
    ]);
  } finally {
    act(() => root.unmount());
    delete (globalThis as any).IS_REACT_ACT_ENVIRONMENT;
  }
});
