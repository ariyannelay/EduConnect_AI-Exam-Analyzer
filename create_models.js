const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, 'mern-exam-analyzer', 'backend', 'models');

const models = {
  'Course.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ name: String, code: String, credits: Number, department: String }, { timestamps: true });\nmodule.exports = mongoose.model('Course', schema);`,
  'Semester.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ name: String, year: Number, isActive: {type: Boolean, default: false} }, { timestamps: true });\nmodule.exports = mongoose.model('Semester', schema);`,
  'Department.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ name: String, code: String }, { timestamps: true });\nmodule.exports = mongoose.model('Department', schema);`,
  'Enrollment.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, semester: { type: mongoose.Schema.Types.ObjectId, ref: 'Semester' } }, { timestamps: true });\nmodule.exports = mongoose.model('Enrollment', schema);`,
  'FacultyInfo.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, roomNumber: String, initial: String, counselingHours: String }, { timestamps: true });\nmodule.exports = mongoose.model('FacultyInfo', schema);`,
  'MasterAnswer.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, fileUrl: String, textContent: String, extractedRubric: Object }, { timestamps: true });\nmodule.exports = mongoose.model('MasterAnswer', schema);`,
  'OCRResult.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ answerScript: { type: mongoose.Schema.Types.ObjectId, ref: 'AnswerScript' }, extractedText: String, confidence: Number }, { timestamps: true });\nmodule.exports = mongoose.model('OCRResult', schema);`,
  'Grade.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, marks: Number, totalMarks: Number }, { timestamps: true });\nmodule.exports = mongoose.model('Grade', schema);`,
  'Feedback.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, content: String, type: { type: String, enum: ['ai', 'teacher'] } }, { timestamps: true });\nmodule.exports = mongoose.model('Feedback', schema);`,
  'SlideSummary.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ slide: { type: mongoose.Schema.Types.ObjectId, ref: 'SharedFile' }, summaryText: String, keyPoints: [String] }, { timestamps: true });\nmodule.exports = mongoose.model('SlideSummary', schema);`,
  'QuestionBank.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ question: String, course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, difficulty: String, tags: [String] }, { timestamps: true });\nmodule.exports = mongoose.model('QuestionBank', schema);`,
  'Notification.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, title: String, message: String, isRead: { type: Boolean, default: false } }, { timestamps: true });\nmodule.exports = mongoose.model('Notification', schema);`,
  'SystemLog.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ action: String, user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, ip: String }, { timestamps: true });\nmodule.exports = mongoose.model('SystemLog', schema);`
};

for(const [name, content] of Object.entries(models)) {
  fs.writeFileSync(path.join(modelsDir, name), content);
}
console.log('Models created successfully.');
