const express = require('express');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');

const app = express();
app.set('trust proxy', true);
app.use(cors({ origin: config.corsOrigin.split(',') }));
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api', routes);

// Manejo centralizado de errores (incluye traducción de errores MySQL)
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const map = {
    ER_DUP_ENTRY: [409, 'Ya existe un registro con ese valor único'],
    ER_ROW_IS_REFERENCED_2: [409, 'No se puede eliminar: el registro está en uso en otro módulo'],
    ER_NO_REFERENCED_ROW_2: [400, 'Referencia inválida: el registro relacionado no existe'],
    ER_TRUNCATED_WRONG_VALUE: [400, 'Formato de dato inválido'],
    ER_DATA_TOO_LONG: [400, 'Un valor excede la longitud permitida'],
    ECONNREFUSED: [503, 'No hay conexión con la base de datos'],
  };
  const [status, message] = map[err.code] || [err.status || 500, err.status ? err.message : 'Error interno del servidor'];
  if (status >= 500) console.error(err);
  res.status(status).json({ message });
});

app.listen(config.port, () => console.log(`API FUNJCMV escuchando en http://localhost:${config.port}`));
