export interface Tenant {
  TenantId: number;
  TenantName: string;
  Description: string;
  CanViewName: 0 | 1;
  CanViewContent: 0 | 1;
}
