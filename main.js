/* ============================================
   KPS INTERIORS — Interactions
   ============================================ */
(function () {
  "use strict";

  /* ---- Intro overlay (home only) ---- */
  const intro = document.querySelector(".intro-overlay");
  if (intro) {
    window.addEventListener("load", () => {
      setTimeout(() => intro.classList.add("done"), 1500);
    });
    // Safety: remove after max time
    setTimeout(() => intro.classList.add("done"), 2600);
  }

  /* ---- Header scroll state ---- */
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 40);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- Mobile nav ---- */
  const toggle = document.querySelector(".nav-toggle");
  const body = document.body;
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav-links a").forEach((a) =>
      a.addEventListener("click", () => body.classList.remove("nav-open"))
    );
  }

  /* ---- Scroll reveal ---- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((r) => io.observe(r));
  } else {
    reveals.forEach((r) => r.classList.add("in"));
  }

  /* ---- Animated counters ---- */
  const counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    const animate = (el) => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const dur = 1600;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.floor(eased * target);
        el.textContent = val.toLocaleString("en-IN") + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString("en-IN") + suffix;
      };
      requestAnimationFrame(tick);
    };
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            animate(e.target);
            cio.unobserve(e.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => cio.observe(c));
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll(".faq-q").forEach((q) => {
    q.addEventListener("click", () => {
      const item = q.closest(".faq-item");
      const ans = item.querySelector(".faq-a");
      const isOpen = item.classList.contains("open");
      // close siblings
      item.parentElement.querySelectorAll(".faq-item.open").forEach((o) => {
        if (o !== item) {
          o.classList.remove("open");
          o.querySelector(".faq-a").style.maxHeight = null;
          o.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        }
      });
      item.classList.toggle("open");
      q.setAttribute("aria-expanded", !isOpen ? "true" : "false");
      ans.style.maxHeight = !isOpen ? ans.scrollHeight + "px" : null;
    });
  });

  /* ---- Lightbox (gallery) ---- */
  const lightbox = document.querySelector(".lightbox");
  if (lightbox) {
    const lbImg = lightbox.querySelector("img");
    document.querySelectorAll("[data-lightbox]").forEach((item) => {
      item.addEventListener("click", () => {
        const img = item.querySelector("img");
        if (img) {
          lbImg.src = img.src;
          lbImg.alt = img.alt;
          lightbox.classList.add("open");
          body.style.overflow = "hidden";
        }
      });
    });
    const close = () => {
      lightbox.classList.remove("open");
      body.style.overflow = "";
    };
    lightbox.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  /* ---- Form validation ---- */
  const form = document.querySelector("#contactForm");
  if (form) {
    const showError = (field, msg) => {
      field.classList.add("has-error");
      const el = field.querySelector(".error-msg");
      if (el) el.textContent = msg;
    };
    const clearError = (field) => {
      field.classList.remove("has-error");
      const el = field.querySelector(".error-msg");
      if (el) el.textContent = "";
    };
    const validators = {
      fullName: (v) => (v.trim().length >= 2 ? "" : "Please enter your full name"),
      phone: (v) =>
        /^[+]?[\d\s-]{8,15}$/.test(v.trim()) ? "" : "Enter a valid phone number",
      email: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email address",
      propertyType: (v) => (v ? "" : "Please select a property type"),
      service: (v) => (v ? "" : "Please select a service"),
      budget: (v) => (v ? "" : "Please select a budget range"),
      message: (v) => (v.trim().length >= 10 ? "" : "Tell us a little more (min 10 characters)"),
    };

    const validateField = (input) => {
      const name = input.name;
      if (!validators[name]) return true;
      const field = input.closest(".field");
      const err = validators[name](input.value);
      if (err) {
        showError(field, err);
        return false;
      }
      clearError(field);
      return true;
    };

    form.querySelectorAll("input, select, textarea").forEach((input) => {
      input.addEventListener("blur", () => validateField(input));
      input.addEventListener("input", () => {
        if (input.closest(".field").classList.contains("has-error")) validateField(input);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll("input, select, textarea").forEach((input) => {
        if (!validateField(input)) ok = false;
      });
      if (ok) {
        const success = form.querySelector(".form-success");
        if (success) {
          success.classList.add("show");
          success.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        form.reset();
        setTimeout(() => success && success.classList.remove("show"), 6000);
      } else {
        const firstErr = form.querySelector(".field.has-error");
        if (firstErr) firstErr.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  /* ---- Legal TOC scroll-spy ---- */
  const tocLinks = document.querySelectorAll(".legal-toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const sections = [...tocLinks].map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const id = e.target.id;
            tocLinks.forEach((a) =>
              a.classList.toggle("active", a.getAttribute("href") === "#" + id)
            );
          }
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---- Footer year ---- */
  const yearEl = document.querySelector("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
