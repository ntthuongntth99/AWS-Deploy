import axios from 'axios';

export interface AuthUser {
  UserId: number;
  User_FirstName: string;
  User_LastName: string;
  User_Username: string;
  User_Email: string;
  avatarUrl?: string | null;
}

// Check session with BE (cookie sent automatically)
export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await axios.get<{ user: AuthUser }>('/auth/me', { withCredentials: true });
    return res.data.user;
  } catch {
    return null;
  }
}

export async function login(username: string, password: string): Promise<AuthUser> {
  const res = await axios.post<{ user: AuthUser }>('/auth/login', { username, password }, { withCredentials: true });
  return res.data.user;
}

export async function logout(): Promise<void> {
  await axios.post('/auth/logout', {}, { withCredentials: true });
}
