export interface UserData {
  phone: string;
  otp: string;
  token: string;
}

export interface AuthState {
  isLoading: boolean;
  userToken: string | null;
  userData: UserData | null;
  isAuthenticated: boolean;
  justLoggedIn: boolean;
}

export interface AuthContextType {
  signIn: (phone: string, otp: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  checkPhoneExists: (phone: string) => Promise<boolean>;
  getUserByPhone: (phone: string) => Promise<UserData | null>;
  completeAuthentication: () => void;
  resetJustLoggedIn: () => void;
  authState: AuthState;
}