'use strict';
function bingoPage(w) {
  const sayings = {
    赋能: '咱们做中台的，一定要给业务赋能。',
    抓手: '有没有一个可以落地的抓手？',
    闭环: '先拉个群，保证这事有闭环。',
    拉齐: '会后再约个会，把信息拉齐。',
    颗粒度: '你这个方案的颗粒度还不够细。',
    底层逻辑: '咱们回到这件事的底层逻辑。',
    复盘: '开会太多了，明天开个会复盘一下。',
    组合拳: '这波得打出一套漂亮的组合拳。',
    降本增效: '降本增效从取消下午茶开始。',
    沉淀: '把这个经验沉淀成一份八十页的文档。',
    痛点: '用户最大的痛点到底是什么？',
    对标: '人家有八千人，但我们也要敢于对标。',
    方法论: '这个东西能不能总结成一套方法论？',
    赛道: '这个赛道的天花板比想象中高。',
    协同: '请各部门主动协同，别再给我发邮件。',
    简单讲: '时间有限，我就简单讲两句。',
    向上管理: '大家都要学会向上管理。',
    认知: '咱们首先得统一认知。',
    排期: '今天说的这些需求，下午给我个排期。',
    紧迫感: '大家一定要有紧迫感，我先去吃饭了。',
    大局观: '年轻人要有大局观，不要老看下班时间。',
    拥抱变化: '需求改了，大家要学会拥抱变化。',
    战略: '别着急，先把战略想清楚。',
    我补充: '最后，我补充十个小点。',
  };
  function fresh() {
    const items = Object.keys(sayings);
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[j], items[i]] = [items[i], items[j]];
    }
    return { words: items.slice(0, 16), marked: [], spoken: '', won: false };
  }
  let card = load('meeting', null) || fresh();
  const lines = [
    [0, 5, 10, 15],
    [3, 6, 9, 12],
  ];
  for (let i = 0; i < 4; i++)
    lines.push(
      [0, 1, 2, 3].map((j) => 4 * i + j),
      [0, 1, 2, 3].map((j) => 4 * j + i)
    );
  gameFrame(
    w,
    `<div class="callboard inset">${icon(
      'boss',
      54
    )}<div aria-live="polite"></div></div><div class="bgrid inset scene"></div>
<div class="tipbar inset"></div><div class="flex"><button class="btn primary speak">领导请继续</button><button class="btn clear">换张卡</button></div>`,
    '横竖斜任意连成 4 格',
    '<span class="records"></span>'
  );
  const board = $('.bgrid', w),
    text = $('.callboard div', w),
    tip = $('.tipbar', w),
    next = $('.speak', w);
  function update(happy = false) {
    const hit = lines.filter((line) => line.every((n) => card.marked.includes(n)));
    const left = Math.min(...lines.map((line) => line.filter((n) => !card.marked.includes(n)).length));
    if (hit.length && !card.won) {
      card.won = true;
      save('meetingsWon', load('meetingsWon', 0) + 1);
    }
    if (hit.length && happy) {
      burst(board);
      flourish();
    }
    $$('button', board).forEach((b, i) => {
      b.classList.toggle('marked', card.marked.includes(i));
      b.classList.toggle(
        'line',
        hit.some((line) => line.includes(i))
      );
      b.setAttribute('aria-pressed', card.marked.includes(i));
    });
    $('.records', w).textContent = '已通关 ' + load('meetingsWon', 0) + ' 场';
    if (card.spoken)
      text.innerHTML =
        '王总：' + sayings[card.spoken].replace(card.spoken, '<strong>' + card.spoken + '</strong>');
    else text.textContent = '“大家好，今天我们争取十分钟结束。”';
    tip.innerHTML = hit.length
      ? '<strong>BINGO！' + hit.length + ' 条连线 · 获得一张空气调休券</strong>有效期至本次会议结束前。'
      : '开会时听到哪个词就点它，还差 ' + left + ' 格连线。<br>没开会？点「领导请继续」模拟发言。';
    next.disabled = card.marked.length === 16;
    save('meeting', card);
  }
  function draw() {
    board.replaceChildren();
    card.words.forEach((word, i) => {
      const b = document.createElement('button');
      b.textContent = word;
      b.onclick = () => {
        const add = !card.marked.includes(i),
          n = lines.filter((a) => a.every((j) => card.marked.includes(j))).length;
        if (add) card.marked.push(i);
        else card.marked = card.marked.filter((j) => j !== i);
        tone(add ? 470 + i * 22 : 265, 0.08);
        update(add && lines.filter((a) => a.every((j) => card.marked.includes(j))).length > n);
      };
      board.append(b);
    });
    update();
  }
  next.onclick = () => {
    let list = card.words.filter((word, i) => !card.marked.includes(i));
    if (list.length > 1) list = list.filter((word) => word !== card.spoken);
    card.spoken = list[Math.floor(Math.random() * list.length)];
    update();
    tone(420, 0.1, 0.2, true);
    text.style.animation = 'none';
    void text.offsetWidth;
    text.style.animation = 'pop .28s';
  };
  $('.clear', w).onclick = () => {
    card = fresh();
    draw();
    tone(580);
  };
  draw();
}
