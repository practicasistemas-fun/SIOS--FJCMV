import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { Campo, OpcionSelect } from '../../core/models';
import { CitasLoteComponent } from './citas-lote.component';

type Fila = Record<string, any>;

/**
 * Pantalla CRUD genérica: tabla con búsqueda, orden y paginación + formulario
 * dinámico. Se construye con los metadatos que envía el backend, por lo que
 * sirve para todas las opciones de todos los módulos.
 */
@Component({
  selector: 'app-crud',
  imports: [FormsModule, CurrencyPipe, DecimalPipe, CitasLoteComponent],
  templateUrl: './crud.component.html',
  styleUrl: './crud.component.css',
})
export class CrudComponent {
  private api = inject(ApiService);
  private catalog = inject(CatalogService);
  private toast = inject(ToastService);

  entidad = input.required<string>();
  opcion = computed(() => this.catalog.opcion(this.entidad()));
  columnas = computed(() => (this.opcion()?.campos ?? []).filter((c) => c.list && c.type !== 'password'));
  campos = computed(() => this.opcion()?.campos ?? []);
  puedeEditar = computed(() => !this.opcion()?.readonly && !this.opcion()?.inmutable);
  puedeCrear = computed(() => !this.opcion()?.readonly);
  modulosDisponibles = computed(() => this.catalog.modulos().map((m) => ({ key: m.key, nombre: m.nombre })));

