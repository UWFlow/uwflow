import { CALENDAR_EXPORT_ENDPOINT, GOOGLE_CALENDAR_URL } from 'constants/Api';

// The calendar route already responds with Content-Disposition: attachment, so
// the browser can download or subscribe from this URL directly. Building it
// here avoids a fetch() that Mobile Safari rejects with TypeError: Load failed.
export const buildCalendarExportUrl = ({
  backendEndpoint,
  secretId,
  origin,
}: {
  backendEndpoint: string;
  secretId: string;
  origin: string;
}): string =>
  new URL(`${backendEndpoint}${CALENDAR_EXPORT_ENDPOINT(secretId)}`, origin)
    .href;

export const buildGoogleCalendarSubscribeUrl = (
  calendarUrl: string,
  cacheBust: string,
): string => {
  // Google Calendar caches the feed URL, so a random query keeps a re-export
  // from showing a stale copy. webcal:// is the subscribe scheme it expects.
  const webcalUrl = calendarUrl
    .replace(/^https:\/\//, 'webcal://')
    .concat(`?noCache=${cacheBust}`);
  return `${GOOGLE_CALENDAR_URL}${webcalUrl}`;
};
