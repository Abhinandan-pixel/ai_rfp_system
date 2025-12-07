import path from 'path';
import sqlite3 from 'sqlite3';
import seedVendors from './seed.js';
import { open } from 'sqlite';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db;
// SQLite DB init
const initDB = async () => {
  if(db) {
    console.log('Returning existing db connection');
    return db;
  };

  const dbPath = path.join(__dirname, '../db/rfp.db');
  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS rfps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      structured_json TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS vendors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT
    );

    CREATE TABLE IF NOT EXISTS proposals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rfp_id INTEGER,
      vendor_id INTEGER,
      structured_json TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (rfp_id) REFERENCES rfps(id),
      FOREIGN KEY (vendor_id) REFERENCES vendors(id)
    );

    CREATE TABLE IF NOT EXISTS mailtrap_state (
      last_id TEXT PRIMARY KEY,
      value TEXT
    );

    INSERT OR IGNORE INTO mailtrap_state (last_id, value) VALUES ('last_message_id', '0');
  `);
  
  await seedVendors(db);
  return db;
};

export const getDbConnection = () => {
  return db;
}

export default initDB;
