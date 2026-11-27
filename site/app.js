const byId = (id) => document.getElementById(id);
const catalogURL = new URL('./manifest.json', import.meta.url);
const query = byId('search');
const muscleFilter = byId('muscle');
const equipmentFilter = byId('equipment');
const sourceFilter = byId('source');
const grid = byId('exercise-grid');
const detail = byId('detail');
const detailImage = byId('detail-image');
const motionToggle = byId('motion-toggle');
const downloadAnimation = byId('download-animation');
const status = byId('detail-status');

let exercises = [];
let cards = [];
let searchIndex = [];
let onlyIllustrated = false;
let referencePage = 1;
let openedExercise;

const pageSize = 24;

const normalize = (text) => text.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu, '');
const compact = (text) => normalize(text).replace(/[^\p{Letter}\p{Number}]/gu, '');
const assetURL = (path) => new URL(path, catalogURL).href;
const exerciseMuscles = (item) => [item.muscle, ...(item.secondary_muscles ?? [])];
const sourceNames = (item) => [...new Set((item.sources ?? [item.source]).map(({ title }) => title.split(' · ', 1)[0]))];

function indexedExercise(item) {
  const sources = sourceNames(item);
  const searchTerms = [item.name, item.english_name, item.equipment, item.movement_type, ...exerciseMuscles(item), ...item.aliases, ...sources].map(compact);
  return { item, sources, searchTerms };
}

function updateResults() {
  const terms = normalize(query.value).split(/\s+/u).map(compact).filter(Boolean);
  const matching = searchIndex.filter(({ item, sources, searchTerms }) => {
    const matchesMuscle = !muscleFilter.value || exerciseMuscles(item).includes(muscleFilter.value);
    const matchesEquipment = !equipmentFilter.value || equipmentFilter.value === item.equipment;
    const matchesSource = !sourceFilter.value || sources.includes(sourceFilter.value);
    const matchesQuery = terms.every((term) => searchTerms.some((value) => value.includes(term)));
    return matchesMuscle && matchesEquipment && matchesSource && matchesQuery && (!onlyIllustrated || item.artwork);
  });
  const visibleIds = new Set(matching.map(({ item }) => item.id));
  for (const { item, card } of cards) card.hidden = !visibleIds.has(item.id);
  grid.hidden = cards.every(({ card }) => card.hidden);
  renderReferences(matching.filter(({ item }) => !item.artwork));
  byId('result-count').textContent = `${matching.length} 个动作`;
  byId('empty-state').hidden = matching.length > 0;
}

function resetPageAndFilter() {
  referencePage = 1;
  updateResults();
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
  return { item, card };
}

function makeReferenceRow({ item, sources }) {
  const row = byId('reference-template').content.firstElementChild.cloneNode(true);
  const button = row.querySelector('button');
  button.dataset.id = item.id;
  button.addEventListener('click', () => openFromCard(item.id));
  const name = row.querySelector('.reference-name-primary');
  name.textContent = item.name;
  name.lang = item.name_language || 'zh-CN';
  const english = row.querySelector('.reference-name-english');
  english.textContent = item.english_name;
  english.hidden = item.name === item.english_name;
  row.querySelector('.reference-meta').textContent = `${item.muscle} · ${item.equipment}`;
  row.querySelector('.reference-sources').textContent = sources.join(' · ');
  return row;
}

function renderReferences(matches) {
  byId('reference-section').hidden = !matches.length;
  const lastPage = Math.max(1, Math.ceil(matches.length / pageSize));
  referencePage = Math.min(referencePage, lastPage);
  const first = (referencePage - 1) * pageSize;
  byId('reference-list').replaceChildren(...matches.slice(first, first + pageSize).map(makeReferenceRow));
  byId('reference-count').textContent = `${matches.length} 条资料`;
  byId('reference-page').textContent = `第 ${referencePage} / ${lastPage} 页`;
  byId('reference-previous').disabled = referencePage === 1;
  byId('reference-next').disabled = referencePage === lastPage;
  byId('reference-pagination').hidden = lastPage === 1;
}

