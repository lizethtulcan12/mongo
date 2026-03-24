const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user_id: {
    type: String,
    required: true,
    index: true
  },
  space_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ShareCode',
    default: null
  },
  titulo: {
    type: String,
    required: true,
    trim: true
  },
  descripcion: {
    type: String,
    trim: true,
    default: ''
  },
  completada: {
    type: Boolean,
    default: false
  },
  color: {
    type: String,
    default: '#6366f1'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

taskSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Task', taskSchema);