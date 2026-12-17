'use strict';
function resignPage(w) {
  let history = load('resigns', 0),
    index = history % 5;
  const letters = [
    '月薪三千，干了三个人的活。想了想，我决定让另外两个人留下。',
    '世界那么大，我想去看看。先去楼下看看煎饼果子涨价没。',
    '公司说要把这里当成家。既然是家，我打算在家躺一阵子。',
    '我的工位风水不好，一坐下来就有活干。',
    '领导说年轻人要敢于走出舒适区。我准备先走出公司。',
  ];
  const twists = [
    '房东发来消息：“下个月房租别忘啦。”',
    '余额提醒：你的存款够你环游小区两周。',
    '妈：“辞职了好，回来帮你舅看店。”',
    '猫主子：朕的罐头谁来买？',
    '外卖软件提醒：离开公司将失去满减配送范围。',
  ];
  gameFrame(
    w,
    `<div class="skyline inset"><div class="office">大有钱途集团</div><div class="runner">${icon(
      'staff',
      46
    )}</div><span class="freedom" hidden>工位再见！</span></div>
<div class="letterbox inset scene"><h3>辞职申请书</h3>尊敬的领导：
<textarea aria-label="辞职理由" maxlength="100"></textarea><div style="text-align:right;font-size:14px">申请人：工号 003000</div>
<div class="stamped" hidden>★<b>已离职</b>精神层面</div></div>
<div class="tipbar inset" aria-live="polite"></div>
<div class="flex"><button class="btn swap">换个理由</button><button class="btn primary stamp">盖章走人</button></div>`,
    '仅供模拟，不会发送',
    '已辞职 <b class="times">' + history + '</b> 次'
  );
  const reason = $('textarea', w),
    msg = $('.tipbar', w),
    stamp = $('.stamped', w),
    sky = $('.skyline', w),
    send = $('.stamp', w),
    swap = $('.swap', w);
  function reset() {
    reason.readOnly = false;
    reason.value = letters[index];
    reason.scrollTop = 0;
    stamp.hidden = true;
    sky.classList.remove('freed');
    $('.freedom', w).hidden = true;
    msg.textContent = '可直接修改辞职理由。此处盖章，现实中继续领工资。';
    send.textContent = '盖章走人';
    swap.disabled = false;
  }
  reset();
  swap.onclick = () => {
    index = (index + 1) % letters.length;
    reset();
    tone(530);
  };
  send.onclick = () => {
    if (!stamp.hidden) {
      index = (index + 1) % letters.length;
      reset();
      msg.textContent = '撤回成功。刚才离职的是精神，肉体已经打卡。';
      tone(320);
      return;
    }
    if (!reason.value.trim()) {
      msg.textContent = '好歹留句话，别让领导以为你去拿外卖了。';
      reason.focus();
      return;
    }
    history = load('resigns', 0) + 1;
    save('resigns', history);
    $('.times', w).textContent = history;
    reason.readOnly = true;
    stamp.hidden = false;
    sky.classList.add('freed');
    $('.freedom', w).hidden = false;
    swap.disabled = true;
    send.textContent = '撤回并打卡';
    msg.textContent = '自由了！工牌已交，群已退，天都蓝了。';
    tone(120, 0.4, 0.25, true);
    burst($('.letterbox', w));
    flourish();
    const n = history;
    setTimeout(() => {
      if (w.isConnected && !stamp.hidden && history === n) {
        msg.textContent = twists[(n - 1) % twists.length];
        msg.style.animation = 'none';
        void msg.offsetWidth;
        msg.style.animation = 'shake .3s';
      }
    }, 1650);
  };
}
