import {
  buildCalendarExportUrl,
  buildGoogleCalendarSubscribeUrl,
} from './calendarExport';

describe('buildCalendarExportUrl', () => {
  it('builds an absolute production URL from a relative backend path', () => {
    expect(
      buildCalendarExportUrl({
        backendEndpoint: '/api',
        secretId: 'abc123',
        origin: 'https://uwflow.com',
      }),
    ).toBe('https://uwflow.com/api/calendar/abc123.ics');
  });

  it('keeps an absolute development backend URL', () => {
    expect(
      buildCalendarExportUrl({
        backendEndpoint: 'http://localhost:8081',
        secretId: 'abc123',
        origin: 'http://localhost:3000',
      }),
    ).toBe('http://localhost:8081/calendar/abc123.ics');
  });
});

describe('buildGoogleCalendarSubscribeUrl', () => {
  it('converts the feed URL to webcal and adds a cache buster', () => {
    expect(
      buildGoogleCalendarSubscribeUrl(
        'https://uwflow.com/api/calendar/abc123.ics',
        'xyz',
      ),
    ).toBe(
      'https://calendar.google.com/calendar/r?cid=webcal://uwflow.com/api/calendar/abc123.ics?noCache=xyz',
    );
  });
});
