/**
 * Datos iniciales de ejemplo (ficticios). Solo se insertan si la tabla está vacía.
 */
const bcrypt = require('bcryptjs');

async function insertIfEmpty(conn, table, rows) {
  const [[{ n }]] = await conn.query(`SELECT COUNT(*) n FROM \`${table}\``);
  if (n > 0 || !rows.length) return;
  const cols = Object.keys(rows[0]);
  const sql = `INSERT INTO \`${table}\` (${cols.map((c) => `\`${c}\``).join(',')}) VALUES ?`;
  await conn.query(sql, [rows.map((r) => cols.map((c) => r[c]))]);
  console.log(`  · ${table}: ${rows.length} registros`);
}

async function seed(conn) {
  console.log('Cargando datos de ejemplo…');
  await insertIfEmpty(conn, 'roles', [
    { nombre: 'Administrador', modulos: '*', descripcion: 'Acceso total' },
    { nombre: 'Médico', modulos: 'amb,urg,hos,lab,rad,far,pyp', descripcion: 'Personal asistencial' },
    { nombre: 'Facturador', modulos: 'fac,con,aud,pre', descripcion: 'Área financiera' },
    { nombre: 'Talento Humano', modulos: 'rh,pre', descripcion: 'Contratación OPS, nómina y novedades del personal' },
  ]);
  await insertIfEmpty(conn, 'sedes', [
    { codigo_habilitacion: '230010000001', nombre: 'Sede Principal FUNJCMV', nit: '900000001-1', direccion: 'Calle 1 # 2-3', telefono: '6040000000', ciudad: 'Montería', activo: 1 },
  ]);
  await insertIfEmpty(conn, 'usuarios', [
    { nombre_completo: 'Administrador del sistema', usuario: 'admin', email: 'admin@funjcmv.local', password: await bcrypt.hash('Admin123*', 10), rol_id: 1, sede_id: 1, activo: 1 },
  ]);
  await insertIfEmpty(conn, 'entidades', [
    { codigo: 'EPS001', nombre: 'EPS Salud Total Demo', nit: '800000001-1', tipo: 'EPS', regimen: 'Contributivo', activo: 1 },
    { codigo: 'EPS002', nombre: 'EPS Comunitaria Demo', nit: '800000002-2', tipo: 'EPS', regimen: 'Subsidiado', activo: 1 },
    { codigo: 'PART', nombre: 'Particular', nit: '', tipo: 'Particular', regimen: 'Otro', activo: 1 },
  ]);
  await insertIfEmpty(conn, 'especialidades', [
    { codigo: 'MG', nombre: 'Medicina general' }, { codigo: 'PED', nombre: 'Pediatría' },
    { codigo: 'MI', nombre: 'Medicina interna' }, { codigo: 'RAD', nombre: 'Radiología' },
  ]);
  await insertIfEmpty(conn, 'profesionales', [
    { tipo_documento: 'CC', documento: '10000001', nombre: 'Dra. Laura Gómez', registro_medico: 'RM-1001', especialidad_id: 1, activo: 1 },
    { tipo_documento: 'CC', documento: '10000002', nombre: 'Dr. Andrés Pérez', registro_medico: 'RM-1002', especialidad_id: 3, activo: 1 },
    { tipo_documento: 'CC', documento: '10000003', nombre: 'Dra. Sofía Ruiz', registro_medico: 'RM-1003', especialidad_id: 4, activo: 1 },
  ]);
  await insertIfEmpty(conn, 'consultorios', [
    { codigo: 'C01', nombre: 'Consultorio 1', sede_id: 1, tipo: 'Consulta', activo: 1 },
    { codigo: 'C02', nombre: 'Consultorio 2', sede_id: 1, tipo: 'Consulta', activo: 1 },
  ]);
  await insertIfEmpty(conn, 'pacientes', [
    { tipo_documento: 'CC', documento: '1067000001', primer_nombre: 'Carlos', primer_apellido: 'Martínez', fecha_nacimiento: '1985-04-12', sexo: 'M', telefono: '3000000001', entidad_id: 1, regimen: 'Contributivo', activo: 1 },
    { tipo_documento: 'CC', documento: '1067000002', primer_nombre: 'María', primer_apellido: 'López', fecha_nacimiento: '1992-09-30', sexo: 'F', telefono: '3000000002', entidad_id: 2, regimen: 'Subsidiado', activo: 1 },
    { tipo_documento: 'TI', documento: '1067000003', primer_nombre: 'Daniel', primer_apellido: 'Herrera', fecha_nacimiento: '2012-01-15', sexo: 'M', telefono: '3000000003', entidad_id: 1, regimen: 'Contributivo', activo: 1 },
  ]);
  await insertIfEmpty(conn, 'servicios', [
    { codigo_cups: '890201', nombre: 'Consulta de primera vez por medicina general', tipo: 'Consulta', valor: 45000, activo: 1 },
    { codigo_cups: '890301', nombre: 'Consulta de control por medicina general', tipo: 'Consulta', valor: 35000, activo: 1 },
    { codigo_cups: '902210', nombre: 'Hemograma completo', tipo: 'Laboratorio', valor: 22000, activo: 1 },
    { codigo_cups: '871121', nombre: 'Radiografía de tórax', tipo: 'Imagen', valor: 60000, activo: 1 },
  ]);
  await insertIfEmpty(conn, 'bodegas', [{ codigo: 'B01', nombre: 'Bodega central', sede_id: 1, responsable: 'Almacén', activo: 1 }]);
  await insertIfEmpty(conn, 'productos', [
    { codigo: 'INS-001', nombre: 'Guantes de nitrilo talla M', categoria: 'Insumo médico', unidad: 'Caja', stock: 0, stock_minimo: 10, costo: 18000, activo: 1 },
    { codigo: 'INS-002', nombre: 'Jeringa 5 ml', categoria: 'Insumo médico', unidad: 'Unidad', stock: 0, stock_minimo: 100, costo: 350, activo: 1 },
  ]);
  await insertIfEmpty(conn, 'medicamentos', [
    { codigo_cum: '19900001-1', nombre: 'Acetaminofén', principio_activo: 'Paracetamol', concentracion: '500 mg', forma_farmaceutica: 'Tableta', via: 'Oral', pbs: 1, controlado: 0, stock: 500, stock_minimo: 100, precio: 150, activo: 1 },
    { codigo_cum: '19900002-1', nombre: 'Amoxicilina', principio_activo: 'Amoxicilina', concentracion: '500 mg', forma_farmaceutica: 'Cápsula', via: 'Oral', pbs: 1, controlado: 0, stock: 200, stock_minimo: 50, precio: 400, activo: 1 },
  ]);
  await insertIfEmpty(conn, 'pabellones', [{ codigo: 'P1', nombre: 'Piso 1 - Medicina interna', servicio: 'Medicina interna', sede_id: 1 }]);
  await insertIfEmpty(conn, 'camas', [
    { codigo: '101', pabellon_id: 1, tipo: 'Adulto', estado: 'Disponible' },
    { codigo: '102', pabellon_id: 1, tipo: 'Adulto', estado: 'Disponible' },
    { codigo: '103', pabellon_id: 1, tipo: 'Adulto', estado: 'Mantenimiento' },
  ]);
  await insertIfEmpty(conn, 'examenes_lab', [
    { codigo_cups: '902210', nombre: 'Hemograma', seccion: 'Hematología', tipo_muestra: 'Sangre', activo: 1 },
    { codigo_cups: '903841', nombre: 'Glicemia', seccion: 'Química', tipo_muestra: 'Sangre', valor_referencia: '70 - 100', unidad: 'mg/dL', activo: 1 },
  ]);
  await insertIfEmpty(conn, 'programas_pyp', [
    { codigo: 'RCV', nombre: 'Riesgo cardiovascular', poblacion_objetivo: 'Adultos hipertensos y diabéticos', activo: 1 },
    { codigo: 'CYD', nombre: 'Crecimiento y desarrollo', poblacion_objetivo: 'Niños de 0 a 10 años', activo: 1 },
  ]);
  await insertIfEmpty(conn, 'parametros', [
    { clave: 'factura.prefijo', valor: 'FE', descripcion: 'Prefijo de facturación electrónica' },
    { clave: 'sistema.version', valor: '0.2.0', descripcion: 'Versión instalada' },
    { clave: 'nomina.smmlv', valor: '1750905', descripcion: 'Salario mínimo legal mensual vigente 2026 (Decreto 1470 de 2025). Actualizar cada año' },
    { clave: 'nomina.auxilio_transporte', valor: '249095', descripcion: 'Auxilio de transporte mensual 2026 (aplica hasta 2 SMMLV)' },
    { clave: 'nomina.salud_empleado', valor: '4', descripcion: '% de salud a cargo del trabajador' },
    { clave: 'nomina.pension_empleado', valor: '4', descripcion: '% de pensión a cargo del trabajador' },
    { clave: 'ops.ibc_porcentaje', valor: '40', descripcion: '% del valor mensual del contrato OPS que se toma como IBC' },
    { clave: 'ops.salud', valor: '12.5', descripcion: '% de salud que paga el contratista sobre el IBC' },
    { clave: 'ops.pension', valor: '16', descripcion: '% de pensión que paga el contratista sobre el IBC' },
  ]);
  await insertIfEmpty(conn, 'cargos', [
    { codigo: 'AUX-ENF', nombre: 'Auxiliar de enfermería', area: 'Asistencial', salario_base: 1950000, riesgo_arl: 'III' },
    { codigo: 'AUX-ADM', nombre: 'Auxiliar administrativo', area: 'Administrativa', salario_base: 1750905, riesgo_arl: 'I' },
    { codigo: 'PSI', nombre: 'Psicólogo(a)', area: 'Asistencial', salario_base: 3500000, riesgo_arl: 'I' },
    { codigo: 'TS', nombre: 'Trabajador(a) social', area: 'Asistencial', salario_base: 3200000, riesgo_arl: 'I' },
  ]);
  await insertIfEmpty(conn, 'empleados', [
    { tipo_documento: 'CC', documento: '20000001', nombres: 'Paola', apellidos: 'Díaz Ruiz', cargo_id: 1, fecha_ingreso: '2026-01-15', eps: 'EPS Demo', afp: 'Fondo Demo', estado: 'Activo' },
    { tipo_documento: 'CC', documento: '20000002', nombres: 'Jorge', apellidos: 'Méndez Ortiz', cargo_id: 2, fecha_ingreso: '2026-02-01', eps: 'EPS Demo', afp: 'Fondo Demo', estado: 'Activo' },
  ]);
  await insertIfEmpty(conn, 'contratos_laborales', [
    { numero: 'CTN-2026-001', empleado_id: 1, cargo_id: 1, tipo: 'Término fijo', jornada: 'Tiempo completo', fecha_inicio: '2026-01-15', fecha_fin: '2026-12-31', periodo_prueba_dias: 60, salario: 1950000, auxilio_transporte: 1, riesgo_arl: 'III', sede_id: 1, estado: 'Vigente' },
    { numero: 'CTN-2026-002', empleado_id: 2, cargo_id: 2, tipo: 'Término indefinido', jornada: 'Tiempo completo', fecha_inicio: '2026-02-01', periodo_prueba_dias: 60, salario: 1750905, auxilio_transporte: 1, riesgo_arl: 'I', sede_id: 1, estado: 'Vigente' },
  ]);
  await insertIfEmpty(conn, 'contratistas', [
    { tipo_documento: 'CC', documento: '30000001', nombres: 'Andrea', apellidos: 'Salgado Pérez', profesion: 'Psicóloga', rut_actualizado: 1, eps: 'EPS Demo', afp: 'Fondo Demo', arl: 'ARL Demo', activo: 1 },
    { tipo_documento: 'CC', documento: '30000002', nombres: 'Ricardo', apellidos: 'Banda Torres', profesion: 'Fisioterapeuta', rut_actualizado: 1, eps: 'EPS Demo', afp: 'Fondo Demo', arl: 'ARL Demo', activo: 1 },
  ]);
  await insertIfEmpty(conn, 'contratos_ops', [
    { numero: 'OPS-2026-001', contratista_id: 1, objeto: 'Prestación de servicios profesionales de psicología para la atención de beneficiarios de la fundación.', dependencia: 'Bienestar', supervisor_id: 1, fecha_inicio: '2026-02-01', fecha_fin: '2026-11-30', plazo_meses: 10, valor_total: 35000000, valor_mensual: 3500000, forma_pago: 'Mensual', poliza: 'Cumplimiento', riesgo_arl: 'I', estado: 'Vigente' },
  ]);
}

module.exports = { seed };
