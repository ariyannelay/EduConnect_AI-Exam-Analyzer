/* ══════════════════════════════════════════════════════════════
   Teacher Module — Upload student marks
   ══════════════════════════════════════════════════════════════ */

const Teacher = {
  currentSubjects: [],
  selectedStudent: null,

  init() {
    this.populateStudents();
  },

  populateStudents() {
    const select = document.getElementById('teacherStudentSelect');
    if (!select) return;

    const students = DataStore.getStudents();
    
    // Reset contents
    select.innerHTML = '<option value="">-- Choose a student --</option>';

    if (students.length === 0) {
      select.innerHTML += '<option value="" disabled>No students registered yet</option>';
      return;
    }

    students.forEach(student => {
      const option = document.createElement('option');
      option.value = student.id;
      option.textContent = `${student.name} (${student.email}) - ${student.group}`;
      select.appendChild(option);
    });
  },

  loadStudentSubjects() {
    const studentId = document.getElementById('teacherStudentSelect').value;
    const grid = document.getElementById('teacherSubjectGrid');
    
    if (!studentId) {
      this.selectedStudent = null;
      this.currentSubjects = [];
      grid.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1; padding: 20px;"><p>Please select a student to load their subjects.</p></div>';
      return;
    }

    const students = DataStore.getStudents();
    this.selectedStudent = students.find(s => s.id === studentId);
    
    if (!this.selectedStudent) return;

    const group = this.selectedStudent.group || 'science';
    this.currentSubjects = DataStore.HSC_SUBJECTS[group] || DataStore.HSC_SUBJECTS.science;

    grid.innerHTML = this.currentSubjects.map(sub => `
      <div class="subject-input-card" id="t-card-${sub.key}">
        <div class="subject-name">${sub.name}</div>
        <input type="number" 
               id="t-mark-${sub.key}" 
               min="0" max="100" 
               placeholder="0-100"
               data-subject="${sub.key}"
               oninput="Teacher.onMarkInput('${sub.key}')">
        <div id="t-grade-${sub.key}" class="grade-badge" style="display:none"></div>
      </div>
    `).join('');
  },

  onMarkInput(key) {
    const input = document.getElementById(`t-mark-${key}`);
    let val = parseInt(input.value);
    if (isNaN(val) || val < 0) val = 0;
    if (val > 100) { val = 100; input.value = 100; }

    const gradeInfo = DataStore.getGradeInfo(val);
    const badge = document.getElementById(`t-grade-${key}`);
    badge.style.display = 'inline-block';
    badge.className = `grade-badge ${Analyzer.getGradeClass(gradeInfo.grade)}`;
    badge.textContent = `${gradeInfo.grade}`;

    const card = document.getElementById(`t-card-${key}`);
    card.style.borderColor = val >= 80 ? 'var(--emerald)' : val >= 60 ? 'var(--sapphire)' : val >= 40 ? 'var(--gold)' : 'var(--coral)';
  },

  getMarksData() {
    const marks = {};
    this.currentSubjects.forEach(sub => {
      const input = document.getElementById(`t-mark-${sub.key}`);
      if (input && input.value !== '') {
        marks[sub.key] = parseInt(input.value);
      }
    });
    return marks;
  },

  saveMarks() {
    if (!this.selectedStudent) {
      App.showToast('Please select a student first', 'warning');
      return;
    }

    const marks = this.getMarksData();
    if (Object.keys(marks).length === 0) {
      App.showToast('Please enter at least one subject mark', 'warning');
      return;
    }

    let examName = document.getElementById('teacherExamName').value.trim();
    if (!examName) examName = 'Teacher Assessment';

    DataStore.addResult({
      studentId: this.selectedStudent.id,
      examName: examName,
      marks: marks,
      group: this.selectedStudent.group,
      uploadedBy: 'Teacher'
    });

    App.showToast(`Results saved successfully for ${this.selectedStudent.name}! ✅`, 'success');
    
    // Clear inputs
    document.getElementById('teacherExamName').value = '';
    this.currentSubjects.forEach(sub => {
      const input = document.getElementById(`t-mark-${sub.key}`);
      const badge = document.getElementById(`t-grade-${sub.key}`);
      if (input) input.value = '';
      if (badge) badge.style.display = 'none';
      const card = document.getElementById(`t-card-${sub.key}`);
      if (card) card.style.borderColor = 'rgba(255, 255, 255, 0.06)';
    });
    this.loadStudentSubjects();
  }
};
