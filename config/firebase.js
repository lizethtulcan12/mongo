// backend/config/firebase.js

const admin = require('firebase-admin');

// ✅ OPCIÓN 1: Usar variables de entorno (RECOMENDADO)
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  })
});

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
