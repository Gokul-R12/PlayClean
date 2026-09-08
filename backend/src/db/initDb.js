import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('❌ DATABASE_URL is not defined in environment.');
    process.exit(1);
  }

  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../../database/seed.sql');

  if (!fs.existsSync(schemaPath)) {
    console.error(`❌ Schema file not found at: ${schemaPath}`);
    process.exit(1);
  }

  try {
    console.log(`Connecting to MySQL database...`);
    const connection = await mysql.createConnection({
      uri: databaseUrl,
      multipleStatements: true
    });

    console.log(`Executing schema: ${schemaPath}`);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await connection.query(schemaSql);
    console.log(`✅ Schema applied successfully.`);

    if (fs.existsSync(seedPath)) {
      console.log(`Executing seed: ${seedPath}`);
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      await connection.query(seedSql);
      console.log(`✅ Seed data applied successfully.`);
    }

    await connection.end();
    console.log(`🎉 Database initialization complete.`);
  } catch (error) {
    console.error(`❌ Failed to initialize database: ${error.message}`);
    process.exit(1);
  }
}

initDatabase();
