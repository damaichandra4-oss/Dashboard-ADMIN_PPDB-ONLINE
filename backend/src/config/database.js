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

// Fallback in-memory state if MySQL server is offline
export const fallbackStore = {
  users: [...initialUsers],
  jalur: [...initialJalur],
  pendaftar: [...initialPendaftar],
  pembayaran: [...initialPembayaran],
  pengumuman: [...initialPengumuman],
  pengaturan: { ...initialPengaturan }
};

export async function initDatabase() {
  try {
    // 1. First test root connection without DB to create database if not exists
    const adminConnection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: Number(process.env.DB_PORT) || 3306,
      connectTimeout: 3000
    });

    await adminConnection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'ppdb_db'}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await adminConnection.end();

    // 2. Create connection pool to the database
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ppdb_db',
      port: Number(process.env.DB_PORT) || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    const conn = await pool.getConnection();
    console.log(`[Database] Successfully connected to MySQL database: ${process.env.DB_NAME || 'ppdb_db'}`);
    conn.release();
    isMySQLConnected = true;

    // Check if tables exist, otherwise auto-create tables
    await autoSetupTables();
  } catch (error) {
    console.warn(`[Database] Notice: MySQL server connection failed (${error.code || error.message}).`);
    console.warn(`[Database] Resilient fallback mode ACTIVATED: using in-memory store with full mock dataset.`);
    isMySQLConnected = false;
  }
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

    // Check count of users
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
