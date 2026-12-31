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

// Keep previews available when moving from a title to its resources.
const rows = Array.from(document.querySelectorAll('[data-work]'));
const previews = document.querySelectorAll('[data-preview]');
function showWork(row) {
  if (row.classList.contains('selected')) return;
  rows.forEach(item => item.classList.toggle('selected', item === row));
  previews.forEach(panel => { panel.hidden = panel.dataset.preview !== row.dataset.work; });
  document.dispatchEvent(new CustomEvent('previewchange', {detail: rows.indexOf(row)}));
}

rows.forEach(row => {
  row.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') showWork(row);
  });
  row.addEventListener('focus', () => showWork(row));
});
if (rows.length) showWork(rows[0]);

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
