/* ══════════════════════════════════════════════════════════════
   AI Service — Google Gemini API Integration
   Handles material analysis & question generation
   ══════════════════════════════════════════════════════════════ */

const AIService = {
  API_BASE: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',

  getAPIKey() {
    return localStorage.getItem('sea_gemini_api_key') || '';
  },

  setAPIKey(key) {
    localStorage.setItem('sea_gemini_api_key', key.trim());
  },

  hasAPIKey() {
    return this.getAPIKey().length > 0;
  },

  // ── Core API Call ─────────────────────────────────────────
  async callGemini(prompt, systemInstruction = '') {
    const key = this.getAPIKey();
    if (!key) throw new Error('API key not configured. Go to Settings to add your Gemini API key.');

    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 4096,
      }
    };

    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    const response = await fetch(`${this.API_BASE}?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      if (response.status === 400 || response.status === 403) {
        throw new Error('Invalid API key. Please check your Gemini API key in Settings.');
      }
      throw new Error(err.error?.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return text;
  },

  // ── Multimodal API Call (text + file) ─────────────────────
  async callGeminiWithFile(prompt, fileBase64, mimeType, systemInstruction = '') {
    const key = this.getAPIKey();
    if (!key) throw new Error('API key not configured. Go to Settings to add your Gemini API key.');

    const parts = [
      { text: prompt },
      { inlineData: { mimeType, data: fileBase64 } }
    ];

    const body = {
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 4096,
      }
    };

    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    const response = await fetch(`${this.API_BASE}?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      if (response.status === 400 || response.status === 403) {
        throw new Error('Invalid API key. Please check your Gemini API key in Settings.');
      }
      throw new Error(err.error?.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return text;
  },

  // ── Parse JSON from Gemini response ───────────────────────
  parseJSON(text) {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    const raw = jsonMatch ? jsonMatch[1].trim() : text.trim();
    try {
      return JSON.parse(raw);
    } catch (e) {
      // Try to find JSON array or object
      const objMatch = raw.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
      if (objMatch) {
        return JSON.parse(objMatch[1]);
      }
      throw new Error('Could not parse AI response. Please try again.');
    }
  },

  // ══════════════════════════════════════════════════════════
  // MATERIAL ANALYZER
  // ══════════════════════════════════════════════════════════
  async analyzeMaterial(text, subject = 'General') {
    const sysPrompt = `You are an expert academic tutor for Bangladesh HSC and University students. Analyze study materials and extract structured learning insights. Always respond with valid JSON only, no extra text.`;

    const prompt = `Analyze the following study material for the subject "${subject}".

Extract and return a JSON object with this exact structure:
{
  "subject": "${subject}",
  "summary": "Brief 2-3 line summary of the material",
  "topics": [
    {
      "name": "Topic Name",
      "importance": "high" | "medium" | "low",
      "difficulty": "hard" | "medium" | "easy",
      "keyPoints": ["point 1", "point 2", "point 3"],
      "estimatedStudyHours": 2,
      "relatedTopics": ["topic A", "topic B"]
    }
  ],
  "studyTips": ["tip 1", "tip 2", "tip 3"],
  "conceptMap": [
    { "from": "Topic A", "to": "Topic B", "relation": "builds upon" }
  ]
}

Study Material:
"""
${text.substring(0, 6000)}
"""`;

    const response = await this.callGemini(prompt, sysPrompt);
    return this.parseJSON(response);
  },

  // ══════════════════════════════════════════════════════════
  // MOCK EXAM GENERATOR
  // ══════════════════════════════════════════════════════════
  async generateQuestions(subject, difficulty = 'mixed', questionCount = 10) {
    const user = DataStore.getCurrentUser();
    const results = DataStore.getResults(user?.email);
    const latestResult = results?.[results.length - 1];
    
    // Get weakness info
    let weaknessContext = '';
    if (latestResult?.subjects) {
      const subjectData = latestResult.subjects.find(s => 
        s.name.toLowerCase() === subject.toLowerCase()
      );
      if (subjectData) {
        weaknessContext = `The student scored ${subjectData.marks}/100 in this subject. Focus more questions on areas they might be weak in.`;
      }
    }

    const sysPrompt = `You are an expert exam question creator for Bangladesh HSC and University exams. Create realistic exam questions that match the Bangladesh education system format. Always respond with valid JSON only, no extra text.`;

    const prompt = `Generate ${questionCount} exam questions for the subject "${subject}" for a Bangladesh HSC student.
${weaknessContext}
Difficulty level: ${difficulty}

Return a JSON array with this exact structure:
[
  {
    "id": 1,
    "type": "mcq",
    "question": "The question text",
    "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
    "correctAnswer": "A",
    "explanation": "Why this is correct",
    "difficulty": "easy" | "medium" | "hard",
    "topic": "Specific topic within ${subject}"
  },
  {
    "id": 2,
    "type": "short",
    "question": "Short answer question text",
    "correctAnswer": "The expected answer",
    "explanation": "Detailed explanation",
    "difficulty": "medium",
    "topic": "Topic name"
  },
  {
    "id": 3,
    "type": "creative",
    "question": "Creative/analytical question (CQ format)",
    "correctAnswer": "Model answer outline with key points",
    "explanation": "What the examiner looks for",
    "difficulty": "hard",
    "topic": "Topic name"
  }
]

Mix the question types: approximately 60% MCQ, 25% Short Answer, 15% Creative Questions (CQ - Bangladesh format).
Make questions progressively harder. Include questions from different chapters/topics within ${subject}.`;

    const response = await this.callGemini(prompt, sysPrompt);
    return this.parseJSON(response);
  },
};

