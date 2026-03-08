/**
 * AppLayout
 * Main application shell with header and sidebar
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SkipToContent } from '@/core/hooks/useAccessibility';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

const AppLayout: React.FC = () => {
  const { t } = useTranslation('common');

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SkipToContent label={t('accessibility.skipToContent')} />
      <Header />
      <div className="flex">
        <Sidebar />
        <main id="main-content" role="main" className="flex-1 p-6" aria-live="polite">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default AppLayout;
