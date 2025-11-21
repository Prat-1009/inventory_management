import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.SQLITE_PATH || path.join(__dirname, '..', 'data.sqlite');

export const db = new sqlite3.Database(dbPath);

export function migrate() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      unit TEXT NOT NULL,
      category TEXT NOT NULL,
      brand TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      image TEXT
    );`);

    db.run(`CREATE TABLE IF NOT EXISTS inventory_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      productId INTEGER NOT NULL,
      oldStock INTEGER NOT NULL,
      newStock INTEGER NOT NULL,
      changedBy TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      FOREIGN KEY(productId) REFERENCES products(id)
    );`);
  });
}

if (process.argv[2] === 'migrate') {
  migrate();
  console.log('Migration complete.');
}

if (process.argv[2] === 'seed') {
  migrate();
  db.serialize(() => {
    const stmt = db.prepare(`INSERT OR IGNORE INTO products (name, unit, category, brand, stock, status, image) VALUES (?,?,?,?,?,?,?)`);
    const demo = [
      ['Apple iPhone 15', 'pcs', 'Mobiles', 'Apple', 10, 'In Stock', 'https://via.placeholder.com/64'],
      ['Samsung Galaxy S23', 'pcs', 'Mobiles', 'Samsung', 0, 'Out of Stock', 'https://via.placeholder.com/64'],
      ['Logitech MX Master 3S', 'pcs', 'Accessories', 'Logitech', 25, 'In Stock', 'https://via.placeholder.com/64']
    ];
    demo.forEach(p => stmt.run(p));
    stmt.finalize(() => console.log('Seeded demo products.'));
  });
}
