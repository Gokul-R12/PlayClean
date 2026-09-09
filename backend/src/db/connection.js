import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let pool = null;
let dbStatus = {
  connected: false,
  driver: 'memory',
  host: null,
  port: null,
  database: null,
  error: null,
  fallbackActive: true
};

/**
 * Resolves MySQL connection configuration from DATABASE_URL or discrete environment variables.
 * Precedence: DATABASE_URL is parsed first; discrete variables act as overrides/fallbacks.
 */
export function resolveMySqlConfig(env = process.env) {
  const databaseUrl = env.DATABASE_URL;
  let parsed = {};

  if (databaseUrl && (databaseUrl.startsWith('mysql://') || databaseUrl.startsWith('mysql2://'))) {
    try {
      const url = new URL(databaseUrl);
      parsed = {
        host: url.hostname,
        port: url.port ? parseInt(url.port, 10) : 3306,
        user: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        database: url.pathname ? decodeURIComponent(url.pathname.replace(/^\//, '')) : undefined,
        ssl: url.searchParams.get('ssl') === 'true' || url.searchParams.get('ssl-mode') === 'REQUIRED'
      };
    } catch {
      // If URL parsing fails, fall back to regex
      const match = databaseUrl.match(/mysql:\/\/(?:([^:]+)(?::([^@]+))?@)?([^:\/]+)(?::(\d+))?(?:\/(.+))?/);
      if (match) {
        parsed = {
          user: match[1] || undefined,
          password: match[2] || undefined,
          host: match[3] || undefined,
          port: match[4] ? parseInt(match[4], 10) : 3306,
          database: match[5] || undefined
        };
      }
    }
  }

  const host = parsed.host || env.MYSQL_HOST || env.DB_HOST || 'localhost';
  const port = parsed.port || parseInt(env.MYSQL_PORT || env.DB_PORT || 3306, 10);
  const user = parsed.user || env.MYSQL_USER || env.DB_USER || 'root';
  const password = parsed.password ?? env.MYSQL_PASSWORD ?? env.DB_PASSWORD ?? '';
  const database = parsed.database || env.MYSQL_DATABASE || env.DB_NAME || 'playclean';
  const isSslEnabled = Boolean(parsed.ssl) || env.MYSQL_SSL === 'true' || env.DB_SSL === 'true';

  const connectionLimit = parseInt(env.MYSQL_CONNECTION_LIMIT || env.DB_CONNECTION_LIMIT || '10', 10);
  const connectTimeout = parseInt(env.MYSQL_CONNECT_TIMEOUT || env.DB_CONNECT_TIMEOUT || '4000', 10);

  const isConfigured = Boolean(
    databaseUrl ||
    env.MYSQL_HOST ||
    env.DB_HOST ||
    env.MYSQL_USER ||
    env.DB_USER ||
    env.MYSQL_DATABASE ||
    env.DB_NAME
  );

  return {
    host,
    port,
    user,
    password,
    database,
    ssl: isSslEnabled ? { rejectUnauthorized: env.MYSQL_SSL_REJECT_UNAUTHORIZED !== 'false' } : undefined,
    waitForConnections: true,
    connectionLimit,
    queueLimit: 0,
    connectTimeout,
    multipleStatements: true,
    isConfigured
  };
}

/**
 * Initializes the MySQL database connection pool.
 * - In production: strictly requires a functioning MySQL connection; fails safely if unavailable.
 * - In local development: falls back to in-memory repository with clear diagnostic warning.
 */
export const initializeDatabase = async () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const allowFallback = process.env.ALLOW_IN_MEMORY_FALLBACK === 'true';
  const config = resolveMySqlConfig();

  if (!config.isConfigured && isProduction && !allowFallback) {
    const errorMsg = 'FATAL: MySQL database is required in production. Configure DATABASE_URL or MYSQL_* environment variables.';
    dbStatus = {
      connected: false,
      driver: 'mysql',
      host: null,
      port: null,
      database: null,
      error: errorMsg,
      fallbackActive: false
    };
    console.error(`🚨 [DB Adapter] ${errorMsg}`);
    throw new Error(errorMsg);
  }

  if (!config.isConfigured && !isProduction) {
    dbStatus = {
      connected: false,
      driver: 'memory',
      host: null,
      port: null,
      database: null,
      error: 'No MySQL configuration provided in development. In-memory store active.',
      fallbackActive: true
    };
    console.log('ℹ️  [DB Adapter] No MySQL configuration provided. Using in-memory repository fallback for local development.');
    return dbStatus;
  }

  try {
    const { isConfigured, ...poolOptions } = config;
    pool = mysql.createPool(poolOptions);

    // Verify connectivity with a lightweight ping query
    const connection = await pool.getConnection();
    await connection.query('SELECT 1 as is_alive');
    connection.release();

    dbStatus = {
      connected: true,
      driver: 'mysql',
      host: config.host,
      port: config.port,
      database: config.database,
      error: null,
      fallbackActive: false
    };

    console.log(`✅ [DB Adapter] Connected to MySQL database '${dbStatus.database}' at ${dbStatus.host}:${dbStatus.port} (Pool size: ${config.connectionLimit})`);
    return dbStatus;
  } catch (err) {
    if (pool) {
      try {
        await pool.end();
      } catch {
        // ignore cleanup error
      }
      pool = null;
    }

    if (isProduction && !allowFallback) {
      const fatalMsg = `FATAL: Failed to connect to production MySQL database '${config.database}' at ${config.host}:${config.port} (${err.message}). Safe shutdown enforced.`;
      dbStatus = {
        connected: false,
        driver: 'mysql',
        host: config.host,
        port: config.port,
        database: config.database,
        error: err.message,
        fallbackActive: false
      };
      console.error(`🚨 [DB Adapter] ${fatalMsg}`);
      throw new Error(fatalMsg);
    }

    dbStatus = {
      connected: false,
      driver: 'memory',
      host: config.host,
      port: config.port,
      database: config.database,
      error: err.message,
      fallbackActive: true
    };
    console.warn(`⚠️  [DB Adapter] Could not connect to MySQL at ${config.host}:${config.port}/${config.database} (${err.message}). Local-development in-memory fallback is active.`);
    return dbStatus;
  }
};

export const getPool = () => pool;
export const getDbStatus = () => ({ ...dbStatus });
export const isDatabaseConnected = () => dbStatus.connected && pool !== null;

export const closeDatabase = async () => {
  if (pool) {
    try {
      await pool.end();
    } catch {
      // ignore
    }
    pool = null;
  }
  dbStatus = {
    connected: false,
    driver: 'memory',
    host: null,
    port: null,
    database: null,
    error: null,
    fallbackActive: true
  };
};
