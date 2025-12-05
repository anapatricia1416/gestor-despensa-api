// middleware/authMiddleware.js

const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // 1. Obtener el token del header
    const authHeader = req.header('Authorization');

    // 2. Verificar si existe el header
    if (!authHeader) {
        return res.status(401).json({ status: "error", message: "Acceso denegado. No se proporcionó token." });
    }

    // 3. Verificar si el formato es "Bearer <token>"
    const token = authHeader.split(' ')[1]; // Formato "Bearer TOKEN"
    
    if (!token) {
         return res.status(401).json({ status: "error", message: "Acceso denegado. Formato de token inválido." });
    }

    try {
        // 4. Validar el token usando el secreto
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // 5. Añadir el payload del usuario (que incluye el UUID) al objeto req
        req.user = decoded.user; 
        
        // 6. Continuar a la siguiente función (el controlador de la ruta)
        next();

    } catch (error) {
        res.status(401).json({ status: "error", message: "Token no válido." });
    }
};

module.exports = authMiddleware;