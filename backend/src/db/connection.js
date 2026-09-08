import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let pool = null;
let dbStatus = {
  connected: false,
  driver: 'memory',
  host: null,
  database: null,
  error: null,
  fallbackActive: true
};

export const initializeDatabase = async () => {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl || !databaseUrl.startsWith('mysql')) {
    dbStatus = {
      connected: false,
      driver: 'memory',
      host: null,
      database: null,
      error: 'DATABASE_URL not configured for MySQL',
      fallbackActive: true
    };
    console.log('ℹ️  [DB Adapter] No MySQL DATABASE_URL configured. Using in-memory repository fallback.');
    return dbStatus;
  }

  try {
    pool = mysql.createPool({
      uri: databaseUrl,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 4000,
      multipleStatements: true
    });

    // Test connectivity
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT 1 as is_alive');
    connection.release();

    dbStatus = {
      connected: true,
      driver: 'mysql',
      host: pool.pool.config.connectionConfig.host,
      database: pool.pool.config.connectionConfig.database,
      error: null,
      fallbackActive: false
    };

    console.log(`✅ [DB Adapter] Connected to MySQL database '${dbStatus.database}' on ${dbStatus.host}`);
    return dbStatus;
  } catch (err) {
    dbStatus = {
      connected: false,
      driver: 'memory',
      host: null,
      database: null,
      error: err.message,
      fallbackActive: true
    };
    console.warn(`⚠️  [DB Adapter] Failed to connect to MySQL (${err.message}). Using in-memory repository fallback.`);
    return dbStatus;
  }
};

export const getPool = () => pool;
export const getDbStatus = () => ({ ...dbStatus });
export const isDatabaseConnected = () => dbStatus.connected && pool !== null;
