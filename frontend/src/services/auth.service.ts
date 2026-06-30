import api from '@/lib/api';
import type { ApiResponse, User } from '@/types';

interface AuthResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export const authApi = {
  register: async (input: RegisterInput) => {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/register', input);
    return data.data;
  },

  login: async (input: LoginInput) => {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', input);
    return data.data;
  },

  refreshToken: async (refreshToken: string) => {
    const { data } = await api.post<ApiResponse<{ accessToken: string; refreshToken: string }>>('/auth/refresh', { refreshToken });
    return data.data;
  },

  logout: async (refreshToken?: string) => {
    await api.post('/auth/logout', { refreshToken });
  },

  getProfile: async () => {
    const { data } = await api.get<ApiResponse<User>>('/auth/profile');
    return data.data;
  },

  updateProfile: async (input: Partial<User>) => {
    const { data } = await api.patch<ApiResponse<User>>('/auth/profile', input);
    return data.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    await api.post('/auth/change-password', { currentPassword, newPassword });
  },

  forgotPassword: async (email: string) => {
    await api.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, password: string) => {
    await api.post('/auth/reset-password', { token, password });
  },
};
