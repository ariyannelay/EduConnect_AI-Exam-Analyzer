const mongoose = require('mongoose');

const sharedFileSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  filePath: { type: String, required: true },
  fileType: { type: String },
  className: { type: String },
  section: { type: String },
  sharedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('SharedFile', sharedFileSchema);
