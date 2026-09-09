import { getPool, initializeDatabase } from './connection.js';

async function migrate() {
  await initializeDatabase();
  const pool = getPool();
  const columns = [
    'source_document VARCHAR(150)',
    'source_page INT',
    'source_citation TEXT',
    'grounding_quote TEXT'
  ];

  for (const colDef of columns) {
    const colName = colDef.split(' ')[0];
    try {
      await pool.query(`ALTER TABLE quiz_questions ADD COLUMN ${colDef};`);
      console.log(`✅ Added column ${colName} to quiz_questions`);
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME' || e.message.includes('Duplicate column')) {
        console.log(`ℹ️ Column ${colName} already exists in quiz_questions`);
      } else {
        console.log(`⚠️ Column check for ${colName}: ${e.message}`);
      }
    }
  }
  process.exit(0);
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(0);
});
