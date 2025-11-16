// db.js
import sql from 'mssql';
import dotenv from 'dotenv';
dotenv.config();

const {
  DB_USER,
  DB_PASSWORD,
  DB_DATABASE,
  DB_SERVER
} = process.env;

const sqlConfig = {
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_DATABASE,
  server: DB_SERVER,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  },
  options: { trustServerCertificate: true },
  connectionTimeout: 30000,
  requestTimeout: 120000
};

let pool = null;

export async function initDB() {
  if (pool) return pool; // kalau sudah konek, jangan connect lagi

  try { 
    console.log("[DB] Connecting to SQL Server...");
    pool = await new sql.ConnectionPool(sqlConfig).connect();
    console.log("[DB] SQL Server connected");


    return pool;
  } catch (err) {
    console.error("[DB] Error connecting to SQL Server:", err);
    process.exit(1);
  } 
}

// biar model bisa akses pool tanpa connect ulang
export async function getPool() {
  if (!pool) {
    await initDB();
  }
  return pool;
}
 