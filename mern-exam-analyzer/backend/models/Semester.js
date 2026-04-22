const mongoose = require('mongoose');
const schema = new mongoose.Schema({ name: String, year: Number, isActive: {type: Boolean, default: false} }, { timestamps: true });
module.exports = mongoose.model('Semester', schema);