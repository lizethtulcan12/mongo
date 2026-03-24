// backend/config/firebase.js

const admin = require('firebase-admin');
const path = require('path');  // ✅ Agregar esto
const fs = require('fs');      // ✅ Agregar esto

// ✅ 1. PRIMERO: Definir la ruta del archivo
const serviceAccountPath = path.join(
  __dirname, 
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '../config/firebase-service-account.json'
);

// ✅ 2. SEGUNDO: Leer y parsear el JSON (ahora que serviceAccountPath ya existe)
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

// ✅ 3. TERCERO: Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// ✅ Función para verificar tokens
const verifyToken = async (token) => {
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    return decodedToken;
  } catch (error) {
    console.error('❌ Error verificando token:', error);
    throw new Error('Token inválido');
  }
};

module.exports = { admin, verifyToken };