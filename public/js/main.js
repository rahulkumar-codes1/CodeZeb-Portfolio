(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-nav-link, .mobile-nav .btn'));
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const skillCards = Array.from(document.querySelectorAll('.skill-card'));
  const projectsGrid = document.getElementById('projects-grid');
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const contactSubmit = document.getElementById('contact-submit');
  const toastEl = document.getElementById('toast');
  const yearEl = document.getElementById('current-year');

  let toastTimeout = null;

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* -------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------- */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    toastEl.setAttribute('aria-hidden', 'false');

    if (toastTimeout) {
      clearTimeout(toastTimeout);
    }

    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('visible');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 4000);
  }

  /* -------------------------------------------------------
     Header Scroll State & Mobile Navigation
     ------------------------------------------------------- */
  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
  }

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  function setMobileMenuOpen(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileNav.classList.toggle('open', open);
    mobileNav.setAttribute('aria-hidden', String(!open));
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!isExpanded);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* -------------------------------------------------------
     Active Section Spy
     ------------------------------------------------------- */
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${id}`);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0.05 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* -------------------------------------------------------
     Scroll Reveal & Card Spotlight Glow
     ------------------------------------------------------- */
  let revealObserver = null;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
  }

  function observeReveals(root = document) {
    const items = Array.from(root.querySelectorAll('.reveal'));
    items.forEach((el) => {
      if (revealObserver) {
        revealObserver.observe(el);
      } else {
        el.classList.add('is-visible');
      }
    });
  }

  function bindCardSpotlight(root = document) {
    const cards = Array.from(root.querySelectorAll('.glass-card'));
    cards.forEach((card) => {
      if (card.dataset.spotlightBound === 'true') return;
      card.dataset.spotlightBound = 'true';
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });
  }

  observeReveals();
  bindCardSpotlight();

  /* -------------------------------------------------------
     Skills Filter Tabs
     ------------------------------------------------------- */
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.filter || 'all';

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });

      skillCards.forEach((card) => {
        const category = card.dataset.category;
        const show = selected === 'all' || category === selected;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* -------------------------------------------------------
     Dynamic Portfolio Hydration from Express API
     ------------------------------------------------------- */
  function isSafeHttpUrl(url) {
    if (typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function isValidPublicDemoUrl(url) {
    if (!isSafeHttpUrl(url)) return false;
    try {
      const parsed = new URL(url.trim());
      const host = parsed.hostname.toLowerCase();
      if (
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '0.0.0.0' ||
        host === '::1' ||
        host === '[::1]' ||
        host.endsWith('.localhost') ||
        host.endsWith('.local')
      ) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  function createExternalLinkButton(label, url, variantClass) {
    const anchor = document.createElement('a');
    anchor.href = url.trim();
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.className = `btn ${variantClass} btn-sm`;

    const textSpan = document.createElement('span');
    textSpan.textContent = label;

    const arrowSpan = document.createElement('span');
    arrowSpan.setAttribute('aria-hidden', 'true');
    arrowSpan.textContent = '↗';

    anchor.append(textSpan, arrowSpan);
    return anchor;
  }

  function createNotDeployedBadge(taskLabel) {
    const statusPill = document.createElement('span');
    statusPill.className = 'demo-status-pill';
    statusPill.setAttribute('aria-label', `${taskLabel} is not deployed yet`);

    const dot = document.createElement('span');
    dot.className = 'status-dot-amber';
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = 'Not Deployed Yet';

    statusPill.append(dot, text);
    return statusPill;
  }

  function renderProjectCards(projects) {
    if (!projectsGrid || !Array.isArray(projects) || projects.length === 0) return;

    const fragment = document.createDocumentFragment();

    projects.forEach((project, idx) => {
      const card = document.createElement('article');
      card.className = 'glass-card project-card reveal is-visible';
      card.id = project.id || `task-${idx + 1}`;

      const top = document.createElement('div');
      top.className = 'project-card-top';

      const taskBadge = document.createElement('span');
      taskBadge.className = 'project-task-badge';
      taskBadge.textContent = `Task ${project.taskNumber || String(idx + 1).padStart(2, '0')}`;
      top.appendChild(taskBadge);

      const hasLiveDemo = isValidPublicDemoUrl(project.liveDemoUrl);
      const statusBadge = document.createElement('span');
      statusBadge.className = 'verified-pill';
      statusBadge.textContent = hasLiveDemo ? 'Live & Source' : 'Source Verified';
      top.appendChild(statusBadge);

      const title = document.createElement('h3');
      title.className = 'project-title';
      title.textContent = project.title || `Cognifyz Internship — Task ${idx + 1}`;

      const desc = document.createElement('p');
      desc.className = 'project-description';
      desc.textContent = project.description || '';

      const techList = document.createElement('div');
      techList.className = 'project-tech-list';
      const technologies = Array.isArray(project.technologies) ? project.technologies : [];
      technologies.forEach((tech) => {
        const tag = document.createElement('span');
        tag.className = 'tech-tag';
        tag.textContent = tech;
        techList.appendChild(tag);
      });

      const actions = document.createElement('div');
      actions.className = 'project-actions';
      const taskLabel = `Task ${idx + 1}`;

      if (hasLiveDemo) {
        actions.appendChild(createExternalLinkButton('Live Demo', project.liveDemoUrl, 'btn-glass'));
      } else {
        actions.appendChild(createNotDeployedBadge(taskLabel));
      }

      if (isSafeHttpUrl(project.githubUrl)) {
        actions.appendChild(
          createExternalLinkButton('GitHub Source Code', project.githubUrl, 'btn-primary')
        );
      }

      card.append(top, title, desc, techList, actions);
      fragment.appendChild(card);
    });

    projectsGrid.replaceChildren(fragment);
    bindCardSpotlight(projectsGrid);
  }

  function hydrateInternshipSection(internship, projects) {
    const summaryEl = document.getElementById('internship-summary');
    const roleEl = document.getElementById('internship-role');
    const statusEl = document.getElementById('internship-status');
    const repoLinkEl = document.getElementById('internship-repo-link');

    if (internship) {
      if (summaryEl && internship.summary) {
        summaryEl.textContent = internship.summary;
      }
      if (roleEl && internship.role) {
        roleEl.textContent = internship.role;
      }
      if (statusEl && internship.status) {
        statusEl.textContent = internship.status;
      }
      if (repoLinkEl && isSafeHttpUrl(internship.repositoryUrl)) {
        repoLinkEl.href = internship.repositoryUrl.trim();
      }
    }

    const milestoneLinks = Array.from(document.querySelectorAll('.milestone-strip .milestone-item'));
    if (!Array.isArray(projects) || milestoneLinks.length === 0) return;

    milestoneLinks.forEach((link, idx) => {
      const project = projects[idx];
      if (!project) return;
      const numEl = link.querySelector('.milestone-num');
      const labelEl = link.querySelector('.milestone-label');
      if (numEl) {
        numEl.textContent = project.taskNumber || String(idx + 1).padStart(2, '0');
      }
      if (labelEl) {
        labelEl.textContent = project.title || `Task ${idx + 1}`;
      }
    });
  }

  function buildLinkedInIconSvg() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '22');
    svg.setAttribute('height', '22');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute(
      'd',
      'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'
    );
    svg.appendChild(path);
    return svg;
  }

  function hydrateSocialLinks(socialLinks) {
    if (!socialLinks) return;

    const githubAnchor = document.getElementById('github-profile-link');
    if (githubAnchor && socialLinks.github && isSafeHttpUrl(socialLinks.github.url)) {
      const url = socialLinks.github.url.trim();
      githubAnchor.href = url;
      githubAnchor.target = '_blank';
      githubAnchor.rel = 'noopener noreferrer';
      const subEl = githubAnchor.querySelector('.social-sub');
      if (subEl) {
        subEl.textContent = socialLinks.github.displayText || url.replace(/^https?:\/\//i, '');
      }
    }

    const linkedinSlot = document.getElementById('linkedin-profile-slot');
    if (linkedinSlot && socialLinks.linkedin) {
      const liData = socialLinks.linkedin;
      const hasLinkedin = isSafeHttpUrl(liData.url);

      const card = document.createElement(hasLinkedin ? 'a' : 'div');
      card.id = 'linkedin-profile-link';
      card.className = hasLinkedin ? 'social-card' : 'social-card social-card--unconfigured';

      if (hasLinkedin) {
        card.href = liData.url.trim();
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
      }

      const iconWrap = document.createElement('div');
      iconWrap.className = 'social-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.appendChild(buildLinkedInIconSvg());

      const meta = document.createElement('div');
      meta.className = 'social-meta';

      const title = document.createElement('span');
      title.className = 'social-title';
      title.textContent = liData.label || 'LinkedIn';

      const sub = document.createElement('span');
      sub.className = 'social-sub';
      sub.textContent = hasLinkedin
        ? liData.displayText || liData.url.trim().replace(/^https?:\/\//i, '')
        : liData.placeholderText || 'Not configured yet (add URL in data/portfolio.json)';

      meta.append(title, sub);

      const trailing = document.createElement('span');
      if (hasLinkedin) {
        trailing.className = 'social-arrow';
        trailing.setAttribute('aria-hidden', 'true');
        trailing.textContent = '↗';
      } else {
        trailing.className = 'social-badge-muted';
        trailing.textContent = 'Not Set';
      }

      card.append(iconWrap, meta, trailing);
      linkedinSlot.replaceChildren(card);
    }
  }

  async function syncPortfolioData() {
    try {
      const response = await fetch('/api/portfolio', { headers: { Accept: 'application/json' } });
      if (!response.ok) return;
      const data = await response.json();
      if (data.projects) {
        renderProjectCards(data.projects);
      }
      if (data.internship || data.projects) {
        hydrateInternshipSection(data.internship, data.projects);
      }
      if (data.socialLinks) {
        hydrateSocialLinks(data.socialLinks);
      }
    } catch {
      // Static HTML fallback remains active if API is unavailable
    }
  }

  syncPortfolioData();

  /* -------------------------------------------------------
     Contact Form Validation & Submission
     ------------------------------------------------------- */
  if (contactForm) {
    const fieldMap = {
      name: {
        input: document.getElementById('contact-name'),
        error: document.getElementById('error-name'),
      },
      email: {
        input: document.getElementById('contact-email'),
        error: document.getElementById('error-email'),
      },
      subject: {
        input: document.getElementById('contact-subject'),
        error: document.getElementById('error-subject'),
      },
      message: {
        input: document.getElementById('contact-message'),
        error: document.getElementById('error-message'),
      },
    };

    function setFieldError(fieldKey, msg) {
      const entry = fieldMap[fieldKey];
      if (!entry || !entry.input || !entry.error) return;
      entry.input.classList.toggle('input-error', Boolean(msg));
      entry.input.setAttribute('aria-invalid', String(Boolean(msg)));
      entry.error.textContent = msg || '';
    }

    function clearAllFieldErrors() {
      Object.keys(fieldMap).forEach((key) => setFieldError(key, ''));
    }

    Object.keys(fieldMap).forEach((key) => {
      const entry = fieldMap[key];
      if (entry.input) {
        entry.input.addEventListener('input', () => setFieldError(key, ''));
      }
    });

    function validateContactPayload(payload) {
      let firstInvalidInput = null;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (payload.name.length < 2 || payload.name.length > 100) {
        setFieldError('name', 'Please enter a valid name (2–100 characters).');
        firstInvalidInput = firstInvalidInput || fieldMap.name.input;
      }

      if (!emailRegex.test(payload.email) || payload.email.length > 160) {
        setFieldError('email', 'Please enter a valid email address.');
        firstInvalidInput = firstInvalidInput || fieldMap.email.input;
      }

      if (payload.subject.length > 140) {
        setFieldError('subject', 'Subject must be 140 characters or fewer.');
        firstInvalidInput = firstInvalidInput || fieldMap.subject.input;
      }

      if (payload.message.length < 10 || payload.message.length > 2000) {
        setFieldError('message', 'Please enter a message between 10 and 2000 characters.');
        firstInvalidInput = firstInvalidInput || fieldMap.message.input;
      }

      return firstInvalidInput;
    }

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!formStatus || !contactSubmit) return;

      clearAllFieldErrors();

      const formData = new FormData(contactForm);
      const payload = {
        name: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        subject: String(formData.get('subject') || '').trim(),
        message: String(formData.get('message') || '').trim(),
      };

      const invalidInput = validateContactPayload(payload);
      if (invalidInput) {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Please correct the highlighted fields above.';
        invalidInput.focus();
        return;
      }

      formStatus.className = 'form-status';
      formStatus.textContent = 'Submitting message to Express server...';
      contactSubmit.disabled = true;

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const result = await res.json();

        if (!res.ok || !result.success) {
          if (result.field && fieldMap[result.field]) {
            setFieldError(result.field, result.error);
          }
          formStatus.className = 'form-status error';
          formStatus.textContent =
            result.error || 'Could not submit message. Please check your details.';
          return;
        }

        if (result.emailDelivered) {
          formStatus.className = 'form-status success';
          formStatus.textContent = result.message;
          showToast('Message sent successfully!');
        } else {
          formStatus.className = 'form-status info';
          formStatus.textContent = result.message;
          showToast('Submission logged by server (email delivery not configured).');
        }

        contactForm.reset();
      } catch {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Network error. Please ensure the Express server is running.';
      } finally {
        contactSubmit.disabled = false;
      }
    });
  }
})();
