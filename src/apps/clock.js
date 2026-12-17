'use strict';
const progress =
  '<div class="progress"><div class="flex between">今日打工进度 <b data-percent></b></div><div class="track inset"><div data-progress></div></div></div>';
const settings = '<button class="btn" data-open="pay">' + icon('gear', 18) + '工时设置</button>';
const tip = '<div class="tip flex">' + icon('bulb', 22) + '<span data-tip></span></div>';
function homePage(w) {
  frame(
    w,
    `<div class="hero"><div class="logo flex center">${icon('home', 86)}${icon(
      'logo',
      231
    )}</div><p>上班是为了生活，摸鱼也是。</p></div>
<div class="inset summary">
<button data-open="pay"><span class="flex center">${icon(
      'coin',
      22
    )}今日已赚</span><strong class="green" data-cash></strong></button>
<button data-open="time"><span class="flex center">${icon(
      'time',
      22
    )}距离下班</span><strong class="navy" data-left></strong></button>
</div>${progress}
<div class="flex between">${tip}${settings}</div>`,
    '<i class="dot"></i>系统运行正常',
    '<time data-date></time>'
  );
}
function payPage(w) {
  frame(
    w,
    `<div class="readout inset"><div>今日已赚 · <span data-phase></span></div><b class="big" data-exact></b>
<span data-rate></span></div>
<form><fieldset><legend>工资与工时</legend><div class="grid">
${[
  ['salary', '月薪（元）'],
  ['days', '每月工作天数'],
  ['start', '上班时间'],
  ['end', '下班时间'],
  ['pause', '午休开始'],
  ['resume', '午休结束'],
]
  .map(
    ([k, label], i) =>
      '<label>' +
      label +
      '<input required name="' +
      k +
      '" value="' +
      config[k] +
      '" ' +
      (i < 2
        ? 'type="number" step=".01" min="' + (i ? 1 : 0.01) + '" max="' + (i ? 31 : 99999999) + '"'
        : 'type="time"') +
      '></label>'
  )
  .join('')}
</div></fieldset>
<p class="small">按本机当天的工时估算。午休不计薪，无午休可将起止设为同一时间。仅支持当天上下班。</p>
<p class="error" role="alert"></p>
<div class="flex between"><button class="btn" type="reset">恢复默认</button><button class="btn primary">${icon(
      'disk',
      18
    )}保存设置</button></div></form>`,
    '设置同步到全部计时应用',
    '<span data-hours></span>'
  );
  const form = $('form', w);
  form.onreset = (e) => {
    e.preventDefault();
    for (const k in defaults) form.elements[k].value = defaults[k];
    $('.error', w).textContent = '';
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const c = Object.fromEntries(new FormData(form));
    c.salary = Number(c.salary);
    c.days = Number(c.days);
    const [a, b, l, r] = [c.start, c.end, c.pause, c.resume].map(seconds);
    const err =
      a >= b
        ? '下班时间应晚于上班时间。'
        : l > r || (l < a && l !== r) || (r > b && l !== r)
        ? '午休应在工作时段内，结束时间不能早于开始。'
        : b - a <= r - l
        ? '请至少留一分钟工作时间。'
        : '';
    $('.error', w).textContent = err;
    if (err) return;
    config = c;
    save('config', c);
    tick();
    tone();
    if (local) notify('设置已保存，所有计时应用已同步。');
  };
}
function timePage(w) {
  frame(
    w,
    `<div class="readout inset"><div>距离 <span data-end></span> 下班还有</div><b class="big" data-left></b><span data-phase></span></div>
${progress}<div class="flex between">${tip}${settings}</div>`,
    '<span data-shift></span>',
    '<span data-hours></span>'
  );
}
