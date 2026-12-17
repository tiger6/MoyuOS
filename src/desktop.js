'use strict';
// 窗口管理
const apps = {
  home: ['摸鱼控制台', 482, homePage],
  pay: ['工资计时器', 450, payPage],
  loo: ['带薪拉屎计算器', 400, looPage],
  time: ['下班倒计时', 430, timePage],
  wood: ['电子木鱼', 394, woodPage],
  food: ['今天吃什么', 400, foodPage],
  quiz: ['精神状态检测', 424, quizPage],
  resign: ['赛博辞职办', 427, resignPage],
  pie: ['大饼加工厂', 415, piePage],
  talk: ['职场嘴替', 432, talkPage],
  bingo: ['会议宾果', 436, bingoPage],
  sprint: ['月薪保卫战', 472, sprintPage],
  disk: ['关于摸鱼OS', 380, aboutPage],
};
const desktop = $('#desktop'),
  wins = new Map(),
  menu = $('#menu'),
  calendar = $('#calendar');
let topZ = 2,
  restoreSet = [];
function focusWin(w) {
  if (w.classList.contains('active')) return;
  for (const e of wins.values()) {
    e.classList.remove('active');
    e.task.classList.remove('pressed');
  }
  w.style.zIndex = ++topZ;
  w.classList.add('active');
  w.task.classList.add('pressed');
}
function hideWin(w, close = false) {
  w.hidden = true;
  w.classList.remove('active');
  w.task.classList.remove('pressed');
  if (close) {
    w.onExit?.();
    wins.delete(w.id);
    w.task.remove();
    w.remove();
  }
  const next = [...wins.values()]
    .filter((v) => !v.hidden)
    .sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  if (next) focusWin(next);
}
function toggleDesk() {
  const visible = [...wins.values()]
    .filter((w) => !w.hidden)
    .sort((a, b) => a.style.zIndex - b.style.zIndex);
  if (visible.length) {
    restoreSet = visible;
    visible.forEach((w) => hideWin(w));
  } else for (const w of restoreSet) if (w.isConnected) openWin(w.id);
}
const clamp = (n, max) => Math.max(0, Math.min(max, n));
function place(w, x, y) {
  w.style.left = Math.round(clamp(x, desktop.clientWidth - w.offsetWidth)) + 'px';
  w.style.top = Math.round(clamp(y, desktop.clientHeight - w.offsetHeight)) + 'px';
}
function arrange(w) {
  if (w.hidden || w.classList.contains('max')) return;
  const wide = desktop.clientWidth > 850,
    home = w.id === 'home' && wide;
  if (w.moved) place(w, w.offsetLeft, w.offsetTop);
  else
    place(
      w,
      Math.max(
        innerWidth > 960 ? 244 : innerWidth > 710 ? 198 : 0,
        desktop.clientWidth * (home ? 0.425 : 0.5) - w.offsetWidth / 2 + w.shift
      ),
      desktop.clientHeight * (home ? 0.475 : 0.5) - w.offsetHeight / 2 + w.shift
    );
}
const observer = new ResizeObserver((items) => items.forEach((i) => arrange(i.target)));
window.addEventListener('resize', () => wins.forEach(arrange));
function openWin(id) {
  closeMenus();
  if (wins.has(id)) {
    const w = wins.get(id);
    w.hidden = false;
    focusWin(w);
    arrange(w);
    tick();
    return;
  }
  const [name, width, render] = apps[id],
    w = document.createElement('section'),
    task = document.createElement('button');
  w.id = id;
  w.task = task;
  w.className = 'window';
  w.style.width = width + 'px';
  w.setAttribute('role', 'dialog');
  w.setAttribute('aria-label', name);
  w.shift =
    id === 'home' ? 0 : ([...wins.values()].filter((v) => !v.hidden && v.id !== 'home').length % 4) * 24;
  const label = icon(id, 20) + '<span class="grow">' + name + '</span>';
  w.innerHTML =
    '<header class="title">' +
    label +
    '<div class="controls"><button class="up min" title="最小化"></button><button class="up maximize" title="最大化"></button><button class="up close" title="关闭"></button></div></header><div class="content"></div><div class="status"><span class="grow"></span><span></span></div>';
  task.className = 'up task';
  task.innerHTML = label;
  task.title = name;
  task.onclick = () => (w.classList.contains('active') ? hideWin(w) : openWin(id));
  $('#tasks').append(task);
  $('#tasks').scrollLeft = $('#tasks').scrollWidth;
  desktop.append(w);
  wins.set(id, w);
  w.addEventListener('pointerdown', () => focusWin(w));
  w.onfocusin = () => focusWin(w);
  $('.min', w).onclick = () => hideWin(w);
  $('.close', w).onclick = () => {
    observer.unobserve(w);
    hideWin(w, true);
  };
  const title = $('.title', w),
    max = $('.maximize', w);
  max.onclick = () => {
    max.title = w.classList.toggle('max') ? '还原' : '最大化';
    arrange(w);
  };
  title.ondblclick = (e) => {
    if (!e.target.closest('button')) max.click();
  };
  title.onpointerdown = (e) => {
    if (e.button !== 0 || e.target.closest('button') || w.classList.contains('max')) return;
    const dx = e.clientX - w.offsetLeft,
      dy = e.clientY - w.offsetTop;
    title.dragId = e.pointerId;
    title.setPointerCapture(e.pointerId);
    title.onpointermove = (m) => {
      w.moved = true;
      place(w, m.clientX - dx, m.clientY - dy);
    };
    title.onlostpointercapture = () => (title.onpointermove = null);
  };
  focusWin(w);
  render(w);
  tick();
  arrange(w);
  observer.observe(w);
}
function frame(w, html, status, right = '摸鱼OS') {
  $('.content', w).innerHTML = '<div class="inner">' + html + '</div>';
  $('.status span', w).innerHTML = status;
  $('.status span:last-child', w).innerHTML = right;
  $$('[data-open]', w).forEach((b) => (b.onclick = () => openWin(b.dataset.open)));
}
function aboutPage(w) {
  frame(
    w,
    `<div class="paper inset">${icon(
      'home',
      86
    )}<h2>摸鱼OS 98</h2>打工人专属操作系统<hr><p>单击图标打开应用，拖动标题栏移动窗口，双击标题栏最大化或还原。</p>
<p>${
      local
        ? '数据仅保存在当前浏览器本地。更换浏览器、移动文件或清理网站数据可能导致记录不可用。'
        : '本地存储不可用，关闭页面后设置可能丢失。'
    }</p>
<button class="btn" style="margin:auto" data-open="home">打开摸鱼控制台</button></div>`,
    '离线单机版',
    'v1.2'
  );
}

