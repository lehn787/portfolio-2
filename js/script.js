/* ==========================================================================
   Personal Portfolio Script — Muhammed Lahan Kurikkal
   Pure Vanilla JavaScript (Architectural HUD, Canvas 3D Pedestal,
   Character Reveals, Scramble Labels, Rail Scrubber & Slide-Over Case Sheet)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const currentYearEl = document.getElementById("currentYear");
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------------
     2. Ink / Paper Theme Toggle
     ------------------------------------------------------------------------ */
  const themeToggleBtn = document.getElementById("themeToggle");
  const rootElement = document.documentElement;

  function loadSavedTheme() {
    try {
      const savedTheme = localStorage.getItem("portfolio_theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        rootElement.setAttribute("data-theme", savedTheme);
      }
    } catch (error) {
      // Ignore storage errors on restricted local file environments
    }
  }

  function toggleTheme() {
    const currentTheme = rootElement.getAttribute("data-theme") || "dark";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    rootElement.setAttribute("data-theme", nextTheme);

    try {
      localStorage.setItem("portfolio_theme", nextTheme);
    } catch (error) {
      // Ignore storage errors
    }
  }

  loadSavedTheme();
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", toggleTheme);
  }

  /* ------------------------------------------------------------------------
     3. Pure Vanilla JS 3D Wireframe Room & Stippled Dot-Cloud Pedestal
     ------------------------------------------------------------------------ */
  const heroCanvas = document.getElementById("heroCanvas");

  function initHeroCanvas() {
    if (!heroCanvas) return;
    const ctx = heroCanvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    // Generate deterministic Fibonacci sphere point cloud (stippled sculpture)
    const dotCount = 340;
    const spherePoints = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < dotCount; i += 1) {
      const y = 1 - (i / (dotCount - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      spherePoints.push({
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY
      });
    }

    // Orbiting monospace tech nodes around the pedestal
    const orbitNodes = [
      { label: "C", angle: 0.2, radius: 1.55, yOffset: -0.35 },
      { label: "PY", angle: 1.45, radius: 1.62, yOffset: 0.25 },
      { label: "JS", angle: 2.75, radius: 1.5, yOffset: -0.15 },
      { label: "MAKE", angle: 4.0, radius: 1.68, yOffset: 0.38 },
      { label: "SQL", angle: 5.2, radius: 1.52, yOffset: -0.45 }
    ];

    let rotY = 0.4;
    let rotX = 0.18;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let isDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;

    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = heroCanvas.clientWidth;
      height = heroCanvas.clientHeight;
      heroCanvas.width = Math.floor(width * dpr);
      heroCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Drag to orbit & pointer parallax
    heroCanvas.addEventListener("pointerdown", (event) => {
      isDragging = true;
      lastDragX = event.clientX;
      lastDragY = event.clientY;
    });

    window.addEventListener("pointermove", (event) => {
      if (isDragging) {
        const dx = event.clientX - lastDragX;
        const dy = event.clientY - lastDragY;
        rotY += dx * 0.008;
        rotX = Math.max(-0.6, Math.min(0.6, rotX + dy * 0.005));
        lastDragX = event.clientX;
        lastDragY = event.clientY;
      } else if (width > 0 && height > 0) {
        targetPointerX = (event.clientX / width - 0.5) * 0.35;
        targetPointerY = (event.clientY / height - 0.5) * 0.25;
      }
    });

    window.addEventListener("pointerup", () => {
      isDragging = false;
    });

    function projectPoint(x, y, z, scale, cx, cy) {
      const fov = 4.2;
      const depth = fov + z;
      const factor = fov / Math.max(0.8, depth);
      return {
        x: cx + x * scale * factor,
        y: cy + y * scale * factor,
        scale: factor,
        z
      };
    }

    function rotatePoint(p, ay, ax) {
      // Y rotation
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      // X rotation
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;
      return { x: x1, y: y2, z: z2 };
    }

    function drawFrame() {
      const isLight = rootElement.getAttribute("data-theme") === "light";
      const wireColor = isLight ? "rgba(12, 12, 13, 0.09)" : "rgba(236, 233, 227, 0.08)";
      const dotColor = isLight ? "12, 12, 13" : "236, 233, 227";
      const accentColor = isLight ? "#e85d00" : "#ff730f";

      ctx.clearRect(0, 0, width, height);

      // Subtle architectural perspective grid backdrop
      const isCompact = width <= 860;
      const cx = width * 0.5;
      const cy = isCompact ? height * 0.24 : height * 0.45;
      const unit = Math.min(width, height) * (isCompact ? 0.12 : 0.155);
      const canvasAlphaScale = isCompact ? 0.42 : 1;

      ctx.strokeStyle = wireColor;
      ctx.lineWidth = 1;

      const gridCols = 8;
      for (let i = -gridCols; i <= gridCols; i += 2) {
        ctx.beginPath();
        ctx.moveTo(cx + i * (unit * 0.42), cy - unit * 1.4);
        ctx.lineTo(cx + i * (unit * 1.05), cy + unit * 2.2);
        ctx.stroke();
      }
      for (let j = -2; j <= 4; j += 1) {
        const yPos = cy + j * (unit * 0.48);
        ctx.beginPath();
        ctx.moveTo(0, yPos);
        ctx.lineTo(width, yPos);
        ctx.stroke();
      }

      // Scroll influence on 3D rotation
      const scrollRatio = Math.min(1, window.scrollY / Math.max(1, height));
      const activeRotY = rotY + targetPointerX + scrollRatio * 1.4;
      const activeRotX = rotX + targetPointerY;

      // Pedestal ring under the point-cloud sphere
      ctx.beginPath();
      const ringSteps = 56;
      for (let s = 0; s <= ringSteps; s += 1) {
        const a = (s / ringSteps) * Math.PI * 2;
        const rp = rotatePoint({ x: Math.cos(a) * 1.28, y: 1.12, z: Math.sin(a) * 1.28 }, activeRotY, activeRotX);
        const proj = projectPoint(rp.x, rp.y, rp.z, unit, cx, cy);
        if (s === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      }
      ctx.strokeStyle = isLight ? "rgba(12, 12, 13, 0.22)" : "rgba(236, 233, 227, 0.22)";
      ctx.stroke();

      // Render sorted dot-cloud sphere
      const projectedDots = spherePoints.map((pt, index) => {
        const rp = rotatePoint(pt, activeRotY, activeRotX);
        const proj = projectPoint(rp.x * 0.92, rp.y * 0.92, rp.z * 0.92, unit, cx, cy);
        return { ...proj, isAccent: index % 19 === 0 };
      });

      projectedDots.sort((a, b) => b.z - a.z);

      projectedDots.forEach((dot) => {
        const alpha = Math.max(0.12, Math.min(0.88, 0.52 - dot.z * 0.35)) * canvasAlphaScale;
        const r = Math.max(1.1, dot.scale * 2.0);
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
        ctx.fillStyle = dot.isAccent
          ? (isLight ? `rgba(232, 93, 0, ${(0.88 * canvasAlphaScale).toFixed(2)})` : `rgba(255, 115, 15, ${(0.88 * canvasAlphaScale).toFixed(2)})`)
          : `rgba(${dotColor}, ${alpha.toFixed(2)})`;
        ctx.fill();
      });

      // Orbiting monospace tech nodes (spaced neatly within center stage)
      ctx.font = '600 11px "JetBrains Mono", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      orbitNodes.forEach((node) => {
        const a = node.angle + activeRotY * 0.85;
        const np = rotatePoint(
          { x: Math.cos(a) * (node.radius * 0.86), y: node.yOffset, z: Math.sin(a) * (node.radius * 0.86) },
          0,
          activeRotX * 0.5
        );
        const proj = projectPoint(np.x, np.y, np.z, unit, cx, cy);
        const alpha = Math.max(0.2, Math.min(0.85, 0.58 - proj.z * 0.25)) * canvasAlphaScale;

        ctx.fillStyle = isLight ? `rgba(243, 243, 240, ${alpha.toFixed(2)})` : `rgba(12, 12, 13, ${alpha.toFixed(2)})`;
        ctx.strokeStyle = `rgba(${dotColor}, ${(alpha * 0.45).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.fillRect(proj.x - 21, proj.y - 10, 42, 20);
        ctx.strokeRect(proj.x - 21, proj.y - 10, 42, 20);

        ctx.fillStyle = np.z < 0
          ? (isLight ? `rgba(232, 93, 0, ${alpha.toFixed(2)})` : `rgba(255, 115, 15, ${alpha.toFixed(2)})`)
          : `rgba(${dotColor}, ${alpha.toFixed(2)})`;
        ctx.fillText(node.label, proj.x, proj.y);
      });

      if (!prefersReducedMotion) {
        if (!isDragging) {
          rotY += 0.0028;
        }
        requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();
  }

  initHeroCanvas();

  /* ------------------------------------------------------------------------
     4. Per-Character Masked Rise ([data-rise]) & Monospace Scramble ([data-scramble])
     ------------------------------------------------------------------------ */
  const riseElements = document.querySelectorAll("[data-rise]");
  riseElements.forEach((el) => {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";

    const words = text.split(" ");
    let charCounter = 0;

    words.forEach((word, wIndex) => {
      const wordSpan = document.createElement("span");
      wordSpan.style.display = "inline-block";
      wordSpan.style.whiteSpace = "nowrap";

      Array.from(word).forEach((char) => {
        const mask = document.createElement("span");
        mask.className = "char-mask";

        const inner = document.createElement("span");
        inner.className = "char-inner";
        inner.textContent = char;
        inner.style.animationDelay = `${Math.min(0.65, 0.14 + charCounter * 0.024)}s`;

        mask.appendChild(inner);
        wordSpan.appendChild(mask);
        charCounter += 1;
      });

      el.appendChild(wordSpan);
      if (wIndex < words.length - 1) {
        el.appendChild(document.createTextNode(" "));
      }
    });
  });

  function runScramble(el) {
    if (prefersReducedMotion || el.dataset.scrambled === "true") return;
    el.dataset.scrambled = "true";

    const targetText = el.dataset.scramble || el.textContent;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#<>";
    let frame = 0;
    const totalFrames = 16;

    const timer = setInterval(() => {
      frame += 1;
      const resolvedCount = Math.floor((frame / totalFrames) * targetText.length);
      let output = "";

      for (let i = 0; i < targetText.length; i += 1) {
        const ch = targetText[i];
        if (ch === " " || ch === "•" || ch === "/") {
          output += ch;
        } else if (i < resolvedCount) {
          output += ch;
        } else {
          output += glyphs[Math.floor(Math.random() * glyphs.length)];
        }
      }

      el.textContent = output;
      if (frame >= totalFrames) {
        el.textContent = targetText;
        clearInterval(timer);
      }
    }, 28);
  }

  /* ------------------------------------------------------------------------
     5. Scroll Reveal Observer (Panels, Stages, Character Titles & Scrambles)
     ------------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll(".reveal, [data-rise], [data-scramble]");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;

          if (el.classList.contains("reveal")) {
            el.classList.add("visible");
          }
          if (el.hasAttribute("data-rise")) {
            el.classList.add("is-in");
          }
          if (el.hasAttribute("data-scramble")) {
            runScramble(el);
          }

          obs.unobserve(el);
        });
      },
      { threshold: 0.05 }
    );

    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => {
      el.classList.add("visible", "is-in");
    });
  }

  /* ------------------------------------------------------------------------
     6. Desktop Ring Cursor & Floating Hover Preview Card
     ------------------------------------------------------------------------ */
  const ghostCursor = document.getElementById("ghostCursor");
  const previewLayer = document.getElementById("previewLayer");
  const previewCard = document.getElementById("previewCard");
  const previewCardImg = document.getElementById("previewCardImg");
  const previewCaption = document.getElementById("previewCaption");

  if (ghostCursor && window.matchMedia("(hover: hover)").matches) {
    window.addEventListener("pointermove", (event) => {
      ghostCursor.classList.add("active");
      ghostCursor.style.left = `${event.clientX}px`;
      ghostCursor.style.top = `${event.clientY}px`;

      if (previewLayer && previewCard && previewCard.classList.contains("visible")) {
        const offsetX = Math.max(16, event.clientX - 340);
        const offsetY = Math.max(76, event.clientY - 120);
        previewLayer.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
      }
    });

    window.addEventListener("pointerdown", () => ghostCursor.classList.add("pressing"));
    window.addEventListener("pointerup", () => ghostCursor.classList.remove("pressing"));
    document.addEventListener("mouseleave", () => ghostCursor.classList.remove("active"));
  }

  document.querySelectorAll("[data-preview-img]").forEach((trigger) => {
    trigger.addEventListener("mouseenter", () => {
      if (!previewCard || !previewCardImg) return;
      previewCardImg.src = trigger.dataset.previewImg;
      previewCardImg.alt = trigger.dataset.previewCaption || "Workflow preview";
      if (previewCaption) {
        previewCaption.textContent = trigger.dataset.previewCaption || "";
      }
      previewCard.classList.add("visible");
    });

    trigger.addEventListener("mouseleave", () => {
      if (!previewCard) return;
      previewCard.classList.remove("visible");
    });
  });

  /* ------------------------------------------------------------------------
     7. Navigation Bar, Mobile Hamburger & Bottom Section Rail Scrubber
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navLinksMenu = document.getElementById("navLinks");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const railTrack = document.getElementById("railTrack");
  const railStops = document.querySelectorAll(".rail-stops .stop");
  const backToTopBtn = document.getElementById("backToTopBtn");

  function closeMobileMenu() {
    if (!hamburgerBtn || !navLinksMenu) return;
    hamburgerBtn.classList.remove("open");
    navLinksMenu.classList.remove("open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
  }

  if (hamburgerBtn && navLinksMenu) {
    hamburgerBtn.addEventListener("click", () => {
      const isOpen = navLinksMenu.classList.toggle("open");
      hamburgerBtn.classList.toggle("open", isOpen);
      hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  function scrollToTarget(selector) {
    if (!selector || !selector.startsWith("#")) return;
    const target = document.querySelector(selector);
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      closeMobileMenu();
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        event.preventDefault();
        scrollToTarget(href);
      }
    });
  });

  document.querySelectorAll(".pill-cta[href^='#'], .next-stop-link[href^='#'], .brand[href^='#']").forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToTarget(anchor.getAttribute("href"));
    });
  });

  railStops.forEach((stopBtn) => {
    stopBtn.addEventListener("click", () => {
      scrollToTarget(stopBtn.dataset.target);
    });
  });

  function updateScrollState() {
    const scrollPos = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progressPct = Math.min(100, Math.max(0, (scrollPos / maxScroll) * 100));

    // Update bottom scrubber rail knob position
    if (railTrack) {
      railTrack.style.setProperty("--rail-x", `${progressPct.toFixed(2)}%`);
    }

    // Determine active section
    let activeIndex = 0;
    const triggerOffset = scrollPos + window.innerHeight * 0.32;

    sections.forEach((sec, index) => {
      if (triggerOffset >= sec.offsetTop) {
        activeIndex = index;
      }
    });

    const activeSection = sections[activeIndex];
    const activeId = activeSection ? activeSection.id : "home";

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
    });

    railStops.forEach((stopBtn, idx) => {
      stopBtn.setAttribute("data-on", idx === activeIndex ? "true" : "false");
    });

    if (railTrack) {
      railTrack.setAttribute("aria-valuenow", String(activeIndex));
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", scrollPos > 420);
    }
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  // Interactive Scrubbing along Bottom Rail Track
  if (railTrack) {
    let draggingRail = false;

    function scrubToClientX(clientX) {
      const rect = railTrack.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: ratio * maxScroll, behavior: "auto" });
    }

    railTrack.addEventListener("pointerdown", (event) => {
      draggingRail = true;
      railTrack.setAttribute("data-drag", "true");
      scrubToClientX(event.clientX);
    });

    window.addEventListener("pointermove", (event) => {
      if (draggingRail) {
        scrubToClientX(event.clientX);
      }
    });

    window.addEventListener("pointerup", () => {
      if (draggingRail) {
        draggingRail = false;
        railTrack.removeAttribute("data-drag");
      }
    });

    railTrack.addEventListener("keydown", (event) => {
      const current = Number(railTrack.getAttribute("aria-valuenow") || 0);
      if (event.key === "ArrowRight" && current < sections.length - 1) {
        event.preventDefault();
        scrollToTarget(`#${sections[current + 1].id}`);
      } else if (event.key === "ArrowLeft" && current > 0) {
        event.preventDefault();
        scrollToTarget(`#${sections[current - 1].id}`);
      }
    });
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     8. Typing Animation in Hero Section
     ------------------------------------------------------------------------ */
  const typingElement = document.getElementById("typingText");
  const phrases = [
    "BCA 1st-Year Student",
    "Automation Workflow Builder",
    "Curious Problem Solver",
    "Continuous Learner in CS"
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function runTypingAnimation() {
    if (!typingElement) return;
    if (prefersReducedMotion) {
      typingElement.textContent = phrases[0];
      return;
    }

    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      charIndex -= 1;
      typingElement.textContent = currentPhrase.slice(0, charIndex);
    } else {
      charIndex += 1;
      typingElement.textContent = currentPhrase.slice(0, charIndex);
    }

    let delay = isDeleting ? 55 : 90;

    if (!isDeleting && charIndex === currentPhrase.length) {
      delay = 1600;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 350;
    }

    setTimeout(runTypingAnimation, delay);
  }

  runTypingAnimation();

  /* ------------------------------------------------------------------------
     9. Editable Technical Skills Section
     ------------------------------------------------------------------------ */
  const DEFAULT_SKILLS = {
    languages: {
      title: "Programming Languages",
      items: [
        { name: "C", level: 55 },
        { name: "Python", level: 50 },
        { name: "Java", level: 35 },
        { name: "JavaScript", level: 45 }
      ]
    },
    web: {
      title: "Web Development",
      items: [
        { name: "HTML", level: 70 },
        { name: "CSS", level: 60 },
        { name: "JavaScript", level: 45 }
      ]
    },
    fundamentals: {
      title: "Computer Science Fundamentals",
      items: [
        { name: "Data Structures and Algorithms", level: 35 },
        { name: "Object-Oriented Programming", level: 40 },
        { name: "Database Management Systems", level: 40 },
        { name: "Computer Networks", level: 35 },
        { name: "Operating Systems", level: 35 }
      ]
    },
    tools: {
      title: "Tools, Automation & Platforms",
      items: [
        { name: "Make.com & Webhooks", level: 60 },
        { name: "Git and GitHub", level: 50 },
        { name: "VS Code", level: 75 },
        { name: "MySQL", level: 40 },
        { name: "Linux basics", level: 35 }
      ]
    }
  };

  const skillsGrid = document.getElementById("skillsGrid");
  const toggleEditSkillsBtn = document.getElementById("toggleEditSkillsBtn");
  const resetSkillsBtn = document.getElementById("resetSkillsBtn");
  const addSkillForm = document.getElementById("addSkillForm");
  const skillCategorySelect = document.getElementById("skillCategorySelect");
  const newSkillNameInput = document.getElementById("newSkillName");
  const newSkillLevelInput = document.getElementById("newSkillLevel");
  const addSkillFeedback = document.getElementById("addSkillFeedback");

  let isEditMode = false;
  let skillsState = loadSkillsState();

  function cloneDefaultSkills() {
    return JSON.parse(JSON.stringify(DEFAULT_SKILLS));
  }

  function loadSkillsState() {
    try {
      const saved = localStorage.getItem("portfolio_skills_v1");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      // Fallback to defaults
    }
    return cloneDefaultSkills();
  }

  function saveSkillsState() {
    try {
      localStorage.setItem("portfolio_skills_v1", JSON.stringify(skillsState));
    } catch (error) {
      // Ignore storage errors
    }
  }

  function getStageLabel(level) {
    if (level >= 70) return "Comfortable";
    if (level >= 45) return "Practicing";
    return "Learning";
  }

  function renderSkills() {
    if (!skillsGrid) return;
    skillsGrid.innerHTML = "";

    Object.keys(skillsState).forEach((categoryKey) => {
      const category = skillsState[categoryKey];

      const card = document.createElement("article");
      card.className = "skill-category-card";

      const header = document.createElement("div");
      header.className = "skill-category-header";

      const title = document.createElement("h3");
      title.textContent = category.title;

      const count = document.createElement("span");
      count.className = "skill-count";
      count.textContent = `${String(category.items.length).padStart(2, "0")} ITEMS`;

      header.appendChild(title);
      header.appendChild(count);
      card.appendChild(header);

      const list = document.createElement("div");
      list.className = "skill-list";

      if (category.items.length === 0) {
        const emptyMsg = document.createElement("p");
        emptyMsg.className = "empty-skills-msg";
        emptyMsg.textContent = "No skills listed in this category yet.";
        list.appendChild(emptyMsg);
      } else {
        category.items.forEach((skill, index) => {
          const item = document.createElement("div");
          item.className = "skill-item";

          const top = document.createElement("div");
          top.className = "skill-item-top";

          const nameSpan = document.createElement("span");
          nameSpan.className = "skill-name";
          nameSpan.textContent = skill.name;

          const meta = document.createElement("div");
          meta.className = "skill-meta";

          const levelLabel = document.createElement("span");
          levelLabel.className = "skill-level-label";
          levelLabel.textContent = `${getStageLabel(skill.level)} (${skill.level}%)`;
          meta.appendChild(levelLabel);

          if (isEditMode) {
            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "remove-skill-btn";
            removeBtn.title = `Remove ${skill.name}`;
            removeBtn.setAttribute("aria-label", `Remove ${skill.name}`);
            removeBtn.textContent = "×";
            removeBtn.addEventListener("click", () => {
              skillsState[categoryKey].items.splice(index, 1);
              saveSkillsState();
              renderSkills();
            });
            meta.appendChild(removeBtn);
          }

          top.appendChild(nameSpan);
          top.appendChild(meta);

          const track = document.createElement("div");
          track.className = "progress-track";

          const fill = document.createElement("div");
          fill.className = "progress-fill";
          fill.style.width = `${skill.level}%`;

          track.appendChild(fill);
          item.appendChild(top);
          item.appendChild(track);
          list.appendChild(item);
        });
      }

      card.appendChild(list);
      skillsGrid.appendChild(card);
    });
  }

  if (toggleEditSkillsBtn) {
    toggleEditSkillsBtn.addEventListener("click", () => {
      isEditMode = !isEditMode;
      toggleEditSkillsBtn.textContent = isEditMode ? "Done Editing" : "Customize Skills";
      if (addSkillForm) addSkillForm.classList.toggle("hidden", !isEditMode);
      if (resetSkillsBtn) resetSkillsBtn.classList.toggle("hidden", !isEditMode);
      if (addSkillFeedback) addSkillFeedback.textContent = "";
      renderSkills();
    });
  }

  if (resetSkillsBtn) {
    resetSkillsBtn.addEventListener("click", () => {
      skillsState = cloneDefaultSkills();
      saveSkillsState();
      renderSkills();
      if (addSkillFeedback) {
        addSkillFeedback.textContent = "Skills reset to default list.";
      }
    });
  }

  if (addSkillForm) {
    addSkillForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const categoryKey = skillCategorySelect.value;
      const skillName = newSkillNameInput.value.trim();
      const level = Number(newSkillLevelInput.value);

      if (!skillName) {
        addSkillFeedback.textContent = "Please enter a skill name.";
        return;
      }

      if (Number.isNaN(level) || level < 10 || level > 100) {
        addSkillFeedback.textContent = "Progress must be between 10 and 100.";
        return;
      }

      skillsState[categoryKey].items.push({ name: skillName, level });
      saveSkillsState();
      renderSkills();
      newSkillNameInput.value = "";
      addSkillFeedback.textContent = `Added "${skillName}" to ${skillsState[categoryKey].title}.`;
    });
  }

  renderSkills();

  /* ------------------------------------------------------------------------
     10. Achievements Category Filter
     ------------------------------------------------------------------------ */
  const achievementFilterBtns = document.querySelectorAll("[data-achievement-filter]");
  const achievementCards = document.querySelectorAll(".achievement-card");

  achievementFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      achievementFilterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const selected = btn.getAttribute("data-achievement-filter");
      achievementCards.forEach((card) => {
        const matches = selected === "all" || card.dataset.category === selected;
        card.classList.toggle("hidden", !matches);
      });
    });
  });

  /* ------------------------------------------------------------------------
     11. Slide-Over Case Study / Proof Sheet Drawer
     ------------------------------------------------------------------------ */
  const caseDrawer = document.getElementById("previewModal");
  const caseShade = document.getElementById("caseShade");
  const modalBadge = document.getElementById("modalBadge");
  const modalTitle = document.getElementById("modalTitle");
  const modalOrg = document.getElementById("modalOrg");
  const modalDate = document.getElementById("modalDate");
  const modalStack = document.getElementById("modalStack");
  const modalVisualBox = document.getElementById("modalVisualBox");
  const modalPreviewImg = document.getElementById("modalPreviewImg");
  const modalDescription = document.getElementById("modalDescription");
  const modalFooter = document.getElementById("modalFooter");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalDoneBtn = document.getElementById("modalDoneBtn");

  const defaultModalImgSrc = modalPreviewImg ? modalPreviewImg.getAttribute("src") : "";
  const defaultModalImgAlt = modalPreviewImg ? modalPreviewImg.getAttribute("alt") : "";
  let lastFocusedElement = null;

  function openCaseDrawer({
    badge,
    title,
    org,
    date,
    stack,
    description,
    showVisual = true,
    imgSrc = "",
    imgAlt = "",
    extraButton = null
  }) {
    if (!caseDrawer) return;
    lastFocusedElement = document.activeElement;

    modalBadge.textContent = badge;
    modalTitle.textContent = title;
    if (modalOrg) modalOrg.textContent = org || "—";
    if (modalDate) modalDate.textContent = date || "—";
    if (modalStack) modalStack.textContent = stack || "—";
    modalDescription.textContent = description;

    if (modalVisualBox) {
      modalVisualBox.classList.toggle("hidden", !showVisual);
    }

    if (modalPreviewImg) {
      modalPreviewImg.src = imgSrc || defaultModalImgSrc;
      modalPreviewImg.alt = imgAlt || defaultModalImgAlt;
    }

    const existingExtra = modalFooter.querySelector(".modal-extra-action");
    if (existingExtra) {
      existingExtra.remove();
    }
    if (extraButton) {
      extraButton.classList.add("modal-extra-action");
      modalFooter.prepend(extraButton);
    }

    caseDrawer.classList.add("open");
    caseDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeCaseDrawer() {
    if (!caseDrawer) return;
    if (document.activeElement && caseDrawer.contains(document.activeElement)) {
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      } else {
        document.activeElement.blur();
      }
    }
    caseDrawer.classList.remove("open");
    caseDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeCaseDrawer);
  if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeCaseDrawer);
  if (caseShade) caseShade.addEventListener("click", closeCaseDrawer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (caseDrawer && caseDrawer.classList.contains("open")) {
        closeCaseDrawer();
      }
      closeMobileMenu();
    }
  });

  // Achievement Proof Triggers
  document.querySelectorAll(".preview-proof-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openCaseDrawer({
        badge: btn.dataset.img ? "Verified Build Proof" : "Placeholder Proof",
        title: btn.dataset.title || "Achievement Proof",
        org: btn.dataset.org || "Academic / Project Milestone",
        date: btn.dataset.date || "2026",
        stack: btn.dataset.stack || "BCA Milestone",
        description: btn.dataset.desc || "",
        showVisual: true,
        imgSrc: btn.dataset.img || "",
        imgAlt: btn.dataset.imgAlt || ""
      });
    });
  });

  // Certificate Triggers
  document.querySelectorAll(".view-cert-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openCaseDrawer({
        badge: "Certificate Placeholder",
        title: btn.dataset.title || "Certificate",
        org: btn.dataset.org || "Issuing Organization",
        date: btn.dataset.date || "Date Placeholder",
        stack: btn.dataset.stack || "Certification",
        description: btn.dataset.desc || "",
        showVisual: true
      });
    });
  });

  // Project Case Sheet Trigger
  document.querySelectorAll(".project-demo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const liLink = document.createElement("a");
      liLink.href = "https://www.linkedin.com/in/muhammedlahan";
      liLink.target = "_blank";
      liLink.rel = "noopener noreferrer";
      liLink.className = "btn-arch";
      liLink.textContent = "Open LinkedIn Profile ↗";

      openCaseDrawer({
        badge: "Case Study",
        title: btn.dataset.projectTitle || "Project Details",
        org: btn.dataset.projectRole || "Independent Build",
        date: btn.dataset.projectYear || "2026",
        stack: btn.dataset.projectStack || "",
        description: btn.dataset.projectDetails || "",
        showVisual: true,
        imgSrc: btn.dataset.projectImg || "",
        imgAlt: btn.dataset.projectImgAlt || "",
        extraButton: liLink
      });
    });
  });

  // Download Resume Button Action
  const downloadResumeBtn = document.getElementById("downloadResumeBtn");
  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener("click", () => {
      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "btn-arch";
      dlBtn.textContent = "Download Starter Resume (.txt)";

      dlBtn.addEventListener("click", () => {
        const resumeTemplate = [
          "MUHAMMED LAHAN KURIKKAL",
          "BCA 1st-Year Student | Jain University Kochi",
          "GitHub: https://github.com/lehn787",
          "LinkedIn: https://www.linkedin.com/in/muhammedlahan",
          "Email: [Replace with your email]",
          "",
          "SUMMARY",
          "Enthusiastic 1st-Year BCA student passionate about programming, automation workflows,",
          "problem-solving, and building practical solutions using code, APIs, and structured data.",
          "",
          "EDUCATION",
          "- Bachelor of Computer Applications (BCA) - First Year",
          "  Jain University Kochi (Expected Graduation: 2029)",
          "- Higher Secondary Education (Class XII) - [School Name Placeholder]",
          "",
          "PROJECTS",
          "- Gym Reception Automation Workflow (Make.com, Tally Forms, Google Sheets, Webhooks, APIs, JSON)",
          "  Automated gym member onboarding using QR-linked Tally forms and structured Google Sheets records.",
          "",
          "SKILLS",
          "- Languages: C, Python, JavaScript",
          "- Web: HTML5, CSS3",
          "- Tools & Platforms: Make.com, VS Code, Git & GitHub, MySQL"
        ].join("\n");

        const blob = new Blob([resumeTemplate], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const tempLink = document.createElement("a");
        tempLink.href = url;
        tempLink.download = "Muhammed_Lahan_Kurikkal_Resume_Template.txt";
        document.body.appendChild(tempLink);
        tempLink.click();
        tempLink.remove();
        URL.revokeObjectURL(url);
      });

      openCaseDrawer({
        badge: "Resume Placeholder",
        title: "Muhammed Lahan Kurikkal — Resume",
        org: "BCA 1st-Year Student • Jain University Kochi",
        date: "2026",
        stack: "C, Python, HTML/CSS/JS, Make.com Automation",
        description:
          "Download the starter resume template below, or replace this action with a direct link to your formatted PDF resume once ready.",
        showVisual: false,
        extraButton: dlBtn
      });
    });
  }

  /* ------------------------------------------------------------------------
     12. Contact Form Validation (Honest Static Frontend Handling)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  const nameInput = document.getElementById("contactName");
  const emailInput = document.getElementById("contactEmail");
  const subjectInput = document.getElementById("contactSubject");
  const messageInput = document.getElementById("contactMessage");

  const nameError = document.getElementById("nameError");
  const emailError = document.getElementById("emailError");
  const subjectError = document.getElementById("subjectError");
  const messageError = document.getElementById("messageError");
  const formStatus = document.getElementById("formStatus");

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function clearFormErrors() {
    nameError.textContent = "";
    emailError.textContent = "";
    subjectError.textContent = "";
    messageError.textContent = "";
    formStatus.textContent = "";
    formStatus.className = "form-status";
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearFormErrors();

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const subjectVal = subjectInput.value.trim();
      const messageVal = messageInput.value.trim();

      let isValid = true;

      if (nameVal.length < 2) {
        nameError.textContent = "Please enter your name (at least 2 characters).";
        isValid = false;
      }

      if (!isValidEmail(emailVal)) {
        emailError.textContent = "Please enter a valid email address.";
        isValid = false;
      }

      if (subjectVal.length < 3) {
        subjectError.textContent = "Please enter a brief subject (at least 3 characters).";
        isValid = false;
      }

      if (messageVal.length < 10) {
        messageError.textContent = "Please write a message of at least 10 characters.";
        isValid = false;
      }

      if (!isValid) return;

      formStatus.classList.add("success");
      const summaryText = document.createElement("p");
      summaryText.textContent =
        "Validation passed! Because this is a pure frontend site with no backend server, your message was not transmitted automatically.";

      const mailtoLink = document.createElement("a");
      mailtoLink.className = "mono-link";
      mailtoLink.style.display = "inline-block";
      mailtoLink.style.marginTop = "8px";
      mailtoLink.href = `mailto:your.email@example.com?subject=${encodeURIComponent(
        subjectVal
      )}&body=${encodeURIComponent(
        `From: ${nameVal} (${emailVal})\n\n${messageVal}`
      )}`;
      mailtoLink.textContent = "Open prepared draft in your email app →";

      formStatus.appendChild(summaryText);
      formStatus.appendChild(mailtoLink);
    });
  }
});
