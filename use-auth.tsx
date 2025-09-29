"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useLocalStorage } from './use-local-storage';
import type { User } from '@/lib/types';

type AuthContextType = {
  user: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  signup: (username: string, password: string, securityQuestion: string, securityAnswer: string) => boolean;
  hasUser: () => boolean;
  getSecurityQuestion: (username: string) => string | null;
  resetPassword: (username: string, answer: string) => boolean;
  isLoaded: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function useProvideAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [storedUser, setStoredUser] = useLocalStorage<User | null>('inlifebook_user', null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Check for a logged-in user in session storage on initial load
    const sessionUserStr = sessionStorage.getItem('inlifebook_session');
    if (sessionUserStr) {
      const sessionUser = JSON.parse(sessionUserStr);
      if (storedUser && sessionUser.username === storedUser.username) {
        setUser(sessionUser);
      }
    }
    setIsLoaded(true);
  }, [storedUser]);

  const hasUser = () => {
    return !!storedUser;
  };

  const login = (username: string, password: string) => {
    if (storedUser && storedUser.username === username && storedUser.password === password) {
      const sessionUser = { username: storedUser.username };
      setUser(sessionUser as User);
      sessionStorage.setItem('inlifebook_session', JSON.stringify(sessionUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('inlifebook_session');
  };

  const signup = (username: string, password: string, securityQuestion: string, securityAnswer: string) => {
    if (!username || !password || !securityQuestion || !securityAnswer) return false;
    if (hasUser()) {
        // A user already exists, so signup should fail.
        return false;
    }
    const newUser: User = { username, password, securityQuestion, securityAnswer };
    setStoredUser(newUser);
    return true;
  };
  
  const getSecurityQuestion = (username: string) => {
    if (storedUser && storedUser.username === username) {
      return storedUser.securityQuestion;
    }
    return null;
  };

  const resetPassword = (username: string, answer: string) => {
    if (storedUser && storedUser.username === username && storedUser.securityAnswer === answer) {
        setStoredUser(null); // Clear the user data
        return true;
    }
    return false;
  };

  return {
    user,
    isLoaded,
    login,
    logout,
    signup,
    hasUser,
    getSecurityQuestion,
    resetPassword,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useProvideAuth();
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
