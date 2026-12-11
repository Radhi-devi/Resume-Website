/* ==========================================================================
   Radhi Devi A — Portfolio Interactivity & EmailJS Contact Integration
   ========================================================================== */

(function () {
  'use strict';

  /**
   * EmailJS Configuration
   * Replace the three YOUR_EMAILJS_* strings with your actual EmailJS credentials
   * from https://dashboard.emailjs.com/ to activate direct email delivery.
   */
  var EMAILJS_CONFIG = {
    PUBLIC_KEY: 'YOUR_EMAILJS_PUBLIC_KEY',
    SERVICE_ID: 'YOUR_EMAILJS_SERVICE_ID',
    TEMPLATE_ID: 'YOUR_EMAILJS_TEMPLATE_ID',
    RECIPIENT_EMAIL: 'radhidevi794@gmail.com'
  };

  document.documentElement.classList.add('js-enabled');

  document.addEventListener('DOMContentLoaded', function () {
    initNavbarEffects();
    initMobileNavAutoClose();
    initSectionObserver();
    initRevealAnimations();
    initCopyEmail();
    initEmailJs();
    initContactForm();
    initCurrentYear();
  });

  /**
   * Checks whether EmailJS credentials have been configured.
   */
  function isEmailJsConfigured() {
    var keys = [
      EMAILJS_CONFIG.PUBLIC_KEY,
      EMAILJS_CONFIG.SERVICE_ID,
      EMAILJS_CONFIG.TEMPLATE_ID
    ];
    return keys.every(function (val) {
      return typeof val === 'string' && val.trim().length > 0 && val.indexOf('YOUR_EMAILJS_') === -1;
    });
  }

  /**
   * Initializes EmailJS when the SDK is loaded and credentials are provided.
   */
  function initEmailJs() {
    if (typeof emailjs !== 'undefined' && isEmailJsConfigured()) {
      emailjs.init({
        publicKey: EMAILJS_CONFIG.PUBLIC_KEY
      });
    }
  }

  /**
   * Adds subtle elevation to the sticky navbar upon scrolling.
   */
  function initNavbarEffects() {
    var navbar = document.getElementById('siteNavbar');
    if (!navbar) return;

    function updateNavbar() {
      if (window.scrollY > 16) {
        navbar.classList.add('is-scrolled');
      } else {
        navbar.classList.remove('is-scrolled');
      }
    }

    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });
  }

  /**
   * Closes the mobile Bootstrap navigation drawer when any link is selected.
   */
  function initMobileNavAutoClose() {
    var navbarCollapse = document.getElementById('navbarNav');
    if (!navbarCollapse || typeof bootstrap === 'undefined') return;

    var links = navbarCollapse.querySelectorAll('a');
    links.forEach(function (link) {
      link.addEventListener('click', function () {
        if (navbarCollapse.classList.contains('show')) {
          var bsCollapse = bootstrap.Collapse.getOrCreateInstance(navbarCollapse);
          bsCollapse.hide();
        }
      });
    });
  }

  /**
   * Highlights the active navbar item matching the current viewport section.
   */
  function initSectionObserver() {
    var sections = document.querySelectorAll('main section[id]');
    var navLinks = document.querySelectorAll('#navbarNav .nav-link[href^="#"]');
    if (!sections.length || !navLinks.length) return;

    function setActiveLink(sectionId) {
      navLinks.forEach(function (link) {
        var targetId = link.getAttribute('href').slice(1);
        if (targetId === sectionId) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        } else {
          link.classList.remove('active');
          link.removeAttribute('aria-current');
        }
      });
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveLink(entry.target.id);
            }
          });
        },
        {
          rootMargin: '-22% 0px -62% 0px',
          threshold: 0
        }
      );

      sections.forEach(function (section) {
        observer.observe(section);
      });
    }

    window.addEventListener(
      'scroll',
      function () {
        var atBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
        if (atBottom) {
          var lastSection = sections[sections.length - 1];
          if (lastSection) {
            setActiveLink(lastSection.id);
          }
        }
      },
      { passive: true }
    );
  }

  /**
   * Subtle fade-up reveal for sections as they enter the viewport.
   */
  function initRevealAnimations() {
    var revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -36px 0px',
        threshold: 0.08
      }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /**
   * One-click copy for email address in the Contact section.
   */
  function initCopyEmail() {
    var copyBtn = document.getElementById('copyEmailBtn');
    var emailEl = document.getElementById('contactEmailText');
    if (!copyBtn || !emailEl) return;

    copyBtn.addEventListener('click', function () {
      var email = emailEl.textContent.trim();
      var originalHtml = copyBtn.innerHTML;

      function indicateCopied() {
        copyBtn.innerHTML = '<i class="bi bi-check2" aria-hidden="true"></i> Copied';
        copyBtn.setAttribute('aria-label', 'Email address copied to clipboard');
        window.setTimeout(function () {
          copyBtn.innerHTML = originalHtml;
          copyBtn.setAttribute('aria-label', 'Copy email address');
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(indicateCopied).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        var helper = document.createElement('input');
        helper.value = email;
        document.body.appendChild(helper);
        helper.select();
        try {
          document.execCommand('copy');
          indicateCopied();
        } catch (err) {
          // Clipboard copy unavailable
        }
        document.body.removeChild(helper);
      }
    });
  }

  /**
   * Validates and sends contact form messages via EmailJS.
   * Prevents empty/duplicate submissions and reports delivery state honestly.
   */
  function initContactForm() {
    var form = document.getElementById('contactForm');
    var submitBtn = document.getElementById('contactSubmitBtn');
    var statusEl = document.getElementById('formStatus');
    if (!form || !submitBtn || !statusEl) return;

    var isSubmitting = false;
    var defaultBtnHtml = submitBtn.innerHTML;
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function showStatus(type, message, includeMailtoFallback) {
      statusEl.className = 'alert alert-' + type + ' mt-3 mb-0 py-2 px-3 small';
      statusEl.innerHTML = '';

      var textNode = document.createTextNode(message);
      statusEl.appendChild(textNode);

      if (includeMailtoFallback) {
        statusEl.appendChild(document.createTextNode(' You can also email directly at '));
        var link = document.createElement('a');
        link.href = 'mailto:' + EMAILJS_CONFIG.RECIPIENT_EMAIL;
        link.className = 'fw-semibold text-decoration-underline';
        link.textContent = EMAILJS_CONFIG.RECIPIENT_EMAIL;
        statusEl.appendChild(link);
        statusEl.appendChild(document.createTextNode('.'));
      }

      statusEl.classList.remove('d-none');
    }

    function setLoadingState(loading) {
      isSubmitting = loading;
      submitBtn.disabled = loading;
      if (loading) {
        submitBtn.innerHTML =
          '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>' +
          '<span>Sending...</span>';
      } else {
        submitBtn.innerHTML = defaultBtnHtml;
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      event.stopPropagation();

      if (isSubmitting) {
        return;
      }

      var nameInput = document.getElementById('contactName');
      var emailInput = document.getElementById('contactEmail');
      var subjectInput = document.getElementById('contactSubject');
      var messageInput = document.getElementById('contactMessage');

      var nameVal = nameInput.value.trim();
      var emailVal = emailInput.value.trim();
      var subjectVal = subjectInput.value.trim();
      var messageVal = messageInput.value.trim();

      // Trim whitespace-only inputs before checking validity
      nameInput.value = nameVal;
      emailInput.value = emailVal;
      subjectInput.value = subjectVal;
      messageInput.value = messageVal;

      if (!emailPattern.test(emailVal)) {
        emailInput.setCustomValidity('Please enter a valid email address.');
      } else {
        emailInput.setCustomValidity('');
      }

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        showStatus('danger', 'Please fill in all fields with valid details before sending.', false);
        return;
      }

      if (typeof emailjs === 'undefined') {
        showStatus(
          'danger',
          'Unable to connect to the EmailJS service right now. Please check your internet connection.',
          true
        );
        return;
      }

      if (!isEmailJsConfigured()) {
        showStatus(
          'danger',
          'Email delivery is not active yet because EmailJS credentials (Public Key, Service ID, and Template ID) have not been configured in script.js.',
          true
        );
        return;
      }

      setLoadingState(true);
      statusEl.classList.add('d-none');

      var templateParams = {
        from_name: nameVal,
        from_email: emailVal,
        reply_to: emailVal,
        subject: subjectVal,
        message: messageVal,
        to_email: EMAILJS_CONFIG.RECIPIENT_EMAIL
      };

      emailjs
        .send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, templateParams)
        .then(function () {
          showStatus(
            'success',
            'Thank you, ' + nameVal + '. Your message has been sent successfully to ' + EMAILJS_CONFIG.RECIPIENT_EMAIL + '.',
            false
          );
          form.reset();
          form.classList.remove('was-validated');
        })
        .catch(function () {
          showStatus(
            'danger',
            'Message delivery failed. Please try again in a moment.',
            true
          );
        })
        .finally(function () {
          setLoadingState(false);
        });
    });
  }

  /**
   * Automatically keeps the footer copyright year up to date.
   */
  function initCurrentYear() {
    var yearEl = document.getElementById('currentYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }
})();
