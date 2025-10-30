export enum UserRole {
  Admin = 'admin',
  Client = 'user',
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  phoneNumber?: string;
  company?: string;
  workPosition?: string;
}