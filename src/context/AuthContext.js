import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/api';
import { storageService } from '../services/storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Vérifier si l'utilisateur est déjà connecté au démarrage
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const savedToken = await storageService.getToken();
      const savedUser = await storageService.getUserData();

      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(savedUser);
      }
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'authentification:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const result = await authService.login(email, password);
      
      if (result.success) {
        const { token: newToken, user: newUser } = result.data;
        
        await storageService.saveToken(newToken);
        await storageService.saveUserData(newUser);
        
        setToken(newToken);
        setUser(newUser);
        
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const register = async (name, email, password) => {
    try {
      const result = await authService.register(name, email, password);
      
      if (result.success) {
        // Ne pas connecter automatiquement après l'inscription
        // L'utilisateur doit se connecter manuellement
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await storageService.clearStorage();
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'admin',
    updateUser: async (userData) => {
      if (user) {
        const updatedUser = { ...user, ...userData };
        setUser(updatedUser);
        await storageService.saveUserData(updatedUser);
      }
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

