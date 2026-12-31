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

// The project page and homepage use the same reduction tree.
const stages = [
  'Each lane starts with a partial sum. For NECTR, a lane can accumulate both weighted intensity and weight mass.',
  'Four pairs add simultaneously. Each pair combines two contributions into one partial sum, leaving four.',
  'Two pairs add simultaneously. Each remaining sum now contains four of the original contributions.',
  'One addition combines the two partial sums. All eight contributions have been added in three rounds.'
];
const stageLabels = [
  'Eight input contributions before reduction',
  'Eight contributions reduced to four partial sums',
  'Eight contributions reduced to two partial sums',
  'Eight contributions reduced to one sum'
];

document.querySelectorAll('[data-reduction]').forEach(tree => {
  const layers = tree.querySelectorAll('.tree-layer');
  const buttons = tree.querySelectorAll('.rounds button');
  buttons.forEach((button, stage) => {
    button.addEventListener('click', () => {
      layers.forEach((layer, i) => layer.classList.toggle('reached', i <= stage));
      buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === stage)));
      tree.querySelector('svg').setAttribute('aria-label', stageLabels[stage]);
      tree.querySelector('.tree-note').textContent = stages[stage];
    });
  });
});
