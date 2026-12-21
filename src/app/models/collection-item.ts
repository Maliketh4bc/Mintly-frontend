import { Card } from './card';
import { Condition } from './condition';

export interface CollectionItem {
  id: number;
  quantity: number;
  condition: Condition;
  addedAt: string;
  card: Card;
}
