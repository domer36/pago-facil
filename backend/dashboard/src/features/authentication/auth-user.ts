export type UserRole = "asesor" | "administrador";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}
