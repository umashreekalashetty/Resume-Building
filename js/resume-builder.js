/**
 * AI Resume Builder - Core Application Logic
 * Handles data management, template rendering, ATS scoring, and exports
 */

const ResumeBuilder = {
  STORAGE_KEY: 'resumeBuilderData',
  
  // Default empty state
  defaultData: {
    version: '1.0',
    lastUpdated: new Date().toISOString(),
    template: 'classic',
    colorTheme: 'teal',
    personalInfo: {
      name: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: ''
    },
    summary: '',
    education: [],
    experience: [],
    projects: [],
    skills: {
      technical: [],
      soft: [],
      tools: []
    }
  },

  // Sample data for demo
  sampleData: {
    version: '1.0',
    lastUpdated: new Date().toISOString(),
    template: 'classic',
    colorTheme: 'teal',
    personalInfo: {
      name: 'Alex Johnson',
      email: 'alex.johnson@email.com',
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
      linkedin: 'linkedin.com/in/alexjohnson',
      github: 'github.com/alexjohnson'
    },
    summary: 'Full-stack developer with 5+ years of experience building scalable web applications. Passionate about creating intuitive user experiences and optimizing performance. Led a team of 4 developers to deliver a SaaS platform serving 50k+ users.',
    education: [
      {
        school: 'University of California, Berkeley',
        degree: 'Bachelor of Science',
        field: 'Computer Science',
        startDate: '2015',
        endDate: '2019',
        gpa: '3.8'
      }
    ],
    experience: [
      {
        company: 'TechCorp Inc.',
        title: 'Senior Full-Stack Developer',
        startDate: '2021',
        endDate: 'Present',
        bullets: [
          'Led development of microservices architecture serving 100k+ daily active users',
          'Improved application performance by 40% through code optimization and caching strategies',
          'Mentored 3 junior developers and conducted 20+ code reviews per sprint'
        ]
      },
      {
        company: 'StartupXYZ',
        title: 'Full-Stack Developer',
        startDate: '2019',
        endDate: '2021',
        bullets: [
          'Built responsive web application using React and Node.js from scratch',
          'Implemented CI/CD pipeline reducing deployment time by 60%'
        ]
      }
    ],
    projects: [
      {
        title: 'E-Commerce Platform',
        description: 'Full-stack e-commerce solution with real-time inventory management and payment processing.',
        techStack: ['React', 'Node.js', 'PostgreSQL', 'Stripe'],
        liveUrl: 'https://demo-shop.example.com',
        githubUrl: 'https://github.com/alexjohnson/ecommerce'
      },
      {
        title: 'Task Management App',
        description: 'Collaborative task management tool with real-time updates and team analytics.',
        techStack: ['Vue.js', 'Firebase', 'Tailwind CSS'],
        liveUrl: '',
        githubUrl: 'https://github.com/alexjohnson/taskapp'
      }
    ],
    skills: {
      technical: ['JavaScript', 'TypeScript', 'Python', 'React', 'Node.js', 'PostgreSQL', 'GraphQL'],
      soft: ['Team Leadership', 'Problem Solving', 'Communication', 'Agile Methodologies'],
      tools: ['Git', 'Docker', 'AWS', 'Kubernetes', 'Jenkins']
    }
  },

  // Color themes
  colorThemes: {
    teal: { primary: 'hsl(168, 60%, 40%)', light: 'hsl(168, 60%, 95%)' },
    navy: { primary: 'hsl(220, 60%, 35%)', light: 'hsl(220, 60%, 95%)' },
    burgundy: { primary: 'hsl(345, 60%, 35%)', light: 'hsl(345, 60%, 95%)' },
    forest: { primary: 'hsl(150, 50%, 30%)', light: 'hsl(150, 50%, 95%)' },
    charcoal: { primary: 'hsl(0, 0%, 25%)', light: 'hsl(0, 0%, 95%)' }
  },

  // Action verbs for ATS checking
  actionVerbs: [
    'built', 'developed', 'designed', 'implemented', 'led', 'improved', 'created', 
    'optimized', 'automated', 'managed', 'delivered', 'achieved', 'reduced', 
    'increased', 'launched', 'spearheaded', 'architected', 'engineered'
  ],

  // Initialize
  init() {
    this.loadData();
    this.setupAutoSave();
  },

  // Load data from localStorage
  loadData() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    this.data = saved ? JSON.parse(saved) : { ...this.defaultData };
    return this.data;
  },

  // Save data to localStorage
  saveData() {
    this.data.lastUpdated = new Date().toISOString();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    this.notifyUpdate();
  },

  // Setup auto-save on input changes
  setupAutoSave() {
    document.addEventListener('input', (e) => {
      if (e.target.hasAttribute('data-resume-field')) {
        this.handleFieldChange(e.target);
      }
    });

    // Handle special fields like skills, projects, etc.
    document.addEventListener('resumeDataChanged', () => {
      this.saveData();
    });
  },

  // Handle field changes
  handleFieldChange(input) {
    const field = input.dataset.resumeField;
    const section = input.dataset.resumeSection;
    const index = input.dataset.resumeIndex;

    if (section === 'personalInfo') {
      this.data.personalInfo[field] = input.value;
    } else if (section === 'summary') {
      this.data.summary = input.value;
    } else if (section === 'education' && index !== undefined) {
      if (!this.data.education[index]) this.data.education[index] = {};
      this.data.education[index][field] = input.value;
    } else if (section === 'experience' && index !== undefined) {
      if (!this.data.experience[index]) this.data.experience[index] = { bullets: [] };
      if (field === 'bullet') {
        const bulletIndex = input.dataset.bulletIndex;
        this.data.experience[index].bullets[bulletIndex] = input.value;
      } else {
        this.data.experience[index][field] = input.value;
      }
    } else if (section === 'projects' && index !== undefined) {
      if (!this.data.projects[index]) this.data.projects[index] = { techStack: [] };
      this.data.projects[index][field] = input.value;
    }

    this.saveData();
  },

  // Update specific data section
  updateSection(section, value) {
    this.data[section] = value;
    this.saveData();
  },

  // Update personal info
  updatePersonalInfo(field, value) {
    this.data.personalInfo[field] = value;
    this.saveData();
  },

  // Add education entry
  addEducation(data = {}) {
    this.data.education.push({
      school: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      gpa: '',
      ...data
    });
    this.saveData();
    return this.data.education.length - 1;
  },

  // Remove education entry
  removeEducation(index) {
    this.data.education.splice(index, 1);
    this.saveData();
  },

  // Add experience entry
  addExperience(data = {}) {
    this.data.experience.push({
      company: '',
      title: '',
      startDate: '',
      endDate: '',
      bullets: [''],
      ...data
    });
    this.saveData();
    return this.data.experience.length - 1;
  },

  // Remove experience entry
  removeExperience(index) {
    this.data.experience.splice(index, 1);
    this.saveData();
  },

  // Add bullet to experience
  addBullet(expIndex) {
    if (!this.data.experience[expIndex].bullets) {
      this.data.experience[expIndex].bullets = [];
    }
    this.data.experience[expIndex].bullets.push('');
    this.saveData();
  },

  // Remove bullet from experience
  removeBullet(expIndex, bulletIndex) {
    this.data.experience[expIndex].bullets.splice(bulletIndex, 1);
    this.saveData();
  },

  // Add project entry
  addProject(data = {}) {
    this.data.projects.push({
      title: '',
      description: '',
      techStack: [],
      liveUrl: '',
      githubUrl: '',
      ...data
    });
    this.saveData();
    return this.data.projects.length - 1;
  },

  // Remove project entry
  removeProject(index) {
    this.data.projects.splice(index, 1);
    this.saveData();
  },

  // Add skill
  addSkill(category, skill) {
    if (!this.data.skills[category].includes(skill)) {
      this.data.skills[category].push(skill);
      this.saveData();
    }
  },

  // Remove skill
  removeSkill(category, skill) {
    const idx = this.data.skills[category].indexOf(skill);
    if (idx > -1) {
      this.data.skills[category].splice(idx, 1);
      this.saveData();
    }
  },

  // Set template
  setTemplate(template) {
    this.data.template = template;
    this.saveData();
  },

  // Set color theme
  setColorTheme(theme) {
    this.data.colorTheme = theme;
    this.saveData();
  },

  // Load sample data
  loadSampleData() {
    this.data = JSON.parse(JSON.stringify(this.sampleData));
    this.saveData();
    window.location.reload();
  },

  // Clear all data
  clearData() {
    if (confirm('Clear all resume data? This cannot be undone.')) {
      this.data = { ...this.defaultData };
      this.saveData();
      window.location.reload();
    }
  },

  // Notify components of data update
  notifyUpdate() {
    document.dispatchEvent(new CustomEvent('resumeUpdated', { detail: this.data }));
  },

  // Calculate ATS Score
  calculateATSScore() {
    let score = 0;
    const breakdown = [];

    // Name (+10)
    if (this.data.personalInfo.name?.trim()) {
      score += 10;
      breakdown.push({ item: 'Name provided', points: 10 });
    }

    // Email (+10)
    if (this.data.personalInfo.email?.trim()) {
      score += 10;
      breakdown.push({ item: 'Email provided', points: 10 });
    }

    // Summary > 50 chars (+10)
    if (this.data.summary?.length > 50) {
      score += 10;
      breakdown.push({ item: 'Summary length', points: 10 });
    }

    // Experience with bullets (+15)
    const hasExperience = this.data.experience.some(exp => 
      exp.bullets && exp.bullets.some(b => b.trim().length > 0)
    );
    if (hasExperience) {
      score += 15;
      breakdown.push({ item: 'Experience entries', points: 15 });
    }

    // Education (+10)
    if (this.data.education.length > 0) {
      score += 10;
      breakdown.push({ item: 'Education', points: 10 });
    }

    // Skills >= 5 (+10)
    const totalSkills = Object.values(this.data.skills).flat().length;
    if (totalSkills >= 5) {
      score += 10;
      breakdown.push({ item: 'Skills (5+)', points: 10 });
    }

    // Projects (+10)
    if (this.data.projects.length > 0) {
      score += 10;
      breakdown.push({ item: 'Projects', points: 10 });
    }

    // Phone (+5)
    if (this.data.personalInfo.phone?.trim()) {
      score += 5;
      breakdown.push({ item: 'Phone', points: 5 });
    }

    // LinkedIn (+5)
    if (this.data.personalInfo.linkedin?.trim()) {
      score += 5;
      breakdown.push({ item: 'LinkedIn', points: 5 });
    }

    // GitHub (+5)
    if (this.data.personalInfo.github?.trim()) {
      score += 5;
      breakdown.push({ item: 'GitHub', points: 5 });
    }

    // Action verbs in summary (+10)
    const summaryLower = this.data.summary.toLowerCase();
    const hasActionVerb = this.actionVerbs.some(verb => summaryLower.includes(verb));
    if (hasActionVerb) {
      score += 10;
      breakdown.push({ item: 'Action verbs', points: 10 });
    }

    return {
      total: Math.min(score, 100),
      breakdown,
      maxPossible: 100
    };
  },

  // Get improvement suggestions
  getSuggestions() {
    const suggestions = [];

    if (this.data.projects.length < 2) {
      suggestions.push({
        message: 'Add more projects to showcase your work.',
        priority: 'high'
      });
    }

    const hasNumbers = [...this.data.experience, ...this.data.projects].some(item => {
      const text = JSON.stringify(item).toLowerCase();
      return /\d+%|\d+x|\d+k|\d+\s*(years|months|people|users|percent)/.test(text);
    });
    if (!hasNumbers) {
      suggestions.push({
        message: 'Add measurable impact with numbers (%, X, k).',
        priority: 'high'
      });
    }

    const wordCount = this.data.summary.trim().split(/\s+/).filter(w => w).length;
    if (wordCount < 40) {
      suggestions.push({
        message: 'Expand your summary to 40-120 words.',
        priority: 'medium'
      });
    }

    const totalSkills = Object.values(this.data.skills).flat().length;
    if (totalSkills < 8) {
      suggestions.push({
        message: 'Add more skills (target 8+).',
        priority: 'medium'
      });
    }

    if (this.data.experience.length === 0) {
      suggestions.push({
        message: 'Add internship or project work.',
        priority: 'high'
      });
    }

    return suggestions.slice(0, 3);
  },

  // Check bullet guidance
  checkBullet(text) {
    const lower = text.toLowerCase().trim();
    if (!lower) return { verb: true, numbers: true };

    const hasVerb = this.actionVerbs.some(verb => lower.startsWith(verb));
    const hasNumbers = /\d|%|x|k|million|billion|thousand|hundred/i.test(text);

    return { verb: hasVerb, numbers: hasNumbers };
  },

  // Generate plain text resume
  generateText() {
    const d = this.data;
    let text = '';

    // Header
    if (d.personalInfo.name) text += `${d.personalInfo.name}\n`;
    const contacts = [];
    if (d.personalInfo.email) contacts.push(d.personalInfo.email);
    if (d.personalInfo.phone) contacts.push(d.personalInfo.phone);
    if (d.personalInfo.location) contacts.push(d.personalInfo.location);
    if (contacts.length) text += contacts.join(' | ') + '\n';
    if (d.personalInfo.linkedin) text += `LinkedIn: ${d.personalInfo.linkedin}\n`;
    if (d.personalInfo.github) text += `GitHub: ${d.personalInfo.github}\n`;
    text += '\n';

    // Summary
    if (d.summary) {
      text += 'SUMMARY\n';
      text += d.summary + '\n\n';
    }

    // Experience
    if (d.experience.length) {
      text += 'EXPERIENCE\n';
      d.experience.forEach(exp => {
        text += `${exp.title} | ${exp.company}\n`;
        text += `${exp.startDate} - ${exp.endDate || 'Present'}\n`;
        exp.bullets?.forEach(bullet => {
          if (bullet.trim()) text += `• ${bullet}\n`;
        });
        text += '\n';
      });
    }

    // Education
    if (d.education.length) {
      text += 'EDUCATION\n';
      d.education.forEach(edu => {
        text += `${edu.degree} in ${edu.field}\n`;
        text += `${edu.school}, ${edu.startDate} - ${edu.endDate}\n`;
        if (edu.gpa) text += `GPA: ${edu.gpa}\n`;
        text += '\n';
      });
    }

    // Projects
    if (d.projects.length) {
      text += 'PROJECTS\n';
      d.projects.forEach(proj => {
        text += `${proj.title}\n`;
        if (proj.description) text += `${proj.description}\n`;
        if (proj.techStack?.length) text += `Tech: ${proj.techStack.join(', ')}\n`;
        text += '\n';
      });
    }

    // Skills
    const allSkills = Object.values(d.skills).flat();
    if (allSkills.length) {
      text += 'SKILLS\n';
      text += allSkills.join(', ') + '\n';
    }

    return text.trim();
  },

  // Copy text to clipboard
  async copyToClipboard() {
    const text = this.generateText();
    await navigator.clipboard.writeText(text);
    return text;
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  ResumeBuilder.init();
});
