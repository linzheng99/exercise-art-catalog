const byId = (id) => document.getElementById(id);
const catalogURL = new URL('./manifest.json', import.meta.url);
const query = byId('search');
const muscleFilter = byId('muscle');
const equipmentFilter = byId('equipment');
const grid = byId('exercise-grid');
const detail = byId('detail');
const detailImage = byId('detail-image');
const motionToggle = byId('motion-toggle');
const downloadAnimation = byId('download-animation');
const status = byId('detail-status');

let exercises = [];
let cards = [];
let openedExercise;

const normalize = (text) => text.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu, '');
const compact = (text) => normalize(text).replace(/[^\p{Letter}\p{Number}]/gu, '');
const assetURL = (path) => new URL(path, catalogURL).href;
const exerciseMuscles = (item) => [item.muscle, ...(item.secondary_muscles ?? [])];

function updateResults() {
  const terms = normalize(query.value).split(/\s+/u).map(compact).filter(Boolean);
  let visible = 0;

  for (const { item, card, searchTerms } of cards) {
    const matchesMuscle = !muscleFilter.value || exerciseMuscles(item).includes(muscleFilter.value);
    const matchesEquipment = !equipmentFilter.value || equipmentFilter.value === item.equipment;
    const matchesQuery = terms.every((term) => searchTerms.some((value) => value.includes(term)));
    card.hidden = !(matchesMuscle && matchesEquipment && matchesQuery);
    if (!card.hidden) visible += 1;
  }

  byId('result-count').textContent = `${visible} 个动作`;
  byId('empty-state').hidden = visible > 0;
}

function makeCard(item) {
  const card = byId('exercise-template').content.firstElementChild.cloneNode(true);
  const button = card.querySelector('button');
  const image = card.querySelector('img');
  button.dataset.id = item.id;
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => openFromCard(item.id));
  image.src = assetURL(item.artwork);
  card.querySelector('.card-name').textContent = item.name;
  card.querySelector('.card-english').textContent = item.english_name;
  card.querySelector('.card-muscle').textContent = item.muscle;
  card.querySelector('.card-equipment').textContent = item.equipment;
  card.querySelector('.card-motion').hidden = !item.animation;
  const searchTerms = [item.name, item.english_name, item.equipment, item.movement_type, ...exerciseMuscles(item), ...item.aliases].map(compact);
  return { item, card, searchTerms };
}

function fillFilter(field, values) {
  field.append(...[...new Set(values)].map((value) => new Option(value, value)));
}

async function loadCatalog() {
  byId('error-state').hidden = true;
  byId('result-count').textContent = '正在加载动作';
  try {
    const response = await fetch(catalogURL);
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    const data = await response.json();
    if (data.schema_version !== 1 || !Array.isArray(data.exercises)) throw new Error('Unsupported catalog');
    exercises = data.exercises;
    cards = exercises.map(makeCard);
    grid.replaceChildren(...cards.map(({ card }) => card));
    fillFilter(muscleFilter, exercises.flatMap(exerciseMuscles));
    fillFilter(equipmentFilter, exercises.map((item) => item.equipment));
    byId('toolbar').hidden = false;
    updateResults();
    syncDetailWithURL();
  } catch (error) {
    byId('result-count').textContent = '加载失败';
    byId('error-state').hidden = false;
    console.error(error);
  }
}

function listItems(id, entries) {
  byId(id).replaceChildren(...entries.map((entry) => {
    const item = document.createElement('li');
    item.textContent = entry;
    return item;
  }));
}

function setMotion(playing) {
  if (!openedExercise) return;
  const animation = playing && openedExercise.animation;
  detailImage.src = assetURL(animation || openedExercise.artwork);
  detailImage.alt = `${openedExercise.name}${animation ? '循环动作示范' : '动作插画'}`;
  motionToggle.setAttribute('aria-pressed', String(Boolean(animation)));
  motionToggle.querySelector('span').textContent = animation ? '停止动图' : '播放动图';
}

function showDetails(item) {
  openedExercise = item;
  detailImage.dataset.id = item.id;
  byId('detail-title').textContent = item.name;
  byId('detail-english').textContent = item.english_name;
  byId('detail-description').textContent = item.description;
  byId('detail-muscle').textContent = item.muscle;
  const secondary = item.secondary_muscles ?? [];
  byId('detail-secondary').textContent = secondary.join('、');
  byId('detail-secondary').parentElement.hidden = !secondary.length;
  byId('detail-equipment').textContent = item.equipment;
  byId('detail-type').textContent = item.movement_type;
  byId('detail-sources').replaceChildren(...(item.sources ?? [item.source]).map(({ title, url }) => {
    const link = document.createElement('a');
    link.href = url;
    link.rel = 'noreferrer';
    link.textContent = title;
    return link;
  }));
  byId('download-image').href = assetURL(item.artwork);
  motionToggle.hidden = !item.animation;
  downloadAnimation.hidden = !item.animation;
  if (item.animation) downloadAnimation.href = assetURL(item.animation);
  else downloadAnimation.removeAttribute('href');
  listItems('detail-steps', item.steps);
  listItems('detail-mistakes', item.mistakes);
  status.textContent = '';
  setMotion(false);
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
}

function openFromCard(id) {
  const url = new URL(window.location.href);
  url.searchParams.set('exercise', id);
  history.pushState({ ...history.state, exerciseDialog: true }, '', url);
  syncDetailWithURL();
}

function syncDetailWithURL() {
  const id = new URL(window.location.href).searchParams.get('exercise');
  const item = exercises.find((exercise) => exercise.id === id);
  if (item) showDetails(item);
  else if (detail.open) detail.close();
}

function removeDetailFromURL() {
  setMotion(false);
  openedExercise = undefined;
  const url = new URL(window.location.href);
  if (!url.searchParams.has('exercise')) return;
  if (history.state?.exerciseDialog) {
    history.back();
    return;
  }
  url.searchParams.delete('exercise');
  history.replaceState(history.state, '', url);
}

query.addEventListener('input', updateResults);
muscleFilter.addEventListener('change', updateResults);
equipmentFilter.addEventListener('change', updateResults);
byId('reset').addEventListener('click', () => {
  query.value = '';
  muscleFilter.value = '';
  equipmentFilter.value = '';
  updateResults();
  query.focus();
});
byId('retry').addEventListener('click', loadCatalog);
byId('detail-close').addEventListener('click', () => detail.close());
detail.addEventListener('close', removeDetailFromURL);
detail.addEventListener('click', (event) => {
  if (event.target === detail) detail.close();
});
window.addEventListener('popstate', syncDetailWithURL);
motionToggle.addEventListener('click', () => setMotion(motionToggle.getAttribute('aria-pressed') !== 'true'));
byId('copy-link').addEventListener('click', async () => {
  const url = new URL(window.location.href);
  url.hash = '';
  try {
    await navigator.clipboard.writeText(url.href);
    status.textContent = '已复制动作链接';
  } catch {
    status.textContent = '复制失败，请从浏览器地址栏复制链接。';
  }
});

loadCatalog();
