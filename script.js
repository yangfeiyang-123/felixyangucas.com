const root = document.documentElement;
const theme = document.querySelector('.theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');

function updateThemeButton() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
  theme.setAttribute('aria-pressed', dark);
}

updateThemeButton();
theme.hidden = false;
systemDark.addEventListener('change', updateThemeButton);
theme.addEventListener('click', () => {
  root.dataset.theme = theme.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  updateThemeButton();
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

// Keep the active link in sync with short sections that share the last screen.
const nav = [...document.querySelectorAll('nav a')];
const sections = nav.map(link => document.querySelector(link.hash));
let currentLink;
function updateNav() {
  const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 2;
  const target = sections.findIndex(section => '#' + section.id === location.hash);
  let active = 0;
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].getBoundingClientRect().top <= 130) active = i;
  }
  if (atEnd) {
    active = target >= 0 && sections[target].getBoundingClientRect().top >= 0
      ? target : sections.length - 1;
  }
  if (currentLink === nav[active]) return;
  currentLink?.removeAttribute('aria-current');
  currentLink = nav[active];
  currentLink.setAttribute('aria-current', 'location');
}
updateNav();
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);
window.addEventListener('hashchange', updateNav);

// A link to an individual project must work even after a different topic was selected.
const filters = document.querySelector('.filters');
const projects = [...document.querySelectorAll('[data-topic]')];
function filterProjects(topic) {
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', button.dataset.filter === topic);
  }
  for (const project of projects) {
    project.hidden = topic !== 'all' && project.dataset.topic !== topic;
  }
  const count = projects.filter(project => !project.hidden).length;
  document.getElementById('result-count').textContent = count + ' projects shown';
  updateNav();
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  // Already visible entries stay put. Each new row eases in just once.
  const arriving = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      arriving.unobserve(target);
      target.classList.add('arrive');
      target.addEventListener('animationend', () => target.classList.remove('arrive'), { once: true });
    }
  });
  for (const project of document.querySelectorAll('.project')) {
    if (project.getBoundingClientRect().top > innerHeight) arriving.observe(project);
  }
}

filters.hidden = false;
for (const button of filters.children) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const apply = () => filterProjects(button.dataset.filter);
    if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(apply);
    else apply();
  });
}
for (const link of document.querySelectorAll('.bio a')) {
  link.addEventListener('click', () => {
    if (document.querySelector(link.hash).hidden) filterProjects('all');
  });
}
window.addEventListener('hashchange', () => {
  const project = projects.find(item => '#' + item.id === location.hash);
  if (project?.hidden) {
    filterProjects('all');
    project.scrollIntoView();
  }
});

// Real links still point to the media and citation if dialogs are unavailable.
for (const link of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(link.dataset.dialog);
  if (!dialog.showModal) continue;
  const video = dialog.querySelector('video');
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const top = window.scrollY;
    dialog.showModal();
    window.scrollTo({ top, behavior: 'instant' });
    if (video) video.play().catch(() => {}); // Native controls remain available.
  });
  dialog.addEventListener('close', () => video?.pause());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

const toast = document.querySelector('.toast');
let feedbackTimer;
for (const button of document.querySelectorAll('[data-copy]')) {
  const source = document.querySelector(button.dataset.copy);
  button.hidden = false;
  button.addEventListener('click', async () => {
    clearTimeout(feedbackTimer);
    (button.closest('dialog') || document.body).append(toast);
    try {
      await navigator.clipboard.writeText(source.textContent);
      toast.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      toast.textContent = 'Text selected. Use Copy.';
    }
    feedbackTimer = setTimeout(() => { toast.textContent = ''; }, 1800);
  });
}
