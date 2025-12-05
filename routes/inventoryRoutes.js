// routes/inventoryRoutes.js
const express = require('express');
const { pool } = require('../database/db');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const logger = require('../src/config/logger');

// Mapeos para traducir lo que envía el frontend a los IDs de la nueva BD
const unitMap = { 'pz': 1, 'kg': 2, 'L': 3, 'paq': 4, '': 1 };
const locationMap = { 'Nevera': 1, 'Despensa': 2, 'Congelador': 3, 'Otros': 4, '': 4 };

// GET: Usamos la VISTA (vw_inventory_details) para leer datos limpios
router.get('/', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM vw_inventory_details WHERE user_uuid = $1 ORDER BY expiry_date ASC`, 
            [req.user.uuid]
        );
        res.status(200).json({ status: "success", data: result.rows });
    } catch (error) {
        logger.error(`Error GET /inventory: ${error.message}`, { stack: error.stack });
        res.status(500).json({ status: "error", message: "Error interno del servidor." });
    }
});

// GET ALERTS: Usamos la VISTA + Lógica de fechas corregida
router.get('/alerts', authMiddleware, async (req, res) => {
    try {
        const queryText = `
            SELECT * FROM vw_inventory_details 
            WHERE user_uuid = $1 
            AND expiry_date BETWEEN CURRENT_DATE AND (CURRENT_DATE + 7)
            ORDER BY expiry_date ASC;
        `;
        const result = await pool.query(queryText, [req.user.uuid]);
        res.status(200).json({ status: "success", data: result.rows });
    } catch (error) {
        logger.error(`Error GET /inventory/alerts: ${error.message}`, { stack: error.stack });
        res.status(500).json({ status: "error", message: "Error interno del servidor." });
    }
});

// POST: Traducimos Texto -> ID antes de insertar
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { product_name, quantity, unit, location, expiry_date } = req.body;
        
        if (!product_name) return res.status(400).json({ message: "Nombre requerido" });

        // Mapeo
        const unit_id = unitMap[unit] || 1; 
        const location_id = locationMap[location] || 4;
        const parsedQty = parseInt(quantity);
        const finalExpiryDate = expiry_date && /^\d{4}-\d{2}-\d{2}$/.test(expiry_date) ? expiry_date : null;

        const result = await pool.query(
            `INSERT INTO inventory_items (user_uuid, product_name, quantity, unit_id, location_id, expiry_date)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [req.user.uuid, product_name, parsedQty, unit_id, location_id, finalExpiryDate]
        );
        
        res.status(201).json({ status: "success", data: result.rows[0] });
    } catch (error) {
        logger.error(`Error POST /inventory: ${error.message}`, { stack: error.stack });
        res.status(500).json({ status: "error", message: "Error al guardar producto." });
    }
});

// DELETE
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `UPDATE inventory_items SET is_deleted = TRUE WHERE id = $1 AND user_uuid = $2 RETURNING id`,
            [req.params.id, req.user.uuid]
        );
        if (result.rows.length === 0) return res.status(404).json({message: "No encontrado"});
        
        res.status(200).json({ status: "success", message: "Eliminado" });
    } catch (error) {
        logger.error(`Error DELETE /inventory: ${error.message}`, { stack: error.stack });
        res.status(500).json({ status: "error" });
    }
});

module.exports = router;