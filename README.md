# FUNJCMV — Sistema de información

**Fundación Desarrollo Humano Juan Carlos Marrugo Vega** · *Es como estar en casa!*

Sistema de información con 8 módulos operativos + **Actualizar** y **Salir**.
La interfaz usa el logo y la paleta institucional de la Fundación:

| Color | Uso |
|---|---|
| `#0028A0` azul rey | Color principal, botones, títulos |
| `#00A0E0` azul cielo | Acentos, enlaces, foco |
| `#383080` morado | Talento Humano, degradados |

| Capa | Tecnología |
|------|------------|
| Frontend | Angular 19 (standalone, signals, lazy loading) |
| Backend | Node.js 18+ · Express · JWT · bcrypt |
| Base de datos | MySQL 8 (mysql2) |

---

## 1. Puesta en marcha (5 minutos)

### Requisitos
- Node.js 18 o superior
- MySQL 8 (local, XAMPP/Laragon, o con Docker: `docker compose up -d`)

### Backend
```bash
cd backend
cp .env.example .env        # ajuste usuario/clave de MySQL
npm install
npm run db:init             # crea BD, 54 tablas, llaves foráneas y datos demo
npm run dev                 # http://localhost:3000
```

### Frontend
```bash
cd frontend
npm install
npm start                   # http://localhost:4200
```

**Usuario demo:** `admin` / `Admin123*`

> **¿Ya tenía una base creada con una versión anterior?** Las tablas nuevas o modificadas
> no se agregan solas. En desarrollo ejecute `npm run db:reset`
> (borra y recrea la base `funjcmv` con datos demo).

---

## 2. Módulos y opciones

| Módulo | Opciones |
|---|---|
| **Administración** | Usuarios · Roles y permisos · Sedes · Entidades/EPS · Especialidades · Profesionales · Consultorios · Parámetros · Bitácora de auditoría |
| **Servicios Ambulatorios** | Pacientes · Agenda de citas (incluye *Agendar varias citas*) · Historia clínica/Consultas · Órdenes médicas · Incapacidades |
| **Facturación** | Tarifario CUPS · Contratos · Facturas · Detalle de facturas · Glosas · Recaudos |
| **Contabilidad** | Terceros · Centros de costo · Plan de cuentas (PUC) · Comprobantes · Movimientos |
| **Inventarios** | *Inventario:* Productos · Bodegas · Proveedores · Órdenes de compra · Movimientos (Kardex) — *Presupuesto:* Rubros · Apropiaciones · CDP · Registros presupuestales · Traslados |
| **Talento Humano** | Aspirantes/Selección · Cargos · Empleados (nómina) · Contratación por nómina · Liquidación de nómina · Contratistas OPS · Contratación OPS · Cuentas de cobro OPS · Novedades · Turnos |
| **Promoción y Prevención** | Programas · Inscripciones · Controles · Vacunación |
| **Farmacia** | Medicamentos · Fórmulas · Detalle de fórmulas · Dispensación · Devoluciones |
| **Actualizar** | Versión del servidor, novedades y sincronización de módulos/permisos |
| **Salir** | Cierre de sesión |

### Agenda: varias citas para un mismo paciente

En **Servicios Ambulatorios → Agenda de citas**, el botón **Agendar varias citas** abre un panel donde:
1. Se elige el paciente (muestra las citas próximas que ya tiene), el profesional, el consultorio y el tipo de cita.
2. Se agregan fechas una por una, o se **genera una serie**: desde una fecha, a una hora, con frecuencia
   diaria, semanal, cada 15 días o mensual, y el número de citas (máximo 60). Puede pasar al lunes
   las fechas que caen en domingo.
3. Al guardar se crean todas en una sola operación (`POST /api/citas/lote`). Si alguna fecha choca con
   otra cita del paciente, del profesional o del consultorio, no se guarda ninguna y se indica cuál falla.

