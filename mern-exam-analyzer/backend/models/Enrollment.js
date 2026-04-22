const mongoose = require('mongoose');
const schema = new mongoose.Schema({ student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, semester: { type: mongoose.Schema.Types.ObjectId, ref: 'Semester' } }, { timestamps: true });
module.exports = mongoose.model('Enrollment', schema);