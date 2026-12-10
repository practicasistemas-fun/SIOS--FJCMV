/**
 * REGLAS DE NEGOCIO por entidad.
 * Cada entidad puede definir:
 *   beforeSave(data, { conn, isCreate, prev, user })  → modificar/validar antes de guardar
 *   afterSave(row,  { conn, isCreate, prev, user })   → efectos secundarios (stock, totales…)
 *   afterDelete(prev, { conn, user })
 * Todo corre dentro de la misma transacción: si algo falla, se revierte.
 */
const bcrypt = require('bcryptjs');
const HttpError = require('../core/http-error');

const n = (v) => Number(v || 0);
const redondear = (v) => Math.round(v);

/** Lee un parámetro numérico de la tabla `parametros` (Administración → Parámetros). */
async function param(conn, clave, porDefecto) {
  const [[r]] = await conn.query('SELECT valor FROM parametros WHERE clave = ?', [clave]);
  const v = r ? Number(String(r.valor).replace(/[^0-9.]/g, '')) : NaN;
  return Number.isFinite(v) && v > 0 ? v : porDefecto;
}

/** Recalcula el total de una factura a partir de su detalle. */
async function recalcularFactura(conn, facturaId) {
  await conn.query(
    `UPDATE facturas f SET
       subtotal = (SELECT COALESCE(SUM(valor_total),0) FROM factura_detalle d WHERE d.factura_id = f.id),
       total = subtotal - COALESCE(copago,0) - COALESCE(descuento,0)
     WHERE f.id = ?`, [facturaId]);
}

async function recalcularComprobante(conn, id) {
  await conn.query(
    `UPDATE comprobantes c SET
       total_debito  = (SELECT COALESCE(SUM(debito),0)  FROM movimientos_contables m WHERE m.comprobante_id = c.id),
       total_credito = (SELECT COALESCE(SUM(credito),0) FROM movimientos_contables m WHERE m.comprobante_id = c.id)
     WHERE c.id = ?`, [id]);
}

async function moverStock(conn, tabla, id, delta) {
  const [r] = await conn.query(`SELECT stock FROM \`${tabla}\` WHERE id = ? FOR UPDATE`, [id]);
  if (!r.length) throw new HttpError(400, 'Producto no encontrado');
  if (n(r[0].stock) + delta < 0) throw new HttpError(400, `Stock insuficiente (disponible: ${r[0].stock})`);
  await conn.query(`UPDATE \`${tabla}\` SET stock = stock + ? WHERE id = ?`, [delta, id]);
}

