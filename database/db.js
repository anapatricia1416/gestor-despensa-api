// database/db.js
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    // AGREGA ESTO: Configuración SSL necesaria para Render
    ssl: process.env.DB_HOST !== 'localhost' ? { rejectUnauthorized: false } : false
});

module.exports = { pool };