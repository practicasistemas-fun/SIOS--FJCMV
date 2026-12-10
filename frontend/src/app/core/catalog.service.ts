import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { Modulo, Opcion } from './models';

/** Metadatos de módulos/opciones/campos que entrega el backend (cacheados). */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private api = inject(ApiService);
  readonly modulos = signal<Modulo[]>([]);
  private loading?: Promise<Modulo[]>;

  load(force = false): Promise<Modulo[]> {
    if (!force && this.modulos().length) return Promise.resolve(this.modulos());
    if (!force && this.loading) return this.loading;
    this.loading = this.api.get<Modulo[]>('meta/modules').then((m) => {
      this.modulos.set(m);
      return m;
    }).finally(() => (this.loading = undefined));
    return this.loading;
  }

  modulo(key: string): Modulo | undefined {
    return this.modulos().find((m) => m.key === key);
  }

  opcion(key: string): Opcion | undefined {
    for (const m of this.modulos()) {
      const o = m.opciones.find((x) => x.key === key);
      if (o) return o;
    }
    return undefined;
  }

  clear() { this.modulos.set([]); }
}
