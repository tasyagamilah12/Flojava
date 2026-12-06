export type Role = 'buyer' | 'seller';

export interface User {
  id: string;
  name: string;
  companyName: string;
  role: Role;
  avatar?: string;
  location?: string;
}
