// File: permission.ts

export interface Permission {
  PermissionId: number;
  Permission_Name: string;
  Permission_Key: string;
  Description: string;
  Enabled: 0 | 1;
}
