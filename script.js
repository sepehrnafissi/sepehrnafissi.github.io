// Nav: background on scroll, back-to-top button, mobile menu
const nav = document.getElementById('nav');
const toTop = document.getElementById('toTop');
const onScroll = () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
  toTop.classList.toggle('show', window.scrollY > 700);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const navMenu = document.getElementById('navMenu');
const navLinks = document.getElementById('navLinks');
navMenu.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navMenu.setAttribute('aria-expanded', open);
});
navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => navLinks.classList.remove('open')));

// Volume / Mix % toggle
const mixImg = document.getElementById('mixImg');
const mixBtn = document.getElementById('mixBtn');
const sources = { volume: 'images/db_mix_volume.jpg', percent: 'images/db_mix_percent.jpg' };
new Image().src = sources.percent;
document.querySelectorAll('.toggle-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.toggle-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', b === btn);
    });
    const src = sources[btn.dataset.mode];
    mixImg.style.opacity = 0;
    setTimeout(() => { mixImg.src = src; mixBtn.dataset.full = src; mixImg.style.opacity = 1; }, 150);
  });
});

// Carousels
document.querySelectorAll('.carousel').forEach((car) => {
  const track = car.querySelector('.track');
  const slides = [...track.children];
  const count = car.querySelector('.car-count');
  const idx = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = (i) => track.scrollTo({ left: ((i + slides.length) % slides.length) * track.clientWidth });
  car.querySelector('.car-prev').addEventListener('click', () => go(idx() - 1));
  car.querySelector('.car-next').addEventListener('click', () => go(idx() + 1));
  track.addEventListener('scroll', () => { count.textContent = `${idx() + 1} / ${slides.length}`; }, { passive: true });
});

// Lightbox (with prev/next inside a carousel)
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modalImg');
const modalCap = document.getElementById('modalCap');
let group = [], pos = 0;
const show = () => {
  const b = group[pos];
  modalImg.src = b.dataset.full;
  modalImg.alt = b.dataset.title;
  modalCap.innerHTML = group.length > 1 ? `${b.dataset.title} · ${pos + 1} / ${group.length}` : b.dataset.title;
};
document.querySelectorAll('.img-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const track = btn.closest('.track');
    group = track ? [...track.children] : [btn];
    pos = group.indexOf(btn);
    modal.classList.toggle('multi', group.length > 1);
    show();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  });
});
const step = (d) => { if (group.length > 1) { pos = (pos + d + group.length) % group.length; show(); } };
document.getElementById('modalPrev').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
document.getElementById('modalNext').addEventListener('click', (e) => { e.stopPropagation(); step(1); });
const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };
document.getElementById('modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

// SQL highlighting
const code = document.getElementById('sqlCode');
if (code) {
  const kw = 'WITH|AS|SELECT|FROM|WHERE|AND|OR|NOT|IN|LIKE|CASE|WHEN|THEN|ELSE|END|GROUP|BY|ORDER|OVER|PARTITION|ON|JOIN|LEFT|ROUND|SUM|COUNT|NULLIF|DATE_TRUNC|CURRENT_DATE';
  const re = new RegExp(`(--[^\\n]*)|('(?:[^']|'')*')|\\b(${kw})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`, 'g');
  const fns = new Set(['ROUND', 'SUM', 'COUNT', 'NULLIF', 'DATE_TRUNC', 'CURRENT_DATE']);
  code.innerHTML = code.innerHTML.replace(re, (m, com, str, k, num) => {
    if (com) return `<span class="tok-com">${com}</span>`;
    if (str) return `<span class="tok-str">${str}</span>`;
    if (k) return `<span class="${fns.has(k) ? 'tok-fn' : 'tok-kw'}">${k}</span>`;
    if (num) return `<span class="tok-num">${num}</span>`;
    return m;
  });
}

// Fade in on scroll
const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }) : null;
document.querySelectorAll('.reveal').forEach((el, i) => {
  if (io) { el.style.transitionDelay = `${(i % 3) * 70}ms`; io.observe(el); } else el.classList.add('in');
});
