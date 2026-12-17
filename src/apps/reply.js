'use strict';
// 规则与梗库全部在本地
function talkPage(w) {
  const chats = [
    [
      '今晚大家辛苦一下，不忙完不走。',
      '我今天也想准点回家',
      '加班|晚|回家|下班|不走|休息|准点',
      '今晚已有安排，请标明最紧急的一项，我下班前先交付。',
      '我跟床约了八点面谈，双方都很重视这次合作。',
      '我月薪三千，卖的是白天。夜间皮肤请单独购买。',
    ],
    [
      '这个需求很简单，顺手改一下。',
      '你行你上',
      '顺手|自己|你行|简单|你来|你上',
      '麻烦先发一下验收标准，我评估后回复排期。',
      '看来您已经有成熟方案了，方便共享一下屏幕吗？',
      '既然这么顺手，我就不抢您这个表现机会了。',
    ],
    [
      '还是第一版好，你再改回去吧。',
      '改了八遍你跟我说这个',
      '改|版本|第一版|反复|重做',
      '好的，我会恢复第一版。请确认这次的最终定稿人。',
      '经过八轮严谨的对照实验，我们成功验证了第一版的先进性。',
      '我把第一版重命名为最终版_v9_真的不改了，您看够新吗？',
    ],
    [
      '在吗？有空开个短会吗？',
      '发文字不行吗',
      '短会|文字|开会|语音|电话',
      '麻烦先把议题和需要我确认的事项发来，我在线回复。',
      '建议把本次会议压缩成一条消息，给日历留点呼吸空间。',
      '在，肉体在。灵魂上个会还没散。',
    ],
    [
      '年轻人不要只看钱，要看成长。',
      '涨工资再说',
      '钱|薪|工资|涨|穷|成长|画饼',
      '我希望明确下一次调薪的时间、标准和具体幅度。',
      '房东也很看好我的成长，可惜他只收人民币。',
      '月薪三千，成长最快的是我的花呗账单。',
    ],
    [
      '这个锅你先背一下，回头再说。',
      '这关我什么事',
      '锅|关我|谁做|责任|冤|不是我',
      '建议按时间线核对需求、交付和审批记录，再明确责任。',
      '我的岗位说明里暂时没找到移动厨具这一项。',
      '我是来上班的，不是来开五金店的。',
    ],
    [
      '把这个项目接一下，你应该不忙吧？',
      '干不完了',
      '辞职|不干|累|烦|干不完|忙|没空|离职',
      '手上任务已排满。若这项优先，请确认哪项可以顺延。',
      '您稍等，我问问另外两个分身有没有档期。',
      '我只是工资按一个人发，怎么工作按一个团来算？',
    ],
  ];
  let mode = load('replyStyle', 1),
    scene = 0,
    reply = '',
    timer;
  gameFrame(
    w,
    `<select aria-label="选择领导消息">${chats
      .map(([name], i) => '<option value="' + i + '">' + name + '</option>')
      .join('')}</select>
<div class="transcript inset"><div class="chatline">${icon(
      'boss',
      40
    )}<div class="msgwrap"><small>王总 · 正在输入预算之外的需求</small><div class="bubble incoming"></div></div></div>
<div class="chatline">${icon(
      'staff',
      40
    )}<div class="msgwrap"><small>我 · 回复预览</small><div class="bubble outgoing" aria-live="polite"></div></div></div></div>
<div class="flex modes"></div>
<form class="flex"><input maxlength="60" aria-label="心里话" placeholder="输入心里话，例如：钱太少了"><button class="btn primary fixed">翻译</button></form>
<div class="flex"><button class="btn next">下一条消息</button><button class="btn copy">复制回复</button></div>`,
    '本地梗库 · 只预览不发送',
    '<span class="risk"></span>'
  );
  const pick = $('select', w),
    input = $('input', w),
    bubble = $('.outgoing', w),
    copy = $('.copy', w);
  function show() {
    const words = input.value.trim();
    const match = chats.find((a) => words === a[1]) || chats.find((a) => new RegExp(a[2]).test(words));
    const fallback = [
      '关于“' + words + '”这件事，建议先确认优先级、负责人和截止日期。',
      '“' + words + '”这几个字我删了三次，最后决定回您一个收到。',
      '本次工牌已到期，以下是我的真实想法：' + words,
    ];
    reply = !words ? chats[scene][mode + 3] : match ? match[mode + 3] : fallback[mode];
    $('.risk', w).textContent = ['饭碗稳固', '小心约谈', '工牌发烫'][mode];
    clearTimeout(timer);
    bubble.innerHTML = '<i></i><i></i><i></i>';
    copy.disabled = true;
    copy.textContent = '复制回复';
    timer = setTimeout(() => {
      if (!w.isConnected) return;
      bubble.textContent = reply;
      bubble.style.animation = 'none';
      void bubble.offsetWidth;
      bubble.style.animation = 'pop .27s';
      copy.disabled = false;
      if (w.classList.contains('active')) tone(670, 0.055);
    }, 330);
  }
  function choose() {
    scene = +pick.value;
    $('.incoming', w).textContent = chats[scene][0];
    input.value = chats[scene][1];
    show();
  }
  pick.onchange = choose;
  $('.next', w).onclick = () => {
    pick.selectedIndex = (scene + 1) % chats.length;
    choose();
  };
  $('form', w).onsubmit = (e) => {
    e.preventDefault();
    show();
  };
  input.oninput = () => {
    copy.disabled = true;
    clearTimeout(timer);
    bubble.textContent = '组织语言中……请点「翻译」。';
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(reply);
      copy.textContent = '已复制 ✓';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(bubble);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      copy.textContent = document.execCommand('copy') ? '已复制 ✓' : '按 Ctrl+C 复制';
    }
  };
  choose();
  choices(w, ['保住饭碗', '阴阳大师', '不留工牌'], mode, (i) => {
    mode = i;
    save('replyStyle', i);
    show();
  });
}
