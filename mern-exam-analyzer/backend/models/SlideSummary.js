const mongoose = require('mongoose');
const schema = new mongoose.Schema({ slide: { type: mongoose.Schema.Types.ObjectId, ref: 'SharedFile' }, summaryText: String, keyPoints: [String] }, { timestamps: true });
module.exports = mongoose.model('SlideSummary', schema);