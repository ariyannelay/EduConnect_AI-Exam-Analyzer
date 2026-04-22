const mongoose = require('mongoose');
const schema = new mongoose.Schema({ answerScript: { type: mongoose.Schema.Types.ObjectId, ref: 'AnswerScript' }, extractedText: String, confidence: Number }, { timestamps: true });
module.exports = mongoose.model('OCRResult', schema);