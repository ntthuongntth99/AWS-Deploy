import axios from 'axios';
import { Permission } from '../types/permission';

export const getPermissions = (userId: number) =>
  axios.get<Permission[]>('/permissions', { params: { userId }, withCredentials: true }).then(r => r.data);

export const updatePermissions = (userId: number, permissionIds: number[]) =>
  axios.put('/permissions', { userId, permissionIds }, { withCredentials: true });