### Talento Humano: contratación por nómina y por OPS

**Flujo de nómina:** Aspirante → Empleado → *Contratación por nómina* (número, tipo de contrato,
cargo, salario, jornada, riesgo ARL) → *Liquidación de nómina* por periodo.
- No permite salarios inferiores al SMMLV (excepto aprendizaje).
- El auxilio de transporte se marca solo si el salario es ≤ 2 SMMLV.
- La liquidación calcula salario básico proporcional a los días, auxilio de transporte,
  horas extra y recargos, salud 4 %, pensión 4 %, fondo de solidaridad (≥ 4 SMMLV) y neto a pagar.
- Exige que el contrato esté vigente.

**Flujo OPS:** Aspirante → Contratista → *Contratación OPS* (objeto, supervisor, plazo,
valor total, honorarios, CDP/RP, póliza, riesgo ARL) → *Cuentas de cobro* mensuales.
- El plazo en meses se calcula con las fechas.
- La cuenta de cobro exige planilla PILA y calcula el IBC (40 %, mínimo 1 y máximo 25 SMMLV)
  y los aportes de salud 12,5 %, pensión 16 % y ARL según el riesgo, para verificar el pago
  de seguridad social del contratista.
- Neto = valor cobrado − retención en la fuente − otros descuentos.
- No deja cobrar más que el saldo del contrato.

Los valores (SMMLV 2026 = $1.750.905, auxilio de transporte = $249.095, porcentajes) están en
**Administración → Parámetros** y se actualizan allí cada año, sin tocar código.

> Los cálculos son una base de trabajo: valídelos con el contador o el área jurídica de la
> Fundación (retención en la fuente, exoneraciones de aportes, prestaciones sociales).

### Reglas de negocio ya implementadas (`backend/src/hooks/index.js`)
- Facturas: subtotal y total se recalculan con el detalle, copago y descuento.
- Kardex: cada movimiento de inventario suma o resta stock y valida que no quede negativo.
- Farmacia: dispensar descuenta stock y las devoluciones lo reintegran.
- Agenda: un paciente puede tener varias citas en fechas distintas; no se permite que el paciente,
  el profesional o el consultorio tengan dos citas a la misma fecha y hora (las canceladas no cuentan).
- Contabilidad: totales débito/crédito del comprobante.
- Nómina, contratos de nómina, contratos OPS y cuentas de cobro (ver sección anterior).
- Apropiaciones (valor definitivo) calculadas.
- Usuarios: contraseñas con bcrypt.
- **Toda** creación, edición y eliminación queda en la bitácora (Administración → Bitácora de auditoría).

---

## 3. Arquitectura

```
funjcmv/
├── backend/
│   ├── src/
│   │   ├── catalog/modules.js   ← ★ FUENTE ÚNICA: módulos, opciones y campos
│   │   ├── core/
│   │   │   ├── crud.service.js  ← CRUD genérico (SQL seguro, paginación, búsqueda, auditoría)
│   │   │   ├── auth.js          ← login JWT + permisos por módulo
│   │   │   └── http-error.js
│   │   ├── hooks/index.js       ← reglas de negocio por entidad
│   │   ├── db/                  ← pool, generador de esquema, init y seed
│   │   ├── routes.js            ← /api/auth, /api/meta, /api/dashboard, /api/:entidad
│   │   └── server.js
│   └── database/schema.sql      ← generado (npm run db:schema)
├── frontend/src/app/
│   ├── core/                    ← servicios (auth, api, catálogo, toasts), guard, interceptor
│   ├── layout/shell.component   ← barra superior
│   ├── pages/
│   │   ├── login/               ← inicio de sesión
│   │   ├── home/                ← menú de módulos + indicadores
│   │   ├── module/              ← menú lateral con las opciones del módulo
│   │   ├── crud/                ← tabla + formulario dinámico (sirve para TODAS las opciones)
│   │   └── actualizar/
│   └── shared/logo.component.ts   ← logo oficial (public/logo-funjcmv.png, sin fondo)
└── docker-compose.yml           ← MySQL para desarrollo
```

