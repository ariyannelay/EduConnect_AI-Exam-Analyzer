/* ══════════════════════════════════════════════════════════════
   App Controller — SPA Router & Main Logic
   ══════════════════════════════════════════════════════════════ */

const App = {
  currentSection: 'dashboard',

  init() {
    Auth.init();

    // Check if logged in
    if (!Auth.checkSession()) {
      // Show auth screen
      document.getElementById('authContainer').style.display = '';
    }
  },

  enterApp() {
    const authContainer = document.getElementById('authContainer');
    const appLayout = document.getElementById('appLayout');
    
    if (authContainer) authContainer.style.display = 'none';
    if (appLayout) appLayout.classList.add('active');

    const user = DataStore.getCurrentUser();
    this.setupUser();

    if (user && user.role === 'teacher') {
      document.querySelectorAll('.student-nav').forEach(el => el.style.display = 'none');
      document.querySelectorAll('.teacher-nav').forEach(el => el.style.display = '');
      
      // Init teacher specific module
      if (typeof Teacher !== 'undefined') Teacher.init();
      
      this.setupNav();
      this.navigate('teacher');
    } else {
      // Initialize all student modules
      Analyzer.init();
      WeakTopics.analyze();
      ExamPriority.init();
      MemoryLab.init();
      RoutineGenerator.renderSaved();
      MaterialAnalyzer.init();
      MockExam.init();
      Settings.init();
      Analyzer.updateDashboard();

      // Setup navigation
      this.setupNav();
      this.navigate('dashboard');
    }

    // Mobile menu
    const mobileBtn = document.getElementById('mobileMenuBtn');
    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        document.querySelector('.sidebar').classList.toggle('open');
      });
    }
  },

  setupUser() {
    const user = DataStore.getCurrentUser();
    if (!user) return;

    // User avatar & name in sidebar
    const avatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const userRole = document.getElementById('userRole');

    if (avatar) avatar.textContent = user.name.charAt(0).toUpperCase();
    if (userName) userName.textContent = user.name;
    
    if (userRole) {
      if (user.role === 'teacher') {
        userRole.textContent = user.institute || 'Teacher Portal';
      } else {
        userRole.textContent = `${user.board} Board · ${(user.group || '').charAt(0).toUpperCase() + (user.group || '').slice(1)}`;
      }
    }

    // Welcome message
    const welcomeName = document.getElementById('welcomeName');
    if (welcomeName) welcomeName.textContent = user.name.split(' ')[0];
  },

  setupNav() {
    document.querySelectorAll('.nav-item[data-section]').forEach(item => {
      item.addEventListener('click', () => {
        const section = item.getAttribute('data-section');
        this.navigate(section);

        // Close mobile menu
        document.querySelector('.sidebar')?.classList.remove('open');
      });
    });
  },

  navigate(section) {
    this.currentSection = section;

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelector(`.nav-item[data-section="${section}"]`)?.classList.add('active');

    // Show/Hide sections
    document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(`section-${section}`)?.classList.add('active');

    // Update header title
    const titles = {
      dashboard: '📊 Dashboard',
      analyzer: '📝 Result Analyzer',
      weakTopics: '🎯 Weak Topics',
      routine: '📅 Study Planner',
      priority: '⏰ Exam Priority',
      memory: '🧠 Memory Lab',
      aiAnalyzer: '🤖 AI Material Analyzer',
      mockExam: '📋 Mock Exam',
      settings: '⚙️ Settings',
      teacher: '👨‍🏫 Teacher Portal',
    };
    const headerTitle = document.getElementById('headerTitle');
    if (headerTitle) headerTitle.textContent = titles[section] || 'Dashboard';
  },

  // ── Toast Notification ────────────────────────────────────
  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer') || this.createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
  },

  // ── Action Handlers ───────────────────────────────────────
  saveResults() {
    Analyzer.saveResult();
  },

  generateRoutine() {
    RoutineGenerator.generate();
    this.showToast('Smart routine generated! 🎉', 'success');
  },

  addExam() {
    ExamPriority.addExam();
  },

  logout() {
    Auth.logout();
  },
};

// ── Boot ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
