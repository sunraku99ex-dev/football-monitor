import { createContext, useContext } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { Profile } from './types';

export interface AuthState {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthState>({ session: null, profile: null, loading: true });

export const useAuth = () => useContext(AuthContext);