**Idea central:** el sistema es *dirigido por metadatos*. Cada opción se define una sola vez en
`catalog/modules.js`, y a partir de ahí se generan:
1. La tabla en MySQL (`npm run db:init`).
2. Los endpoints REST `GET/POST/PUT/DELETE /api/<opcion>`.
3. El menú, la tabla y el formulario en Angular (que se leen de `GET /api/meta/modules`).

### API
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` | `{ usuario, password }` → `{ token, user }` |
| GET | `/api/meta/modules` | Módulos, opciones y campos (con permisos del usuario) |
| GET | `/api/dashboard` | Indicadores del inicio |
| GET | `/api/system/version` | Versión y novedades |
| GET | `/api/:entidad?page=1&size=20&q=texto&sort=campo&dir=asc&campo=valor` | Listado paginado con filtros |
| GET | `/api/:entidad/options?q=` | `[{ id, label }]` para selects |
| GET/PUT/DELETE | `/api/:entidad/:id` | Detalle / editar / eliminar |
| POST | `/api/citas/lote` | `{ paciente_id, profesional_id, consultorio_id, tipo, motivo, fechas: [{fecha, hora}] }` |
| POST | `/api/:entidad` | Crear |

---

## 4. Cómo seguir desarrollando

### Agregar una opción a un módulo
```js
// backend/src/catalog/modules.js → dentro de opciones del módulo
{ key: 'cirugias', nombre: 'Programación de cirugías', icono: 'surgical', display: ['id', 'fecha'], campos: [
  ref('paciente_id', 'Paciente', 'pacientes', { required: true }),
  f('fecha', 'Fecha', 'datetime', { required: true, list: true }),
  en('estado', 'Estado', ['Programada', 'Realizada', 'Cancelada'], { default: 'Programada' }),
] },
```
Luego `npm run db:init` y reiniciar el backend. Aparece sola en el menú, con tabla y formulario.
Íconos: https://fonts.google.com/icons (estilo *Rounded*).

### Agregar una regla de negocio
En `backend/src/hooks/index.js`, agregue `beforeSave`, `afterSave` o `afterDelete` para la entidad.
Todo corre en la misma transacción.

### Pantallas personalizadas
Cuando una opción necesite algo más que el CRUD (por ejemplo, una historia clínica con pestañas,
una agenda tipo calendario), cree un componente en `pages/` y añada una ruta
antes de `:entidad` en `module` dentro de `app.routes.ts`.

### Ideas de siguiente fase (roadmap)
- [ ] Factura electrónica DIAN y generación de **RIPS** (JSON, Res. 2275/2023)
- [ ] Agenda en vista calendario
- [ ] Historia clínica con pestañas y PDF de epicrisis/fórmula
- [ ] Autocompletar en selects grandes (pacientes) en lugar de lista de 50
- [ ] Reportes (ventas por EPS, ocupación, kardex valorizado)
- [ ] Migraciones versionadas (Knex/Prisma) cuando el esquema se estabilice
- [ ] Prestaciones sociales (prima, cesantías, intereses, vacaciones) y aportes patronales
- [ ] Nómina electrónica DIAN y archivo plano para PILA
- [ ] Generar en PDF el contrato OPS y la cuenta de cobro
- [ ] Pruebas unitarias (Jest / Jasmine)

---

## 5. Seguridad (antes de usar con datos reales)
- Cambie `JWT_SECRET` y la contraseña del usuario `admin`.
- Los datos de ejemplo son ficticios. La información clínica es sensible (Ley 1581 de 2012 y
  Res. 1995 de 1999 sobre historia clínica): use HTTPS, copias de seguridad y control de acceso.
- Sistema desarrollado para FUNJCMV; no tiene relación con ningún fabricante de software.
