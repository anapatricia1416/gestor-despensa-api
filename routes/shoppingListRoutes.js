// routes/shoppingListRoutes.js

const express = require('express');
const { pool } = require('../database/db');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const logger = require('../src/config/logger');

// Aplicamos el middleware a TODAS las rutas de este archivo
router.use(authMiddleware);

// ----------------------------------------------------
// Endpoint: GET /api/shoppinglists
// Descripción: Obtiene todos los artículos de la lista de compras del usuario.
// ----------------------------------------------------
router.get('/', async (req, res) => {
    try {
        const userUuid = req.user.uuid;

        const queryText = `
            SELECT id, item_name, is_checked, created_at
            FROM shopping_list_items
            WHERE user_uuid = $1
            ORDER BY created_at ASC;
        `;
        
        const result = await pool.query(queryText, [userUuid]);
        
        res.status(200).json({
            status: "success",
            data: result.rows
        });

    } catch (error) {
        console.error('Error al obtener lista de compras:', error.stack);
        res.status(500).json({ status: "error", message: "Error interno del servidor." });
    }
});

// ----------------------------------------------------
// Endpoint: POST /api/shoppinglists
// Descripción: Añade un nuevo artículo a la lista principal.
// ----------------------------------------------------
router.post('/', async (req, res) => {
    try {
        const userUuid = req.user.uuid;
        const { item_name } = req.body;

        if (!item_name) {
            return res.status(400).json({ status: "error", message: "El nombre del artículo (item_name) es requerido." });
        }

        const queryText = `
            INSERT INTO shopping_list_items (user_uuid, item_name)
            VALUES ($1, $2)
            RETURNING *;
        `;
        
        const result = await pool.query(queryText, [userUuid, item_name]);

        res.status(201).json({
            status: "success",
            message: "Artículo añadido a la lista.",
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error al añadir a lista de compras:', error.stack);
        res.status(500).json({ status: "error", message: "Error interno del servidor." });
    }
});

// ----------------------------------------------------
// Endpoint: PUT /api/shoppinglists/:id
// Descripción: Actualiza un artículo (ej: marcar como comprado).
// ----------------------------------------------------
router.put('/:id', async (req, res) => {
    try {
        const userUuid = req.user.uuid;
        const itemId = req.params.id;
        const { is_checked } = req.body; // Solo permitimos actualizar el estado 'checked'

        if (is_checked === undefined) {
            return res.status(400).json({ status: "error", message: "Se requiere el campo 'is_checked' (true/false)." });
        }

        const queryText = `
            UPDATE shopping_list_items
            SET is_checked = $1
            WHERE id = $2 AND user_uuid = $3
            RETURNING *;
        `;
        
        const result = await pool.query(queryText, [is_checked, itemId, userUuid]);

        if (result.rows.length === 0) {
            return res.status(404).json({ status: "error", message: "Artículo no encontrado o no autorizado." });
        }

        res.status(200).json({
            status: "success",
            message: "Artículo actualizado.",
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar item de lista:', error.stack);
        res.status(500).json({ status: "error", message: "Error interno del servidor." });
    }
});

// ----------------------------------------------------
// Endpoint: DELETE /api/shoppinglists/:id
// Descripción: Elimina un artículo de la lista.
// ----------------------------------------------------
router.delete('/:id', async (req, res) => {
    try {
        const userUuid = req.user.uuid;
        const itemId = req.params.id;

        // A diferencia del inventario, aquí sí hacemos un borrado físico (DELETE)
        const queryText = `
            DELETE FROM shopping_list_items
            WHERE id = $1 AND user_uuid = $2
            RETURNING id;
        `;

        const result = await pool.query(queryText, [itemId, userUuid]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ status: "error", message: "Artículo no encontrado o no autorizado." });
        }
        
        res.status(200).json({
            status: "success",
            message: "Artículo eliminado de la lista."
        });

    } catch (error) {
        console.error('Error al eliminar item de lista:', error.stack);
        res.status(500).json({ status: "error", message: "Error interno del servidor." });
    }
});


module.exports = router;