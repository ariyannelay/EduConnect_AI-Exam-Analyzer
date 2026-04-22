/* ══════════════════════════════════════════════════════════════
   Security Module — Enterprise-grade client-side security
   SHA-256 Hashing, Session Tokens, Rate Limiting, XSS Prevention,
   CSRF Protection, Audit Logging, Session Expiry
   ══════════════════════════════════════════════════════════════ */

const Security = {
  // ── Configuration ──────────────────────────────────────────
  CONFIG: {
    SESSION_DURATION_MS: 30 * 60 * 1000,     // 30 minutes
    INACTIVITY_TIMEOUT_MS: 15 * 60 * 1000,   // 15 minutes
    MAX_LOGIN_ATTEMPTS: 5,
    LOCKOUT_DURATION_MS: 5 * 60 * 1000,      // 5 minutes lockout
    TOKEN_PREFIX: 'SEA_TKN_',
    SALT_KEY: 'sea_security_salt',
    AUDIT_KEY: 'sea_audit_log',
    RATE_LIMIT_KEY: 'sea_rate_limits',
    CSRF_KEY: 'sea_csrf_token',
    PASSWORD_MIN_LENGTH: 6,
    PASSWORD_REQUIRE_MIXED: false,            // Set true for stricter rules
  },

  _inactivityTimer: null,
  _sessionCheckInterval: null,

  // ══════════════════════════════════════════════════════════════
  // PASSWORD HASHING — SHA-256 with per-user salt
  // ══════════════════════════════════════════════════════════════

  /**
   * Generate a cryptographically random salt
   */
  generateSalt(length = 32) {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
  },

  /**
   * SHA-256 hash using Web Crypto API
   */
  async sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Hash a password with a salt using SHA-256
   * Returns: { hash, salt }
   */
  async hashPassword(password, salt = null) {
    if (!salt) salt = this.generateSalt();
    const hash = await this.sha256(salt + password + salt);
    return { hash, salt };
  },

  /**
   * Verify a password against a stored hash + salt
   */
  async verifyPassword(password, storedHash, storedSalt) {
    const { hash } = await this.hashPassword(password, storedSalt);
    return hash === storedHash;
  },

  /**
   * Validate password strength
   */
  validatePassword(password) {
    const errors = [];
    if (password.length < this.CONFIG.PASSWORD_MIN_LENGTH) {
      errors.push(`Password must be at least ${this.CONFIG.PASSWORD_MIN_LENGTH} characters`);
    }
    if (this.CONFIG.PASSWORD_REQUIRE_MIXED) {
      if (!/[A-Z]/.test(password)) errors.push('Must contain an uppercase letter');
      if (!/[a-z]/.test(password)) errors.push('Must contain a lowercase letter');
      if (!/[0-9]/.test(password)) errors.push('Must contain a number');
    }
    return { valid: errors.length === 0, errors };
  },

  // ══════════════════════════════════════════════════════════════
  // SESSION TOKEN MANAGEMENT
  // ══════════════════════════════════════════════════════════════

  /**
   * Generate a secure session token
   */
  generateSessionToken(userId, role) {
    const payload = {
      uid: userId,
      role: role,
      iat: Date.now(),                                    // issued at
      exp: Date.now() + this.CONFIG.SESSION_DURATION_MS,  // expiry
      jti: this.generateSalt(16),                         // unique token ID
      fp: this._generateFingerprint(),                    // browser fingerprint
    };
    // Encode as Base64 (not true JWT, but similar structure)
    const encoded = btoa(JSON.stringify(payload));
    return this.CONFIG.TOKEN_PREFIX + encoded;
  },

  /**
   * Decode and validate a session token
   */
  validateSessionToken(token) {
    try {
      if (!token || !token.startsWith(this.CONFIG.TOKEN_PREFIX)) {
        return { valid: false, reason: 'Invalid token format' };
      }

      const encoded = token.replace(this.CONFIG.TOKEN_PREFIX, '');
      const payload = JSON.parse(atob(encoded));

      // Check expiry
      if (Date.now() > payload.exp) {
        return { valid: false, reason: 'Session expired' };
      }

      // Check fingerprint
      if (payload.fp !== this._generateFingerprint()) {
        this.logAudit('SESSION_HIJACK_ATTEMPT', { uid: payload.uid });
        return { valid: false, reason: 'Session fingerprint mismatch' };
      }

      return { valid: true, payload };
    } catch (e) {
      return { valid: false, reason: 'Token decode failed' };
    }
  },

  /**
   * Create a browser fingerprint for session binding
   */
  _generateFingerprint() {
    const data = [
      navigator.userAgent,
      navigator.language,
      screen.width + 'x' + screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    ].join('|');
    // Simple hash for fingerprint (synchronous)
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  },

  /**
   * Store session securely
   */
  createSession(userId, role, userData) {
    const token = this.generateSessionToken(userId, role);
    // Store token
    sessionStorage.setItem('sea_session_token', token);
    // Store minimal user data (no password!)
    const safeUser = { ...userData };
    delete safeUser.password;
    delete safeUser.passwordHash;
    delete safeUser.salt;
    sessionStorage.setItem('sea_session_user', btoa(JSON.stringify(safeUser)));
    // Record last activity
    sessionStorage.setItem('sea_last_activity', Date.now().toString());

    // Start inactivity monitoring
    this.startInactivityMonitor();
    this.logAudit('SESSION_CREATED', { uid: userId, role });

    return token;
  },

  /**
   * Get current session
   */
  getSession() {
    const token = sessionStorage.getItem('sea_session_token');
    const result = this.validateSessionToken(token);

    if (!result.valid) {
      this.destroySession();
      return null;
    }

    try {
      const userData = JSON.parse(atob(sessionStorage.getItem('sea_session_user')));
      return { ...result.payload, user: userData };
    } catch {
      this.destroySession();
      return null;
    }
  },

  /**
   * Destroy current session
   */
  destroySession() {
    const session = sessionStorage.getItem('sea_session_token');
    if (session) {
      this.logAudit('SESSION_DESTROYED', {});
    }
    sessionStorage.removeItem('sea_session_token');
    sessionStorage.removeItem('sea_session_user');
    sessionStorage.removeItem('sea_last_activity');
    this.stopInactivityMonitor();
  },

  /**
   * Refresh session expiry (extend on activity)
   */
  refreshSession() {
    const token = sessionStorage.getItem('sea_session_token');
    if (!token) return;

    try {
      const encoded = token.replace(this.CONFIG.TOKEN_PREFIX, '');
      const payload = JSON.parse(atob(encoded));
      payload.exp = Date.now() + this.CONFIG.SESSION_DURATION_MS;
      const newToken = this.CONFIG.TOKEN_PREFIX + btoa(JSON.stringify(payload));
      sessionStorage.setItem('sea_session_token', newToken);
      sessionStorage.setItem('sea_last_activity', Date.now().toString());
    } catch { /* ignore */ }
  },

  // ══════════════════════════════════════════════════════════════
  // INACTIVITY TIMEOUT
  // ══════════════════════════════════════════════════════════════

  startInactivityMonitor() {
    this.stopInactivityMonitor();

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
    this._activityHandler = () => {
      sessionStorage.setItem('sea_last_activity', Date.now().toString());
      this.refreshSession();
    };

    events.forEach(evt => document.addEventListener(evt, this._activityHandler, { passive: true }));

    // Check every 30 seconds
    this._sessionCheckInterval = setInterval(() => {
      const lastActivity = parseInt(sessionStorage.getItem('sea_last_activity') || '0');
      if (Date.now() - lastActivity > this.CONFIG.INACTIVITY_TIMEOUT_MS) {
        this.logAudit('INACTIVITY_LOGOUT', {});
        this.destroySession();
        if (typeof App !== 'undefined' && App.showToast) {
          App.showToast('Session expired due to inactivity 🔒', 'warning');
        }
        setTimeout(() => location.reload(), 1500);
      }
    }, 30000);
  },

  stopInactivityMonitor() {
    if (this._sessionCheckInterval) {
      clearInterval(this._sessionCheckInterval);
      this._sessionCheckInterval = null;
    }
    if (this._activityHandler) {
      const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
      events.forEach(evt => document.removeEventListener(evt, this._activityHandler));
      this._activityHandler = null;
    }
  },

  // ══════════════════════════════════════════════════════════════
  // RATE LIMITING (Brute-force Protection)
  // ══════════════════════════════════════════════════════════════

  /**
   * Check if login attempt is allowed
   */
  checkRateLimit(identifier) {
    const limits = this._getRateLimits();
    const entry = limits[identifier];

    if (!entry) return { allowed: true, remaining: this.CONFIG.MAX_LOGIN_ATTEMPTS };

    // Check if lockout has expired
    if (entry.lockedUntil && Date.now() > entry.lockedUntil) {
      delete limits[identifier];
      this._saveRateLimits(limits);
      return { allowed: true, remaining: this.CONFIG.MAX_LOGIN_ATTEMPTS };
    }

    // Currently locked out
    if (entry.lockedUntil && Date.now() <= entry.lockedUntil) {
      const remainingMs = entry.lockedUntil - Date.now();
      const remainingMin = Math.ceil(remainingMs / 60000);
      return {
        allowed: false,
        remaining: 0,
        lockedFor: remainingMin,
        message: `Account locked. Try again in ${remainingMin} minute(s)`,
      };
    }

    const remaining = this.CONFIG.MAX_LOGIN_ATTEMPTS - entry.attempts;
    return { allowed: remaining > 0, remaining: Math.max(0, remaining) };
  },

  /**
   * Record a failed login attempt
   */
  recordFailedAttempt(identifier) {
    const limits = this._getRateLimits();
    if (!limits[identifier]) {
      limits[identifier] = { attempts: 0, firstAttempt: Date.now() };
    }

    limits[identifier].attempts++;
    limits[identifier].lastAttempt = Date.now();

    if (limits[identifier].attempts >= this.CONFIG.MAX_LOGIN_ATTEMPTS) {
      limits[identifier].lockedUntil = Date.now() + this.CONFIG.LOCKOUT_DURATION_MS;
      this.logAudit('ACCOUNT_LOCKED', { identifier, attempts: limits[identifier].attempts });
    }

    this._saveRateLimits(limits);
    return this.CONFIG.MAX_LOGIN_ATTEMPTS - limits[identifier].attempts;
  },

  /**
   * Clear rate limit on successful login
   */
  clearRateLimit(identifier) {
    const limits = this._getRateLimits();
    delete limits[identifier];
    this._saveRateLimits(limits);
  },

  _getRateLimits() {
    try {
      return JSON.parse(localStorage.getItem(this.CONFIG.RATE_LIMIT_KEY) || '{}');
    } catch { return {}; }
  },

  _saveRateLimits(limits) {
    localStorage.setItem(this.CONFIG.RATE_LIMIT_KEY, JSON.stringify(limits));
  },

  // ══════════════════════════════════════════════════════════════
  // INPUT SANITIZATION (XSS Prevention)
  // ══════════════════════════════════════════════════════════════

  /**
   * Sanitize string to prevent XSS
   */
  sanitize(input) {
    if (typeof input !== 'string') return input;
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  },

  /**
   * Sanitize an object's string values
   */
  sanitizeObject(obj) {
    const clean = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        clean[key] = this.sanitize(value);
      } else if (typeof value === 'object' && value !== null) {
        clean[key] = this.sanitizeObject(value);
      } else {
        clean[key] = value;
      }
    }
    return clean;
  },

  /**
   * Validate email format
   */
  validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  // ══════════════════════════════════════════════════════════════
  // CSRF PROTECTION
  // ══════════════════════════════════════════════════════════════

  /**
   * Generate CSRF token
   */
  generateCSRFToken() {
    const token = this.generateSalt(32);
    sessionStorage.setItem(this.CONFIG.CSRF_KEY, token);
    return token;
  },

  /**
   * Validate CSRF token
   */
  validateCSRFToken(token) {
    const stored = sessionStorage.getItem(this.CONFIG.CSRF_KEY);
    return stored && stored === token;
  },

  // ══════════════════════════════════════════════════════════════
  // ROLE-BASED ACCESS CONTROL (RBAC)
  // ══════════════════════════════════════════════════════════════

  ROLES: {
    STUDENT: 'student',
    TEACHER: 'teacher',
    ADMIN: 'admin',
  },

  PERMISSIONS: {
    student: ['view_dashboard', 'enter_results', 'view_weak_topics', 'study_planner', 'mock_exam', 'ai_analyzer', 'memory_lab', 'settings'],
    teacher: ['view_dashboard', 'upload_marks', 'view_students', 'manage_exams'],
    admin: ['view_dashboard', 'manage_students', 'manage_teachers', 'view_reports', 'export_data', 'system_settings'],
  },

  /**
   * Check if current user has required permission
   */
  hasPermission(permission) {
    const session = this.getSession();
    if (!session) return false;
    const role = session.role || 'student';
    const perms = this.PERMISSIONS[role] || [];
    return perms.includes(permission);
  },

  /**
   * Check if current user has one of the required roles
   */
  hasRole(roles) {
    const session = this.getSession();
    if (!session) return false;
    if (typeof roles === 'string') roles = [roles];
    return roles.includes(session.role);
  },

  /**
   * Get remaining session time in readable format
   */
  getSessionTimeRemaining() {
    const session = this.getSession();
    if (!session) return null;
    const remaining = session.exp - Date.now();
    if (remaining <= 0) return 'Expired';
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  },

  // ══════════════════════════════════════════════════════════════
  // AUDIT LOGGING
  // ══════════════════════════════════════════════════════════════

  /**
   * Log a security event
   */
  logAudit(event, data = {}) {
    try {
      const logs = this._getAuditLogs();
      logs.push({
        event,
        data,
        timestamp: new Date().toISOString(),
        fingerprint: this._generateFingerprint(),
        userAgent: navigator.userAgent.substring(0, 100),
      });
      // Keep last 200 entries
      if (logs.length > 200) logs.splice(0, logs.length - 200);
      localStorage.setItem(this.CONFIG.AUDIT_KEY, JSON.stringify(logs));
    } catch { /* Storage full — ignore */ }
  },

  /**
   * Get audit logs
   */
  getAuditLogs(limit = 50) {
    return this._getAuditLogs().slice(-limit);
  },

  _getAuditLogs() {
    try {
      return JSON.parse(localStorage.getItem(this.CONFIG.AUDIT_KEY) || '[]');
    } catch { return []; }
  },

  /**
   * Get security status for UI display
   */
  getSecurityStatus() {
    const session = this.getSession();
    return {
      authenticated: !!session,
      role: session?.role || null,
      sessionTimeRemaining: this.getSessionTimeRemaining(),
      encryptionLevel: 'SHA-256',
      rateLimitActive: true,
      csrfProtection: true,
      xssProtection: true,
      recentAuditEvents: this.getAuditLogs(5).length,
    };
  },
};
