import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';

@Component({
  selector: 'app-module',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (mod(); as m) {
      <div class="layout" [style.--c]="m.color" [class.collapsed]="colapsado()">
        <aside class="side">
          <div class="side-head">
            <span class="ico"><span class="icon">{{ m.icono }}</span></span>
            <div class="t"><small>Módulo</small><strong>{{ m.nombre }}</strong></div>
            <button class="btn btn-ghost btn-icon tg" (click)="colapsado.set(!colapsado())" title="Contraer menú">
              <span class="icon">{{ colapsado() ? 'left_panel_open' : 'left_panel_close' }}</span>
            </button>
          </div>
          <nav>
            @for (o of m.opciones; track o.key; let i = $index) {
              @if (o.grupo && (i === 0 || o.grupo !== m.opciones[i - 1].grupo)) {
                <div class="grupo">{{ o.grupo }}</div>
              }
              <a [routerLink]="['/m', m.key, o.key]" routerLinkActive="active" [title]="o.nombre">
                <span class="icon">{{ o.icono }}</span><span class="lbl">{{ o.nombre }}</span>
              </a>
            }
          </nav>
          <a routerLink="/" class="back"><span class="icon">arrow_back</span><span class="lbl">Volver a módulos</span></a>
        </aside>
        <section class="content">
          @if (!m.permitido) {
            <div class="denied card"><span class="icon">lock</span><h3>Acceso restringido</h3><p>Su rol no tiene permisos para este módulo.</p></div>
          } @else {
            <router-outlet />
          }
        </section>
      </div>
    } @else {
      <div class="denied"><h3>Módulo no encontrado</h3><a class="btn" routerLink="/">Volver</a></div>
    }
  `,
  styles: [`
    :host { flex: 1; display: flex; }
    .layout { flex: 1; display: grid; grid-template-columns: 264px 1fr; transition: grid-template-columns .2s; }
    .layout.collapsed { grid-template-columns: 72px 1fr; }
    .side { position: sticky; top: 76px; height: calc(100vh - 76px); display: flex; flex-direction: column;
            background: var(--surface); border-right: 1px solid var(--border); padding: 14px 12px; overflow-y: auto; }
    .side-head { display: flex; align-items: center; gap: 10px; padding: 6px 6px 14px; border-bottom: 1px solid var(--border); margin-bottom: 10px; }
    .ico { flex: none; width: 40px; height: 40px; border-radius: 11px; display: grid; place-items: center; color: #fff; background: var(--c); }
    .t { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.2; }
    .t small { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; font-weight: 600; }
    .t strong { font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
    nav a, .back { display: flex; align-items: center; gap: 11px; padding: 9px 12px; border-radius: 10px; color: var(--ink-2);
                   font-weight: 500; font-size: 13.5px; transition: .12s; white-space: nowrap; }
    nav a .icon, .back .icon { font-size: 20px; color: var(--muted); }
    nav a:hover, .back:hover { background: #F1F5F9; }
    nav a.active { background: color-mix(in srgb, var(--c) 11%, white); color: var(--c); font-weight: 700; }
    nav a.active .icon { color: var(--c); font-variation-settings: 'FILL' 1; }
    .grupo { margin: 12px 12px 4px; font-size: 10.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
    .grupo:first-child { margin-top: 2px; }
    .collapsed .grupo { height: 1px; margin: 8px 10px; background: var(--border); font-size: 0; }
    .back { margin-top: 10px; border-top: 1px solid var(--border); border-radius: 0; padding-top: 14px; }
    .collapsed .lbl, .collapsed .t { display: none; }
    .collapsed .side-head { flex-direction: column; }
    .collapsed nav a, .collapsed .back { justify-content: center; padding: 10px; }
    .content { min-width: 0; padding: 24px; }
    .denied { margin: 60px auto; max-width: 420px; padding: 32px; text-align: center; color: var(--muted); }
    .denied .icon { font-size: 40px; color: var(--c, var(--muted)); }
    .denied h3 { color: var(--ink); margin: 10px 0 6px; }
    @media (max-width: 800px) { .layout, .layout.collapsed { grid-template-columns: 1fr; } .side { position: static; height: auto; } }
  `],
})
export class ModuleComponent {
  private catalog = inject(CatalogService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  modulo = input.required<string>();
  colapsado = signal(false);
  mod = computed(() => this.catalog.modulo(this.modulo()));

  constructor() {
    // Si se entra a /m/:modulo sin opción, abrir la primera
    effect(() => {
      const m = this.mod();
      if (m && !this.route.firstChild) {
        this.router.navigate(['/m', m.key, m.opciones[0].key], { replaceUrl: true });
      }
    });
  }
}
