/* =========================
   main.js - Mehta Studio
   Lightweight: no external libs
   ========================= */

document.addEventListener('DOMContentLoaded', function () {
  /* ====== utilities ====== */
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  /* ====== responsive nav toggle ====== */
  const navToggle = $('#navToggle');
  const primaryNav = $('#primaryNav');
  navToggle?.addEventListener('click', () => {
    const open = primaryNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  /* ====== smooth scroll & active link highlighting ====== */
  const navLinks = $$('#primaryNav a');
  navLinks.forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // close mobile nav
      if (primaryNav.classList.contains('open')) {
        primaryNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    }
  }));

  const sections = $$('section[id]');
  const setActiveOnScroll = () => {
    const scrolled = window.scrollY + 120;
    let current = sections[0];
    for (const s of sections) {
      if (s.offsetTop <= scrolled) current = s;
    }
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current.id));
  };
  window.addEventListener('scroll', setActiveOnScroll);
  setActiveOnScroll();

  /* ====== hero subtle pan animation on load ====== */
  const heroMedia = document.querySelector('.hero-media');
  if (heroMedia) {
    setTimeout(() => { heroMedia.style.transform = 'scale(1) translateY(-6px)'; }, 120);
  }

  /* ====== counters (about) ====== */
  const counters = $$('.counter');
  let countersStarted = false;
  const runCounters = () => {
    if (countersStarted) return;
    const rect = counters[0]?.getBoundingClientRect();
    if (!rect) return;
    if (rect.top < window.innerHeight - 100) {
      countersStarted = true;
      counters.forEach(c => {
        const numEl = c.querySelector('.num');
        const target = +c.dataset.target;
        const duration = 1600;
        let start = null;
        const step = timestamp => {
          if (!start) start = timestamp;
          const progress = Math.min((timestamp - start) / duration, 1);
          numEl.textContent = Math.floor(progress * target).toLocaleString();
          if (progress < 1) requestAnimationFrame(step);
          else numEl.textContent = target.toLocaleString();
        };
        requestAnimationFrame(step);
      });
    }
  };
  window.addEventListener('scroll', runCounters);
  runCounters();

  /* ====== gallery filters & lightbox ====== */
  const filterBtns = $$('.filter-btn');
  const items = $$('.masonry-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      items.forEach(it => {
        if (f === 'all' || it.classList.contains(f)) it.style.display = '';
        else it.style.display = 'none';
      });
    });
  });

  // Lightbox
  const lightbox = $('#lightbox');
  const lbImage = $('#lbImage');
  const lbCaption = $('#lbCaption');
  const lbClose = $('#lbClose');

  items.forEach(fig => {
    fig.addEventListener('click', () => openLightbox(fig));
    fig.addEventListener('keypress', (e) => { if (e.key === 'Enter') openLightbox(fig); });
  });

  function openLightbox(fig) {
    const img = fig.querySelector('img');
    lbImage.src = img.src;
    lbImage.alt = img.alt || '';
    lbCaption.textContent = img.alt || '';
    lightbox.style.display = 'flex';
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.style.display = 'none';
    lightbox.setAttribute('aria-hidden', 'true');
    lbImage.src = '';
    document.body.style.overflow = '';
  }
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  /* ====== testimonials carousel (simple) ====== */
  const slides = $$('.testimonials .slide');
  let slideIndex = 0;
  setInterval(() => {
    slides[slideIndex].classList.remove('active');
    slideIndex = (slideIndex + 1) % slides.length;
    slides[slideIndex].classList.add('active');
  }, 4500);

  /* ====== back to top button ====== */
  const backToTop = $('#backToTop');
  window.addEventListener('scroll', () => {
    backToTop.style.display = window.scrollY > 400 ? 'block' : 'none';
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ====== booking form: estimator + validation + UI feedback ====== */
  const form = $('#bookingForm');
  const estimateEl = $('#estimate');
  const resetBtn = $('#resetBtn');
  const formMsg = $('#formMsg');

  function computeEstimate(formdata) {
    // base per-hour rates (sample)
    const rates = {
      birthday: 1000,
      wedding: 5000,
      party: 1500,
      printing: 500,
      others: 800
    };
    const type = formdata.get('eventType') || 'others';
    const duration = Math.max(1, Number(formdata.get('duration') || 2));
    let price = (rates[type] || rates.others) * duration;
    if (formdata.get('addonMakeup')) price += 3000;
    if (formdata.get('addonFacial')) price += 2000;
    if (formdata.get('addonDrone')) price += 2500;
    return price;
  }

  function updateEstimate() {
    const fd = new FormData(form);
    const price = computeEstimate(fd);
    estimateEl.textContent = '₹' + price.toLocaleString();
  }

  form.addEventListener('input', updateEstimate);
  updateEstimate();

  resetBtn?.addEventListener('click', () => {
    form.reset();
    updateEstimate();
    formMsg.textContent = '';
  });

  form.addEventListener('submit', function (e) {
    // client-side validation
    const name = form.querySelector('[name="name"]');
    const phone = form.querySelector('[name="phone"]');
    if (!name.value.trim()) {
      e.preventDefault();
      formMsg.style.color = 'crimson';
      formMsg.textContent = 'Please enter your name.';
      name.focus();
      return;
    }
    if (!phone.value.trim()) {
      e.preventDefault();
      formMsg.style.color = 'crimson';
      formMsg.textContent = 'Please enter phone number.';
      phone.focus();
      return;
    }
    // Provide friendly UI feedback — Formsubmit will handle sending
    formMsg.style.color = 'green';
    formMsg.textContent = 'Submitting your enquiry... You will receive an email confirmation soon.';
    // NOTE: Form will actually submit to Formsubmit.co and redirect or show response.
    // If you prefer AJAX submission, replace with fetch() to a backend endpoint.
  });

  /* ====== misc: update footer year ====== */
  $('#year').textContent = new Date().getFullYear();

  /* ====== lazy-loading improvements: intersection observer for images ====== */
  const lazyImgs = $$('img[loading="lazy"]');
  if ('IntersectionObserver' in window && lazyImgs.length) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(ent => {
        if (ent.isIntersecting) {
          const img = ent.target;
          // if using data-src pattern, swap here. Our images are direct URLs (unsplash), so just observe for effects.
          img.classList.add('in-view');
          obs.unobserve(img);
        }
      });
    }, { rootMargin: '200px' });
    lazyImgs.forEach(i => io.observe(i));
  }

});
