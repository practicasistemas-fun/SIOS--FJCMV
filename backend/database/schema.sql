-- Generado automáticamente desde src/catalog/modules.js
CREATE DATABASE IF NOT EXISTS `funjcmv` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `funjcmv`;

CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nombre_completo` VARCHAR(150) NOT NULL,
  `usuario` VARCHAR(50) NOT NULL,
  `email` VARCHAR(150) NULL,
  `password` VARCHAR(100) NULL,
  `rol_id` INT NOT NULL,
  `sede_id` INT NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_usuarios_usuario` (`usuario`),
  KEY `ix_usuarios_rol_id` (`rol_id`),
  KEY `ix_usuarios_sede_id` (`sede_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `roles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nombre` VARCHAR(150) NOT NULL,
  `modulos` VARCHAR(255) NULL,
  `descripcion` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_roles_nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `sedes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo_habilitacion` VARCHAR(150) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `nit` VARCHAR(150) NULL,
  `direccion` VARCHAR(150) NULL,
  `telefono` VARCHAR(150) NULL,
  `ciudad` VARCHAR(150) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `entidades` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `nit` VARCHAR(150) NULL,
  `tipo` ENUM('EPS','ARL','Prepagada','SOAT','Particular','Régimen especial') NULL,
  `regimen` ENUM('Contributivo','Subsidiado','Otro') NULL,
  `telefono` VARCHAR(150) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_entidades_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `especialidades` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `profesionales` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tipo_documento` ENUM('CC','TI','RC','CE','PA','PPT','NIT') NULL,
  `documento` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `registro_medico` VARCHAR(150) NULL,
  `especialidad_id` INT NULL,
  `telefono` VARCHAR(150) NULL,
  `email` VARCHAR(150) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_profesionales_documento` (`documento`),
  KEY `ix_profesionales_especialidad_id` (`especialidad_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `consultorios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `sede_id` INT NULL,
  `tipo` ENUM('Consulta','Procedimientos','Odontología','Terapias') NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_consultorios_sede_id` (`sede_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `parametros` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `clave` VARCHAR(80) NOT NULL,
  `valor` VARCHAR(150) NULL,
  `descripcion` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_parametros_clave` (`clave`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `pacientes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tipo_documento` ENUM('CC','TI','RC','CE','PA','PPT','NIT') NOT NULL,
  `documento` VARCHAR(20) NOT NULL,
  `primer_nombre` VARCHAR(150) NOT NULL,
  `segundo_nombre` VARCHAR(150) NULL,
  `primer_apellido` VARCHAR(150) NOT NULL,
  `segundo_apellido` VARCHAR(150) NULL,
  `fecha_nacimiento` DATE NOT NULL,
  `sexo` ENUM('M','F','I') NOT NULL,
  `grupo_sanguineo` ENUM('O+','O-','A+','A-','B+','B-','AB+','AB-') NULL,
  `telefono` VARCHAR(150) NULL,
  `email` VARCHAR(150) NULL,
  `direccion` VARCHAR(150) NULL,
  `municipio` VARCHAR(150) NULL,
  `entidad_id` INT NULL,
  `regimen` ENUM('Contributivo','Subsidiado','Particular','Otro') NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_pacientes_documento` (`documento`),
  KEY `ix_pacientes_entidad_id` (`entidad_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `citas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `profesional_id` INT NOT NULL,
  `consultorio_id` INT NULL,
  `fecha` DATE NOT NULL,
  `hora` TIME NOT NULL,
  `tipo` ENUM('Primera vez','Control','Procedimiento','Telemedicina') NULL,
  `estado` ENUM('Asignada','Confirmada','Atendida','Cancelada','Inasistencia') NULL DEFAULT 'Asignada',
  `motivo` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_citas_paciente_id` (`paciente_id`),
  KEY `ix_citas_profesional_id` (`profesional_id`),
  KEY `ix_citas_consultorio_id` (`consultorio_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `consultas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `profesional_id` INT NOT NULL,
  `cita_id` INT NULL,
  `fecha` DATETIME NOT NULL,
  `motivo_consulta` TEXT NOT NULL,
  `enfermedad_actual` TEXT NULL,
  `antecedentes` TEXT NULL,
  `examen_fisico` TEXT NULL,
  `diagnostico_cie10` VARCHAR(10) NULL,
  `diagnostico_desc` VARCHAR(150) NULL,
  `plan` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_consultas_paciente_id` (`paciente_id`),
  KEY `ix_consultas_profesional_id` (`profesional_id`),
  KEY `ix_consultas_cita_id` (`cita_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `ordenes_medicas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `profesional_id` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `tipo` ENUM('Laboratorio','Imagenología','Procedimiento','Interconsulta','Terapia') NOT NULL,
  `descripcion` TEXT NOT NULL,
  `estado` ENUM('Pendiente','Autorizada','Realizada','Anulada') NULL DEFAULT 'Pendiente',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_ordenes_medicas_paciente_id` (`paciente_id`),
  KEY `ix_ordenes_medicas_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `incapacidades` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `profesional_id` INT NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `dias` INT NOT NULL,
  `diagnostico_cie10` VARCHAR(10) NULL,
  `origen` ENUM('Enfermedad general','Accidente laboral','Licencia maternidad','Licencia paternidad') NULL,
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_incapacidades_paciente_id` (`paciente_id`),
  KEY `ix_incapacidades_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `servicios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo_cups` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `tipo` ENUM('Consulta','Procedimiento','Laboratorio','Imagen','Medicamento','Estancia','Otro') NULL,
  `valor` DECIMAL(14,2) NOT NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_servicios_codigo_cups` (`codigo_cups`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `contratos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `entidad_id` INT NOT NULL,
  `numero` VARCHAR(40) NOT NULL,
  `fecha_inicio` DATE NULL,
  `fecha_fin` DATE NULL,
  `modalidad` ENUM('Evento','Cápita','PGP','Paquete') NULL,
  `valor` DECIMAL(14,2) NULL,
  `estado` ENUM('Vigente','Vencido','Liquidado') NULL DEFAULT 'Vigente',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_contratos_entidad_id` (`entidad_id`),
  UNIQUE KEY `uq_contratos_numero` (`numero`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `facturas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `prefijo` VARCHAR(10) NULL DEFAULT 'FE',
  `numero` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `paciente_id` INT NOT NULL,
  `entidad_id` INT NULL,
  `contrato_id` INT NULL,
  `subtotal` DECIMAL(14,2) NULL DEFAULT 0,
  `copago` DECIMAL(14,2) NULL DEFAULT 0,
  `descuento` DECIMAL(14,2) NULL DEFAULT 0,
  `total` DECIMAL(14,2) NULL DEFAULT 0,
  `estado` ENUM('Borrador','Emitida','Radicada','Pagada','Anulada') NULL DEFAULT 'Borrador',
  `cufe` VARCHAR(150) NULL,
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_facturas_paciente_id` (`paciente_id`),
  KEY `ix_facturas_entidad_id` (`entidad_id`),
  KEY `ix_facturas_contrato_id` (`contrato_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `factura_detalle` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `factura_id` INT NOT NULL,
  `servicio_id` INT NOT NULL,
  `cantidad` INT NOT NULL DEFAULT 1,
  `valor_unitario` DECIMAL(14,2) NOT NULL,
  `valor_total` DECIMAL(14,2) NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_factura_detalle_factura_id` (`factura_id`),
  KEY `ix_factura_detalle_servicio_id` (`servicio_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `glosas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `factura_id` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `codigo_glosa` VARCHAR(10) NULL,
  `valor` DECIMAL(14,2) NOT NULL,
  `motivo` TEXT NULL,
  `estado` ENUM('Recibida','Respondida','Aceptada','Levantada') NULL DEFAULT 'Recibida',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_glosas_factura_id` (`factura_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `recaudos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `factura_id` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `valor` DECIMAL(14,2) NOT NULL,
  `medio_pago` ENUM('Efectivo','Transferencia','Tarjeta','Cheque','Consignación') NULL,
  `referencia` VARCHAR(150) NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_recaudos_factura_id` (`factura_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `terceros` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tipo_documento` ENUM('CC','TI','RC','CE','PA','PPT','NIT') NULL,
  `documento` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `direccion` VARCHAR(150) NULL,
  `telefono` VARCHAR(150) NULL,
  `email` VARCHAR(150) NULL,
  `tipo` ENUM('Cliente','Proveedor','Empleado','Entidad','Otro') NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_terceros_documento` (`documento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `centros_costo` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_centros_costo_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `cuentas_contables` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `naturaleza` ENUM('Débito','Crédito') NOT NULL,
  `nivel` INT NULL,
  `auxiliar` TINYINT(1) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_cuentas_contables_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `comprobantes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tipo` ENUM('Ingreso','Egreso','Nota contable','Causación') NOT NULL,
  `numero` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `tercero_id` INT NULL,
  `concepto` TEXT NULL,
  `total_debito` DECIMAL(14,2) NULL DEFAULT 0,
  `total_credito` DECIMAL(14,2) NULL DEFAULT 0,
  `estado` ENUM('Borrador','Contabilizado','Anulado') NULL DEFAULT 'Borrador',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_comprobantes_tercero_id` (`tercero_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `movimientos_contables` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `comprobante_id` INT NOT NULL,
  `cuenta_id` INT NOT NULL,
  `tercero_id` INT NULL,
  `centro_costo_id` INT NULL,
  `detalle` VARCHAR(150) NULL,
  `debito` DECIMAL(14,2) NULL DEFAULT 0,
  `credito` DECIMAL(14,2) NULL DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_movimientos_contables_comprobante_id` (`comprobante_id`),
  KEY `ix_movimientos_contables_cuenta_id` (`cuenta_id`),
  KEY `ix_movimientos_contables_tercero_id` (`tercero_id`),
  KEY `ix_movimientos_contables_centro_costo_id` (`centro_costo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `equipos_imagen` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `modalidad` ENUM('RX','TAC','RM','Ecografía','Mamografía','Densitometría') NULL,
  `sala` VARCHAR(150) NULL,
  `estado` ENUM('Operativo','Mantenimiento','Fuera de servicio') NULL DEFAULT 'Operativo',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `estudios_imagen` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo_cups` VARCHAR(20) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `modalidad` ENUM('RX','TAC','RM','Ecografía','Mamografía','Densitometría') NULL,
  `preparacion` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `ordenes_imagen` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `profesional_id` INT NULL,
  `estudio_id` INT NOT NULL,
  `equipo_id` INT NULL,
  `fecha_programada` DATETIME NULL,
  `prioridad` ENUM('Rutina','Prioritario','Urgente') NULL DEFAULT 'Rutina',
  `estado` ENUM('Solicitada','Programada','Realizada','Informada','Cancelada') NULL DEFAULT 'Solicitada',
  `indicacion` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_ordenes_imagen_paciente_id` (`paciente_id`),
  KEY `ix_ordenes_imagen_profesional_id` (`profesional_id`),
  KEY `ix_ordenes_imagen_estudio_id` (`estudio_id`),
  KEY `ix_ordenes_imagen_equipo_id` (`equipo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `informes_imagen` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `orden_id` INT NOT NULL,
  `radiologo_id` INT NOT NULL,
  `fecha` DATETIME NOT NULL,
  `hallazgos` TEXT NOT NULL,
  `conclusion` TEXT NULL,
  `estado` ENUM('Preliminar','Final') NULL DEFAULT 'Preliminar',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_informes_imagen_orden_id` (`orden_id`),
  KEY `ix_informes_imagen_radiologo_id` (`radiologo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `triage` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `fecha_hora` DATETIME NOT NULL,
  `nivel` ENUM('I','II','III','IV','V') NOT NULL,
  `motivo` TEXT NOT NULL,
  `ta` VARCHAR(10) NULL,
  `fc` INT NULL,
  `fr` INT NULL,
  `temperatura` DECIMAL(12,2) NULL,
  `spo2` INT NULL,
  `profesional_id` INT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_triage_paciente_id` (`paciente_id`),
  KEY `ix_triage_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `atenciones_urgencias` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `triage_id` INT NULL,
  `profesional_id` INT NULL,
  `fecha_ingreso` DATETIME NOT NULL,
  `diagnostico_cie10` VARCHAR(10) NULL,
  `conducta` TEXT NULL,
  `estado` ENUM('En atención','Observación','Hospitalizado','Remitido','Alta') NULL DEFAULT 'En atención',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_atenciones_urgencias_paciente_id` (`paciente_id`),
  KEY `ix_atenciones_urgencias_triage_id` (`triage_id`),
  KEY `ix_atenciones_urgencias_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `observacion_urgencias` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `atencion_id` INT NOT NULL,
  `fecha_hora` DATETIME NOT NULL,
  `nota` TEXT NOT NULL,
  `profesional_id` INT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_observacion_urgencias_atencion_id` (`atencion_id`),
  KEY `ix_observacion_urgencias_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `egresos_urgencias` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `atencion_id` INT NOT NULL,
  `fecha_hora` DATETIME NOT NULL,
  `tipo_egreso` ENUM('Alta','Hospitalización','Remisión','Voluntario','Fallecido') NOT NULL,
  `diagnostico_cie10` VARCHAR(10) NULL,
  `indicaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_egresos_urgencias_atencion_id` (`atencion_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `productos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(30) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `categoria` ENUM('Insumo médico','Medicamento','Aseo','Papelería','Equipo','Otro') NULL,
  `unidad` ENUM('Unidad','Caja','Frasco','Ampolla','Tableta','Paquete') NULL,
  `stock` DECIMAL(12,2) NULL DEFAULT 0,
  `stock_minimo` DECIMAL(12,2) NULL DEFAULT 0,
  `costo` DECIMAL(14,2) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_productos_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `bodegas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `sede_id` INT NULL,
  `responsable` VARCHAR(150) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_bodegas_sede_id` (`sede_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `proveedores` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nit` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `contacto` VARCHAR(150) NULL,
  `telefono` VARCHAR(150) NULL,
  `email` VARCHAR(150) NULL,
  `direccion` VARCHAR(150) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_proveedores_nit` (`nit`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `ordenes_compra` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `numero` VARCHAR(30) NOT NULL,
  `proveedor_id` INT NOT NULL,
  `bodega_id` INT NULL,
  `fecha` DATE NOT NULL,
  `total` DECIMAL(14,2) NULL,
  `estado` ENUM('Borrador','Enviada','Recibida parcial','Recibida','Anulada') NULL DEFAULT 'Borrador',
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_ordenes_compra_numero` (`numero`),
  KEY `ix_ordenes_compra_proveedor_id` (`proveedor_id`),
  KEY `ix_ordenes_compra_bodega_id` (`bodega_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `movimientos_inventario` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `producto_id` INT NOT NULL,
  `bodega_id` INT NOT NULL,
  `tipo` ENUM('Entrada','Salida','Ajuste +','Ajuste -') NOT NULL,
  `cantidad` DECIMAL(12,2) NOT NULL,
  `costo_unitario` DECIMAL(14,2) NULL,
  `fecha` DATETIME NOT NULL,
  `documento_ref` VARCHAR(150) NULL,
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_movimientos_inventario_producto_id` (`producto_id`),
  KEY `ix_movimientos_inventario_bodega_id` (`bodega_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `aspirantes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `documento` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `telefono` VARCHAR(150) NULL,
  `email` VARCHAR(150) NULL,
  `profesion` VARCHAR(150) NULL,
  `cargo_id` INT NULL,
  `tipo_vinculacion` ENUM('Nómina','OPS') NOT NULL,
  `fecha_postulacion` DATE NOT NULL,
  `estado` ENUM('Postulado','Entrevista','Pruebas','Seleccionado','Descartado') NULL DEFAULT 'Postulado',
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_aspirantes_cargo_id` (`cargo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `cargos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `area` VARCHAR(150) NULL,
  `salario_base` DECIMAL(14,2) NULL,
  `riesgo_arl` ENUM('I','II','III','IV','V') NULL DEFAULT 'I',
  `funciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `empleados` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tipo_documento` ENUM('CC','TI','RC','CE','PA','PPT','NIT') NULL DEFAULT 'CC',
  `documento` VARCHAR(20) NOT NULL,
  `nombres` VARCHAR(150) NOT NULL,
  `apellidos` VARCHAR(150) NOT NULL,
  `fecha_nacimiento` DATE NULL,
  `telefono` VARCHAR(150) NULL,
  `email` VARCHAR(150) NULL,
  `direccion` VARCHAR(150) NULL,
  `cargo_id` INT NULL,
  `fecha_ingreso` DATE NULL,
  `eps` VARCHAR(150) NULL,
  `afp` VARCHAR(150) NULL,
  `cesantias` VARCHAR(150) NULL,
  `caja_compensacion` VARCHAR(150) NULL,
  `banco` VARCHAR(150) NULL,
  `tipo_cuenta` ENUM('Ahorros','Corriente') NULL,
  `numero_cuenta` VARCHAR(30) NULL,
  `estado` ENUM('Activo','Vacaciones','Incapacitado','Licencia','Retirado') NULL DEFAULT 'Activo',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_empleados_documento` (`documento`),
  KEY `ix_empleados_cargo_id` (`cargo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `contratos_laborales` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `numero` VARCHAR(30) NOT NULL,
  `empleado_id` INT NOT NULL,
  `cargo_id` INT NOT NULL,
  `tipo` ENUM('Término indefinido','Término fijo','Obra o labor','Aprendizaje') NOT NULL,
  `jornada` ENUM('Tiempo completo','Medio tiempo','Por turnos') NULL DEFAULT 'Tiempo completo',
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NULL,
  `periodo_prueba_dias` INT NULL DEFAULT 60,
  `salario` DECIMAL(14,2) NOT NULL,
  `auxilio_transporte` TINYINT(1) NULL,
  `riesgo_arl` ENUM('I','II','III','IV','V') NULL DEFAULT 'I',
  `sede_id` INT NULL,
  `estado` ENUM('En trámite','Vigente','Terminado','Liquidado') NULL DEFAULT 'En trámite',
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_contratos_laborales_numero` (`numero`),
  KEY `ix_contratos_laborales_empleado_id` (`empleado_id`),
  KEY `ix_contratos_laborales_cargo_id` (`cargo_id`),
  KEY `ix_contratos_laborales_sede_id` (`sede_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `nominas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `periodo` VARCHAR(7) NOT NULL,
  `tipo` ENUM('Mensual','1ª quincena','2ª quincena') NULL DEFAULT 'Mensual',
  `contrato_id` INT NOT NULL,
  `empleado_id` INT NULL,
  `dias_laborados` INT NOT NULL DEFAULT 30,
  `salario_basico` DECIMAL(14,2) NULL,
  `auxilio_transporte` DECIMAL(14,2) NULL,
  `horas_extra` DECIMAL(14,2) NULL DEFAULT 0,
  `recargos` DECIMAL(14,2) NULL DEFAULT 0,
  `bonificaciones` DECIMAL(14,2) NULL DEFAULT 0,
  `total_devengado` DECIMAL(14,2) NULL,
  `salud` DECIMAL(14,2) NULL,
  `pension` DECIMAL(14,2) NULL,
  `fondo_solidaridad` DECIMAL(14,2) NULL,
  `otras_deducciones` DECIMAL(14,2) NULL DEFAULT 0,
  `total_deducciones` DECIMAL(14,2) NULL,
  `neto` DECIMAL(14,2) NULL,
  `estado` ENUM('Liquidada','Aprobada','Pagada') NULL DEFAULT 'Liquidada',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_nominas_contrato_id` (`contrato_id`),
  KEY `ix_nominas_empleado_id` (`empleado_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `contratistas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `tipo_documento` ENUM('CC','TI','RC','CE','PA','PPT','NIT') NULL DEFAULT 'CC',
  `documento` VARCHAR(20) NOT NULL,
  `nombres` VARCHAR(150) NOT NULL,
  `apellidos` VARCHAR(150) NOT NULL,
  `profesion` VARCHAR(150) NULL,
  `telefono` VARCHAR(150) NULL,
  `email` VARCHAR(150) NULL,
  `direccion` VARCHAR(150) NULL,
  `rut_actualizado` TINYINT(1) NULL,
  `eps` VARCHAR(150) NULL,
  `afp` VARCHAR(150) NULL,
  `arl` VARCHAR(150) NULL,
  `banco` VARCHAR(150) NULL,
  `tipo_cuenta` ENUM('Ahorros','Corriente') NULL,
  `numero_cuenta` VARCHAR(30) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_contratistas_documento` (`documento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `contratos_ops` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `numero` VARCHAR(30) NOT NULL,
  `contratista_id` INT NOT NULL,
  `objeto` TEXT NOT NULL,
  `dependencia` VARCHAR(150) NULL,
  `supervisor_id` INT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NOT NULL,
  `plazo_meses` DECIMAL(12,2) NULL,
  `valor_total` DECIMAL(14,2) NOT NULL,
  `valor_mensual` DECIMAL(14,2) NOT NULL,
  `forma_pago` ENUM('Mensual','Por entregables','Pago único') NULL DEFAULT 'Mensual',
  `cdp_id` INT NULL,
  `rp_id` INT NULL,
  `poliza` ENUM('No requiere','Cumplimiento','Cumplimiento y calidad') NULL DEFAULT 'No requiere',
  `numero_poliza` VARCHAR(150) NULL,
  `riesgo_arl` ENUM('I','II','III','IV','V') NULL DEFAULT 'I',
  `estado` ENUM('En trámite','Vigente','Suspendido','Terminado','Liquidado') NULL DEFAULT 'En trámite',
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_contratos_ops_numero` (`numero`),
  KEY `ix_contratos_ops_contratista_id` (`contratista_id`),
  KEY `ix_contratos_ops_supervisor_id` (`supervisor_id`),
  KEY `ix_contratos_ops_cdp_id` (`cdp_id`),
  KEY `ix_contratos_ops_rp_id` (`rp_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `cuentas_cobro_ops` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `contrato_ops_id` INT NOT NULL,
  `contratista_id` INT NULL,
  `periodo` VARCHAR(7) NOT NULL,
  `fecha_radicacion` DATE NOT NULL,
  `valor_cobrado` DECIMAL(14,2) NOT NULL,
  `planilla_pila` VARCHAR(150) NOT NULL,
  `ibc` DECIMAL(14,2) NULL,
  `aporte_salud` DECIMAL(14,2) NULL,
  `aporte_pension` DECIMAL(14,2) NULL,
  `aporte_arl` DECIMAL(14,2) NULL,
  `retencion_fuente` DECIMAL(14,2) NULL DEFAULT 0,
  `otros_descuentos` DECIMAL(14,2) NULL DEFAULT 0,
  `valor_neto` DECIMAL(14,2) NULL,
  `informe_actividades` TEXT NULL,
  `estado` ENUM('Radicada','Aprobada por supervisor','Rechazada','Pagada') NULL DEFAULT 'Radicada',
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_cuentas_cobro_ops_contrato_ops_id` (`contrato_ops_id`),
  KEY `ix_cuentas_cobro_ops_contratista_id` (`contratista_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `novedades_rh` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `empleado_id` INT NOT NULL,
  `tipo` ENUM('Vacaciones','Incapacidad','Licencia','Hora extra','Permiso','Sanción') NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NULL,
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_novedades_rh_empleado_id` (`empleado_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `turnos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `empleado_id` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `hora_inicio` TIME NOT NULL,
  `hora_fin` TIME NOT NULL,
  `servicio` VARCHAR(150) NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_turnos_empleado_id` (`empleado_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `examenes_lab` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo_cups` VARCHAR(20) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `seccion` ENUM('Hematología','Química','Inmunología','Microbiología','Uroanálisis','Coprología','Otro') NULL,
  `tipo_muestra` ENUM('Sangre','Orina','Heces','Secreción','Otro') NULL,
  `valor_referencia` VARCHAR(150) NULL,
  `unidad` VARCHAR(20) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `ordenes_lab` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `profesional_id` INT NULL,
  `fecha` DATETIME NOT NULL,
  `prioridad` ENUM('Rutina','Urgente') NULL DEFAULT 'Rutina',
  `estado` ENUM('Solicitada','Muestra tomada','En proceso','Validada','Entregada') NULL DEFAULT 'Solicitada',
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_ordenes_lab_paciente_id` (`paciente_id`),
  KEY `ix_ordenes_lab_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `muestras_lab` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `orden_id` INT NOT NULL,
  `tipo_muestra` ENUM('Sangre','Orina','Heces','Secreción','Otro') NOT NULL,
  `codigo_barras` VARCHAR(40) NULL,
  `fecha_toma` DATETIME NOT NULL,
  `tomada_por` VARCHAR(150) NULL,
  `estado` ENUM('Tomada','Recibida','Rechazada') NULL DEFAULT 'Tomada',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_muestras_lab_orden_id` (`orden_id`),
  UNIQUE KEY `uq_muestras_lab_codigo_barras` (`codigo_barras`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `resultados_lab` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `orden_id` INT NOT NULL,
  `examen_id` INT NOT NULL,
  `resultado` VARCHAR(150) NOT NULL,
  `unidad` VARCHAR(20) NULL,
  `valor_referencia` VARCHAR(150) NULL,
  `observacion` TEXT NULL,
  `validado_por` VARCHAR(150) NULL,
  `fecha_validacion` DATETIME NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_resultados_lab_orden_id` (`orden_id`),
  KEY `ix_resultados_lab_examen_id` (`examen_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `programas_pyp` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `poblacion_objetivo` VARCHAR(150) NULL,
  `descripcion` TEXT NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `inscripciones_pyp` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `programa_id` INT NOT NULL,
  `fecha_inscripcion` DATE NOT NULL,
  `estado` ENUM('Activo','Inasistente','Egresado') NULL DEFAULT 'Activo',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_inscripciones_pyp_paciente_id` (`paciente_id`),
  KEY `ix_inscripciones_pyp_programa_id` (`programa_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `controles_pyp` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `inscripcion_id` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `profesional_id` INT NULL,
  `peso` DECIMAL(12,2) NULL,
  `talla` DECIMAL(12,2) NULL,
  `ta` VARCHAR(10) NULL,
  `observaciones` TEXT NULL,
  `proximo_control` DATE NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_controles_pyp_inscripcion_id` (`inscripcion_id`),
  KEY `ix_controles_pyp_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `vacunacion` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `vacuna` VARCHAR(150) NOT NULL,
  `dosis` ENUM('1ª','2ª','3ª','Refuerzo','Única') NOT NULL,
  `lote` VARCHAR(150) NULL,
  `fecha_aplicacion` DATE NOT NULL,
  `aplicada_por` VARCHAR(150) NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_vacunacion_paciente_id` (`paciente_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `rubros_presupuestales` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(30) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `tipo` ENUM('Ingreso','Gasto') NOT NULL,
  `nivel` INT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_rubros_presupuestales_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `apropiaciones` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `vigencia` INT NOT NULL,
  `rubro_id` INT NOT NULL,
  `valor_inicial` DECIMAL(14,2) NOT NULL,
  `adiciones` DECIMAL(14,2) NULL DEFAULT 0,
  `reducciones` DECIMAL(14,2) NULL DEFAULT 0,
  `valor_definitivo` DECIMAL(14,2) NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_apropiaciones_rubro_id` (`rubro_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `cdp` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `numero` VARCHAR(30) NOT NULL,
  `fecha` DATE NOT NULL,
  `rubro_id` INT NOT NULL,
  `valor` DECIMAL(14,2) NOT NULL,
  `objeto` TEXT NULL,
  `estado` ENUM('Expedido','Comprometido','Anulado') NULL DEFAULT 'Expedido',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_cdp_numero` (`numero`),
  KEY `ix_cdp_rubro_id` (`rubro_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `registros_presupuestales` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `numero` VARCHAR(30) NOT NULL,
  `cdp_id` INT NOT NULL,
  `tercero_id` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `valor` DECIMAL(14,2) NOT NULL,
  `objeto` TEXT NULL,
  `estado` ENUM('Vigente','Anulado','Pagado') NULL DEFAULT 'Vigente',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_registros_presupuestales_numero` (`numero`),
  KEY `ix_registros_presupuestales_cdp_id` (`cdp_id`),
  KEY `ix_registros_presupuestales_tercero_id` (`tercero_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `traslados_presupuestales` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `fecha` DATE NOT NULL,
  `rubro_origen_id` INT NOT NULL,
  `rubro_destino_id` INT NOT NULL,
  `valor` DECIMAL(14,2) NOT NULL,
  `acto_administrativo` VARCHAR(150) NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_traslados_presupuestales_rubro_origen_id` (`rubro_origen_id`),
  KEY `ix_traslados_presupuestales_rubro_destino_id` (`rubro_destino_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `auditoria_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `fecha` DATETIME NULL,
  `usuario` VARCHAR(150) NULL,
  `accion` VARCHAR(20) NULL,
  `entidad` VARCHAR(60) NULL,
  `registro_id` INT NULL,
  `detalle` TEXT NULL,
  `ip` VARCHAR(45) NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `auditoria_cuentas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `factura_id` INT NOT NULL,
  `auditor` VARCHAR(150) NULL,
  `fecha` DATE NOT NULL,
  `valor_auditado` DECIMAL(14,2) NULL,
  `valor_glosado` DECIMAL(14,2) NULL,
  `estado` ENUM('Pendiente','En revisión','Conciliada','Cerrada') NULL DEFAULT 'Pendiente',
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_auditoria_cuentas_factura_id` (`factura_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `hallazgos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `fecha` DATE NOT NULL,
  `modulo` VARCHAR(150) NULL,
  `tipo` ENUM('Clínico','Administrativo','Financiero','Calidad') NULL,
  `descripcion` TEXT NOT NULL,
  `responsable` VARCHAR(150) NULL,
  `plan_accion` TEXT NULL,
  `estado` ENUM('Abierto','En seguimiento','Cerrado') NULL DEFAULT 'Abierto',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `ingresos_hospitalarios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `cama_id` INT NOT NULL,
  `profesional_id` INT NULL,
  `fecha_ingreso` DATETIME NOT NULL,
  `origen` ENUM('Urgencias','Consulta externa','Remisión','Programado') NULL,
  `diagnostico_cie10` VARCHAR(10) NULL,
  `estado` ENUM('Hospitalizado','Egresado') NULL DEFAULT 'Hospitalizado',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_ingresos_hospitalarios_paciente_id` (`paciente_id`),
  KEY `ix_ingresos_hospitalarios_cama_id` (`cama_id`),
  KEY `ix_ingresos_hospitalarios_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `camas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NOT NULL,
  `pabellon_id` INT NOT NULL,
  `tipo` ENUM('Adulto','Pediátrica','Cuna','UCI') NULL,
  `estado` ENUM('Disponible','Ocupada','Mantenimiento','Reservada') NULL DEFAULT 'Disponible',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_camas_codigo` (`codigo`),
  KEY `ix_camas_pabellon_id` (`pabellon_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `pabellones` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo` VARCHAR(20) NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `servicio` ENUM('Medicina interna','Cirugía','Pediatría','Ginecobstetricia','UCI','Otro') NULL,
  `sede_id` INT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_pabellones_sede_id` (`sede_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `evoluciones` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ingreso_id` INT NOT NULL,
  `fecha_hora` DATETIME NOT NULL,
  `profesional_id` INT NOT NULL,
  `subjetivo` TEXT NULL,
  `objetivo` TEXT NULL,
  `analisis` TEXT NULL,
  `plan` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_evoluciones_ingreso_id` (`ingreso_id`),
  KEY `ix_evoluciones_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `notas_enfermeria` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ingreso_id` INT NOT NULL,
  `fecha_hora` DATETIME NOT NULL,
  `nota` TEXT NOT NULL,
  `responsable` VARCHAR(150) NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_notas_enfermeria_ingreso_id` (`ingreso_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `egresos_hospitalarios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ingreso_id` INT NOT NULL,
  `fecha_egreso` DATETIME NOT NULL,
  `tipo` ENUM('Alta médica','Remisión','Voluntario','Fallecido') NOT NULL,
  `diagnostico_cie10` VARCHAR(10) NULL,
  `resumen` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_egresos_hospitalarios_ingreso_id` (`ingreso_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `medicamentos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `codigo_cum` VARCHAR(30) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `principio_activo` VARCHAR(150) NULL,
  `concentracion` VARCHAR(150) NULL,
  `forma_farmaceutica` ENUM('Tableta','Cápsula','Jarabe','Ampolla','Crema','Inhalador','Otro') NULL,
  `via` ENUM('Oral','IV','IM','SC','Tópica','Inhalada') NULL,
  `pbs` TINYINT(1) NULL,
  `controlado` TINYINT(1) NULL,
  `stock` DECIMAL(12,2) NULL DEFAULT 0,
  `stock_minimo` DECIMAL(12,2) NULL DEFAULT 0,
  `precio` DECIMAL(14,2) NULL,
  `activo` TINYINT(1) NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_medicamentos_codigo_cum` (`codigo_cum`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `formulas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paciente_id` INT NOT NULL,
  `profesional_id` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `diagnostico_cie10` VARCHAR(10) NULL,
  `estado` ENUM('Pendiente','Dispensada parcial','Dispensada','Anulada') NULL DEFAULT 'Pendiente',
  `observaciones` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_formulas_paciente_id` (`paciente_id`),
  KEY `ix_formulas_profesional_id` (`profesional_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `formula_detalle` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `formula_id` INT NOT NULL,
  `medicamento_id` INT NOT NULL,
  `dosis` VARCHAR(150) NULL,
  `frecuencia` VARCHAR(150) NULL,
  `duracion_dias` INT NULL,
  `cantidad` INT NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_formula_detalle_formula_id` (`formula_id`),
  KEY `ix_formula_detalle_medicamento_id` (`medicamento_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `dispensaciones` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `formula_id` INT NULL,
  `medicamento_id` INT NOT NULL,
  `cantidad` DECIMAL(12,2) NOT NULL,
  `fecha` DATETIME NOT NULL,
  `lote` VARCHAR(150) NULL,
  `dispensado_por` VARCHAR(150) NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_dispensaciones_formula_id` (`formula_id`),
  KEY `ix_dispensaciones_medicamento_id` (`medicamento_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS `devoluciones_farmacia` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medicamento_id` INT NOT NULL,
  `cantidad` DECIMAL(12,2) NOT NULL,
  `fecha` DATETIME NOT NULL,
  `lote` VARCHAR(150) NULL,
  `motivo` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `ix_devoluciones_farmacia_medicamento_id` (`medicamento_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `usuarios` ADD CONSTRAINT `fk_usuarios_rol_id` FOREIGN KEY (`rol_id`) REFERENCES `roles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `usuarios` ADD CONSTRAINT `fk_usuarios_sede_id` FOREIGN KEY (`sede_id`) REFERENCES `sedes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `profesionales` ADD CONSTRAINT `fk_profesionales_especialidad_id` FOREIGN KEY (`especialidad_id`) REFERENCES `especialidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `consultorios` ADD CONSTRAINT `fk_consultorios_sede_id` FOREIGN KEY (`sede_id`) REFERENCES `sedes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `pacientes` ADD CONSTRAINT `fk_pacientes_entidad_id` FOREIGN KEY (`entidad_id`) REFERENCES `entidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `citas` ADD CONSTRAINT `fk_citas_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `citas` ADD CONSTRAINT `fk_citas_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `citas` ADD CONSTRAINT `fk_citas_consultorio_id` FOREIGN KEY (`consultorio_id`) REFERENCES `consultorios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `consultas` ADD CONSTRAINT `fk_consultas_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `consultas` ADD CONSTRAINT `fk_consultas_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `consultas` ADD CONSTRAINT `fk_consultas_cita_id` FOREIGN KEY (`cita_id`) REFERENCES `citas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_medicas` ADD CONSTRAINT `fk_ordenes_medicas_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_medicas` ADD CONSTRAINT `fk_ordenes_medicas_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `incapacidades` ADD CONSTRAINT `fk_incapacidades_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `incapacidades` ADD CONSTRAINT `fk_incapacidades_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `contratos` ADD CONSTRAINT `fk_contratos_entidad_id` FOREIGN KEY (`entidad_id`) REFERENCES `entidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `facturas` ADD CONSTRAINT `fk_facturas_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `facturas` ADD CONSTRAINT `fk_facturas_entidad_id` FOREIGN KEY (`entidad_id`) REFERENCES `entidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `facturas` ADD CONSTRAINT `fk_facturas_contrato_id` FOREIGN KEY (`contrato_id`) REFERENCES `contratos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `factura_detalle` ADD CONSTRAINT `fk_factura_detalle_factura_id` FOREIGN KEY (`factura_id`) REFERENCES `facturas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `factura_detalle` ADD CONSTRAINT `fk_factura_detalle_servicio_id` FOREIGN KEY (`servicio_id`) REFERENCES `servicios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `glosas` ADD CONSTRAINT `fk_glosas_factura_id` FOREIGN KEY (`factura_id`) REFERENCES `facturas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `recaudos` ADD CONSTRAINT `fk_recaudos_factura_id` FOREIGN KEY (`factura_id`) REFERENCES `facturas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `comprobantes` ADD CONSTRAINT `fk_comprobantes_tercero_id` FOREIGN KEY (`tercero_id`) REFERENCES `terceros`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `movimientos_contables` ADD CONSTRAINT `fk_movimientos_contables_comprobante_id` FOREIGN KEY (`comprobante_id`) REFERENCES `comprobantes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `movimientos_contables` ADD CONSTRAINT `fk_movimientos_contables_cuenta_id` FOREIGN KEY (`cuenta_id`) REFERENCES `cuentas_contables`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `movimientos_contables` ADD CONSTRAINT `fk_movimientos_contables_tercero_id` FOREIGN KEY (`tercero_id`) REFERENCES `terceros`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `movimientos_contables` ADD CONSTRAINT `fk_movimientos_contables_centro_costo_id` FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costo`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_imagen` ADD CONSTRAINT `fk_ordenes_imagen_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_imagen` ADD CONSTRAINT `fk_ordenes_imagen_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_imagen` ADD CONSTRAINT `fk_ordenes_imagen_estudio_id` FOREIGN KEY (`estudio_id`) REFERENCES `estudios_imagen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_imagen` ADD CONSTRAINT `fk_ordenes_imagen_equipo_id` FOREIGN KEY (`equipo_id`) REFERENCES `equipos_imagen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `informes_imagen` ADD CONSTRAINT `fk_informes_imagen_orden_id` FOREIGN KEY (`orden_id`) REFERENCES `ordenes_imagen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `informes_imagen` ADD CONSTRAINT `fk_informes_imagen_radiologo_id` FOREIGN KEY (`radiologo_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `triage` ADD CONSTRAINT `fk_triage_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `triage` ADD CONSTRAINT `fk_triage_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `atenciones_urgencias` ADD CONSTRAINT `fk_atenciones_urgencias_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `atenciones_urgencias` ADD CONSTRAINT `fk_atenciones_urgencias_triage_id` FOREIGN KEY (`triage_id`) REFERENCES `triage`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `atenciones_urgencias` ADD CONSTRAINT `fk_atenciones_urgencias_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `observacion_urgencias` ADD CONSTRAINT `fk_observacion_urgencias_atencion_id` FOREIGN KEY (`atencion_id`) REFERENCES `atenciones_urgencias`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `observacion_urgencias` ADD CONSTRAINT `fk_observacion_urgencias_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `egresos_urgencias` ADD CONSTRAINT `fk_egresos_urgencias_atencion_id` FOREIGN KEY (`atencion_id`) REFERENCES `atenciones_urgencias`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `bodegas` ADD CONSTRAINT `fk_bodegas_sede_id` FOREIGN KEY (`sede_id`) REFERENCES `sedes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_compra` ADD CONSTRAINT `fk_ordenes_compra_proveedor_id` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_compra` ADD CONSTRAINT `fk_ordenes_compra_bodega_id` FOREIGN KEY (`bodega_id`) REFERENCES `bodegas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `movimientos_inventario` ADD CONSTRAINT `fk_movimientos_inventario_producto_id` FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `movimientos_inventario` ADD CONSTRAINT `fk_movimientos_inventario_bodega_id` FOREIGN KEY (`bodega_id`) REFERENCES `bodegas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `aspirantes` ADD CONSTRAINT `fk_aspirantes_cargo_id` FOREIGN KEY (`cargo_id`) REFERENCES `cargos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `empleados` ADD CONSTRAINT `fk_empleados_cargo_id` FOREIGN KEY (`cargo_id`) REFERENCES `cargos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `contratos_laborales` ADD CONSTRAINT `fk_contratos_laborales_empleado_id` FOREIGN KEY (`empleado_id`) REFERENCES `empleados`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `contratos_laborales` ADD CONSTRAINT `fk_contratos_laborales_cargo_id` FOREIGN KEY (`cargo_id`) REFERENCES `cargos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `contratos_laborales` ADD CONSTRAINT `fk_contratos_laborales_sede_id` FOREIGN KEY (`sede_id`) REFERENCES `sedes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `nominas` ADD CONSTRAINT `fk_nominas_contrato_id` FOREIGN KEY (`contrato_id`) REFERENCES `contratos_laborales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `nominas` ADD CONSTRAINT `fk_nominas_empleado_id` FOREIGN KEY (`empleado_id`) REFERENCES `empleados`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `contratos_ops` ADD CONSTRAINT `fk_contratos_ops_contratista_id` FOREIGN KEY (`contratista_id`) REFERENCES `contratistas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `contratos_ops` ADD CONSTRAINT `fk_contratos_ops_supervisor_id` FOREIGN KEY (`supervisor_id`) REFERENCES `empleados`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `contratos_ops` ADD CONSTRAINT `fk_contratos_ops_cdp_id` FOREIGN KEY (`cdp_id`) REFERENCES `cdp`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `contratos_ops` ADD CONSTRAINT `fk_contratos_ops_rp_id` FOREIGN KEY (`rp_id`) REFERENCES `registros_presupuestales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `cuentas_cobro_ops` ADD CONSTRAINT `fk_cuentas_cobro_ops_contrato_ops_id` FOREIGN KEY (`contrato_ops_id`) REFERENCES `contratos_ops`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `cuentas_cobro_ops` ADD CONSTRAINT `fk_cuentas_cobro_ops_contratista_id` FOREIGN KEY (`contratista_id`) REFERENCES `contratistas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `novedades_rh` ADD CONSTRAINT `fk_novedades_rh_empleado_id` FOREIGN KEY (`empleado_id`) REFERENCES `empleados`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `turnos` ADD CONSTRAINT `fk_turnos_empleado_id` FOREIGN KEY (`empleado_id`) REFERENCES `empleados`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_lab` ADD CONSTRAINT `fk_ordenes_lab_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ordenes_lab` ADD CONSTRAINT `fk_ordenes_lab_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `muestras_lab` ADD CONSTRAINT `fk_muestras_lab_orden_id` FOREIGN KEY (`orden_id`) REFERENCES `ordenes_lab`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `resultados_lab` ADD CONSTRAINT `fk_resultados_lab_orden_id` FOREIGN KEY (`orden_id`) REFERENCES `ordenes_lab`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `resultados_lab` ADD CONSTRAINT `fk_resultados_lab_examen_id` FOREIGN KEY (`examen_id`) REFERENCES `examenes_lab`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `inscripciones_pyp` ADD CONSTRAINT `fk_inscripciones_pyp_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `inscripciones_pyp` ADD CONSTRAINT `fk_inscripciones_pyp_programa_id` FOREIGN KEY (`programa_id`) REFERENCES `programas_pyp`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `controles_pyp` ADD CONSTRAINT `fk_controles_pyp_inscripcion_id` FOREIGN KEY (`inscripcion_id`) REFERENCES `inscripciones_pyp`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `controles_pyp` ADD CONSTRAINT `fk_controles_pyp_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `vacunacion` ADD CONSTRAINT `fk_vacunacion_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `apropiaciones` ADD CONSTRAINT `fk_apropiaciones_rubro_id` FOREIGN KEY (`rubro_id`) REFERENCES `rubros_presupuestales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `cdp` ADD CONSTRAINT `fk_cdp_rubro_id` FOREIGN KEY (`rubro_id`) REFERENCES `rubros_presupuestales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `registros_presupuestales` ADD CONSTRAINT `fk_registros_presupuestales_cdp_id` FOREIGN KEY (`cdp_id`) REFERENCES `cdp`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `registros_presupuestales` ADD CONSTRAINT `fk_registros_presupuestales_tercero_id` FOREIGN KEY (`tercero_id`) REFERENCES `terceros`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `traslados_presupuestales` ADD CONSTRAINT `fk_traslados_presupuestales_rubro_origen_id` FOREIGN KEY (`rubro_origen_id`) REFERENCES `rubros_presupuestales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `traslados_presupuestales` ADD CONSTRAINT `fk_traslados_presupuestales_rubro_destino_id` FOREIGN KEY (`rubro_destino_id`) REFERENCES `rubros_presupuestales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `auditoria_cuentas` ADD CONSTRAINT `fk_auditoria_cuentas_factura_id` FOREIGN KEY (`factura_id`) REFERENCES `facturas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ingresos_hospitalarios` ADD CONSTRAINT `fk_ingresos_hospitalarios_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ingresos_hospitalarios` ADD CONSTRAINT `fk_ingresos_hospitalarios_cama_id` FOREIGN KEY (`cama_id`) REFERENCES `camas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ingresos_hospitalarios` ADD CONSTRAINT `fk_ingresos_hospitalarios_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `camas` ADD CONSTRAINT `fk_camas_pabellon_id` FOREIGN KEY (`pabellon_id`) REFERENCES `pabellones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `pabellones` ADD CONSTRAINT `fk_pabellones_sede_id` FOREIGN KEY (`sede_id`) REFERENCES `sedes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `evoluciones` ADD CONSTRAINT `fk_evoluciones_ingreso_id` FOREIGN KEY (`ingreso_id`) REFERENCES `ingresos_hospitalarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `evoluciones` ADD CONSTRAINT `fk_evoluciones_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `notas_enfermeria` ADD CONSTRAINT `fk_notas_enfermeria_ingreso_id` FOREIGN KEY (`ingreso_id`) REFERENCES `ingresos_hospitalarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `egresos_hospitalarios` ADD CONSTRAINT `fk_egresos_hospitalarios_ingreso_id` FOREIGN KEY (`ingreso_id`) REFERENCES `ingresos_hospitalarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `formulas` ADD CONSTRAINT `fk_formulas_paciente_id` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `formulas` ADD CONSTRAINT `fk_formulas_profesional_id` FOREIGN KEY (`profesional_id`) REFERENCES `profesionales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `formula_detalle` ADD CONSTRAINT `fk_formula_detalle_formula_id` FOREIGN KEY (`formula_id`) REFERENCES `formulas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `formula_detalle` ADD CONSTRAINT `fk_formula_detalle_medicamento_id` FOREIGN KEY (`medicamento_id`) REFERENCES `medicamentos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `dispensaciones` ADD CONSTRAINT `fk_dispensaciones_formula_id` FOREIGN KEY (`formula_id`) REFERENCES `formulas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `dispensaciones` ADD CONSTRAINT `fk_dispensaciones_medicamento_id` FOREIGN KEY (`medicamento_id`) REFERENCES `medicamentos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `devoluciones_farmacia` ADD CONSTRAINT `fk_devoluciones_farmacia_medicamento_id` FOREIGN KEY (`medicamento_id`) REFERENCES `medicamentos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
