const mongoose = require('mongoose');

const routineSchema = new mongoose.Schema({
  title: { type: String, required: true },
  className: { type: String, required: true },
  section: { type: String },
  subject: { type: String, required: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  room: { type: String },
  teacherName: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Routine', routineSchema);
