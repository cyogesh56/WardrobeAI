
import React from 'react';
import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './contexts/UserContext';

// Pages
import { OnboardingFlow } from './pages/Onboarding';
import { MyCloset, AddClothing, EditClothing } from './pages/Closet';
import { AIStylist, AskAI } from './pages/Stylist';
import { Settings } from './pages/Settings';

const AppRoutes: React.FC = () => {
  const { hasOnboarded, isLoading } = useUser();

  if (isLoading) return null;

  return (
    <MemoryRouter>
      <Routes>
        <Route 
          path="/" 
          element={hasOnboarded ? <Navigate to="/closet" replace /> : <OnboardingFlow />} 
        />
        <Route 
          path="/closet" 
          element={hasOnboarded ? <MyCloset /> : <Navigate to="/" replace />} 
        />
        <Route 
          path="/closet/:id" 
          element={hasOnboarded ? <EditClothing /> : <Navigate to="/" replace />} 
        />
        <Route 
          path="/add" 
          element={hasOnboarded ? <AddClothing /> : <Navigate to="/" replace />} 
        />
        <Route 
          path="/stylist" 
          element={hasOnboarded ? <AIStylist /> : <Navigate to="/" replace />} 
        />
        <Route 
          path="/ask" 
          element={hasOnboarded ? <AskAI /> : <Navigate to="/" replace />} 
        />
        <Route 
          path="/settings" 
          element={hasOnboarded ? <Settings /> : <Navigate to="/" replace />} 
        />
      </Routes>
    </MemoryRouter>
  );
};

const App: React.FC = () => {
  return (
    <UserProvider>
      <AppRoutes />
    </UserProvider>
  );
};

export default App;
