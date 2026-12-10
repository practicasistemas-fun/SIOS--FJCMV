/**
 * Genera el DDL de MySQL a partir del catálogo de módulos.
 */
const { entities } = require('../catalog/modules');

function columnType(c) {
  switch (c.type) {
    case 'text': return 'TEXT';
    case 'modules': return 'VARCHAR(255)';
    case 'int': return 'INT';
    case 'ref': return 'INT';
    case 'decimal': return 'DECIMAL(12,2)';
    case 'money': return 'DECIMAL(14,2)';
    case 'date': return 'DATE';
    case 'datetime': return 'DATETIME';
    case 'time': return 'TIME';
    case 'bool': return 'TINYINT(1)';
    case 'enum': return `ENUM(${c.options.map((o) => `'${o.replace(/'/g, "''")}'`).join(',')})`;
    case 'password': return 'VARCHAR(100)';
    case 'email': return 'VARCHAR(150)';
    default: return `VARCHAR(${c.len || 150})`;
  }
}

function defaultClause(c) {
  if (c.default === undefined) return '';
  if (c.type === 'bool') return ` DEFAULT ${c.default ? 1 : 0}`;
  if (typeof c.default === 'number') return ` DEFAULT ${c.default}`;
  return ` DEFAULT '${String(c.default).replace(/'/g, "''")}'`;
}

function createTableSql(e) {
  const cols = ['  `id` INT AUTO_INCREMENT PRIMARY KEY'];
  for (const c of e.campos) {
    const notNull = c.required && c.type !== 'password' ? ' NOT NULL' : ' NULL';
    cols.push(`  \`${c.name}\` ${columnType(c)}${notNull}${defaultClause(c)}`);
  }
  cols.push('  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP');
  cols.push('  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
  for (const c of e.campos) {
    if (c.unique) cols.push(`  UNIQUE KEY \`uq_${e.tabla}_${c.name}\` (\`${c.name}\`)`);
    if (c.type === 'ref') cols.push(`  KEY \`ix_${e.tabla}_${c.name}\` (\`${c.name}\`)`);
  }
  return `CREATE TABLE IF NOT EXISTS \`${e.tabla}\` (\n${cols.join(',\n')}\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`;
}

function foreignKeysSql(e) {
  return e.campos
    .filter((c) => c.type === 'ref')
    .map((c) => `ALTER TABLE \`${e.tabla}\` ADD CONSTRAINT \`fk_${e.tabla}_${c.name}\` FOREIGN KEY (\`${c.name}\`) REFERENCES \`${entities[c.ref].tabla}\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;`);
}

function fullSchema() {
  const all = Object.values(entities);
  return {
    tables: all.map(createTableSql),
    fks: all.flatMap(foreignKeysSql),
  };
}

module.exports = { fullSchema };
