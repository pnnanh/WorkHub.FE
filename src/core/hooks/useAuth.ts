/**
 * useAuth hook
 * Provides easy access to AuthContext
 */

import { useAuthContext } from '../auth/auth.context';

export const useAuth = () => {
  return useAuthContext();
};

export default useAuth;
