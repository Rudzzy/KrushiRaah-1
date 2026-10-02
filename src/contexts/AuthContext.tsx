import React, { createContext, useContext, useState, ReactNode } from "react";
import axios from "axios";
import { authService } from "@/services/api";

interface User {
  id?: number;
  email: string;
  name?: string;
  mobile_number?: string;
  location?: string;
  profile_picture?: string;
}

interface AuthResult {
  success: boolean;
  error?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (email: string, password: string) => Promise<AuthResult>;
  updateProfile: (data: { name?: string; mobile_number?: string; location?: string; profile_picture?: string }) => Promise<AuthResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = "krushiraah_token";
const SESSION_KEY = "krushiraah_session";

function getErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.detail;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }
  return fallback;
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    // Initialize synchronously from localStorage so ProtectedRoute
    // sees the correct auth state on the very first render.
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) return JSON.parse(saved) as User;
    } catch { /* ignore */ }
    return null;
  });

  const signup = async (email: string, password: string) => {
    try {
      const response = await authService.signup(email, password);
      const nextUser = response.data.user;
      setUser(nextUser);
      localStorage.setItem(TOKEN_KEY, response.data.token);
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: getErrorMessage(error, "Unable to create account right now."),
      };
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await authService.login(email, password);
      const nextUser = response.data.user;
      setUser(nextUser);
      localStorage.setItem(TOKEN_KEY, response.data.token);
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: getErrorMessage(error, "Unable to sign in right now."),
      };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_KEY);
  };

  const updateProfile = async (data: { name?: string; mobile_number?: string; location?: string; profile_picture?: string }) => {
    try {
      const response = await authService.updateProfile(data);
      const nextUser = response.data;
      setUser(nextUser);
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: getErrorMessage(error, "Unable to update profile right now."),
      };
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
