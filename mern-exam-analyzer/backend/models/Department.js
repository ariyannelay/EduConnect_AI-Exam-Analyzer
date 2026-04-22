const mongoose = require('mongoose');
const schema = new mongoose.Schema({ name: String, code: String }, { timestamps: true });
module.exports = mongoose.model('Department', schema);