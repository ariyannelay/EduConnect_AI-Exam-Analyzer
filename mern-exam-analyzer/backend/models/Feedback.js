const mongoose = require('mongoose');
const schema = new mongoose.Schema({ student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, content: String, type: { type: String, enum: ['ai', 'teacher'] } }, { timestamps: true });
module.exports = mongoose.model('Feedback', schema);