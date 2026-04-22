/* ══════════════════════════════════════════════════════════════
   Exam Priority Engine — Date-based priority scoring
   ══════════════════════════════════════════════════════════════ */

const ExamPriority = {
  init() {
    this.loadExams();
  },

  loadExams() {
    const user = DataStore.getCurrentUser();
    if (!user) return;
    const exams = DataStore.getStudentExams(user.id);
    this.render(exams);
    this.updateDashboardCountdown(exams);
  },

  addExam() {
    const user = DataStore.getCurrentUser();
    if (!user) return;

    const subject = document.getElementById('examSubject')?.value?.trim();
    const date = document.getElementById('examDate')?.value;
    const weightage = document.getElementById('examWeightage')?.value || '50';

    if (!subject || !date) {
      App.showToast('Please enter both subject and date', 'warning');
      return;
    }

    const examDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (examDate < today) {
      App.showToast('Exam date cannot be in the past', 'error');
      return;
    }

    const exam = DataStore.addExam({
      studentId: user.id,
      subject,
      date,
      weightage: parseInt(weightage),
    });

    App.showToast(`${subject} exam added! 📝`, 'success');

    // Clear inputs
    document.getElementById('examSubject').value = '';
    document.getElementById('examDate').value = '';

    this.loadExams();
  },

  removeExam(id) {
    DataStore.deleteExam(id);
    App.showToast('Exam removed', 'info');
    this.loadExams();
  },

  calculatePriority(exams) {
    const user = DataStore.getCurrentUser();
    const results = DataStore.getStudentResults(user.id);
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    return exams.map(exam => {
      const examDate = new Date(exam.date);
      const daysRemaining = Math.ceil((examDate - now) / (1000 * 60 * 60 * 24));
      
      // Calculate weakness factor
      let weaknessFactor = 0.5; // default
      if (results.length > 0) {
        const latest = results[results.length - 1];
        const subKey = this.findSubjectKey(exam.subject);
        if (subKey && latest.marks[subKey] !== undefined) {
          const mark = latest.marks[subKey];
          weaknessFactor = 1 - (mark / 100); // Lower marks = higher weakness
        }
      }

      // Priority Score = (weightage × weakness) / daysRemaining
      const weightage = exam.weightage || 50;
      const priority = daysRemaining > 0 
        ? ((weightage / 100) * (weaknessFactor + 0.5)) / (daysRemaining / 30)
        : 999; // Past due = max priority

      let urgency = 'low';
      if (daysRemaining <= 3 || priority > 2) urgency = 'urgent';
      else if (daysRemaining <= 7 || priority > 1) urgency = 'high';
      else if (daysRemaining <= 14 || priority > 0.5) urgency = 'medium';

      return {
        ...exam,
        daysRemaining: Math.max(0, daysRemaining),
        weaknessFactor,
        priority: priority.toFixed(2),
        urgency,
        isPast: daysRemaining <= 0,
      };
    }).sort((a, b) => b.priority - a.priority);
  },

  findSubjectKey(subjectName) {
    const normalized = subjectName.toLowerCase().trim();
    const allSubjects = [
      ...DataStore.HSC_SUBJECTS.science,
      ...DataStore.HSC_SUBJECTS.commerce,
      ...DataStore.HSC_SUBJECTS.arts,
    ];
    const match = allSubjects.find(s => 
      s.key.toLowerCase() === normalized ||
      s.name.toLowerCase().includes(normalized) ||
      normalized.includes(s.key.toLowerCase())
    );
    return match ? match.key : null;
  },

  render(exams) {
    const container = document.getElementById('priorityList');
    if (!container) return;

    if (!exams || exams.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <h3>No Upcoming Exams</h3>
          <p>Add your exam dates above to get AI-powered priority suggestions.</p>
        </div>
      `;
      return;
    }

    const prioritized = this.calculatePriority(exams);

    container.innerHTML = `
      <div class="priority-list">
        ${prioritized.map((exam, idx) => `
          <div class="priority-card ${exam.urgency}">
            <div class="priority-rank">#${idx + 1}</div>
            <div class="priority-info">
              <div class="priority-subject">${exam.subject}</div>
              <div class="priority-date">📅 ${this.formatDate(exam.date)} · Weightage: ${exam.weightage}%</div>
            </div>
            <div class="priority-days">
              <div class="days-count ${exam.urgency === 'urgent' ? 'text-coral' : exam.urgency === 'high' ? 'text-gold' : 'text-emerald'}">${exam.daysRemaining}</div>
              <div class="days-label">${exam.isPast ? 'OVERDUE' : 'Days Left'}</div>
            </div>
            <div class="priority-score">${exam.urgency}</div>
            <button class="btn-icon" onclick="ExamPriority.removeExam('${exam.id}')" title="Remove">🗑️</button>
          </div>
        `).join('')}
      </div>
    `;
  },

  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-BD', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      weekday: 'short'
    });
  },

  updateDashboardCountdown(exams) {
    const el = document.getElementById('dashNextExam');
    if (!el) return;

    if (!exams || exams.length === 0) {
      el.textContent = '—';
      return;
    }

    const now = new Date();
    const upcoming = exams
      .map(e => ({ ...e, days: Math.ceil((new Date(e.date) - now) / (1000 * 60 * 60 * 24)) }))
      .filter(e => e.days > 0)
      .sort((a, b) => a.days - b.days);

    if (upcoming.length > 0) {
      el.textContent = upcoming[0].days + 'd';
      const nameEl = document.getElementById('dashNextExamName');
      if (nameEl) nameEl.textContent = upcoming[0].subject;
    } else {
      el.textContent = '—';
    }
  },
};