  // Listado
  filas = signal<Fila[]>([]);
  total = signal(0);
  pagina = signal(1);
  tamano = 15;
  busqueda = signal('');
  orden = signal<{ campo: string; dir: 'asc' | 'desc' }>({ campo: 'id', dir: 'desc' });
  cargando = signal(false);
  totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.tamano)));

  // Formulario
  abierto = signal(false);
  editandoId = signal<number | null>(null);
  form: Fila = {};
  refOpciones = signal<Record<string, OpcionSelect[] | undefined>>({});
  guardando = signal(false);
  aEliminar = signal<Fila | null>(null);
  detalle = signal<Fila | null>(null);
  loteCitas = signal(false);
  esCitas = computed(() => this.entidad() === 'citas');

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      this.entidad(); // al cambiar de opción, reiniciar
      untracked(() => {
        this.pagina.set(1);
        this.busqueda.set('');
        this.orden.set({ campo: 'id', dir: 'desc' });
        this.cerrarForm();
        this.loteCitas.set(false);
        this.cargar();
      });
    });
  }

  async cargar() {
    if (!this.opcion()) return;
    this.cargando.set(true);
    try {
      const r = await this.api.list(this.entidad(), {
        page: this.pagina(), size: this.tamano, q: this.busqueda(),
        sort: this.orden().campo, dir: this.orden().dir,
      });
      this.filas.set(r.data);
      this.total.set(r.total);
    } catch (e) {
      this.toast.error(ApiService.message(e));
      this.filas.set([]);
      this.total.set(0);
    } finally {
      this.cargando.set(false);
    }
  }

  buscar(v: string) {
    this.busqueda.set(v);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { this.pagina.set(1); this.cargar(); }, 350);
  }

  ordenar(c: Campo) {
    const o = this.orden();
    this.orden.set({ campo: c.name, dir: o.campo === c.name && o.dir === 'asc' ? 'desc' : 'asc' });
    this.cargar();
  }

  irA(p: number) {
    if (p < 1 || p > this.totalPaginas()) return;
    this.pagina.set(p);
    this.cargar();
  }

  // ───────── Formulario
  async nuevo() {
    this.form = {};
    const hoy = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const fecha = `${hoy.getFullYear()}-${pad(hoy.getMonth() + 1)}-${pad(hoy.getDate())}`;
    for (const c of this.campos()) {
      const esFechaDeHoy = c.required && !c.name.includes('nacimiento');
      this.form[c.name] = null;
      if (c.default !== undefined && c.default !== null) this.form[c.name] = c.type === 'bool' ? !!c.default : c.default;
      else if (c.type === 'bool') this.form[c.name] = false;
      else if (esFechaDeHoy && c.type === 'date') this.form[c.name] = fecha;
      else if (esFechaDeHoy && c.type === 'datetime') this.form[c.name] = `${fecha}T${pad(hoy.getHours())}:${pad(hoy.getMinutes())}`;
      else if (c.type === 'modules') this.form[c.name] = [];
    }
    this.editandoId.set(null);
    this.abierto.set(true);
    await this.cargarRefs();
  }

  async editar(f: Fila) {
    this.form = {};
    for (const c of this.campos()) {
      const v = f[c.name];
      switch (c.type) {
        case 'datetime': this.form[c.name] = v ? String(v).replace(' ', 'T').slice(0, 16) : null; break;
        case 'time': this.form[c.name] = v ? String(v).slice(0, 5) : null; break;
        case 'bool': this.form[c.name] = !!v; break;
        case 'password': this.form[c.name] = ''; break;
        case 'modules': this.form[c.name] = v ? String(v).split(',').map((s) => s.trim()) : []; break;
        default: this.form[c.name] = v;
      }
    }
    this.editandoId.set(f['id']);
    this.abierto.set(true);
    await this.cargarRefs();
  }

  cerrarForm() { this.abierto.set(false); this.editandoId.set(null); }

  private async cargarRefs() {
    const refs = this.campos().filter((c) => c.type === 'ref');
    const res: Record<string, OpcionSelect[]> = {};
    await Promise.all(refs.map(async (c) => {
      try { res[c.name] = await this.api.options(c.ref!); } catch { res[c.name] = []; }
    }));
    this.refOpciones.set(res);
  }

  toggleModulo(campo: string, key: string, on: boolean) {
    const actual: string[] = this.form[campo] ?? [];
    if (key === '*') { this.form[campo] = on ? ['*'] : []; return; }
    const sinTodos = actual.filter((k) => k !== '*');
    this.form[campo] = on ? [...sinTodos, key] : sinTodos.filter((k) => k !== key);
  }

  async guardar() {
    const body: Fila = {};
    for (const c of this.campos()) {
      if (c.readonly) continue;
      let v = this.form[c.name];
      if (c.type === 'modules') v = (v ?? []).join(',');
      if (c.type === 'password' && !v) continue;
      body[c.name] = v ?? null;
    }
    this.guardando.set(true);
    try {
      const id = this.editandoId();
      if (id) await this.api.update(this.entidad(), id, body);
      else await this.api.create(this.entidad(), body);
      this.toast.ok(id ? 'Registro actualizado' : 'Registro creado');
      this.cerrarForm();
      this.cargar();
    } catch (e) {
      this.toast.error(ApiService.message(e));
    } finally {
      this.guardando.set(false);
    }
  }

  async confirmarEliminar() {
    const f = this.aEliminar();
    if (!f) return;
    try {
      await this.api.remove(this.entidad(), f['id']);
      this.toast.ok('Registro eliminado');
      this.aEliminar.set(null);
      this.cargar();
    } catch (e) {
      this.toast.error(ApiService.message(e));
      this.aEliminar.set(null);
    }
  }

  // ───────── Exportar
  async exportarCsv() {
    try {
      const r = await this.api.list(this.entidad(), { page: 1, size: 200, q: this.busqueda(), sort: this.orden().campo, dir: this.orden().dir });
      const cols = this.campos().filter((c) => c.type !== 'password');
      const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [
        ['ID', ...cols.map((c) => c.label)].map(esc).join(';'),
        ...r.data.map((f) => [f['id'], ...cols.map((c) => (c.type === 'ref' ? f[c.name + '__label'] : f[c.name]))].map(esc).join(';')),
      ];
      const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${this.entidad()}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) {
      this.toast.error(ApiService.message(e));
    }
  }

  // ───────── Presentación
  fecha(v: string | null): string {
    if (!v) return '—';
    const [d, t] = String(v).split(' ');
    const [y, m, dd] = d.split('-');
    return `${dd}/${m}/${y}${t ? ' ' + t.slice(0, 5) : ''}`;
  }

  claseEstado(v: string): string {
    const s = (v || '').toLowerCase();
    if (/(activo|vigente|pagad|atendid|disponible|operativo|final|validad|entregad|cerrad|contabilizad|conciliad|alta|dispensada$|realizad|confirmad|levantad|recibida$)/.test(s)) return 'ok';
    if (/(anulad|cancelad|fallecid|rechazad|fuera|vencid|retirad|inasist|i$)/.test(s)) return 'bad';
    if (/(pendiente|borrador|solicitad|asignad|mantenimiento|observaci|en |preliminar|parcial|abierto|reservad|ii$)/.test(s)) return 'warn';
    return 'neutral';
  }

  inputType(c: Campo): string {
    return ({ int: 'number', decimal: 'number', money: 'number', date: 'date', datetime: 'datetime-local',
      time: 'time', email: 'email', password: 'password' } as Record<string, string>)[c.type] ?? 'text';
  }

  ancho(c: Campo): boolean { return c.type === 'text' || c.type === 'modules'; }

  verDetalle(f: Fila) { this.detalle.set(f); }

  valorDetalle(f: Fila, c: Campo): string {
    const v = f[c.name];
    if (c.type === 'ref') return f[c.name + '__label'] ?? '—';
    if (c.type === 'bool') return v ? 'Sí' : 'No';
    if (c.type === 'date' || c.type === 'datetime') return this.fecha(v);
    if (c.type === 'money') return v == null ? '—' : '$ ' + Number(v).toLocaleString('es-CO');
    return v === null || v === undefined || v === '' ? '—' : String(v);
  }
}
