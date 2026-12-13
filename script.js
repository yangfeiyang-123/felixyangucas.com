const root = document.documentElement;
const theme = document.querySelector('.theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Land directly on a shared section link so its initial scroll cannot
// interrupt the first keyboard or pointer navigation.
if (location.hash) {
  root.style.scrollBehavior = 'auto';
  window.addEventListener('load', () => {
    requestAnimationFrame(() => root.style.removeProperty('scroll-behavior'));
  }, { once: true });
}

// Move a shared lens between unequal-width labels. Native links and buttons
// keep their usual keyboard and click behavior when no drag takes place.
function glassTrack(track) {
  const items = [...track.children];
  let drag;
  const selected = () => track.querySelector('[aria-current], [aria-pressed=true]');
  const position = item => {
    if (!item || drag) return;
    track.style.setProperty('--left', item.offsetLeft + 'px');
    track.style.setProperty('--top', item.offsetTop + 'px');
    track.style.setProperty('--size', item.offsetWidth + 'px');
    track.style.setProperty('--height', item.offsetHeight + 'px');
  };
  function reset() {
    drag = null;
    track.classList.remove('dragging');
    position(selected());
  }
  function nearest(x, y) {
    // The navigation wraps onto two rows on phones.
    const distance = item => Math.hypot(
      item.offsetLeft + item.offsetWidth / 2 - x,
      item.offsetTop + item.offsetHeight / 2 - y
    );
    return items.reduce((a, b) => distance(a) < distance(b) ? a : b);
  }

  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button || event.target !== selected()) return;
    drag = { id: event.pointerId, item: event.target, x: event.clientX, y: event.clientY };
  });
  track.addEventListener('pointermove', event => {
    const bounds = track.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    if (!reducedMotion.matches) track.style.setProperty('--shine', (x / bounds.width * 100) + '%');
    if (drag?.id !== event.pointerId) return;
    const delta = event.clientX - drag.x;
    if (!drag.active && Math.hypot(delta, event.clientY - drag.y) < 6) return;
    drag.active = true;
    track.setPointerCapture(event.pointerId);
    track.classList.add('dragging');
    drag.destination = nearest(x, event.clientY - bounds.top);
    const width = drag.destination.offsetWidth;
    const center = drag.item.offsetLeft + drag.item.offsetWidth / 2 + delta;
    const left = Math.max(2, Math.min(center - width / 2, bounds.width - width - 2));
    track.style.setProperty('--left', left + 'px');
    track.style.setProperty('--top', drag.destination.offsetTop + 'px');
    track.style.setProperty('--size', width + 'px');
  });
  track.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const destination = drag.destination;
    reset();
    // Pointer capture routes the ensuing native click to the track itself.
    if (destination && destination !== selected()) destination.click();
  });
  track.addEventListener('pointercancel', reset);
  track.addEventListener('pointerleave', () => {
    if (!drag?.active) reset();
  });

  const observer = new ResizeObserver(() => position(selected()));
  for (const item of items) observer.observe(item);
  return position;
}
const placeNav = glassTrack(document.querySelector('nav'));
const placeFilter = glassTrack(document.querySelector('.filters'));

// Keep drag angles unwrapped so the cube can turn through multiple revolutions.
const orbit = document.querySelector('.orbit');
const hand = orbit.parentElement;
let yaw = 45;
let pitch = -35.26;
let grab;
let moved = false;
function rotateCube() {
  orbit.style.setProperty('--turn', yaw + 'deg');
  orbit.style.setProperty('--pitch', pitch + 'deg');
}
orbit.hidden = false;
orbit.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button) return;
  orbit.setPointerCapture(event.pointerId);
  grab = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch };
  moved = false;
  orbit.classList.add('dragging');
});
orbit.addEventListener('pointermove', event => {
  if (event.pointerId !== grab?.id) return;
  const dx = event.clientX - grab.x;
  const dy = event.clientY - grab.y;
  if (Math.hypot(dx, dy) > 4) moved = true;
  if (!moved) return;
  yaw = grab.yaw + dx * 1.3;
  pitch = grab.pitch - dy * 1.3;
  rotateCube();
});
orbit.addEventListener('lostpointercapture', () => {
  grab = null;
  orbit.classList.remove('dragging');
});
orbit.addEventListener('click', event => {
  if (event.detail && moved) return;
  yaw += 120;
  pitch = -35.26;
  rotateCube();
});
orbit.addEventListener('keydown', event => {
  const directions = { ArrowRight: [30, 0], ArrowLeft: [-30, 0], ArrowDown: [0, -30], ArrowUp: [0, 30] };
  const step = directions[event.key];
  if (!step) return;
  event.preventDefault();
  yaw += step[0];
  pitch += step[1];
  rotateCube();
});
hand.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return;
  const bounds = hand.getBoundingClientRect();
  hand.style.setProperty('--glow-x', (event.clientX - bounds.left - bounds.width / 2) * .24 + 'px');
  hand.style.setProperty('--glow-y', (event.clientY - bounds.top - bounds.height / 2) * .24 + 'px');
});
hand.addEventListener('pointerleave', () => {
  hand.style.removeProperty('--glow-x');
  hand.style.removeProperty('--glow-y');
});

