/**
 * Personal Digital CV — Interactive Controller
 * Vanilla ES6+ JavaScript: node topology canvas, cursor spotlight, navigation, filters, modal & utilities.
 */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ========================================================================
     1. Background Network Topology Canvas (Slowly Moving Nodes & Lines)
     ======================================================================== */
  function initNetworkCanvas() {
    const canvas = document.getElementById("network-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let nodes = [];
    let animationId = null;
    const pointer = { x: null, y: null, active: false };

    const createNodes = () => {
      const area = width * height;
      const targetCount = Math.max(24, Math.min(72, Math.floor(area / 22500)));
      const palette = [
        "rgba(34, 211, 238, 0.78)", // Cyan
        "rgba(168, 85, 247, 0.76)" // Purple
      ];

      nodes = Array.from({ length: targetCount }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.26,
        vy: (Math.random() - 0.5) * 0.26,
        radius: 1.4 + Math.random() * 1.7,
        color: palette[index % 3 === 0 ? 1 : 0]
      }));
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const maxDist = width < 768 ? 115 : 160;
      const pointerDist = 175;

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];

        if (!prefersReducedMotion) {
          a.x += a.vx;
          a.y += a.vy;

          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              i % 4 === 0
                ? `rgba(168, 85, 247, ${alpha.toFixed(3)})`
                : `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (pointer.active && pointer.x !== null && pointer.y !== null) {
          const pDist = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (pDist < pointerDist) {
            const alpha = (1 - pDist / pointerDist) * 0.26;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        ctx.fillStyle = a.color;
        ctx.fill();
      }
    };

    const loop = () => {
      drawFrame();
      animationId = window.requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (animationId !== null) {
        window.cancelAnimationFrame(animationId);
        animationId = null;
      }
    };

    resizeCanvas();
    drawFrame();

    if (!prefersReducedMotion) {
      loop();
    }

    if (supportsHover && !prefersReducedMotion) {
      window.addEventListener("pointermove", (event) => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.active = true;
      }, { passive: true });

      document.addEventListener("mouseleave", () => {
        pointer.active = false;
      });
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeCanvas();
        drawFrame();
      }, 180);
    });

    document.addEventListener("visibilitychange", () => {
      if (prefersReducedMotion) return;
      if (document.hidden) {
        stopLoop();
      } else if (animationId === null) {
        loop();
      }
    });
  }

  /* ========================================================================
     2. Card Cursor Spotlight Effect
     ======================================================================== */
  function initCardSpotlights() {
    if (prefersReducedMotion || !supportsHover) return;

    const cards = Array.from(document.querySelectorAll(".spotlight-card"));
    cards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
      }, { passive: true });
    });
  }

  /* ========================================================================
     3. Sticky Header, Scroll Progress, Mobile Nav & Active Link Spy
     ======================================================================== */
  function initNavigation() {
    const header = document.getElementById("site-header");
    const progressEl = document.getElementById("scroll-progress");
    const navToggle = document.getElementById("nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const backToTopBtn = document.getElementById("back-to-top");

    const closeMenu = () => {
      if (!primaryNav || !navToggle) return;
      primaryNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Buka menu navigasi");
    };

    if (navToggle && primaryNav) {
      navToggle.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
        navToggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
      });

      navLinks.forEach((link) => {
        link.addEventListener("click", () => closeMenu());
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && primaryNav.classList.contains("open")) {
          closeMenu();
          navToggle.focus();
        }
      });
    }

    const handleScroll = () => {
      const y = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      if (header) {
        header.classList.toggle("scrolled", y > 24);
      }
      if (progressEl) {
        const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (y / maxScroll) * 100)) : 0;
        progressEl.style.width = `${pct.toFixed(1)}%`;
      }
      if (backToTopBtn) {
        backToTopBtn.classList.toggle("visible", y > 360);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }

    if ("IntersectionObserver" in window && sections.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("active", isMatch);
            });
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  /* ========================================================================
     4. Scroll Reveal Animation
     ======================================================================== */
  function initScrollReveal() {
    const revealItems = Array.from(document.querySelectorAll(".reveal"));
    if (revealItems.length === 0) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     5. Skills Category Filter
     ======================================================================== */
  function initSkillFilters() {
    const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
    const skillCards = Array.from(document.querySelectorAll(".skill-card"));
    if (filterButtons.length === 0 || skillCards.length === 0) return;

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const selected = button.dataset.filter || "all";

        filterButtons.forEach((btn) => {
          const isCurrent = btn === button;
          btn.classList.toggle("active", isCurrent);
          btn.setAttribute("aria-selected", String(isCurrent));
        });

        skillCards.forEach((card) => {
          const match = selected === "all" || card.dataset.category === selected;
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  /* ========================================================================
     6. Project Detail Modal
     ======================================================================== */
  function initProjectModal() {
    const modal = document.getElementById("project-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalScope = document.getElementById("modal-scope");
    const modalDetail = document.getElementById("modal-detail");
    const modalExtLink = document.getElementById("modal-ext-link");
    const closeBtn = document.getElementById("modal-close-btn");
    const dismissBtn = document.getElementById("modal-dismiss-btn");
    const triggers = Array.from(document.querySelectorAll("[data-project-title]"));

    if (!modal || !modalTitle || !modalScope || !modalDetail || !modalExtLink) return;

    let lastFocused = null;

    const openModal = (trigger) => {
      lastFocused = trigger;
      modalTitle.textContent = trigger.dataset.projectTitle || "Detail Proyek";
      modalScope.textContent = trigger.dataset.projectScope || "";
      modalDetail.textContent = trigger.dataset.projectDetail || "";
      modalExtLink.href = trigger.dataset.projectUrl || "https://github.com/username-anda";
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    triggers.forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn));
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (dismissBtn) dismissBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* ========================================================================
     7. Copy Email, Toast Notification, Print CV & Dynamic Year
     ======================================================================== */
  function initUtilities() {
    const copyBtn = document.getElementById("copy-email-btn");
    const printBtn = document.getElementById("print-cv-btn");
    const toastEl = document.getElementById("toast");
    const yearEl = document.getElementById("current-year");
    let toastTimer = null;

    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    const showToast = (message) => {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        toastEl.hidden = true;
      }, 2800);
    };

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const emailText = copyBtn.dataset.copyEmail || "";
        if (!emailText) return;

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(emailText);
          } else {
            const tempInput = document.createElement("input");
            tempInput.value = emailText;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand("copy");
            document.body.removeChild(tempInput);
          }
          showToast(`Email disalin: ${emailText}`);
        } catch {
          showToast("Gagal menyalin otomatis. Silakan salin alamat email secara manual.");
        }
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", () => {
        window.print();
      });
    }
  }

  /* ========================================================================
     Initialize All Modules
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initNetworkCanvas();
    initCardSpotlights();
    initNavigation();
    initScrollReveal();
    initSkillFilters();
    initProjectModal();
    initUtilities();
  });
})();
