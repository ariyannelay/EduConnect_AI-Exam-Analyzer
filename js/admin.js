/* ══════════════════════════════════════════════════════════════
   Admin Panel Logic — Institute management & analytics
   ══════════════════════════════════════════════════════════════ */

const AdminApp = {
  init() {
    this.checkAuth();
    this.setupLoginForm();
  },

  checkAuth() {
    const session = localStorage.getItem('sea_admin_session');
    if (session) {
      this.enterDashboard();
    }
  },

  setupLoginForm() {
    const form = document.getElementById('adminLoginForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('adminUser').value.trim();
        const password = document.getElementById('adminPass').value;
        const admin = DataStore.getAdmin();

        if (username === admin.username && password === admin.password) {
          localStorage.setItem('sea_admin_session', 'true');
          this.showToast('Welcome, Admin! 🎉', 'success');
          this.enterDashboard();
        } else {
          this.showToast('Invalid credentials', 'error');
        }
      });
    }
  },

  enterDashboard() {
    document.getElementById('adminAuth').style.display = 'none';
    document.getElementById('adminDashboard').classList.add('active');
    this.loadAnalytics();
    this.loadStudentTable();
    this.setupNav();
  },

  setupNav() {
    document.querySelectorAll('.nav-item[data-section]').forEach(item => {
      item.addEventListener('click', () => {
        const section = item.getAttribute('data-section');
        this.navigate(section);
      });
    });
  },

  navigate(section) {
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    document.querySelector(`.nav-item[data-section="${section}"]`)?.classList.add('active');
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    document.getElementById(`section-${section}`)?.classList.add('active');

    const titles = {
      overview: '📊 Institute Overview',
      students: '👥 Student Management',
      reports: '📈 Reports & Analytics',
    };
    document.getElementById('adminHeaderTitle').textContent = titles[section] || 'Overview';
  },

  loadAnalytics() {
    const students = DataStore.getStudents();
    const results = DataStore.getResults();
    
    // Total students
    document.getElementById('totalStudents').textContent = students.length;
    
    // Total results
    document.getElementById('totalResults').textContent = results.length;

    // Average GPA
    if (results.length > 0) {
      let totalGPA = 0;
      let count = 0;
      students.forEach(s => {
        const sResults = results.filter(r => r.studentId === s.id);
        if (sResults.length > 0) {
          const latest = sResults[sResults.length - 1];
          const subjects = Object.entries(latest.marks).map(([k, v]) => ({ name: k, marks: v }));
          const gpa = DataStore.calculateGPA(subjects);
          totalGPA += parseFloat(gpa.gpa);
          count++;
        }
      });
      const avgGPA = count > 0 ? (totalGPA / count).toFixed(2) : '0.00';
      document.getElementById('avgGPA').textContent = avgGPA;
    }

    // Active students
    const activeCount = students.filter(s => {
      const sResults = results.filter(r => r.studentId === s.id);
      return sResults.length > 0;
    }).length;
    document.getElementById('activeStudents').textContent = activeCount;
  },

  loadStudentTable() {
    const container = document.getElementById('studentTableBody');
    if (!container) return;

    const students = DataStore.getStudents();
    const results = DataStore.getResults();

    if (students.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 40px;">
            <div class="empty-state">
              <div class="empty-icon">👥</div>
              <h3>No Students Yet</h3>
              <p>Students will appear here when they register.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = students.map(s => {
      const sResults = results.filter(r => r.studentId === s.id);
      let gpaText = '—';
      let gradeText = '—';
      if (sResults.length > 0) {
        const latest = sResults[sResults.length - 1];
        const subjects = Object.entries(latest.marks).map(([k, v]) => ({ name: k, marks: v }));
        const gpa = DataStore.calculateGPA(subjects);
        gpaText = gpa.gpa;
        gradeText = gpa.grade;
      }

      return `
        <tr>
          <td>
            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="user-avatar" style="width: 32px; height: 32px; font-size: 0.75rem;">${s.name.charAt(0)}</div>
              <div>
                <div style="font-weight: 600;">${s.name}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${s.email}</div>
              </div>
            </div>
          </td>
          <td>${s.board || '—'}</td>
          <td>${(s.group || '—').charAt(0).toUpperCase() + (s.group || '').slice(1)}</td>
          <td style="font-weight: 700;">${gpaText}</td>
          <td><span class="grade-badge ${this.getGradeClass(gradeText)}">${gradeText}</span></td>
          <td>
            <button class="btn-icon" onclick="AdminApp.removeStudent('${s.id}')" title="Remove">🗑️</button>
          </td>
        </tr>
      `;
    }).join('');
  },

  getGradeClass(grade) {
    const map = { 'A+': 'a-plus', 'A': 'a', 'A-': 'a-minus', 'B': 'b', 'C': 'c', 'D': 'd', 'F': 'f' };
    return map[grade] || '';
  },

  removeStudent(id) {
    if (confirm('Are you sure you want to remove this student?')) {
      DataStore.deleteStudent(id);
      this.showToast('Student removed', 'info');
      this.loadAnalytics();
      this.loadStudentTable();
    }
  },

  exportCSV() {
    const students = DataStore.getStudents();
    const results = DataStore.getResults();

    let csv = 'Name,Email,Board,Group,Institution,GPA,Grade\n';
    students.forEach(s => {
      const sResults = results.filter(r => r.studentId === s.id);
      let gpa = '—', grade = '—';
      if (sResults.length > 0) {
        const latest = sResults[sResults.length - 1];
        const subjects = Object.entries(latest.marks).map(([k, v]) => ({ name: k, marks: v }));
        const result = DataStore.calculateGPA(subjects);
        gpa = result.gpa;
        grade = result.grade;
      }
      csv += `"${s.name}","${s.email}","${s.board}","${s.group}","${s.institution || ''}","${gpa}","${grade}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('CSV exported! 📥', 'success');
  },

  logout() {
    localStorage.removeItem('sea_admin_session');
    location.reload();
  },

  showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },
};

document.addEventListener('DOMContentLoaded', () => AdminApp.init());
