export type UserRole = 'CLIENT' | 'SHOP';

export interface AuthUser {
  id: number;
  email: string;
  username: string;
  elo: number;
  role: UserRole;
  createdAt: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}
