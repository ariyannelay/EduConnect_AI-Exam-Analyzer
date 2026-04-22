/* ══════════════════════════════════════════════════════════════
   Data Store — localStorage wrapper with BD education models
   🔒 Enhanced with SHA-256 password hashing & secure storage
   ══════════════════════════════════════════════════════════════ */

const DataStore = {
  // ── Keys ──────────────────────────────────────────────────
  KEYS: {
    STUDENTS: 'sea_students',
    CURRENT_USER: 'sea_current_user',
    RESULTS: 'sea_results',
    EXAMS: 'sea_exams',
    STUDY_PLANS: 'sea_study_plans',
    ADMIN: 'sea_admin',
    SETTINGS: 'sea_settings',
  },

  // ── CRUD Helpers ──────────────────────────────────────────
  get(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },

  set(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },

  remove(key) {
    localStorage.removeItem(key);
  },

  // ── Student Operations (🔒 Secure) ────────────────────────
  getStudents() {
    return this.get(this.KEYS.STUDENTS) || [];
  },

  /**
   * Add student with hashed password
   * @param {Object} student - Student data with plaintext password
   * @returns {Promise<Object>} Created student (without password)
   */
  async addStudent(student) {
    const students = this.getStudents();
    
    // Sanitize inputs
    student.name = Security.sanitize(student.name);
    student.email = Security.sanitize(student.email.toLowerCase().trim());
    student.institution = Security.sanitize(student.institution || '');

    // Hash password
    const { hash, salt } = await Security.hashPassword(student.password);
    
    const secureStudent = {
      id: 'STU_' + Date.now() + '_' + Security.generateSalt(4),
      name: student.name,
      email: student.email,
      passwordHash: hash,
      salt: salt,
      board: student.board,
      group: student.group,
      institution: student.institution,
      status: student.status || 'active',
      role: 'student',
      createdAt: new Date().toISOString(),
      lastLogin: null,
      loginCount: 0,
    };

    students.push(secureStudent);
    this.set(this.KEYS.STUDENTS, students);

    Security.logAudit('STUDENT_REGISTERED', { id: secureStudent.id, email: secureStudent.email });

    // Return safe version (no hash/salt)
    const { passwordHash: _h, salt: _s, ...safeStudent } = secureStudent;
    return safeStudent;
  },

  /**
   * Find student by email and verify password (🔒 Secure)
   * @returns {Promise<Object|null>} Student data or null
   */
  async findStudent(email, password) {
    const students = this.getStudents();
    const student = students.find(s => s.email === email.toLowerCase().trim());
    
    if (!student) return null;

    // Handle legacy plaintext passwords (migration)
    if (student.password && !student.passwordHash) {
      if (student.password === password) {
        // Migrate to hashed password
        const { hash, salt } = await Security.hashPassword(password);
        student.passwordHash = hash;
        student.salt = salt;
        delete student.password;
        student.role = student.role || 'student';
        this.set(this.KEYS.STUDENTS, students);
        
        Security.logAudit('PASSWORD_MIGRATED', { id: student.id });
      } else {
        return null;
      }
    } else if (student.passwordHash) {
      // Verify hashed password
      const valid = await Security.verifyPassword(password, student.passwordHash, student.salt);
      if (!valid) return null;
    } else {
      return null;
    }

    // Update login metadata
    student.lastLogin = new Date().toISOString();
    student.loginCount = (student.loginCount || 0) + 1;
    this.set(this.KEYS.STUDENTS, students);

    // Return safe version
    const { passwordHash: _h, salt: _s, password: _p, ...safeStudent } = student;
    return safeStudent;
  },

  findStudentByEmail(email) {
    return this.getStudents().find(s => s.email === email.toLowerCase().trim());
  },

  updateStudent(id, updates) {
    const students = this.getStudents();
    const idx = students.findIndex(s => s.id === id);
    if (idx > -1) {
      // Sanitize string updates
      if (updates.name) updates.name = Security.sanitize(updates.name);
      if (updates.email) updates.email = Security.sanitize(updates.email);
      if (updates.institution) updates.institution = Security.sanitize(updates.institution);
      
      students[idx] = { ...students[idx], ...updates };
      this.set(this.KEYS.STUDENTS, students);
      return students[idx];
    }
    return null;
  },

  deleteStudent(id) {
    const students = this.getStudents().filter(s => s.id !== id);
    this.set(this.KEYS.STUDENTS, students);
    // Also remove their results
    const results = this.getResults().filter(r => r.studentId !== id);
    this.set(this.KEYS.RESULTS, results);
    Security.logAudit('STUDENT_DELETED', { id });
  },

  // ── Current User Session (🔒 Now uses Security.createSession) ──
  setCurrentUser(user) {
    // Store via Security module (sessionStorage + token)
    const role = user.role || 'student';
    Security.createSession(user.id, role, user);
    // Also keep localStorage for backward compatibility
    const safeUser = { ...user };
    delete safeUser.password;
    delete safeUser.passwordHash;
    delete safeUser.salt;
    this.set(this.KEYS.CURRENT_USER, safeUser);
  },

  getCurrentUser() {
    // First check secure session
    const session = Security.getSession();
    if (session && session.user) {
      return session.user;
    }
    // Fallback to localStorage
    return this.get(this.KEYS.CURRENT_USER);
  },

  logout() {
    Security.destroySession();
    this.remove(this.KEYS.CURRENT_USER);
  },

  // ── Results ───────────────────────────────────────────────
  getResults() {
    return this.get(this.KEYS.RESULTS) || [];
  },

  getStudentResults(studentId) {
    return this.getResults().filter(r => r.studentId === studentId);
  },

  addResult(result) {
    const results = this.getResults();
    result.id = 'RES_' + Date.now();
    result.createdAt = new Date().toISOString();
    // Sanitize exam name
    if (result.examName) result.examName = Security.sanitize(result.examName);
    results.push(result);
    this.set(this.KEYS.RESULTS, results);
    return result;
  },

  deleteResult(id) {
    const results = this.getResults().filter(r => r.id !== id);
    this.set(this.KEYS.RESULTS, results);
  },

  // ── Exams ─────────────────────────────────────────────────
  getExams() {
    return this.get(this.KEYS.EXAMS) || [];
  },

  getStudentExams(studentId) {
    return this.getExams().filter(e => e.studentId === studentId);
  },

  addExam(exam) {
    const exams = this.getExams();
    exam.id = 'EXM_' + Date.now();
    exams.push(exam);
    this.set(this.KEYS.EXAMS, exams);
    return exam;
  },

  deleteExam(id) {
    const exams = this.getExams().filter(e => e.id !== id);
    this.set(this.KEYS.EXAMS, exams);
  },

  // ── Study Plans ───────────────────────────────────────────
  getStudyPlans() {
    return this.get(this.KEYS.STUDY_PLANS) || [];
  },

  saveStudyPlan(studentId, plan) {
    const plans = this.getStudyPlans().filter(p => p.studentId !== studentId);
    plans.push({ studentId, plan, createdAt: new Date().toISOString() });
    this.set(this.KEYS.STUDY_PLANS, plans);
  },

  getStudentPlan(studentId) {
    return this.getStudyPlans().find(p => p.studentId === studentId);
  },

  // ── Admin (🔒 Secure) ─────────────────────────────────────
  getAdmin() {
    return this.get(this.KEYS.ADMIN) || { 
      username: 'admin', 
      password: 'admin123', 
      institute: 'Smart Academy',
      email: 'admin@smartacademy.bd'
    };
  },

  setAdmin(data) {
    this.set(this.KEYS.ADMIN, data);
  },

  /**
   * Verify admin credentials (🔒 with rate limiting)
   */
  async verifyAdmin(email, password) {
    const admin = this.getAdmin();
    
    // Check rate limit
    const rateCheck = Security.checkRateLimit('admin_' + email);
    if (!rateCheck.allowed) {
      return { success: false, message: rateCheck.message };
    }

    // Check credentials (support both legacy and new format)
    let valid = false;
    if (admin.email === email && admin.password === password) {
      valid = true; // Legacy plaintext
    } else if (admin.email === email && admin.passwordHash) {
      valid = await Security.verifyPassword(password, admin.passwordHash, admin.salt);
    }

    if (valid) {
      Security.clearRateLimit('admin_' + email);
      Security.logAudit('ADMIN_LOGIN_SUCCESS', { email });
      return { success: true, admin: { ...admin, password: undefined, passwordHash: undefined, salt: undefined, role: 'teacher' } };
    } else {
      const remaining = Security.recordFailedAttempt('admin_' + email);
      Security.logAudit('ADMIN_LOGIN_FAILED', { email, attemptsRemaining: remaining });
      return { success: false, message: remaining > 0 ? `Invalid credentials. ${remaining} attempt(s) remaining.` : 'Account locked for 5 minutes.' };
    }
  },

  // ── BD Grading System ─────────────────────────────────────
  BD_GRADES: [
    { min: 80, grade: 'A+', gpa: 5.00, label: 'Outstanding' },
    { min: 70, grade: 'A',  gpa: 4.00, label: 'Excellent' },
    { min: 60, grade: 'A-', gpa: 3.50, label: 'Very Good' },
    { min: 50, grade: 'B',  gpa: 3.00, label: 'Good' },
    { min: 40, grade: 'C',  gpa: 2.00, label: 'Average' },
    { min: 33, grade: 'D',  gpa: 1.00, label: 'Below Average' },
    { min: 0,  grade: 'F',  gpa: 0.00, label: 'Fail' },
  ],

  getGradeInfo(marks) {
    return this.BD_GRADES.find(g => marks >= g.min) || this.BD_GRADES[this.BD_GRADES.length - 1];
  },

  calculateGPA(subjects) {
    // subjects = [{name, marks}]
    const validSubjects = subjects.filter(s => s.marks !== null && s.marks !== undefined && s.marks !== '');
    if (validSubjects.length === 0) return { gpa: 0, grade: 'N/A', failed: false };
    
    const hasFailed = validSubjects.some(s => s.marks < 33);
    const totalGPA = validSubjects.reduce((sum, s) => sum + this.getGradeInfo(Number(s.marks)).gpa, 0);
    const avgGPA = totalGPA / validSubjects.length;
    const gradeInfo = this.BD_GRADES.find(g => avgGPA >= g.gpa) || this.BD_GRADES[0];

    return {
      gpa: avgGPA.toFixed(2),
      grade: hasFailed ? 'Referred' : gradeInfo.grade,
      label: hasFailed ? 'Need Improvement' : gradeInfo.label,
      failed: hasFailed,
    };
  },

  // ── HSC Subjects by Group ─────────────────────────────────
  HSC_SUBJECTS: {
    science: [
      { key: 'bangla', name: 'বাংলা (Bangla)', fullMarks: 100 },
      { key: 'english', name: 'English', fullMarks: 100 },
      { key: 'math', name: 'গণিত (Mathematics)', fullMarks: 100 },
      { key: 'physics', name: 'পদার্থবিজ্ঞান (Physics)', fullMarks: 100 },
      { key: 'chemistry', name: 'রসায়ন (Chemistry)', fullMarks: 100 },
      { key: 'biology', name: 'জীববিজ্ঞান (Biology)', fullMarks: 100 },
      { key: 'ict', name: 'ICT', fullMarks: 100 },
    ],
    commerce: [
      { key: 'bangla', name: 'বাংলা (Bangla)', fullMarks: 100 },
      { key: 'english', name: 'English', fullMarks: 100 },
      { key: 'accounting', name: 'হিসাববিজ্ঞান (Accounting)', fullMarks: 100 },
      { key: 'business', name: 'ব্যবসায় সংগঠন (Business Org.)', fullMarks: 100 },
      { key: 'finance', name: 'ফিন্যান্স (Finance)', fullMarks: 100 },
      { key: 'economics', name: 'অর্থনীতি (Economics)', fullMarks: 100 },
      { key: 'ict', name: 'ICT', fullMarks: 100 },
    ],
    arts: [
      { key: 'bangla', name: 'বাংলা (Bangla)', fullMarks: 100 },
      { key: 'english', name: 'English', fullMarks: 100 },
      { key: 'history', name: 'ইতিহাস (History)', fullMarks: 100 },
      { key: 'islamic_studies', name: 'ইসলাম শিক্ষা (Islamic Studies)', fullMarks: 100 },
      { key: 'civics', name: 'পৌরনীতি (Civics)', fullMarks: 100 },
      { key: 'sociology', name: 'সমাজবিজ্ঞান (Sociology)', fullMarks: 100 },
      { key: 'ict', name: 'ICT', fullMarks: 100 },
    ],
    cse: [
      { key: 'programming', name: 'Programming Fundamentals', fullMarks: 100 },
      { key: 'data_structures', name: 'Data Structures', fullMarks: 100 },
      { key: 'algorithms', name: 'Algorithms', fullMarks: 100 },
      { key: 'database', name: 'Database Systems', fullMarks: 100 },
      { key: 'software_eng', name: 'Software Engineering', fullMarks: 100 },
    ],
    swe: [
      { key: 'intro_swe', name: 'Intro to SWE', fullMarks: 100 },
      { key: 'obj_oriented', name: 'Object Oriented Prog.', fullMarks: 100 },
      { key: 'software_testing', name: 'Software Testing', fullMarks: 100 },
      { key: 'web_tech', name: 'Web Technologies', fullMarks: 100 },
      { key: 'project_mgt', name: 'Project Management', fullMarks: 100 },
    ],
    eee: [
      { key: 'electrical_circuits', name: 'Electrical Circuits', fullMarks: 100 },
      { key: 'electronics', name: 'Electronics', fullMarks: 100 },
      { key: 'signals_systems', name: 'Signals & Systems', fullMarks: 100 },
      { key: 'electromagnetics', name: 'Electromagnetics', fullMarks: 100 },
      { key: 'power_systems', name: 'Power Systems', fullMarks: 100 },
    ],
    economics: [
      { key: 'microeconomics', name: 'Microeconomics', fullMarks: 100 },
      { key: 'macroeconomics', name: 'Macroeconomics', fullMarks: 100 },
      { key: 'statistics', name: 'Statistics', fullMarks: 100 },
      { key: 'econometrics', name: 'Econometrics', fullMarks: 100 },
      { key: 'public_finance', name: 'Public Finance', fullMarks: 100 },
    ],
    english: [
      { key: 'lit_history', name: 'History of Lit.', fullMarks: 100 },
      { key: 'poetry', name: 'Poetry', fullMarks: 100 },
      { key: 'drama', name: 'Drama', fullMarks: 100 },
      { key: 'prose', name: 'Prose', fullMarks: 100 },
      { key: 'linguistics', name: 'Linguistics', fullMarks: 100 },
    ],
    bba: [
      { key: 'accounting', name: 'Accounting Principles', fullMarks: 100 },
      { key: 'finance', name: 'Managerial Finance', fullMarks: 100 },
      { key: 'marketing', name: 'Principles of Marketing', fullMarks: 100 },
      { key: 'management', name: 'Business Management', fullMarks: 100 },
      { key: 'business_math', name: 'Business Mathematics', fullMarks: 100 },
    ],
    arts_law: [
      { key: 'jurisprudence', name: 'Jurisprudence', fullMarks: 100 },
      { key: 'law_of_contracts', name: 'Law of Contracts', fullMarks: 100 },
      { key: 'constitutional_law', name: 'Constitutional Law', fullMarks: 100 },
      { key: 'english_lit', name: 'English Literature', fullMarks: 100 },
      { key: 'sociology', name: 'Sociology', fullMarks: 100 },
    ],
    medical: [
      { key: 'anatomy', name: 'Anatomy', fullMarks: 100 },
      { key: 'physiology', name: 'Physiology', fullMarks: 100 },
      { key: 'biochemistry', name: 'Biochemistry', fullMarks: 100 },
      { key: 'pathology', name: 'Pathology', fullMarks: 100 },
      { key: 'pharmacology', name: 'Pharmacology', fullMarks: 100 },
    ],
  },

  // ── Education Boards ──────────────────────────────────────
  BOARDS: [
    'Dhaka', 'Rajshahi', 'Chittagong', 'Comilla', 'Jessore',
    'Sylhet', 'Dinajpur', 'Barishal', 'Mymensingh', 'Madrasah', 'Technical'
  ],

  // ── Initialize Demo Data ──────────────────────────────────
  initDemoData() {
    if (this.get('sea_demo_initialized')) return;

    // Create admin
    this.setAdmin({ 
      username: 'admin', 
      password: 'admin123', 
      institute: 'Smart Academy Bangladesh',
      email: 'admin@smartacademy.bd'
    });

    this.set('sea_demo_initialized', true);
  }
};

// Initialize on load
DataStore.initDemoData();
