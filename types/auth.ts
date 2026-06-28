export type UserRole = "CUSTOMER" | "ADMIN";

export interface AuthUser {
  id: number;
  nombre: string;
  email: string;
  role: UserRole;
}

export interface AuthData {
  token: string;
  user: AuthUser;
}
