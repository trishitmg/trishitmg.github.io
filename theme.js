// Read the visitor's preferences before the first paint.
(() => {
  const root = document.documentElement;
  const themes = ['light', 'sepia', 'dark'];
  const symbols = ['sun', 'book-open', 'moon'];
  function get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Private browsing */ }
  }
  const saved = get('theme');
  root.dataset.theme = themes.includes(saved) ? saved : 'light';
  let sound = get('sound') !== 'off';
  let audio;
  let lastSound = -Infinity;

  function tone(frequency) {
    if (!sound || !audio || performance.now() - lastSound < 85) return;
    lastSound = performance.now();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.68, now + 0.09);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Browsers allow audio after the visitor's first gesture.
  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !sound) return;
    try {
      if (!audio) audio = new Audio();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch { /* The page works even if audio is unavailable. */ }
  }
  document.addEventListener('pointerdown', unlock);
  document.addEventListener('keydown', unlock);
  document.addEventListener('click', event => {
    if (event.target.closest('a, button:not([data-sound])')) {
      unlock();
      tone(event.target.closest('[data-theme-toggle]') ? 910 : 690);
    }
  });
  document.addEventListener('previewchange', event => tone(430 + 48 * event.detail));

  document.addEventListener('DOMContentLoaded', () => {
    const speaker = document.querySelector('[data-sound]');
    const button = document.querySelector('[data-theme-toggle]');
    function paintSound() {
      speaker.setAttribute('aria-pressed', String(sound));
      speaker.title = sound ? 'Mute sounds' : 'Enable sounds';
      speaker.querySelector('i').className = sound ? 'fa fa-volume-high' : 'fa fa-volume-xmark';
    }
    function paintTheme(theme) {
      root.dataset.theme = theme;
      const index = themes.indexOf(theme);
      const next = themes[(index + 1) % themes.length];
      button.title = 'Theme: ' + theme + '. Switch to ' + next;
      button.setAttribute('aria-label', button.title);
      button.querySelector('i').className = 'fa fa-' + symbols[index];
      document.querySelectorAll('img[data-themed]').forEach(img => {
        const suffix = theme === 'light' ? '.svg' : '-' + theme + '.svg';
        const src = img.getAttribute('src').replace(/(?:-sepia|-dark)?\.svg$/, suffix);
        if (src !== img.getAttribute('src')) img.setAttribute('src', src);
      });
    }
    speaker.addEventListener('click', () => {
      sound = !sound;
      store('sound', sound ? 'on' : 'off');
      paintSound();
      unlock();
      tone(870);
    });
    button.addEventListener('click', () => {
      const next = themes[(themes.indexOf(root.dataset.theme) + 1) % themes.length];
      store('theme', next);
      const box = button.getBoundingClientRect();
      root.style.setProperty('--x', box.left + box.width / 2 + 'px');
      root.style.setProperty('--y', box.top + box.height / 2 + 'px');
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.startViewTransition(() => paintTheme(next));
      } else {
        paintTheme(next);
      }
    });
    function sync() {
      sound = get('sound') !== 'off';
      paintSound();
      const theme = get('theme');
      paintTheme(themes.includes(theme) ? theme : root.dataset.theme);
    }
    sync();
    window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  });
})();
