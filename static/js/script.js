const families = [
  'All','Alkali Metals','Alkaline Earth Metals','Transition Metals','Post-Transition Metals','Metalloids','Nonmetals','Halogens','Noble Gases','Lanthanides','Actinides'
];
const states = ['All','Solid','Liquid','Gas'];
const propertyModes = [
  {id:'all', label:'All'},
  {id:'atomicNumber', label:'Atomic Number'},
  {id:'atomicMass', label:'Atomic Mass'},
  {id:'block', label:'Block'},
  {id:'electronicConfiguration', label:'Electronic Configuration'},
  {id:'density', label:'Density'},
  {id:'atomicRadius', label:'Atomic Radius'},
  {id:'radioactivity', label:'Radioactivity'}
];
const viewModes = [
  {id:'default', label:'default'}, {id:'round', label:'round'}, {id:'sphere', label:'spherical'},
  {id:'box', label:'box'}, {id:'threed', label:'3D'}, {id:'fived', label:'5D'}
];
const propertyShort = {
  atomicNumber:'No.', atomicMass:'Mass', block:'Block', electronicConfiguration:'Config', density:'Density', atomicRadius:'Radius', radioactivity:'Radio'
};
const meanings = [
  ['Atomic Number','Number of protons in the nucleus','atomicNumber'],
  ['Atomic Mass (Atomic Weight)','Total mass of protons and neutrons','atomicMass'],
  ['Symbol','Short abbreviation of the element','symbol'],
  ['Name','Full name of the element','name'],
  ['Period','Horizontal row in the periodic table','period'],
  ['Group','Vertical column in the periodic table','group'],
  ['Block','s, p, d, or f block based on electron configuration','block'],
  ['Electronic Configuration','Arrangement of electrons in shells and orbitals','electronicConfiguration'],
  ['Valency','Combining capacity of an element','valency'],
  ['Oxidation States','Possible charges an element can have','oxidationStates'],
  ['Classification','Metal, Nonmetal, Metalloid','classification'],
  ['State at Room Temperature','Solid, Liquid, Gas','state'],
  ['Density','Mass per unit volume','density'],
  ['Melting Point','Temperature at which solid becomes liquid','meltingPoint'],
  ['Boiling Point','Temperature at which liquid becomes gas','boilingPoint'],
  ['Electronegativity','Ability to attract electrons','electronegativity'],
  ['Ionization Energy','Energy required to remove an electron','ionizationEnergy'],
  ['Atomic Radius','Size of the atom','atomicRadius'],
  ['Crystal Structure','Arrangement of atoms in solid form','crystalStructure'],
  ['Natural/Synthetic','Occurs naturally or made artificially','naturalSynthetic'],
  ['Radioactivity','Whether the element is radioactive','radioactivity']
];
let activeFamily = 'All', activeState = 'All', activeProperty = 'all', activeView = 'default';
let rotX = -8, rotY = 0, rotZ = 0, isDragging = false, startX = 0, startY = 0;
let downElement = null, dragDistance = 0;

const scene = document.getElementById('scene');
const stage = document.getElementById('stage');
const visibleCount = document.getElementById('visibleCount');
const viewTitle = document.getElementById('viewTitle');
const dialog = document.getElementById('detailDialog');
const detailContent = document.getElementById('detailContent');

