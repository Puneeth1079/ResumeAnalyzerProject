import { create } from 'zustand';

interface User {
  fullName: string;
  email: string;
  role: string;
  uuid: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  role: string | null;
  isAuthenticated: boolean;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: User) => void;
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Read initial tokens from localStorage to persist sessions
  const storedUser = localStorage.getItem('user');
  const storedAccess = localStorage.getItem('accessToken');
  const storedRefresh = localStorage.getItem('refreshToken');

  let initialUser: User | null = null;
  try {
    if (storedUser) initialUser = JSON.parse(storedUser);
  } catch (e) {
    localStorage.removeItem('user');
  }

  return {
    user: initialUser,
    accessToken: storedAccess,
    refreshToken: storedRefresh,
    role: initialUser ? initialUser.role : null,
    isAuthenticated: !!storedAccess,
    setTokens: (accessToken, refreshToken) => {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      set({ accessToken, refreshToken, isAuthenticated: true });
    },
    setUser: (user) => {
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, role: user.role });
    },
    login: (user, accessToken, refreshToken) => {
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      set({
        user,
        accessToken,
        refreshToken,
        role: user.role,
        isAuthenticated: true,
      });
    },
    logout: () => {
      localStorage.removeItem('user');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        role: null,
        isAuthenticated: false,
      });
    },
  };
});
