// Read the visitor's preferences before the first paint.
(() => {
  const root = document.documentElement;
  const themes = ['light', 'sepia', 'dark'];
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
  let pending;
  let attemptedHoverResume = false;
  let lastSound = -Infinity;
  let lastPointerAction;
  const interactive = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [role="button"]';
  const control = target => target instanceof Element ? target.closest(interactive) : null;

  function play(frequency, action = false) {
    if (!sound || audio?.state !== 'running') return;
    const time = performance.now();
    if (time - lastSound < (action ? 15 : 70)) return;
    lastSound = time;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(frequency * .68, now + .09);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(action ? .042 : .028, now + .005);
    gain.gain.exponentialRampToValueAtTime(.0001, now + .095);
    osc.connect(gain).connect(audio.destination);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    osc.start(now);
    osc.stop(now + .1);
  }

  function flushSound() {
    if (audio?.state !== 'running' || !pending) return;
    const note = pending;
    pending = undefined;
    // Never replay an old hover or a backlog of clicks after autoplay is unlocked.
    if (performance.now() - note.time < 350) play(note.frequency, note.action);
  }

  function unlock(gesture = false) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !sound) return;
    try {
      if (!audio || audio.state === 'closed') {
        audio = new Audio();
        attemptedHoverResume = false;
        audio.addEventListener('statechange', flushSound);
      }
      if (audio.state === 'running') { flushSound(); return; }
      // Try on the very first hover, including visits where autoplay is allowed.
      // A blocked resume may remain pending, so a real gesture always retries.
      if (gesture || !attemptedHoverResume) {
        attemptedHoverResume = true;
        audio.resume().then(flushSound).catch(() => {});
      }
    } catch { /* The page works even if audio is unavailable. */ }
  }

  function tone(frequency, action = false, gesture = false) {
    if (!sound) return;
    if (audio?.state === 'running') { play(frequency, action); return; }
    pending = {frequency, action, time: performance.now()};
    unlock(gesture);
  }

  function actionFrequency(element) {
    return element?.matches('[data-theme-toggle]') ? 910 : 690;
  }

  // The whole page accepts gestures: no theme or sound button is required.
  // Mouse hover itself is not a user activation in browsers that block autoplay.
  document.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse') return;
    const element = control(event.target);
    if (element && !element.contains(event.relatedTarget)) {
      const row = element.matches('[data-work]');
      const index = row ? Array.from(document.querySelectorAll('[data-work]')).indexOf(element) : -1;
      tone(index >= 0 ? 430 + 48 * index : 520);
    }
  });
  document.addEventListener('focusin', event => {
    const element = control(event.target);
    if (element?.matches(':focus-visible')) tone(520);
  });
  function pointerAction(event) {
    if (audio?.state !== 'running') pending = undefined;
    unlock(true);
    if (event.button !== 0) return;
    const element = control(event.target);
    if (!element || element.matches('[data-sound]')) return;
    lastPointerAction = {element, time: performance.now()};
    tone(actionFrequency(element), true, true);
  }
  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') pointerAction(event);
  }, true);
  document.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') pointerAction(event);
  }, true);
  document.addEventListener('keydown', () => {
    if (audio?.state !== 'running') pending = undefined;
    unlock(true);
  }, true);
  document.addEventListener('click', event => {
    unlock(true);
    const element = control(event.target);
    if (!element || element.matches('[data-sound]')) return;
    // Pointer actions already sound before navigation; keyboard clicks sound here.
    if (event.detail && lastPointerAction?.element === element && performance.now() - lastPointerAction.time < 700) return;
    tone(actionFrequency(element), true, true);
  }, true);

  // Use the same Font Awesome icon family as the rest of the header.
  const symbols = ['sun', 'book-open', 'moon'];

  document.addEventListener('DOMContentLoaded', () => {
    const speaker = document.querySelector('[data-sound]');
    const button = document.querySelector('[data-theme-toggle]');
    function paintSound() {
      if (!speaker) return;
      speaker.setAttribute('aria-pressed', String(sound));
      speaker.setAttribute('aria-label', sound ? 'Mute sounds' : 'Enable sounds');
      speaker.title = sound ? 'Mute sounds' : 'Enable sounds';
      speaker.querySelector('i').className = sound ? 'fa fa-volume-high' : 'fa fa-volume-xmark';
    }
    function paintTheme(theme) {
      root.dataset.theme = theme;
      if (button) {
        const next = themes[(themes.indexOf(theme) + 1) % themes.length];
        button.title = 'Theme: ' + theme + '. Switch to ' + next;
        button.setAttribute('aria-label', button.title);
        button.querySelector('i').className = 'fa fa-' + symbols[themes.indexOf(theme)];
      }
      document.querySelectorAll('img[data-themed]').forEach(img => {
        const suffix = theme === 'light' ? '.svg' : '-' + theme + '.svg';
        const src = img.getAttribute('src').replace(/(?:-sepia|-dark)?\.svg$/, suffix);
        if (src !== img.getAttribute('src')) img.setAttribute('src', src);
      });
    }
    speaker?.addEventListener('click', () => {
      sound = !sound;
      store('sound', sound ? 'on' : 'off');
      pending = undefined;
      paintSound();
      if (sound) tone(870, true, true);
    });
    let transition;
    button?.addEventListener('click', () => {
      if (transition) return;
      const from = root.dataset.theme;
      const next = themes[(themes.indexOf(from) + 1) % themes.length];
      store('theme', next);
      const box = button.getBoundingClientRect();
      root.style.setProperty('--x', box.left + box.width / 2 + 'px');
      root.style.setProperty('--y', box.top + box.height / 2 + 'px');
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        // Keep the circular reveal originating at the theme button.
        transition = document.startViewTransition(() => paintTheme(next));
        transition.finished.catch(() => {}).finally(() => { transition = undefined; });
      } else {
        paintTheme(next);
      }
    });
    function sync() {
      sound = get('sound') !== 'off';
      if (!sound) pending = undefined;
      paintSound();
      const theme = get('theme');
      paintTheme(themes.includes(theme) ? theme : root.dataset.theme);
      // If the browser already permits autoplay, prepare the context immediately.
      if (sound) {
        try {
          if (navigator.userActivation?.hasBeenActive || navigator.getAutoplayPolicy?.('audiocontext') === 'allowed') unlock();
        } catch { /* Autoplay policy detection is optional. */ }
      }
    }
    sync();
    window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  });
})();
