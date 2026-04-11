import React, { useEffect } from 'react';
import AppRouter from './router';
import PreferencesSync from './core/preferences/PreferencesSync';
import { useUiStore } from './store/uiStore';
import { useSessionTimeout } from './core/hooks/useSessionTimeout';
import { DialogProvider } from './shared/components/ui';

const App: React.FC = () => {
  const theme = useUiStore((state) => state.theme);
  useSessionTimeout();

  // Sync theme with document
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <DialogProvider>
      <PreferencesSync />
      <AppRouter />
    </DialogProvider>
  );
};

export default App;