function updateThemeButton() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
  theme.setAttribute('aria-pressed', dark);
}

updateThemeButton();
theme.hidden = false;
systemDark.addEventListener('change', updateThemeButton);
function switchTheme() {
  root.dataset.theme = theme.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  updateThemeButton();
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
}
theme.addEventListener('click', () => {
  if (!document.startViewTransition || reducedMotion.matches) return switchTheme();
  const box = theme.getBoundingClientRect();
  root.style.setProperty('--origin', (box.left + box.width / 2) + 'px ' + (box.top + box.height / 2) + 'px');
  document.startViewTransition(switchTheme);
});

// Keep the active link in sync with short sections that share the last screen.
const nav = [...document.querySelectorAll('nav a')];
const sections = nav.map(link => document.querySelector(link.hash));
let currentLink;
function updateNav() {
  const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 2;
  let active = 0;
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].getBoundingClientRect().top <= 130) active = i;
  }
  if (atEnd) {
    // Short sections can share the last viewport. Respect a visible anchor.
    const anchor = document.getElementById(location.hash.slice(1));
    const target = sections.indexOf(anchor?.closest('section'));
    active = target >= 0 && !anchor.hidden && anchor.getBoundingClientRect().top >= 0
      ? target : sections.length - 1;
  }
  if (currentLink === nav[active]) return;
  currentLink?.removeAttribute('aria-current');
  currentLink = nav[active];
  currentLink.setAttribute('aria-current', 'location');
  placeNav(currentLink);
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
  document.getElementById('result-count').textContent = count === 1 ? '1 publication shown' : count + ' publications shown';
  placeFilter(filters.querySelector('[aria-pressed=true]'));
  updateNav();
}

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
  for (const item of document.querySelectorAll('.project, .apps article, .timeline li')) {
    if (item.getBoundingClientRect().top > innerHeight) arriving.observe(item);
  }
}

filters.hidden = false;
placeFilter(filters.querySelector('[aria-pressed=true]'));
for (const button of filters.children) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    filterProjects(button.dataset.filter);
    if (reducedMotion.matches) return;
    const visible = projects.filter(item => !item.hidden);
    visible.forEach((item, i) => {
      item.animate([
        { opacity: .5, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 315, delay: i * 35, easing: 'ease-out', fill: 'backwards' });
    });
  });
}
for (const link of document.querySelectorAll('.bio a')) {
  link.addEventListener('click', () => {
    if (document.querySelector(link.hash).hidden) filterProjects('all');
  });
}
function revealProject() {
  // Honor both old bookmarks and links followed while the page is open.
  if (location.hash === '#capc') return location.replace('#cpac');
  const project = projects.find(item => '#' + item.id === location.hash);
  if (project?.hidden) {
    filterProjects('all');
    project.scrollIntoView();
  }
}
window.addEventListener('hashchange', revealProject);
revealProject();

// Each article keeps its own playback position. Only the full-size dialog is shared.
const gallery = document.getElementById('demo');
const expanded = gallery.querySelector('.expanded');
const sourceLink = gallery.querySelector('.source-link');
const controls = document.getElementById('gallery-controls');
const previews = new Map();
let currentGallery;

