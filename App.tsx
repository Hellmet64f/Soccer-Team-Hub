
import React, { useState, useEffect, useCallback } from 'react';
import PublicPage from './components/PublicPage';
import AdminPage from './components/AdminPage';

const App: React.FC = () => {
  const [isAdminView, setIsAdminView] = useState(false);
  const [isF4Pressed, setIsF4Pressed] = useState(false);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'F4') {
      event.preventDefault();
      setIsF4Pressed(true);
    }
    if (event.key === 'F2' && isF4Pressed) {
      event.preventDefault();
      setIsAdminView(prev => !prev);
      setIsF4Pressed(false); // Reset F4 state
    }
  }, [isF4Pressed]);

  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    if (event.key === 'F4') {
      event.preventDefault();
      setIsF4Pressed(false);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);
  
  const enterAdminView = () => setIsAdminView(true);

  return isAdminView ? <AdminPage /> : <PublicPage onEnterAdminView={enterAdminView} />;
};

export default App;