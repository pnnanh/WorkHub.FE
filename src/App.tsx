import React, { useEffect } from 'react';
import AppRouter from './router';
import PreferencesSync from './core/preferences/PreferencesSync';
import { useUiStore } from './store/uiStore';

const App: React.FC = () => {
  const theme = useUiStore((state) => state.theme);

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
    <>
      <PreferencesSync />
      <AppRouter />
    </>
  );
};

export default App;
