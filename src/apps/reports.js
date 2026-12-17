'use strict';
// 将结算单保存为本地像素风纪念卡
function downloadReport(id, heading, sub, value, lines, stamp) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = 900;
  c.height = 980;
  function rect(color, x, y, w, h) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function label(txt, y, size, color = '#17204b', bold = true) {
    g.fillStyle = color;
    g.textAlign = 'center';
    g.font = (bold ? 'bold ' : '') + size + 'px "Microsoft YaHei",sans-serif';
    g.fillText(txt, 450, y, 735);
  }
  rect('#1889f4', 0, 0, 900, 980);
  rect('#07185f', 50, 52, 816, 892);
  rect('#fff', 36, 38, 816, 892);
  rect('#c6c6c6', 41, 43, 807, 882);
  rect('#000080', 49, 51, 791, 76);
  label('摸鱼OS  ·  ' + heading, 102, 37, 'white');
  rect('#777', 68, 151, 752, 688);
  rect('#fffef1', 73, 156, 747, 683);
  g.imageSmoothingEnabled = false;
  const pic = $('#' + id + ' .paper img');
  g.drawImage(pic, 360, 200, 180, Math.round((180 * pic.naturalHeight) / pic.naturalWidth));
  label(sub, 455, 40);
  label(value, 560, 71, '#007334');
  for (let x = 105; x < 800; x += 21) rect('#a5a599', x, 604, 12, 3);
  lines.forEach((line, i) => label(line, 676 + 60 * i, 31, '#26264c', false));
  label(stamp + '   ·   摸鱼研究所出品', 894, 26, '#222', false);
  const a = document.createElement('a');
  a.download = '摸鱼OS-' + heading + '.png';
  a.href = c.toDataURL('image/png');
  a.click();
}
const exportBtn = '<button class="btn" data-export>' + icon('disk', 18) + '保存报告</button>';
function looPage(w) {
  const running = !!toilet.start,
    last = toilet.last;
  const joke =
    last?.seconds < 60
      ? '来去如风，连 Wi-Fi 都没连上。'
      : last?.seconds < 300
      ? '你清空了库存，充实了钱包。'
      : '腿还好吗？起来走两步吧。';
  const badge =
    last?.seconds < 60 ? '闪电撤离大师' : last?.seconds < 300 ? '工位出逃专家' : '卫生间常驻嘉宾';
  let box = running
    ? `<div class="readout inset">${icon(
        'loo',
        60
      )}<b class="big" data-elapsed></b>本次带薪收益<h2 data-loot></h2></div>`
    : last
    ? `<div class="inset paper">${icon('loo', 54)}<h2>带薪蹲坑收益报告</h2>
<div class="small">${last.date} · ${badge}</div>
<hr>本次蹲坑 ${duration(last.seconds)}<br>成功从老板手中夺回<b class="big green">${money(
        last.earned,
        4
      )}</b>
${joke}</div>`
    : `<div class="paper inset">${icon(
        'loo',
        82
      )}<h2>人在坑位，薪在进账</h2>按当前秒薪估算<br>蹲满 5 分钟，约赚 <b class="green" data-five></b></div>`;
  frame(
    w,
    `<div class="stack">${box}<div class="flex center"><button class="btn primary" id="bath">${
      running ? '结束蹲坑' : '开始蹲坑'
    }</button>${last ? exportBtn : ''}</div>
<div class="small">按开始时的秒薪 × 实际用时估算，含非工时。<br>关掉窗口也会继续计时，记得回来结算。</div></div>`,
    running ? '蹲坑中…' : '坑位空闲',
    '<button data-open="pay">工资设置</button>'
  );
  if (last)
    $('[data-export]', w).onclick = () =>
      downloadReport(
        'loo',
        '带薪蹲坑收益报告',
        badge,
        money(last.earned, 4),
        ['本次蹲坑 ' + duration(last.seconds), joke],
        last.date
      );
  $('#bath').onclick = () => {
    if (running) {
      const elapsed = Math.max(0, (Date.now() - toilet.start) / 1000);
      toilet = {
        last: { seconds: Math.floor(elapsed), date: day(new Date()), earned: elapsed * toilet.rate },
      };
    } else toilet = { start: Date.now(), rate: stats().rate };
    save('toilet', toilet);
    tone(running ? 850 : 420);
    looPage(w);
    tick();
  };
}
const questions = [
  ['闹钟响了，你的第一反应是？', '今天也要大展拳脚！', '再睡五分钟，就五分钟。', '是谁在召唤我的肉身？'],
  [
    '领导发来一句「在吗」，你会？',
    '秒回一个「在」',
    '先等等，看有没有下文。',
    '把手机翻过去，假装失联。',
  ],
  [
    '开会半小时了，你在想什么？',
    '这个问题我有个方案。',
    '中午到底吃什么？',
    '投影仪上的光好适合光合作用。',
  ],
  ['同事说「这个需求很简单」……', '行，先看看需求。', '简单的话，要不你来？', '我听不懂人类的语言。'],
  ['快下班了，突然有人喊你。', '停下来听听什么事。', '脚步不停，礼貌挥手。', '我已下线，有事请托梦。'],
];
const results = [
  ['满电职场超人', '今天的你比公司的路由器还稳定。', '请给同事一点适应时间，别把明天的活也做完了。'],
  ['人间清醒型选手', '该干的活一点没少，该摸的鱼一条没跑。', '继续保持，别让老板发现你的时间管理秘籍。'],
  ['低电量小水母', '人坐在工位上，灵魂漂在大海里。', '合上表格，去茶水间给自己续一杯快乐。'],
  [
    '已读乱回的电子盆栽',
    '你已经进化到靠窗边阳光和下班铃声存活。',
    '拒绝无效开花，今天的目标是准点回家。',
  ],
];
function quizPage(w) {
  const i = quiz.length,
    done = i === questions.length;
  if (!done) {
    const [q, ...choices] = questions[i];
    frame(
      w,
      `<div class="stack"><div class="inset paper">${icon(
        'quiz',
        68
      )}<div class="headline">${q}</div></div><div id="options">${choices
        .map(
          (a, j) =>
            '<button class="btn"><b class="navy">' +
            String.fromCharCode(65 + j) +
            '.</b> ' +
            a +
            '</button>'
        )
        .join('')}</div>
<div class="flex between"><button class="btn" id="back" ${i ? '' : 'disabled'}>上一题</button> 第 ${
        i + 1
      } / ${questions.length} 题</div></div>`,
      '凭直觉作答即可',
      '纯属娱乐'
    );
    $$('#options button').forEach(
      (b, j) =>
        (b.onclick = () => {
          quiz.push(j);
          save('quizDate', new Date().toDateString());
          save('quiz', quiz);
          quizPage(w);
        })
    );
    $('#back').onclick = () => {
      quiz.pop();
      save('quiz', quiz);
      quizPage(w);
    };
  } else {
    const score = quiz.reduce((a, b) => a + b, 0),
      [title, desc, advice] = results[score < 3 ? 0 : score < 6 ? 1 : score < 9 ? 2 : 3];
    frame(
      w,
      `<div class="stack"><div class="inset paper">${icon(
        'quiz',
        66
      )}<div>精神状态检测报告</div><h2>${title}</h2><hr>
<p>${desc}</p><b class="green">今日电量 ${100 - score * 10}%</b><p>摸鱼建议 · ${advice}</p></div>
<div class="flex center"><button class="btn primary" id="restart">再测一次</button>${exportBtn}</div></div>`,
      '摸鱼研究所出品',
      '纯属娱乐'
    );
    $('[data-export]', w).onclick = () =>
      downloadReport(
        'quiz',
        '精神状态检测报告',
        title,
        '今日电量 ' + (100 - score * 10) + '%',
        [desc, advice],
        day(new Date())
      );
    $('#restart').onclick = () => {
      quiz = [];
      save('quiz', quiz);
      quizPage(w);
    };
  }
}
