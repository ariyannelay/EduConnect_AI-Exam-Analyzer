const mongoose = require('mongoose');
const schema = new mongoose.Schema({ question: String, course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, difficulty: String, tags: [String] }, { timestamps: true });
module.exports = mongoose.model('QuestionBank', schema);