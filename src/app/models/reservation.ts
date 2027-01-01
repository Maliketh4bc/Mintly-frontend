import { Card } from './card';
import { Condition } from './condition';
import { PublicShop } from './shop';

export type ReservationStatus = 'ACTIVE' | 'PICKED_UP' | 'EXPIRED' | 'CANCELLED';

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  ACTIVE: 'Activa',
  PICKED_UP: 'Recogida',
  EXPIRED: 'Caducada',
  CANCELLED: 'Cancelada',
};

export interface ShopReservation {
  id: number;
  code: string;
  status: ReservationStatus;
  createdAt: string;
  expiresAt: string;
  pickedUpAt: string | null;
  offer: {
    id: number;
    price: number;
    condition: Condition;
    card: Card;
    shop: PublicShop;
  };
  customer: { username: string };
}
