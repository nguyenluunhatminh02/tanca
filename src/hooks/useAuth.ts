import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    console.error('AuthContext is undefined. This usually means:');
    console.error('1. useAuth() is called outside of AuthProvider');
    console.error('2. AuthProvider is not properly wrapped around the component tree');
    console.error('3. There might be a circular dependency issue');
    throw new Error('useAuth must be used within an AuthProvider. Check console for more details.');
  }
  
  return context;
};