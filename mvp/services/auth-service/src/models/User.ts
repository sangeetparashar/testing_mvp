export interface User {
  id: string;
  email: string;
  handle: string;
  displayName: string;
  status: string;
  passwordHash?: string;
  refreshToken?: string;
  bio?: string;
  avatarUrl?: string;
  socialLinks?: Record<string, string>;
  walletAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserRequest {
  email: string;
  handle: string;
  displayName: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, 'passwordHash' | 'refreshToken'>;
  accessToken: string;
  refreshToken: string;
} 