module.exports = {
  // ── Administración
  usuarios: {
    async beforeSave(data, { isCreate }) {
      if (isCreate && !data.password) throw new HttpError(400, 'La contraseña es obligatoria');
      if (data.password) {
        if (data.password.length < 8) throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres');
        data.password = await bcrypt.hash(data.password, 10);
      }
    },
  },

  // ── Facturación
  facturas: {
    async afterSave(row, { conn }) { await recalcularFactura(conn, row.id); },
  },
  factura_detalle: {
    async beforeSave(data, { prev }) {
      const cant = data.cantidad ?? prev?.cantidad;
      const vu = data.valor_unitario ?? prev?.valor_unitario;
      data.valor_total = n(cant) * n(vu);
    },
    async afterSave(row, { conn, prev }) {
      await recalcularFactura(conn, row.factura_id);
      if (prev && prev.factura_id !== row.factura_id) await recalcularFactura(conn, prev.factura_id);
    },
    async afterDelete(prev, { conn }) { await recalcularFactura(conn, prev.factura_id); },
  },

  // ── Contabilidad
  movimientos_contables: {
    async beforeSave(data) {
      if (n(data.debito) > 0 && n(data.credito) > 0) throw new HttpError(400, 'Un movimiento no puede tener débito y crédito a la vez');
    },
    async afterSave(row, { conn }) { await recalcularComprobante(conn, row.comprobante_id); },
    async afterDelete(prev, { conn }) { await recalcularComprobante(conn, prev.comprobante_id); },
  },

  // ── Inventarios (kardex)
  movimientos_inventario: {
    async afterSave(row, { conn }) {
      const signo = ['Entrada', 'Ajuste +'].includes(row.tipo) ? 1 : -1;
      await moverStock(conn, 'productos', row.producto_id, signo * n(row.cantidad));
    },
  },

  // ── Farmacia
  dispensaciones: {
    async afterSave(row, { conn }) { await moverStock(conn, 'medicamentos', row.medicamento_id, -n(row.cantidad)); },
  },
  devoluciones_farmacia: {
    async afterSave(row, { conn }) { await moverStock(conn, 'medicamentos', row.medicamento_id, n(row.cantidad)); },
  },

  // ── Recursos humanos
  // ── Talento humano: contratación por nómina
  contratos_laborales: {
    async beforeSave(data, { conn, prev }) {
      const d = { ...prev, ...data };
      if (d.tipo === 'Término fijo' && !d.fecha_fin) throw new HttpError(400, 'El contrato a término fijo requiere fecha de terminación');
      if (d.fecha_fin && d.fecha_fin < d.fecha_inicio) throw new HttpError(400, 'La fecha de terminación no puede ser anterior al inicio');
      const smmlv = await param(conn, 'nomina.smmlv', 1750905);
      if (d.tipo !== 'Aprendizaje' && n(d.salario) < smmlv) throw new HttpError(400, `El salario no puede ser inferior al SMMLV ($${smmlv.toLocaleString('es-CO')})`);
      data.auxilio_transporte = n(d.salario) <= 2 * smmlv ? 1 : 0;
    },
  },

  // ── Talento humano: liquidación de nómina
  nominas: {
    async beforeSave(data, { conn, prev }) {
      const d = { ...prev, ...data };
      const [[c]] = await conn.query('SELECT empleado_id, salario, auxilio_transporte, estado FROM contratos_laborales WHERE id = ?', [d.contrato_id]);
      if (!c) throw new HttpError(400, 'Contrato no encontrado');
      if (!['Vigente', 'Terminado'].includes(c.estado)) throw new HttpError(400, `El contrato está "${c.estado}"; debe estar vigente para liquidar nómina`);
      const smmlv = await param(conn, 'nomina.smmlv', 1750905);
      const auxilio = await param(conn, 'nomina.auxilio_transporte', 249095);
      const pSalud = await param(conn, 'nomina.salud_empleado', 4) / 100;
      const pPension = await param(conn, 'nomina.pension_empleado', 4) / 100;
      const dias = Math.min(30, Math.max(0, n(d.dias_laborados)));

      data.empleado_id = c.empleado_id;
      data.salario_basico = redondear(n(c.salario) / 30 * dias);
      data.auxilio_transporte = c.auxilio_transporte ? redondear(auxilio / 30 * dias) : 0;
      const ibc = data.salario_basico + n(d.horas_extra) + n(d.recargos);   // base de aportes (sin auxilio ni bonificaciones no salariales)
      data.total_devengado = ibc + data.auxilio_transporte + n(d.bonificaciones);
      data.salud = redondear(ibc * pSalud);
      data.pension = redondear(ibc * pPension);
      data.fondo_solidaridad = n(c.salario) >= 4 * smmlv ? redondear(ibc * 0.01) : 0;
      data.total_deducciones = data.salud + data.pension + data.fondo_solidaridad + n(d.otras_deducciones);
      data.neto = data.total_devengado - data.total_deducciones;
    },
  },

  // ── Talento humano: contratación OPS
  contratos_ops: {
    async beforeSave(data, { prev }) {
      const d = { ...prev, ...data };
      if (d.fecha_fin < d.fecha_inicio) throw new HttpError(400, 'La fecha de terminación no puede ser anterior al inicio');
      // Plazo en meses comerciales (30 días): 01-feb a 30-nov = 10 meses
      const [y1, m1, d1] = String(d.fecha_inicio).split('-').map(Number);
      const [y2, m2, d2] = String(d.fecha_fin).split('-').map(Number);
      const meses = (y2 - y1) * 12 + (m2 - m1) + (Math.min(d2, 30) - Math.min(d1, 30) + 1) / 30;
      data.plazo_meses = Math.round(meses * 10) / 10;
      if (n(d.valor_mensual) > n(d.valor_total)) throw new HttpError(400, 'Los honorarios mensuales no pueden superar el valor total');
    },
  },
  cuentas_cobro_ops: {
    async beforeSave(data, { conn, prev }) {
      const d = { ...prev, ...data };
      const [[c]] = await conn.query('SELECT contratista_id, estado, riesgo_arl, valor_total FROM contratos_ops WHERE id = ?', [d.contrato_ops_id]);
      if (!c) throw new HttpError(400, 'Contrato OPS no encontrado');
      if (!['Vigente', 'Terminado'].includes(c.estado)) throw new HttpError(400, `El contrato OPS está "${c.estado}"; debe estar vigente`);
      const smmlv = await param(conn, 'nomina.smmlv', 1750905);
      const pIbc = await param(conn, 'ops.ibc_porcentaje', 40) / 100;
      const tarifasArl = { I: 0.00522, II: 0.01044, III: 0.02436, IV: 0.0435, V: 0.0696 };

      data.contratista_id = c.contratista_id;
      // IBC: 40% del valor mensual, mínimo 1 SMMLV y máximo 25 SMMLV
      data.ibc = redondear(Math.min(25 * smmlv, Math.max(smmlv, n(d.valor_cobrado) * pIbc)));
      data.aporte_salud = redondear(data.ibc * (await param(conn, 'ops.salud', 12.5)) / 100);
      data.aporte_pension = redondear(data.ibc * (await param(conn, 'ops.pension', 16)) / 100);
      data.aporte_arl = redondear(data.ibc * (tarifasArl[c.riesgo_arl] || tarifasArl.I));
      data.valor_neto = n(d.valor_cobrado) - n(d.retencion_fuente) - n(d.otros_descuentos);

      // Control: lo cobrado no puede exceder el valor del contrato
      const [[{ cobrado }]] = await conn.query(
        "SELECT COALESCE(SUM(valor_cobrado),0) cobrado FROM cuentas_cobro_ops WHERE contrato_ops_id = ? AND estado <> 'Rechazada' AND id <> ?",
        [d.contrato_ops_id, prev?.id || 0]);
      if (n(cobrado) + n(d.valor_cobrado) > n(c.valor_total)) {
        throw new HttpError(400, `La cuenta supera el saldo del contrato (saldo: $${(n(c.valor_total) - n(cobrado)).toLocaleString('es-CO')})`);
      }
    },
  },

  // ── Presupuestos
  apropiaciones: {
    async beforeSave(data, { prev }) {
      data.valor_definitivo = n(data.valor_inicial ?? prev?.valor_inicial)
        + n(data.adiciones ?? prev?.adiciones) - n(data.reducciones ?? prev?.reducciones);
    },
  },
  traslados_presupuestales: {
    async beforeSave(data) {
      if (data.rubro_origen_id && data.rubro_origen_id === data.rubro_destino_id) throw new HttpError(400, 'El rubro origen y destino deben ser diferentes');
    },
  },

  // ── Hospitalización (censo de camas)
  ingresos_hospitalarios: {
    async beforeSave(data, { conn, isCreate, prev }) {
      if (data.cama_id && (isCreate || data.cama_id !== prev?.cama_id)) {
        const [[c]] = await conn.query('SELECT estado FROM camas WHERE id = ? FOR UPDATE', [data.cama_id]);
        if (c && c.estado !== 'Disponible') throw new HttpError(400, `La cama no está disponible (estado: ${c.estado})`);
      }
    },
    async afterSave(row, { conn, prev }) {
      if (prev && prev.cama_id !== row.cama_id) await conn.query("UPDATE camas SET estado='Disponible' WHERE id=?", [prev.cama_id]);
      const estadoCama = row.estado === 'Hospitalizado' ? 'Ocupada' : 'Disponible';
      await conn.query('UPDATE camas SET estado=? WHERE id=?', [estadoCama, row.cama_id]);
    },
    async afterDelete(prev, { conn }) { await conn.query("UPDATE camas SET estado='Disponible' WHERE id=?", [prev.cama_id]); },
  },
  egresos_hospitalarios: {
    async afterSave(row, { conn }) {
      await conn.query("UPDATE ingresos_hospitalarios SET estado='Egresado' WHERE id=?", [row.ingreso_id]);
      await conn.query("UPDATE camas c JOIN ingresos_hospitalarios i ON i.cama_id=c.id SET c.estado='Disponible' WHERE i.id=?", [row.ingreso_id]);
    },
  },

  // ── Urgencias
  egresos_urgencias: {
    async afterSave(row, { conn }) {
      const estado = { Alta: 'Alta', 'Hospitalización': 'Hospitalizado', 'Remisión': 'Remitido' }[row.tipo_egreso] || 'Alta';
      await conn.query('UPDATE atenciones_urgencias SET estado=? WHERE id=?', [estado, row.atencion_id]);
    },
  },
};
