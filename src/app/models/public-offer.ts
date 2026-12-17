import { Card } from './card';
import { Condition } from './condition';
import { PublicShop } from './shop';

export interface PublicOffer {
  id: number;
  price: number;
  condition: Condition;
  availableStock: number;
  card: Card;
  shop: PublicShop;
}
