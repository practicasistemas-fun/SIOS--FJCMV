import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { AuthService } from '../../core/auth.service';
import { ApiService } from '../../core/api.service';
import { ToastService } from '../../core/toast.service';
import { Modulo } from '../../core/models';

interface Dashboard {
  pacientes: number; citasHoy: number; urgenciasActivas: number;
  camasOcupadas: number; camasTotal: number; facturadoMes: number;
  productosBajoStock: number; medicamentosBajoStock: number;
  empleadosActivos: number; contratosOpsVigentes: number;
}

@Component({
  selector: 'app-home',
  imports: [CurrencyPipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  private catalog = inject(CatalogService);
  private api = inject(ApiService);
  private router = inject(Router);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  modulos = this.catalog.modulos;
  kpi = signal<Dashboard | null>(null);
  filtro = signal('');

  visibles = computed(() => {
    const f = this.filtro().toLowerCase().trim();
    if (!f) return this.modulos();
    return this.modulos().filter((m) =>
      m.nombre.toLowerCase().includes(f) || m.opciones.some((o) => o.nombre.toLowerCase().includes(f)));
  });

  saludo = (() => {
    const h = new Date().getHours();
    return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  })();

  async ngOnInit() {
    try { this.kpi.set(await this.api.get<Dashboard>('dashboard')); } catch { /* el tablero es opcional */ }
  }

  abrir(m: Modulo) {
    if (!m.permitido) { this.toast.info(`Su rol no tiene acceso a ${m.nombre}`); return; }
    this.router.navigate(['/m', m.key, m.opciones[0].key]);
  }

  actualizar() { this.router.navigate(['/actualizar']); }

  salir() {
    if (confirm('¿Desea cerrar la sesión?')) {
      this.catalog.clear();
      this.auth.logout();
    }
  }

  primerNombre() { return this.auth.user()?.nombre.split(' ')[0] ?? ''; }
}
