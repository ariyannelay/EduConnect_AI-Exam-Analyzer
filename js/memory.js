/* ══════════════════════════════════════════════════════════════
   Memory Technique Recommender — Subject-specific strategies
   ══════════════════════════════════════════════════════════════ */

const MemoryLab = {
  techniques: [
    {
      id: 'feynman',
      name: 'Feynman Technique',
      icon: '🧠',
      iconBg: 'var(--emerald-glow)',
      description: 'Explain complex concepts in simple language as if teaching a child. If you get stuck, go back and study. Great for deep understanding.',
      steps: [
        'Choose a concept you want to learn',
        'Explain it in your own words (simple Bangla/English)',
        'Identify gaps where your explanation breaks down',
        'Go back to the source material and fill gaps',
        'Simplify and use analogies'
      ],
      bestFor: ['physics', 'chemistry', 'biology', 'math'],
      subjects: ['Physics', 'Chemistry', 'Biology', 'Math'],
      difficulty: 'Medium',
      effectiveness: 95,
    },
    {
      id: 'spaced_repetition',
      name: 'Spaced Repetition (SRS)',
      icon: '🔄',
      iconBg: 'var(--sapphire-glow)',
      description: 'Review material at increasing intervals: Day 1 → Day 3 → Day 7 → Day 14 → Day 30. Perfect for memorizing formulas, definitions, and vocabulary.',
      steps: [
        'Study the material for the first time',
        'Review after 1 day',
        'Review again after 3 days',
        'Review after 1 week',
        'Review after 2 weeks, then monthly'
      ],
      bestFor: ['english', 'bangla', 'ict', 'islamic_studies'],
      subjects: ['English', 'Bangla', 'ICT', 'Islamic Studies'],
      difficulty: 'Easy',
      effectiveness: 90,
      schedule: [1, 3, 7, 14, 30, 60],
    },
    {
      id: 'mind_mapping',
      name: 'Mind Mapping',
      icon: '🗺️',
      iconBg: 'var(--gold-glow)',
      description: 'Create visual diagrams connecting key concepts. Start with a central idea and branch out. Bangladesh education boards love diagram answers!',
      steps: [
        'Write the main topic in the center',
        'Add main branches for sub-topics',
        'Add details as smaller branches',
        'Use colors and symbols for each branch',
        'Review by recreating from memory'
      ],
      bestFor: ['biology', 'history', 'civics', 'sociology'],
      subjects: ['Biology', 'History', 'Civics', 'Sociology'],
      difficulty: 'Easy',
      effectiveness: 85,
    },
    {
      id: 'pomodoro',
      name: 'Pomodoro Technique',
      icon: '🍅',
      iconBg: 'var(--coral-glow)',
      description: '25 minutes focused study + 5 minute break. After 4 rounds, take a 20-minute break. Keeps your brain fresh during long study sessions.',
      steps: [
        'Set a timer for 25 minutes',
        'Focus ONLY on one subject/topic',
        'When timer rings, take a 5-min break',
        'Repeat 4 times',
        'Take a longer 20-30 min break'
      ],
      bestFor: ['math', 'physics', 'chemistry', 'accounting'],
      subjects: ['Math', 'Physics', 'Chemistry', 'Accounting'],
      difficulty: 'Easy',
      effectiveness: 80,
    },
    {
      id: 'mnemonics',
      name: 'Mnemonics & Acronyms',
      icon: '✨',
      iconBg: 'var(--emerald-glow)',
      description: 'Create memorable phrases or acronyms to remember lists, sequences, or formulas. Example: "My Very Educated Mother Just Served Us Nachos" for planets.',
      steps: [
        'Identify the list or sequence to remember',
        'Create a phrase using first letters',
        'Make it funny or relatable in Bengali context',
        'Practice recalling the mnemonic',
        'Use it during exams!'
      ],
      bestFor: ['chemistry', 'biology', 'bangla', 'history'],
      subjects: ['Chemistry', 'Biology', 'Bangla', 'History'],
      difficulty: 'Easy',
      effectiveness: 88,
    },
    {
      id: 'active_recall',
      name: 'Active Recall',
      icon: '💡',
      iconBg: 'var(--sapphire-glow)',
      description: 'Close your book and try to recall everything. Test yourself before re-reading. This is 3x more effective than passive re-reading!',
      steps: [
        'Read a chapter or topic',
        'Close the book completely',
        'Write down everything you remember',
        'Check what you missed',
        'Focus on the gaps in your next session'
      ],
      bestFor: ['english', 'bangla', 'civics', 'economics'],
      subjects: ['English', 'Bangla', 'Civics', 'Economics'],
      difficulty: 'Medium',
      effectiveness: 92,
    },
    {
      id: 'practice_problems',
      name: 'Practice Problem Method',
      icon: '📝',
      iconBg: 'var(--gold-glow)',
      description: 'Solve as many problems as possible. For Math, Physics, and Accounting, practice is the ultimate technique. Use previous board exam questions.',
      steps: [
        'Gather past HSC/admission test papers',
        'Start with easier problems',
        'Time yourself (exam conditions)',
        'Check answers and understand mistakes',
        'Repeat weak problem types'
      ],
      bestFor: ['math', 'physics', 'accounting', 'finance'],
      subjects: ['Math', 'Physics', 'Accounting', 'Finance'],
      difficulty: 'Hard',
      effectiveness: 95,
    },
    {
      id: 'storytelling',
      name: 'Story-Based Learning',
      icon: '📖',
      iconBg: 'var(--coral-glow)',
      description: 'Convert facts and concepts into stories. Our brain remembers stories 22x better than raw facts. Great for History and Social Science.',
      steps: [
        'Pick a topic with many facts',
        'Create a narrative connecting the facts',
        'Add characters and settings (local context)',
        'Tell the story aloud',
        'Recall by re-telling the story'
      ],
      bestFor: ['history', 'islamic_studies', 'sociology', 'civics'],
      subjects: ['History', 'Islamic Studies', 'Sociology', 'Civics'],
      difficulty: 'Medium',
      effectiveness: 82,
    },
  ],

  init() {
    this.render();
    this.renderSRSSchedule();
  },

  getRecommendations() {
    const user = DataStore.getCurrentUser();
    if (!user) return this.techniques;

    const results = DataStore.getStudentResults(user.id);
    if (results.length === 0) return this.techniques;

    const latest = results[results.length - 1];
    const weakSubjects = Object.entries(latest.marks)
      .filter(([_, marks]) => marks < 70)
      .map(([key]) => key);

    // Sort techniques by relevance to weak subjects
    const scored = this.techniques.map(tech => {
      const relevance = tech.bestFor.filter(s => weakSubjects.includes(s)).length;
      return { ...tech, relevanceScore: relevance };
    }).sort((a, b) => b.relevanceScore - a.relevanceScore);

    return scored;
  },

  render() {
    const container = document.getElementById('memoryTechniques');
    if (!container) return;

    const techniques = this.getRecommendations();

    container.innerHTML = `
      <div class="memory-techniques-grid">
        ${techniques.map(tech => `
          <div class="technique-card" data-technique="${tech.id}">
            <div class="technique-icon" style="background: ${tech.iconBg}">
              ${tech.icon}
            </div>
            <div class="technique-name">${tech.name}</div>
            <div class="technique-desc">${tech.description}</div>
            
            <div class="flex-between mb-2" style="margin-bottom: 8px;">
              <span class="text-muted" style="font-size: 0.7rem;">Effectiveness</span>
              <span style="font-size: 0.8rem; font-weight: 700; color: var(--emerald);">${tech.effectiveness}%</span>
            </div>
            <div class="bar-track" style="height: 6px; margin-bottom: 14px;">
              <div class="bar-fill excellent" style="width: ${tech.effectiveness}%; height: 100%;"></div>
            </div>

            <div class="technique-subjects">
              ${tech.subjects.map(s => `<span class="technique-tag">${s}</span>`).join('')}
            </div>

            ${tech.relevanceScore > 0 ? `
              <div style="margin-top: 10px; padding: 6px 10px; background: var(--emerald-glow); border-radius: 8px; font-size: 0.7rem; color: var(--emerald); font-weight: 600;">
                ⚡ Recommended for your weak subjects
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
  },

  renderSRSSchedule() {
    const container = document.getElementById('srsSchedule');
    if (!container) return;

    const schedule = [
      { day: 'Day 1', label: 'Learn', desc: 'First study' },
      { day: 'Day 2', label: 'Review 1', desc: '24hrs later' },
      { day: 'Day 4', label: 'Review 2', desc: '3 days gap' },
      { day: 'Day 8', label: 'Review 3', desc: '1 week gap' },
      { day: 'Day 22', label: 'Review 4', desc: '2 weeks gap' },
      { day: 'Day 52', label: 'Mastered', desc: '1 month gap' },
    ];

    container.innerHTML = `
      <div class="glass-card">
        <div class="card-title">🔄 Spaced Repetition Schedule</div>
        <div class="card-subtitle">Follow this schedule for maximum retention of any topic</div>
        <div class="srs-timeline">
          ${schedule.map((item, idx) => `
            ${idx > 0 ? '<div class="srs-line"></div>' : ''}
            <div class="srs-point">
              <div class="srs-day">${item.day}</div>
              <div class="srs-dot"></div>
              <div class="srs-label">${item.label}<br><span class="text-muted">${item.desc}</span></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },
};
