export type UserRole = "student" | "teacher" | "parent" | "admin";

export interface UserInfo {
  id?: string | number;
  email?: string;
  first_name?: string;
  last_name?: string;
  name?: string;
  role?: UserRole | string;
  is_superuser?: boolean;
  country?: string;
  onboarding_completed?: boolean;
  onboarding_step?: string;
  dashboard_url?: string;
  grade?: string;
  class?: string;
  profile?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface DecodedToken {
  exp?: number;
  iat?: number;
  jti?: string;
  token_type?: string;
  user_id?: string | number;
  id?: string | number;
  email?: string;
  role?: string;
  is_superuser?: boolean;
  [key: string]: unknown;
}

export interface AuthSession {
  user: UserInfo | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
}

export interface CheckUserResponse {
  id?: string | number;
  email?: string;
  role?: string;
  first_name?: string;
  last_name?: string;
  error?: string;
  exists?: boolean | string;
  access?: string;
  refresh?: string;
  [key: string]: unknown;
}

export interface LoginResponse {
  access?: string;
  refresh?: string;
  user?: UserInfo;
  [key: string]: unknown;
}