function audioUI() {
  for (const b of $$('#sound,[data-audio]')) {
    b.title = muted ? '开启音效' : '关闭音效';
    b.setAttribute('aria-label', b.title);
    b.innerHTML = icon(muted ? 'mute' : 'sound', 19) + (b.id ? '' : b.title);
  }
}
function toggleSound() {
  muted = !muted;
  save('mute', muted);
  audioUI();
  tone();
}
function closeMenus() {
  menu.hidden = calendar.hidden = true;
  $('.start').classList.remove('pressed');
  $('.start').setAttribute('aria-expanded', 'false');
}
$('.start').onclick = () => {
  const reveal = menu.hidden;
  closeMenus();
  if (reveal) {
    menu.hidden = false;
    $('.start').classList.add('pressed');
    $('.start').setAttribute('aria-expanded', 'true');
  }
};
$('.start').insertAdjacentHTML('afterbegin', icon('home', 29));
$('#deskBtn').innerHTML = icon('desk', 23);
$('#deskBtn').onclick = toggleDesk;
$('#storage').innerHTML = icon('disk', 18);
$('#storage').onclick = () => openWin('disk');
$('#sound').onclick = toggleSound;
audioUI();
$('#cat').onclick = () => {
  tone(370, 0.1, 0.28);
  notify(
    ['嘘……正在带薪睡觉。', '喵！摸我也算摸鱼。', '本喵今日已捕获 0 只鼠标。'][
      Math.floor(Math.random() * 3)
    ]
  );
};
for (const [id, [name]] of Object.entries(apps)) {
  const b = document.createElement('button');
  b.innerHTML = icon(id, 28) + name;
  b.onclick = () => openWin(id);
  if (id === 'disk') $('nav').insertAdjacentHTML('beforeend', '<hr>');
  $('nav').append(b);
  if (id === 'home') $('nav').insertAdjacentHTML('beforeend', '<hr>');
  if (['home', 'disk'].includes(id)) continue;
  const shortcut = document.createElement('button');
  shortcut.className = 'shortcut';
  shortcut.innerHTML = icon(id, 54) + '<span>' + name + '</span>';
  shortcut.onclick = b.onclick;
  $('#icons').append(shortcut);
}
$('nav').insertAdjacentHTML(
  'beforeend',
  '<button id="showDesk">' + icon('desk', 28) + '显示桌面</button>'
);
$('#showDesk').onclick = () => {
  closeMenus();
  toggleDesk();
};
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!e.target.closest('.menu,.start,#clock,#book,#panic')) closeMenus();
  },
  true
);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenus();
  $('.window.active')?.hotkey?.(e);
  if (
    e.code === 'Space' &&
    $('.window.active')?.id === 'wood' &&
    !e.target.closest('input,textarea,button:focus-visible')
  ) {
    e.preventDefault();
    if (!e.repeat) $('#strike').click();
  }
});
let month;
function drawCalendar() {
  const now = new Date(),
    year = month.getFullYear(),
    m = month.getMonth(),
    n = new Date(year, m + 1, 0).getDate();
  calendar.innerHTML =
    '<div class="flex between"><button class="btn" style="width:36px" aria-label="上月">◀</button><strong>' +
    year +
    '年 ' +
    (m + 1) +
    '月</strong><button class="btn" style="width:36px" aria-label="下月">▶</button></div><div class="week inset">' +
    [...'日一二三四五六'].map((a) => '<b>' + a + '</b>').join('') +
    '<i></i>'.repeat(month.getDay()) +
    Array.from(
      { length: n },
      (_, i) =>
        '<span class="' +
        (year === now.getFullYear() && m === now.getMonth() && i + 1 === now.getDate() ? 'today' : '') +
        '">' +
        (i + 1) +
        '</span>'
    ).join('') +
    '</div>';
  $$('button', calendar).forEach(
    (b, i) =>
      (b.onclick = () => {
        month.setMonth(m + (i ? 1 : -1));
        drawCalendar();
      })
  );
}
$('#clock').onclick = () => {
  const reveal = calendar.hidden;
  closeMenus();
  if (reveal) {
    calendar.hidden = false;
    month = new Date();
    month.setDate(1);
    drawCalendar();
  }
};
function tick() {
  const d = new Date(),
    s = stats(d),
    date = day(d) + ' ' + weekday(d);
  const set = (k, v) =>
    $$('[data-' + k + ']').forEach((el) => {
      if (el.textContent !== v) el.textContent = v;
    });
  const clock = $('#clock'),
    now = [d.getHours(), d.getMinutes(), d.getSeconds()].map(pad).join(':');
  if (clock.textContent !== now) {
    clock.textContent = now;
    clock.title = date;
  }
  set('date', date);
  set('cash', money(s.earned));
  set('exact', money(s.earned, 4));
  set('left', duration(s.left));
  set('percent', (s.ratio * 100).toFixed(1) + '%');
  $$('[data-progress]').forEach((el) => (el.style.width = (s.ratio * 100).toFixed(3) + '%'));
  set('phase', s.phase);
  set('tip', s.tip);
  set('end', config.end);
  set('shift', config.start + ' – ' + config.end);
  set('hours', '工作 ' + +(s.work / 3600).toFixed(2) + ' 小时');
  set('rate', '时薪 ' + money(s.rate * 3600) + ' · 秒薪 ' + money(s.rate, 4));
  set('five', money(s.rate * 300));
  for (const el of $$('[data-cash],[data-exact],.big.green')) {
    if (el.dataset.length === String(el.textContent.length) && el.dataset.size === String(innerWidth))
      continue;
    if (!el.offsetWidth) continue;
    el.dataset.length = el.textContent.length;
    el.dataset.size = innerWidth;
    el.style.fontSize = '';
    if (el.scrollWidth > el.clientWidth + 1) {
      const current = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = Math.floor((current * el.clientWidth) / el.scrollWidth) + 'px';
    }
  }
  if (toilet.start) {
    const secs = Math.max(0, (Date.now() - toilet.start) / 1000);
    set('elapsed', duration(secs));
    set('loot', money(secs * toilet.rate, 4));
  }
  set('count', merit.date === day(d) ? merit.count : 0);
  set('total', merit.total);
}
openWin('home');
if (innerWidth <= 600) hideWin(wins.get('home'));
setInterval(tick, 100);
document.addEventListener('visibilitychange', tick);
if (!local) notify('浏览器限制了本地存储，数据仅在本次打开时有效。');
