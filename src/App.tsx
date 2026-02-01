import React from 'react';
import AppRouter from './router';
import PreferencesSync from './core/preferences/PreferencesSync';

const App: React.FC = () => {
  return (
    <>
      <PreferencesSync />
      <AppRouter />
    </>
  );
};

export default App;
