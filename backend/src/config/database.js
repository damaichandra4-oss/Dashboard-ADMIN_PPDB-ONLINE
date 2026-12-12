import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initialUsers, initialJalur, initialPendaftar, initialPembayaran, initialPengumuman, initialPengaturan } from '../utils/mockData.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let pool = null;
let isMySQLConnected = false;
let initPromise = null;

// Fallback in-memory state if MySQL server is offline
export const fallbackStore = {
  users: [...initialUsers],
  jalur: [...initialJalur],
  pendaftar: [...initialPendaftar],
  pembayaran: [...initialPembayaran],
  pengumuman: [...initialPengumuman],
  pengaturan: { ...initialPengaturan }
};

function getSSLConfig(host) {
  const useSSL =
    process.env.DB_SSL === 'true' ||
    (host && host.includes('tidbcloud.com')) ||
    (host && host !== 'localhost' && host !== '127.0.0.1' && process.env.DB_SSL !== 'false');

  if (!useSSL) return undefined;
  return {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
  };
}

export async function initDatabase() {
  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'ppdb_db';
  const port = Number(process.env.DB_PORT) || 3306;
  const ssl = getSSLConfig(host);

  try {
    // Only try CREATE DATABASE on local MySQL; cloud DBs (TiDB) already provision the database
    if (host === 'localhost' || host === '127.0.0.1') {
      try {
        const adminConnection = await mysql.createConnection({
          host,
          user,
          password,
          port,
          ssl,
          connectTimeout: 5000
        });
        await adminConnection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
        await adminConnection.end();
      } catch (adminErr) {
        console.warn('[Database] CREATE DATABASE skipped:', adminErr.message);
      }
    }

    // Create connection pool to the target database
    pool = mysql.createPool({
      host,
      user,
      password,
      database,
      port,
      ssl,
      waitForConnections: true,
      connectionLimit: process.env.VERCEL ? 3 : 10,
      queueLimit: 0,
      connectTimeout: 10000
    });

    const conn = await pool.getConnection();
    console.log(`[Database] Successfully connected to MySQL/TiDB database: ${database} (SSL: ${ssl ? 'ON' : 'OFF'})`);
    conn.release();
    isMySQLConnected = true;

    await autoSetupTables();
  } catch (error) {
    console.warn(`[Database] Notice: MySQL/TiDB connection failed (${error.code || error.message}).`);
    console.warn(`[Database] Resilient fallback mode ACTIVATED: using in-memory store with full mock dataset.`);
    isMySQLConnected = false;
  }
}

export async function ensureDatabase() {
  if (isMySQLConnected && pool) return;
  if (!initPromise) {
    initPromise = initDatabase().finally(() => {
      if (!isMySQLConnected) initPromise = null;
    });
  }
  await initPromise;
}

async function autoSetupTables() {
  if (!pool) return;
  try {
    const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      const statements = sql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.toLowerCase().startsWith('use ') && !s.toLowerCase().startsWith('create database'));
      for (const statement of statements) {
        await pool.query(statement);
      }
      console.log('[Database] Verified/created all tables from schema.sql');
    }

    const [userRows] = await pool.query('SELECT COUNT(*) as cnt FROM users');
    if (userRows[0]?.cnt === 0) {
      const seedPath = path.resolve(__dirname, '../../../database/seed.sql');
      if (fs.existsSync(seedPath)) {
        const seedSql = fs.readFileSync(seedPath, 'utf8');
        const seedStatements = seedSql
          .split(';')
          .map(s => s.trim())
          .filter(s => s.length > 0 && !s.toLowerCase().startsWith('use '));
        for (const st of seedStatements) {
          try {
            await pool.query(st);
          } catch (seedErr) {
            // ignore duplicate keys or warnings
          }
        }
        console.log('[Database] Seeded initial database records from seed.sql');
      }
    }
  } catch (err) {
    console.error('[Database] autoSetupTables notice:', err.message);
  }
}

export function getPool() {
  return pool;
}

export function getIsMySQLConnected() {
  return isMySQLConnected;
}
