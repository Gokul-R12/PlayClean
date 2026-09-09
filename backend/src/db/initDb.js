import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { resolveMySqlConfig } from './connection.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runDatabaseInit(options = {}) {
  const config = resolveMySqlConfig();
  const args = process.argv.slice(2);
  const reset = options.reset || args.includes('--reset');
  const schemaOnly = options.schemaOnly || args.includes('--schema-only');
  const seedOnly = options.seedOnly || args.includes('--seed-only');

  console.log('====================================================');
  console.log('📦 PlayClean MySQL Database Initialization & Seed');
  console.log('====================================================');

  if (!config.isConfigured) {
    console.error('❌ MySQL configuration missing.');
    console.error('   Please define DATABASE_URL or discrete MYSQL_* variables in your .env file.');
    console.error('   Example: DATABASE_URL=mysql://root:password@localhost:3306/playclean');
    console.error('   Or: MYSQL_HOST=localhost, MYSQL_USER=root, MYSQL_PASSWORD=..., MYSQL_DATABASE=playclean');
    process.exit(1);
  }

  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../../database/seed.sql');

  const { database, host, port, user, password, ssl } = config;

  console.log(`🔌 Target Server  : ${host}:${port}`);
  console.log(`👤 User           : ${user}`);
  console.log(`🗄️  Database Target: ${database}`);
  console.log(`⚙️  Options        : ${reset ? 'RESET (Drop & Recreate)' : 'STANDARD (IF NOT EXISTS)'}`);
  console.log('----------------------------------------------------');

  let serverConn = null;
  let dbConn = null;

  try {
    // Step 1: Connect to server without database to create/verify database existence
    console.log(`1️⃣  Connecting to MySQL server at ${host}:${port}...`);
    serverConn = await mysql.createConnection({
      host,
      port,
      user,
      password,
      ssl,
      multipleStatements: true,
      connectTimeout: 5000
    });

    if (reset) {
      console.log(`⚠️  Dropping database '${database}' if it exists...`);
      await serverConn.query(`DROP DATABASE IF EXISTS \`${database}\`;`);
    }

    console.log(`2️⃣  Ensuring database '${database}' exists with utf8mb4 charset...`);
    await serverConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );
    await serverConn.end();
    serverConn = null;

    // Step 2: Connect to the target database
    console.log(`3️⃣  Connecting directly to database '${database}'...`);
    dbConn = await mysql.createConnection({
      host,
      port,
      user,
      password,
      database,
      ssl,
      multipleStatements: true,
      connectTimeout: 5000
    });

    // Step 3: Apply Schema
    if (!seedOnly) {
      if (!fs.existsSync(schemaPath)) {
        throw new Error(`Schema file not found at: ${schemaPath}`);
      }
      console.log(`4️⃣  Applying schema from: ${schemaPath}`);
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await dbConn.query('SET FOREIGN_KEY_CHECKS = 0;');
      await dbConn.query(schemaSql);
      await dbConn.query('SET FOREIGN_KEY_CHECKS = 1;');
      console.log('   ✅ Schema applied successfully.');
    }

    // Step 4: Apply Seed Data
    if (!schemaOnly) {
      if (fs.existsSync(seedPath)) {
        console.log(`5️⃣  Applying seed data from: ${seedPath}`);
        const seedSql = fs.readFileSync(seedPath, 'utf8');
        await dbConn.query('SET FOREIGN_KEY_CHECKS = 0;');
        await dbConn.query(seedSql);
        await dbConn.query('SET FOREIGN_KEY_CHECKS = 1;');
        console.log('   ✅ Seed records applied successfully.');
      } else {
        console.log(`ℹ️  No seed file found at ${seedPath}, skipping seed step.`);
      }
    }

    // Step 5: Verify Table Counts
    const [tables] = await dbConn.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = ?
    `, [database]);

    console.log('----------------------------------------------------');
    console.log(`🎉 Database ready! Total tables created: ${tables.length}`);
    tables.forEach(t => console.log(`   - ${t.TABLE_NAME || t.table_name}`));
    console.log('====================================================');

    await dbConn.end();
    dbConn = null;
    return true;
  } catch (error) {
    console.error('----------------------------------------------------');
    console.error(`❌ Database initialization failed: ${error.message}`);
    console.error('====================================================');
    if (serverConn) await serverConn.end().catch(() => {});
    if (dbConn) await dbConn.end().catch(() => {});
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw error;
  }
}

// Auto-run if executed directly via CLI
if (process.argv[1] && process.argv[1].endsWith('initDb.js')) {
  runDatabaseInit();
}
