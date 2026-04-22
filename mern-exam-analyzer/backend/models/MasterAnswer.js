const mongoose = require('mongoose');
const schema = new mongoose.Schema({ course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, fileUrl: String, textContent: String, extractedRubric: Object }, { timestamps: true });
module.exports = mongoose.model('MasterAnswer', schema);