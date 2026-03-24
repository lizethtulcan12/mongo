require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/database');
const taskRoutes = require('./routes/tasks');

// Inicializar Express
const app = express();
const server = http.createServer(app);

// Configurar Socket.io
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:8100',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Conectar a MongoDB
connectDB();

// Rutas
app.use('/api/tasks', (req, res, next) => {
  req.io = io;  // ✅ Esto es CRÍTICO para que req.io funcione en las rutas
  next();
}, taskRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Backend funcionando ✅' });
});

// Socket.io Connection
io.on('connection', (socket) => {
  console.log('🔌 Cliente conectado:', socket.id);
  
  // Unirse a sala personal del usuario
  socket.on('join-user-room', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`📁 Usuario ${userId} unido a su sala privada`);
  });
  
  socket.on('disconnect', () => {
    console.log('🔌 Cliente desconectado:', socket.id);
  });
  
  // Eventos para tareas personales (SOLO a la sala del usuario)
  socket.on('crear-tarea', ({ tarea, userId }) => {
    console.log(`📥 Crear tarea para usuario: ${userId}`);
    io.to(`user_${userId}`).emit('nueva-tarea', tarea);
  });
  
  socket.on('actualizar-tarea', ({ tarea, userId }) => {
    io.to(`user_${userId}`).emit('tarea-actualizada', tarea);
  });
  
  socket.on('eliminar-tarea', ({ id, userId }) => {
    io.to(`user_${userId}`).emit('tarea-eliminada', id);
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});