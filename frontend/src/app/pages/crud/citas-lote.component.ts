import { Component, OnInit, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { ToastService } from '../../core/toast.service';
import { OpcionSelect } from '../../core/models';

interface FilaFecha { fecha: string; hora: string; }
interface CitaPaciente { id: number; fecha: string; hora: string; estado: string; profesional_id__label?: string; }

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

/**
 * Asignar varias citas a un mismo paciente en diferentes fechas, en una sola operación.
 * Permite agregar fechas una por una o generar una serie (diaria, semanal, quincenal o mensual).
 */
@Component({
  selector: 'app-citas-lote',
  imports: [FormsModule],
  templateUrl: './citas-lote.component.html',
  styleUrl: './crud.component.css',
  styles: [`
    .sec { grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; margin-top: 6px; padding-top: 14px; border-top: 1px dashed var(--border);
           font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); }
    .sec .icon { font-size: 18px; color: var(--c, var(--primary)); }
    .serie { grid-column: 1 / -1; display: grid; grid-template-columns: 1.3fr 1fr 1.3fr .8fr; gap: 10px; align-items: end;
             padding: 12px; border-radius: var(--radius-sm); background: var(--primary-50); }
    .serie .field label { font-size: 11.5px; }
    .lista { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 6px; }
    .fila { display: grid; grid-template-columns: 34px 1fr 130px 56px 34px; gap: 8px; align-items: center; }
    .fila .n { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 700;
               background: var(--primary-50); color: var(--primary); }
    .fila .dia { font-size: 12px; color: var(--muted); text-transform: capitalize; }
    .fila.dup .input { border-color: var(--danger); background: var(--danger-50); }
    .vacio { grid-column: 1 / -1; padding: 18px; text-align: center; color: var(--muted); border: 1px dashed var(--border); border-radius: var(--radius-sm); }
    .agenda { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 6px; }
    .agenda .badge { height: 26px; }
    .agenda .badge.cancel { text-decoration: line-through; opacity: .6; }
    .serie .gen { justify-self: end; }
    .chk { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; cursor: pointer; }
    .chk input { accent-color: var(--primary); width: 16px; height: 16px; }
    @media (max-width: 700px) { .serie { grid-template-columns: 1fr 1fr; } }
  `],
})
export class CitasLoteComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  cerrar = output<void>();
  guardado = output<void>();

  pacientes = signal<OpcionSelect[]>([]);
  profesionales = signal<OpcionSelect[]>([]);
  consultorios = signal<OpcionSelect[]>([]);
  readonly tipos = ['Primera vez', 'Control', 'Procedimiento', 'Telemedicina'];

  form = { paciente_id: null as number | null, profesional_id: null as number | null, consultorio_id: null as number | null, tipo: 'Control', motivo: '' };
  fechas = signal<FilaFecha[]>([]);
  serie = { desde: iso(new Date()), hora: '08:00', frecuencia: '7', cantidad: 4, omitirDomingos: true };

  citasPaciente = signal<CitaPaciente[]>([]);
  guardando = signal(false);

  /** Índices de filas repetidas (misma fecha y hora) */
  repetidas = computed(() => {
    const vistos = new Map<string, number>();
    const dup = new Set<number>();
    this.fechas().forEach((f, i) => {
      const k = `${f.fecha} ${f.hora}`;
      if (vistos.has(k)) { dup.add(i); dup.add(vistos.get(k)!); } else vistos.set(k, i);
    });
    return dup;
  });

  async ngOnInit() {
    const [p, pr, c] = await Promise.all([
      this.api.options('pacientes'), this.api.options('profesionales'), this.api.options('consultorios'),
    ]).catch((e) => { this.toast.error(ApiService.message(e)); return [[], [], []]; });
    this.pacientes.set(p); this.profesionales.set(pr); this.consultorios.set(c);
    this.agregar();
  }

  async cambioPaciente() {
    this.citasPaciente.set([]);
    if (!this.form.paciente_id) return;
    try {
      const r = await this.api.list('citas', { paciente_id: this.form.paciente_id, sort: 'fecha', dir: 'desc', size: 30 });
      const hoy = iso(new Date());
      this.citasPaciente.set((r.data as CitaPaciente[]).filter((c) => c.fecha >= hoy).reverse());
    } catch { /* informativo */ }
  }

  agregar() {
    const ult = this.fechas().at(-1);
    let fecha = iso(new Date());
    if (ult?.fecha) { const d = new Date(ult.fecha + 'T00:00'); d.setDate(d.getDate() + 7); fecha = iso(d); }
    this.fechas.update((f) => [...f, { fecha, hora: ult?.hora ?? '08:00' }]);
  }

  quitar(i: number) { this.fechas.update((f) => f.filter((_, j) => j !== i)); }
  limpiar() { this.fechas.set([]); }

  actualizar(i: number, campo: keyof FilaFecha, valor: string) {
    this.fechas.update((f) => f.map((x, j) => (j === i ? { ...x, [campo]: valor } : x)));
  }

  generarSerie() {
    const n = Math.min(60, Math.max(1, Number(this.serie.cantidad) || 1));
    const nuevas: FilaFecha[] = [];
    const base = new Date(this.serie.desde + 'T00:00');
    for (let i = 0; i < n; i++) {
      const d = new Date(base);
      if (this.serie.frecuencia === 'mes') d.setMonth(base.getMonth() + i);
      else d.setDate(base.getDate() + i * Number(this.serie.frecuencia));
      if (this.serie.omitirDomingos && d.getDay() === 0) d.setDate(d.getDate() + 1);
      nuevas.push({ fecha: iso(d), hora: this.serie.hora });
    }
    // Reemplaza las filas vacías/por defecto y agrega la serie
    this.fechas.set(nuevas);
  }

  dia(fecha: string) { return fecha ? DIAS[new Date(fecha + 'T00:00').getDay()] : ''; }
  fechaTxt(f: string) { return f ? f.split('-').reverse().join('/') : ''; }

  valido() {
    return !!this.form.paciente_id && !!this.form.profesional_id && this.fechas().length > 0
      && this.fechas().every((f) => f.fecha && f.hora) && this.repetidas().size === 0;
  }

  async guardar() {
    if (!this.valido()) return;
    this.guardando.set(true);
    try {
      const r = await this.api.post<{ creadas: number }>('citas/lote', { ...this.form, fechas: this.fechas() });
      this.toast.ok(`Se asignaron ${r.creadas} cita${r.creadas === 1 ? '' : 's'} al paciente`);
      this.guardado.emit();
    } catch (e) {
      this.toast.error(ApiService.message(e));
    } finally {
      this.guardando.set(false);
    }
  }
}
