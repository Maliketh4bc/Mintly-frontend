import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, catchError, of, throwError } from 'rxjs';
import { Page } from '../models/page';
import { PublicShop } from '../models/shop';
import { PublicOffer } from '../models/public-offer';
import { MINTLY_API_URL } from '../api.config';

@Injectable({
  providedIn: 'root'
})
export class ShopService {
  private http = inject(HttpClient);
  private shopsUrl = `${MINTLY_API_URL}/shops`;
  private offersUrl = `${MINTLY_API_URL}/offers`;

  getShops(page = 1, limit = 20): Observable<Page<PublicShop>> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get<Page<PublicShop>>(this.shopsUrl, { params });
  }

  getShop(id: number): Observable<PublicShop | undefined> {
    return this.http.get<PublicShop>(`${this.shopsUrl}/${id}`).pipe(
      catchError((error: HttpErrorResponse) =>
        error.status === 404 ? of(undefined) : throwError(() => error)
      )
    );
  }

  getOffers(filters: { shopId?: number; cardId?: number }, page = 1, limit = 20): Observable<Page<PublicOffer>> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (filters.shopId) {
      params = params.set('shopId', filters.shopId);
    }
    if (filters.cardId) {
      params = params.set('cardId', filters.cardId);
    }
    return this.http.get<Page<PublicOffer>>(this.offersUrl, { params });
  }
}
