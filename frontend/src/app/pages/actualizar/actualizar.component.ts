import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';

interface Version { version: string; nombre: string; fecha: string; cambios: string[]; }

/** Módulo "Actualizar": versión del servidor, novedades y recarga del catálogo. */
@Component({
  selector: 'app-actualizar',
  imports: [RouterLink],
  template: `
    <div class="page">
      <a routerLink="/" class="btn btn-ghost"><span class="icon">arrow_back</span> Volver</a>
      <div class="card box">
        <div class="hero">
          <span class="icon big" [class.spin]="cargando()">sync</span>
          <div>
            <h2>Actualización del sistema</h2>
            <p>Verifique la versión instalada y sincronice los módulos con el servidor.</p>
          </div>
        </div>

        @if (info(); as v) {
          <div class="stats">
            <div><small>Versión del servidor</small><strong>{{ v.version }}</strong></div>
            <div><small>Versión del cliente</small><strong>{{ versionCliente }}</strong></div>
            <div><small>Estado</small>
              <strong [class.ok]="v.version === versionCliente" [class.warn]="v.version !== versionCliente">
                {{ v.version === versionCliente ? 'Al día' : 'Hay una versión diferente' }}
              </strong>
            </div>
          </div>
          <h3>Novedades</h3>
          <ul>@for (c of v.cambios; track c) { <li>{{ c }}</li> }</ul>
        }

        <div class="row">
          <button class="btn btn-primary" (click)="sincronizar()" [disabled]="cargando()">
            <span class="icon">cloud_sync</span> {{ cargando() ? 'Sincronizando…' : 'Buscar y aplicar actualizaciones' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 760px; margin: 0 auto; padding: 24px; width: 100%; }
    .box { margin-top: 12px; padding: 28px; }
    .hero { display: flex; gap: 18px; align-items: center; margin-bottom: 22px; }
    .big { font-size: 34px; width: 64px; height: 64px; display: grid; place-items: center; border-radius: 18px; background: var(--accent-50); color: var(--accent); }
    .spin { animation: s 1s linear infinite; } @keyframes s { to { transform: rotate(360deg); } }
    .hero h2 { font-size: 22px; font-weight: 800; } .hero p { margin: 4px 0 0; color: var(--muted); }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
    .stats div { padding: 14px; border: 1px solid var(--border); border-radius: var(--radius-sm); display: flex; flex-direction: column; gap: 4px; }
    .stats small { color: var(--muted); font-size: 12px; } .stats strong { font-size: 17px; }
    .ok { color: var(--success); } .warn { color: var(--accent); }
    h3 { font-size: 15px; margin-bottom: 6px; } ul { margin: 0 0 22px; padding-left: 20px; color: var(--ink-2); line-height: 1.7; }
    .row { display: flex; justify-content: flex-end; }
  `],
})
export class ActualizarComponent implements OnInit {
  private api = inject(ApiService);
  private catalog = inject(CatalogService);
  private toast = inject(ToastService);

  readonly versionCliente = '0.3.0';
  info = signal<Version | null>(null);
  cargando = signal(false);

  async ngOnInit() { await this.consultar(); }

  private async consultar() {
    try { this.info.set(await this.api.get<Version>('system/version')); }
    catch (e) { this.toast.error(ApiService.message(e)); }
  }

  async sincronizar() {
    this.cargando.set(true);
    try {
      await Promise.all([this.consultar(), this.catalog.load(true)]);
      this.toast.ok('Módulos y permisos sincronizados con el servidor');
    } catch (e) {
      this.toast.error(ApiService.message(e));
    } finally {
      this.cargando.set(false);
    }
  }
}
