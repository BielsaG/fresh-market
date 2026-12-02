export type UserRole = 'admin' | 'client';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
}

/** Utilisateur connecté : on ne garde jamais le mot de passe en mémoire ni dans le localStorage */
export type AuthUser = Omit<User, 'password'>;
