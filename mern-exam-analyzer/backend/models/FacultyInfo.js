const mongoose = require('mongoose');
const schema = new mongoose.Schema({ teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, roomNumber: String, initial: String, counselingHours: String }, { timestamps: true });
module.exports = mongoose.model('FacultyInfo', schema);