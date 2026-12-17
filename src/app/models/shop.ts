export interface Shop {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  openingHours: string;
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
