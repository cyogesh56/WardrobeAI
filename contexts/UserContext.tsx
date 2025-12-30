
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StorageService } from '../services/storage';

interface UserContextType {
  hasOnboarded: boolean;
  login: (email: string) => void;
  logout: () => void;
  completeOnboarding: () => void;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const settings = StorageService.getSettings();
    if (settings.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    const currentUser = StorageService.getCurrentUser();
    if (currentUser) {
        const profile = StorageService.getProfile();
        if (profile?.hasCompletedOnboarding) {
            setHasOnboarded(true);
        }
    }
    setIsLoading(false);
  }, []);

  const login = (email: string) => {
    StorageService.setCurrentUser(email);
    const profile = StorageService.getProfile();
    if (profile?.hasCompletedOnboarding) {
        setHasOnboarded(true);
    } else {
        setHasOnboarded(false); // Needs to onboard for this email
    }
  };

  const logout = () => {
    StorageService.logout();
    setHasOnboarded(false);
    document.documentElement.classList.add('dark'); 
  };

  const completeOnboarding = () => {
    setHasOnboarded(true);
  };

  return (
    <UserContext.Provider value={{ hasOnboarded, login, logout, completeOnboarding, isLoading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