function createPreview(showcase) {
  showcase.append(controls.content.cloneNode(true));
  const preview = showcase.querySelector('.visual');
  const slides = [...preview.querySelectorAll('[data-name]')];
  const single = slides.length === 1;
  // The two app links open full films. Their inline videos are short, silent excerpts.
  const film = single ? preview.href : null;
  showcase.querySelector('.dots').hidden = single;
  const playBadge = preview.querySelector('.play');
  const toggle = showcase.querySelector('.toggle');
  const label = showcase.dataset.label;
  let slide = 0;
  let inView = false;
  let playing = !reducedMotion.matches && !navigator.connection?.saveData;
  let slideTimer;

  function updatePlayback() {
    clearTimeout(slideTimer);
    const item = slides[slide];
    const active = playing && inView && !document.hidden && !document.querySelector('dialog[open]');
    if (single) toggle.hidden = !playing && !item.currentTime;
    toggle.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + (single ? label + ' preview' : 'slideshow'));
    toggle.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
    if (playBadge) playBadge.hidden = playing || item.tagName !== 'VIDEO';
    if (!active) {
      item.pause?.();
      return;
    }
    const next = slides[(slide + 1) % slides.length];
    if (next.tagName === 'IMG') next.loading = 'eager';
    if (item.tagName === 'VIDEO') {
      // Let the actual end of each clip trigger its transition, even on slow connections.
      item.play().catch(error => {
        if (error.name === 'AbortError' || item !== slides[slide]) return;
        playing = false;
        updatePlayback();
      });
    } else {
      // Stagger picture-only rows to avoid simultaneous transitions.
      slideTimer = setTimeout(() => selectSlide(slide + 1), Number(showcase.dataset.interval) || 5200);
    }
  }

  function selectSlide(index = slide) {
    const old = slides[slide];
    old.pause?.();
    slide = (index + slides.length) % slides.length;
    const item = slides[slide];
    if (old !== item && item.tagName === 'VIDEO') item.currentTime = 0;
    slides.forEach((media, i) => {
      media.hidden = i !== slide;
      dots[i].setAttribute('aria-pressed', i === slide);
    });
    if (!single) {
      preview.href = item.src;
      preview.setAttribute('aria-label', 'Expand ' + label + ' · ' + item.dataset.name);
    }
    updatePlayback();
    if (gallery.open && currentGallery?.showcase === showcase) {
      showExpanded(item, showcase.dataset, slide, slides.length, film);
    }
  }

  const dots = slides.map((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = item.dataset.name;
    button.setAttribute('aria-label', 'Show ' + item.dataset.name);
    button.addEventListener('click', () => selectSlide(index));
    showcase.querySelector('.dots').append(button);
    item.addEventListener('ended', () => {
      if (item !== slides[slide] || !playing || gallery.open) return;
      if (single) {
        playing = false;
        item.load(); // Return to the poster after one preview.
      }
      selectSlide(slide + 1);
    });
    return button;
  });

  toggle.addEventListener('click', () => {
    playing = !playing;
    updatePlayback();
  });
  showcase.querySelector('.enlarge').addEventListener('click', () => preview.click());
  selectSlide();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .45;
      updatePlayback();
    }, { threshold: .45 }).observe(preview);
  } else {
    inView = true;
    updatePlayback();
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      playing = false;
      updatePlayback();
    }
  });

  if (single) return { showcase, updatePlayback, selectSlide };
  // A horizontal swipe chooses a slide. A tap opens the larger view.
  let swipe;
  preview.addEventListener('pointerdown', event => {
    if (event.button || !event.isPrimary) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
    preview.setPointerCapture(event.pointerId);
  });
  preview.addEventListener('pointercancel', () => { swipe = null; });
  preview.addEventListener('pointerup', event => {
    if (event.pointerId !== swipe?.id) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    if (Math.abs(dx) < Math.max(32, Math.abs(dy) * 1.3)) return;
    swipe.moved = true;
    selectSlide(slide + (dx < 0 ? 1 : -1));
  });
  preview.addEventListener('click', event => {
    if (event.detail && swipe?.moved) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    swipe = null;
  });
  showcase.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    selectSlide(slide + (event.key === 'ArrowRight' ? 1 : -1));
    if (event.target.closest('.dots')) dots[slide].focus();
  });

  return { showcase, updatePlayback, selectSlide, step: direction => selectSlide(slide + direction) };
}

