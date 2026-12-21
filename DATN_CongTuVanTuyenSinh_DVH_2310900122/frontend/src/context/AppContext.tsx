import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UserProfile } from '../types';

const defaultUser: UserProfile = {
  id: 'usr_guest',
  name: 'Thí sinh',
  email: '',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  role: 'candidate',
  companyName: 'Trường Đại học NTU',
  plan: 'Enterprise'
};

interface AppContextType {
  theme: string;
  toggleTheme: () => void;
  isWidgetOpen: boolean;
  setWidgetOpen: (open: boolean) => void;
  currentUser: UserProfile;
  updateCurrentUser: (userData: Partial<UserProfile>) => void;
  isAgentOnline: boolean;
  setIsAgentOnline: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [isWidgetOpen, setWidgetOpen] = useState(false);
  const [isAgentOnline, setIsAgentOnline] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) as UserProfile : defaultUser;
    } catch {
      return defaultUser;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = () => setTheme((previous) => {
    const next = previous === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', next);
    return next;
  });

  const updateCurrentUser = (userData: Partial<UserProfile>) => {
    setCurrentUser((previous) => {
      const updated = { ...previous, ...userData };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AppContext.Provider value={{
      theme, toggleTheme, isWidgetOpen, setWidgetOpen,
      currentUser, updateCurrentUser, isAgentOnline, setIsAgentOnline
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
