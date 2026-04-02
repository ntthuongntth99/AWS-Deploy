import axios from 'axios';
import { User, UserPayload } from '../types/user';

const BASE = '/users';

export const getUsers = () => axios.get<User[]>(BASE, { withCredentials: true }).then(r => r.data);
export const getUserById = (id: number) => axios.get<User>(`${BASE}/${id}`, { withCredentials: true }).then(r => r.data);
export const createUser = (data: UserPayload) => axios.post<{ UserId: number }>(BASE, data, { withCredentials: true }).then(r => r.data);
export const updateUser = (id: number, data: Partial<UserPayload>) => axios.put(`${BASE}/${id}`, data, { withCredentials: true });
export const deleteUser = (id: number) => axios.delete(`${BASE}/${id}`, { withCredentials: true });

export const uploadAvatar = (userId: number, file: File) => {
  const fd = new FormData();
  fd.append('avatar', file);
  return axios.post<{ avatarUrl: string }>(`${BASE}/${userId}/avatar`, fd, { withCredentials: true }).then(r => r.data);
};

export const deleteAvatar = (userId: number) =>
  axios.delete(`${BASE}/${userId}/avatar`, { withCredentials: true });