function makeButtons(containerId, items, active, cb){
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  items.forEach(item => {
    const id = typeof item === 'string' ? item : item.id;
    const label = typeof item === 'string' ? item : item.label;
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (id === active ? ' active' : '');
    btn.textContent = label;
    btn.type = 'button';
    btn.addEventListener('click', () => cb(id));
    container.appendChild(btn);
  });
}
function compactRadio(el){
  if(String(el.radioactivity).startsWith('No')) return 'No';
  return el.naturalSynthetic === 'Synthetic' ? 'Yes — high/unstable' : 'Yes — isotope varies';
}
function propValue(el, prop){
  if(prop === 'radioactivity') return compactRadio(el);
  if(prop === 'block') return `${String(el.block).toUpperCase()} block`;
  return el[prop] ?? 'Unknown';
}
function isVisible(el){
  const famOk = activeFamily === 'All' || el.family === activeFamily;
  const stateOk = activeState === 'All' || el.state === activeState;
  return famOk && stateOk;
}
function tileHTML(el){
  const meta = activeProperty === 'all'
    ? `${el.atomicMass}<br>${el.family}`
    : `<b>${propertyShort[activeProperty] || ''}</b>: ${propValue(el, activeProperty)}`;
  return `<span class="num">${el.atomicNumber}</span><div class="sym">${el.symbol}</div><div class="name">${el.name}</div><div class="meta">${meta}</div>`;
}
function tile5DHTML(el){
  const meta = activeProperty === 'all'
    ? `${el.atomicMass}<br>${el.family}`
    : `<b>${propertyShort[activeProperty] || ''}</b>: ${propValue(el, activeProperty)}`;
  const shellCount = Math.min((el.shells || []).length || 3, 4);
  const rings = Array.from({length:shellCount}, (_, i) => `<i class="orbit orbit-${i+1}"></i>`).join('');
  return `<span class="num">${el.atomicNumber}</span><div class="sym">${el.symbol}</div><div class="name">${el.name}</div><div class="meta">${meta}</div>
    <div class="atom-real" aria-hidden="true">${rings}<span class="nucleus">${el.symbol}</span></div>
    <div class="real-caption"><b>${el.name}</b><small>${el.state} • ${el.family}</small></div>`;
}
function render(){
  const filtered = ELEMENTS.filter(isVisible);
  visibleCount.textContent = filtered.length;
  scene.innerHTML = '';
  const gridLikeView = activeView === 'default' || activeView === 'fived';
  scene.className = gridLikeView ? 'scene' : 'scene spatial';
  stage.className = `stage ${activeView === 'default' ? 'default-view' : activeView + '-view'}`;
  stage.scrollTop = 0; stage.scrollLeft = 0;
  viewTitle.textContent = ({default:'Default periodic element structure', round:'Round ball orbit structure', sphere:'Spherical 3D structure', box:'Box / cube structure', threed:'3D helix structure', fived:'5D hyper-orbit structure'})[activeView];
  filtered.forEach((el, idx) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'element';
    tile.style.setProperty('--el-color', el.color || '#7dd3fc');
    tile.innerHTML = activeView === 'fived' ? tile5DHTML(el) : tileHTML(el);
    tile.title = `${el.name} (${el.symbol})`;
    tile.dataset.atomicNumber = el.atomicNumber;
    tile.addEventListener('click', e => {
      // Default table uses the normal click. Rotatable views use pointerup below,
      // because pointer-capture during drag can cancel the browser click event.
      if(activeView !== 'default') return;
      e.stopPropagation();
      openDetails(el);
    });
    if(gridLikeView) {
      tile.style.gridColumn = el.xpos;
      tile.style.gridRow = el.ypos;
    } else {
      tile.style.transform = spatialTransform(activeView, idx, filtered.length, el);
    }
    scene.appendChild(tile);
  });
  applyRotation();
}
function spatialTransform(view, i, n, el){
  const a = (i / Math.max(n,1)) * Math.PI * 2;
  if(view === 'round'){
    const r = Math.min(stage.clientWidth, stage.clientHeight) * .38;
    return `translate3d(${Math.cos(a)*r}px, ${Math.sin(a)*r}px, 0) rotate(${a}rad)`;
  }
  if(view === 'sphere'){
    const R = Math.min(stage.clientWidth, stage.clientHeight) * .34;
    const phi = Math.acos(1 - 2 * (i + .5) / n);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    return `translate3d(${Math.cos(theta)*Math.sin(phi)*R}px, ${Math.sin(theta)*Math.sin(phi)*R}px, ${Math.cos(phi)*R}px)`;
  }
  if(view === 'box'){
    const size = Math.min(stage.clientWidth, stage.clientHeight) * .50;
    const face = i % 6, k = Math.floor(i/6), cols = Math.ceil(Math.sqrt(n/6));
    const u = ((k % cols)/(cols-1 || 1)-.5)*size;
    const v = ((Math.floor(k/cols))/(cols-1 || 1)-.5)*size;
    const h = size/2;
    const transforms = [
      `translate3d(${u}px,${v}px,${h}px)`, `translate3d(${u}px,${v}px,${-h}px) rotateY(180deg)`,
      `translate3d(${h}px,${u}px,${v}px) rotateY(90deg)`, `translate3d(${-h}px,${u}px,${v}px) rotateY(-90deg)`,
      `translate3d(${u}px,${-h}px,${v}px) rotateX(90deg)`, `translate3d(${u}px,${h}px,${v}px) rotateX(-90deg)`
    ];
    return transforms[face];
  }
  if(view === 'threed'){
    const r = Math.min(stage.clientWidth, stage.clientHeight) * .26;
    const y = (i - n/2) * 8;
    const t = i * .58;
    return `translate3d(${Math.cos(t)*r}px, ${y}px, ${Math.sin(t)*r}px) rotateY(${t}rad)`;
  }
  // 5D is represented as layered 3D hyper-orbits: two angular frequencies + depth bands.
  const r1 = Math.min(stage.clientWidth, stage.clientHeight) * .24;
  const r2 = Math.min(stage.clientWidth, stage.clientHeight) * .12;
  const t = i * .42, w = i * 1.17;
  const x = Math.cos(t)*r1 + Math.cos(w)*r2;
  const y = Math.sin(t)*r1 + Math.sin(w)*r2;
  const z = Math.sin(t*2.1) * r1;
  return `translate3d(${x}px, ${y}px, ${z}px) rotateY(${t}rad) rotateX(${w/2}rad)`;
}
function applyRotation(){
  if(activeView === 'default') { scene.style.transform = 'none'; return; }
  if(activeView === 'fived') {
    scene.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`;
    return;
  }
  scene.style.transform = `translate(-50%, -50%) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`;
}
function setFamily(id){ activeFamily = id; makeButtons('familyFilters', families, activeFamily, setFamily); render(); }
function setState(id){ activeState = id; makeButtons('stateFilters', states, activeState, setState); render(); }
function setProperty(id){ activeProperty = id; makeButtons('propertyModes', propertyModes, activeProperty, setProperty); render(); }
function setView(id){ activeView = id; makeButtons('viewModes', viewModes, activeView, setView); rotX = (id==='default' || id==='fived') ? 0 : -8; rotY = 0; rotZ = 0; render(); }
function openDetails(el){
  const rows = meanings.map(([label, meaning, key]) => `<tr><td>${label}</td><td>${meaning}</td><td>${el[key] ?? 'Unknown'}</td></tr>`).join('');
  const products = (el.products || []).map(p => `<li>${p}</li>`).join('');
  detailContent.innerHTML = `
    <div class="detail-head" style="--el-color:${el.color || '#7dd3fc'}">
      <div class="detail-symbol">${el.symbol}</div>
      <div>
        <h2>${el.name}</h2>
        <div class="chips">
          <span class="chip">Atomic No. ${el.atomicNumber}</span><span class="chip">${el.family}</span><span class="chip">${el.state}</span><span class="chip">${String(el.block).toUpperCase()} block</span>
        </div>
      </div>
    </div>
    <div class="detail-body">
      <p class="summary">${el.summary || `${el.name} is a chemical element with symbol ${el.symbol} and atomic number ${el.atomicNumber}.`}</p>
      <table class="detail-table"><thead><tr><th>Property</th><th>Meaning</th><th>Value for ${el.symbol}</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="products"><h3>Example products / uses containing or using ${el.name}</h3><ul>${products}</ul></div>
    </div>`;
  dialog.showModal();
}

document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
document.getElementById('resetView').addEventListener('click', () => { rotX = activeView === 'fived' ? 0 : -8; rotY = 0; rotZ = 0; applyRotation(); });
document.getElementById('resetAll').addEventListener('click', () => {
  activeFamily = 'All';
  activeState = 'All';
  activeProperty = 'all';
  activeView = 'default';
  rotX = -8; rotY = 0; rotZ = 0;
  makeButtons('familyFilters', families, activeFamily, setFamily);
  makeButtons('stateFilters', states, activeState, setState);
  makeButtons('propertyModes', propertyModes, activeProperty, setProperty);
  makeButtons('viewModes', viewModes, activeView, setView);
  render();
});
stage.addEventListener('pointerdown', e => {
  if(activeView === 'default') return;
  isDragging = true;
  startX = e.clientX;
  startY = e.clientY;
  dragDistance = 0;
  downElement = e.target.closest('.element');
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', e => {
  if(!isDragging || activeView === 'default') return;
  const dx = e.clientX - startX, dy = e.clientY - startY;
  dragDistance += Math.abs(dx) + Math.abs(dy);
  startX = e.clientX;
  startY = e.clientY;
  rotY += dx * .45;
  rotX -= dy * .45;
  applyRotation();
});
stage.addEventListener('pointerup', e => {
  if(activeView !== 'default' && downElement && dragDistance < 8){
    const atomicNumber = Number(downElement.dataset.atomicNumber);
    const el = ELEMENTS.find(item => item.atomicNumber === atomicNumber);
    if(el) openDetails(el);
  }
  isDragging = false;
  downElement = null;
});
stage.addEventListener('pointercancel', () => { isDragging = false; downElement = null; });
window.addEventListener('resize', render);

makeButtons('familyFilters', families, activeFamily, setFamily);
makeButtons('stateFilters', states, activeState, setState);
makeButtons('propertyModes', propertyModes, activeProperty, setProperty);
makeButtons('viewModes', viewModes, activeView, setView);
render();

