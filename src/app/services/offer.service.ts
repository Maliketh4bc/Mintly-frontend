import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Shop } from '../models/shop';
import { ShopOffer, ShopOfferData } from '../models/offer';
import { Page } from '../models/page';
import { JSON_SERVER_URL, MINTLY_API_URL } from '../api.config';

@Injectable({
  providedIn: 'root'
})
export class OfferService {
  private http = inject(HttpClient);
  private shopsUrl = `${JSON_SERVER_URL}/shops`;
  private myOffersUrl = `${MINTLY_API_URL}/shops/me/offers`;

  getShop(id: number): Observable<Shop | undefined> {
    const params = new HttpParams().set('id', id);
    return this.http.get<Shop[]>(this.shopsUrl, { params }).pipe(map(shops => shops[0]));
  }

  updateShop(id: number, changes: Partial<Shop>): Observable<Shop> {
    return this.http.patch<Shop>(`${this.shopsUrl}/${id}`, changes);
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
