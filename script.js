/* ════════════════════════════════════════════════
   Paras Jangir — Portfolio interactions
   ════════════════════════════════════════════════ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none)').matches;

/* ── Navbar scroll state + progress bar ── */
const navbar = document.getElementById('navbar');
const progress = document.getElementById('scrollProgress');

function onScroll() {
  const y = window.scrollY;
  navbar.classList.toggle('scrolled', y > 40);
  const h = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ── Mobile menu ── */
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

function toggleMenu(open) {
  const isOpen = open ?? !mobileMenu.classList.contains('open');
  mobileMenu.classList.toggle('open', isOpen);
  navToggle.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
}
navToggle.addEventListener('click', () => toggleMenu());
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

/* ── Typewriter ── */
const phrases = [
  'AI Engineer',
  'Data Scientist',
  'ML Practitioner',
  'RAG Developer',
  'Problem Solver',
];
let phraseIdx = 0, charIdx = 0, deleting = false;
const twEl = document.getElementById('typewriter');

function type() {
  const current = phrases[phraseIdx];
  if (!deleting) {
    twEl.textContent = current.slice(0, ++charIdx);
    if (charIdx === current.length) {
      deleting = true;
      return setTimeout(type, 1700);
    }
  } else {
    twEl.textContent = current.slice(0, --charIdx);
    if (charIdx === 0) {
      deleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
    }
  }
  setTimeout(type, deleting ? 45 : 85);
}
type();

/* ── Scroll reveal (staggered) ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach((el) => {
  // stagger items that share a parent grid/list
  const sibs = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
  const i = sibs.indexOf(el);
  if (i > 0) el.style.transitionDelay = `${Math.min(i, 6) * 75}ms`;
  revealObserver.observe(el);
});

/* ── Count-up stats ── */
function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals || '0', 10);
  const duration = 1400;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toFixed(decimals);
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = target.toFixed(decimals);
  }
  requestAnimationFrame(tick);
}
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      if (reduceMotion) {
        const t = parseFloat(e.target.dataset.count);
        e.target.textContent = t.toFixed(parseInt(e.target.dataset.decimals || '0', 10));
      } else {
        animateCount(e.target);
      }
      countObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));

/* ── Active nav highlight ── */
const navLinks = document.querySelectorAll('.nav-links a');
const navSections = document.querySelectorAll('section[id]');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
navSections.forEach(s => navObserver.observe(s));

/* ── Cursor glow ── */
const cursorGlow = document.getElementById('cursorGlow');
if (!isTouch && !reduceMotion && cursorGlow) {
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
  window.addEventListener('mousemove', (e) => {
    tx = e.clientX; ty = e.clientY;
    cursorGlow.style.opacity = '1';
    if (!raf) raf = requestAnimationFrame(loop);
  });
  window.addEventListener('mouseleave', () => { cursorGlow.style.opacity = '0'; });
  function loop() {
    cx += (tx - cx) * 0.16;
    cy += (ty - cy) * 0.16;
    cursorGlow.style.transform = `translate(${cx}px, ${cy}px)`;
    raf = (Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) ? requestAnimationFrame(loop) : null;
  }
}

/* ── Card spotlight (mouse-tracked) ── */
if (!isTouch) {
  document.querySelectorAll('.spotlight').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

/* ── 3D tilt on project cards ── */
if (!isTouch && !reduceMotion) {
  document.querySelectorAll('.tilt').forEach(card => {
    let frame = null;
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateX(${-py * 5}deg) rotateY(${px * 5}deg) translateY(-6px)`;
      });
    });
    card.addEventListener('mouseleave', () => {
      if (frame) cancelAnimationFrame(frame);
      card.style.transform = '';
    });
  });
}

/* ── Magnetic buttons ── */
if (!isTouch && !reduceMotion) {
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const mx = e.clientX - r.left - r.width / 2;
      const my = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${mx * 0.18}px, ${my * 0.3}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

/* ── Contact form ──
   Posts to Formspree if configured; otherwise falls back to mailto.
   To enable real delivery: create a free form at https://formspree.io,
   then replace FORMSPREE_ENDPOINT below with your endpoint URL. */
const FORMSPREE_ENDPOINT = ''; // e.g. 'https://formspree.io/f/xxxxxxx'
const EMAIL = 'parasjangir1609@gmail.com';

const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');
const submitBtn = document.getElementById('formSubmit');

function setStatus(msg, cls) {
  statusEl.textContent = msg;
  statusEl.className = 'form-status' + (cls ? ' ' + cls : '');
}

function validate() {
  let ok = true;
  ['name', 'email', 'message'].forEach(id => {
    const field = document.getElementById(id);
    const valid = id === 'email'
      ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
      : field.value.trim().length > 0;
    field.classList.toggle('invalid', !valid);
    if (!valid) ok = false;
  });
  return ok;
}

// clear invalid state as the user types
form.querySelectorAll('input, textarea').forEach(f =>
  f.addEventListener('input', () => f.classList.remove('invalid'))
);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validate()) {
    setStatus('Please fill in your name, a valid email, and a message.', 'error');
    return;
  }

  const data = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    subject: document.getElementById('subject').value.trim() || 'Portfolio contact',
    message: document.getElementById('message').value.trim(),
  };

  // No backend configured → open the user's email client (always works).
  if (!FORMSPREE_ENDPOINT) {
    const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
    const subject = encodeURIComponent(data.subject);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setStatus('Opening your email app… or write to me directly at ' + EMAIL, 'success');
    return;
  }

  // Formspree path
  try {
    setStatus('Sending…', 'sending');
    submitBtn.disabled = true;
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      form.reset();
      setStatus("Thanks! Your message has been sent — I'll get back to you soon.", 'success');
    } else {
      throw new Error('Request failed');
    }
  } catch (err) {
    setStatus('Something went wrong. Please email me directly at ' + EMAIL, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

/* ── Footer year ── */
document.getElementById('year').textContent = new Date().getFullYear();
