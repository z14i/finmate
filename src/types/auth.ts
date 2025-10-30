import { User } from './user';

export type RegisterRequest =  {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  workPosition: string;
  phoneNumber: string;
  password: string;
}

export type RegisterResponse  = {
  message: string;
}

export type LoginRequest  = {
  email: string;
  password: string;
}

export type LoginResponse  = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  accessToken: string;
  refreshToken: string;
  message: string;
}

export type AuthState  = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
} 