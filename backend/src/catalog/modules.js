/**
 * CATÁLOGO DE MÓDULOS — fuente única de verdad del sistema.
 *
 * Desde aquí se generan:
 *   - las tablas de MySQL (npm run db:init)
 *   - los endpoints CRUD de la API (/api/:entidad)
 *   - los menús, tablas y formularios del frontend (vía /api/meta)
 *
 * Para agregar una opción nueva a un módulo, basta con añadir una entidad
 * en el arreglo `opciones` y volver a ejecutar `npm run db:init`.
 *
 * Tipos de campo: string | text | int | decimal | money | date | datetime |
 *                 time | bool | enum | ref | email | password
 * Atributos: required, unique, list (mostrar en tabla), search (buscable),
 *            readonly (calculado, no editable), options (enum), ref (entidad).
 * Opción: grupo (título de sección en el menú lateral), readonly, inmutable.
 */

const f = (name, label, type = 'string', o = {}) => ({ name, label, type, ...o });
const ref = (name, label, entity, o = {}) => f(name, label, 'ref', { ref: entity, list: true, ...o });
const en = (name, label, options, o = {}) => f(name, label, 'enum', { options, list: true, ...o });

const TIPOS_DOC = ['CC', 'TI', 'RC', 'CE', 'PA', 'PPT', 'NIT'];
const CIE10 = (o = {}) => f('diagnostico_cie10', 'Diagnóstico CIE-10', 'string', { len: 10, ...o });
const activo = f('activo', 'Activo', 'bool', { list: true, default: true });

