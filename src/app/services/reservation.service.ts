import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Page } from '../models/page';
import { ReservationStatus, ShopReservation } from '../models/reservation';
import { MINTLY_API_URL } from '../api.config';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private http = inject(HttpClient);
  private reservationsUrl = `${MINTLY_API_URL}/shops/me/reservations`;

  getReservations(status?: ReservationStatus, page = 1, limit = 20): Observable<Page<ShopReservation>> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<Page<ShopReservation>>(this.reservationsUrl, { params });
  }

  confirmPickup(code: string): Observable<ShopReservation> {
    return this.http.post<ShopReservation>(`${this.reservationsUrl}/pickup`, { code });
  }
}
