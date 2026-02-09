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
import './config/i18n.config';
import './styles/global.css';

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
      // Only persist successful queries
      return query.state.status === 'success';
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="text-center"><div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div><p className="mt-4 text-gray-600">Loading...</p></div></div>}>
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
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('Service Worker registered:', registration);
      })
      .catch((error) => {
        console.error('Service Worker registration failed:', error);
      });
  });
}
