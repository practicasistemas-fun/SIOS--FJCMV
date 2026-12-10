/**
 * Servicio CRUD genérico. Construye SQL seguro (columnas en lista blanca,
 * valores parametrizados) a partir de la definición de la entidad.
 */
const { pool, withTransaction } = require('../db/pool');
const { entities } = require('../catalog/modules');
const hooks = require('../hooks');
const HttpError = require('./http-error');

const q = (id) => `\`${id}\``;

function getEntity(key) {
  const e = entities[key];
  if (!e) throw new HttpError(404, `Entidad '${key}' no existe`);
  return e;
}

/** Expresión SQL para el texto visible de un registro (usado en selects y tablas). */
function displaySql(e, alias) {
  const d = Array.isArray(e.display) ? e.display : [e.display || 'id'];
  if (d.length === 1) return `CAST(${alias}.${q(d[0])} AS CHAR)`;
  return `CONCAT_WS(' ', ${d.map((c) => `${alias}.${q(c)}`).join(', ')})`;
}

/** SELECT base con LEFT JOIN para mostrar la etiqueta de cada referencia. */
function baseSelect(e) {
  const cols = ['t.`id`', 't.`created_at`', 't.`updated_at`'];
  const joins = [];
  e.campos.forEach((c, i) => {
    if (c.type === 'password') return;
    cols.push(`t.${q(c.name)}`);
    if (c.type === 'ref') {
      const r = entities[c.ref];
      const a = `r${i}`;
      joins.push(`LEFT JOIN ${q(r.tabla)} ${a} ON ${a}.id = t.${q(c.name)}`);
      cols.push(`${displaySql(r, a)} AS ${q(c.name + '__label')}`);
    }
  });
  return `SELECT ${cols.join(', ')} FROM ${q(e.tabla)} t ${joins.join(' ')}`;
}

/** Filtra y normaliza el cuerpo recibido según la definición. */
function sanitize(e, body, isCreate) {
  const data = {};
  const errors = [];
  for (const c of e.campos) {
    if (c.readonly) continue;
    if (!(c.name in body)) {
      if (isCreate && c.required && c.default === undefined) errors.push(`${c.label} es obligatorio`);
      continue;
    }
    let v = body[c.name];
    if (typeof v === 'string') v = v.trim();
    if (v === '' || v === undefined) v = null;
    if (c.type === 'password' && v === null) continue;          // no cambiar contraseña si viene vacía
    if (c.type === 'bool') v = v ? 1 : 0;
    if (['int', 'ref'].includes(c.type) && v !== null) v = parseInt(v, 10);
    if (['decimal', 'money'].includes(c.type) && v !== null) v = Number(v);
    if (typeof v === 'number' && Number.isNaN(v)) errors.push(`${c.label} debe ser numérico`);
    if (c.type === 'enum' && v !== null && !c.options.includes(v)) errors.push(`${c.label}: valor no permitido`);
    if (c.type === 'datetime' && typeof v === 'string') v = v.replace('T', ' ');
    if (c.required && v === null) errors.push(`${c.label} es obligatorio`);
    data[c.name] = v;
  }
  if (errors.length) throw new HttpError(400, errors.join('. '));
  return data;
}

async function audit(conn, user, accion, entidad, id, detalle) {
  await conn.query(
    'INSERT INTO auditoria_log (fecha, usuario, accion, entidad, registro_id, detalle, ip) VALUES (NOW(), ?, ?, ?, ?, ?, ?)',
    [user?.usuario || 'sistema', accion, entidad, id, detalle ? JSON.stringify(detalle).slice(0, 5000) : null, user?.ip || null],
  );
}

