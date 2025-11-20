import React, { createContext, useEffect, useState, ReactNode } from 'react';
import { AuthState, AuthContextType, UserData } from '../types';
import { apiService } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'user_token';
const USER_DATA_KEY = 'user_data';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isLoading: true,
    userToken: null,
    userData: null,
    isAuthenticated: false,
    justLoggedIn: false,
  });

  useEffect(() => {
    const loadTokenFromStorage = async () => {
      try {
        const token = await AsyncStorage.getItem(TOKEN_KEY);
        const userDataStr = await AsyncStorage.getItem(USER_DATA_KEY);
        
        if (token && userDataStr) {
          const userData = JSON.parse(userDataStr);
          setAuthState({
            isLoading: false,
            userToken: token,
            userData,
            isAuthenticated: true,
            justLoggedIn: false,
          });
        } else {
          setAuthState({
            isLoading: false,
            userToken: null,
            userData: null,
            isAuthenticated: false,
            justLoggedIn: false,
          });
        }
      } catch (error) {
        console.error('Failed to load token from storage:', error);
        setAuthState({
          isLoading: false,
          userToken: null,
          userData: null,
          isAuthenticated: false,
          justLoggedIn: false,
        });
      }
    };

    loadTokenFromStorage();
  }, []);

  const checkPhoneExists = async (phone: string): Promise<boolean> => {
    try {
      return await apiService.checkPhoneExists(phone);
    } catch (error) {
      console.error('Failed to check phone exists:', error);
      return false;
    }
  };

  const getUserByPhone = async (phone: string): Promise<UserData | null> => {
    try {
      return await apiService.getUserByPhone(phone);
    } catch (error) {
      console.error('Failed to get user by phone:', error);
      return null;
    }
  };

  const signIn = async (phone: string, otp: string): Promise<boolean> => {
    try {
      // Don't change the auth state when validating OTP to prevent navigation changes
      // Only update state if OTP is valid
      const userData = await apiService.validateOTP(phone, otp);
      
      if (userData) {
        // Only save token and user data if OTP is valid
        await AsyncStorage.setItem(TOKEN_KEY, userData.token);
        await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
        
        // Set authenticated to true immediately since we're going directly to WorkScreen
        setAuthState({
          isLoading: false,
          userToken: userData.token,
          userData,
          isAuthenticated: true,
          justLoggedIn: true,
        });
        
        return true;
      } else {
        // Don't save anything if OTP is invalid and don't change auth state
        // This prevents any navigation changes
        return false;
      }
    } catch (error) {
      console.error('Sign in failed:', error);
      // Don't save anything if there's an error and don't change auth state
      // This prevents any navigation changes
      return false;
    }
  };

  const completeAuthentication = async (): Promise<void> => {
    setAuthState(prev => ({
      ...prev,
      isAuthenticated: true,
      justLoggedIn: false, // Reset flag after completing authentication
    }));
  };

  const resetJustLoggedIn = (): void => {
    setAuthState(prev => ({
      ...prev,
      justLoggedIn: false,
    }));
  };

  const signOut = async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem(USER_DATA_KEY);
      
      setAuthState({
        isLoading: false,
        userToken: null,
        userData: null,
        isAuthenticated: false,
        justLoggedIn: false,
      });
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  const value: AuthContextType = {
    signIn,
    signOut,
    checkPhoneExists,
    getUserByPhone,
    completeAuthentication,
    resetJustLoggedIn,
    authState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AuthProvider };