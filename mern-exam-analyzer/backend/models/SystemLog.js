const mongoose = require('mongoose');
const schema = new mongoose.Schema({ action: String, user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, ip: String }, { timestamps: true });
module.exports = mongoose.model('SystemLog', schema);