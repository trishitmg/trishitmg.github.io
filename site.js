// Image comparison, figure enlargement, and citation copying. No dependencies.
document.querySelectorAll('[data-comparison]').forEach(group=>{
  const range=group.querySelector('input[type="range"]');
  const overlay=group.querySelector('.overlay');
  const divider=group.querySelector('.divider');
  const output=group.querySelector('output');
  const update=()=>{const n=Number(range.value);overlay.style.clipPath=`inset(0 ${100-n}% 0 0)`;divider.style.left=`${n}%`;output.textContent=`${n}%`;};
  range.addEventListener('input',update);update();
});
const viewer=document.querySelector('.lightbox');
if(viewer){
  document.querySelectorAll('[data-enlarge]').forEach(button=>button.addEventListener('click',()=>{
    viewer.querySelector('img').src=button.querySelector('img').src;
    viewer.querySelector('img').alt=button.querySelector('img').alt;
    viewer.querySelector('.lightbox-title').textContent=button.dataset.enlarge;
    viewer.showModal();
  }));
  viewer.querySelector('[data-close]').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close();});
}
document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
  const text=document.getElementById(button.dataset.copy).textContent;
  const status=button.parentElement.querySelector('[role="status"]');
  try{await navigator.clipboard.writeText(text);status.textContent='Citation copied.';}
  catch{status.textContent='Select the citation above and copy it manually.';}
}));

// Homepage previews. Three ways to see one, depending on the room and the pointer:
// wide screens keep a card beside the list; narrow touch screens open the row in place;
// narrow windows with a mouse show the card next to the pointer.
const rows = Array.from(document.querySelectorAll('[data-work]'));
const card = document.querySelector('.preview');
if (rows.length && card) {
  const wide = matchMedia('(min-width: 900px)');
  const canHover = matchMedia('(hover: hover) and (pointer: fine)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const panels = Array.from(card.querySelectorAll('[data-preview]'));
  const panelFor = row => panels.find(panel => panel.dataset.preview === row.dataset.work);
  const first = rows.find(row => row.matches('.work-row'));   // area headings are rows too
  let pointer = 'mouse';   // the last kind of pointer used; some browsers omit it on click
  let openRow, drawer;

  function select(row) {
    if (wide.matches) rows.forEach(item => item.classList.toggle('selected', item === row));
    panels.forEach(panel => { panel.hidden = panel !== panelFor(row); });
  }

  // --- opening in place
  function closeRow() {
    if (!openRow) return;
    const panel = panelFor(openRow);
    panel.hidden = true;
    card.append(panel);
    drawer.remove();
    openRow.setAttribute('aria-expanded', 'false');
    openRow = drawer = undefined;
  }
  function toggleRow(row) {
    const reopen = row !== openRow;
    const before = row.getBoundingClientRect().top;
    closeRow();
    // Closing a row above this one must not move the one being tapped.
    scrollBy({top: row.getBoundingClientRect().top - before, behavior: 'instant'});
    if (!reopen) return;
    const panel = panelFor(row);
    drawer = makeElement('div', 'drawer');
    const clip = document.createElement('div');
    panel.hidden = false;
    clip.append(panel);
    drawer.append(clip);
    (row.closest('h2') || row).after(drawer);
    row.setAttribute('aria-expanded', 'true');
    openRow = row;
    drawer.getBoundingClientRect();
    drawer.classList.add('is-open');
  }

  // --- following the pointer
  let x = 0, y = 0, atX = 0, atY = 0, following = false;
  function follow() {
    if (!following) return;
    const ease = calm.matches ? 1 : .22;
    atX += (x - atX) * ease;
    atY += (y - atY) * ease;
    card.style.translate = atX + 'px ' + atY + 'px';
    requestAnimationFrame(follow);
  }
  function aim(event) {
    const width = card.offsetWidth, height = card.offsetHeight;
    x = event.clientX + 26;
    if (x + width > innerWidth - 12) x = Math.max(12, event.clientX - width - 26);
    y = Math.min(Math.max(84, event.clientY - height / 2), innerHeight - height - 12);
    if (!following) { atX = x; atY = y; following = true; card.classList.add('on'); follow(); }
  }
  function stopFollowing() { following = false; card.classList.remove('on'); }

  function arrange() {
    closeRow();
    stopFollowing();
    card.style.translate = '';
    card.classList.toggle('floating', !wide.matches && canHover.matches);
    rows.forEach(row => {
      row.classList.remove('selected');
      if (!wide.matches && !canHover.matches) row.setAttribute('aria-expanded', 'false');
      else row.removeAttribute('aria-expanded');
    });
    select(first);
  }

  document.addEventListener('pointerdown', event => { pointer = event.pointerType; }, true);
  document.addEventListener('keydown', () => { pointer = 'keyboard'; }, true);
  rows.forEach(row => {
    row.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') select(row);
    });
    row.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse' && !wide.matches && canHover.matches) aim(event);
    });
    row.addEventListener('focus', () => { if (wide.matches && pointer === 'keyboard') select(row); });
    row.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      const touch = (event.pointerType || pointer) !== 'mouse' && pointer !== 'keyboard';
      if (wide.matches) {
        // The first tap shows the card; a second tap opens the project.
        if (touch && !row.classList.contains('selected')) { event.preventDefault(); select(row); }
      } else if (row.hasAttribute('aria-expanded')) {
        event.preventDefault();
        toggleRow(row);
      }
    });
  });
  document.getElementById('research').addEventListener('pointerleave', stopFollowing);
  wide.addEventListener('change', arrange);
  canHover.addEventListener('change', arrange);
  arrange();
}

