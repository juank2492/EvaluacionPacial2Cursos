import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'https://localhost:7032/api';

  constructor(private http: HttpClient) {}

  private buildHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${endpoint}`, { headers: this.buildHeaders() });
  }

  post<T, U>(endpoint: string, payload: T): Observable<U> {
    return this.http.post<U>(`${this.baseUrl}/${endpoint}`, payload, { headers: this.buildHeaders() });
  }

  put<T, U>(endpoint: string, payload: T): Observable<U> {
    return this.http.put<U>(`${this.baseUrl}/${endpoint}`, payload, { headers: this.buildHeaders() });
  }

  delete<U>(endpoint: string): Observable<U> {
    return this.http.delete<U>(`${this.baseUrl}/${endpoint}`, { headers: this.buildHeaders() });
  }
}
