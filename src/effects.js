'use strict';
/* 打工人特别版 */
function burst(stage, count = 24) {
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.className = 'pixelburst';
    bit.style.background = ['#ff4b45', '#ffdf31', '#2372ff', '#ee66d8', '#0ec878'][i % 5];
    bit.style.setProperty('--bx', (Math.random() - 0.5) * 380 + 'px');
    bit.style.setProperty('--by', (Math.random() - 0.5) * 290 + 'px');
    stage.append(bit);
    setTimeout(() => bit.remove(), 1100);
  }
}
function flourish(notes = [523, 659, 784, 1046]) {
  notes.forEach((note, i) => setTimeout(() => tone(note, 0.1, 0.22), i * 85));
}
function choices(w, items, selected, change) {
  const wrap = $('.modes', w);
  items.forEach((label, i) => {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = label;
    btn.onclick = () => {
      for (const other of wrap.children) other.classList.toggle('on', other === btn);
      change(i);
    };
    wrap.append(btn);
  });
  wrap.children[selected].click();
}
function gameFrame(w, html, left, right) {
  frame(w, '<div class="gamebox">' + html + '</div>', left, right);
}
// 只有前台窗口接受游戏时钟，切换后台时冻结本局
function gameLoop(w, update) {
  let last = 0;
  const step = (now) => {
    if (!w.isConnected) return;
    const active =
      !document.hidden && !$('#osShell').inert && !w.hidden && w.classList.contains('active');
    if (active) update(last ? Math.min((now - last) / 1000, 0.06) : 0);
    last = active ? now : 0;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
