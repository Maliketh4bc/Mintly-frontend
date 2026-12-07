import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, catchError, of, throwError } from 'rxjs';
import { Card } from '../models/card';
import { Page } from '../models/page';
import { JSON_SERVER_URL, MINTLY_API_URL } from '../api.config';

@Injectable({
  providedIn: 'root'
})
export class CardService {
  private http = inject(HttpClient);
  private apiUrl = `${MINTLY_API_URL}/cards`;

  getCards(page = 1, limit = 20, search?: string): Observable<Page<Card>> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (search) {
      params = params.set('q', search);
    }
    return this.http.get<Page<Card>>(this.apiUrl, { params });
  }

  getCard(id: number): Observable<Card | undefined> {
    return this.http.get<Card>(`${this.apiUrl}/${id}`).pipe(
      catchError((error: HttpErrorResponse) =>
        error.status === 404 ? of(undefined) : throwError(() => error)
      )
    );
  }

  getJsonServerCards(): Observable<Card[]> {
    return this.http.get<Card[]>(`${JSON_SERVER_URL}/cards`);
  }
}
