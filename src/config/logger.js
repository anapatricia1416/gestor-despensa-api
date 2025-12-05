// src/config/logger.js
const winston = require('winston');
const path = require('path');

const logConfiguration = {
    transports: [
        new winston.transports.Console({
            level: 'info',
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        }),
        new winston.transports.File({
            level: 'error',
            filename: path.join(__dirname, '../../logs/errores.log'),
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json()
            )
        }),
        new winston.transports.File({
            filename: path.join(__dirname, '../../logs/combinado.log'),
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json()
            )
        })
    ]
};

const logger = winston.createLogger(logConfiguration);

module.exports = logger;