async function list(key, { page = 1, size = 20, q: search, sort, dir, ...filters }) {
  const e = getEntity(key);
  page = Math.max(1, parseInt(page, 10) || 1);
  size = Math.min(200, Math.max(1, parseInt(size, 10) || 20));
  const where = [];
  const params = [];

  if (search) {
    const fields = e.campos.filter((c) => c.search).map((c) => `t.${q(c.name)} LIKE ?`);
    if (fields.length) {
      where.push(`(${fields.join(' OR ')} OR t.id = ?)`);
      e.campos.filter((c) => c.search).forEach(() => params.push(`%${search}%`));
      params.push(Number(search) || 0);
    }
  }
  // Filtros exactos: ?paciente_id=3&estado=Activa
  for (const [k, v] of Object.entries(filters)) {
    if (e.campos.some((c) => c.name === k && c.type !== 'password')) {
      where.push(`t.${q(k)} = ?`);
      params.push(v);
    }
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sortCol = e.campos.some((c) => c.name === sort) ? `t.${q(sort)}` : 't.`id`';
  const sortDir = String(dir).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) total FROM ${q(e.tabla)} t ${whereSql}`, params);
  const [rows] = await pool.query(
    `${baseSelect(e)} ${whereSql} ORDER BY ${sortCol} ${sortDir} LIMIT ? OFFSET ?`,
    [...params, size, (page - 1) * size],
  );
  return { data: rows, total, page, size };
}

async function get(key, id, conn = pool) {
  const e = getEntity(key);
  const [rows] = await conn.query(`${baseSelect(e)} WHERE t.id = ?`, [id]);
  if (!rows.length) throw new HttpError(404, 'Registro no encontrado');
  return rows[0];
}

async function options(key, search) {
  const e = getEntity(key);
  const label = displaySql(e, 't');
  const params = [];
  let where = '';
  if (search) { where = `WHERE ${label} LIKE ?`; params.push(`%${search}%`); }
  const [rows] = await pool.query(`SELECT t.id, ${label} AS label FROM ${q(e.tabla)} t ${where} ORDER BY label LIMIT 50`, params);
  return rows;
}

function assertWritable(e, op) {
  if (e.readonly) throw new HttpError(403, `${e.nombre} es de solo lectura`);
  if (e.inmutable && op !== 'create') throw new HttpError(403, `${e.nombre} no se puede modificar ni eliminar; registre un movimiento contrario`);
}

/** Crea un registro usando una conexión/transacción ya abierta. */
async function createWithConn(conn, key, body, user) {
  const e = getEntity(key);
  assertWritable(e, 'create');
  const h = hooks[key] || {};
  {
    const data = sanitize(e, body, true);
    if (h.beforeSave) await h.beforeSave(data, { conn, isCreate: true, user });
    const cols = Object.keys(data);
    const [r] = await conn.query(
      `INSERT INTO ${q(e.tabla)} (${cols.map(q).join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
      cols.map((c) => data[c]),
    );
    const row = await get(key, r.insertId, conn);
    if (h.afterSave) await h.afterSave(row, { conn, isCreate: true, user });
    await audit(conn, user, 'CREAR', key, r.insertId, data.password ? { ...data, password: '***' } : data);
    return row;
  }
}

async function create(key, body, user) {
  return withTransaction((conn) => createWithConn(conn, key, body, user));
}

/** Crea varios registros en una sola transacción: si uno falla, no se guarda ninguno. */
async function createMany(key, bodies, user) {
  return withTransaction(async (conn) => {
    const rows = [];
    for (const [i, b] of bodies.entries()) {
      try { rows.push(await createWithConn(conn, key, b, user)); } catch (e) {
        if (bodies.length > 1 && e.status) e.message = `Fila ${i + 1}: ${e.message}`;
        throw e;
      }
    }
    return rows;
  });
}

async function update(key, id, body, user) {
  const e = getEntity(key);
  assertWritable(e, 'update');
  const h = hooks[key] || {};
  return withTransaction(async (conn) => {
    const prev = await get(key, id, conn);
    const data = sanitize(e, body, false);
    if (h.beforeSave) await h.beforeSave(data, { conn, isCreate: false, prev, user });
    const cols = Object.keys(data);
    if (cols.length) {
      await conn.query(`UPDATE ${q(e.tabla)} SET ${cols.map((c) => `${q(c)} = ?`).join(', ')} WHERE id = ?`, [...cols.map((c) => data[c]), id]);
    }
    const row = await get(key, id, conn);
    if (h.afterSave) await h.afterSave(row, { conn, isCreate: false, prev, user });
    await audit(conn, user, 'EDITAR', key, id, data.password ? { ...data, password: '***' } : data);
    return row;
  });
}

async function remove(key, id, user) {
  const e = getEntity(key);
  assertWritable(e, 'delete');
  const h = hooks[key] || {};
  return withTransaction(async (conn) => {
    const prev = await get(key, id, conn);
    await conn.query(`DELETE FROM ${q(e.tabla)} WHERE id = ?`, [id]);
    if (h.afterDelete) await h.afterDelete(prev, { conn, user });
    await audit(conn, user, 'ELIMINAR', key, id, null);
    return { ok: true };
  });
}

module.exports = { list, get, options, create, createMany, update, remove, getEntity };
