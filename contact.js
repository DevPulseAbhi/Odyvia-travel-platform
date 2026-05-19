(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    initFaq();
    initContactForm();
  });

  function initFaq() {
    const faqList = document.getElementById("faqList");
    if (!faqList) return;

    faqList.addEventListener("click", (event) => {
      const trigger = event.target.closest(".faq-trigger");
      if (!trigger) return;

      const currentItem = trigger.closest(".faq-item");
      const isActive = currentItem.classList.contains("active");

      faqList.querySelectorAll(".faq-item").forEach((item) => {
        item.classList.remove("active");
        item.querySelector(".faq-trigger").setAttribute("aria-expanded", "false");
        item.querySelector(".faq-symbol").textContent = "+";
      });

      if (!isActive) {
        currentItem.classList.add("active");
        trigger.setAttribute("aria-expanded", "true");
        trigger.querySelector(".faq-symbol").textContent = "-";
      }
    });
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const fields = [
      { id: "fullName", message: "Please enter your full name." },
      { id: "email", message: "Please enter a valid email address." },
      { id: "message", message: "Please share a short message about your trip or question." },
    ];

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let hasError = false;
      const values = {};

      fields.forEach((field) => {
        const input = document.getElementById(field.id);
        const value = input.value.trim();
        values[field.id] = value;

        if (!value || (field.id === "email" && !isValidEmail(value)) || (field.id === "message" && value.length < 10)) {
          setError(input, field.message);
          hasError = true;
        } else {
          clearError(input);
        }
      });

      if (hasError) {
        document.getElementById("formSuccess").textContent = "";
        return;
      }

      form.reset();
      fields.forEach((field) => clearError(document.getElementById(field.id)));
      document.getElementById("formSuccess").textContent = "Thanks. Your message has been sent and our team will get back to you shortly.";
    });

    fields.forEach((field) => {
      const input = document.getElementById(field.id);
      input.addEventListener("input", () => {
        if (input.value.trim()) {
          clearError(input);
        }
      });
    });
  }

  function setError(input, message) {
    const fieldGroup = input.closest(".field-group");
    const error = document.getElementById(input.id + "Error");
    fieldGroup.classList.add("has-error");
    error.textContent = message;
  }

  function clearError(input) {
    const fieldGroup = input.closest(".field-group");
    const error = document.getElementById(input.id + "Error");
    fieldGroup.classList.remove("has-error");
    error.textContent = "";
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }
})();