function setScope(illustrated) {
  onlyIllustrated = illustrated;
  byId('scope-all').setAttribute('aria-pressed', String(!illustrated));
  byId('scope-artwork').setAttribute('aria-pressed', String(illustrated));
  resetPageAndFilter();
}

function fillFilter(field, values, showCounts = false) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  const options = [...counts].sort(([first], [second]) => first.localeCompare(second, 'zh-CN'));
  field.replaceChildren(field.options[0], ...options.map(([value, count]) => new Option(showCounts ? `${value} (${count})` : value, value)));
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
    searchIndex = exercises.map(indexedExercise);
    cards = exercises.filter(({ artwork }) => artwork).map(makeCard);
    grid.replaceChildren(...cards.map(({ card }) => card));
    fillFilter(muscleFilter, exercises.flatMap(exerciseMuscles));
    fillFilter(equipmentFilter, exercises.map((item) => item.equipment));
    fillFilter(sourceFilter, searchIndex.flatMap(({ sources }) => sources), true);
    byId('scope-all').textContent = `全部动作 ${exercises.length}`;
    byId('scope-artwork').textContent = `有插画 ${cards.length}`;
    byId('catalog-scope').hidden = false;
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
  if (!openedExercise?.artwork) return;
  const animation = playing && openedExercise.animation;
  detailImage.src = assetURL(animation || openedExercise.artwork);
  detailImage.alt = `${openedExercise.name}${animation ? '循环动作示范' : '动作插画'}`;
  motionToggle.setAttribute('aria-pressed', String(Boolean(animation)));
  motionToggle.querySelector('span').textContent = animation ? '停止动图' : '播放动图';
}

function showDetails(item) {
  openedExercise = item;
  detail.classList.toggle('detail-reference', !item.artwork);
  byId('detail-media').hidden = !item.artwork;
  detailImage.dataset.id = item.id;
  byId('detail-title').textContent = item.name;
  byId('detail-title').lang = item.name_language || 'zh-CN';
  byId('detail-english').textContent = item.english_name;
  byId('detail-english').hidden = item.name === item.english_name;
  byId('detail-description').textContent = item.description;
  byId('detail-description').hidden = !item.description;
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
  if (item.artwork) byId('download-image').href = assetURL(item.artwork);
  else {
    byId('download-image').removeAttribute('href');
    detailImage.removeAttribute('src');
  }
  motionToggle.hidden = !item.animation;
  downloadAnimation.hidden = !item.animation;
  if (item.animation) downloadAnimation.href = assetURL(item.animation);
  else downloadAnimation.removeAttribute('href');
  listItems('detail-steps', item.steps);
  byId('detail-steps').lang = item.steps_language ?? 'zh-CN';
  byId('detail-steps').hidden = !item.steps.length;
  byId('detail-empty-steps').hidden = item.steps.length > 0;
  byId('detail-steps-title').textContent = item.steps_language === 'en' && item.steps.length ? '原文步骤（英文）' : '动作步骤';
  listItems('detail-mistakes', item.mistakes);
  byId('detail-mistakes').hidden = !item.mistakes.length;
  byId('detail-mistakes-title').hidden = !item.mistakes.length;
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

query.addEventListener('input', resetPageAndFilter);
for (const filter of [muscleFilter, equipmentFilter, sourceFilter]) filter.addEventListener('change', resetPageAndFilter);
byId('scope-all').addEventListener('click', () => setScope(false));
byId('scope-artwork').addEventListener('click', () => setScope(true));
function changeReferencePage(step) {
  referencePage += step;
  updateResults();
  byId('reference-title').focus({ preventScroll: true });
  byId('reference-title').scrollIntoView({ block: 'start' });
}
byId('reference-previous').addEventListener('click', () => changeReferencePage(-1));
byId('reference-next').addEventListener('click', () => changeReferencePage(1));
byId('reset').addEventListener('click', () => {
  query.value = '';
  muscleFilter.value = '';
  equipmentFilter.value = '';
  sourceFilter.value = '';
  setScope(false);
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
