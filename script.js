// Версия для слабовидящих: размер, цвета, шрифт, интервал, картинки. Настройки запоминаются
const KEY = 'school74-bvi';
const DEF = { on: false, fs: 2, scheme: 'bw', font: 'sans', ls: 0, img: 1 };
const root = document.documentElement;
const openBtn = document.getElementById('bviOpen');
const panel = document.getElementById('bviPanel');
let st = { ...DEF };
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

function applyBvi() {
  [...root.classList].filter(c => c.startsWith('bvi')).forEach(c => root.classList.remove(c));
  if (st.on) {
    root.classList.add('bvi', 'bvi-fs-' + st.fs, 'bvi-sc-' + st.scheme, 'bvi-font-' + st.font, 'bvi-ls-' + st.ls);
    if (!st.img) root.classList.add('bvi-noimg');
  }
  panel.hidden = !st.on;
  openBtn.setAttribute('aria-pressed', String(st.on));
  openBtn.textContent = st.on ? 'Обычная версия' : 'Версия для слабовидящих';
  panel.querySelectorAll('[data-k]').forEach(b =>
    b.setAttribute('aria-pressed', String(String(st[b.dataset.k]) === b.dataset.v)));
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
}
openBtn.addEventListener('click', () => { st.on = !st.on; applyBvi(); });
panel.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-reset')) { st = { ...DEF, on: true }; }
  else if (b.dataset.k) { st[b.dataset.k] = ['fs', 'ls', 'img'].includes(b.dataset.k) ? Number(b.dataset.v) : b.dataset.v; }
  applyBvi();
});
applyBvi();

// Меню разделов на телефоне
const burger = document.getElementById('burger');
const side = document.getElementById('side');
burger.addEventListener('click', () => {
  const open = side.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});

// Слайдер
const slides = [...document.querySelectorAll('.slide')];
const playBtn = document.getElementById('play');
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = 0, timer = null;
function show(i) {
  cur = (i + slides.length) % slides.length;
  slides.forEach((s, n) => s.classList.toggle('on', n === cur));
}
function start() {
  stop();
  timer = setInterval(() => show(cur + 1), 6000);
  playBtn.textContent = 'Пауза';
}
function stop() {
  clearInterval(timer);
  timer = null;
  playBtn.textContent = 'Играть';
}
document.getElementById('prev').addEventListener('click', () => show(cur - 1));
document.getElementById('next').addEventListener('click', () => show(cur + 1));
playBtn.addEventListener('click', () => (timer ? stop() : start()));
if (still) stop(); else start();

// Баннеры: плитка с названием видна всегда. Картинка подставляется, когда загрузилась
// из первого доступного источника: своя папка images/banners, затем оригинальный сайт школы
document.querySelectorAll('.bn[data-img]').forEach(a => {
  const sources = [a.dataset.img, ...(a.dataset.imgAlt || '').split('|')].filter(Boolean);
  const label = a.textContent.trim();
  (function tryNext(i) {
    if (i >= sources.length) return;
    const img = new Image();
    img.alt = label;
    img.addEventListener('load', () => {
      if (img.naturalWidth > 0) { a.prepend(img); a.classList.add('has-img'); }
      else tryNext(i + 1);
    });
    img.addEventListener('error', () => tryNext(i + 1));
    img.src = sources[i];
  })(0);
});

// Копирование почты школы
const copyBtn = document.getElementById('copy');
const copied = document.getElementById('copied');
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.getElementById('mail').textContent);
    copied.textContent = 'Скопировано';
  } catch (e) {
    copied.textContent = 'Не вышло, выделите адрес вручную';
  }
  setTimeout(() => (copied.textContent = ''), 2500);
});
