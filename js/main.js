(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Splash intro ---------- */
  var splash = document.getElementById('splash');
  var splashVideo = document.getElementById('splashVideo');
  var splashSkip = document.getElementById('splashSkip');
  var splashSound = document.getElementById('splashSound');
  var splashProgressBar = document.getElementById('splashProgressBar');

  if (splash) {
    var splashDismissed = false;

    function dismissSplash() {
      if (splashDismissed) return;
      splashDismissed = true;
      splash.classList.add('splash-hide');
      document.body.classList.remove('has-splash');
      if (splashVideo) {
        splashVideo.pause();
      }
      window.setTimeout(function () {
        if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
      }, 750);
    }

    if (prefersReducedMotion || !splashVideo || sessionStorage.getItem('joselitoSplashSeen') === '1') {
      dismissSplash();
    } else {
      sessionStorage.setItem('joselitoSplashSeen', '1');

      splashVideo.addEventListener('ended', dismissSplash);
      splashVideo.addEventListener('error', dismissSplash);

      splashVideo.addEventListener('timeupdate', function () {
        if (splashVideo.duration && splashProgressBar) {
          var pct = (splashVideo.currentTime / splashVideo.duration) * 100;
          splashProgressBar.style.width = pct + '%';
        }
      });

      var playPromise = splashVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () { dismissSplash(); });
      }

      // Safety net in case metadata/ended never fires (e.g. very long or corrupt file).
      window.setTimeout(dismissSplash, 15000);
    }

    if (splashSkip) {
      splashSkip.addEventListener('click', dismissSplash);
    }

    if (splashSound && splashVideo) {
      splashSound.addEventListener('click', function () {
        var nowUnmuted = splashVideo.muted;
        splashVideo.muted = !nowUnmuted;
        splashSound.setAttribute('aria-pressed', String(nowUnmuted));
        splashSound.setAttribute('aria-label', nowUnmuted ? 'Silenciar' : 'Activar sonido');
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') dismissSplash();
    });
  }

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    });

    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Abrir menú');
      });
    });
  }

  /* ---------- FAQ accordion ---------- */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var question = item.querySelector('.faq-question');
    question.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');

      faqItems.forEach(function (other) {
        other.classList.remove('open');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Animated stat counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (prefersReducedMotion) {
      el.textContent = target;
      return;
    }
    var duration = 1400;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }
    window.requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- Sticky header shadow ---------- */
  var header = document.getElementById('siteHeader');
  var backToTop = document.getElementById('backToTop');

  function onScroll() {
    var scrolled = window.scrollY > 40;
    if (header) header.style.boxShadow = scrolled ? '0 4px 20px rgba(18,32,58,0.08)' : 'none';
    if (backToTop) backToTop.classList.toggle('show', window.scrollY > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Contact form validation ---------- */
  var form = document.getElementById('contactForm');
  var formSuccess = document.getElementById('formSuccess');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      var name = form.querySelector('#name');
      var phone = form.querySelector('#phone');
      var email = form.querySelector('#email');
      var service = form.querySelector('#service');

      function setInvalid(field, isInvalid) {
        var wrapper = field.closest('.form-field');
        wrapper.classList.toggle('invalid', isInvalid);
        if (isInvalid) valid = false;
      }

      setInvalid(name, name.value.trim().length < 2);

      var phoneDigits = phone.value.replace(/\D/g, '');
      setInvalid(phone, phoneDigits.length < 10);

      if (email.value.trim().length > 0) {
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        setInvalid(email, !emailPattern.test(email.value.trim()));
      } else {
        email.closest('.form-field').classList.remove('invalid');
      }

      setInvalid(service, service.value === '');

      if (!valid) {
        var firstInvalid = form.querySelector('.form-field.invalid input, .form-field.invalid select');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      formSuccess.classList.add('show');
      form.reset();
      form.querySelectorAll('.form-field').forEach(function (f) { f.classList.remove('invalid'); });

      setTimeout(function () {
        formSuccess.classList.remove('show');
      }, 6000);
    });

    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        field.closest('.form-field').classList.remove('invalid');
      });
    });
  }

  /* ---------- Before / after compare sliders ---------- */
  document.querySelectorAll('[data-ba]').forEach(function (figure) {
    var range = figure.querySelector('.ba-range');
    var before = figure.querySelector('.ba-before');
    var handle = figure.querySelector('.ba-handle');

    function update(value) {
      before.style.clipPath = 'inset(0 ' + (100 - value) + '% 0 0)';
      handle.style.left = value + '%';
    }

    range.addEventListener('input', function () {
      update(range.value);
    });

    update(range.value);
  });

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
