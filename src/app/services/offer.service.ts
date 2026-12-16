import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Shop } from '../models/shop';
import { CardCondition, Offer, ShopOffer, ShopOfferData } from '../models/offer';
import { Page } from '../models/page';
import { JSON_SERVER_URL, MINTLY_API_URL } from '../api.config';

@Injectable({
  providedIn: 'root'
})
export class OfferService {
  private http = inject(HttpClient);
  private shopsUrl = `${JSON_SERVER_URL}/shops`;
  private apiUrl = `${JSON_SERVER_URL}/offers`;
  private myOffersUrl = `${MINTLY_API_URL}/shops/me/offers`;

  getShops(): Observable<Shop[]> {
    return this.http.get<Shop[]>(this.shopsUrl);
  }

  getShop(id: number): Observable<Shop | undefined> {
    const params = new HttpParams().set('id', id);
    return this.http.get<Shop[]>(this.shopsUrl, { params }).pipe(map(shops => shops[0]));
  }

  updateShop(id: number, changes: Partial<Shop>): Observable<Shop> {
    return this.http.patch<Shop>(`${this.shopsUrl}/${id}`, changes);
  }

  getOffers(): Observable<Offer[]> {
    return this.http.get<Offer[]>(this.apiUrl);
  }

  getOffersByShop(shopId: number): Observable<Offer[]> {
    const params = new HttpParams().set('shopId', shopId).set('_expand', 'card');
    return this.http.get<Offer[]>(this.apiUrl, { params });
  }

  getOffersByCard(cardId: number): Observable<Offer[]> {
    const params = new HttpParams().set('cardId', cardId).set('_expand', 'shop');
    return this.http.get<Offer[]>(this.apiUrl, { params });
  }

  searchByName(name: string): Observable<Offer[]> {
    const text = name.trim().toLowerCase();
    const params = new HttpParams().set('_expand', 'card');
    return this.http.get<Offer[]>(this.apiUrl, { params }).pipe(
      map(offers => offers.filter(o => o.card?.name.toLowerCase().includes(text)))
    );
  }

  filterByCondition(condition: CardCondition): Observable<Offer[]> {
    const params = new HttpParams().set('condition', condition);
    return this.http.get<Offer[]>(this.apiUrl, { params });
  }

  getMyOffers(page = 1, limit = 20): Observable<Page<ShopOffer>> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get<Page<ShopOffer>>(this.myOffersUrl, { params });
  }

  getMyOffer(id: number): Observable<ShopOffer | undefined> {
    return this.getMyOffers(1, 50).pipe(
      map(result => result.data.find(offer => offer.id === id))
    );
  }

  createMyOffer(offer: ShopOfferData): Observable<ShopOffer> {
    return this.http.post<ShopOffer>(this.myOffersUrl, offer);
  }

  updateMyOffer(id: number, changes: Omit<ShopOfferData, 'cardId'>): Observable<ShopOffer> {
    return this.http.patch<ShopOffer>(`${this.myOffersUrl}/${id}`, changes);
  }

  deleteMyOffer(id: number): Observable<boolean> {
    return this.http.delete(`${this.myOffersUrl}/${id}`).pipe(map(() => true));
  }
}
