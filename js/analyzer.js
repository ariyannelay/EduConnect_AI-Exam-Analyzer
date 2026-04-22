/* ══════════════════════════════════════════════════════════════
   Result Analyzer — Mark input, GPA calc, weak topic detection
   ══════════════════════════════════════════════════════════════ */

const Analyzer = {
  currentSubjects: [],

  init() {
    this.loadSubjects();
    this.renderSubjectInputs();
  },

  loadSubjects() {
    const user = DataStore.getCurrentUser();
    if (!user) return;
    const group = user.group || 'science';
    this.currentSubjects = DataStore.HSC_SUBJECTS[group] || DataStore.HSC_SUBJECTS.science;
  },

  renderSubjectInputs() {
    const container = document.getElementById('subjectInputGrid');
    if (!container) return;

    // Try to load existing result
    const user = DataStore.getCurrentUser();
    const results = DataStore.getStudentResults(user.id);
    const latestResult = results.length > 0 ? results[results.length - 1] : null;

    container.innerHTML = this.currentSubjects.map(sub => {
      const existingMark = latestResult ? (latestResult.marks[sub.key] || '') : '';
      const gradeInfo = existingMark !== '' ? DataStore.getGradeInfo(Number(existingMark)) : null;

      return `
        <div class="subject-input-card" id="card-${sub.key}">
          <div class="subject-name">${sub.name}</div>
          <input type="number" 
                 id="mark-${sub.key}" 
                 min="0" max="100" 
                 placeholder="0-100"
                 value="${existingMark}"
                 data-subject="${sub.key}"
                 oninput="Analyzer.onMarkInput('${sub.key}')">
          <div id="grade-${sub.key}" class="grade-badge ${gradeInfo ? this.getGradeClass(gradeInfo.grade) : ''}" 
               style="${gradeInfo ? '' : 'display:none'}">
            ${gradeInfo ? gradeInfo.grade + ' (' + gradeInfo.gpa.toFixed(2) + ')' : ''}
          </div>
        </div>
      `;
    }).join('');
  },

  getGradeClass(grade) {
    const map = { 'A+': 'a-plus', 'A': 'a', 'A-': 'a-minus', 'B': 'b', 'C': 'c', 'D': 'd', 'F': 'f' };
    return map[grade] || 'f';
  },

  onMarkInput(key) {
    const input = document.getElementById(`mark-${key}`);
    let val = parseInt(input.value);
    if (isNaN(val) || val < 0) val = 0;
    if (val > 100) { val = 100; input.value = 100; }

    const gradeInfo = DataStore.getGradeInfo(val);
    const badge = document.getElementById(`grade-${key}`);
    badge.style.display = 'inline-block';
    badge.className = `grade-badge ${this.getGradeClass(gradeInfo.grade)}`;
    badge.textContent = `${gradeInfo.grade} (${gradeInfo.gpa.toFixed(2)})`;

    // Animate the card
    const card = document.getElementById(`card-${key}`);
    card.style.borderColor = val >= 80 ? 'var(--emerald)' : val >= 60 ? 'var(--sapphire)' : val >= 40 ? 'var(--gold)' : 'var(--coral)';

    this.updateGPADisplay();
  },

  getMarksData() {
    const marks = {};
    this.currentSubjects.forEach(sub => {
      const input = document.getElementById(`mark-${sub.key}`);
      if (input && input.value !== '') {
        marks[sub.key] = parseInt(input.value);
      }
    });
    return marks;
  },

  updateGPADisplay() {
    const marks = this.getMarksData();
    const subjects = Object.entries(marks).map(([key, val]) => ({ name: key, marks: val }));
    const result = DataStore.calculateGPA(subjects);

    const gpaValue = document.getElementById('gpaValue');
    const gpaGrade = document.getElementById('gpaGrade');
    if (gpaValue) {
      gpaValue.textContent = result.gpa;
      gpaValue.style.color = result.failed ? 'var(--coral)' : '';
    }
    if (gpaGrade) {
      gpaGrade.textContent = result.grade + (result.label ? ` — ${result.label}` : '');
      gpaGrade.style.color = result.failed ? 'var(--coral)' : '';
    }
  },

  saveResult() {
    const user = DataStore.getCurrentUser();
    if (!user) return;

    const marks = this.getMarksData();
    if (Object.keys(marks).length === 0) {
      App.showToast('Please enter at least one subject mark', 'warning');
      return;
    }

    const examName = document.getElementById('examName')?.value || 'Exam';
    const result = DataStore.addResult({
      studentId: user.id,
      examName,
      marks,
      group: user.group,
    });

    App.showToast('Results saved successfully! ✅', 'success');
    this.updateDashboard();
    WeakTopics.analyze();
    return result;
  },

  updateDashboard() {
    const user = DataStore.getCurrentUser();
    if (!user) return;

    const results = DataStore.getStudentResults(user.id);
    if (results.length === 0) return;

    const latest = results[results.length - 1];
    const subjects = Object.entries(latest.marks).map(([k, v]) => ({ name: k, marks: v }));
    const gpaResult = DataStore.calculateGPA(subjects);

    // Update stat cards
    const gpaCard = document.getElementById('dashGPA');
    if (gpaCard) gpaCard.textContent = gpaResult.gpa;

    const examCount = document.getElementById('dashExamCount');
    if (examCount) examCount.textContent = results.length;

    // Weak subjects count
    const weakCount = subjects.filter(s => s.marks < 60).length;
    const weakEl = document.getElementById('dashWeakCount');
    if (weakEl) weakEl.textContent = weakCount;
  },
};

