export type Role = 'buyer' | 'seller' | 'admin';

export interface User {
  id: string;
  name: string;
  companyName: string;
  role: Role;
  avatar?: string;
  location?: string;
}
