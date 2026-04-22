/* ══════════════════════════════════════════════════════════════
   Study Routine Generator — AI-powered daily/weekly schedule
   ══════════════════════════════════════════════════════════════ */

const RoutineGenerator = {
  timeSlots: [
    { start: '06:00', end: '07:30', label: 'Early Morning', type: 'study' },
    { start: '07:30', end: '08:00', label: 'Breakfast Break', type: 'break' },
    { start: '08:00', end: '09:30', label: 'Morning Session 1', type: 'study' },
    { start: '09:30', end: '09:45', label: 'Short Break', type: 'break' },
    { start: '09:45', end: '11:15', label: 'Morning Session 2', type: 'study' },
    { start: '11:15', end: '11:30', label: 'Short Break', type: 'break' },
    { start: '11:30', end: '13:00', label: 'Late Morning', type: 'study' },
    { start: '13:00', end: '14:00', label: 'Lunch & Rest', type: 'break' },
    { start: '14:00', end: '15:30', label: 'Afternoon Session 1', type: 'study' },
    { start: '15:30', end: '15:45', label: 'Short Break', type: 'break' },
    { start: '15:45', end: '17:15', label: 'Afternoon Session 2', type: 'study' },
    { start: '17:15', end: '18:00', label: 'Evening Break / Prayer', type: 'break' },
    { start: '18:00', end: '19:30', label: 'Evening Session', type: 'study' },
    { start: '19:30', end: '20:15', label: 'Dinner Break', type: 'break' },
    { start: '20:15', end: '21:45', label: 'Night Session 1', type: 'study' },
    { start: '21:45', end: '22:00', label: 'Short Break', type: 'break' },
    { start: '22:00', end: '23:00', label: 'Night Revision', type: 'study' },
  ],

  dayNames: ['শনিবার (Saturday)', 'রবিবার (Sunday)', 'সোমবার (Monday)', 
             'মঙ্গলবার (Tuesday)', 'বুধবার (Wednesday)', 'বৃহস্পতিবার (Thursday)', 
             'শুক্রবার (Friday)'],

  slotColors: {
    bangla: '#667eea',
    english: '#00d4aa',
    math: '#f7b731',
    physics: '#ff6b6b',
    chemistry: '#764ba2',
    biology: '#00b48c',
    ict: '#3498db',
    accounting: '#e67e22',
    business: '#1abc9c',
    finance: '#e74c3c',
    economics: '#9b59b6',
    history: '#f39c12',
    islamic_studies: '#2ecc71',
    civics: '#e91e63',
    sociology: '#00bcd4',
  },

  generate() {
    const user = DataStore.getCurrentUser();
    if (!user) return;

    const results = DataStore.getStudentResults(user.id);
    const exams = DataStore.getStudentExams(user.id);
    const group = user.group || 'science';
    const subjects = DataStore.HSC_SUBJECTS[group] || DataStore.HSC_SUBJECTS.science;

    // Calculate priority weights based on weakness + exam proximity
    const weights = this.calculateWeights(subjects, results, exams);

    // Generate 7-day routine
    const routine = this.buildWeeklyRoutine(subjects, weights);

    // Save and render
    DataStore.saveStudyPlan(user.id, routine);
    this.render(routine);
    return routine;
  },

  calculateWeights(subjects, results, exams) {
    const weights = {};
    const now = new Date();

    subjects.forEach(sub => {
      let weight = 1;

      // Weakness factor (lower marks = higher weight)
      if (results.length > 0) {
        const latest = results[results.length - 1];
        const mark = latest.marks[sub.key];
        if (mark !== undefined) {
          if (mark < 33) weight += 4;
          else if (mark < 50) weight += 3;
          else if (mark < 60) weight += 2;
          else if (mark < 70) weight += 1;
        } else {
          weight += 2; // Unknown = treat as moderate priority
        }
      }

      // Exam proximity factor
      const subExams = exams.filter(e => 
        e.subject.toLowerCase() === sub.key.toLowerCase() ||
        e.subject.toLowerCase().includes(sub.key.toLowerCase())
      );
      if (subExams.length > 0) {
        const closest = subExams.reduce((min, e) => {
          const days = Math.ceil((new Date(e.date) - now) / (1000 * 60 * 60 * 24));
          return days < min ? days : min;
        }, Infinity);
        if (closest <= 3) weight += 5;
        else if (closest <= 7) weight += 3;
        else if (closest <= 14) weight += 2;
        else if (closest <= 30) weight += 1;
      }

      weights[sub.key] = weight;
    });

    return weights;
  },

  buildWeeklyRoutine(subjects, weights) {
    const total = Object.values(weights).reduce((s, w) => s + w, 0);
    const studySlots = this.timeSlots.filter(s => s.type === 'study');
    const routine = [];

    for (let day = 0; day < 7; day++) {
      const daySlots = [];

      // Friday = light day
      const isFriday = day === 6;
      const dayTimeSlots = isFriday ? this.timeSlots.slice(0, 10) : this.timeSlots;

      dayTimeSlots.forEach(slot => {
        if (slot.type === 'break') {
          daySlots.push({
            ...slot,
            subject: null,
            topic: slot.label,
            isBreak: true,
          });
        } else {
          // Weighted random selection
          const subject = this.weightedSelect(subjects, weights, day, daySlots);
          const topicSuggestion = this.getTopicSuggestion(subject.key, weights[subject.key]);

          daySlots.push({
            ...slot,
            subject: subject.name,
            subjectKey: subject.key,
            topic: topicSuggestion,
            isBreak: false,
            color: this.slotColors[subject.key] || '#667eea',
          });
        }
      });

      routine.push({
        day: this.dayNames[day],
        dayIndex: day,
        slots: daySlots,
      });
    }

    return routine;
  },

  weightedSelect(subjects, weights, dayIdx, existingSlots) {
    // Avoid repeating the same subject consecutively
    const lastStudySlot = [...existingSlots].reverse().find(s => !s.isBreak);
    const lastKey = lastStudySlot ? lastStudySlot.subjectKey : null;

    const available = subjects.filter(s => s.key !== lastKey);
    const pool = available.length > 0 ? available : subjects;

    const totalWeight = pool.reduce((sum, s) => sum + (weights[s.key] || 1), 0);
    let rand = Math.random() * totalWeight;

    for (const sub of pool) {
      rand -= (weights[sub.key] || 1);
      if (rand <= 0) return sub;
    }
    return pool[pool.length - 1];
  },

  getTopicSuggestion(subjectKey, weight) {
    const topics = {
      bangla: ['কবিতা পাঠ ও বিশ্লেষণ', 'গল্প রিভিশন', 'ব্যাকরণ অনুশীলন', 'রচনা লেখা', 'সৃজনশীল প্রশ্ন অনুশীলন'],
      english: ['Reading Comprehension', 'Grammar Practice', 'Essay Writing', 'Vocabulary Building', 'Past Paper Practice'],
      math: ['সূত্র মুখস্থ ও অনুশীলন', 'Problem Solving', 'Previous Year Questions', 'Concept Revision', 'Mock Test'],
      physics: ['সূত্র ও ব্যাখ্যা', 'Numerical Problems', 'Lab Work Revision', 'Theory Concepts', 'CQ Practice'],
      chemistry: ['Organic Chemistry', 'Inorganic Reactions', 'Math Problems', 'Lab Manual', 'Chapter Revision'],
      biology: ['Cell Biology', 'Botany Diagrams', 'Zoology Revision', 'Genetics', 'Ecology'],
      ict: ['Programming Concepts', 'Database', 'Networking', 'Web Technology', 'Number Systems'],
      accounting: ['Journal Entry Practice', 'Ledger & Trial Balance', 'Final Accounts', 'Cost Accounting', 'Ratio Analysis'],
      business: ['Business Environment', 'Management Theory', 'Marketing', 'Case Study Practice', 'Revision'],
      finance: ['Banking Operations', 'Investment Analysis', 'Financial Markets', 'Insurance', 'Risk Management'],
      economics: ['Micro Economics', 'Macro Economics', 'Bangladesh Economy', 'International Trade', 'Development'],
      history: ['Timeline Revision', 'Key Events Summary', 'Map Work', 'Essay Practice', 'CQ Practice'],
      islamic_studies: ['কুরআন তিলাওয়াত', 'হাদীস পাঠ', 'ফিকাহ', 'ইতিহাস', 'নৈতিক শিক্ষা'],
      civics: ['সংবিধান', 'নাগরিকতা', 'সরকার ব্যবস্থা', 'আন্তর্জাতিক সম্পর্ক', 'মানবাধিকার'],
      sociology: ['সমাজ কাঠামো', 'পরিবার ও বিবাহ', 'সামাজিক সমস্যা', 'গবেষণা পদ্ধতি', 'তত্ত্ব পর্যালোচনা'],
    };

    const subTopics = topics[subjectKey] || ['Revision', 'Practice', 'Concept Review'];
    return weight > 3 ? subTopics[0] + ' (Focus Area ⚡)' : subTopics[Math.floor(Math.random() * subTopics.length)];
  },

  render(routine) {
    const container = document.getElementById('routineContent');
    if (!container) return;

    if (!routine || routine.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📅</div>
          <h3>No Study Plan Yet</h3>
          <p>Click "Generate Smart Routine" to create your personalized study schedule.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = routine.map(day => `
      <div class="schedule-day">
        <div class="day-header">
          <span>📅</span>
          <span>${day.day}</span>
          <span class="day-date">${day.dayIndex === 6 ? '(Light Day)' : ''}</span>
        </div>
        <div class="schedule-slots">
          ${day.slots.map(slot => `
            <div class="schedule-slot ${slot.isBreak ? 'slot-break' : ''}">
              <span class="slot-time">${slot.start}</span>
              ${slot.isBreak 
                ? '' 
                : `<div class="slot-color" style="background: ${slot.color}"></div>`
              }
              <div class="slot-info">
                <div class="slot-subject">${slot.isBreak ? '☕ ' + slot.topic : slot.subject}</div>
                ${slot.isBreak ? '' : `<div class="slot-topic">${slot.topic}</div>`}
              </div>
              <span class="slot-duration">${slot.start} - ${slot.end}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  },

  renderSaved() {
    const user = DataStore.getCurrentUser();
    if (!user) return;
    const saved = DataStore.getStudentPlan(user.id);
    if (saved) {
      this.render(saved.plan);
    } else {
      this.render(null);
    }
  },
};
