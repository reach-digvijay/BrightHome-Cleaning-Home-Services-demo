/* ==========================================================================
   BrightHome Cleaning — script.js
   Vanilla JavaScript: navigation, scrolling, reveals, form validation
   ========================================================================== */

(function () {
  'use strict';

  /* ========================================================================
     1. STICKY HEADER — add shadow on scroll
     ======================================================================== */
  const header = document.getElementById('site-header');

  function handleHeaderScroll() {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();


  /* ========================================================================
     2. MOBILE NAVIGATION — hamburger toggle
     ======================================================================== */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  function openMenu() {
    navMenu.classList.add('is-open');
    navToggle.classList.add('is-active');
    navToggle.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    navMenu.classList.remove('is-open');
    navToggle.classList.remove('is-active');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  navToggle.addEventListener('click', function () {
    navMenu.classList.contains('is-open') ? closeMenu() : openMenu();
  });

  // Close menu with the Escape key
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
      closeMenu();
      navToggle.focus();
    }
  });

  // Close menu when clicking outside the navigation
  document.addEventListener('click', function (event) {
    if (
      navMenu.classList.contains('is-open') &&
      !navMenu.contains(event.target) &&
      !navToggle.contains(event.target)
    ) {
      closeMenu();
    }
  });


  /* ========================================================================
     3. SMOOTH SCROLLING + service pre-selection + auto-close mobile menu
     ======================================================================== */
  const serviceSelect = document.getElementById('service');

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      const targetId = link.getAttribute('href');

      // Placeholder links (e.g. social icons) — do nothing
      if (targetId === '#') {
        event.preventDefault();
        return;
      }

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Close the mobile menu after selecting a navigation link
      closeMenu();

      // If the link carries a service name, pre-select it in the quote form
      const serviceValue = link.dataset.service;
      if (serviceValue && serviceSelect) {
        serviceSelect.value = serviceValue;
        clearError(serviceSelect);
        serviceSelect.classList.add('flash');
        window.setTimeout(function () {
          serviceSelect.classList.remove('flash');
        }, 1400);
      }
    });
  });


  /* ========================================================================
     4. ACTIVE NAVIGATION HIGHLIGHTING (IntersectionObserver)
     ======================================================================== */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav__link');

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (link) {
              link.classList.toggle(
                'active',
                link.getAttribute('href') === '#' + entry.target.id
              );
            });
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach(function (section) { sectionObserver.observe(section); });
  }


  /* ========================================================================
     5. SCROLL-TRIGGERED REVEAL ANIMATIONS (IntersectionObserver)
     ======================================================================== */
  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealElements.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // Fallback: show everything immediately
    revealElements.forEach(function (el) { el.classList.add('is-visible'); });
  }


  /* ========================================================================
     6. QUOTE FORM — validation & demo submission
     ------------------------------------------------------------------------
     BACKEND INTEGRATION NOTE:
     To make this form live, replace handleDemoSubmission() inside the
     submit handler with a fetch() call to your backend or a service like
     Formspree, e.g.:

       fetch('https://formspree.io/f/YOUR_FORM_ID', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
         body: JSON.stringify(formData)
       }).then(...)
     ======================================================================== */
  const form = document.getElementById('quote-form');
  const successBox = document.getElementById('form-success');
  const successTitle = document.getElementById('success-title');

  const fields = {
    name: document.getElementById('name'),
    phone: document.getElementById('phone'),
    email: document.getElementById('email'),
    service: document.getElementById('service'),
    propertyType: document.getElementById('property-type'),
    propertySize: document.getElementById('property-size'),
    date: document.getElementById('date'),
    details: document.getElementById('details')
  };

  /* ----- 6a. Prevent past dates: set the date input's minimum to today ----- */
  const now = new Date();
  const todayISO =
    now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0');
  fields.date.min = todayISO;

  /* ----- 6b. Validators (return an error message, or '' when valid) ------ */
  const validators = {
    name: function (value) {
      const v = value.trim();
      if (!v) return 'Please enter your full name.';
      if (v.length < 2) return 'Name must be at least 2 characters long.';
      if (!/^[A-Za-zÀ-ÿ' .-]+$/.test(v)) return 'Name should contain letters only.';
      return '';
    },
    phone: function (value) {
      const v = value.trim();
      if (!v) return 'Please enter your phone number.';
      const cleaned = v.replace(/[\s\-().]/g, '');
      if (!/^\+?\d{7,15}$/.test(cleaned)) {
        return 'Please enter a valid phone number (7–15 digits).';
      }
      return '';
    },
    email: function (value) {
      const v = value.trim();
      if (!v) return ''; // optional field
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        return 'Please enter a valid email address (e.g. you@example.com).';
      }
      return '';
    },
    service: function (value) {
      if (!value) return 'Please select the service you need.';
      return '';
    },
    date: function (value) {
      if (!value) return ''; // optional field
      if (value < todayISO) return 'Please choose today or a future date.';
      return '';
    }
  };

  /* ----- 6c. Error display helpers ---------------------------------------- */
  function setError(input, message) {
    const errorEl = document.getElementById(input.id + '-error');
    if (!errorEl) return;
    errorEl.textContent = message;
    input.classList.add('has-error');
    input.setAttribute('aria-invalid', 'true');
  }

  function clearError(input) {
    const errorEl = document.getElementById(input.id + '-error');
    if (!errorEl) return;
    errorEl.textContent = '';
    input.classList.remove('has-error');
    input.removeAttribute('aria-invalid');
  }

  function validateField(input) {
    const validator = validators[input.id];
    if (!validator) return true;
    const message = validator(input.value);
    if (message) {
      setError(input, message);
      return false;
    }
    clearError(input);
    return true;
  }

  /* ----- 6d. Live validation: on blur, and clear errors while typing ------ */
  [fields.name, fields.phone, fields.email, fields.date].forEach(function (input) {
    input.addEventListener('blur', function () { validateField(input); });
    input.addEventListener('input', function () {
      if (input.classList.contains('has-error')) validateField(input);
    });
  });
  fields.service.addEventListener('change', function () { validateField(fields.service); });

  /* ----- 6e. Submit handler ------------------------------------------------ */
  form.addEventListener('submit', function (event) {
    event.preventDefault();

    // Hide any previous success message while re-validating
    successBox.hidden = true;

    const fieldsToValidate = [fields.name, fields.phone, fields.email, fields.service, fields.date];
    let firstInvalid = null;

    fieldsToValidate.forEach(function (input) {
      const isValid = validateField(input);
      if (!isValid && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    // Collect the validated data
    const formData = {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      email: fields.email.value.trim(),
      service: fields.service.value,
      propertyType: fields.propertyType.value,
      propertySize: fields.propertySize.value,
      preferredDate: fields.date.value,
      details: fields.details.value.trim()
    };

    /* >>> Replace the line below with a real backend/Formspree request
           when deploying for a live business (see note in section 6). <<< */
    handleDemoSubmission(formData);
  });

  /* ----- 6f. Demo submission confirmation (no data leaves the browser) ----- */
  function handleDemoSubmission(data) {
    // Visible in DevTools for demonstration/debugging purposes only
    console.log('Demo quote request (NOT sent anywhere):', data);

    const firstName = data.name.split(' ')[0];
    successTitle.textContent = 'Thank you, ' + firstName + '! Your quote request looks good.';

    successBox.hidden = false;
    form.reset();

    successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }


  /* ========================================================================
     7. DYNAMIC COPYRIGHT YEAR
     ======================================================================== */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
