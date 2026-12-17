import { Card } from './card';
import { Shop } from './shop';
import { Condition } from './condition';

export type CardCondition = 'Mint' | 'Near Mint' | 'Excellent' | 'Good' | 'Light Played' | 'Played' | 'Poor';
export type OfferCondition = Condition;

export interface Offer {
  id: number;
  shopId: number;
  cardId: number;
  price: number;
  stock: number;
  condition: CardCondition;
  createdAt: string;
  card?: Card;
  shop?: Shop;
}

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
