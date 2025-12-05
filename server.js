// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const logger = require('./src/config/logger');
const { pool } = require('./database/db'); 

// Importar rutas
const inventoryRoutes = require('./routes/inventoryRoutes');
const authRoutes = require('./routes/authRoutes');
const shoppingListRoutes = require('./routes/shoppingListRoutes');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Usar Morgan para registrar peticiones HTTP usando nuestro Logger
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Verificación de conexión a BD
pool.connect((err, client, release) => {
    if (err) {
        logger.error('Error FATAL al conectar a PostgreSQL', { error: err.stack });
    } else {
        logger.info('✅ Conexión exitosa a PostgreSQL');
        release();
    }
});

// Rutas
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Gestor de Despensa API v2.0 (Optimized)' });
});

app.use('/api/auth', authRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/shoppinglists', shoppingListRoutes);

app.listen(port, () => {
    logger.info(`🚀 Servidor corriendo en http://localhost:${port}`);
});