export interface Shop {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string;
  openingHours: string | null;
  website: string | null;
}

export interface PublicShop {
  id: number;
  name: string;
  city: string;
  address: string | null;
  phone: string | null;
  openingHours: string | null;
  website: string | null;
}
