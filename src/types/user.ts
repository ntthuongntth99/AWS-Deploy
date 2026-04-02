// File: user.ts

export interface User {
  UserId: number;
  User_FirstName: string;
  User_LastName: string;
  User_Email: string;
  User_Username: string;
  avatarUrl?: string | null;
}

export interface UserPayload {
  User_FirstName: string;
  User_LastName: string;
  User_Email: string;
  User_Username: string;
  password?: string;
  oldPassword?: string;
}
