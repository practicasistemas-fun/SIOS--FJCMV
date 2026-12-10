const express = require('express');
const crud = require('./core/crud.service');
const { login, requireAuth, requireEntityAccess, canAccessModule } = require('./core/auth');
const { modules } = require('./catalog/modules');
const { pool } = require('./db/pool');
const pkg = require('../package.json');
const HttpError = require('./core/http-error');

const r = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).then((d) => res.json(d)).catch(next);

// ── Públicas
r.post('/auth/login', wrap((req) => login(req.body.usuario, req.body.password)));
r.get('/system/version', wrap(async () => ({
  version: pkg.version,
  nombre: 'FUNJCMV — Sistema de información',
  fecha: new Date().toISOString(),
  cambios: [
    '0.3.0 — Se retiran Hospitalización, Laboratorio, Radiología, Urgencias y Auditoría (la bitácora pasa a Administración). Presupuesto queda dentro de Inventarios. Agenda: asignar varias citas a un paciente en diferentes fechas.',
    '0.2.0 — Nueva imagen FUNJCMV. Talento Humano con contratación por nómina y OPS, liquidación de nómina y cuentas de cobro.',
    '0.1.0 — Versión inicial: 14 módulos operativos con CRUD, auditoría y reglas de negocio base.',
  ],
})));

// ── Protegidas
r.use(requireAuth);

r.get('/auth/me', wrap(async (req) => req.user));

/** Módulos y opciones visibles para el usuario (alimenta menús y formularios). */
r.get('/meta/modules', wrap(async (req) => modules.map((m) => ({
  key: m.key, nombre: m.nombre, icono: m.icono, color: m.color,
  permitido: canAccessModule(req.user, m.key),
  opciones: m.opciones.map((o) => ({
    key: o.key, nombre: o.nombre, icono: o.icono, grupo: o.grupo || null,
    readonly: !!o.readonly, inmutable: !!o.inmutable,
    campos: o.campos.map(({ name, label, type, required, options, ref, list, readonly, hint, default: def }) =>
      ({ name, label, type, required, options, ref, list, readonly, hint, default: def })),
  })),
}))));

/** Indicadores del tablero principal. */
r.get('/dashboard', wrap(async () => {
  const one = async (sql) => (await pool.query(sql))[0][0].v;
  return {
    pacientes: await one('SELECT COUNT(*) v FROM pacientes WHERE activo = 1'),
    citasHoy: await one('SELECT COUNT(*) v FROM citas WHERE fecha = CURDATE()'),
    citasProximas: await one("SELECT COUNT(*) v FROM citas WHERE fecha BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY) AND estado IN ('Asignada','Confirmada')"),
    facturadoMes: await one("SELECT COALESCE(SUM(total),0) v FROM facturas WHERE estado <> 'Anulada' AND DATE_FORMAT(fecha,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m')"),
    productosBajoStock: await one('SELECT COUNT(*) v FROM productos WHERE activo = 1 AND stock <= stock_minimo'),
    empleadosActivos: await one("SELECT COUNT(*) v FROM empleados WHERE estado <> 'Retirado'"),
    contratosOpsVigentes: await one("SELECT COUNT(*) v FROM contratos_ops WHERE estado = 'Vigente'"),
    medicamentosBajoStock: await one('SELECT COUNT(*) v FROM medicamentos WHERE activo = 1 AND stock <= stock_minimo'),
  };
}));

// ── Agenda: asignar varias citas a un mismo paciente en una sola operación
r.post('/citas/lote', (req, _res, next) => { req.params.entity = 'citas'; next(); }, requireEntityAccess, wrap(async (req) => {
  const { paciente_id, profesional_id, consultorio_id, tipo, motivo, estado, fechas } = req.body;
  if (!Array.isArray(fechas) || !fechas.length) throw new HttpError(400, 'Agregue al menos una fecha');
  if (fechas.length > 60) throw new HttpError(400, 'Máximo 60 citas por operación');
  const claves = fechas.map((f) => `${f.fecha} ${String(f.hora).slice(0, 5)}`);
  if (new Set(claves).size !== claves.length) throw new HttpError(400, 'Hay fechas y horas repetidas en la lista');
  const citas = fechas.map((f) => ({ paciente_id, profesional_id, consultorio_id, tipo, motivo, estado: estado || 'Asignada', fecha: f.fecha, hora: f.hora }));
  const creadas = await crud.createMany('citas', citas, req.user);
  return { creadas: creadas.length, citas: creadas };
}));

// ── CRUD genérico para todas las entidades del catálogo
r.get('/:entity/options', requireEntityAccess, wrap((req) => crud.options(req.params.entity, req.query.q)));
r.get('/:entity', requireEntityAccess, wrap((req) => crud.list(req.params.entity, req.query)));
r.get('/:entity/:id', requireEntityAccess, wrap((req) => crud.get(req.params.entity, req.params.id)));
r.post('/:entity', requireEntityAccess, wrap((req) => crud.create(req.params.entity, req.body, req.user)));
r.put('/:entity/:id', requireEntityAccess, wrap((req) => crud.update(req.params.entity, req.params.id, req.body, req.user)));
r.delete('/:entity/:id', requireEntityAccess, wrap((req) => crud.remove(req.params.entity, req.params.id, req.user)));

module.exports = r;
