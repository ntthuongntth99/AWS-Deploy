import axios from 'axios';
import { Tenant } from '../types/tenant';

export const getTenants = (userId: number) =>
  axios.get<Tenant[]>('/tenants', { params: { userId }, withCredentials: true }).then(r => r.data);

export const updateTenants = (userId: number, tenants: { tenantId: number; canViewName: boolean; canViewContent: boolean }[]) =>
  axios.put('/tenants', { userId, tenants }, { withCredentials: true });
