const mongoose = require('mongoose');
const schema = new mongoose.Schema({ student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, marks: Number, totalMarks: Number }, { timestamps: true });
module.exports = mongoose.model('Grade', schema);