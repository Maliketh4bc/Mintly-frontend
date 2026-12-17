import { Card } from './card';
import { Condition } from './condition';

export type OfferCondition = Condition;

export interface ShopOffer {
  id: number;
  price: number;
  condition: OfferCondition;
  stock: number;
  active: boolean;
  reservedUnits: number;
  createdAt: string;
  updatedAt: string;
  card: Card;
}
export interface ShopOfferData {
  cardId: number;
  price: number;
  condition: OfferCondition;
  stock: number;
}
