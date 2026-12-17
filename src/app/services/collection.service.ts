import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CollectionItem } from '../models/collection-item';
import { Page } from '../models/page';
import { MINTLY_API_URL } from '../api.config';

@Injectable({
  providedIn: 'root'
})
export class CollectionService {
  private http = inject(HttpClient);
  private apiUrl = `${MINTLY_API_URL}/collection/demo`;

  getDemoCollection(page = 1, limit = 50): Observable<Page<CollectionItem>> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get<Page<CollectionItem>>(this.apiUrl, { params });
  }
}