/* ── Weak Topics Detection ──────────────────────────────────── */
const WeakTopics = {
  analyze() {
    const user = DataStore.getCurrentUser();
    if (!user) return;

    const results = DataStore.getStudentResults(user.id);
    if (results.length === 0) {
      this.renderEmpty();
      return;
    }

    const latest = results[results.length - 1];
    const group = user.group || 'science';
    const subjects = DataStore.HSC_SUBJECTS[group] || DataStore.HSC_SUBJECTS.science;

    // Build analysis data
    const analysis = subjects.map(sub => {
      const mark = latest.marks[sub.key];
      if (mark === undefined || mark === null) return null;
      const percentage = Number(mark);
      let strength = 'excellent';
      if (percentage < 33) strength = 'critical';
      else if (percentage < 50) strength = 'weak';
      else if (percentage < 60) strength = 'average';
      else if (percentage < 80) strength = 'good';

      return {
        key: sub.key,
        name: sub.name,
        marks: percentage,
        strength,
        gradeInfo: DataStore.getGradeInfo(percentage),
      };
    }).filter(Boolean);

    this.renderBarChart(analysis);
    this.renderWeaknessList(analysis);
  },

  renderBarChart(analysis) {
    const container = document.getElementById('weaknessChart');
    if (!container) return;

    const sorted = [...analysis].sort((a, b) => a.marks - b.marks);

    container.innerHTML = `
      <div class="bar-chart">
        ${sorted.map(item => `
          <div class="bar-item">
            <span class="bar-label">${item.name.split('(')[0].trim()}</span>
            <div class="bar-track">
              <div class="bar-fill ${item.strength}" style="width: ${item.marks}%">
                ${item.marks >= 30 ? item.marks + '%' : ''}
              </div>
            </div>
            <span class="bar-value ${item.marks < 50 ? 'text-coral' : item.marks < 70 ? 'text-gold' : 'text-emerald'}">${item.marks}%</span>
          </div>
        `).join('')}
      </div>
    `;

    // Animate bars in
    setTimeout(() => {
      container.querySelectorAll('.bar-fill').forEach(bar => {
        bar.style.width = bar.style.width; // trigger reflow
      });
    }, 100);
  },

  renderWeaknessList(analysis) {
    const container = document.getElementById('weaknessList');
    if (!container) return;

    const weak = [...analysis]
      .filter(a => a.marks < 70)
      .sort((a, b) => a.marks - b.marks)
      .slice(0, 5);

    if (weak.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🎉</div>
          <h3>Excellent Performance!</h3>
          <p>You have no weak subjects. Keep up the great work!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="weakness-list">
        ${weak.map((item, idx) => `
          <div class="weakness-item">
            <div class="weakness-rank">${idx + 1}</div>
            <div class="weakness-info">
              <div class="weakness-subject">${item.name}</div>
              <div class="weakness-detail">${item.gradeInfo.grade} — ${item.gradeInfo.label} · Needs ${70 - item.marks} more marks to reach A-</div>
            </div>
            <div class="weakness-score">${item.marks}%</div>
          </div>
        `).join('')}
      </div>
    `;
  },

  renderEmpty() {
    const chart = document.getElementById('weaknessChart');
    const list = document.getElementById('weaknessList');
    const html = `
      <div class="empty-state">
        <div class="empty-icon">📊</div>
        <h3>No Results Yet</h3>
        <p>Enter your exam results in the Result Analyzer to see your weak topic analysis.</p>
      </div>
    `;
    if (chart) chart.innerHTML = html;
    if (list) list.innerHTML = '';
  },
};