// Project pages: contents list, folded derivations and equations that fit the column.
const contents = document.querySelector('.contents');
if (contents) {
  const button = contents.querySelector('button');
  const links = Array.from(contents.querySelectorAll('a'));
  button.addEventListener('click', () => {
    button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
  });
  links.forEach(link => link.addEventListener('click', () => button.setAttribute('aria-expanded', 'false')));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let queued = false;
  function mark() {
    queued = false;
    let current = sections.findLastIndex?.(section => section.getBoundingClientRect().top < innerHeight * .35) ?? -1;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, {passive: true});
  mark();
}

const formulas = Array.from(document.querySelectorAll('.formula'));
function fitFormulas() {
  formulas.forEach(box => {
    if (!box.clientWidth) return;   // inside a closed fold; fitted when it opens
    box.classList.remove('scrolls');
    box.style.fontSize = '';
    const need = box.scrollWidth, room = box.clientWidth;
    if (need > room + 1) {
      box.style.fontSize = Math.max(.74, room / need * .985) + 'em';
      if (box.scrollWidth > box.clientWidth + 2) box.classList.add('scrolls');
    }
  });
}
if (formulas.length) {
  formulas.forEach(box => box.addEventListener('scroll', () => {
    box.classList.toggle('scrolls', box.scrollLeft + box.clientWidth < box.scrollWidth - 2);
  }, {passive: true}));
  addEventListener('load', () => window.MathJax?.startup?.promise?.then(fitFormulas));
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; fitFormulas(); } });
  document.querySelectorAll('.fold').forEach(fold => fold.addEventListener('toggle', fitFormulas));
  addEventListener('beforeprint', () => document.querySelectorAll('.fold').forEach(fold => { fold.open = true; }));
}

// Both reductions operate on the same contributions, one dependency level per tick.
function reductionSteps(values) {
  const serial = [values[0]];
  const tree = [values];
  for (const value of values.slice(1)) serial.push(serial.at(-1) + value);
  while (tree.at(-1).length > 1) {
    const row = tree.at(-1);
    const sums = [];
    for (let i = 0; i < row.length; i += 2) sums.push(row[i] + (row[i + 1] ?? 0));
    tree.push(sums);
  }
  return {serial, tree};
}

