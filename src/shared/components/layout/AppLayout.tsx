/**
 * AppLayout
 * Main application shell with header and sidebar
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SkipToContent } from '@/core/hooks/useAccessibility';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

const AppLayout: React.FC = () => {
  const { t } = useTranslation('common');
  const location = useLocation();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = React.useState(false);
  const [isRouteLoading, setIsRouteLoading] = React.useState(false);
  const [routeProgress, setRouteProgress] = React.useState(0);

  React.useEffect(() => {
    setIsRouteLoading(true);
    setRouteProgress(20);

    const toMiddle = window.setTimeout(() => {
      setRouteProgress(70);
    }, 90);

    const toEnd = window.setTimeout(() => {
      setRouteProgress(100);
    }, 260);

    const hide = window.setTimeout(() => {
      setIsRouteLoading(false);
      setRouteProgress(0);
    }, 420);

    return () => {
      window.clearTimeout(toMiddle);
      window.clearTimeout(toEnd);
      window.clearTimeout(hide);
    };
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div
        aria-hidden="true"
        className={`fixed left-0 top-0 z-120 h-1 bg-primary shadow-sm shadow-primary/40 transition-all duration-200 ease-out ${
          isRouteLoading ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ width: `${routeProgress}%` }}
      />

      <SkipToContent label={t('accessibility.skipToContent')} />
      <Header onToggleSidebar={() => setIsMobileSidebarOpen(true)} />

      {isMobileSidebarOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-background/70 backdrop-blur-[1px] lg:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label={t('a11y.closeModal')}
          />
          <div className="fixed inset-y-0 left-0 z-50 lg:hidden">
            <Sidebar
              className="h-screen w-70"
              onNavigate={() => setIsMobileSidebarOpen(false)}
            />
          </div>
        </>
      )}

      <div className="flex">
        <Sidebar className="hidden h-screen lg:flex" />
        <main
          id="main-content"
          role="main"
          className="flex-1 p-4 md:p-6"
          aria-live="polite"
        >
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default AppLayout;
