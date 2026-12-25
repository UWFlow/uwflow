import { Route } from 'react-router-dom';
import * as Sentry from '@sentry/react';

import { history } from './browserhistory';

if (process.env.NODE_ENV === 'production') {
  Sentry.init({
    dsn: 'https://4fc1290ffbf3e98712374e16e8cea4ac@o4504154328465408.ingest.us.sentry.io/4508889530236928',
    integrations: [
      Sentry.reactRouterV5BrowserTracingIntegration({ history }),
      Sentry.replayIntegration({
        maskAllText: false,
        blockAllMedia: false,
      }),
    ],
    tracePropagationTargets: ['localhost'],
    // Session Replay. 10% of sessions stays well under the 100k monthly reserved
    // quota; error sessions are still recorded in full.
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    // We recommend adjusting this value in production, or using tracesSampler
    // for finer control
    tracesSampleRate: 1.0,
  });
}

// Optionally export anything from here if needed
export const SentryRoute = Sentry.withSentryRouting(Route);
