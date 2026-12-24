import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import * as Sentry from '@sentry/react';
import './index.css';
import { initSentryRum } from './observability/sentryRum';
import { App } from './App';

initSentryRum();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found.');
}

createRoot(rootElement).render(
  <StrictMode>
    <Sentry.ErrorBoundary
      fallback={
        <main className="container">
          <div className="alert-error" role="alert">
            An unexpected error occurred and was reported to Sentry RUM. Please reload the page.
          </div>
        </main>
      }
    >
      <App />
    </Sentry.ErrorBoundary>
  </StrictMode>
);
