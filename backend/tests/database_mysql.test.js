import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { resolveMySqlConfig, initializeDatabase, getDbStatus, closeDatabase } from '../src/db/connection.js';
import { repository } from '../src/db/repository.js';

describe('MySQL Primary Application Database Architecture & Fail-Safe Tests', () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    await closeDatabase();
    process.env = { ...originalEnv };
  });

  afterEach(async () => {
    await closeDatabase();
    process.env = { ...originalEnv };
  });

  describe('1. Configuration Resolution & Environment Variables', () => {
    it('parses a standard MySQL DATABASE_URL correctly', () => {
      const mockEnv = {
        DATABASE_URL: 'mysql://playclean_user:secret_pass@db.example.com:3307/playclean_db'
      };

      const config = resolveMySqlConfig(mockEnv);
      assert.strictEqual(config.host, 'db.example.com');
      assert.strictEqual(config.port, 3307);
      assert.strictEqual(config.user, 'playclean_user');
      assert.strictEqual(config.password, 'secret_pass');
      assert.strictEqual(config.database, 'playclean_db');
      assert.strictEqual(config.isConfigured, true);
    });

    it('parses URL-encoded credentials in DATABASE_URL', () => {
      const mockEnv = {
        DATABASE_URL: 'mysql://user%40domain:p%40ss%3Aword@localhost:3306/playclean'
      };

      const config = resolveMySqlConfig(mockEnv);
      assert.strictEqual(config.user, 'user@domain');
      assert.strictEqual(config.password, 'p@ss:word');
      assert.strictEqual(config.database, 'playclean');
    });

    it('resolves discrete MYSQL_* environment variables when DATABASE_URL is not set', () => {
      const mockEnv = {
        MYSQL_HOST: '127.0.0.1',
        MYSQL_PORT: '3308',
        MYSQL_USER: 'custom_admin',
        MYSQL_PASSWORD: 'custom_password_123',
        MYSQL_DATABASE: 'playclean_staging',
        MYSQL_SSL: 'true',
        MYSQL_CONNECTION_LIMIT: '25'
      };

      const config = resolveMySqlConfig(mockEnv);
      assert.strictEqual(config.host, '127.0.0.1');
      assert.strictEqual(config.port, 3308);
      assert.strictEqual(config.user, 'custom_admin');
      assert.strictEqual(config.password, 'custom_password_123');
      assert.strictEqual(config.database, 'playclean_staging');
      assert.strictEqual(config.connectionLimit, 25);
      assert.ok(config.ssl);
      assert.strictEqual(config.isConfigured, true);
    });

    it('resolves discrete DB_* alias environment variables', () => {
      const mockEnv = {
        DB_HOST: 'cluster.internal',
        DB_PORT: '3306',
        DB_USER: 'db_app_user',
        DB_PASSWORD: 'secure_pwd',
        DB_NAME: 'playclean_prod'
      };

      const config = resolveMySqlConfig(mockEnv);
      assert.strictEqual(config.host, 'cluster.internal');
      assert.strictEqual(config.user, 'db_app_user');
      assert.strictEqual(config.password, 'secure_pwd');
      assert.strictEqual(config.database, 'playclean_prod');
    });

    it('reports isConfigured: false when no MySQL variables are present', () => {
      const mockEnv = {};
      const config = resolveMySqlConfig(mockEnv);
      assert.strictEqual(config.isConfigured, false);
      assert.strictEqual(config.host, 'localhost');
      assert.strictEqual(config.database, 'playclean');
    });
  });

  describe('2. Production Fail-Safe Startup Guarantees', () => {
    it('fails safely and throws fatal error in production when MySQL is unconfigured', async () => {
      delete process.env.DATABASE_URL;
      delete process.env.MYSQL_HOST;
      delete process.env.DB_HOST;
      delete process.env.MYSQL_USER;
      delete process.env.DB_USER;
      delete process.env.MYSQL_DATABASE;
      delete process.env.DB_NAME;
      process.env.NODE_ENV = 'production';
      process.env.ALLOW_IN_MEMORY_FALLBACK = 'false';

      await assert.rejects(
        async () => {
          await initializeDatabase();
        },
        /FATAL: MySQL database is required in production/
      );

      const status = getDbStatus();
      assert.strictEqual(status.connected, false);
      assert.strictEqual(status.fallbackActive, false);
    });

    it('fails safely and throws fatal error in production when MySQL connection is unreachable', async () => {
      // Point to an invalid host with 200ms timeout
      process.env.DATABASE_URL = 'mysql://nonexistent_user:bad_pass@127.0.0.1:1/playclean';
      process.env.NODE_ENV = 'production';
      process.env.ALLOW_IN_MEMORY_FALLBACK = 'false';
      process.env.MYSQL_CONNECT_TIMEOUT = '300';

      await assert.rejects(
        async () => {
          await initializeDatabase();
        },
        /FATAL: Failed to connect to production MySQL database/
      );

      const status = getDbStatus();
      assert.strictEqual(status.connected, false);
      assert.strictEqual(status.fallbackActive, false);
    });
  });

  describe('3. Local Development Fallback Behavior', () => {
    it('safely activates in-memory store in development when MySQL is offline', async () => {
      // Offline port in development
      process.env.DATABASE_URL = 'mysql://root:wrongpassword@127.0.0.1:1/playclean';
      process.env.NODE_ENV = 'development';
      process.env.MYSQL_CONNECT_TIMEOUT = '300';

      const status = await initializeDatabase();
      assert.strictEqual(status.connected, false);
      assert.strictEqual(status.driver, 'memory');
      assert.strictEqual(status.fallbackActive, true);
      assert.ok(status.error, 'Error message should be recorded in status');

      // Verify repository operations function via development fallback
      const user = await repository.users.findByEmail('aarav@playclean.org');
      assert.ok(user, 'Seeded demo user should be available via fallback');
      assert.strictEqual(user.role, 'athlete');
    });

    it('allows updating user profile attributes and records state properly', async () => {
      process.env.NODE_ENV = 'development';
      await initializeDatabase();

      const user = await repository.users.findByEmail('aarav@playclean.org');
      assert.ok(user);

      await repository.users.update(user.id, { preferred_language: 'ta' });
      const updatedUser = await repository.users.findById(user.id);
      assert.strictEqual(updatedUser.preferred_language, 'ta');
    });

    it('supports curriculum findOrCreateQuestion with question_text column naming', async () => {
      process.env.NODE_ENV = 'development';
      await initializeDatabase();

      const newQ = await repository.quizzes.findOrCreateQuestion('test-q-schema-1', {
        question_text: 'What is the WADA in-competition threshold for pseudoephedrine?',
        options: ['50 mcg/mL', '150 mcg/mL', '300 mcg/mL', 'Zero tolerance'],
        correct_index: 1,
        topic: 'Stimulants'
      });

      assert.ok(newQ);
      assert.strictEqual(newQ.id, 'test-q-schema-1');
      assert.strictEqual(newQ.question_text, 'What is the WADA in-competition threshold for pseudoephedrine?');
      assert.strictEqual(newQ.correct_option_index, 1);
    });
  });
});
