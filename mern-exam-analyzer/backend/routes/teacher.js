const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const AnswerScript = require('../models/AnswerScript');
const MasterAnswer = require('../models/MasterAnswer');
const SharedFile = require('../models/SharedFile');
const SlideSummary = require('../models/SlideSummary');
const User = require('../models/User');
const upload = require('../utils/upload');
const ocrService = require('../services/ocrService');
const aiService = require('../services/aiService');

const router = express.Router();

router.use(protect);
router.use(authorize('teacher', 'admin'));

// Student Search
router.get('/students/search', async (req, res) => {
  try {
    const { query } = req.query;
    const students = await User.find({
      role: 'student',
      $or: [
        { email: new RegExp(query, 'i') },
        { studentId: new RegExp(query, 'i') },
        { name: new RegExp(query, 'i') }
      ]
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Master Answer Upload
router.post('/master-answer', upload.single('file'), async (req, res) => {
  try {
    const { courseId } = req.body;
    const master = new MasterAnswer({
      course: courseId,
      fileUrl: req.file.path,
      textContent: "Mock master answer content" // In real, extract text here
    });
    await master.save();
    res.status(201).json(master);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Auto-Grading Pipeline
router.post('/auto-grade/:scriptId', async (req, res) => {
  try {
    const script = await AnswerScript.findById(req.params.scriptId);
    if (!script) return res.status(404).json({ message: 'Script not found' });

    // pipeline: OCR -> Segment -> Match -> AI -> Calculate
    const text = await ocrService.processImage(script.filePath);
    script.extractedText = text;
    
    // Mock match with master answer
    const master = await MasterAnswer.findOne({ course: script.course });
    const analysis = await aiService.matchAnswers(text, master ? master.textContent : "");
    
    script.aiSuggestedMarks = analysis.score;
    script.aiFeedback = analysis.feedback;
    script.status = 'reviewed';
    
    await script.save();
    res.json(script);
  } catch (error) {
    res.status(500).json({ message: 'Auto-grading failed', error: error.message });
  }
});

// Slide Summary
router.post('/summarize-slide/:fileId', async (req, res) => {
  try {
    const file = await SharedFile.findById(req.params.fileId);
    const summaryText = await aiService.summarizeSlide(file.filePath);
    const summary = new SlideSummary({ slide: file._id, summaryText });
    await summary.save();
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Summarization failed', error: error.message });
  }
});

module.exports = router;
