import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { useAuth } from '../hooks/useAuth';

export const RootNavigator: React.FC = () => {
  const { authState, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    // Sau khi signOut, authState sẽ cập nhật và tự động chuyển về AuthNavigator
  };

  if (authState.isLoading) {
    // You could return a loading screen here
    return null;
  }

  return (
    <NavigationContainer>
      {authState.isAuthenticated ? (
        <MainNavigator
          _userData={authState.userData}
          _onSignOut={handleSignOut}
        />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
};