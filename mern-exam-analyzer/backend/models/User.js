const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'teacher', 'student'], required: true },
  
  // Specific to students
  className: { type: String },
  section: { type: String },
  studentId: { type: String },

  // Specific to teachers
  department: { type: String },
  employeeId: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
