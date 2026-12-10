import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './config';
import { OpcionSelect, Pagina } from './models';

/** Cliente genérico para los endpoints CRUD /api/:entidad */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  get<T>(path: string, params: Record<string, any> = {}): Promise<T> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== null && v !== undefined && v !== '') p = p.set(k, String(v)); });
    return firstValueFrom(this.http.get<T>(`${API_URL}/${path}`, { params: p }));
  }

  list(entity: string, params: Record<string, any>) { return this.get<Pagina>(entity, params); }
  options(entity: string, q = '') { return this.get<OpcionSelect[]>(`${entity}/options`, { q }); }
  post<T = any>(path: string, body: any) { return firstValueFrom(this.http.post<T>(`${API_URL}/${path}`, body)); }
  create(entity: string, body: any) { return firstValueFrom(this.http.post<any>(`${API_URL}/${entity}`, body)); }
  update(entity: string, id: number, body: any) { return firstValueFrom(this.http.put<any>(`${API_URL}/${entity}/${id}`, body)); }
  remove(entity: string, id: number) { return firstValueFrom(this.http.delete<any>(`${API_URL}/${entity}/${id}`)); }

  /** Extrae un mensaje legible de un error HTTP. */
  static message(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No hay conexión con el servidor. ¿Está corriendo el backend?';
      return e.error?.message || `Error ${e.status}`;
    }
    return (e as Error)?.message || 'Error inesperado';
  }
}
