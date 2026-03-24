const { verifyToken } = require('../config/firebase');

const authMiddleware = async (req, res, next) => {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No autorizado - Token requerido' });
    }

    const token = authHeader.split('Bearer ')[1];
    
    // Verificar token con Firebase
    const decodedToken = await verifyToken(token);
    
    // Guardar user_id en la request
    req.userId = decodedToken.uid;
    req.email = decodedToken.email;
    
    next();
  } catch (error) {
    console.error('Error de autenticación:', error);
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

module.exports = authMiddleware;