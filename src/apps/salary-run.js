'use strict';
// 月薪保卫战，三车道像素街机
function sprintPage(w) {
  let high = load('survival', 0);
  gameFrame(
    w,
    `<div class="display flex between"><span class="day"></span><b class="cash"></b><span class="best"></span></div>
<div class="road"><canvas width="436" height="334" aria-label="三条车道，接红包，躲账单"></canvas>
<div class="intro">${icon(
      'wallet',
      62
    )}<h3></h3><p></p><button class="btn primary begin"></button></div></div>
<div class="route flex"><button class="btn left" aria-label="向左">◀ 左移</button><button class="btn pause">暂停</button><button class="btn right" aria-label="向右">右移 ▶</button></div>
<div class="small">用 ← → 或点击车道换道。接红包，躲账单，每天固定扣 ¥45。</div>`,
    '每月只有三千，生存全靠走位',
    '30 天挑战'
  );
  const canvas = $('canvas', w),
    g = canvas.getContext('2d'),
    panel = $('.intro', w),
    start = $('.begin', w),
    pause = $('.pause', w);
  const pics = {};
  for (const id of ['bill', 'gift', 'wallet']) {
    const img = new Image();
    img.src = icons[id];
    pics[id] = img;
    img.onload = () => draw();
  }
  g.imageSmoothingEnabled = false;
  const events = [
    ['房租', 960],
    ['人情份子', 500],
    ['猫粮', 180],
    ['奶茶续命', 35],
    ['会员续费', 98],
    ['修手机', 349],
    ['深夜烧烤', 168],
    ['团建 AA', 199],
    ['打车上班', 75],
    ['网购尾款', 398],
    ['通勤月卡', 160],
  ];
  const gifts = [
    ['全勤奖', 100],
    ['退款到账', 88],
    ['闲鱼回血', 120],
    ['拼手气', 66],
    ['报销到账', 150],
  ];
  let data = load('laneRun', null),
    mode = data ? 'paused' : 'ready',
    flash = 0,
    pops = [],
    px = 218,
    clock = 0;
  function wave(day) {
    const tracks = [0, 1, 2],
      items = [];
    function add([name, cost], sign = -1) {
      const i = Math.floor(Math.random() * tracks.length);
      items.push({ lane: tracks.splice(i, 1)[0], name, value: sign * cost });
    }
    add(day === 1 ? events[0] : events[1 + Math.floor(Math.random() * (events.length - 1))]);
    if (day % 3 === 0) add(gifts[Math.floor(Math.random() * gifts.length)], 1);
    else if (day >= 6) add(events[1 + Math.floor(Math.random() * (events.length - 1))]);
    return items;
  }
  const laneX = (n) => 86 + n * 132;
  function box(x, y, width, height, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), width, height);
  }
  function label(x, y, t, color, size = 15) {
    g.textAlign = 'center';
    g.font = 'bold ' + size + 'px "Microsoft YaHei",sans-serif';
    g.fillStyle = color;
    g.fillText(t, x, y);
  }
  function spriteAt(name, x, y, size) {
    const img = pics[name];
    if (img.complete && img.naturalWidth)
      g.drawImage(img, Math.round(x - size / 2), Math.round(y), size, size);
  }
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    box(0, 0, 436, 334, flash > 0.12 ? '#b23c50' : '#101532');
    if (flash > 0) g.translate(Math.round(Math.sin(flash * 130) * 4), 0);
    box(0, 0, 436, 66, '#394895');
    box(0, 36, 436, 30, '#ee8291');
    box(311, 6, 38, 36, '#ffe7a1');
    for (let n = 0; n < 22; n++) {
      const h = 13 + ((n * 71) % 39);
      box(n * 21, 66 - h, 19, h, '#161941');
      for (let y = 70 - h; y < 59; y += 9)
        for (let x = 0; x < 2; x++)
          if ((n + x + y) % 3) box(n * 21 + 4 + x * 7, y, 4, 4, (n + y) % 2 ? '#ffd768' : '#93ddfd');
    }
    box(14, 66, 408, 268, '#665688');
    box(20, 66, 396, 268, '#252747');
    box(20 + 132 * (data?.lane ?? 1), 66, 132, 268, '#303963');
    for (let y = 30 + ((clock * 97) % 38); y < 334; y += 38)
      if (y >= 56) {
        box(151, Math.max(66, y), 3, 16, '#8783ad');
        box(283, Math.max(66, y), 3, 16, '#8783ad');
        box(14, Math.max(66, y), 6, 16, '#ff8084');
        box(416, Math.max(66, y), 6, 16, '#ff8084');
      }
    if (data) {
      const yy = 66 + data.phase * 196;
      for (const it of data.items) {
        const x = laneX(it.lane),
          plus = it.value > 0;
        spriteAt(plus ? 'gift' : 'bill', x, yy, 32);
        box(x - 60, yy + 33, 120, 21, plus ? '#16654b' : '#731f43');
        label(
          x,
          yy + 49,
          it.name + ' ' + (plus ? '+' : '') + it.value,
          plus ? '#c4ff99' : '#fff3de',
          14
        );
      }
    }
    spriteAt('wallet', px, 275 + Math.sin(clock * 8) * 2, 48);
    for (const p of pops) label(p.x, 256 - (1 - p.time) * 70, p.text, p.color, 22);
  }
  function hud() {
    $('.day', w).textContent = '第 ' + (data?.day ?? 1) + ' 天';
    $('.cash', w).textContent = '¥' + (data?.cash ?? 3000);
    $('.best', w).textContent = '最佳 ' + high;
  }
  function intro(title, info, action) {
    panel.hidden = false;
    $('h3', panel).textContent = title;
    $('p', panel).textContent = info;
    start.textContent = action;
    for (const b of $$('.route button', w)) b.disabled = true;
  }
  function halt() {
    if (mode !== 'play') return;
    mode = 'paused';
    save('laneRun', data);
    intro('工资已冻结', '账单按了暂停键，钱包暂时安全。', '继续生存');
  }
  function end() {
    mode = 'end';
    save('laneRun', null);
    const ok = data.cash > 0;
    high = Math.max(high, data.cash);
    save('survival', high);
    intro(
      ok ? '活到发薪日！' : '本月已吃土',
      ok
        ? '月底还剩 ¥' +
            data.cash +
            '，躲过 ' +
            data.escaped +
            ' 张账单。' +
            (data.cash > 2000 ? '房东怀疑你会瞬移。' : '成功保住下月的早餐钱。')
        : '撑到第 ' + data.day + ' 天。工资走得很安详，下一份工资还有 ' + (31 - data.day) + ' 天到达。',
      '重新发薪'
    );
    if (ok) {
      burst($('.road', w), 40);
      flourish();
    } else flourish([330, 260, 180, 110]);
    hud();
  }
  function switchLane(n) {
    if (mode !== 'play') return;
    data.lane = clamp(n, 2);
    save('laneRun', data);
    px = laneX(data.lane);
    tone(310 + data.lane * 63, 0.045, 0.08);
    draw();
  }
  start.onclick = () => {
    if (mode !== 'paused') data = { day: 1, cash: 3000, phase: 0, lane: 1, items: wave(1), escaped: 0 };
    px = laneX(data.lane);
    mode = 'play';
    panel.hidden = true;
    pops = [];
    flash = 0;
    save('laneRun', data);
    hud();
    draw();
    tone(670);
    for (const b of $$('.route button', w)) b.disabled = false;
  };
  pause.onclick = halt;
  w.onExit = () => {
    if (mode === 'play') save('laneRun', data);
  };
  $('.left', w).onclick = () => switchLane(data.lane - 1);
  $('.right', w).onclick = () => switchLane(data.lane + 1);
  canvas.onpointerdown = (e) =>
    switchLane(Math.floor(((e.clientX - canvas.getBoundingClientRect().left) * 3) / canvas.clientWidth));
  w.hotkey = (e) => {
    if (e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      if (mode === 'play') switchLane(data.lane + (e.key === 'ArrowLeft' ? -1 : 1));
    } else if (e.code === 'Space') {
      e.preventDefault();
      if (mode === 'play') halt();
      else start.click();
    }
  };
  gameLoop(w, (dt) => {
    if (mode !== 'play') return;
    clock += dt;
    flash = Math.max(0, flash - dt);
    pops = pops.filter((p) => (p.time -= dt) > 0);
    data.phase += dt / (1.32 - 0.022 * data.day);
    if (data.phase >= 1) {
      const it = data.items.find((v) => v.lane === data.lane);
      data.cash -= 45;
      if (it) {
        data.cash += it.value;
        const plus = it.value > 0;
        pops.push({
          time: 1,
          x: laneX(data.lane),
          text: (plus ? '+' : '') + it.value,
          color: plus ? '#a9ff83' : '#ff95aa',
        });
        if (!plus) flash = 0.24;
        tone(plus ? 900 : 138, 0.23, 0.23, true);
      } else {
        tone(530, 0.045, 0.07);
      }
      data.escaped += data.items.filter((v) => v.value < 0 && v !== it).length;
      if (data.day === 30 || data.cash <= 0) {
        data.phase = 0;
        data.items = [];
        end();
        draw();
        return;
      }
      data.day++;
      data.items = wave(data.day);
      data.phase = 0;
      save('laneRun', data);
      hud();
    }
    draw();
  });
  if (data) {
    px = laneX(data.lane);
    intro('上个月还没过完', '上局存档已恢复，账单正在路上。', '继续生存');
  } else
    intro(
      '月薪三千生存挑战',
      '月初发薪 3000 元。穿过 30 天账单，努力带着余额活到下个发薪日。',
      '工资到账，开跑！'
    );
  hud();
  draw();
}
