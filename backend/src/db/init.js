/**
 * Crea la base de datos, las tablas, llaves foráneas y datos de ejemplo.
 *   npm run db:init          → crea todo en MySQL
 *   npm run db:schema        → solo escribe database/schema.sql
 *   npm run db:reset         → BORRA la base de datos y la crea de nuevo (solo desarrollo)
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { db } = require('../config');
const { fullSchema } = require('./schema');
const { seed } = require('./seed');

async function main() {
  const { tables, fks } = fullSchema();
  const sqlFile = path.join(__dirname, '..', '..', 'database', 'schema.sql');
  fs.mkdirSync(path.dirname(sqlFile), { recursive: true });
  fs.writeFileSync(sqlFile, [
    '-- Generado automáticamente desde src/catalog/modules.js',
    `CREATE DATABASE IF NOT EXISTS \`${db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
    `USE \`${db.database}\`;`, '', ...tables, '', ...fks, '',
  ].join('\n'));
  console.log(`✔ Esquema escrito en ${sqlFile} (${tables.length} tablas)`);
  if (process.argv.includes('--only-sql')) return;

  const conn = await mysql.createConnection({ host: db.host, port: db.port, user: db.user, password: db.password });
  if (process.argv.includes('--reset')) {
    await conn.query(`DROP DATABASE IF EXISTS \`${db.database}\``);
    console.log(`⚠ Base de datos ${db.database} eliminada`);
  }
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.changeUser({ database: db.database });

  for (const t of tables) await conn.query(t);
  console.log(`✔ ${tables.length} tablas verificadas`);

  // Llaves foráneas: se ignoran las que ya existen
  let nuevas = 0;
  for (const fk of fks) {
    try { await conn.query(fk); nuevas++; } catch (e) {
      if (!['ER_DUP_KEYNAME', 'ER_FK_DUP_NAME', 'ER_DUP_KEY', 'ER_CANT_CREATE_TABLE'].includes(e.code)) throw e;
    }
  }
  console.log(`✔ Llaves foráneas (${nuevas} nuevas)`);

  await seed(conn);
  await conn.end();
  console.log('✔ Base de datos lista. Usuario: admin / Admin123*');
}

main().catch((e) => { console.error('✖ Error:', e.message); process.exit(1); });
