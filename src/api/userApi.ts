import axios from 'axios';
import { User, UserPayload } from '../types/user';

const BASE = '/users';

export const getUsers = () => axios.get<User[]>(BASE).then(r => r.data);
export const getUserById = (id: number) => axios.get<User>(`${BASE}/${id}`).then(r => r.data);
export const createUser = (data: UserPayload) => axios.post<{ UserId: number }>(BASE, data).then(r => r.data);
export const updateUser = (id: number, data: Partial<UserPayload>) => axios.put(`${BASE}/${id}`, data);
export const deleteUser = (id: number) => axios.delete(`${BASE}/${id}`);
