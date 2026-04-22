/* ══════════════════════════════════════════════════════════════
   Mock Exam Generator — AI Question Engine
   ══════════════════════════════════════════════════════════════ */

const MockExam = {
  currentQuestions: [],
  currentAnswers: {},
  examSubmitted: false,
  examHistory: [],

  init() {
    const saved = localStorage.getItem('sea_exam_history');
    if (saved) {
      try { this.examHistory = JSON.parse(saved); } catch(e) {}
    }
    this.renderHistory();
  },

  async generate() {
    if (!AIService.hasAPIKey()) {
      App.showToast('Please add your Gemini API key in Settings first!', 'warning');
      App.navigate('settings');
      return;
    }

    const subjectEl = document.getElementById('mockExamSubject');
    const difficultyEl = document.getElementById('mockExamDifficulty');
    const countEl = document.getElementById('mockExamCount');
    
    const subject = subjectEl?.value?.trim();
    const difficulty = difficultyEl?.value || 'mixed';
    const count = parseInt(countEl?.value) || 10;

    if (!subject) {
      App.showToast('Please enter a subject name.', 'warning');
      return;
    }

    const btn = document.getElementById('generateExamBtn');
    const container = document.getElementById('mockExamContent');

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px;display:inline-block;vertical-align:middle;"></span> Generating...';
    container.innerHTML = `
      <div style="text-align:center;padding:40px;">
        <div class="spinner" style="margin:0 auto 16px;"></div>
        <p style="color:var(--text-secondary);">AI is creating your exam questions...</p>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">This may take 15-30 seconds</p>
      </div>`;

    try {
      const questions = await AIService.generateQuestions(subject, difficulty, count);
      this.currentQuestions = questions;
      this.currentAnswers = {};
      this.examSubmitted = false;
      this.renderQuestions(subject);
      App.showToast(`${questions.length} questions generated! 🎯`, 'success');
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">⚠️</div>
          <h3>Generation Failed</h3>
          <p>${err.message}</p>
        </div>`;
      App.showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '⚡ Generate Questions';
    }
  },

  renderQuestions(subject) {
    const container = document.getElementById('mockExamContent');
    if (!container || !this.currentQuestions.length) return;

    const typeIcons = { mcq: '🔘', short: '📝', creative: '🎨' };
    const typeLabels = { mcq: 'MCQ', short: 'Short Answer', creative: 'CQ (Creative)' };
    const diffBadge = { easy: 'a-plus', medium: 'c', hard: 'f' };

    const questionsHTML = this.currentQuestions.map((q, i) => {
      const icon = typeIcons[q.type] || '📝';
      const label = typeLabels[q.type] || q.type;
      const badge = diffBadge[q.difficulty] || 'a-minus';

      let answerArea = '';
      if (q.type === 'mcq' && q.options) {
        answerArea = `<div class="mcq-options" id="options-${i}">
          ${q.options.map((opt, oi) => {
            const letter = String.fromCharCode(65 + oi);
            return `<label class="mcq-option" id="opt-${i}-${letter}">
              <input type="radio" name="q${i}" value="${letter}" onchange="MockExam.selectAnswer(${i}, '${letter}')">
              <span>${opt}</span>
            </label>`;
          }).join('')}
        </div>`;
      } else {
        answerArea = `<textarea class="mock-answer-input" id="answer-${i}" placeholder="Type your answer here..." 
          oninput="MockExam.selectAnswer(${i}, this.value)"></textarea>`;
      }

      return `
        <div class="mock-question-card" id="question-${i}">
          <div class="mock-q-header">
            <div class="flex gap-2" style="align-items:center;">
              <span class="mock-q-number">${i + 1}</span>
              <span class="grade-badge ${badge}" style="font-size:0.65rem;">${q.difficulty}</span>
              <span style="font-size:0.7rem;color:var(--text-muted);">${icon} ${label}</span>
            </div>
            ${q.topic ? `<span style="font-size:0.7rem;color:var(--text-muted);">${q.topic}</span>` : ''}
          </div>
          <div class="mock-q-text">${q.question}</div>
          ${answerArea}
          <div class="mock-explanation" id="explanation-${i}" style="display:none;">
            <div style="font-weight:600;margin-bottom:4px;">✅ Correct Answer:</div>
            <div style="margin-bottom:8px;">${q.correctAnswer}</div>
            <div style="font-weight:600;margin-bottom:4px;">📖 Explanation:</div>
            <div>${q.explanation}</div>
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `
      <div class="flex-between" style="margin-bottom:16px;">
        <div>
          <div style="font-size:1rem;font-weight:700;">${subject} — Mock Exam</div>
          <div style="font-size:0.8rem;color:var(--text-muted);">${this.currentQuestions.length} questions</div>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-primary" style="width:auto;padding:10px 24px;" onclick="MockExam.submitExam()" id="submitExamBtn">
            📋 Submit & Check
          </button>
        </div>
      </div>
      ${questionsHTML}
    `;
  },

  selectAnswer(questionIndex, answer) {
    this.currentAnswers[questionIndex] = answer;
  },

  submitExam() {
    if (this.examSubmitted) return;
    
    const answered = Object.keys(this.currentAnswers).length;
    if (answered === 0) {
      App.showToast('Please answer at least one question before submitting.', 'warning');
      return;
    }

    this.examSubmitted = true;
    let correct = 0;
    let total = this.currentQuestions.length;

    this.currentQuestions.forEach((q, i) => {
      const expEl = document.getElementById(`explanation-${i}`);
      const qCard = document.getElementById(`question-${i}`);
      if (expEl) expEl.style.display = 'block';

      if (q.type === 'mcq') {
        const userAnswer = this.currentAnswers[i];
        const isCorrect = userAnswer && userAnswer.toUpperCase() === q.correctAnswer.toUpperCase();
        if (isCorrect) correct++;

        // Highlight selected option
        if (userAnswer) {
          const selectedOpt = document.getElementById(`opt-${i}-${userAnswer}`);
          if (selectedOpt) selectedOpt.classList.add(isCorrect ? 'correct' : 'incorrect');
        }
        // Highlight correct answer
        const correctOpt = document.getElementById(`opt-${i}-${q.correctAnswer}`);
        if (correctOpt) correctOpt.classList.add('correct');
      }

      if (qCard) {
        qCard.classList.add('submitted');
      }
    });

    // Calculate score
    const mcqCount = this.currentQuestions.filter(q => q.type === 'mcq').length;
    const pct = mcqCount > 0 ? Math.round((correct / mcqCount) * 100) : 0;

    // Save to history
    const subjectEl = document.getElementById('mockExamSubject');
    const record = {
      date: new Date().toISOString(),
      subject: subjectEl?.value || 'Unknown',
      total: mcqCount,
      correct,
      percentage: pct,
      totalQuestions: total,
    };
    this.examHistory.unshift(record);
    if (this.examHistory.length > 20) this.examHistory.length = 20;
    localStorage.setItem('sea_exam_history', JSON.stringify(this.examHistory));

    // Update submit button with score
    const btn = document.getElementById('submitExamBtn');
    if (btn) {
      btn.innerHTML = `Score: ${correct}/${mcqCount} MCQ (${pct}%)`;
      btn.disabled = true;
      btn.style.background = pct >= 70 ? 'var(--emerald)' : pct >= 40 ? 'var(--gold)' : 'var(--coral)';
    }

    this.renderHistory();
    App.showToast(`Exam submitted! MCQ Score: ${correct}/${mcqCount} (${pct}%)`, pct >= 70 ? 'success' : 'warning');
  },

  renderHistory() {
    const container = document.getElementById('examHistory');
    if (!container) return;

    if (!this.examHistory.length) {
      container.innerHTML = '<p style="font-size:0.8rem;color:var(--text-muted);text-align:center;padding:16px;">No exam history yet.</p>';
      return;
    }

    container.innerHTML = this.examHistory.slice(0, 5).map(h => {
      const date = new Date(h.date).toLocaleDateString('en-BD', { day: 'numeric', month: 'short' });
      const color = h.percentage >= 70 ? 'emerald' : h.percentage >= 40 ? 'gold' : 'coral';
      return `
        <div class="weakness-item">
          <div class="weakness-rank" style="background:var(--${color}-glow);color:var(--${color});">${h.percentage}%</div>
          <div class="weakness-info">
            <div class="weakness-subject">${h.subject}</div>
            <div class="weakness-detail">${h.correct}/${h.total} MCQ correct · ${date}</div>
          </div>
        </div>`;
    }).join('');
  },
};

// ══════════════════════════════════════════════════════════════
// SETTINGS — API Key & Preferences
// ══════════════════════════════════════════════════════════════
const Settings = {
  init() {
    const keyInput = document.getElementById('settingsAPIKey');
    if (keyInput) {
      keyInput.value = AIService.getAPIKey();
    }
  },

  saveAPIKey() {
    const keyInput = document.getElementById('settingsAPIKey');
    const key = keyInput?.value?.trim();
    if (key) {
      AIService.setAPIKey(key);
      App.showToast('API key saved successfully! ✅', 'success');
    } else {
      localStorage.removeItem('sea_gemini_api_key');
      App.showToast('API key removed.', 'info');
    }
  },

  testAPIKey() {
    const keyInput = document.getElementById('settingsAPIKey');
    const key = keyInput?.value?.trim();
    if (!key) {
      App.showToast('Please enter an API key first.', 'warning');
      return;
    }

    const btn = document.getElementById('testKeyBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:14px;height:14px;border-width:2px;display:inline-block;vertical-align:middle;"></span> Testing...';
    
    AIService.setAPIKey(key);
    AIService.callGemini('Say "API key is working!" in one line.')
      .then(response => {
        App.showToast('API key is valid! ✅ ' + response.substring(0, 50), 'success');
      })
      .catch(err => {
        App.showToast('API key test failed: ' + err.message, 'error');
      })
      .finally(() => {
        btn.disabled = false;
        btn.innerHTML = '🧪 Test Key';
      });
  },

  clearAllData() {
    if (confirm('⚠️ This will delete ALL your data including results, exams, and study plans. Are you sure?')) {
      localStorage.clear();
      App.showToast('All data cleared. Reloading...', 'info');
      setTimeout(() => location.reload(), 1000);
    }
  },
};