const modules = [
  // ───────────────────────────── ADMINISTRACIÓN
  {
    key: 'adm', nombre: 'Administración', icono: 'admin_panel_settings', color: '#0028A0',
    opciones: [
      { key: 'usuarios', nombre: 'Usuarios', icono: 'manage_accounts', display: 'nombre_completo', campos: [
        f('nombre_completo', 'Nombre completo', 'string', { required: true, list: true, search: true }),
        f('usuario', 'Usuario', 'string', { required: true, unique: true, list: true, search: true, len: 50 }),
        f('email', 'Correo', 'email', { list: true }),
        f('password', 'Contraseña', 'password'),
        ref('rol_id', 'Rol', 'roles', { required: true }),
        ref('sede_id', 'Sede', 'sedes'),
        activo,
      ] },
      { key: 'roles', nombre: 'Roles y permisos', icono: 'shield_person', display: 'nombre', campos: [
        f('nombre', 'Nombre', 'string', { required: true, unique: true, list: true, search: true }),
        f('modulos', 'Módulos permitidos', 'modules', { list: true, hint: '* = todos' }),
        f('descripcion', 'Descripción', 'text'),
      ] },
      { key: 'sedes', nombre: 'Sedes', icono: 'domain', display: 'nombre', campos: [
        f('codigo_habilitacion', 'Código habilitación (REPS)', 'string', { list: true, search: true }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        f('nit', 'NIT', 'string', { list: true }),
        f('direccion', 'Dirección'), f('telefono', 'Teléfono'),
        f('ciudad', 'Ciudad', 'string', { list: true }),
        activo,
      ] },
      { key: 'entidades', nombre: 'Entidades / EPS', icono: 'apartment', display: 'nombre', campos: [
        f('codigo', 'Código', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        f('nit', 'NIT', 'string', { list: true }),
        en('tipo', 'Tipo', ['EPS', 'ARL', 'Prepagada', 'SOAT', 'Particular', 'Régimen especial']),
        en('regimen', 'Régimen', ['Contributivo', 'Subsidiado', 'Otro']),
        f('telefono', 'Teléfono'),
        activo,
      ] },
      { key: 'especialidades', nombre: 'Especialidades', icono: 'stethoscope', display: 'nombre', campos: [
        f('codigo', 'Código', 'string', { list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
      ] },
      { key: 'profesionales', nombre: 'Profesionales de salud', icono: 'badge', display: 'nombre', campos: [
        en('tipo_documento', 'Tipo doc.', TIPOS_DOC, { list: false }),
        f('documento', 'Documento', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        f('registro_medico', 'Registro médico', 'string', { list: true }),
        ref('especialidad_id', 'Especialidad', 'especialidades'),
        f('telefono', 'Teléfono'), f('email', 'Correo', 'email'),
        activo,
      ] },
      { key: 'consultorios', nombre: 'Consultorios', icono: 'meeting_room', display: 'nombre', campos: [
        f('codigo', 'Código', 'string', { list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        ref('sede_id', 'Sede', 'sedes'),
        en('tipo', 'Tipo', ['Consulta', 'Procedimientos', 'Odontología', 'Terapias']),
        activo,
      ] },
      { key: 'parametros', nombre: 'Parámetros', icono: 'tune', display: 'clave', campos: [
        f('clave', 'Clave', 'string', { required: true, unique: true, list: true, search: true, len: 80 }),
        f('valor', 'Valor', 'string', { list: true }),
        f('descripcion', 'Descripción', 'text'),
      ] },
      { key: 'auditoria_log', nombre: 'Bitácora de auditoría', icono: 'history', display: 'id', readonly: true, campos: [
        f('fecha', 'Fecha', 'datetime', { list: true }),
        f('usuario', 'Usuario', 'string', { list: true, search: true }),
        f('accion', 'Acción', 'string', { list: true, search: true, len: 20 }),
        f('entidad', 'Entidad', 'string', { list: true, search: true, len: 60 }),
        f('registro_id', 'Registro', 'int', { list: true }),
        f('detalle', 'Detalle', 'text'),
        f('ip', 'IP', 'string', { len: 45 }),
      ] },
    ],
  },

  // ───────────────────────────── SERVICIOS AMBULATORIOS
  {
    key: 'amb', nombre: 'Servicios Ambulatorios', icono: 'medical_services', color: '#00A0E0',
    opciones: [
      { key: 'pacientes', nombre: 'Pacientes', icono: 'personal_injury', display: ['primer_nombre', 'primer_apellido', 'documento'], campos: [
        en('tipo_documento', 'Tipo doc.', TIPOS_DOC, { required: true }),
        f('documento', 'Documento', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('primer_nombre', 'Primer nombre', 'string', { required: true, list: true, search: true }),
        f('segundo_nombre', 'Segundo nombre'),
        f('primer_apellido', 'Primer apellido', 'string', { required: true, list: true, search: true }),
        f('segundo_apellido', 'Segundo apellido', 'string', { search: true }),
        f('fecha_nacimiento', 'Fecha de nacimiento', 'date', { required: true }),
        en('sexo', 'Sexo', ['M', 'F', 'I'], { required: true }),
        en('grupo_sanguineo', 'Grupo sanguíneo', ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'], { list: false }),
        f('telefono', 'Teléfono', 'string', { list: true }),
        f('email', 'Correo', 'email'),
        f('direccion', 'Dirección'), f('municipio', 'Municipio'),
        ref('entidad_id', 'EPS / Entidad', 'entidades'),
        en('regimen', 'Régimen', ['Contributivo', 'Subsidiado', 'Particular', 'Otro'], { list: false }),
        activo,
      ] },
      { key: 'citas', nombre: 'Agenda de citas', icono: 'event_available', display: ['fecha', 'hora'], campos: [
        ref('paciente_id', 'Paciente', 'pacientes', { required: true }),
        ref('profesional_id', 'Profesional', 'profesionales', { required: true }),
        ref('consultorio_id', 'Consultorio', 'consultorios'),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        f('hora', 'Hora', 'time', { required: true, list: true }),
        en('tipo', 'Tipo', ['Primera vez', 'Control', 'Procedimiento', 'Telemedicina']),
        en('estado', 'Estado', ['Asignada', 'Confirmada', 'Atendida', 'Cancelada', 'Inasistencia'], { default: 'Asignada' }),
        f('motivo', 'Motivo', 'text'),
      ] },
      { key: 'consultas', nombre: 'Historia clínica / Consultas', icono: 'clinical_notes', display: ['id', 'fecha'], campos: [
        ref('paciente_id', 'Paciente', 'pacientes', { required: true }),
        ref('profesional_id', 'Profesional', 'profesionales', { required: true }),
        ref('cita_id', 'Cita', 'citas', { list: false }),
        f('fecha', 'Fecha', 'datetime', { required: true, list: true }),
        f('motivo_consulta', 'Motivo de consulta', 'text', { required: true }),
        f('enfermedad_actual', 'Enfermedad actual', 'text'),
        f('antecedentes', 'Antecedentes', 'text'),
        f('examen_fisico', 'Examen físico', 'text'),
        CIE10({ list: true, search: true }),
        f('diagnostico_desc', 'Descripción diagnóstico'),
        f('plan', 'Plan de manejo', 'text'),
      ] },
      { key: 'ordenes_medicas', nombre: 'Órdenes médicas', icono: 'assignment', display: ['id', 'tipo'], campos: [
        ref('paciente_id', 'Paciente', 'pacientes', { required: true }),
        ref('profesional_id', 'Profesional', 'profesionales', { required: true }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        en('tipo', 'Tipo', ['Laboratorio', 'Imagenología', 'Procedimiento', 'Interconsulta', 'Terapia'], { required: true }),
        f('descripcion', 'Descripción', 'text', { required: true }),
        en('estado', 'Estado', ['Pendiente', 'Autorizada', 'Realizada', 'Anulada'], { default: 'Pendiente' }),
      ] },
      { key: 'incapacidades', nombre: 'Incapacidades', icono: 'sick', display: ['id', 'fecha_inicio'], campos: [
        ref('paciente_id', 'Paciente', 'pacientes', { required: true }),
        ref('profesional_id', 'Profesional', 'profesionales', { required: true }),
        f('fecha_inicio', 'Fecha inicio', 'date', { required: true, list: true }),
        f('dias', 'Días', 'int', { required: true, list: true }),
        CIE10({ list: true }),
        en('origen', 'Origen', ['Enfermedad general', 'Accidente laboral', 'Licencia maternidad', 'Licencia paternidad']),
        f('observaciones', 'Observaciones', 'text'),
      ] },
    ],
  },

  // ───────────────────────────── FACTURACIÓN
  {
    key: 'fac', nombre: 'Facturación', icono: 'receipt_long', color: '#1F5FAF',
    opciones: [
      { key: 'servicios', nombre: 'Tarifario (CUPS)', icono: 'price_change', display: ['codigo_cups', 'nombre'], campos: [
        f('codigo_cups', 'Código CUPS', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        en('tipo', 'Tipo', ['Consulta', 'Procedimiento', 'Laboratorio', 'Imagen', 'Medicamento', 'Estancia', 'Otro']),
        f('valor', 'Valor', 'money', { required: true, list: true }),
        activo,
      ] },
      { key: 'contratos', nombre: 'Contratos', icono: 'handshake', display: 'numero', campos: [
        ref('entidad_id', 'Entidad', 'entidades', { required: true }),
        f('numero', 'Número', 'string', { required: true, unique: true, list: true, search: true, len: 40 }),
        f('fecha_inicio', 'Fecha inicio', 'date', { list: true }),
        f('fecha_fin', 'Fecha fin', 'date', { list: true }),
        en('modalidad', 'Modalidad', ['Evento', 'Cápita', 'PGP', 'Paquete']),
        f('valor', 'Valor', 'money', { list: true }),
        en('estado', 'Estado', ['Vigente', 'Vencido', 'Liquidado'], { default: 'Vigente' }),
      ] },
      { key: 'facturas', nombre: 'Facturas', icono: 'request_quote', display: ['prefijo', 'numero'], campos: [
        f('prefijo', 'Prefijo', 'string', { list: true, len: 10, default: 'FE' }),
        f('numero', 'Número', 'int', { required: true, list: true, search: true }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        ref('paciente_id', 'Paciente', 'pacientes', { required: true }),
        ref('entidad_id', 'Entidad', 'entidades'),
        ref('contrato_id', 'Contrato', 'contratos', { list: false }),
        f('subtotal', 'Subtotal', 'money', { readonly: true, default: 0 }),
        f('copago', 'Copago / cuota moderadora', 'money', { default: 0 }),
        f('descuento', 'Descuento', 'money', { default: 0 }),
        f('total', 'Total', 'money', { readonly: true, list: true, default: 0 }),
        en('estado', 'Estado', ['Borrador', 'Emitida', 'Radicada', 'Pagada', 'Anulada'], { default: 'Borrador' }),
        f('cufe', 'CUFE (DIAN)'),
        f('observaciones', 'Observaciones', 'text'),
      ] },
      { key: 'factura_detalle', nombre: 'Detalle de facturas', icono: 'list_alt', display: 'id', campos: [
        ref('factura_id', 'Factura', 'facturas', { required: true }),
        ref('servicio_id', 'Servicio', 'servicios', { required: true }),
        f('cantidad', 'Cantidad', 'int', { required: true, list: true, default: 1 }),
        f('valor_unitario', 'Valor unitario', 'money', { required: true, list: true }),
        f('valor_total', 'Valor total', 'money', { readonly: true, list: true }),
      ] },
      { key: 'glosas', nombre: 'Glosas', icono: 'report', display: ['id', 'codigo_glosa'], campos: [
        ref('factura_id', 'Factura', 'facturas', { required: true }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        f('codigo_glosa', 'Código glosa', 'string', { list: true, search: true, len: 10 }),
        f('valor', 'Valor glosado', 'money', { required: true, list: true }),
        f('motivo', 'Motivo', 'text'),
        en('estado', 'Estado', ['Recibida', 'Respondida', 'Aceptada', 'Levantada'], { default: 'Recibida' }),
      ] },
      { key: 'recaudos', nombre: 'Recaudos / Pagos', icono: 'payments', display: ['id', 'fecha'], campos: [
        ref('factura_id', 'Factura', 'facturas', { required: true }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        f('valor', 'Valor', 'money', { required: true, list: true }),
        en('medio_pago', 'Medio de pago', ['Efectivo', 'Transferencia', 'Tarjeta', 'Cheque', 'Consignación']),
        f('referencia', 'Referencia', 'string', { search: true }),
      ] },
    ],
  },

  // ───────────────────────────── CONTABILIDAD
  {
    key: 'con', nombre: 'Contabilidad', icono: 'account_balance', color: '#1E4FC2',
    opciones: [
      { key: 'terceros', nombre: 'Terceros', icono: 'contacts', display: ['nombre', 'documento'], campos: [
        en('tipo_documento', 'Tipo doc.', TIPOS_DOC, { list: false }),
        f('documento', 'Documento', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('nombre', 'Nombre / Razón social', 'string', { required: true, list: true, search: true }),
        f('direccion', 'Dirección'), f('telefono', 'Teléfono', 'string', { list: true }), f('email', 'Correo', 'email'),
        en('tipo', 'Tipo', ['Cliente', 'Proveedor', 'Empleado', 'Entidad', 'Otro']),
      ] },
      { key: 'centros_costo', nombre: 'Centros de costo', icono: 'hub', display: ['codigo', 'nombre'], campos: [
        f('codigo', 'Código', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        activo,
      ] },
      { key: 'cuentas_contables', nombre: 'Plan de cuentas (PUC)', icono: 'account_tree', display: ['codigo', 'nombre'], campos: [
        f('codigo', 'Código', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        en('naturaleza', 'Naturaleza', ['Débito', 'Crédito'], { required: true }),
        f('nivel', 'Nivel', 'int', { list: true }),
        f('auxiliar', 'Auxiliar (acepta movimiento)', 'bool', { list: true }),
        activo,
      ] },
      { key: 'comprobantes', nombre: 'Comprobantes', icono: 'description', display: ['tipo', 'numero'], campos: [
        en('tipo', 'Tipo', ['Ingreso', 'Egreso', 'Nota contable', 'Causación'], { required: true }),
        f('numero', 'Número', 'int', { required: true, list: true, search: true }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        ref('tercero_id', 'Tercero', 'terceros'),
        f('concepto', 'Concepto', 'text'),
        f('total_debito', 'Total débito', 'money', { readonly: true, list: true, default: 0 }),
        f('total_credito', 'Total crédito', 'money', { readonly: true, list: true, default: 0 }),
        en('estado', 'Estado', ['Borrador', 'Contabilizado', 'Anulado'], { default: 'Borrador' }),
      ] },
      { key: 'movimientos_contables', nombre: 'Movimientos contables', icono: 'swap_vert', display: 'id', campos: [
        ref('comprobante_id', 'Comprobante', 'comprobantes', { required: true }),
        ref('cuenta_id', 'Cuenta', 'cuentas_contables', { required: true }),
        ref('tercero_id', 'Tercero', 'terceros', { list: false }),
        ref('centro_costo_id', 'Centro de costo', 'centros_costo', { list: false }),
        f('detalle', 'Detalle', 'string', { search: true }),
        f('debito', 'Débito', 'money', { list: true, default: 0 }),
        f('credito', 'Crédito', 'money', { list: true, default: 0 }),
      ] },
    ],
  },

  // ───────────────────────────── INVENTARIOS (incluye Presupuesto)
  {
    key: 'inv', nombre: 'Inventarios', icono: 'inventory_2', color: '#0B7DB5',
    opciones: [
      { key: 'productos', grupo: 'Inventario', nombre: 'Productos / Insumos', icono: 'category', display: ['codigo', 'nombre'], campos: [
        f('codigo', 'Código', 'string', { required: true, unique: true, list: true, search: true, len: 30 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        en('categoria', 'Categoría', ['Insumo médico', 'Medicamento', 'Aseo', 'Papelería', 'Equipo', 'Otro']),
        en('unidad', 'Unidad', ['Unidad', 'Caja', 'Frasco', 'Ampolla', 'Tableta', 'Paquete'], { list: false }),
        f('stock', 'Stock', 'decimal', { readonly: true, list: true, default: 0 }),
        f('stock_minimo', 'Stock mínimo', 'decimal', { default: 0 }),
        f('costo', 'Costo', 'money', { list: true }),
        activo,
      ] },
      { key: 'bodegas', grupo: 'Inventario', nombre: 'Bodegas', icono: 'warehouse', display: 'nombre', campos: [
        f('codigo', 'Código', 'string', { list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        ref('sede_id', 'Sede', 'sedes'),
        f('responsable', 'Responsable', 'string', { list: true }),
        activo,
      ] },
      { key: 'proveedores', grupo: 'Inventario', nombre: 'Proveedores', icono: 'local_shipping', display: 'nombre', campos: [
        f('nit', 'NIT', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        f('contacto', 'Contacto'), f('telefono', 'Teléfono', 'string', { list: true }),
        f('email', 'Correo', 'email'), f('direccion', 'Dirección'),
        activo,
      ] },
      { key: 'ordenes_compra', grupo: 'Inventario', nombre: 'Órdenes de compra', icono: 'shopping_cart', display: 'numero', campos: [
        f('numero', 'Número', 'string', { required: true, unique: true, list: true, search: true, len: 30 }),
        ref('proveedor_id', 'Proveedor', 'proveedores', { required: true }),
        ref('bodega_id', 'Bodega destino', 'bodegas'),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        f('total', 'Total', 'money', { list: true }),
        en('estado', 'Estado', ['Borrador', 'Enviada', 'Recibida parcial', 'Recibida', 'Anulada'], { default: 'Borrador' }),
        f('observaciones', 'Observaciones', 'text'),
      ] },
      { key: 'movimientos_inventario', grupo: 'Inventario', nombre: 'Movimientos (Kardex)', icono: 'sync_alt', display: 'id', inmutable: true, campos: [
        ref('producto_id', 'Producto', 'productos', { required: true }),
        ref('bodega_id', 'Bodega', 'bodegas', { required: true }),
        en('tipo', 'Tipo', ['Entrada', 'Salida', 'Ajuste +', 'Ajuste -'], { required: true }),
        f('cantidad', 'Cantidad', 'decimal', { required: true, list: true }),
        f('costo_unitario', 'Costo unitario', 'money'),
        f('fecha', 'Fecha', 'datetime', { required: true, list: true }),
        f('documento_ref', 'Documento referencia', 'string', { search: true }),
        f('observaciones', 'Observaciones', 'text'),
      ] },
      // ── Presupuesto
      { key: 'rubros_presupuestales', grupo: 'Presupuesto', nombre: 'Rubros', icono: 'segment', display: ['codigo', 'nombre'], campos: [
        f('codigo', 'Código', 'string', { required: true, unique: true, list: true, search: true, len: 30 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        en('tipo', 'Tipo', ['Ingreso', 'Gasto'], { required: true }),
        f('nivel', 'Nivel', 'int', { list: true }),
      ] },
      { key: 'apropiaciones', grupo: 'Presupuesto', nombre: 'Apropiaciones', icono: 'savings', display: ['vigencia', 'id'], campos: [
        f('vigencia', 'Vigencia', 'int', { required: true, list: true }),
        ref('rubro_id', 'Rubro', 'rubros_presupuestales', { required: true }),
        f('valor_inicial', 'Valor inicial', 'money', { required: true, list: true }),
        f('adiciones', 'Adiciones', 'money', { default: 0 }),
        f('reducciones', 'Reducciones', 'money', { default: 0 }),
        f('valor_definitivo', 'Valor definitivo', 'money', { readonly: true, list: true }),
      ] },
      { key: 'cdp', grupo: 'Presupuesto', nombre: 'Disponibilidades (CDP)', icono: 'verified', display: 'numero', campos: [
        f('numero', 'Número', 'string', { required: true, unique: true, list: true, search: true, len: 30 }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        ref('rubro_id', 'Rubro', 'rubros_presupuestales', { required: true }),
        f('valor', 'Valor', 'money', { required: true, list: true }),
        f('objeto', 'Objeto', 'text'),
        en('estado', 'Estado', ['Expedido', 'Comprometido', 'Anulado'], { default: 'Expedido' }),
      ] },
      { key: 'registros_presupuestales', grupo: 'Presupuesto', nombre: 'Registros (RP)', icono: 'task', display: 'numero', campos: [
        f('numero', 'Número', 'string', { required: true, unique: true, list: true, search: true, len: 30 }),
        ref('cdp_id', 'CDP', 'cdp', { required: true }),
        ref('tercero_id', 'Tercero', 'terceros', { required: true }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        f('valor', 'Valor', 'money', { required: true, list: true }),
        f('objeto', 'Objeto', 'text'),
        en('estado', 'Estado', ['Vigente', 'Anulado', 'Pagado'], { default: 'Vigente' }),
      ] },
      { key: 'traslados_presupuestales', grupo: 'Presupuesto', nombre: 'Traslados', icono: 'move_down', display: 'id', campos: [
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        ref('rubro_origen_id', 'Rubro origen', 'rubros_presupuestales', { required: true }),
        ref('rubro_destino_id', 'Rubro destino', 'rubros_presupuestales', { required: true }),
        f('valor', 'Valor', 'money', { required: true, list: true }),
        f('acto_administrativo', 'Acto administrativo', 'string', { search: true }),
      ] },
    ],
  },

  // ───────────────────────────── TALENTO HUMANO (nómina + OPS)
  {
    key: 'rh', nombre: 'Talento Humano', icono: 'groups', color: '#383080',
    opciones: [
      // ── Selección
      { key: 'aspirantes', grupo: 'Selección', nombre: 'Aspirantes / Selección', icono: 'person_search', display: ['nombre', 'documento'], campos: [
        f('documento', 'Documento', 'string', { required: true, list: true, search: true, len: 20 }),
        f('nombre', 'Nombre completo', 'string', { required: true, list: true, search: true }),
        f('telefono', 'Teléfono', 'string', { list: true }), f('email', 'Correo', 'email'),
        f('profesion', 'Profesión / perfil', 'string', { search: true }),
        ref('cargo_id', 'Cargo al que aspira', 'cargos'),
        en('tipo_vinculacion', 'Tipo de vinculación', ['Nómina', 'OPS'], { required: true }),
        f('fecha_postulacion', 'Fecha de postulación', 'date', { required: true, list: true }),
        en('estado', 'Estado', ['Postulado', 'Entrevista', 'Pruebas', 'Seleccionado', 'Descartado'], { default: 'Postulado' }),
        f('observaciones', 'Observaciones', 'text'),
      ] },
      { key: 'cargos', grupo: 'Selección', nombre: 'Cargos', icono: 'work', display: 'nombre', campos: [
        f('codigo', 'Código', 'string', { list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        f('area', 'Área / dependencia', 'string', { list: true }),
        f('salario_base', 'Salario base de referencia', 'money', { list: true }),
        en('riesgo_arl', 'Riesgo ARL', ['I', 'II', 'III', 'IV', 'V'], { default: 'I' }),
        f('funciones', 'Funciones', 'text'),
      ] },

      // ── Personal de nómina
      { key: 'empleados', grupo: 'Nómina', nombre: 'Empleados (nómina)', icono: 'badge', display: ['nombres', 'apellidos'], campos: [
        en('tipo_documento', 'Tipo doc.', TIPOS_DOC, { list: false, default: 'CC' }),
        f('documento', 'Documento', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('nombres', 'Nombres', 'string', { required: true, list: true, search: true }),
        f('apellidos', 'Apellidos', 'string', { required: true, list: true, search: true }),
        f('fecha_nacimiento', 'Fecha de nacimiento', 'date'),
        f('telefono', 'Teléfono', 'string', { list: true }), f('email', 'Correo', 'email'), f('direccion', 'Dirección'),
        ref('cargo_id', 'Cargo', 'cargos'),
        f('fecha_ingreso', 'Fecha de ingreso', 'date', { list: true }),
        f('eps', 'EPS'), f('afp', 'Fondo de pensiones'), f('cesantias', 'Fondo de cesantías'),
        f('caja_compensacion', 'Caja de compensación'),
        f('banco', 'Banco'), en('tipo_cuenta', 'Tipo de cuenta', ['Ahorros', 'Corriente'], { list: false }), f('numero_cuenta', 'Número de cuenta', 'string', { len: 30 }),
        en('estado', 'Estado', ['Activo', 'Vacaciones', 'Incapacitado', 'Licencia', 'Retirado'], { default: 'Activo' }),
      ] },
      { key: 'contratos_laborales', grupo: 'Nómina', nombre: 'Contratación por nómina', icono: 'contract', display: ['numero'], campos: [
        f('numero', 'N° de contrato', 'string', { required: true, unique: true, list: true, search: true, len: 30 }),
        ref('empleado_id', 'Empleado', 'empleados', { required: true }),
        ref('cargo_id', 'Cargo', 'cargos', { required: true }),
        en('tipo', 'Tipo de contrato', ['Término indefinido', 'Término fijo', 'Obra o labor', 'Aprendizaje'], { required: true }),
        en('jornada', 'Jornada', ['Tiempo completo', 'Medio tiempo', 'Por turnos'], { default: 'Tiempo completo', list: false }),
        f('fecha_inicio', 'Fecha de inicio', 'date', { required: true, list: true }),
        f('fecha_fin', 'Fecha de terminación', 'date', { list: true, hint: 'Obligatoria en término fijo' }),
        f('periodo_prueba_dias', 'Periodo de prueba (días)', 'int', { default: 60 }),
        f('salario', 'Salario mensual', 'money', { required: true, list: true }),
        f('auxilio_transporte', 'Auxilio de transporte', 'bool', { readonly: true, list: true }),
        en('riesgo_arl', 'Riesgo ARL', ['I', 'II', 'III', 'IV', 'V'], { default: 'I', list: false }),
        ref('sede_id', 'Sede', 'sedes', { list: false }),
        en('estado', 'Estado', ['En trámite', 'Vigente', 'Terminado', 'Liquidado'], { default: 'En trámite' }),
        f('observaciones', 'Observaciones', 'text'),
      ] },
      { key: 'nominas', grupo: 'Nómina', nombre: 'Liquidación de nómina', icono: 'paid', display: ['periodo', 'id'], campos: [
        f('periodo', 'Periodo (AAAA-MM)', 'string', { required: true, list: true, search: true, len: 7 }),
        en('tipo', 'Tipo', ['Mensual', '1ª quincena', '2ª quincena'], { default: 'Mensual', list: false }),
        ref('contrato_id', 'Contrato', 'contratos_laborales', { required: true, list: false }),
        ref('empleado_id', 'Empleado', 'empleados', { readonly: true }),
        f('dias_laborados', 'Días laborados', 'int', { required: true, default: 30 }),
        f('salario_basico', 'Salario básico', 'money', { readonly: true }),
        f('auxilio_transporte', 'Auxilio de transporte', 'money', { readonly: true }),
        f('horas_extra', 'Horas extra (valor)', 'money', { default: 0 }),
        f('recargos', 'Recargos nocturnos/festivos', 'money', { default: 0 }),
        f('bonificaciones', 'Bonificaciones no salariales', 'money', { default: 0 }),
        f('total_devengado', 'Total devengado', 'money', { readonly: true, list: true }),
        f('salud', 'Salud empleado (4%)', 'money', { readonly: true }),
        f('pension', 'Pensión empleado (4%)', 'money', { readonly: true }),
        f('fondo_solidaridad', 'Fondo de solidaridad pensional', 'money', { readonly: true }),
        f('otras_deducciones', 'Otras deducciones (libranzas, embargos)', 'money', { default: 0 }),
        f('total_deducciones', 'Total deducciones', 'money', { readonly: true, list: true }),
        f('neto', 'Neto a pagar', 'money', { readonly: true, list: true }),
        en('estado', 'Estado', ['Liquidada', 'Aprobada', 'Pagada'], { default: 'Liquidada' }),
      ] },

      // ── Contratación OPS (orden de prestación de servicios)
      { key: 'contratistas', grupo: 'OPS', nombre: 'Contratistas OPS', icono: 'engineering', display: ['nombres', 'apellidos'], campos: [
        en('tipo_documento', 'Tipo doc.', TIPOS_DOC, { list: false, default: 'CC' }),
        f('documento', 'Documento', 'string', { required: true, unique: true, list: true, search: true, len: 20 }),
        f('nombres', 'Nombres', 'string', { required: true, list: true, search: true }),
        f('apellidos', 'Apellidos', 'string', { required: true, list: true, search: true }),
        f('profesion', 'Profesión', 'string', { list: true, search: true }),
        f('telefono', 'Teléfono', 'string', { list: true }), f('email', 'Correo', 'email'), f('direccion', 'Dirección'),
        f('rut_actualizado', 'RUT actualizado', 'bool'),
        f('eps', 'EPS'), f('afp', 'Fondo de pensiones'), f('arl', 'ARL'),
        f('banco', 'Banco'), en('tipo_cuenta', 'Tipo de cuenta', ['Ahorros', 'Corriente'], { list: false }), f('numero_cuenta', 'Número de cuenta', 'string', { len: 30 }),
        activo,
      ] },
      { key: 'contratos_ops', grupo: 'OPS', nombre: 'Contratación OPS', icono: 'assignment_ind', display: ['numero'], campos: [
        f('numero', 'N° de contrato', 'string', { required: true, unique: true, list: true, search: true, len: 30 }),
        ref('contratista_id', 'Contratista', 'contratistas', { required: true }),
        f('objeto', 'Objeto del contrato', 'text', { required: true }),
        f('dependencia', 'Dependencia / servicio', 'string', { list: true, search: true }),
        ref('supervisor_id', 'Supervisor', 'empleados', { list: false }),
        f('fecha_inicio', 'Fecha de inicio', 'date', { required: true, list: true }),
        f('fecha_fin', 'Fecha de terminación', 'date', { required: true, list: true }),
        f('plazo_meses', 'Plazo (meses)', 'decimal', { readonly: true }),
        f('valor_total', 'Valor total', 'money', { required: true, list: true }),
        f('valor_mensual', 'Honorarios mensuales', 'money', { required: true }),
        en('forma_pago', 'Forma de pago', ['Mensual', 'Por entregables', 'Pago único'], { default: 'Mensual', list: false }),
        ref('cdp_id', 'CDP', 'cdp', { list: false }),
        ref('rp_id', 'Registro presupuestal', 'registros_presupuestales', { list: false }),
        en('poliza', 'Póliza', ['No requiere', 'Cumplimiento', 'Cumplimiento y calidad'], { default: 'No requiere', list: false }),
        f('numero_poliza', 'N° de póliza'),
        en('riesgo_arl', 'Riesgo ARL', ['I', 'II', 'III', 'IV', 'V'], { default: 'I', list: false }),
        en('estado', 'Estado', ['En trámite', 'Vigente', 'Suspendido', 'Terminado', 'Liquidado'], { default: 'En trámite' }),
        f('observaciones', 'Observaciones', 'text'),
      ] },
      { key: 'cuentas_cobro_ops', grupo: 'OPS', nombre: 'Cuentas de cobro OPS', icono: 'request_quote', display: ['periodo', 'id'], campos: [
        ref('contrato_ops_id', 'Contrato OPS', 'contratos_ops', { required: true }),
        ref('contratista_id', 'Contratista', 'contratistas', { readonly: true }),
        f('periodo', 'Periodo (AAAA-MM)', 'string', { required: true, list: true, search: true, len: 7 }),
        f('fecha_radicacion', 'Fecha de radicación', 'date', { required: true, list: true }),
        f('valor_cobrado', 'Valor cobrado', 'money', { required: true, list: true }),
        f('planilla_pila', 'N° planilla PILA', 'string', { required: true, search: true, hint: 'Soporte de pago de seguridad social del periodo' }),
        f('ibc', 'IBC (40% del valor)', 'money', { readonly: true }),
        f('aporte_salud', 'Aporte salud (12,5%)', 'money', { readonly: true }),
        f('aporte_pension', 'Aporte pensión (16%)', 'money', { readonly: true }),
        f('aporte_arl', 'Aporte ARL', 'money', { readonly: true }),
        f('retencion_fuente', 'Retención en la fuente', 'money', { default: 0 }),
        f('otros_descuentos', 'Otros descuentos (estampillas, ICA)', 'money', { default: 0 }),
        f('valor_neto', 'Valor neto a pagar', 'money', { readonly: true, list: true }),
        f('informe_actividades', 'Informe de actividades', 'text'),
        en('estado', 'Estado', ['Radicada', 'Aprobada por supervisor', 'Rechazada', 'Pagada'], { default: 'Radicada' }),
        f('observaciones', 'Observaciones', 'text'),
      ] },

      // ── Gestión del personal
      { key: 'novedades_rh', grupo: 'Gestión del personal', nombre: 'Novedades', icono: 'event_busy', display: 'id', campos: [
        ref('empleado_id', 'Empleado', 'empleados', { required: true }),
        en('tipo', 'Tipo', ['Vacaciones', 'Incapacidad', 'Licencia', 'Hora extra', 'Permiso', 'Sanción'], { required: true }),
        f('fecha_inicio', 'Desde', 'date', { required: true, list: true }),
        f('fecha_fin', 'Hasta', 'date', { list: true }),
        f('observaciones', 'Observaciones', 'text'),
      ] },
      { key: 'turnos', grupo: 'Gestión del personal', nombre: 'Turnos', icono: 'schedule', display: 'id', campos: [
        ref('empleado_id', 'Empleado', 'empleados', { required: true }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        f('hora_inicio', 'Hora inicio', 'time', { required: true, list: true }),
        f('hora_fin', 'Hora fin', 'time', { required: true, list: true }),
        f('servicio', 'Servicio', 'string', { list: true, search: true }),
      ] },
    ],
  },

  // ───────────────────────────── PROMOCIÓN Y PREVENCIÓN
  {
    key: 'pyp', nombre: 'Promoción y Prevención', icono: 'family_restroom', color: '#6A3FB5',
    opciones: [
      { key: 'programas_pyp', nombre: 'Programas', icono: 'volunteer_activism', display: 'nombre', campos: [
        f('codigo', 'Código', 'string', { list: true, search: true, len: 20 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        f('poblacion_objetivo', 'Población objetivo', 'string', { list: true }),
        f('descripcion', 'Descripción', 'text'),
        activo,
      ] },
      { key: 'inscripciones_pyp', nombre: 'Inscripciones', icono: 'how_to_reg', display: 'id', campos: [
        ref('paciente_id', 'Paciente', 'pacientes', { required: true }),
        ref('programa_id', 'Programa', 'programas_pyp', { required: true }),
        f('fecha_inscripcion', 'Fecha inscripción', 'date', { required: true, list: true }),
        en('estado', 'Estado', ['Activo', 'Inasistente', 'Egresado'], { default: 'Activo' }),
      ] },
      { key: 'controles_pyp', nombre: 'Controles', icono: 'fact_check', display: 'id', campos: [
        ref('inscripcion_id', 'Inscripción', 'inscripciones_pyp', { required: true }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        ref('profesional_id', 'Profesional', 'profesionales'),
        f('peso', 'Peso (kg)', 'decimal', { list: true }), f('talla', 'Talla (cm)', 'decimal', { list: true }),
        f('ta', 'Tensión arterial', 'string', { len: 10 }),
        f('observaciones', 'Observaciones', 'text'),
        f('proximo_control', 'Próximo control', 'date', { list: true }),
      ] },
      { key: 'vacunacion', nombre: 'Vacunación', icono: 'vaccines', display: 'id', campos: [
        ref('paciente_id', 'Paciente', 'pacientes', { required: true }),
        f('vacuna', 'Vacuna', 'string', { required: true, list: true, search: true }),
        en('dosis', 'Dosis', ['1ª', '2ª', '3ª', 'Refuerzo', 'Única'], { required: true }),
        f('lote', 'Lote', 'string', { search: true }),
        f('fecha_aplicacion', 'Fecha aplicación', 'date', { required: true, list: true }),
        f('aplicada_por', 'Aplicada por'),
      ] },
    ],
  },

  // ───────────────────────────── FARMACIA
  {
    key: 'far', nombre: 'Farmacia', icono: 'medication', color: '#5B3A9E',
    opciones: [
      { key: 'medicamentos', nombre: 'Medicamentos', icono: 'pill', display: ['nombre', 'concentracion'], campos: [
        f('codigo_cum', 'Código CUM', 'string', { required: true, unique: true, list: true, search: true, len: 30 }),
        f('nombre', 'Nombre', 'string', { required: true, list: true, search: true }),
        f('principio_activo', 'Principio activo', 'string', { search: true }),
        f('concentracion', 'Concentración', 'string', { list: true }),
        en('forma_farmaceutica', 'Forma farmacéutica', ['Tableta', 'Cápsula', 'Jarabe', 'Ampolla', 'Crema', 'Inhalador', 'Otro'], { list: false }),
        en('via', 'Vía', ['Oral', 'IV', 'IM', 'SC', 'Tópica', 'Inhalada'], { list: false }),
        f('pbs', 'Incluido en PBS', 'bool'),
        f('controlado', 'Medicamento controlado', 'bool'),
        f('stock', 'Stock', 'decimal', { readonly: true, list: true, default: 0 }),
        f('stock_minimo', 'Stock mínimo', 'decimal', { default: 0 }),
        f('precio', 'Precio', 'money', { list: true }),
        activo,
      ] },
      { key: 'formulas', nombre: 'Fórmulas médicas', icono: 'prescriptions', display: ['id', 'fecha'], campos: [
        ref('paciente_id', 'Paciente', 'pacientes', { required: true }),
        ref('profesional_id', 'Profesional', 'profesionales', { required: true }),
        f('fecha', 'Fecha', 'date', { required: true, list: true }),
        CIE10(),
        en('estado', 'Estado', ['Pendiente', 'Dispensada parcial', 'Dispensada', 'Anulada'], { default: 'Pendiente' }),
        f('observaciones', 'Observaciones', 'text'),
      ] },
      { key: 'formula_detalle', nombre: 'Detalle de fórmulas', icono: 'list', display: 'id', campos: [
        ref('formula_id', 'Fórmula', 'formulas', { required: true }),
        ref('medicamento_id', 'Medicamento', 'medicamentos', { required: true }),
        f('dosis', 'Dosis', 'string', { list: true }),
        f('frecuencia', 'Frecuencia', 'string', { list: true }),
        f('duracion_dias', 'Duración (días)', 'int'),
        f('cantidad', 'Cantidad', 'int', { required: true, list: true }),
      ] },
      { key: 'dispensaciones', nombre: 'Dispensación', icono: 'local_pharmacy', display: 'id', inmutable: true, campos: [
        ref('formula_id', 'Fórmula', 'formulas'),
        ref('medicamento_id', 'Medicamento', 'medicamentos', { required: true }),
        f('cantidad', 'Cantidad', 'decimal', { required: true, list: true }),
        f('fecha', 'Fecha', 'datetime', { required: true, list: true }),
        f('lote', 'Lote', 'string', { search: true }),
        f('dispensado_por', 'Dispensado por', 'string', { list: true }),
      ] },
      { key: 'devoluciones_farmacia', nombre: 'Devoluciones', icono: 'undo', display: 'id', inmutable: true, campos: [
        ref('medicamento_id', 'Medicamento', 'medicamentos', { required: true }),
        f('cantidad', 'Cantidad', 'decimal', { required: true, list: true }),
        f('fecha', 'Fecha', 'datetime', { required: true, list: true }),
        f('lote', 'Lote', 'string', { search: true }),
        f('motivo', 'Motivo', 'text'),
      ] },
    ],
  },
];

// Índice entidad → definición (con referencia a su módulo)
const entities = {};
for (const m of modules) {
  for (const o of m.opciones) {
    entities[o.key] = { ...o, modulo: m.key, tabla: o.key };
  }
}

module.exports = { modules, entities };
