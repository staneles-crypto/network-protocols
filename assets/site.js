'use strict';
const $ = (s) => document.querySelector(s);
const menu = $('#menu');
const burger = $('#burger');
const dialog = $('#searchBox');
const input = $('#searchBox input');
const results = $('.results');
const pages = new URL('../pages/', document.currentScript.src);
const normalize = (s) => s.toLowerCase().replaceAll('ё', 'е').trim();
function matches(query, cat = '') {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const rank = (t) => {
    const title = normalize(t.name);
    if (title === normalize(query)) return 1000;
    const head = normalize([t.key, t.desc, t.hint, t.keys].join(' '));
    const body = normalize(t.chapter + ' ' + t.text);
    let points = 0;
    for (const w of words) {
      if (title === w) points += 50;
      else if (title.startsWith(w)) points += 20;
      else if (title.includes(w)) points += 10;
      else if (/^\d+$/.test(w)) {
        if (!head.split(/\D+/).includes(w)) return -1;
        points += 8;
      } else if (head.includes(w)) points += 5;
      else if (body.includes(w)) points += 1;
      else return -1;
    }
    return points;
  };
  return topics
    .filter((t) => !cat || t.cat === cat)
    .map((t) => [rank(t), t])
    .filter(([n]) => n >= 0)
    .sort((a, b) => b[0] - a[0])
    .map(([, t]) => t);
}
function renderResults() {
  const found = matches(input.value);
  results.replaceChildren();
  const p = document.createElement('p');
  p.textContent = found.length
    ? input.value
      ? 'Найдено тем ' + found.length
      : 'Все темы'
    : 'Ничего не нашлось. Проверьте название или попробуйте другой запрос.';
  results.append(p);
  for (const t of found) {
    const item = document.createElement('a');
    item.href = new URL(t.url, pages).href;
    const strong = document.createElement('b'),
      span = document.createElement('span');
    strong.textContent = t.name;
    span.textContent = t.desc;
    item.append(strong, span);
    item.addEventListener('click', () => dialog.close());
    results.append(item);
  }
  results.scrollTop = 0;
}
function showMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
}
burger.onclick = () => showMenu(!menu.classList.contains('open'));
document.addEventListener('click', (e) => {
  if (!e.target.closest('.bar')) showMenu(false);
});
function showSearch() {
  showMenu(false);
  input.value = '';
  renderResults();
  dialog.showModal();
  input.focus();
}
$('.openSearch').onclick = showSearch;
$('.dismiss').onclick = () => dialog.close();
input.oninput = renderResults;
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') showMenu(false);
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') {
    e.preventDefault();
    if (dialog.open) dialog.close();
    else showSearch();
  }
  if (!dialog.open) return;
  if (e.key === 'Enter' && e.target === input) {
    e.preventDefault();
    results.querySelector('a')?.click();
  }
  if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault();
    const els = [input, ...results.querySelectorAll('a')];
    const i = els.indexOf(document.activeElement);
    els[(i + (e.key === 'ArrowDown' ? 1 : -1) + els.length) % els.length].focus();
  }
});
const search = $('.lookup input');
if (search) {
  const filters = document.querySelectorAll('.filters button');
  function update() {
    const cat = $('.filters [aria-pressed=true]').dataset.cat;
    const keys = new Set(matches(search.value, cat).map((t) => t.key));
    document.querySelectorAll('.group').forEach((group) => {
      group.querySelectorAll('[data-key]').forEach((row) => (row.hidden = !keys.has(row.dataset.key)));
      group.hidden = !group.querySelector('[data-key]:not([hidden])');
    });
    $('#empty').hidden = keys.size !== 0;
  }
  filters.forEach(
    (btn) =>
      (btn.onclick = () => {
        filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        update();
      })
  );
  search.oninput = update;
  window.addEventListener('pageshow', update);
}

if (document.querySelector('.lesson')) {
  const pageName = document.title;
  const chapter = document.querySelector('.overview');
  const sections = Array.from(document.querySelectorAll('.lesson'));
  function showLesson() {
    const current = sections.find((section) => section.id === location.hash.slice(1));
    chapter.hidden = Boolean(current);
    sections.forEach((section) => {
      section.hidden = section !== current;
    });
    document.title = current ? current.getAttribute('aria-label') + ' · Сетевой атлас' : pageName;
    showMenu(false);
    if (current) {
      current.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  document.querySelector('.skip').onclick = (event) => {
    event.preventDefault();
    const first = document.querySelector('.lesson:not([hidden]) h1, .overview:not([hidden]) h1');
    first.setAttribute('tabindex', '-1');
    first.focus();
  };
  showLesson();
  window.addEventListener('hashchange', showLesson);
}
