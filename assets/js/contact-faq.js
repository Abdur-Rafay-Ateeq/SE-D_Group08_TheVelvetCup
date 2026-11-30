document.addEventListener("DOMContentLoaded", () => {
  const MAX_MESSAGE_LENGTH = 500;
  const STORAGE_KEY = "velvetCupContactSubmissions";
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Contact Form Elements
  const contactForm = document.getElementById("contact-form");
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const subjectSelect = document.getElementById("contact-subject");
  const messageTextarea = document.getElementById("contact-message");
  const charCounter = document.getElementById("message-char-count");
  const successBanner = document.getElementById("contact-success-banner");
  const refIdBadge = document.getElementById("contact-ref-id");

  const errorElements = {
    name: document.getElementById("error-name"),
    email: document.getElementById("error-email"),
    subject: document.getElementById("error-subject"),
    message: document.getElementById("error-message")
  };

  function updateCharacterCounter() {
    if (!messageTextarea || !charCounter) return;
    const currentLength = messageTextarea.value.length;
    charCounter.textContent = `${currentLength} / ${MAX_MESSAGE_LENGTH}`;
    charCounter.classList.toggle("is-near-limit", currentLength >= 420 && currentLength < MAX_MESSAGE_LENGTH);
    charCounter.classList.toggle("is-at-limit", currentLength >= MAX_MESSAGE_LENGTH);
  }

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      inputEl.classList.add("is-invalid");
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      inputEl.classList.remove("is-invalid");
      inputEl.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  }

  function generateReferenceId() {
    const randomFourDigits = Math.floor(1000 + Math.random() * 9000);
    return `VC-2026-${randomFourDigits}`;
  }

  function saveSubmissionToStorage(entry) {
    try {
      const existingRaw = window.localStorage.getItem(STORAGE_KEY);
      const existingList = existingRaw ? JSON.parse(existingRaw) : [];
      const submissions = Array.isArray(existingList) ? existingList : [];
      submissions.push(entry);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    } catch (err) {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }

  function validateForm() {
    let isValid = true;

    const nameValue = nameInput ? nameInput.value.trim() : "";
    if (!nameValue) {
      setFieldError(nameInput, errorElements.name, "Please enter your full name.");
      isValid = false;
    } else if (nameValue.length < 2) {
      setFieldError(nameInput, errorElements.name, "Name must be at least 2 characters.");
      isValid = false;
    } else {
      setFieldError(nameInput, errorElements.name, "");
    }

    const emailValue = emailInput ? emailInput.value.trim() : "";
    if (!emailValue) {
      setFieldError(emailInput, errorElements.email, "Please enter your email address.");
      isValid = false;
    } else if (!EMAIL_PATTERN.test(emailValue)) {
      setFieldError(emailInput, errorElements.email, "Please enter a valid email address (e.g., name@domain.com).");
      isValid = false;
    } else {
      setFieldError(emailInput, errorElements.email, "");
    }

    const subjectValue = subjectSelect ? subjectSelect.value.trim() : "";
    if (!subjectValue) {
      setFieldError(subjectSelect, errorElements.subject, "Please choose a subject.");
      isValid = false;
    } else {
      setFieldError(subjectSelect, errorElements.subject, "");
    }

    const messageValue = messageTextarea ? messageTextarea.value.trim() : "";
    if (!messageValue) {
      setFieldError(messageTextarea, errorElements.message, "Please enter your message.");
      isValid = false;
    } else if (messageValue.length > MAX_MESSAGE_LENGTH) {
      setFieldError(messageTextarea, errorElements.message, `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
      isValid = false;
    } else {
      setFieldError(messageTextarea, errorElements.message, "");
    }

    return isValid;
  }

  if (messageTextarea) {
    messageTextarea.addEventListener("input", () => {
      updateCharacterCounter();
      if (messageTextarea.value.trim()) {
        setFieldError(messageTextarea, errorElements.message, "");
      }
    });
    updateCharacterCounter();
  }

  if (nameInput) {
    nameInput.addEventListener("input", () => {
      if (nameInput.value.trim().length >= 2) {
        setFieldError(nameInput, errorElements.name, "");
      }
    });
  }

  if (emailInput) {
    emailInput.addEventListener("input", () => {
      if (EMAIL_PATTERN.test(emailInput.value.trim())) {
        setFieldError(emailInput, errorElements.email, "");
      }
    });
  }

  if (subjectSelect) {
    subjectSelect.addEventListener("change", () => {
      if (subjectSelect.value.trim()) {
        setFieldError(subjectSelect, errorElements.subject, "");
      }
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (successBanner) {
        successBanner.classList.add("d-none");
      }

      if (!validateForm()) {
        return;
      }

      const referenceId = generateReferenceId();
      const submission = {
        referenceId,
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        subject: subjectSelect.value.trim(),
        message: messageTextarea.value.trim(),
        submittedAt: new Date().toISOString()
      };

      saveSubmissionToStorage(submission);

      if (refIdBadge) {
        refIdBadge.textContent = referenceId;
      }
      if (successBanner) {
        successBanner.classList.remove("d-none");
      }

      contactForm.reset();
      updateCharacterCounter();
    });
  }

  // FAQ Accordion & Live Search
  const faqSearchInput = document.getElementById("faq-search-input");
  const faqAccordion = document.getElementById("faq-accordion");
  const faqEmptyState = document.getElementById("faq-empty-state");
  const faqItems = faqAccordion ? Array.from(faqAccordion.querySelectorAll(".faq-item")) : [];

  function toggleFaqItem(targetItem) {
    const trigger = targetItem.querySelector(".faq-trigger");
    if (!trigger) return;

    const willOpen = !targetItem.classList.contains("is-open");

    faqItems.forEach((item) => {
      const btn = item.querySelector(".faq-trigger");
      if (item === targetItem && willOpen) {
        item.classList.add("is-open");
        if (btn) btn.setAttribute("aria-expanded", "true");
      } else {
        item.classList.remove("is-open");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (trigger) {
      trigger.addEventListener("click", () => toggleFaqItem(item));
    }
  });

  function filterFaqs() {
    if (!faqSearchInput) return;
    const query = faqSearchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    faqItems.forEach((item) => {
      const questionEl = item.querySelector(".faq-trigger span");
      const answerEl = item.querySelector(".faq-answer");
      const textContent = `${questionEl ? questionEl.textContent : ""} ${answerEl ? answerEl.textContent : ""}`.toLowerCase();
      const matches = !query || textContent.includes(query);

      item.classList.toggle("d-none", !matches);
      if (!matches) {
        item.classList.remove("is-open");
        const btn = item.querySelector(".faq-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      } else {
        visibleCount += 1;
      }
    });

    if (faqEmptyState) {
      faqEmptyState.classList.toggle("d-none", visibleCount > 0);
    }
  }

  if (faqSearchInput) {
    faqSearchInput.addEventListener("input", filterFaqs);
  }
});
