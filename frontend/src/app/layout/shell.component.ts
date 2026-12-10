import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { CatalogService } from '../core/catalog.service';
import { ToastService } from '../core/toast.service';
import { ApiService } from '../core/api.service';
import { LogoComponent } from '../shared/logo.component';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, LogoComponent],
  template: `
    <header class="top">
      <a routerLink="/" class="brand" title="Inicio"><app-logo [height]="60" /></a>
      <nav class="quick">
        <a routerLink="/" class="btn btn-ghost nav"><span class="icon">apps</span> Módulos</a>
      </nav>
      <div class="spacer"></div>
      @if (auth.user(); as u) {
        <div class="user">
          <div class="avatar">{{ iniciales(u.nombre) }}</div>
          <div class="who">
            <strong>{{ u.nombre }}</strong>
            <small>{{ u.rol }}{{ u.sede ? ' · ' + u.sede : '' }}</small>
          </div>
          <button class="btn btn-ghost btn-icon nav" title="Salir" (click)="salir()">
            <span class="icon">logout</span>
          </button>
        </div>
      }
    </header>
    <main class="main">
      @if (listo()) { <router-outlet /> }
      @else { <div class="loading"><span class="spinner"></span> Cargando módulos…</div> }
    </main>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; min-height: 100vh; }
    .top { position: sticky; top: 0; z-index: 50; display: flex; align-items: center; gap: 20px; height: 76px; padding: 0 24px;
           background: #fff; color: var(--ink); box-shadow: 0 2px 14px rgba(0, 40, 160, .08); }
    .top::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--brand-gradient); }
    .brand { display: flex; align-items: center; }
    .spacer { flex: 1; }
    .nav { color: var(--primary); } .nav:hover { background: var(--primary-50); }
    .user { display: flex; align-items: center; gap: 10px; }
    .avatar { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 13px;
              background: linear-gradient(135deg, var(--sky), var(--purple)); color: #fff; }
    .who { display: flex; flex-direction: column; line-height: 1.2; }
    .who strong { font-size: 13.5px; color: var(--primary-900); } .who small { font-size: 11.5px; color: var(--muted); }
    .main { flex: 1; display: flex; flex-direction: column; }
    .loading { margin: auto; display: flex; gap: 12px; align-items: center; color: var(--muted); font-weight: 500; }
    .spinner { width: 20px; height: 20px; border: 3px solid var(--primary-100); border-top-color: var(--primary); border-radius: 50%; animation: s 1s linear infinite; }
    @keyframes s { to { transform: rotate(360deg); } }
    @media (max-width: 700px) { .who, .quick { display: none; } }
  `],
})
export class ShellComponent implements OnInit {
  auth = inject(AuthService);
  private catalog = inject(CatalogService);
  private toast = inject(ToastService);
  listo = signal(false);

  async ngOnInit() {
    try {
      await this.catalog.load();
      this.listo.set(true);
    } catch (e) {
      this.toast.error(ApiService.message(e));
    }
  }

  iniciales(n: string) {
    return n.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }

  salir() {
    this.catalog.clear();
    this.auth.logout();
  }
}
