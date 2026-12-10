const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { pool } = require('../db/pool');
const { jwtSecret, jwtExpires } = require('../config');
const { entities } = require('../catalog/modules');
const HttpError = require('./http-error');

async function login(usuario, password) {
  const [rows] = await pool.query(
    `SELECT u.id, u.usuario, u.nombre_completo, u.password, u.activo, u.sede_id,
            r.nombre AS rol, r.modulos, s.nombre AS sede
       FROM usuarios u
       JOIN roles r ON r.id = u.rol_id
       LEFT JOIN sedes s ON s.id = u.sede_id
      WHERE u.usuario = ?`, [usuario]);
  const u = rows[0];
  if (!u || !u.activo || !(await bcrypt.compare(password || '', u.password || ''))) {
    throw new HttpError(401, 'Usuario o contraseña incorrectos');
  }
  const modulos = (u.modulos || '').split(',').map((m) => m.trim()).filter(Boolean);
  const payload = { id: u.id, usuario: u.usuario, nombre: u.nombre_completo, rol: u.rol, modulos, sede: u.sede };
  return { token: jwt.sign(payload, jwtSecret, { expiresIn: jwtExpires }), user: payload };
}

/** Middleware: exige un JWT válido. */
function requireAuth(req, _res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return next(new HttpError(401, 'No autenticado'));
  try {
    req.user = { ...jwt.verify(token, jwtSecret), ip: req.ip };
    next();
  } catch {
    next(new HttpError(401, 'Sesión expirada, vuelva a iniciar sesión'));
  }
}

const canAccessModule = (user, mod) => user.modulos.includes('*') || user.modulos.includes(mod);

/**
 * Middleware: verifica que el rol tenga acceso al módulo de la entidad.
 * Las lecturas de catálogos usados en selects (?options) se permiten a
 * cualquier usuario autenticado, para poder elegir pacientes, EPS, etc.
 */
function requireEntityAccess(req, _res, next) {
  const e = entities[req.params.entity];
  if (!e) return next(new HttpError(404, `Entidad '${req.params.entity}' no existe`));
  const isOptions = req.method === 'GET' && req.path.endsWith('/options');
  if (isOptions || canAccessModule(req.user, e.modulo)) return next();
  next(new HttpError(403, `Su rol no tiene acceso al módulo ${e.modulo}`));
}

module.exports = { login, requireAuth, requireEntityAccess, canAccessModule };
