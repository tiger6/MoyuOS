'use strict';
const $ = (s, el = document) => el.querySelector(s),
  $$ = (s, el = document) => [...el.querySelectorAll(s)];
// 仅按本机时间计算，按日扣除午休
const defaults = {
  salary: 10000,
  days: 22,
  start: '09:00',
  end: '18:00',
  pause: '12:00',
  resume: '13:00',
};
const dishes = ['黄焖鸡', '麻辣烫', '牛肉面', '猪脚饭', '水饺', '炒饭', '轻食', '麦当劳'];
let local = true;
function load(k, fallback) {
  try {
    return JSON.parse(localStorage.getItem('moyu98.' + k)) ?? fallback;
  } catch {
    local = false;
    return fallback;
  }
}
function save(k, v) {
  try {
    localStorage.setItem('moyu98.' + k, JSON.stringify(v));
  } catch {
    local = false;
    notify('当前浏览器限制本地存储，数据仅在本次打开时有效。');
  }
}
let config = load('config', defaults),
  foodList = load('foods', dishes),
  muted = load('mute', false);
let toilet = load('toilet', {}),
  quiz = load('quizDate', '') === new Date().toDateString() ? load('quiz', []) : [],
  merit = load('merit', { total: 0 }),
  choice = load('choice', '');
const pad = (n) => String(n).padStart(2, '0'),
  money = (n, p = 2) => '¥' + n.toFixed(p);
const day = (d) => d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate());
const weekday = (d) => '星期' + '日一二三四五六'[d.getDay()];
function duration(secs) {
  const n = Math.max(0, Math.floor(secs));
  return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60].map(pad).join(':');
}
const seconds = (s) => Number(s.slice(0, 2)) * 3600 + Number(s.slice(3)) * 60;
function stats(d = new Date(), c = config) {
  const t = 3600 * d.getHours() + 60 * d.getMinutes() + d.getSeconds() + d.getMilliseconds() / 1000;
  let [a, b, l, r] = [c.start, c.end, c.pause, c.resume].map(seconds);
  const work = b - a - r + l,
    elapsed = Math.max(0, Math.min(t, b) - a) - Math.max(0, Math.min(t, r) - l);
  const ratio = elapsed / work,
    rate = c.salary / c.days / work,
    left = Math.ceil(b - t);
  const phase = t < a ? '上班前' : t >= b ? '已下班' : t >= l && t < r ? '午休中' : '上班中';
  const tip =
    t < a
      ? '还没上班，先别急着开工。'
      : t >= b
      ? '下班啦！今天的努力到此为止。'
      : phase === '午休中'
      ? '午休时间，先给自己充个电。'
      : ratio < 0.25
      ? '开机成功，灵魂正在加载……'
      : ratio < 0.5
      ? '喝口水，给工资一点追赶的时间。'
      : ratio < 0.75
      ? '今天的班，已经上完一大半了！'
      : ratio < 0.95
      ? '再坚持一下，胜利就在眼前！'
      : '准备收包，和工位说再见！';
  return { work, rate, ratio, left, phase, tip, earned: elapsed * rate };
}
let hintTimer;
function notify(msg) {
  const h = $('#hint');
  h.textContent = msg;
  h.hidden = false;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => (h.hidden = true), 3000);
}
let audio, soundBus;
function tone(freq = 620, volume = 0.18, len = 0.12, wood = false) {
  if (muted || $('#book').classList.contains('on')) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    if (!soundBus) {
      soundBus = audio.createGain();
      soundBus.connect(audio.destination);
    }
    const t = audio.currentTime;
    for (const [mult, gain, decay] of wood
      ? [
          [1, 1, 1],
          [1.56, 0.52, 0.65],
          [2.74, 0.38, 0.33],
          [4.2, 0.24, 0.16],
        ]
      : [[1, 1, 1]]) {
      const o = audio.createOscillator(),
        v = audio.createGain();
      o.frequency.setValueAtTime(freq * mult * (wood ? 1.18 : 1), t);
      o.frequency.exponentialRampToValueAtTime(freq * mult, t + 0.012);
      v.gain.setValueAtTime(0.001, t);
      v.gain.exponentialRampToValueAtTime(volume * gain, t + 0.002);
      v.gain.exponentialRampToValueAtTime(0.0001, t + len * decay);
      o.connect(v).connect(soundBus);
      o.start(t);
      o.stop(t + len * decay + 0.01);
    }
  } catch {
    notify('浏览器无法播放音效');
  }
}
