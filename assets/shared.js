// ── NexLearn Shared JS ──────────────────────────────

// Determine current page for active nav
const currentPage = window.location.pathname.split('/').pop() || 'index.html';

// Build nav based on auth state
function getAuthState() {
  return JSON.parse(localStorage.getItem('nl_user') || 'null');
}

function buildNav(activePage) {
  const root = document.getElementById('nav-root');
  if (!root) return;

  const user = getAuthState();
  const isIndex = activePage === 'index.html' || activePage === '';

  const navLinks = [
    { label: 'Home', href: 'index.html' },
    { label: 'Features', href: 'features.html' },
    { label: 'Courses', href: 'courses.html' },
    { label: 'Pricing', href: 'pricing.html' },
    { label: 'About', href: 'about.html' },
    { label: 'Contact', href: 'contact.html' },
  ];

  const linksHTML = navLinks.map(l => {
    const active = activePage === l.href ? 'active' : '';
    return `<li><a href="${l.href}" class="${active}">${l.label}</a></li>`;
  }).join('');

  const actionsHTML = user
    ? `<a href="dashboard.html" class="btn btn-outline" style="font-size:0.85rem;">Dashboard</a>
       <button onclick="logout()" class="btn btn-primary">Logout</button>`
    : `<a href="login.html" class="btn btn-ghost">Log in</a>
       <a href="signup.html" class="btn btn-primary">Get Started</a>`;

  const mobileLinksHTML = navLinks.map(l => `<a href="${l.href}">${l.label}</a>`).join('');

  root.innerHTML = `
    <nav class="nav">
      <a href="index.html" class="nav-logo">
        <div class="nav-logo-mark">N</div>
        <span class="nav-logo-text">NexLearn</span>
      </a>
      <ul class="nav-links">${linksHTML}</ul>
      <div class="nav-actions">
        ${actionsHTML}
        <div class="hamburger" onclick="toggleMobile()" id="hamburger">
          <span></span><span></span><span></span>
        </div>
      </div>
    </nav>
    <div class="mobile-menu" id="mobileMenu">
      ${mobileLinksHTML}
      <hr style="border:none;border-top:1px solid var(--border)"/>
      ${user
      ? `<a href="dashboard.html">Dashboard</a><a href="#" onclick="logout()">Logout</a>`
      : `<a href="login.html">Log in</a><a href="signup.html">Get Started →</a>`
    }
    </div>
  `;
}

function toggleMobile() {
  const menu = document.getElementById('mobileMenu');
  if (menu) menu.classList.toggle('open');
}

// ── Auth helpers ────────────────────────────────────
function saveUser(user) {
  sessionStorage.setItem('nlUser', JSON.stringify(user));
}
function logout() {
  localStorage.removeItem('nl_token');
  localStorage.removeItem('nl_user');
  sessionStorage.removeItem('nlUser');
  window.location.href = 'index.html';
}

// ── Toast notification ──────────────────────────────
function showToast(msg, type = '') {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = type;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ── Scroll reveal ────────────────────────────────────
function initScrollReveal() {
  const els = document.querySelectorAll('.animate');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

// ── Counter animation ────────────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  let current = 0;
  const step = Math.ceil(target / 60);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current.toLocaleString() + suffix;
    if (current >= target) clearInterval(timer);
  }, 25);
}

// ── Footer builder ───────────────────────────────────
function buildFooter() {
  const footerEl = document.getElementById('footer-root');
  if (!footerEl) return;
  footerEl.innerHTML = `
    <footer>
      <div class="footer-grid">
        <div>
          <div class="footer-brand-logo">
            <div class="nav-logo-mark" style="width:32px;height:32px;font-size:1rem;">N</div>
            <span>NexLearn</span>
          </div>
          <p class="footer-desc">Modern learning infrastructure for educators and learners worldwide. Build skills, track progress, grow faster.</p>
          <div style="margin-top:1.5rem;display:flex;gap:0.75rem;">
            ${['𝕏', 'in', '▶', '⬤'].map(s => `<a href="#" style="width:36px;height:36px;background:rgba(255,255,255,0.1);border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:0.8rem;text-decoration:none;">${s}</a>`).join('')}
          </div>
        </div>
        <div class="footer-col">
          <h4>Product</h4>
          <a href="features.html">Features</a>
          <a href="pricing.html">Pricing</a>
          <a href="courses.html">Courses</a>
          <a href="#">Integrations</a>
          <a href="#">Changelog</a>
        </div>
        <div class="footer-col">
          <h4>Company</h4>
          <a href="about.html">About Us</a>
          <a href="#">Careers</a>
          <a href="#">Blog</a>
          <a href="contact.html">Contact</a>
          <a href="#">Partners</a>
        </div>
        <div class="footer-col">
          <h4>Resources</h4>
          <a href="#">Documentation</a>
          <a href="#">API Reference</a>
          <a href="#">Help Center</a>
          <a href="#">Community</a>
          <a href="#">Webinars</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 NexLearn. All rights reserved.</span>
        <div>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="#">Cookie Policy</a>
        </div>
      </div>
    </footer>
  `;
}

// ── Init ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  buildNav(currentPage);
  buildFooter();
  initScrollReveal();

  // Counter trigger
  const counterEls = document.querySelectorAll('[data-count]');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { animateCounter(e.target); counterIO.unobserve(e.target); } });
  });
  counterEls.forEach(el => counterIO.observe(el));
});
