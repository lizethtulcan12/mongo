const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// ✅ GET - Obtener todas las tareas del usuario
router.get('/', async (req, res) => {
  try {
    console.log('📥 [BACKEND] GET /api/tasks recibido');
    console.log('👤 [BACKEND] User ID:', req.userId);
    
    const tasks = await Task.find({ 
      user_id: req.userId,
      space_id: null
    }).sort({ createdAt: -1 });
    
    console.log('✅ [BACKEND] Tareas encontradas:', tasks.length);
    
    // ✅ IMPORTANTE: Devolver 'data' no 'tasks'
    res.json({ 
      success: true, 
      data: tasks,  // ← Debe ser 'data'
      message: `${tasks.length} tareas encontradas`
    });
  } catch (error) {
    console.error('❌ [BACKEND] Error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ✅ POST - Crear nueva tarea
router.post('/', async (req, res) => {
  try {
    console.log('📥 [BACKEND] POST /api/tasks recibido');
    console.log('👤 [BACKEND] User ID:', req.userId);
    console.log('📝 [BACKEND] Body:', req.body);
    
    const { titulo, descripcion, color } = req.body;
    
    const task = await Task.create({
      user_id: req.userId,
      titulo,
      descripcion,
      color: color || '#6366f1',
      completada: false,
      space_id: null
    });
    
    console.log('✅ [BACKEND] Tarea creada con _id:', task._id);
    
    // ✅ ✅ ✅ EMITIR A LA SALA DEL USUARIO (no a todos)
    if (req.io) {
      req.io.to(`user_${req.userId}`).emit('nueva-tarea', task);
      console.log(`📤 [SOCKET] Emitido nueva-tarea a user_${req.userId}`);
    }
    
    res.status(201).json({ 
      success: true, 
      data: task,
      message: 'Tarea creada exitosamente'
    });
  } catch (error) {
    console.error('❌ [BACKEND] Error:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ✅ PUT - Actualizar tarea
router.put('/:id', async (req, res) => {
  try {
    console.log('📥 [BACKEND] PUT /api/tasks/:id - User:', req.userId);
    
    const { titulo, descripcion, completada, color } = req.body;
    
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user_id: req.userId },
      { titulo, descripcion, completada, color },
      { new: true, runValidators: true }
    );
    
    if (!task) {
      return res.status(404).json({ success: false, error: 'Tarea no encontrada' });
    }
    
    console.log('✅ [BACKEND] Tarea actualizada:', task._id);
    
    // Emitir evento Socket.io
    req.io.emit('tarea-actualizada', task);
    
    res.json({ success: true,  task });
  } catch (error) {
    console.error('❌ [BACKEND] Error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// ✅ DELETE - Eliminar tarea
router.delete('/:id', async (req, res) => {
  try {
    console.log('📥 [BACKEND] DELETE /api/tasks/:id');
    console.log('🔍 [BACKEND] req.params.id:', req.params.id);
    console.log('👤 [BACKEND] User ID:', req.userId);
    
    // ✅ VALIDAR que el id existe
    if (!req.params.id) {
      return res.status(400).json({ 
        success: false, 
        error: 'ID de tarea no proporcionado' 
      });
    }
    
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user_id: req.userId
    });
    
    if (!task) {
      console.warn('⚠️ [BACKEND] Tarea no encontrada');
      return res.status(404).json({ 
        success: false, 
        error: 'Tarea no encontrada' 
      });
    }
    
    console.log('✅ [BACKEND] Tarea eliminada:', req.params.id);
    
    // Emitir evento Socket.io
    req.io.emit('tarea-eliminada', req.params.id);
    
    res.json({ success: true, message: 'Tarea eliminada' });
  } catch (error) {
    console.error('❌ [BACKEND] Error completo:', error);
    console.error('❌ [BACKEND] Error name:', error.name);
    console.error('❌ [BACKEND] Error message:', error.message);
    
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;