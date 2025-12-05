// routes/authRoutes.js
const express = require('express');
const { pool } = require('../database/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const logger = require('../src/config/logger');

const router = express.Router();

router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const userUuid = uuidv4();

        const newUserQuery = `INSERT INTO users (uuid, email, password_hash) VALUES ($1, $2, $3) RETURNING uuid, email`;
        const result = await pool.query(newUserQuery, [userUuid, email, passwordHash]);
        
        res.status(201).json({ status: "success", data: result.rows[0] });
    } catch (error) {
        logger.error(`Error Registro: ${error.message}`, { stack: error.stack });
        if (error.code === '23505') return res.status(409).json({ status: "error", message: "El email ya existe." });
        res.status(500).json({ status: "error", message: "Error interno." });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        
        if (result.rows.length === 0) return res.status(401).json({ message: "Credenciales inválidas" });
        
        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        
        if (!isMatch) return res.status(401).json({ message: "Credenciales inválidas" });

        const token = jwt.sign({ user: { uuid: user.uuid } }, process.env.JWT_SECRET, { expiresIn: '7d' });
        
        res.status(200).json({ status: "success", token: token });
    } catch (error) {
        logger.error(`Error Login: ${error.message}`, { stack: error.stack });
        res.status(500).json({ status: "error", message: "Error interno." });
    }
});

module.exports = router;