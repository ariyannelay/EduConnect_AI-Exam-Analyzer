/* ══════════════════════════════════════════════════════════════
   Auth Module — 🔒 Secure Login & Registration
   Features: Rate Limiting, SHA-256 Hashing, Session Tokens,
   Password Strength, Email Validation, Brute-force Protection
   ══════════════════════════════════════════════════════════════ */

const Auth = {
  init() {
    this.loginForm = document.getElementById('loginForm');
    this.registerForm = document.getElementById('registerForm');
    this.teacherForm = document.getElementById('teacherForm');
    
    this.loginTab = document.getElementById('loginTab');
    this.registerTab = document.getElementById('registerTab');
    this.teacherTab = document.getElementById('teacherTab');
    this.authContainer = document.getElementById('authContainer');

    this.loginTab.addEventListener('click', () => this.switchTab('login'));
    this.registerTab.addEventListener('click', () => this.switchTab('register'));
    if (this.teacherTab) this.teacherTab.addEventListener('click', () => this.switchTab('teacher'));

    this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    this.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
    if (this.teacherForm) this.teacherForm.addEventListener('submit', (e) => this.handleTeacherLogin(e));

    // Password strength indicator for registration
    const regPassword = document.getElementById('regPassword');
    if (regPassword) {
      regPassword.addEventListener('input', () => this.updatePasswordStrength(regPassword.value));
    }

    // Pre-populate group subjects
    const groupSelect = document.getElementById('regGroup');
    if (groupSelect) {
      groupSelect.addEventListener('change', () => {
        groupSelect.style.borderColor = 'var(--emerald)';
        setTimeout(() => groupSelect.style.borderColor = '', 300);
      });
    }

    // Update security indicators
    this.updateSecurityIndicators();
  },

  switchTab(tab) {
    this.loginTab.classList.remove('active');
    this.registerTab.classList.remove('active');
    if (this.teacherTab) this.teacherTab.classList.remove('active');

    this.loginForm.classList.remove('active');
    this.registerForm.classList.remove('active');
    if (this.teacherForm) this.teacherForm.classList.remove('active');

    if (tab === 'login') {
      this.loginTab.classList.add('active');
      this.loginForm.classList.add('active');
    } else if (tab === 'register') {
      this.registerTab.classList.add('active');
      this.registerForm.classList.add('active');
    } else if (tab === 'teacher') {
      this.teacherTab.classList.add('active');
      this.teacherForm.classList.add('active');
    }
  },

  // ── 🔒 Secure Teacher Login ──────────────────────────────
  async handleTeacherLogin(e) {
    e.preventDefault();
    const email = document.getElementById('teacherEmail').value.trim();
    const password = document.getElementById('teacherPassword').value;
    const submitBtn = this.teacherForm.querySelector('button[type="submit"]');

    if (!email || !password) {
      App.showToast('Please fill all fields', 'warning');
      return;
    }

    // Validate email format
    if (!Security.validateEmail(email)) {
      App.showToast('Please enter a valid email address', 'warning');
      return;
    }

    // Check rate limit
    const rateCheck = Security.checkRateLimit('teacher_' + email);
    if (!rateCheck.allowed) {
      App.showToast(`🔒 ${rateCheck.message}`, 'error');
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = '🔐 Verifying...';

    try {
      const result = await DataStore.verifyAdmin(email, password);

      if (result.success) {
        const admin = result.admin;
        admin.role = 'teacher';
        admin.name = 'Teacher / Admin';
        DataStore.setCurrentUser(admin);
        Security.clearRateLimit('teacher_' + email);
        App.showToast(`Welcome back to Teacher Portal! 👨‍🏫`, 'success');
        App.enterApp();
      } else {
        App.showToast(`🔒 ${result.message || 'Invalid credentials'}`, 'error');
        this._shakeForm(this.teacherForm);
      }
    } catch (err) {
      App.showToast('Authentication error. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Teacher Login →';
    }
  },

  // ── 🔒 Secure Student Login ──────────────────────────────
  async handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const submitBtn = this.loginForm.querySelector('button[type="submit"]');

    if (!email || !password) {
      App.showToast('Please fill all fields', 'warning');
      return;
    }

    // Validate email
    if (!Security.validateEmail(email)) {
      App.showToast('Please enter a valid email address', 'warning');
      return;
    }

    // Check rate limit
    const rateCheck = Security.checkRateLimit('student_' + email);
    if (!rateCheck.allowed) {
      App.showToast(`🔒 ${rateCheck.message}`, 'error');
      return;
    }

    // Show loading
    submitBtn.disabled = true;
    submitBtn.textContent = '🔐 Verifying...';

    try {
      const student = await DataStore.findStudent(email, password);
      
      if (student) {
        Security.clearRateLimit('student_' + email);
        DataStore.setCurrentUser(student);
        Security.logAudit('STUDENT_LOGIN_SUCCESS', { email });
        App.showToast(`Welcome back, ${student.name}! 🎉`, 'success');
        App.enterApp();
      } else {
        const remaining = Security.recordFailedAttempt('student_' + email);
        Security.logAudit('STUDENT_LOGIN_FAILED', { email });
        
        if (remaining > 0) {
          App.showToast(`Invalid email or password. ${remaining} attempt(s) remaining.`, 'error');
        } else {
          App.showToast('🔒 Too many failed attempts. Account locked for 5 minutes.', 'error');
        }
        this._shakeForm(this.loginForm);
      }
    } catch (err) {
      App.showToast('Authentication error. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Student Login →';
    }
  },

  // ── 🔒 Secure Registration ───────────────────────────────
  async handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const board = document.getElementById('regBoard').value;
    const group = document.getElementById('regGroup').value;
    const institution = document.getElementById('regInstitution').value.trim();
    const submitBtn = this.registerForm.querySelector('button[type="submit"]');

    if (!name || !email || !password || !board || !group) {
      App.showToast('Please fill all required fields', 'warning');
      return;
    }

    // Validate email
    if (!Security.validateEmail(email)) {
      App.showToast('Please enter a valid email address', 'warning');
      return;
    }

    // Validate password strength
    const pwdCheck = Security.validatePassword(password);
    if (!pwdCheck.valid) {
      App.showToast(`🔒 ${pwdCheck.errors[0]}`, 'warning');
      return;
    }

    // Check duplicate
    if (DataStore.findStudentByEmail(email)) {
      App.showToast('Email already registered', 'error');
      return;
    }

    // Show loading
    submitBtn.disabled = true;
    submitBtn.textContent = '🔐 Securing...';

    try {
      const student = await DataStore.addStudent({
        name, email, password, board, group, institution,
        status: 'active',
      });

      DataStore.setCurrentUser(student);
      App.showToast(`Account created! Welcome, ${name}! 🇧🇩`, 'success');
      App.enterApp();
    } catch (err) {
      App.showToast('Registration error. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account 🚀';
    }
  },

  // ── Session Check ─────────────────────────────────────────
  checkSession() {
    // Check secure session first
    const session = Security.getSession();
    if (session && session.user) {
      return true;
    }
    // Fallback: check localStorage
    const user = DataStore.get(DataStore.KEYS.CURRENT_USER);
    if (user) {
      // Migrate to secure session
      DataStore.setCurrentUser(user);
      return true;
    }
    return false;
  },

  logout() {
    Security.logAudit('USER_LOGOUT', {});
    DataStore.logout();
    location.reload();
  },

  // ── Password Strength Indicator ───────────────────────────
  updatePasswordStrength(password) {
    let indicator = document.getElementById('passwordStrengthIndicator');
    if (!indicator) {
      indicator = document.createElement('div');
      indicator.id = 'passwordStrengthIndicator';
      indicator.className = 'password-strength';
      const regPwd = document.getElementById('regPassword');
      if (regPwd.parentNode) regPwd.parentNode.appendChild(indicator);
    }

    if (!password) {
      indicator.innerHTML = '';
      return;
    }

    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const levels = [
      { label: 'Very Weak', color: '#ff4444', width: '20%' },
      { label: 'Weak', color: '#ff6b6b', width: '40%' },
      { label: 'Fair', color: '#f7b731', width: '60%' },
      { label: 'Good', color: '#00d4aa', width: '80%' },
      { label: 'Strong', color: '#00b894', width: '100%' },
    ];

    const level = levels[Math.min(score, levels.length - 1)];

    indicator.innerHTML = `
      <div class="strength-bar-track">
        <div class="strength-bar-fill" style="width:${level.width};background:${level.color}"></div>
      </div>
      <span class="strength-label" style="color:${level.color}">${level.label}</span>
    `;
  },

  // ── Security Status Indicators ────────────────────────────
  updateSecurityIndicators() {
    const securityBadge = document.getElementById('securityBadge');
    if (securityBadge) {
      securityBadge.innerHTML = `
        <span class="security-dot"></span>
        <span>🔒 SHA-256 Encrypted</span>
      `;
    }
  },

  // ── UI Helper: Shake animation on failed login ────────────
  _shakeForm(form) {
    form.classList.add('shake');
    setTimeout(() => form.classList.remove('shake'), 600);
  },
};
