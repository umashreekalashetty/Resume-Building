/**
 * KodNest Build System Core
 * Handles step progression, artifact management, and UI state
 */

const BuildSystem = {
  // Configuration
  PROJECT_KEY: 'kodnest_rb_progress',
  TOTAL_STEPS: 8,
  STEP_NAMES: [
    'Problem',
    'Market',
    'Architecture',
    'HLD',
    'LLD',
    'Build',
    'Test',
    'Ship'
  ],

  // Initialize build system
  init() {
    this.loadProgress();
    this.renderTopBar();
    this.renderContextHeader();
    this.renderBuildPanel();
    this.renderProofFooter();
    this.bindEvents();
  },

  // Load or initialize progress from localStorage
  loadProgress() {
    const saved = localStorage.getItem(this.PROJECT_KEY);
    if (saved) {
      this.progress = JSON.parse(saved);
    } else {
      this.progress = {
        currentStep: 1,
        completedSteps: [],
        artifacts: {}
      };
      this.saveProgress();
    }
  },

  // Save progress to localStorage
  saveProgress() {
    localStorage.setItem(this.PROJECT_KEY, JSON.stringify(this.progress));
  },

  // Get current step number from URL
  getCurrentStepFromURL() {
    const path = window.location.pathname;
    const match = path.match(/(\d+)-/);
    return match ? parseInt(match[1]) : 0;
  },

  // Check if step is accessible
  canAccessStep(stepNum) {
    if (stepNum === 1) return true;
    return this.progress.completedSteps.includes(stepNum - 1);
  },

  // Check if step is completed
  isStepCompleted(stepNum) {
    return this.progress.completedSteps.includes(stepNum);
  },

  // Mark step as completed
  completeStep(stepNum, artifactUrl = null) {
    if (!this.progress.completedSteps.includes(stepNum)) {
      this.progress.completedSteps.push(stepNum);
    }
    if (artifactUrl) {
      this.progress.artifacts[stepNum] = artifactUrl;
    }
    this.saveProgress();
    this.renderProofFooter();
  },

  // Save artifact for a step
  saveArtifact(stepNum, url) {
    this.progress.artifacts[stepNum] = url;
    this.saveProgress();
  },

  // Navigate to step
  goToStep(stepNum) {
    if (!this.canAccessStep(stepNum)) {
      this.showToast('Complete the previous step first', 'warning');
      return;
    }
    const stepFile = stepNum.toString().padStart(2, '0');
    const stepName = this.STEP_NAMES[stepNum - 1].toLowerCase();
    window.location.href = `/rb/${stepFile}-${stepName}.html`;
  },

  // Go to next step
  nextStep() {
    const currentStep = this.getCurrentStepFromURL();
    if (currentStep >= this.TOTAL_STEPS) {
      window.location.href = '/rb/proof.html';
      return;
    }

    // Check if current step has artifact
    if (!this.progress.artifacts[currentStep]) {
      this.showToast('Please upload an artifact before proceeding', 'warning');
      return;
    }

    this.completeStep(currentStep);
    this.goToStep(currentStep + 1);
  },

  // Go to previous step
  prevStep() {
    const currentStep = this.getCurrentStepFromURL();
    if (currentStep > 1) {
      this.goToStep(currentStep - 1);
    }
  },

  // Render top bar
  renderTopBar() {
    const topBar = document.querySelector('.kn-topbar');
    if (!topBar) return;

    const currentStep = this.getCurrentStepFromURL();
    const isProofPage = window.location.pathname.includes('proof.html');

    const leftSection = topBar.querySelector('.kn-topbar-left') || document.createElement('div');
    leftSection.className = 'kn-topbar-left';
    leftSection.innerHTML = `
      <span class="kn-font-semibold">AI Resume Builder</span>
    `;

    const centerSection = topBar.querySelector('.kn-topbar-center') || document.createElement('div');
    centerSection.className = 'kn-topbar-center';
    if (isProofPage) {
      centerSection.textContent = 'Project 3 — Proof & Submission';
    } else if (currentStep > 0) {
      centerSection.textContent = `Project 3 — Step ${currentStep} of ${this.TOTAL_STEPS}`;
    } else {
      centerSection.textContent = 'Project 3 — Build Track';
    }

    const rightSection = topBar.querySelector('.kn-topbar-right') || document.createElement('div');
    rightSection.className = 'kn-topbar-right';

    // Calculate overall progress
    const completedCount = this.progress.completedSteps.length;
    const progressPercent = Math.round((completedCount / this.TOTAL_STEPS) * 100);

    let statusClass = 'kn-badge-warning';
    let statusText = 'In Progress';
    if (completedCount === this.TOTAL_STEPS) {
      statusClass = 'kn-badge-success';
      statusText = 'Complete';
    } else if (completedCount === 0) {
      statusClass = 'kn-badge-info';
      statusText = 'Starting';
    }

    rightSection.innerHTML = `
      <span class="kn-badge ${statusClass}">${statusText}</span>
    `;

    topBar.innerHTML = '';
    topBar.appendChild(leftSection);
    topBar.appendChild(centerSection);
    topBar.appendChild(rightSection);
  },

  // Render context header
  renderContextHeader() {
    const header = document.querySelector('.kn-context-header');
    if (!header) return;

    const currentStep = this.getCurrentStepFromURL();
    if (currentStep === 0) return;

    const stepName = this.STEP_NAMES[currentStep - 1];
    header.innerHTML = `
      <div class="kn-flex kn-items-center kn-gap-4">
        <span class="kn-text-sm kn-text-muted">Step ${currentStep}</span>
        <span class="kn-font-semibold">${stepName}</span>
      </div>
    `;
  },

  // Render build panel
  renderBuildPanel() {
    const panel = document.querySelector('.build-panel');
    if (!panel) return;

    const currentStep = this.getCurrentStepFromURL();
    const hasArtifact = this.progress.artifacts[currentStep];

    panel.innerHTML = `
      <div class="build-panel-section">
        <h3 class="build-panel-title">Build Instructions</h3>
        <div class="build-copy-area">
          <textarea class="build-copy-textarea" id="buildInstructions" readonly>${this.getStepInstructions(currentStep)}</textarea>
          <button class="kn-btn kn-btn-secondary kn-btn-sm build-copy-btn" onclick="BuildSystem.copyInstructions()">
            Copy
          </button>
        </div>
      </div>

      <div class="build-panel-section">
        <h3 class="build-panel-title">Artifact</h3>
        <div class="artifact-upload ${hasArtifact ? 'has-artifact' : ''}" id="artifactUpload">
          <svg class="artifact-upload-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            ${hasArtifact 
              ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>'
              : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>'
            }
          </svg>
          <p class="artifact-upload-text">
            ${hasArtifact 
              ? `Artifact uploaded: ${this.progress.artifacts[currentStep]}`
              : 'Upload screenshot or link to your work'
            }
          </p>
          <input type="file" class="artifact-upload-input" id="artifactInput" accept="image/*">
          <button class="kn-btn kn-btn-secondary kn-btn-sm" onclick="document.getElementById('artifactInput').click()">
            ${hasArtifact ? 'Replace' : 'Upload'}
          </button>
        </div>
      </div>

      <div class="build-panel-section">
        <h3 class="build-panel-title">Actions</h3>
        <div class="build-actions">
          <a href="https://lovable.dev" target="_blank" class="kn-btn kn-btn-accent build-action-btn">
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
            </svg>
            Build in Lovable
          </a>
        </div>
      </div>

      <div class="build-panel-section">
        <h3 class="build-panel-title">Feedback</h3>
        <div class="build-feedback">
          <button class="kn-btn kn-btn-secondary build-feedback-btn success" onclick="BuildSystem.submitFeedback('success')">
            It Worked
          </button>
          <button class="kn-btn kn-btn-secondary build-feedback-btn error" onclick="BuildSystem.submitFeedback('error')">
            Error
          </button>
        </div>
        <button class="kn-btn kn-btn-ghost kn-btn-sm kn-mt-4" onclick="BuildSystem.addScreenshot()">
          + Add Screenshot
        </button>
      </div>
    `;

    // Bind file input
    const fileInput = document.getElementById('artifactInput');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => this.handleArtifactUpload(e));
    }
  },

  // Get instructions for each step
  getStepInstructions(stepNum) {
    const instructions = {
      1: `Define the problem statement for AI Resume Builder.

Key points to address:
- What problem does this solve?
- Who is the target user?
- Why is this needed now?

Deliverable: Written problem statement (1 paragraph)`,

      2: `Research the market for resume builders.

Questions to answer:
- What competitors exist?
- What are their strengths/weaknesses?
- What is our unique angle?

Deliverable: Market analysis summary`,

      3: `Design the system architecture.

Components to define:
- Frontend framework choice
- Data persistence strategy
- Key modules and their interactions

Deliverable: Architecture diagram or description`,

      4: `Create High Level Design.

Include:
- User flows
- Screen layouts (wireframes)
- Data models

Deliverable: HLD document with diagrams`,

      5: `Create Low Level Design.

Detail:
- Component breakdown
- State management
- API contracts (if any)

Deliverable: LLD with component specs`,

      6: `Build the application.

Implement:
- All form sections
- Live preview
- Template system
- ATS scoring

Deliverable: Working application`,

      7: `Test the application.

Verify:
- All features work
- Data persists correctly
- Export functions work
- No console errors

Deliverable: Test report`,

      8: `Prepare for deployment.

Complete:
- Final review
- Documentation
- Deployment checklist

Deliverable: Ready-to-deploy app`
    };

    return instructions[stepNum] || 'Follow the instructions in the main workspace.';
  },

  // Render proof footer
  renderProofFooter() {
    const footer = document.querySelector('.proof-footer');
    if (!footer) return;

    const currentStep = this.getCurrentStepFromURL();
    const isProofPage = window.location.pathname.includes('proof.html');

    let stepsHtml = '';
    for (let i = 1; i <= this.TOTAL_STEPS; i++) {
      const isCompleted = this.isStepCompleted(i);
      const isCurrent = i === currentStep;
      const isLocked = !this.canAccessStep(i);

      let stepClass = '';
      if (isCompleted) stepClass = 'completed';
      else if (isCurrent) stepClass = 'current';
      else if (isLocked) stepClass = 'locked';

      stepsHtml += `
        <div class="proof-footer-step">
          <button class="proof-footer-step-number ${stepClass}" 
                  onclick="BuildSystem.goToStep(${i})"
                  ${isLocked ? 'disabled' : ''}>
            ${isCompleted ? '✓' : i}
          </button>
          ${i < this.TOTAL_STEPS ? '<span class="kn-step-connector"></span>' : ''}
        </div>
      `;
    }

    const prevDisabled = currentStep <= 1;
    const nextDisabled = !this.progress.artifacts[currentStep];

    footer.innerHTML = `
      <div class="proof-footer-steps">
        ${stepsHtml}
      </div>
      <div class="proof-footer-nav">
        ${!isProofPage ? `
          <button class="kn-btn kn-btn-secondary" onclick="BuildSystem.prevStep()" ${prevDisabled ? 'disabled' : ''}>
            Previous
          </button>
          <button class="kn-btn kn-btn-primary" onclick="BuildSystem.nextStep()" ${nextDisabled ? 'disabled' : ''}>
            ${currentStep >= this.TOTAL_STEPS ? 'Finish' : 'Next'}
          </button>
        ` : `
          <a href="/rb/01-problem.html" class="kn-btn kn-btn-secondary">Back to Build</a>
        `}
      </div>
    `;
  },

  // Handle artifact upload
  handleArtifactUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const currentStep = this.getCurrentStepFromURL();
    const reader = new FileReader();

    reader.onload = (e) => {
      this.saveArtifact(currentStep, e.target.result);
      this.renderBuildPanel();
      this.renderProofFooter();
      this.showToast('Artifact uploaded successfully', 'success');
    };

    reader.readAsDataURL(file);
  },

  // Copy instructions to clipboard
  copyInstructions() {
    const textarea = document.getElementById('buildInstructions');
    if (textarea) {
      textarea.select();
      document.execCommand('copy');
      this.showToast('Instructions copied to clipboard', 'success');
    }
  },

  // Submit feedback
  submitFeedback(type) {
    const currentStep = this.getCurrentStepFromURL();
    console.log(`Feedback for step ${currentStep}: ${type}`);
    this.showToast(type === 'success' ? 'Great! Keep going.' : 'Note recorded. Keep trying!', 'info');
  },

  // Add screenshot
  addScreenshot() {
    document.getElementById('artifactInput').click();
  },

  // Show toast notification
  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `kn-toast kn-toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 80px;
      left: 50%;
      transform: translateX(-50%);
      padding: 12px 24px;
      background: ${type === 'success' ? 'var(--kn-success)' : type === 'warning' ? 'var(--kn-warning)' : 'var(--kn-black)'};
      color: white;
      border-radius: 8px;
      font-size: 14px;
      z-index: 1000;
      animation: slideUp 0.3s ease;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideDown 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  // Bind global events
  bindEvents() {
    // Add toast animations
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideUp {
        from { opacity: 0; transform: translateX(-50%) translateY(20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }
      @keyframes slideDown {
        from { opacity: 1; transform: translateX(-50%) translateY(0); }
        to { opacity: 0; transform: translateX(-50%) translateY(20px); }
      }
    `;
    document.head.appendChild(style);
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  BuildSystem.init();
});
