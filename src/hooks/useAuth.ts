import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { signUp, logIn, logOut } from '../firebase/auth';

export function useAuth() {
  const { user, loading } = useContext(AuthContext);
  return { user, loading, signUp, logIn, logOut };
}
