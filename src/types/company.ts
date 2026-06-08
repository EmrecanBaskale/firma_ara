export interface Company {
  id: string;
  name: string;
  address: string;
  city: string;
  phone?: string;
  sector: string;
  website?: string;
  social?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    twitter?: string;
  };
}
