const mongoose = require('mongoose');

const answerScriptSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  studentIdentified: { type: String }, // if student not linked yet
  subject: { type: String, required: true },
  examName: { type: String, required: true },
  filePath: { type: String, required: true },
  extractedText: { type: String },
  ocrStatus: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  aiSuggestedMarks: { type: Number },
  aiFeedback: { type: String },
  weakTopics: [{ type: String }],
  finalMarks: { type: Number },
  status: { type: String, enum: ['uploaded', 'processing', 'reviewed', 'published'], default: 'uploaded' }
}, { timestamps: true });

module.exports = mongoose.model('AnswerScript', answerScriptSchema);