// ══════════════════════════════════════════════════════════════
// AI MATERIAL ANALYZER — UI Controller
// ══════════════════════════════════════════════════════════════
const MaterialAnalyzer = {
  analysisResults: null,
  uploadedFile: null,  // { name, type, base64, textContent }

  init() {
    const saved = localStorage.getItem('sea_material_analyses');
    if (saved) {
      try { this.analysisResults = JSON.parse(saved); } catch(e) {}
    }
    this.renderSaved();
  },

  // ── File Upload Handlers ───────────────────────────────────
  handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('fileUploadZone')?.classList.add('drag-over');
  },

  handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('fileUploadZone')?.classList.remove('drag-over');
  },

  handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('fileUploadZone')?.classList.remove('drag-over');
    const file = e.dataTransfer?.files?.[0];
    if (file) this.processFile(file);
  },

  handleFileSelect(e) {
    const file = e.target?.files?.[0];
    if (file) this.processFile(file);
  },

  async processFile(file) {
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      App.showToast('File too large. Maximum size is 10MB.', 'warning');
      return;
    }

    const ext = file.name.split('.').pop().toLowerCase();
    const textExts = ['txt', 'md'];
    const imageExts = ['png', 'jpg', 'jpeg', 'webp'];
    const binaryExts = ['pdf', 'doc', 'docx'];
    
    if (![...textExts, ...imageExts, ...binaryExts].includes(ext)) {
      App.showToast('Unsupported file type. Use TXT, MD, PDF, DOC, DOCX, or image files.', 'warning');
      return;
    }

    try {
      if (textExts.includes(ext)) {
        // Text files — read as text
        const text = await this.readFileAsText(file);
        this.uploadedFile = { name: file.name, type: 'text', textContent: text, mimeType: 'text/plain' };
      } else {
        // Binary/image files — read as base64 for Gemini vision
        const base64 = await this.readFileAsBase64(file);
        const mimeType = file.type || (ext === 'pdf' ? 'application/pdf' : `image/${ext}`);
        this.uploadedFile = { name: file.name, type: 'binary', base64, mimeType };
      }
      this.showFilePreview();
      App.showToast(`File "${file.name}" loaded successfully!`, 'success');
    } catch (err) {
      App.showToast('Failed to read file: ' + err.message, 'error');
    }
  },

  readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  },

  readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  },

  showFilePreview() {
    const preview = document.getElementById('filePreview');
    if (!preview || !this.uploadedFile) return;

    const f = this.uploadedFile;
    const icon = f.type === 'text' ? '📄' : f.mimeType?.startsWith('image') ? '🖼️' : '📑';
    const size = f.textContent 
      ? `${(f.textContent.length / 1024).toFixed(1)} KB text`
      : f.base64 
        ? `${(f.base64.length * 0.75 / 1024).toFixed(1)} KB`
        : '';

    preview.style.display = 'block';
    preview.innerHTML = `
      <div class="file-preview-card">
        <span class="file-preview-icon">${icon}</span>
        <div class="file-preview-info">
          <div class="file-preview-name">${f.name}</div>
          <div class="file-preview-size">${size}</div>
        </div>
        <button class="btn-icon" onclick="MaterialAnalyzer.removeFile()" title="Remove file">
          ✕
        </button>
      </div>`;
  },

  removeFile() {
    this.uploadedFile = null;
    const preview = document.getElementById('filePreview');
    if (preview) { preview.style.display = 'none'; preview.innerHTML = ''; }
    const fileInput = document.getElementById('materialFile');
    if (fileInput) fileInput.value = '';
    App.showToast('File removed.', 'info');
  },

  renderSaved() {
    const container = document.getElementById('analysisResults');
    if (!container) return;
    if (!this.analysisResults) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🤖</div>
          <h3>No Analysis Yet</h3>
          <p>Upload a file or paste your study notes above and click "Analyze with AI" to extract key topics and insights.</p>
        </div>`;
      return;
    }
    this.renderAnalysis(this.analysisResults);
  },

  async analyze() {
    if (!AIService.hasAPIKey()) {
      App.showToast('Please add your Gemini API key in Settings first!', 'warning');
      App.navigate('settings');
      return;
    }

    const textArea = document.getElementById('materialText');
    const subjectInput = document.getElementById('materialSubject');
    const pastedText = textArea?.value?.trim();
    const subject = subjectInput?.value?.trim() || 'General';
    const file = this.uploadedFile;

    // Need either file or pasted text
    if (!file && (!pastedText || pastedText.length < 50)) {
      App.showToast('Please upload a file or enter at least 50 characters of study material.', 'warning');
      return;
    }

    const btn = document.getElementById('analyzeBtn');
    const container = document.getElementById('analysisResults');
    
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px;display:inline-block;vertical-align:middle;"></span> Analyzing...';
    container.innerHTML = `
      <div style="text-align:center;padding:40px;">
        <div class="spinner" style="margin:0 auto 16px;"></div>
        <p style="color:var(--text-secondary);">AI is analyzing your material...</p>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">This may take 10-30 seconds</p>
      </div>`;

    try {
      let result;
      const sysPrompt = `You are an expert academic tutor for Bangladesh HSC and University students. Analyze study materials and extract structured learning insights. Always respond with valid JSON only, no extra text.`;

      const jsonPrompt = `Analyze the following study material for the subject "${subject}".

Extract and return a JSON object with this exact structure:
{
  "subject": "${subject}",
  "summary": "Brief 2-3 line summary of the material",
  "topics": [
    {
      "name": "Topic Name",
      "importance": "high" | "medium" | "low",
      "difficulty": "hard" | "medium" | "easy",
      "keyPoints": ["point 1", "point 2", "point 3"],
      "estimatedStudyHours": 2,
      "relatedTopics": ["topic A", "topic B"]
    }
  ],
  "studyTips": ["tip 1", "tip 2", "tip 3"],
  "conceptMap": [
    { "from": "Topic A", "to": "Topic B", "relation": "builds upon" }
  ]
}`;

      if (file && file.type === 'binary') {
        // Send file via Gemini multimodal API (images, PDFs)
        const fullPrompt = jsonPrompt + '\n\nAnalyze the attached study material file.';
        if (pastedText) {
          // Also include pasted text as context
          const withContext = fullPrompt + `\n\nAdditional context from student:\n"""\n${pastedText.substring(0, 3000)}\n"""`;
          const response = await AIService.callGeminiWithFile(withContext, file.base64, file.mimeType, sysPrompt);
          result = AIService.parseJSON(response);
        } else {
          const response = await AIService.callGeminiWithFile(fullPrompt, file.base64, file.mimeType, sysPrompt);
          result = AIService.parseJSON(response);
        }
      } else {
        // Text-only: combine file text content + pasted text
        let combinedText = '';
        if (file && file.textContent) combinedText += file.textContent;
        if (pastedText) combinedText += (combinedText ? '\n\n' : '') + pastedText;

        const fullPrompt = jsonPrompt + `\n\nStudy Material:\n"""\n${combinedText.substring(0, 6000)}\n"""`;
        const response = await AIService.callGemini(fullPrompt, sysPrompt);
        result = AIService.parseJSON(response);
      }

      this.analysisResults = result;
      localStorage.setItem('sea_material_analyses', JSON.stringify(result));
      this.renderAnalysis(result);
      App.showToast('Material analyzed successfully! 🎉', 'success');
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">⚠️</div>
          <h3>Analysis Failed</h3>
          <p>${err.message}</p>
        </div>`;
      App.showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '🤖 Analyze with AI';
    }
  },

  renderAnalysis(data) {
    const container = document.getElementById('analysisResults');
    if (!container || !data) return;

    const topicCards = (data.topics || []).map((t, i) => {
      const importColor = { high: 'coral', medium: 'gold', low: 'emerald' }[t.importance] || 'sapphire';
      const diffColor = { hard: 'coral', medium: 'gold', easy: 'emerald' }[t.difficulty] || 'sapphire';
      const keyPts = (t.keyPoints || []).map(p => `<li>${p}</li>`).join('');
      const related = (t.relatedTopics || []).map(r => `<span class="technique-tag">${r}</span>`).join('');
      
      return `
        <div class="topic-analysis-card" style="animation-delay: ${i * 0.08}s">
          <div class="flex-between" style="margin-bottom:10px;">
            <div class="technique-name">${t.name}</div>
            <div style="display:flex;gap:6px;">
              <span class="grade-badge ${importColor === 'coral' ? 'f' : importColor === 'gold' ? 'c' : 'a-plus'}">${t.importance}</span>
              <span class="grade-badge ${diffColor === 'coral' ? 'f' : diffColor === 'gold' ? 'c' : 'a-plus'}">${t.difficulty}</span>
            </div>
          </div>
          <ul style="font-size:0.8rem;color:var(--text-secondary);margin:8px 0;padding-left:18px;line-height:1.8;">
            ${keyPts}
          </ul>
          <div style="display:flex;align-items:center;gap:10px;margin-top:10px;">
            <span style="font-size:0.7rem;color:var(--text-muted);">⏱ ~${t.estimatedStudyHours || 1}h study</span>
            ${related ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-left:auto;">${related}</div>` : ''}
          </div>
        </div>`;
    }).join('');

    const tips = (data.studyTips || []).map(t => `
      <div style="display:flex;gap:8px;align-items:start;padding:8px 0;">
        <span>💡</span>
        <span style="font-size:0.8rem;color:var(--text-secondary);">${t}</span>
      </div>`).join('');

    const conceptLinks = (data.conceptMap || []).map(c => `
      <div style="display:flex;gap:8px;align-items:center;padding:6px 0;font-size:0.8rem;">
        <span class="technique-tag">${c.from}</span>
        <span style="color:var(--text-muted);">→ ${c.relation} →</span>
        <span class="technique-tag">${c.to}</span>
      </div>`).join('');

    container.innerHTML = `
      <div class="glass-card" style="margin-bottom:16px;">
        <div class="card-title">📋 Summary</div>
        <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.7;margin-top:8px;">${data.summary || 'No summary generated.'}</p>
      </div>

      <div class="card-title" style="margin-bottom:12px;">📚 Extracted Topics (${(data.topics || []).length})</div>
      <div class="topic-analysis-grid">
        ${topicCards || '<p style="color:var(--text-muted);">No topics extracted.</p>'}
      </div>

      ${tips ? `
      <div class="glass-card" style="margin-top:16px;">
        <div class="card-title">💡 Study Tips</div>
        ${tips}
      </div>` : ''}

      ${conceptLinks ? `
      <div class="glass-card" style="margin-top:16px;">
        <div class="card-title">🔗 Concept Map</div>
        ${conceptLinks}
      </div>` : ''}
    `;
  },
};
