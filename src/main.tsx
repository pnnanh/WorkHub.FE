import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { persistQueryClient } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { ApolloProvider } from '@apollo/client/react';
import { graphqlClient } from './core/api/graphql.config';
import App from './App';
import { AuthProvider } from './core/auth/auth.context';
import { AccessibilityProvider } from './core/accessibility/AccessibilityProvider';
import { PerformanceMonitor } from './core/utils/performance';
import { preloadCommonRoutes } from './router/preload';
import { Loading } from './shared/components/feedback';
import './config/i18n.config';
import './styles/global.css';

if (import.meta.env.DEV) {
  console.log('%c🚀 WorkHub Frontend Starting...', 'color: #3b82f6; font-size: 16px; font-weight: bold');
  console.log('%c🌍 Environment:', 'color: #6b7280', import.meta.env.MODE);
}

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  PerformanceMonitor.init();
}

// Create persister for React Query cache
const persister = createSyncStoragePersister({
  storage: window.localStorage,
  key: 'WORKHUB_QUERY_CACHE_V2',
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

// Persist query client cache
persistQueryClient({
  queryClient,
  persister,
  maxAge: 1000 * 60 * 60 * 24, // 24 hours
  dehydrateOptions: {
    shouldDehydrateQuery: (query) => {
      // Only persist non-sensitive, safe-to-cache query results.
      // Sensitive feature data (tasks, chat, users, org, files, audit) must
      // never be written to localStorage — a subsequent user on the same
      // machine could access it without authenticating.
      const SAFE_KEYS = new Set(['preferences', 'theme', 'ui']);
      const rootKey = query.queryKey[0];
      return (
        query.state.status === 'success' &&
        typeof rootKey === 'string' &&
        SAFE_KEYS.has(rootKey)
      );
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Suspense fallback={<Loading fullScreen />}>
      <QueryClientProvider client={queryClient}>
        <ApolloProvider client={graphqlClient}>
          <AccessibilityProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </AccessibilityProvider>
        </ApolloProvider>
      </QueryClientProvider>
    </Suspense>
  </React.StrictMode>
);

// Preload common routes after initial render
if ('requestIdleCallback' in window) {
  requestIdleCallback(() => {
    preloadCommonRoutes();
  }, { timeout: 2000 });
} else {
  setTimeout(preloadCommonRoutes, 2000);
}

// Register service worker for PWA
const canRegisterServiceWorker =
  import.meta.env.PROD &&
  'serviceWorker' in navigator &&
  window.isSecureContext &&
  location.protocol !== 'file:' &&
  !location.protocol.startsWith('vscode-');

if (canRegisterServiceWorker) {
  const registerServiceWorker = () => {
    // Skip registration when the page is not fully active (e.g. webview/pre-render states)
    const isPrerendering =
      'prerendering' in document &&
      (document as Document & { prerendering?: boolean }).prerendering === true;

    if (isPrerendering) return;

    navigator.serviceWorker.register('/sw.js').catch(() => {
      // SW registration failed silently in production
    });
  };

  if (document.readyState === 'complete') {
    registerServiceWorker();
  } else {
    window.addEventListener('load', registerServiceWorker, { once: true });
  }
}
