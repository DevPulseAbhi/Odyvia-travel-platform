(function () {
  "use strict";

  const STORAGE_KEYS = {
    users: "odyviaUsers",
    currentUser: "odyviaCurrentUser",
    bookingIntent: "odyviaBookingIntent",
  };

  const destinationCategories = {
    lakshadweep: ["beaches", "nature"],
    manali: ["mountains", "nature"],
    goa: ["beaches", "cities"],
    bali: ["beaches", "nature"],
    paris: ["cities"],
    maldives: ["beaches", "nature"],
    ladakh: ["mountains", "nature"],
    rishikesh: ["mountains", "nature"],
  };

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  document.addEventListener("DOMContentLoaded", () => {
    injectSupportStyles();
    initMobileNav();
    initPageNavigation();
    initDestinationCards();
    initCategoryFilters();
    if (document.body?.dataset.firebaseAuth !== "true") {
      initAuthForms();
      initSocialButtons();
    }
    initPasswordToggles();
    initRevealEffects();
  });

  function injectSupportStyles() {
    if ($("#odyvia-js-styles")) return;

    const style = document.createElement("style");
    style.id = "odyvia-js-styles";
    style.textContent = `
      .odyvia-toast-wrap {
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 1000;
        display: grid;
        gap: 10px;
        max-width: min(360px, calc(100vw - 32px));
      }

      .odyvia-toast {
        padding: 14px 16px;
        border-radius: 10px;
        background: #102a43;
        color: #ffffff;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.25);
        font: 500 14px/1.45 "Poppins", Arial, sans-serif;
        opacity: 0;
        transform: translateY(12px);
        transition: opacity 0.25s ease, transform 0.25s ease;
      }

      .odyvia-toast.is-visible {
        opacity: 1;
        transform: translateY(0);
      }

      .odyvia-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 999;
        display: grid;
        place-items: center;
        padding: 20px;
        background: rgba(5, 15, 25, 0.62);
      }

      .odyvia-modal {
        width: min(430px, 100%);
        border-radius: 12px;
        background: #ffffff;
        color: #16324f;
        box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35);
        overflow: hidden;
        font-family: "Poppins", Arial, sans-serif;
      }

      .odyvia-modal-header,
      .odyvia-modal-body {
        padding: 22px;
      }

      .odyvia-modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        background: #eaf6fb;
      }

      .odyvia-modal-title {
        margin: 0;
        font-size: 22px;
        line-height: 1.2;
      }

      .odyvia-modal-close {
        width: 34px;
        height: 34px;
        border: 0;
        border-radius: 50%;
        background: #ffffff;
        color: #16324f;
        cursor: pointer;
        font-size: 22px;
        line-height: 1;
      }

      .odyvia-modal-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        margin-top: 18px;
      }

      .odyvia-action,
      .odyvia-secondary {
        border: 0;
        border-radius: 8px;
        padding: 11px 16px;
        font-weight: 700;
        cursor: pointer;
      }

      .odyvia-action {
        background: #0f4c6b;
        color: #ffffff;
      }

      .odyvia-secondary {
        background: #eef2f5;
        color: #16324f;
      }

      .input-box.has-error input {
        border-bottom-color: #ff8a8a !important;
      }

      .odyvia-field-error {
        display: block;
        margin-top: 6px;
        color: #ffb3b3;
        font-size: 11px;
      }

      .odyvia-form-note {
        margin-top: 12px;
        border-radius: 8px;
        padding: 10px 12px;
        background: rgba(79, 195, 247, 0.14);
        color: #d9f4ff;
        font-size: 12px;
        line-height: 1.45;
      }

      .odyvia-password-toggle {
        position: absolute;
        right: 0;
        top: 8px;
        border: 0;
        background: transparent;
        color: #4fc3f7;
        cursor: pointer;
        font-size: 12px;
        font-weight: 700;
      }

      .input-box input[type="password"],
      .input-box input[type="text"] {
        padding-right: 48px;
      }

      .category.is-active {
        transform: translateY(-5px);
      }

      .category.is-active p,
      .category.is-active .icon {
        color: #0f4c6b;
      }

      .card.is-hidden {
        display: none;
      }

      .odyvia-empty-state {
        grid-column: 1 / -1;
        padding: 28px;
        border-radius: 12px;
        background: #ffffff;
        color: #555555;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.12);
      }

      .odyvia-reveal {
        opacity: 0;
        transform: translate3d(0, 24px, 0);
        transition:
          opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1),
          transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
        transition-delay: var(--odyvia-reveal-delay, 0ms);
        will-change: opacity, transform;
      }

      .odyvia-reveal.is-visible {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }

      @media (prefers-reduced-motion: reduce) {
        .odyvia-reveal {
          opacity: 1;
          transform: none;
          transition: none;
        }
      }

      body.nav-open {
        overflow: hidden;
      }
    `;

    document.head.appendChild(style);
  }

  function initMobileNav() {
    const navs = $$(".navbar, .booking-nav, .contact-nav");
    if (!navs.length) return;

    navs.forEach((nav) => {
      const toggle = $(".nav-toggle", nav);
      const menu = $(".nav-menu", nav);
      if (!toggle || !menu) return;

      const closeMenu = () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("nav-open");
      };

      toggle.addEventListener("click", () => {
        const willOpen = !nav.classList.contains("is-open");
        nav.classList.toggle("is-open", willOpen);
        toggle.setAttribute("aria-expanded", String(willOpen));
        document.body.classList.toggle("nav-open", willOpen && window.innerWidth <= 768);
      });

      $$("a", menu).forEach((link) => {
        link.addEventListener("click", () => {
          if (window.innerWidth <= 768) closeMenu();
        });
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
          closeMenu();
        }
      });
    });
  }

  function initPageNavigation() {
    const scrollMap = {
      destinations: ".cards-section",
      categories: ".categories",
      contact: ".footer",
      support: ".footer",
      faqs: ".footer",
      blog: ".cards-section",
      "travel guides": ".cards-section",
    };

    $(".explore-btn")?.addEventListener("click", () => scrollToSelector(".cards-section"));
    $(".cta-btn")?.addEventListener("click", () => scrollToSelector(".cards-section"));

    $$(".first li, .footer a").forEach((item) => {
      const label = item.textContent.trim().toLowerCase();
      const selector = scrollMap[label];

      if (!selector) return;

      item.addEventListener("click", (event) => {
        const link = event.target.closest("a");
        if (link && link.getAttribute("href") !== "#") return;

        event.preventDefault();
        scrollToSelector(selector);
      });
    });
  }

  function initDestinationCards() {
    const cards = $$(".card");
    if (!cards.length) return;

    cards.forEach((card) => {
      const title = $("h3", card)?.textContent.trim() || "this destination";
      const key = normalizeKey(title);
      const button = $(".btn", card);

      card.dataset.destination = title;
      card.dataset.categories = (destinationCategories[key] || []).join(",");

      button?.addEventListener("click", (event) => {
        if (button.getAttribute("href")?.includes("booking.html")) {
          localStorage.setItem(
            STORAGE_KEYS.bookingIntent,
            JSON.stringify({ destination: title, savedAt: new Date().toISOString() })
          );
          return;
        }

        event.preventDefault();
        openBookingModal(title);
      });
    });
  }

  function initCategoryFilters() {
    const categories = $$(".category");
    const cards = $$(".card");
    if (!categories.length || !cards.length) return;

    categories.forEach((category) => {
      category.setAttribute("role", "button");
      category.setAttribute("tabindex", "0");

      const activate = () => {
        const filter = ($("p", category)?.textContent || category.textContent).trim().toLowerCase();
        const alreadyActive = category.classList.contains("is-active");

        categories.forEach((item) => item.classList.remove("is-active"));
        filterCards(alreadyActive ? "" : filter);

        if (!alreadyActive) category.classList.add("is-active");
      };

      category.addEventListener("click", activate);
      category.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate();
        }
      });
    });
  }

  function filterCards(filter) {
    const grid = $(".cards-grid");
    const cards = $$(".card");
    let visibleCount = 0;

    cards.forEach((card) => {
      const categories = card.dataset.categories.split(",");
      const isVisible = !filter || categories.includes(filter);
      card.classList.toggle("is-hidden", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    let emptyState = $(".odyvia-empty-state", grid);

    if (!visibleCount && grid) {
      if (!emptyState) {
        emptyState = document.createElement("div");
        emptyState.className = "odyvia-empty-state";
        grid.appendChild(emptyState);
      }

      emptyState.textContent = "No destinations found for this category yet.";
    } else {
      emptyState?.remove();
    }

    scrollToSelector(".cards-section");
  }

  function initAuthForms() {
    $$("form").forEach((form) => {
      if ($(".social-login", form)) {
        setupLoginForm(form);
      } else if ($(".hint", form)) {
        setupSignupForm(form);
      } else if ($(".back-login", form)) {
        setupForgotForm(form);
      }
    });
  }

  function setupLoginForm(form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearFormState(form);

      const email = getInputByType(form, "email");
      const password = getInputByType(form, "password");
      let isValid = true;

      if (!isValidEmail(email.value)) {
        showFieldError(email, "Enter a valid email address.");
        isValid = false;
      }

      if (password.value.trim().length < 6) {
        showFieldError(password, "Password must be at least 6 characters.");
        isValid = false;
      }

      if (!isValid) return;

      const users = readJson(STORAGE_KEYS.users, []);
      const savedUser = users.find((user) => user.email === email.value.trim().toLowerCase());
      const currentUser = savedUser || buildLocalUser("Traveler", email.value.trim().toLowerCase());

      localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
      showFormNote(form, `Welcome back, ${currentUser.name}. Login is validated for this static demo.`);
      showToast("Login details look good. Connect a backend next for real authentication.");
    });
  }

  function setupSignupForm(form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearFormState(form);

      const inputs = $$("input", form);
      const fullName = inputs[0];
      const email = getInputByType(form, "email");
      const password = inputs[2];
      const confirmPassword = inputs[3];
      let isValid = true;

      if (fullName.value.trim().length < 2) {
        showFieldError(fullName, "Enter your full name.");
        isValid = false;
      }

      if (!isValidEmail(email.value)) {
        showFieldError(email, "Enter a valid email address.");
        isValid = false;
      }

      if (password.value.length < 6) {
        showFieldError(password, "Use at least 6 characters.");
        isValid = false;
      }

      if (confirmPassword.value !== password.value) {
        showFieldError(confirmPassword, "Passwords do not match.");
        isValid = false;
      }

      if (!isValid) return;

      const users = readJson(STORAGE_KEYS.users, []);
      const user = buildLocalUser(fullName.value.trim(), email.value.trim().toLowerCase());
      const nextUsers = users.filter((savedUser) => savedUser.email !== user.email).concat(user);

      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(nextUsers));
      localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
      form.reset();
      showFormNote(form, "Account saved for this browser demo. You can now use the login page.");
      showToast("Account created locally for the Odyvia demo.");
    });
  }

  function setupForgotForm(form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearFormState(form);

      const email = getInputByType(form, "email");

      if (!isValidEmail(email.value)) {
        showFieldError(email, "Enter a valid email address.");
        return;
      }

      showFormNote(form, "Reset request prepared. Add an email service when the backend is ready.");
      showToast("Password reset email is ready for backend integration.");
      form.reset();
    });
  }

  function initPasswordToggles() {
    $$('input[type="password"]').forEach((input) => {
      const inputBox = input.closest(".input-box");
      if (!inputBox || $(".odyvia-password-toggle", inputBox)) return;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "odyvia-password-toggle";
      button.textContent = "Show";
      button.setAttribute("aria-label", "Show password");

      button.addEventListener("click", () => {
        const isPassword = input.type === "password";
        input.type = isPassword ? "text" : "password";
        button.textContent = isPassword ? "Hide" : "Show";
        button.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
      });

      inputBox.appendChild(button);
    });
  }

  function initSocialButtons() {
    $$(".social-login button").forEach((button) => {
      button.type = "button";
      button.addEventListener("click", () => {
        const provider = button.classList.contains("apple") ? "Apple" : "Google";
        showToast(`${provider} login needs OAuth setup before it can sign users in.`);
      });
    });
  }

  function initRevealEffects() {
    const selectors = [
      ".cards-section",
      ".categories",
      ".testimonials",
      ".cta",
      ".about-split",
      ".why-odyvia",
      ".contact-main",
      ".faq-section",
      ".trust-strip",
      ".booking-form-shell",
      ".quick-info",
      ".overview-section",
      ".package-section",
      ".included-section",
      ".itinerary-section",
      ".reviews-section",
      ".final-cta",
      ".profile-shell",
      ".trips-section",
      ".selected-package-card",
      ".booking-form-card",
      ".trip-summary-card",
      ".profile-card",
      ".contact-card",
      ".faq-item",
      ".trust-item",
      ".package-card",
      ".included-item",
      ".review-card",
      ".accordion-item",
      ".trip-card",
      ".empty-state",
      ".card",
      ".category",
      ".testimonial-card",
      ".why-card",
      ".about-text",
      ".about-image",
      ".hero-panel",
      ".section-intro",
      ".section-heading",
      ".section-title",
      ".hero-copy h1",
      ".hero-copy p",
      ".hero-copy .hero-actions",
      ".hero-content .eyebrow",
      ".hero-content .section-label",
      ".spotlight-copy",
      ".info-item",
      ".traveler-card",
      ".field-grid",
      ".counter-card",
      ".trip-detail-block",
      ".traveler-detail-card"
    ];

    const elements = Array.from(new Set($$(selectors.join(", ")))).filter((element) => {
      if (!element || element.classList.contains("odyvia-reveal")) return false;
      if (element.closest(".booking-header, .footer")) return false;
      return true;
    });

    if (!elements.length || !("IntersectionObserver" in window)) return;

    const staggerGroups = [
      ".cards-grid",
      ".category-row",
      ".testimonial-grid",
      ".why-grid",
      ".info-list",
      ".trust-strip",
      ".package-grid",
      ".included-grid",
      ".review-grid",
      ".accordion",
      ".traveler-list",
      ".trip-grid",
      ".section-intro",
      ".section-heading"
    ];

    elements.forEach((element) => {
      const staggerParent = element.closest(staggerGroups.join(", "));
      if (staggerParent) {
        const siblings = Array.from(staggerParent.children).filter((child) => child.matches(selectors.join(", ")) || child.querySelector(selectors.join(", ")));
        const index = Math.max(0, siblings.indexOf(element));
        element.style.setProperty("--odyvia-reveal-delay", `${Math.min(index * 90, 360)}ms`);
      } else {
        element.style.setProperty("--odyvia-reveal-delay", "0ms");
      }

      element.classList.add("odyvia-reveal");
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -10% 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));
  }

  function openBookingModal(destination) {
    $(".odyvia-modal-backdrop")?.remove();

    const backdrop = document.createElement("div");
    backdrop.className = "odyvia-modal-backdrop";
    backdrop.innerHTML = `
      <div class="odyvia-modal" role="dialog" aria-modal="true" aria-labelledby="odyvia-modal-title">
        <div class="odyvia-modal-header">
          <h2 class="odyvia-modal-title" id="odyvia-modal-title">${escapeHtml(destination)}</h2>
          <button class="odyvia-modal-close" type="button" aria-label="Close booking dialog">&times;</button>
        </div>
        <div class="odyvia-modal-body">
          <p>Save this trip as your current booking interest. A real checkout or enquiry form can be connected when the backend is ready.</p>
          <div class="odyvia-modal-actions">
            <button class="odyvia-action" type="button">Save Interest</button>
            <button class="odyvia-secondary" type="button">Keep Browsing</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    let closeOnEscape;
    const close = () => {
      backdrop.remove();
      if (closeOnEscape) document.removeEventListener("keydown", closeOnEscape);
    };

    $(".odyvia-modal-close", backdrop).addEventListener("click", close);
    $(".odyvia-secondary", backdrop).addEventListener("click", close);
    $(".odyvia-action", backdrop).addEventListener("click", () => {
      localStorage.setItem(
        STORAGE_KEYS.bookingIntent,
        JSON.stringify({ destination, savedAt: new Date().toISOString() })
      );
      close();
      showToast(`${destination} saved as your trip interest.`);
    });

    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) close();
    });

    closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      close();
    };

    document.addEventListener("keydown", closeOnEscape);
  }

  function scrollToSelector(selector) {
    const target = $(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showToast(message) {
    let wrap = $(".odyvia-toast-wrap");

    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "odyvia-toast-wrap";
      document.body.appendChild(wrap);
    }

    const toast = document.createElement("div");
    toast.className = "odyvia-toast";
    toast.textContent = message;
    wrap.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("is-visible"));

    window.setTimeout(() => {
      toast.classList.remove("is-visible");
      window.setTimeout(() => toast.remove(), 250);
    }, 3600);
  }

  function showFieldError(input, message) {
    const inputBox = input.closest(".input-box");
    if (!inputBox) return;

    inputBox.classList.add("has-error");

    const error = document.createElement("span");
    error.className = "odyvia-field-error";
    error.textContent = message;
    inputBox.appendChild(error);
  }

  function clearFormState(form) {
    $$(".odyvia-field-error", form).forEach((error) => error.remove());
    $$(".has-error", form).forEach((field) => field.classList.remove("has-error"));
    $(".odyvia-form-note", form)?.remove();
  }

  function showFormNote(form, message) {
    $(".odyvia-form-note", form)?.remove();

    const note = document.createElement("p");
    note.className = "odyvia-form-note";
    note.textContent = message;
    form.appendChild(note);
  }

  function getInputByType(form, type) {
    return $(`input[type="${type}"]`, form);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function normalizeKey(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
  }

  function buildLocalUser(name, email) {
    return {
      uid: `odyvia-${normalizeKey(email)}`,
      name,
      email,
      memberSince: 2026,
      createdAt: new Date().toISOString(),
    };
  }

  function readJson(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[char];
    });
  }
})();



