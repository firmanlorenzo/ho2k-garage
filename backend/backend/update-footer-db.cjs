require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
});
pool.query(`
  ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS footer_desc TEXT DEFAULT 'Platform e-commerce bengkel motor terpadu. Spare parts ori & servis motor profesional.',
  ADD COLUMN IF NOT EXISTS contact_address TEXT DEFAULT 'Surabaya, Jawa Timur',
  ADD COLUMN IF NOT EXISTS contact_phone TEXT DEFAULT '0812-0000-0001',
  ADD COLUMN IF NOT EXISTS contact_email TEXT DEFAULT 'admin@ho2kgarage.com';
`).then(() => { console.log('SUKSES!'); pool.end(); });