function makeElement(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function setupReduction(demo) {
  const values = demo.dataset.values.split(' ').map(Number);
  const {serial, tree} = reductionSteps(values);
  const last = serial.length - 1;
  const depth = tree.length - 1;
  const plots = demo.querySelector('.cuda-plots');
  const status = demo.querySelector('.cuda-status');
  const run = demo.querySelector('[data-run]');
  const step = demo.querySelector('[data-step]');
  let tick = 0;
  let timer;
  let interacted = false;

  function panel(title) {
    const block = makeElement('div', 'cuda-panel');
    const label = makeElement('div', 'cuda-label', title);
    const count = makeElement('span', 'cuda-count');
    label.append(count);
    block.append(label);
    plots.append(block);
    return {block, count};
  }

  function level(block, numbers, kind) {
    const row = makeElement('div', 'cuda-level ' + kind);
    const cells = numbers.map(number => {
      const cell = makeElement('span', 'cuda-cell', number);
      row.append(cell);
      return cell;
    });
    block.append(row);
    return cells;
  }

  const loop = panel('Serial loop');
  const inputs = level(loop.block, values, 'cuda-inputs');
  const totals = level(loop.block, serial, 'cuda-totals');
  const parallel = panel('Parallel tree');
  const layers = tree.map(row => level(parallel.block, row, 'cuda-branch'));

  function paint() {
    const round = Math.min(depth, tick);
    loop.count.textContent = tick + ' / ' + last + ' additions';
    parallel.count.textContent = round + ' / ' + depth + ' rounds';
    inputs.forEach((cell, i) => cell.classList.toggle('used', i <= tick));
    totals.forEach((cell, i) => {
      cell.classList.toggle('used', i <= tick);
      cell.classList.toggle('current', i === tick);
    });
    layers.forEach((cells, i) => cells.forEach(cell => {
      cell.classList.toggle('used', i <= round);
      cell.classList.toggle('current', i === round && i > 0);
    }));
    if (!tick) {
      status.textContent = 'Both methods start with the same eight weighted contributions.';
    } else if (tick === last) {
      status.textContent = 'Both sums equal ' + serial[last] + '. Seven serial additions, three parallel rounds.';
    } else if (tick >= depth) {
      status.textContent = 'Tree finished: ' + tree[depth][0] + '. Serial sum so far: ' + serial[tick] + '.';
    } else {
      status.textContent = 'Serial sum: ' + serial[tick] + '. Parallel partial sums: ' + tree[round].join(', ') + '.';
    }
    run.textContent = timer ? 'Pause' : tick === last ? 'Replay' : tick ? 'Resume' : 'Run both';
    step.textContent = tick === last ? 'Reset' : 'Step';
  }

  function pause() {
    clearInterval(timer);
    timer = undefined;
  }
  function play() {
    if (tick === last) tick = 0;
    timer = setInterval(() => {
      tick++;
      if (tick === last) pause();
      paint();
    }, 650);
    paint();
  }
  run.addEventListener('click', () => {
    interacted = true;
    if (timer) { pause(); paint(); }
    else play();
  });
  step.addEventListener('click', () => {
    interacted = true;
    pause();
    tick = tick === last ? 0 : tick + 1;
    paint();
  });
  demo.querySelector('.cuda-controls').hidden = false;
  paint();

  // Start once on entering the viewport. Manual stepping is always available.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < .55) return;
      observer.disconnect();
      if (!interacted && !timer) play();
    }, {threshold: .55});
    observer.observe(demo);
  }
}
document.querySelectorAll('[data-reduction]').forEach(setupReduction);

// One shared zero-based time axis for all six models. The table is the source of truth.
function drawBenchmarks(chart) {
  const details = chart.parentElement.querySelector('.cuda-data');
  const models = Array.from(details.querySelectorAll('tbody tr'), row =>
    Array.from(row.cells, cell => cell.textContent.trim())
  );
  const maxTime = Math.max(...models.flatMap(row => row.slice(1, 3).map(Number)));
  if (!(maxTime > 0)) return;
  for (const [name, serial, parallel, speedup] of models) {
    const row = makeElement('div', 'cuda-model');
    row.append(makeElement('span', 'cuda-model-name', name));
    const bars = makeElement('div', 'cuda-bars');
    for (const [label, time] of [['Serial', serial], ['Parallel', parallel]]) {
      const line = makeElement('div', 'cuda-measure');
      const track = makeElement('span', 'cuda-track');
      const fill = makeElement('span', 'cuda-fill');
      fill.style.width = (Number(time) / maxTime * 100) + '%';
      track.append(fill);
      line.append(makeElement('span', 'sr-only', label + ' '), track, makeElement('span', 'cuda-ms', time + ' ms'));
      bars.append(line);
    }
    const ratio = makeElement('strong', 'cuda-factor', speedup);
    ratio.append(makeElement('span', 'sr-only', ' speedup'));
    row.append(bars, ratio);
    chart.append(row);
  }
  chart.hidden = false;
  details.open = false;
}
document.querySelectorAll('[data-bench]').forEach(drawBenchmarks);
