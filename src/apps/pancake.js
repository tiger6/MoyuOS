'use strict';
function piePage(w) {
  const pies = [
    ['升职饼', '明年给你升主管', '升职', '职位变了！从牛马晋升为资深牛马。'],
    ['加薪饼', '这次涨薪肯定有你', '加薪', '到账：每月多一个微笑表情。'],
    ['期权饼', '上市以后你就自由了', '期权', '已分配 100 股空气，限本人呼吸。'],
  ];
  let kind = 0,
    stage = 0,
    t = 0,
    pos = 0,
    score = [],
    stats = load('pancakes', { total: 0, gold: 0 });
  gameFrame(
    w,
    `<div class="flex modes"></div>
<div class="inset stove scene"><div class="awning"></div><b class="order"></b>
<div class="fry"></div><div class="flatbread"></div>
<div class="fire">${'<i></i>'.repeat(7)}</div>
${[0, 1, 2]
  .map(
    (i) =>
      '<span class="vapor" style="left:' +
      (37 + 11 * i) +
      '%;animation-delay:-' +
      i * 0.4 +
      's">∫</span>'
  )
  .join('')}</div>
<div class="heat"><div class="target">刚刚好</div><div class="needle"></div></div>
<div class="tipbar inset" aria-live="polite"></div>
<button class="btn primary cook"></button>`,
    '累计出饼 <b class="cooked"></b> 张',
    '金牌 <b class="stars"></b> 张'
  );
  const needle = $('.needle', w),
    pan = $('.flatbread', w),
    msg = $('.tipbar', w),
    cook = $('.cook', w);
  function totals() {
    $('.cooked', w).textContent = stats.total;
    $('.stars', w).textContent = stats.gold;
  }
  function reset() {
    stage = 0;
    t = 0;
    score = [];
    needle.style.left = '0%';
    pan.style.filter = '';
    pan.textContent = pies[kind][2];
    $('.order', w).textContent = '“' + pies[kind][1] + '”';
    msg.textContent = '两面都煎到绿色区，就能解锁金牌大饼。';
    cook.textContent = '点火开煎';
  }
  totals();
  choices(
    w,
    pies.map((a) => a[0]),
    0,
    (i) => {
      kind = i;
      reset();
    }
  );
  gameLoop(w, (dt) => {
    if (stage !== 1 && stage !== 2) return;
    t += dt * (stage === 1 ? 1.05 : 1.37);
    pos = 1 - Math.abs(1 - (t % 2));
    needle.style.left = pos * 100 + '%';
  });
  cook.onclick = () => {
    if (stage === 3) {
      reset();
      return;
    }
    if (!stage) {
      stage = 1;
      pos = t = 0;
      cook.textContent = '翻面！';
      msg.textContent = '第一面 · 指针到绿色区时点翻面。';
      $$('.modes button', w).forEach((b) => (b.disabled = true));
      tone(380);
      return;
    }
    const good = Math.abs(pos - 0.5) <= 0.115;
    score.push(good ? '金黄' : pos < 0.5 ? '夹生' : '焦黑');
    pan.classList.remove('toss');
    void pan.offsetWidth;
    pan.classList.add('toss');
    tone(good ? 800 : 270, 0.16, 0.23, true);
    if (good) burst($('.stove', w), 13);
    if (stage === 1) {
      stage = 2;
      pos = t = 0;
      needle.style.left = '0%';
      cook.textContent = '出锅！';
      msg.textContent = '第一面' + score[0] + '！第二面火力加大，看准了再出锅。';
      return;
    }
    stage = 3;
    stats.total++;
    const gold = score.every((n) => n === '金黄'),
      burnt = score.includes('焦黑');
    pan.style.filter = burnt
      ? 'brightness(.52) saturate(.7)'
      : gold
      ? 'saturate(1.5)'
      : 'grayscale(.65)';
    if (gold) {
      stats.gold++;
      flourish();
      burst($('.stove', w), 32);
    }
    save('pancakes', stats);
    totals();
    msg.innerHTML =
      '<strong>' +
      score.join(' / ') +
      ' · ' +
      (gold ? '金牌大饼' : burnt ? '糊弄学大师' : '半生不熟的承诺') +
      '</strong>' +
      pies[kind][3];
    cook.textContent = '再画一张';
    $$('.modes button', w).forEach((b) => (b.disabled = false));
  };
}
