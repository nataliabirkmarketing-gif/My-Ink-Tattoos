/* ============================================
   MY INK TATTOOS — script.js
   ============================================ */

'use strict';

/* ── Navbar scroll behaviour ── */
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

/* ── Active nav link on scroll ── */
const navLinks = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('section[id], div[id]');

function setActiveLink() {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
  });
}
window.addEventListener('scroll', setActiveLink, { passive: true });

/* ── Mobile Drawer ── */
const hamburgerBtn  = document.getElementById('hamburgerBtn');
const navDrawer     = document.getElementById('navDrawer');
const drawerClose   = document.getElementById('drawerClose');
const drawerBackdrop = document.getElementById('drawerBackdrop');

function openDrawer()  { navDrawer?.classList.add('open'); document.body.style.overflow = 'hidden'; }
function closeDrawer() { navDrawer?.classList.remove('open'); document.body.style.overflow = ''; }

hamburgerBtn?.addEventListener('click', openDrawer);
drawerClose?.addEventListener('click', closeDrawer);
drawerBackdrop?.addEventListener('click', closeDrawer);

document.querySelectorAll('.drawer-link').forEach(l => {
  l.addEventListener('click', closeDrawer);
});

/* ── Fade-in on scroll ── */
const fadeEls = document.querySelectorAll('.fade-in');
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

fadeEls.forEach(el => observer.observe(el));

/* ── Counter animation ── */
function animateCounter(el) {
  const target  = parseInt(el.dataset.count, 10);
  const suffix  = el.textContent.replace(/[0-9]/g, '').trim();
  const duration = 1800;
  const step     = 16;
  const increment = target / (duration / step);
  let current = 0;

  const timer = setInterval(() => {
    current = Math.min(current + increment, target);
    el.textContent = Math.floor(current).toLocaleString() + (el.dataset.count === '99' ? '%' : '+');
    if (current >= target) {
      el.textContent = target.toLocaleString() + (el.dataset.count === '99' ? '%' : '+');
      clearInterval(timer);
    }
  }, step);
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.num[data-count]').forEach(animateCounter);
      statsObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

const statsBar = document.querySelector('.stats-bar');
if (statsBar) statsObserver.observe(statsBar);

/* ── FAQ accordion ── */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

/* ── Contact form ── */
const contactForm = document.getElementById('contactForm');
contactForm?.addEventListener('submit', e => {
  e.preventDefault();
  const name  = document.getElementById('cName')?.value.trim();
  const email = document.getElementById('cEmail')?.value.trim();
  const msg   = document.getElementById('cMsg')?.value.trim();

  if (!name || !email || !msg) {
    showToast('Please fill in all required fields.', '⚠');
    return;
  }
  if (!email.includes('@')) {
    showToast('Please enter a valid email address.', '⚠');
    return;
  }
  contactForm.reset();
  showToast('Message sent! We\'ll be in touch soon.', '✓');
});

/* ── Toast helper ── */
function showToast(message, icon = '✓') {
  const toast   = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  const toastIcon = toast?.querySelector('.t-icon');

  if (!toast) return;
  toastMsg.textContent   = message;
  if (toastIcon) toastIcon.textContent = icon;

  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

/* ══════════════════════════════════════════
   BOOKING PAGE LOGIC
══════════════════════════════════════════ */

/* ── State ── */
const bookingState = {
  style:     null,
  size:      null,
  placement: '',
  description: '',
  budget:    '',
  artist:    '',
  date:      null,
  time:      null,
  firstName: '',
  lastName:  '',
  email:     '',
};

/* ── Step navigation ── */
const steps = [
  document.getElementById('step1'),
  document.getElementById('step2'),
  document.getElementById('step3'),
];
const stepBtns = document.querySelectorAll('.form-step-indicator .step');

function goToStep(n) {
  steps.forEach((s, i) => {
    if (s) s.style.display = i === n ? 'block' : 'none';
  });
  stepBtns.forEach((b, i) => {
    b.classList.remove('active', 'done');
    if (i < n)  b.classList.add('done');
    if (i === n) b.classList.add('active');
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('toStep2')?.addEventListener('click', () => {
  bookingState.placement   = document.getElementById('placement')?.value || '';
  bookingState.description = document.getElementById('description')?.value || '';
  bookingState.budget      = document.getElementById('budget')?.value || '';
  updateSummary();
  goToStep(1);
});
document.getElementById('toStep1Back')?.addEventListener('click', () => goToStep(0));

document.getElementById('toStep3')?.addEventListener('click', () => {
  if (!bookingState.date) { showToast('Please select a date.', '⚠'); return; }
  if (!bookingState.time) { showToast('Please select a time slot.', '⚠'); return; }
  updateSummary();
  goToStep(2);
});
document.getElementById('toStep2Back')?.addEventListener('click', () => goToStep(1));

/* ── Style options ── */
document.querySelectorAll('#styleOptions .style-opt').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('#styleOptions .style-opt').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    bookingState.style = opt.dataset.value;
    updateSummary();
  });
});

/* ── Size options ── */
document.querySelectorAll('#sizeOptions .size-opt').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('#sizeOptions .size-opt').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    bookingState.size = opt.dataset.value;
    updateSummary();
  });
});

