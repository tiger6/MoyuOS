'use strict';
function woodPage(w) {
  frame(
    w,
    `<div class="stack">
<div class="canvas inset"><div class="headline">今日功德 <span data-count></span></div>
<button id="strike" aria-label="敲木鱼">${icon('wood', 166)}</button>
<div>点击木鱼，或按空格键敲击</div></div>
<div class="flex between"><span>累计功德 <b data-total></b></span><button class="btn" data-audio></button></div>
</div>`,
    '敲掉烦恼，准点下班',
    '功德无量'
  );
  $('[data-audio]', w).onclick = toggleSound;
  audioUI();
  const hit = $('#strike', w);
  hit.onclick = () => {
    tone(488 + Math.random() * 18, 0.47, 0.38, true);
    const today = day(new Date());
    merit = { date: today, total: merit.total + 1, count: merit.date === today ? merit.count + 1 : 1 };
    save('merit', merit);
    tick();
    const f = document.createElement('b'),
      i = (merit.total - 1) % 3;
    f.className = 'plus';
    f.style.color = ['#a44207', '#07599f', '#00834a'][i];
    f.textContent = ['功德+1', '工资+0', '怨气-1'][i];
    f.style.left = 18 + 44 * Math.random() + '%';
    f.style.top = '40%';
    $('.canvas', w).append(f);
    setTimeout(() => f.remove(), 1300);
  };
}
