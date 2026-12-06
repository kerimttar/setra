const { Pool } = require('pg');
require('dotenv').config();

const isProduction = Boolean(process.env.DATABASE_URL);

const pool = isProduction
    ? new Pool({
          connectionString: process.env.DATABASE_URL,
          ssl: {
              rejectUnauthorized: false,
          },
      })
    : new Pool({
          user: process.env.DB_USER,
          host: process.env.DB_HOST,
          database: process.env.DB_NAME,
          password: process.env.DB_PASSWORD,
          port: process.env.DB_PORT,
      });

pool.on('connect', () => {
    console.log('PostgreSQL veritabanına başarıyla bağlanıldı.');
});

pool.on('error', (err) => {
    console.error('Beklenmeyen veritabanı hatası:', err);
});

module.exports = pool;