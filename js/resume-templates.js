/**
 * Resume Templates - Classic, Modern, Minimal
 * Renders resume data into different template layouts
 */

const ResumeTemplates = {
  // Color themes
  colors: {
    teal: { primary: 'hsl(168, 60%, 40%)', light: 'hsl(168, 60%, 95%)', text: 'hsl(168, 60%, 30%)' },
    navy: { primary: 'hsl(220, 60%, 35%)', light: 'hsl(220, 60%, 95%)', text: 'hsl(220, 60%, 25%)' },
    burgundy: { primary: 'hsl(345, 60%, 35%)', light: 'hsl(345, 60%, 95%)', text: 'hsl(345, 60%, 25%)' },
    forest: { primary: 'hsl(150, 50%, 30%)', light: 'hsl(150, 50%, 95%)', text: 'hsl(150, 50%, 20%)' },
    charcoal: { primary: 'hsl(0, 0%, 25%)', light: 'hsl(0, 0%, 95%)', text: 'hsl(0, 0%, 15%)' }
  },

  // Render template
  render(templateName, data) {
    const template = this[templateName];
    if (!template) return '<div>Template not found</div>';
    return template.call(this, data);
  },

  // Helper: Check if section has content
  hasContent(data) {
    return {
      personal: data.personalInfo.name || data.personalInfo.email,
      summary: data.summary?.trim().length > 0,
      experience: data.experience.length > 0,
      education: data.education.length > 0,
      projects: data.projects.length > 0,
      skills: Object.values(data.skills).some(arr => arr.length > 0)
    };
  },

  // Helper: Format contact line
  formatContacts(info) {
    const parts = [];
    if (info.email) parts.push(info.email);
    if (info.phone) parts.push(info.phone);
    if (info.location) parts.push(info.location);
    return parts.join(' | ');
  },

  // Helper: Get links HTML
  formatLinks(info, color) {
    const links = [];
    if (info.linkedin) links.push(`<a href="https://${info.linkedin.replace(/^https?:\/\//, '')}" style="color: ${color};">LinkedIn</a>`);
    if (info.github) links.push(`<a href="https://${info.github.replace(/^https?:\/\//, '')}" style="color: ${color};">GitHub</a>`);
    return links.join(' · ');
  },

  // CLASSIC TEMPLATE
  classic(data) {
    const colors = this.colors[data.colorTheme] || this.colors.teal;
    const has = this.hasContent(data);
    
    return `
      <div style="font-family: Georgia, 'Times New Roman', serif; padding: 48px; color: #1a1a1a; line-height: 1.6; max-width: 210mm; margin: 0 auto; background: white;">
        ${has.personal ? `
          <header style="text-align: center; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid ${colors.primary};">
            ${data.personalInfo.name ? `<h1 style="font-size: 28px; font-weight: bold; margin: 0 0 8px; color: #0a0a0a; letter-spacing: 1px;">${data.personalInfo.name}</h1>` : ''}
            ${this.formatContacts(data.personalInfo) ? `<p style="margin: 0 0 4px; font-size: 14px; color: #525252;">${this.formatContacts(data.personalInfo)}</p>` : ''}
            ${this.formatLinks(data.personalInfo, colors.primary) ? `<p style="margin: 0; font-size: 13px;">${this.formatLinks(data.personalInfo, colors.primary)}</p>` : ''}
          </header>
        ` : ''}

        ${has.summary ? `
          <section style="margin-bottom: 20px;">
            <h2 style="font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #d4d4d4; padding-bottom: 4px; margin: 0 0 12px; color: ${colors.primary};">Summary</h2>
            <p style="margin: 0; font-size: 14px; text-align: justify;">${data.summary}</p>
          </section>
        ` : ''}

        ${has.experience ? `
          <section style="margin-bottom: 20px;">
            <h2 style="font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #d4d4d4; padding-bottom: 4px; margin: 0 0 12px; color: ${colors.primary};">Experience</h2>
            ${data.experience.map(exp => `
              <div style="margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
                  <h3 style="font-size: 15px; font-weight: bold; margin: 0;">${exp.title || ''}</h3>
                  <span style="font-size: 13px; color: #525252; font-style: italic;">${exp.startDate || ''} - ${exp.endDate || 'Present'}</span>
                </div>
                <p style="margin: 0 0 8px; font-size: 14px; color: #525252; font-style: italic;">${exp.company || ''}</p>
                ${exp.bullets?.filter(b => b.trim()).length ? `
                  <ul style="margin: 0; padding-left: 20px;">
                    ${exp.bullets.filter(b => b.trim()).map(b => `<li style="margin-bottom: 4px; font-size: 13px;">${b}</li>`).join('')}
                  </ul>
                ` : ''}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${has.education ? `
          <section style="margin-bottom: 20px;">
            <h2 style="font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #d4d4d4; padding-bottom: 4px; margin: 0 0 12px; color: ${colors.primary};">Education</h2>
            ${data.education.map(edu => `
              <div style="margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline;">
                  <h3 style="font-size: 15px; font-weight: bold; margin: 0;">${edu.school || ''}</h3>
                  <span style="font-size: 13px; color: #525252;">${edu.startDate || ''} - ${edu.endDate || ''}</span>
                </div>
                <p style="margin: 4px 0 0; font-size: 14px;">${edu.degree || ''}${edu.field ? ` in ${edu.field}` : ''}${edu.gpa ? ` · GPA: ${edu.gpa}` : ''}</p>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${has.projects ? `
          <section style="margin-bottom: 20px;">
            <h2 style="font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #d4d4d4; padding-bottom: 4px; margin: 0 0 12px; color: ${colors.primary};">Projects</h2>
            ${data.projects.map(proj => `
              <div style="margin-bottom: 12px;">
                <h3 style="font-size: 15px; font-weight: bold; margin: 0 0 4px;">${proj.title || ''}</h3>
                ${proj.description ? `<p style="margin: 0 0 4px; font-size: 13px;">${proj.description}</p>` : ''}
                ${proj.techStack?.length ? `<p style="margin: 0; font-size: 12px; color: #525252;"><strong>Tech:</strong> ${proj.techStack.join(', ')}</p>` : ''}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${has.skills ? `
          <section>
            <h2 style="font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #d4d4d4; padding-bottom: 4px; margin: 0 0 12px; color: ${colors.primary};">Skills</h2>
            <div style="font-size: 13px;">
              ${data.skills.technical.length ? `<p style="margin: 0 0 8px;"><strong>Technical:</strong> ${data.skills.technical.join(', ')}</p>` : ''}
              ${data.skills.soft.length ? `<p style="margin: 0 0 8px;"><strong>Soft Skills:</strong> ${data.skills.soft.join(', ')}</p>` : ''}
              ${data.skills.tools.length ? `<p style="margin: 0;"><strong>Tools:</strong> ${data.skills.tools.join(', ')}</p>` : ''}
            </div>
          </section>
        ` : ''}
      </div>
    `;
  },

  // MODERN TEMPLATE
  modern(data) {
    const colors = this.colors[data.colorTheme] || this.colors.teal;
    const has = this.hasContent(data);
    
    return `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; min-height: 297mm; max-width: 210mm; margin: 0 auto; background: white;">
        <!-- Sidebar -->
        <aside style="width: 30%; background: ${colors.primary}; color: white; padding: 40px 24px;">
          ${data.personalInfo.name ? `
            <div style="margin-bottom: 32px;">
              <h1 style="font-size: 24px; font-weight: bold; margin: 0 0 8px; line-height: 1.2;">${data.personalInfo.name}</h1>
              ${data.personalInfo.title ? `<p style="margin: 0; font-size: 14px; opacity: 0.9;">${data.personalInfo.title}</p>` : ''}
            </div>
          ` : ''}

          <div style="margin-bottom: 32px;">
            <h3 style="font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 12px; opacity: 0.8;">Contact</h3>
            ${data.personalInfo.email ? `<p style="margin: 0 0 8px; font-size: 13px; word-break: break-all;">${data.personalInfo.email}</p>` : ''}
            ${data.personalInfo.phone ? `<p style="margin: 0 0 8px; font-size: 13px;">${data.personalInfo.phone}</p>` : ''}
            ${data.personalInfo.location ? `<p style="margin: 0 0 8px; font-size: 13px;">${data.personalInfo.location}</p>` : ''}
            ${data.personalInfo.linkedin ? `<p style="margin: 0; font-size: 12px; opacity: 0.9;">linkedin.com/in/${data.personalInfo.linkedin.replace(/^.*\//, '')}</p>` : ''}
            ${data.personalInfo.github ? `<p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">github.com/${data.personalInfo.github.replace(/^.*\//, '')}</p>` : ''}
          </div>

          ${has.skills ? `
            <div>
              <h3 style="font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 12px; opacity: 0.8;">Skills</h3>
              ${data.skills.technical.length ? `
                <div style="margin-bottom: 16px;">
                  <p style="margin: 0 0 6px; font-size: 11px; font-weight: bold; opacity: 0.9;">Technical</p>
                  <p style="margin: 0; font-size: 12px; line-height: 1.5;">${data.skills.technical.join(', ')}</p>
                </div>
              ` : ''}
              ${data.skills.tools.length ? `
                <div style="margin-bottom: 16px;">
                  <p style="margin: 0 0 6px; font-size: 11px; font-weight: bold; opacity: 0.9;">Tools</p>
                  <p style="margin: 0; font-size: 12px; line-height: 1.5;">${data.skills.tools.join(', ')}</p>
                </div>
              ` : ''}
              ${data.skills.soft.length ? `
                <div>
                  <p style="margin: 0 0 6px; font-size: 11px; font-weight: bold; opacity: 0.9;">Soft Skills</p>
                  <p style="margin: 0; font-size: 12px; line-height: 1.5;">${data.skills.soft.join(', ')}</p>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </aside>

        <!-- Main Content -->
        <main style="flex: 1; padding: 40px 32px; background: white;">
          ${has.summary ? `
            <section style="margin-bottom: 28px;">
              <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: ${colors.primary}; margin: 0 0 12px; padding-bottom: 6px; border-bottom: 2px solid ${colors.primary};">Profile</h2>
              <p style="margin: 0; font-size: 14px; line-height: 1.7; color: #3a3a3a;">${data.summary}</p>
            </section>
          ` : ''}

          ${has.experience ? `
            <section style="margin-bottom: 28px;">
              <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: ${colors.primary}; margin: 0 0 16px; padding-bottom: 6px; border-bottom: 2px solid ${colors.primary};">Experience</h2>
              ${data.experience.map(exp => `
                <div style="margin-bottom: 20px;">
                  <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                    <h3 style="font-size: 15px; font-weight: bold; margin: 0; color: #1a1a1a;">${exp.title || ''}</h3>
                    <span style="font-size: 12px; color: #737373;">${exp.startDate || ''} - ${exp.endDate || 'Present'}</span>
                  </div>
                  <p style="margin: 0 0 8px; font-size: 13px; color: ${colors.primary}; font-weight: 500;">${exp.company || ''}</p>
                  ${exp.bullets?.filter(b => b.trim()).length ? `
                    <ul style="margin: 0; padding-left: 18px;">
                      ${exp.bullets.filter(b => b.trim()).map(b => `<li style="margin-bottom: 4px; font-size: 13px; line-height: 1.6; color: #3a3a3a;">${b}</li>`).join('')}
                    </ul>
                  ` : ''}
                </div>
              `).join('')}
            </section>
          ` : ''}

          ${has.education ? `
            <section style="margin-bottom: 28px;">
              <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: ${colors.primary}; margin: 0 0 16px; padding-bottom: 6px; border-bottom: 2px solid ${colors.primary};">Education</h2>
              ${data.education.map(edu => `
                <div style="margin-bottom: 14px;">
                  <div style="display: flex; justify-content: space-between; align-items: baseline;">
                    <h3 style="font-size: 14px; font-weight: bold; margin: 0; color: #1a1a1a;">${edu.school || ''}</h3>
                    <span style="font-size: 12px; color: #737373;">${edu.startDate || ''} - ${edu.endDate || ''}</span>
                  </div>
                  <p style="margin: 4px 0 0; font-size: 13px; color: #3a3a3a;">${edu.degree || ''}${edu.field ? `, ${edu.field}` : ''}${edu.gpa ? ` · GPA: ${edu.gpa}` : ''}</p>
                </div>
              `).join('')}
            </section>
          ` : ''}

          ${has.projects ? `
            <section>
              <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: ${colors.primary}; margin: 0 0 16px; padding-bottom: 6px; border-bottom: 2px solid ${colors.primary};">Projects</h2>
              ${data.projects.map(proj => `
                <div style="margin-bottom: 14px;">
                  <h3 style="font-size: 14px; font-weight: bold; margin: 0 0 4px; color: #1a1a1a;">${proj.title || ''}</h3>
                  ${proj.description ? `<p style="margin: 0 0 4px; font-size: 13px; line-height: 1.5; color: #3a3a3a;">${proj.description}</p>` : ''}
                  ${proj.techStack?.length ? `<p style="margin: 0; font-size: 12px; color: #737373;"><span style="color: ${colors.primary}; font-weight: 500;">Tech:</span> ${proj.techStack.join(', ')}</p>` : ''}
                </div>
              `).join('')}
            </section>
          ` : ''}
        </main>
      </div>
    `;
  },

  // MINIMAL TEMPLATE
  minimal(data) {
    const colors = this.colors[data.colorTheme] || this.colors.teal;
    const has = this.hasContent(data);
    
    return `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 60px 56px; color: #1a1a1a; line-height: 1.7; max-width: 210mm; margin: 0 auto; background: white;">
        ${has.personal ? `
          <header style="margin-bottom: 40px;">
            ${data.personalInfo.name ? `<h1 style="font-size: 32px; font-weight: 300; margin: 0 0 12px; letter-spacing: -0.5px; color: #0a0a0a;">${data.personalInfo.name}</h1>` : ''}
            <div style="font-size: 14px; color: #525252;">
              ${this.formatContacts(data.personalInfo) ? `<span>${this.formatContacts(data.personalInfo)}</span>` : ''}
              ${this.formatLinks(data.personalInfo, colors.primary) ? `<span style="margin-left: 16px;">${this.formatLinks(data.personalInfo, colors.primary)}</span>` : ''}
            </div>
          </header>
        ` : ''}

        ${has.summary ? `
          <section style="margin-bottom: 36px;">
            <p style="margin: 0; font-size: 15px; line-height: 1.8; color: #3a3a3a;">${data.summary}</p>
          </section>
        ` : ''}

        ${has.experience ? `
          <section style="margin-bottom: 36px;">
            ${data.experience.map(exp => `
              <div style="margin-bottom: 28px;">
                <div style="margin-bottom: 6px;">
                  <span style="font-size: 16px; font-weight: 500; color: #0a0a0a;">${exp.title || ''}</span>
                  <span style="color: #a3a3a3; margin: 0 8px;">·</span>
                  <span style="font-size: 15px; color: #525252;">${exp.company || ''}</span>
                </div>
                <p style="margin: 0 0 10px; font-size: 13px; color: #a3a3a3;">${exp.startDate || ''} — ${exp.endDate || 'Present'}</p>
                ${exp.bullets?.filter(b => b.trim()).length ? `
                  <ul style="margin: 0; padding: 0; list-style: none;">
                    ${exp.bullets.filter(b => b.trim()).map(b => `<li style="margin-bottom: 6px; font-size: 14px; padding-left: 16px; position: relative;"><span style="position: absolute; left: 0; color: ${colors.primary};">—</span>${b}</li>`).join('')}
                  </ul>
                ` : ''}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${has.education ? `
          <section style="margin-bottom: 36px;">
            ${data.education.map(edu => `
              <div style="margin-bottom: 16px;">
                <div style="margin-bottom: 2px;">
                  <span style="font-size: 15px; font-weight: 500; color: #0a0a0a;">${edu.school || ''}</span>
                </div>
                <p style="margin: 0; font-size: 14px; color: #525252;">${edu.degree || ''}${edu.field ? `, ${edu.field}` : ''}</p>
                <p style="margin: 4px 0 0; font-size: 13px; color: #a3a3a3;">${edu.startDate || ''} — ${edu.endDate || ''}${edu.gpa ? ` · GPA ${edu.gpa}` : ''}</p>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${has.projects ? `
          <section style="margin-bottom: 36px;">
            ${data.projects.map(proj => `
              <div style="margin-bottom: 20px;">
                <div style="margin-bottom: 4px;">
                  <span style="font-size: 15px; font-weight: 500; color: #0a0a0a;">${proj.title || ''}</span>
                </div>
                ${proj.description ? `<p style="margin: 0 0 6px; font-size: 14px; color: #3a3a3a; line-height: 1.6;">${proj.description}</p>` : ''}
                ${proj.techStack?.length ? `<p style="margin: 0; font-size: 13px; color: #a3a3a3;">${proj.techStack.join(' · ')}</p>` : ''}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${has.skills ? `
          <section>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              ${[...data.skills.technical, ...data.skills.tools, ...data.skills.soft].map(skill => `
                <span style="font-size: 13px; color: #525252; padding: 4px 0;">${skill}</span>
              `).join('<span style="color: #d4d4d4;">·</span>')}
            </div>
          </section>
        ` : ''}
      </div>
    `;
  }
};