for (const showcase of document.querySelectorAll('.showcase')) {
  previews.set(showcase.closest('article'), createPreview(showcase));
}
function syncPlayback() {
  for (const preview of previews.values()) preview.updatePlayback();
}
document.addEventListener('visibilitychange', syncPlayback);

// The viewer stays on the chosen figure while someone is reading or zooming.
function showExpanded(media, paper, index, count, film) {
  const item = media.cloneNode();
  const isVideo = item.tagName === 'VIDEO';
  const title = isVideo ? paper.label + ' · ' + item.dataset.name : item.dataset.name.replace('Figure ', 'Figure\u00a0');
  document.getElementById('demo-title').textContent = title;
  for (const control of gallery.querySelectorAll('.counter, .previous, .next')) {
    control.hidden = count === 1;
  }
  gallery.querySelector('.counter').textContent = (index + 1) + ' / ' + count;
  gallery.querySelector('.figure-credit').textContent = isVideo ? '' : paper.credit;
  const isDownload = Boolean(film);
  sourceLink.toggleAttribute('download', isDownload);
  sourceLink.querySelector('use').setAttribute('href', isDownload ? '#download' : '#out');
  sourceLink.target = isDownload ? '_self' : '_blank';
  expanded.querySelector('video')?.pause();
  expanded.classList.toggle('portrait', !isVideo && item.height > item.width);
  if (isVideo) {
    item.controls = true;
    if (film) {
      item.src = film;
      item.removeAttribute('muted');
      item.setAttribute('aria-label', title);
    }
    item.muted = !film;
    expanded.replaceChildren(item);
    const download = film && media.closest('article').querySelector('.download');
    sourceLink.querySelector('span').textContent = download ? 'Download ' + paper.label + ' DMG' : paper.videoCaption;
    sourceLink.href = download ? download.href : paper.videoSource;
    item.play().catch(() => {}); // Native controls remain available.
  } else {
    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.setAttribute('aria-label', 'Zoom figure');
    zoom.setAttribute('aria-pressed', false);
    zoom.style.setProperty('--max-zoom', item.width + 'px');
    item.loading = 'eager';
    zoom.append(item);
    expanded.replaceChildren(zoom);
    sourceLink.querySelector('span').textContent = 'Full-size figure';
    sourceLink.href = item.src;
    zoom.addEventListener('click', event => {
      const rect = item.getBoundingClientRect();
      const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
      const y = event.detail ? (event.clientY - rect.top) / rect.height : .5;
      zoom.setAttribute('aria-pressed', zoom.getAttribute('aria-pressed') !== 'true');
      expanded.scrollLeft = x * expanded.scrollWidth - expanded.clientWidth / 2;
      expanded.scrollTop = y * expanded.scrollHeight - expanded.clientHeight / 2;
    });
  }
  expanded.scrollTo(0, 0);
}
gallery.querySelector('.previous').addEventListener('click', () => currentGallery?.step?.(-1));
gallery.querySelector('.next').addEventListener('click', () => currentGallery?.step?.(1));
gallery.addEventListener('keydown', event => {
  if (!currentGallery?.step || event.target.matches('video, .expanded [aria-pressed=true]')) return;
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  currentGallery.step(event.key === 'ArrowRight' ? 1 : -1);
});
gallery.addEventListener('close', () => {
  if (gallery.open) return;
  currentGallery = null;
  const video = expanded.querySelector('video');
  if (video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  expanded.replaceChildren();
});

// Real links still point to the media and citation if dialogs are unavailable.
for (const link of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(link.dataset.dialog);
  if (!dialog.showModal) continue;
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const top = window.scrollY;
    dialog.showModal();
    dialog.scrollTop = 0;
    window.scrollTo({ top, behavior: 'instant' });
    if (dialog === gallery) {
      currentGallery = previews.get(link.closest('article'));
      currentGallery.selectSlide(link.hasAttribute('data-figure') ? Number(link.dataset.figure) : undefined);
    }
    syncPlayback();
  });
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('close', syncPlayback);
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
