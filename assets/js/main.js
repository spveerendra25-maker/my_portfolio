/* ============================================================================
   PORTFOLIO TEMPLATE ENGINE
   Reads window.PORTFOLIO_CONFIG and renders all sections & interactions.
   ============================================================================ */

(function () {
  "use strict";

  const cfg = window.PORTFOLIO_CONFIG;
  if (!cfg) {
    console.error("PORTFOLIO_CONFIG is missing. Ensure data/portfolio-config.js is loaded.");
    return;
  }

  // --------------------------------------------------------------------------
  // SVG ICON LIBRARY (No external icon CDN needed for UI chrome)
  // --------------------------------------------------------------------------
  const ICONS = {
    github:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.98 10.98 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
    email:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    globe:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    code:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    palette:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    layers:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    award:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
    phone:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    mapPin:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    sun:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    moon:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderSectionHeader(targetId, eyebrow, title) {
    const container = document.getElementById(targetId);
    if (!container) return;
    container.innerHTML = "";
    container.appendChild(el("span", "section-eyebrow", eyebrow));
    const h2 = el("h2", "section-title", title);
    h2.setAttribute("data-ps", "");
    container.appendChild(h2);
  }

  // --------------------------------------------------------------------------
  // 1. META & THEME INITIALIZATION
  // --------------------------------------------------------------------------
  function initMetaAndTheme() {
    document.title = cfg.meta.pageTitle;
    const descEl = document.getElementById("meta-description");
    if (descEl) descEl.setAttribute("content", cfg.meta.description);

    const brand = document.getElementById("nav-brand");
    if (brand) {
      brand.querySelector(".brand-text").textContent = cfg.meta.brandText;
      brand.querySelector(".brand-accent").textContent = cfg.meta.brandAccent;
    }

    const root = document.documentElement;
    const savedMode = localStorage.getItem("portfolio-theme-mode") || cfg.theme.defaultMode || "dark";
    const savedAccent = localStorage.getItem("portfolio-theme-accent") || cfg.theme.defaultAccent || "violet-amber";

    function applyMode(mode) {
      root.setAttribute("data-theme", mode);
      localStorage.setItem("portfolio-theme-mode", mode);
      const iconTarget = document.getElementById("theme-toggle-icon");
      if (iconTarget) {
        iconTarget.innerHTML = mode === "dark" ? ICONS.sun : ICONS.moon;
      }
    }

    function applyAccent(accent) {
      root.setAttribute("data-accent", accent);
      localStorage.setItem("portfolio-theme-accent", accent);
      document.querySelectorAll(".accent-dot").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.accentChoice === accent);
      });
    }

    applyMode(savedMode);
    applyAccent(savedAccent);

    const toggleBtn = document.getElementById("theme-toggle-btn");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyMode(next);
      });
    }

    const switcher = document.getElementById("accent-switcher");
    if (switcher) {
      if (!cfg.theme.showThemeSwitcher) {
        switcher.style.display = "none";
      } else {
        switcher.querySelectorAll(".accent-dot").forEach((btn) => {
          btn.addEventListener("click", () => applyAccent(btn.dataset.accentChoice));
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // 2. HERO RENDERER & TYPING ANIMATION
  // --------------------------------------------------------------------------
  function renderHero() {
    const h = cfg.hero;
    document.getElementById("hero-badge-text").textContent = h.availabilityBadge;
    document.getElementById("hero-greeting").textContent = h.greeting;
    document.getElementById("hero-name").textContent = h.fullName;
    document.getElementById("hero-tagline").textContent = h.tagline;

    // CTAs
    const ctaWrap = document.getElementById("hero-ctas");
    ctaWrap.innerHTML = "";
    if (h.primaryCta && h.primaryCta.label) {
      const a1 = el("a", "btn btn-primary", h.primaryCta.label);
      a1.href = h.primaryCta.href;
      if (h.primaryCta.download) a1.setAttribute("download", "");
      ctaWrap.appendChild(a1);
    }
    if (h.secondaryCta && h.secondaryCta.label) {
      const a2 = el("a", "btn btn-secondary", h.secondaryCta.label);
      a2.href = h.secondaryCta.href;
      ctaWrap.appendChild(a2);
    }

    // Socials
    const socialWrap = document.getElementById("hero-socials");
    socialWrap.innerHTML = "";
    h.socials.forEach((s) => {
      const link = el("a", "social-pill");
      link.href = s.url;
      link.target = s.url.startsWith("mailto:") ? "_self" : "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", s.name);
      link.title = s.name;
      link.innerHTML = ICONS[s.icon] || ICONS.globe;
      socialWrap.appendChild(link);
    });

    // Pop-Out Circle Portrait (head rises cleanly above circle, shoulders clip inside bottom arc)
    const frame = document.getElementById("hero-visual-frame");
    frame.innerHTML = "";
    frame.appendChild(el("div", "popout-circle"));
    const clip = el("div", "popout-clip");
    if (h.profileImage) {
      const img = document.createElement("img");
      img.src = h.profileImage;
      img.alt = h.fullName;
      clip.appendChild(img);
    } else {
      const placeholder = el("div", "portrait-placeholder");
      placeholder.appendChild(el("div", "monogram-circle", h.initials || "YN"));
      clip.appendChild(placeholder);
    }
    frame.appendChild(clip);

    // Zero-dependency typed effect
    const roleEl = document.getElementById("typed-role");
    const roles = h.typedRoles && h.typedRoles.length ? h.typedRoles : ["Developer"];
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      roleEl.textContent = roles[0];
      return;
    }

    function typeTick() {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        roleEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(typeTick, 1600);
          return;
        }
        setTimeout(typeTick, 85);
      } else {
        charIdx--;
        roleEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(typeTick, 350);
          return;
        }
        setTimeout(typeTick, 45);
      }
    }
    typeTick();
  }

  // --------------------------------------------------------------------------
  // 3. ABOUT
  // --------------------------------------------------------------------------
  function renderAbout() {
    const a = cfg.about;
    renderSectionHeader("about-header", a.sectionEyebrow, a.sectionTitle);

    const visual = document.getElementById("about-visual");
    visual.innerHTML = "";
    if (a.aboutImage) {
      const img = el("img", "about-photo");
      img.src = a.aboutImage;
      img.alt = "About " + cfg.hero.fullName;
      img.loading = "lazy";
      visual.appendChild(img);
    } else {
      const card = el("div", "glass-card about-code-card");
      card.setAttribute("data-ps", "");
      const focusText = a.focus || "Web Development & AI/ML";
      const availableText = a.available !== undefined ? String(a.available) : "true";
      card.innerHTML = `
        <div class="code-dots"><span></span><span></span><span></span></div>
        <div><span class="code-key">const</span> developer = {</div>
        <div>&nbsp;&nbsp;<span class="code-key">name</span>: <span class="code-str">"${escapeHtml(cfg.hero.fullName)}"</span>,</div>
        <div>&nbsp;&nbsp;<span class="code-key">focus</span>: <span class="code-str">"${escapeHtml(focusText)}"</span>,</div>
        <div>&nbsp;&nbsp;<span class="code-key">location</span>: <span class="code-str">"${escapeHtml(cfg.contact.location)}"</span>,</div>
        <div>&nbsp;&nbsp;<span class="code-key">available</span>: <span class="code-str">${escapeHtml(availableText)}</span></div>
        <div>};</div>
      `;
      visual.appendChild(card);
    }

    const headlineEl = document.getElementById("about-headline");
    headlineEl.textContent = a.headline;
    headlineEl.setAttribute("data-ps", "");

    const pWrap = document.getElementById("about-paragraphs");
    pWrap.innerHTML = "";
    pWrap.setAttribute("data-ps", "");
    a.paragraphs.forEach((p) => pWrap.appendChild(el("p", "", p)));

    const hWrap = document.getElementById("about-highlights");
    hWrap.innerHTML = "";
    a.highlights.forEach((item) => {
      const card = el("div", "glass-card highlight-card");
      card.appendChild(el("div", "highlight-value", item.value));
      card.appendChild(el("div", "highlight-label", item.label));
      hWrap.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // 4. SKILLS
  // --------------------------------------------------------------------------
  function renderSkills() {
    const s = cfg.skills;
    renderSectionHeader("skills-header", s.sectionEyebrow, s.sectionTitle);

    const grid = document.getElementById("skills-categories");
    grid.innerHTML = "";
    s.categories.forEach((cat) => {
      const card = el("div", "glass-card skill-category-card reveal");
      card.setAttribute("data-ps", "");
      card.appendChild(el("h3", "skill-category-title", cat.title));
      const pills = el("div", "skill-pills");
      cat.items.forEach((skill) => {
        const pill = el("div", "skill-pill");
        if (skill.iconClass) {
          const icon = document.createElement("i");
          icon.className = skill.iconClass;
          icon.setAttribute("aria-hidden", "true");
          pill.appendChild(icon);
        }
        pill.appendChild(el("span", "", skill.name));
        pills.appendChild(pill);
      });
      card.appendChild(pills);
      grid.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // 5. SERVICES (Optional — skipped if section is removed from HTML/config)
  // --------------------------------------------------------------------------
  function renderServices() {
    const srv = cfg.services;
    const grid = document.getElementById("services-grid");
    if (!srv || !grid) return;
    renderSectionHeader("services-header", srv.sectionEyebrow, srv.sectionTitle);

    grid.innerHTML = "";
    srv.items.forEach((item) => {
      const card = el("article", "glass-card service-card reveal");
      const iconBox = el("div", "service-icon-box");
      iconBox.innerHTML = ICONS[item.icon] || ICONS.code;
      card.appendChild(iconBox);
      card.appendChild(el("h3", "", item.title));
      card.appendChild(el("p", "", item.description));

      if (item.highlights && item.highlights.length) {
        const ul = el("ul", "service-list");
        item.highlights.forEach((h) => ul.appendChild(el("li", "", h)));
        card.appendChild(ul);
      }
      grid.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // 6. EDUCATION
  // --------------------------------------------------------------------------
  function renderEducation() {
    const ed = cfg.education;
    renderSectionHeader("education-header", ed.sectionEyebrow, ed.sectionTitle);

    const timeline = document.getElementById("education-timeline");
    timeline.innerHTML = "";
    ed.items.forEach((item) => {
      const card = el("article", "glass-card timeline-item reveal");
      card.setAttribute("data-ps", "");
      const top = el("div", "timeline-top");
      top.appendChild(el("span", "timeline-period", item.period));
      if (item.score) top.appendChild(el("span", "timeline-score", item.score));
      card.appendChild(top);
      card.appendChild(el("h3", "timeline-degree", item.degree));
      card.appendChild(el("p", "timeline-school", item.institution));
      if (item.description) card.appendChild(el("p", "timeline-desc", item.description));
      timeline.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // 7. PROJECTS (WITH FILTERING)
  // --------------------------------------------------------------------------
  function renderProjects() {
    const pr = cfg.projects;
    renderSectionHeader("projects-header", pr.sectionEyebrow, pr.sectionTitle);

    const categories = ["All", ...new Set(pr.items.map((p) => p.category).filter(Boolean))];
    const filterWrap = document.getElementById("project-filters");
    const grid = document.getElementById("projects-grid");

    let activeCategory = "All";

    function drawProjects() {
      grid.innerHTML = "";
      const filtered =
        activeCategory === "All"
          ? pr.items
          : pr.items.filter((p) => p.category === activeCategory);

      filtered.forEach((proj) => {
        const card = el("article", "glass-card project-card");
        card.setAttribute("data-ps", "");

        const cover = el("div", "project-cover");
        if (proj.image) {
          const img = document.createElement("img");
          img.src = proj.image;
          img.alt = proj.title;
          img.loading = "lazy";
          cover.appendChild(img);
        } else {
          const ph = el("div", "project-placeholder");
          ph.appendChild(el("span", "project-category-badge", proj.category || "Project"));
          ph.appendChild(el("div", "project-placeholder-title", proj.title));
          cover.appendChild(ph);
        }
        card.appendChild(cover);

        const body = el("div", "project-body");
        body.appendChild(el("h3", "project-title", proj.title));
        body.appendChild(el("p", "project-desc", proj.description));

        if (proj.technologies && proj.technologies.length) {
          const badges = el("div", "tech-badges");
          proj.technologies.forEach((t) => badges.appendChild(el("span", "tech-badge", t)));
          body.appendChild(badges);
        }

        const actions = el("div", "project-actions");
        if (proj.liveUrl) {
          const live = el("a", "btn btn-primary btn-sm");
          live.href = proj.liveUrl;
          live.target = "_blank";
          live.rel = "noopener noreferrer";
          live.innerHTML = `${ICONS.external}<span>Live Demo</span>`;
          actions.appendChild(live);
        }
        if (proj.githubUrl) {
          const gh = el("a", "btn btn-secondary btn-sm");
          gh.href = proj.githubUrl;
          gh.target = "_blank";
          gh.rel = "noopener noreferrer";
          gh.innerHTML = `<span style="width:15px;height:15px;display:inline-flex">${ICONS.github}</span><span>Code</span>`;
          actions.appendChild(gh);
        }
        body.appendChild(actions);
        card.appendChild(body);
        grid.appendChild(card);
      });
    }

    filterWrap.innerHTML = "";
    categories.forEach((cat) => {
      const btn = el("button", `filter-btn ${cat === activeCategory ? "active" : ""}`, cat);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat === activeCategory));
      btn.addEventListener("click", () => {
        activeCategory = cat;
        filterWrap.querySelectorAll(".filter-btn").forEach((b) => {
          const isMatch = b.textContent === cat;
          b.classList.toggle("active", isMatch);
          b.setAttribute("aria-selected", String(isMatch));
        });
        drawProjects();
        if (window.ParticleScroll && window.ParticleScroll.refresh) {
          window.ParticleScroll.refresh();
        }
      });
      filterWrap.appendChild(btn);
    });

    drawProjects();

    const footerCta = document.getElementById("projects-footer-cta");
    footerCta.innerHTML = "";
    if (pr.githubProfileUrl) {
      const a = el("a", "btn btn-secondary");
      a.href = pr.githubProfileUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.innerHTML = `<span style="width:18px;height:18px;display:inline-flex">${ICONS.github}</span><span>Explore More on GitHub</span>`;
      footerCta.appendChild(a);
    }
  }

  // --------------------------------------------------------------------------
  // 8. CERTIFICATIONS + MODAL PREVIEW
  // --------------------------------------------------------------------------
  function renderCertifications() {
    const certCfg = cfg.certifications;
    renderSectionHeader("certifications-header", certCfg.sectionEyebrow, certCfg.sectionTitle);

    const grid = document.getElementById("certs-grid");
    grid.innerHTML = "";

    certCfg.items.forEach((c) => {
      const card = el("article", "glass-card cert-card reveal");
      card.setAttribute("data-ps", "");

      const top = el("div", "cert-top");
      const iconBox = el("div", "cert-icon");
      iconBox.innerHTML = ICONS.award;
      top.appendChild(iconBox);

      const meta = el("div");
      meta.appendChild(el("div", "cert-issuer", c.issuer));
      meta.appendChild(el("div", "cert-date", c.date));
      top.appendChild(meta);
      card.appendChild(top);

      card.appendChild(el("h3", "cert-title", c.title));

      if (c.description) {
        card.appendChild(el("p", "cert-desc", c.description));
      }

      if (c.credentialId) {
        card.appendChild(el("div", "cert-id-box", `ID: ${c.credentialId}`));
      }

      if (c.skills && c.skills.length) {
        const tags = el("div", "tech-badges");
        c.skills.forEach((sk) => tags.appendChild(el("span", "tech-badge", sk)));
        card.appendChild(tags);
      }

      const actions = el("div", "cert-actions");
      const previewBtn = el("button", "btn btn-primary btn-sm", "Preview");
      previewBtn.type = "button";
      previewBtn.addEventListener("click", () => openCertModal(c));
      actions.appendChild(previewBtn);

      if (c.verifyUrl) {
        const verify = el("a", "btn btn-secondary btn-sm");
        verify.href = c.verifyUrl;
        verify.target = "_blank";
        verify.rel = "noopener noreferrer";
        verify.innerHTML = `${ICONS.external}<span>Verify</span>`;
        actions.appendChild(verify);
      }

      card.appendChild(actions);
      grid.appendChild(card);
    });
  }

  function openCertModal(cert) {
    const modal = document.getElementById("cert-modal");
    document.getElementById("cert-modal-issuer").textContent = `${cert.issuer} • ${cert.date}`;
    document.getElementById("cert-modal-title").textContent = cert.title;

    const body = document.getElementById("cert-modal-body");
    body.innerHTML = "";

    if (cert.description) {
      const desc = el("p", "cert-desc", cert.description);
      desc.style.marginBottom = "14px";
      body.appendChild(desc);
    }

    if (cert.imageOrPdfUrl) {
      if (cert.imageOrPdfUrl.toLowerCase().endsWith(".pdf")) {
        const iframe = document.createElement("iframe");
        iframe.src = cert.imageOrPdfUrl;
        iframe.title = cert.title;
        body.appendChild(iframe);
      } else {
        const img = document.createElement("img");
        img.src = cert.imageOrPdfUrl;
        img.alt = cert.title;
        body.appendChild(img);
      }
    } else {
      const box = el("div", "cert-id-box");
      box.textContent = `Credential ID: ${cert.credentialId || "Not specified"} — Add an image or PDF path in data/portfolio-config.js to display the certificate preview here.`;
      body.appendChild(box);
    }

    modal.hidden = false;
  }

  function initModalEvents() {
    const modal = document.getElementById("cert-modal");
    const closeBtn = document.getElementById("cert-modal-close");
    if (!modal || !closeBtn) return;

    const closeModal = () => {
      modal.hidden = true;
    };

    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  // --------------------------------------------------------------------------
  // 9. CONTACT & FOOTER
  // --------------------------------------------------------------------------
  function renderContactAndFooter() {
    const ct = cfg.contact;
    renderSectionHeader("contact-header", ct.sectionEyebrow, ct.sectionTitle);

    const panel = document.getElementById("contact-info-panel");
    panel.innerHTML = "";
    const introEl = el("p", "contact-intro", ct.intro);
    introEl.setAttribute("data-ps", "");
    panel.appendChild(introEl);

    if (ct.email) {
      const card = el("div", "glass-card contact-detail-card");
      card.setAttribute("data-ps", "");
      const left = el("div", "contact-detail-left");
      const ic = el("div", "contact-detail-icon");
      ic.innerHTML = ICONS.email;
      left.appendChild(ic);
      const txt = el("div");
      txt.appendChild(el("div", "contact-detail-label", "Email"));
      const a = el("a", "contact-detail-value", ct.email);
      a.href = `mailto:${ct.email}`;
      txt.appendChild(a);
      left.appendChild(txt);
      card.appendChild(left);

      const copyBtn = el("button", "copy-btn", "Copy");
      copyBtn.type = "button";
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(ct.email);
          copyBtn.textContent = "Copied!";
          setTimeout(() => { copyBtn.textContent = "Copy"; }, 1800);
        } catch {
          copyBtn.textContent = ct.email;
        }
      });
      card.appendChild(copyBtn);
      panel.appendChild(card);
    }

    if (ct.phone) {
      const card = el("div", "glass-card contact-detail-card");
      const left = el("div", "contact-detail-left");
      const ic = el("div", "contact-detail-icon");
      ic.innerHTML = ICONS.phone;
      left.appendChild(ic);
      const txt = el("div");
      txt.appendChild(el("div", "contact-detail-label", "Phone"));
      const a = el("a", "contact-detail-value", ct.phone);
      a.href = `tel:${ct.phone.replace(/\s+/g, "")}`;
      txt.appendChild(a);
      left.appendChild(txt);
      card.appendChild(left);
      panel.appendChild(card);
    }

    if (ct.location) {
      const card = el("div", "glass-card contact-detail-card");
      const left = el("div", "contact-detail-left");
      const ic = el("div", "contact-detail-icon");
      ic.innerHTML = ICONS.mapPin;
      left.appendChild(ic);
      const txt = el("div");
      txt.appendChild(el("div", "contact-detail-label", "Location"));
      const a = el("a", "contact-detail-value", ct.location);
      a.href = ct.locationMapUrl || "#";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      txt.appendChild(a);
      left.appendChild(txt);
      card.appendChild(left);
      panel.appendChild(card);
    }

    // Contact Form Handler
    const form = document.getElementById("contact-form");
    form.setAttribute("data-ps", "");
    const status = document.getElementById("form-status");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);

      // Honeypot check
      if (fd.get("website_trap")) {
        form.reset();
        return;
      }

      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const subject = String(fd.get("subject") || "").trim();
      const message = String(fd.get("message") || "").trim();

      if (!name || !email || !subject || !message) {
        status.className = "form-status error";
        status.textContent = "Please fill in all required fields.";
        return;
      }

      const mode = ct.form?.mode || "mailto";

      if (mode === "web3forms" && ct.form.web3formsAccessKey) {
        status.className = "form-status";
        status.textContent = "Sending message...";
        fd.delete("website_trap");
        fd.append("access_key", ct.form.web3formsAccessKey);

        try {
          const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body: fd });
          const json = await res.json();
          if (json.success) {
            status.className = "form-status success";
            status.textContent = "Message sent successfully! Thank you for reaching out.";
            form.reset();
          } else {
            throw new Error(json.message || "Submission failed");
          }
        } catch (err) {
          status.className = "form-status error";
          status.textContent = err.message || "Unable to send message right now.";
        }
      } else if (mode === "google-sheets" && ct.form.googleScriptUrl) {
        status.className = "form-status";
        status.textContent = "Sending message...";
        fd.delete("website_trap");

        try {
          await fetch(ct.form.googleScriptUrl, { method: "POST", body: fd });
          status.className = "form-status success";
          status.textContent = "Message recorded successfully!";
          form.reset();
        } catch {
          status.className = "form-status error";
          status.textContent = "Could not reach Google Sheets endpoint.";
        }
      } else {
        const mailto = `mailto:${encodeURIComponent(ct.email)}?subject=${encodeURIComponent(
          `[Portfolio] ${subject}`
        )}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
        window.location.href = mailto;
        status.className = "form-status success";
        status.textContent = "Opening your email client with your message...";
      }
    });

    // Footer
    document.getElementById("footer-copy").textContent =
      `© ${cfg.meta.copyrightYear} ${cfg.meta.copyrightOwner}. Built with a modular portfolio template.`;

    const footerSocials = document.getElementById("footer-socials");
    footerSocials.innerHTML = "";
    cfg.hero.socials.forEach((s) => {
      const link = el("a", "social-pill");
      link.href = s.url;
      link.target = s.url.startsWith("mailto:") ? "_self" : "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", s.name);
      link.innerHTML = ICONS[s.icon] || ICONS.globe;
      footerSocials.appendChild(link);
    });
  }

  // --------------------------------------------------------------------------
  // 10. NAVIGATION, SCROLL SPY, REVEAL & BACK-TO-TOP
  // --------------------------------------------------------------------------
  function initNavigationAndScroll() {
    const navbar = document.getElementById("navbar");
    const menuBtn = document.getElementById("mobile-menu-btn");
    const navMenu = document.getElementById("nav-menu");
    const backdrop = document.getElementById("nav-backdrop");
    const scrollTopBtn = document.getElementById("scroll-top-btn");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = Array.from(document.querySelectorAll("main section[id]"));

    function setMenuOpen(open) {
      navMenu.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    }

    menuBtn.addEventListener("click", () => {
      setMenuOpen(!navMenu.classList.contains("open"));
    });
    backdrop.addEventListener("click", () => setMenuOpen(false));
    navLinks.forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));

    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    function onScroll() {
      const y = window.scrollY;
      navbar.classList.toggle("scrolled", y > 24);
      scrollTopBtn.classList.toggle("visible", y > 480);

      let currentId = sections[0]?.id || "home";
      for (const sec of sections) {
        if (y + 160 >= sec.offsetTop) {
          currentId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        const hrefId = link.getAttribute("href").replace("#", "");
        const isActive = hrefId === currentId;
        link.classList.toggle("active", isActive);
        link.setAttribute("aria-pressed", String(isActive));
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // IntersectionObserver reveal animations
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((node) => observer.observe(node));
    } else {
      reveals.forEach((node) => node.classList.add("in-view"));
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Boot
  initMetaAndTheme();
  renderHero();
  renderAbout();
  renderSkills();
  renderServices();
  renderEducation();
  renderProjects();
  renderCertifications();
  initModalEvents();
  renderContactAndFooter();
  initNavigationAndScroll();
})();
