import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserAccount, ClipSegment } from '../utils/clipEngine';

interface AuthContextType {
  user: UserAccount | null;
  isAuthenticated: boolean;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  demoLogin: () => void;
  logout: () => void;
  saveUserClip: (clip: ClipSegment) => void;
  deleteUserClip: (clipId: string) => void;
  userClips: ClipSegment[];
}

const DEFAULT_DEMO_USER: UserAccount = {
  id: 'usr_creator_01',
  name: 'Alex Creator',
  email: 'creator@clipflow.ai',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  savedClipIds: ['clip-h1', 'clip-h2'],
  totalExports: 18,
  watermarkFreeMinutes: 142,
  createdAt: '2026-10-01',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const stored = localStorage.getItem('clipflow_user_session');
      return stored ? JSON.parse(stored) : DEFAULT_DEMO_USER;
    } catch {
      return DEFAULT_DEMO_USER;
    }
  });

  const [userClips, setUserClips] = useState<ClipSegment[]>(() => {
    try {
      const stored = localStorage.getItem('clipflow_user_clips');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('clipflow_user_session', JSON.stringify(user));
    } else {
      localStorage.removeItem('clipflow_user_session');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('clipflow_user_clips', JSON.stringify(userClips));
  }, [userClips]);

  const signup = async (name: string, email: string, password: string) => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      return { success: false, error: 'All fields are required' };
    }
    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' };
    }
    const newUser: UserAccount = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
      savedClipIds: [],
      totalExports: 0,
      watermarkFreeMinutes: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setUser(newUser);
    return { success: true };
  };

  const login = async (email: string, password: string) => {
    if (!email.trim() || !password.trim()) {
      return { success: false, error: 'Please enter your email and password' };
    }
    if (email.toLowerCase() === DEFAULT_DEMO_USER.email) {
      setUser(DEFAULT_DEMO_USER);
      return { success: true };
    }
    // Generic login approval for user-entered credentials
    const loggedInUser: UserAccount = {
      id: `usr_${email.replace(/[^a-zA-Z0-9]/g, '_')}`,
      name: email.split('@')[0],
      email: email.trim().toLowerCase(),
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
      savedClipIds: [],
      totalExports: 4,
      watermarkFreeMinutes: 32,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setUser(loggedInUser);
    return { success: true };
  };

  const demoLogin = () => {
    setUser(DEFAULT_DEMO_USER);
  };

  const logout = () => {
    setUser(null);
  };

  const saveUserClip = (clip: ClipSegment) => {
    setUserClips((prev) => {
      const exists = prev.some((c) => c.id === clip.id);
      if (exists) {
        return prev.map((c) => (c.id === clip.id ? clip : c));
      }
      return [clip, ...prev];
    });

    if (user) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              totalExports: prev.totalExports + 1,
              watermarkFreeMinutes: prev.watermarkFreeMinutes + Math.round(clip.duration / 60),
              savedClipIds: Array.from(new Set([...prev.savedClipIds, clip.id])),
            }
          : prev
      );
    }
  };

  const deleteUserClip = (clipId: string) => {
    setUserClips((prev) => prev.filter((c) => c.id !== clipId));
    if (user) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              savedClipIds: prev.savedClipIds.filter((id) => id !== clipId),
            }
          : prev
      );
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        signup,
        login,
        demoLogin,
        logout,
        saveUserClip,
        deleteUserClip,
        userClips,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
