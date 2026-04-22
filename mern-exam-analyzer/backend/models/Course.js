const mongoose = require('mongoose');
const schema = new mongoose.Schema({ name: String, code: String, credits: Number, department: String }, { timestamps: true });
module.exports = mongoose.model('Course', schema);