/* ── Artist select ── */
document.getElementById('artist')?.addEventListener('change', function () {
  bookingState.artist = this.options[this.selectedIndex].text || '';
  if (bookingState.artist.includes('—')) {
    bookingState.artist = bookingState.artist.split('—')[0].trim();
  }
  if (this.value === '') bookingState.artist = 'No preference';
  updateSummary();
});

/* ── Calendar ── */
const calGrid       = document.getElementById('calGrid');
const calMonthLabel = document.getElementById('calMonth');
const calPrev       = document.getElementById('calPrev');
const calNext       = document.getElementById('calNext');

const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];
const DAYS   = ['Su','Mo','Tu','We','Th','Fr','Sa'];

let calYear  = 2026;
let calMonth = 2; // 0-indexed (March)

// Days that are "unavailable" (Sundays + random booked days for demo)
function isUnavailable(y, m, d) {
  const date = new Date(y, m, d);
  const day  = date.getDay();
  if (day === 0) return true; // Sundays closed
  // Simulate some booked days
  const booked = [3, 8, 15, 22];
  return booked.includes(d);
}

function renderCalendar() {
  if (!calGrid) return;
  calMonthLabel.textContent = `${MONTHS[calMonth]} ${calYear}`;

  const firstDay  = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today     = new Date();

  calGrid.innerHTML = '';

  // Day name headers
  DAYS.forEach(d => {
    const cell = document.createElement('div');
    cell.className = 'cal-day-name';
    cell.textContent = d;
    calGrid.appendChild(cell);
  });

  // Empty cells
  for (let i = 0; i < firstDay; i++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day empty';
    calGrid.appendChild(cell);
  }

  // Day cells
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day';

    const isPast = new Date(calYear, calMonth, d) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (isPast || isUnavailable(calYear, calMonth, d)) {
      cell.classList.add('unavailable');
    }

    if (d === today.getDate() && calMonth === today.getMonth() && calYear === today.getFullYear()) {
      cell.classList.add('today');
    }

    // Restore selected state
    if (bookingState.date) {
      const sel = bookingState.date;
      if (sel.d === d && sel.m === calMonth && sel.y === calYear) {
        cell.classList.add('selected');
      }
    }

    cell.textContent = d;
    cell.addEventListener('click', () => selectDate(d, calMonth, calYear));
    calGrid.appendChild(cell);
  }
}

function selectDate(d, m, y) {
  bookingState.date = { d, m, y };
  const label = document.getElementById('selectedDateLabel');
  if (label) label.textContent = `— ${MONTHS[m]} ${d}, ${y}`;
  renderCalendar();
  updateSummary();
}

calPrev?.addEventListener('click', () => {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderCalendar();
});
calNext?.addEventListener('click', () => {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
});

renderCalendar();

/* ── Time slots ── */
document.querySelectorAll('#timeSlots .time-slot:not(.booked)').forEach(slot => {
  slot.addEventListener('click', () => {
    document.querySelectorAll('#timeSlots .time-slot').forEach(s => s.classList.remove('selected'));
    slot.classList.add('selected');
    bookingState.time = slot.dataset.time;
    updateSummary();
  });
});

/* ── Summary updater ── */
function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ') : '—';
}

function updateSummary() {
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val || '—';
  };

  set('sumStyle',     capitalize(bookingState.style));
  set('sumSize',      capitalize(bookingState.size));
  set('sumPlacement', document.getElementById('placement')?.value || '—');
  set('sumArtist',    bookingState.artist || 'No preference');

  if (bookingState.date) {
    const { d, m, y } = bookingState.date;
    set('sumDate', `${MONTHS[m]} ${d}, ${y}`);
  }
  set('sumTime', bookingState.time);
}

/* ── Booking form submission ── */
const bookingForm    = document.getElementById('bookingForm');
const bookingSuccess = document.getElementById('bookingSuccess');

bookingForm?.addEventListener('submit', e => {
  e.preventDefault();

  const firstName = document.getElementById('firstName')?.value.trim();
  const lastName  = document.getElementById('lastName')?.value.trim();
  const email     = document.getElementById('email')?.value.trim();
  const terms     = document.getElementById('terms')?.checked;

  if (!firstName || !lastName) { showToast('Please enter your full name.', '⚠'); return; }
  if (!email || !email.includes('@')) { showToast('Please enter a valid email.', '⚠'); return; }
  if (!terms) { showToast('Please agree to the studio policies.', '⚠'); return; }

  // Populate success screen
  const { d, m, y } = bookingState.date || {};
  const dateStr = d ? `${MONTHS[m]} ${d}, ${y}` : '—';

  document.getElementById('successStyle').textContent    = capitalize(bookingState.style) || '—';
  document.getElementById('successArtist').textContent   = bookingState.artist || 'No preference';
  document.getElementById('successDateTime').textContent = `${dateStr} at ${bookingState.time || '—'}`;
  document.getElementById('successName').textContent     = `${firstName} ${lastName}`;

  // Hide form, show success
  bookingForm.style.display = 'none';
  document.querySelector('.form-step-indicator').style.display = 'none';
  document.querySelector('.booking-form-card h2').textContent  = '';
  document.querySelector('.booking-form-card .sub').textContent = '';
  bookingSuccess.style.display = 'block';

  showToast(`Booking request sent, ${firstName}!`, '✦');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ── Hero scroll hint ── */
document.getElementById('scrollHint')?.addEventListener('click', () => {
  document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' });
});
