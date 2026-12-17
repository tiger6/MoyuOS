'use strict';
let spin = null;
function drawWheel() {
  const canvas = $('#wheel'),
    g = canvas.getContext('2d'),
    n = foodList.length,
    step = (2 * Math.PI) / n;
  g.translate(300, 300);
  for (let i = 0; i < n; i++) {
    g.save();
    g.rotate(i * step - Math.PI / 2);
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 291, -step / 2, step / 2);
    g.closePath();
    g.fillStyle = ['#ffe680', '#90ddff', '#ffaca7', '#97ebbd', '#c2adff', '#ffcc8a'][i % 6];
    g.fill();
    g.strokeStyle = '#20214f';
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = '#101345';
    g.font = 'bold 31px "Microsoft YaHei",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const a = Array.from(foodList[i]);
    g.translate(187, 0);
    if (i > n / 2) g.rotate(Math.PI);
    g.fillText(a.length > 6 ? a.slice(0, 5).join('') + '…' : foodList[i], 0, 0, 174);
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, 291, 0, Math.PI * 2);
  g.strokeStyle = '#12123f';
  g.lineWidth = 10;
  g.stroke();
}
function foodPage(w) {
  frame(
    w,
    `<div class="stack">
<div class="wheelbox"><canvas id="wheel" width="600" height="600"></canvas><button id="pick">开转</button></div>
<div class="headline" id="result" aria-live="polite"></div>
<details><summary style="cursor:pointer">自定义菜单（2～12 项）</summary>
<textarea aria-label="每行一个菜名" placeholder="每行一个菜名" maxlength="500"></textarea>
<p class="small">每行一个菜名，也可用逗号或顿号隔开。</p>
<div class="flex center"><button class="btn" id="defaults">默认菜单</button><button class="btn primary" id="update">保存菜单</button></div></details>
</div>`,
    '选择困难症特效药',
    '<span id="items"></span>'
  );
  const wheel = $('#wheel'),
    pick = $('#pick'),
    result = $('#result'),
    edit = $('details', w);
  $('textarea', w).value = foodList.join('\n');
  $('#items').textContent = foodList.length + ' 个选项';
  drawWheel();
  function show() {
    result.textContent = choice ? '今天吃「' + choice + '」' : '转一下，命运来点菜！';
    result.style.overflowWrap = 'anywhere';
    wheel.style.transform =
      'rotate(' + (-360 * Math.max(0, foodList.indexOf(choice))) / foodList.length + 'deg)';
  }
  function rolling() {
    pick.disabled = true;
    result.textContent = '正在翻阅外卖软件……';
    edit.hidden = true;
    const anim = wheel.animate(
      [{ transform: 'rotate(' + spin.from + 'deg)' }, { transform: 'rotate(' + spin.to + 'deg)' }],
      { duration: spin.ms, easing: 'cubic-bezier(.14,.7,.16,1)', fill: 'forwards' }
    );
    anim.currentTime = Math.max(0, Date.now() - spin.begin);
  }
  show();
  if (spin) rolling();
  pick.onclick = () => {
    if (spin) return;
    const index = Math.floor(Math.random() * foodList.length),
      from = (-360 * Math.max(0, foodList.indexOf(choice))) / foodList.length;
    spin = {
      index,
      from,
      to: 1800 - (360 * index) / foodList.length,
      begin: Date.now(),
      ms: matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 3400,
    };
    rolling();
    tone(410);
    setTimeout(() => {
      choice = foodList[index];
      spin = null;
      save('choice', choice);
      tone(920, 0.16, 0.32);
      if (wins.has('food')) foodPage(wins.get('food'));
    }, spin.ms);
  };
  $('#defaults').onclick = () => ($('textarea', w).value = dishes.join('\n'));
  $('#update').onclick = () => {
    if (spin) return;
    const list = [
      ...new Set(
        $('textarea', w)
          .value.split(/[，,、\n]/)
          .map((v) => v.trim())
          .filter(Boolean)
      ),
    ];
    if (list.length < 2 || list.length > 12 || list.some((v) => Array.from(v).length > 16))
      return notify('请输入 2～12 个不同菜名，每项不超过 16 字。');
    foodList = list;
    choice = '';
    save('foods', list);
    save('choice', choice);
    foodPage(w);
    notify('菜单已更新。');
  };
}
