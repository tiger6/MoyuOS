'use strict';
// 工作簿预先排版。切换时只替换可见层，不重建后台应用。
(() => {
  const book = $('#book'),
    shell = $('#osShell'),
    view = $('#sheetView'),
    grid = $('#grid'),
    addr = $('#address'),
    expr = $('#expr'),
    editor = $('#cellEdit'),
    popup = $('#xPopup'),
    state = $('#xState'),
    tabs = $('#sheetTabs');
  const oldTitle = document.title,
    xIcon =
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#217346"/><path stroke="white" stroke-width="4" d="M8 6L24 26M24 6L8 26"/></svg>'
      );
  let previous;
  function toggle() {
    const on = book.classList.toggle('on');
    if (on) {
      previous = document.activeElement;
      for (const title of $$('.title'))
        if (title.dragId != null && title.hasPointerCapture(title.dragId))
          title.releasePointerCapture(title.dragId);
    }
    shell.inert = on;
    book.inert = !on;
    document.title = on ? '公司年度经营数据分析表.xlsx - Excel' : oldTitle;
    fav.href = on ? xIcon : icons.home;
    if (soundBus) soundBus.gain.value = on ? 0 : 1;
    if (on) (editing || view).focus({ preventScroll: true });
    else if (previous?.isConnected) previous.focus({ preventScroll: true });
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'F2' || e.code === 'F2' || e.keyCode === 113) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) toggle();
        return;
      }
      if (book.classList.contains('on')) {
        e.stopPropagation();
        keys(e);
      }
    },
    true
  );
  $('#panic').onmousedown = (e) => e.preventDefault();
  $('#panic').onclick = toggle;
  $('#xExit').onclick = toggle;
  const names = ['年度经营分析', '区域销售明细', '成本费用明细', '预算执行情况'];
  const year = new Date().getFullYear() - 1,
    db = load('excel' + year, { cells: {}, styles: {}, extra: 0 });
  for (let i = 1; i <= db.extra; i++) names.push('Sheet' + i);
  const col = (i) => String.fromCharCode(65 + i),
    base = {},
    formats = {},
    undo = [],
    redo = [];
  const headers = [
    [
      '月份',
      '营业收入',
      '收入同比',
      '营业成本',
      '毛利额',
      '毛利率',
      '期间费用',
      '营业利润',
      '利润率',
      '预算达成率',
    ],
    [
      '月份',
      '华东区',
      '华南区',
      '华北区',
      '华中区',
      '西南区',
      '西北区',
      '东北区',
      '销售合计',
      '收入占比',
    ],
    [
      '月份',
      '营业成本',
      '销售费用',
      '管理费用',
      '研发费用',
      '财务费用',
      '期间费用',
      '成本合计',
      '费用率',
      '成本率',
    ],
    [
      '月份',
      '收入预算',
      '实际收入',
      '收入差额',
      '达成率',
      '利润预算',
      '实际利润',
      '利润差额',
      '达成率',
      '收入同比',
    ],
  ];
  const income = [
    3268.52, 2986.35, 3864.27, 3542.89, 3976.62, 4562.78, 4126.39, 4358.74, 4820.16, 4637.92, 5298.45,
    5894.23,
  ];
  const regions = ['华东区', '华南区', '华北区', '华中区', '西南区', '西北区', '东北区'];
  function row(s, r, values, pct = []) {
    values.forEach((v, i) => {
      const key = s + ':' + col(i) + r;
      base[key] = String(v);
      if (pct.includes(i)) formats[key] = '%';
    });
  }
  const sum = (c, a = 4, b = 15) => '=SUM(' + c + a + ':' + c + b + ')';
  for (let s = 0; s < 4; s++) {
    row(s, 1, [s ? year + '年度' + names[s] + '表' : '公司年度经营数据分析表']);
    row(s, 2, [
      '编制部门：财务管理部                    会计期间：' +
        year +
        '年 1 月 — 12 月                    金额单位：万元（人民币）',
    ]);
    row(s, 3, headers[s]);
  }
  for (let i = 0; i < 12; i++) {
    const r = 4 + i,
      b = income[i],
      m = i + 1 + '月',
      yoy = [
        0.1273, -0.0352, 0.1686, 0.0854, 0.0928, 0.1741, 0.0643, 0.1198, 0.1827, -0.0164, 0.2045, 0.1574,
      ][i];
    const cost = +(
        b * [0.667, 0.697, 0.653, 0.674, 0.647, 0.618, 0.652, 0.639, 0.607, 0.641, 0.586, 0.599][i]
      ).toFixed(2),
      expense = +(b * (0.132 + (i % 4) * 0.008)).toFixed(2);
    const link = '年度经营分析!',
      ref = (c) => '=' + link + c + r;
    row(
      0,
      r,
      [
        m,
        b,
        yoy,
        cost,
        '=B' + r + '-D' + r,
        '=E' + r + '/B' + r,
        expense,
        '=E' + r + '-G' + r,
        '=H' + r + '/B' + r,
        '=B' + r + '/预算执行情况!B' + r,
      ],
      [2, 5, 8, 9]
    );
    const weights = [0.245, 0.182, 0.143, 0.123, 0.116, 0.098].map((n, j) =>
      (n + 0.014 * Math.sin(i * 3 + j)).toFixed(4)
    );
    row(
      1,
      r,
      [
        m,
        ...weights.map((n) => ref('B') + '*' + n),
        ref('B') + '-SUM(B' + r + ':G' + r + ')',
        '=SUM(B' + r + ':H' + r + ')',
        '=I' + r + '/I16',
      ],
      [9]
    );
    row(
      2,
      r,
      [
        m,
        ref('D'),
        ref('G') + '*0.38',
        ref('G') + '*0.27',
        ref('G') + '*0.26',
        ref('G') + '*0.09',
        '=SUM(C' + r + ':F' + r + ')',
        '=B' + r + '+G' + r,
        '=G' + r + '/' + link + 'B' + r,
        '=B' + r + '/' + link + 'B' + r,
      ],
      [8, 9]
    );
    row(
      3,
      r,
      [
        m,
        [3200, 3100, 3700, 3550, 3800, 4300, 4200, 4250, 4500, 4600, 4900, 5500][i],
        ref('B'),
        '=C' + r + '-B' + r,
        '=C' + r + '/B' + r,
        '=B' + r + '*0.20',
        ref('H'),
        '=G' + r + '-F' + r,
        '=G' + r + '/F' + r,
        ref('C'),
      ],
      [4, 8, 9]
    );
  }
  const annualYoY =
    '=B16/(' + income.map((_, i) => 'B' + (i + 4) + '/(1+C' + (i + 4) + ')').join('+') + ')-1';
  row(
    0,
    16,
    [
      '年度合计',
      sum('B'),
      annualYoY,
      sum('D'),
      sum('E'),
      '=E16/B16',
      sum('G'),
      sum('H'),
      '=H16/B16',
      '=B16/预算执行情况!B16',
    ],
    [2, 5, 8, 9]
  );
  row(1, 16, ['年度合计', ...Array.from('BCDEFGHI', (c) => sum(c)), sum('J')], [9]);
  row(
    2,
    16,
    [
      '年度合计',
      ...Array.from('BCDEFGH', (c) => sum(c)),
      '=G16/年度经营分析!B16',
      '=B16/年度经营分析!B16',
    ],
    [8, 9]
  );
  row(
    3,
    16,
    [
      '年度合计',
      sum('B'),
      sum('C'),
      sum('D'),
      '=C16/B16',
      sum('F'),
      sum('G'),
      sum('H'),
      '=G16/F16',
      '=年度经营分析!C16',
    ],
    [4, 8, 9]
  );
  for (let s = 0; s < 4; s++) {
    row(s, 18, ['一、分区域经营指标汇总']);
    row(s, 19, [
      '销售区域',
      '收入目标',
      '实际收入',
      '目标差额',
      '达成率',
      '收入占比',
      '营业成本',
      '毛利额',
      '毛利率',
      '销售同比',
    ]);
    regions.forEach((name, i) => {
      const r = 20 + i;
      row(
        s,
        r,
        [
          name,
          [11900, 8850, 7100, 5800, 5700, 4600, 4450][i],
          '=区域销售明细!' + col(i + 1) + '16',
          '=C' + r + '-B' + r,
          '=C' + r + '/B' + r,
          '=C' + r + '/年度经营分析!B16',
          '=F' + r + '*年度经营分析!D16',
          '=C' + r + '-G' + r,
          '=H' + r + '/C' + r,
          [0.1491, 0.0854, 0.1263, 0.1694, -0.0217, 0.1973, 0.0921][i],
        ],
        [4, 5, 8, 9]
      );
    });
    row(
      s,
      27,
      [
        '合计',
        sum('B', 20, 26),
        sum('C', 20, 26),
        sum('D', 20, 26),
        '=C27/B27',
        sum('F', 20, 26),
        sum('G', 20, 26),
        sum('H', 20, 26),
        '=H27/C27',
        '=年度经营分析!C16',
      ],
      [4, 5, 8, 9]
    );
    row(s, 29, ['二、季度经营指标对比']);
    row(s, 30, ['季度', ...headers[0].slice(1)]);
    for (let q = 0; q < 4; q++) {
      const r = 31 + q,
        quarter = (c) => '=SUM(年度经营分析!' + c + (4 + 3 * q) + ':' + c + (6 + 3 * q) + ')';
      row(
        s,
        r,
        [
          '第' + (q + 1) + '季度',
          quarter('B'),
          '=B' +
            r +
            '/(' +
            [4, 5, 6]
              .map((j) => '年度经营分析!B' + (j + q * 3) + '/(1+年度经营分析!C' + (j + q * 3) + ')')
              .join('+') +
            ')-1',
          quarter('D'),
          quarter('E'),
          '=E' + r + '/B' + r,
          quarter('G'),
          quarter('H'),
          '=H' + r + '/B' + r,
          '=B' + r + '/SUM(预算执行情况!B' + (4 + 3 * q) + ':B' + (6 + 3 * q) + ')',
        ],
        [2, 5, 8, 9]
      );
    }
  }
  let graphsHidden = false,
    sheet = 0,
    active = 'H8',
    editing = null,
    cache = {},
    visiting = new Set(),
    lastCells = ['H8', 'I7', 'G6', 'E8'],
    zoom = 1;
  const key = (a = active, s = sheet) => s + ':' + a,
    raw = (k) => db.cells[k] ?? base[k] ?? '';
  const isNumeric = (t) => /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)%?$/.test(t.trim());
  // 仅解析数值、单元格引用、四则运算及常用聚合函数
  function compute(k) {
    if (Object.hasOwn(cache, k)) return cache[k];
    if (visiting.has(k)) throw '#REF!';
    const input = raw(k),
      s = +k.split(':')[0];
    if (!input.startsWith('='))
      return isNumeric(input) ? parseFloat(input) / (input.trim().endsWith('%') ? 100 : 1) : input;
    visiting.add(k);
    try {
      const text = input.slice(1).replace(/[\s$]/g, '').toUpperCase();
      let p = 0;
      function take(re) {
        const m = text.slice(p).match(re);
        if (m) {
          p += m[0].length;
          return m[0];
        }
      }
      function ref(fallback = s) {
        let label = take(/^[一-龥A-Z0-9]+!/),
          index = label ? names.findIndex((n) => n.toUpperCase() === label.slice(0, -1)) : fallback,
          a = take(/^[A-Z][1-9]\d{0,2}/);
        if (index < 0 || !a || +a.slice(1) > 100) throw '#REF!';
        return [a, index];
      }
      function num(a, index) {
        const v = compute(key(a, index));
        if (typeof v === 'string' && v) throw '#VALUE!';
        return Number(v);
      }
      function unit() {
        if (take(/^-/)) return -unit();
        if (take(/^\+/)) return unit();
        if (take(/^\(/)) {
          const n = add();
          if (!take(/^\)/)) throw '#VALUE!';
          return n;
        }
        const fn = take(/^(SUM|AVERAGE|MAX|MIN|COUNT)\(/);
        if (fn) {
          const [a, i] = ref(),
            [b, j] = take(/^:/) ? ref(i) : [a, i];
          if (i !== j || !take(/^\)/)) throw '#REF!';
          const vals = [];
          for (let r = +a.slice(1); r <= +b.slice(1); r++)
            for (let c = a.charCodeAt(0); c <= b.charCodeAt(0); c++) {
              const v = compute(key(String.fromCharCode(c) + r, i));
              if (typeof v === 'number') vals.push(v);
            }
          const total = vals.reduce((x, y) => x + y, 0);
          return fn === 'SUM('
            ? total
            : fn === 'COUNT('
            ? vals.length
            : fn === 'AVERAGE('
            ? total / vals.length
            : fn === 'MIN('
            ? Math.min(...vals)
            : Math.max(...vals);
        }
        const n = take(/^(?:\d+\.?\d*|\.\d+)/);
        if (n) return Number(n) / (take(/^%/) ? 100 : 1);
        return num(...ref());
      }
      function mul() {
        let v = unit(),
          op;
        while ((op = take(/^[*/]/))) {
          let b = unit();
          v = op === '*' ? v * b : v / b;
        }
        return v;
      }
      function add() {
        let v = mul(),
          op;
        while ((op = take(/^[+-]/))) {
          let b = mul();
          v = op === '+' ? v + b : v - b;
        }
        return v;
      }
      const result = add();
      if (p !== text.length) throw '#VALUE!';
      if (!Number.isFinite(result)) throw '#DIV/0!';
      return (cache[k] = result);
    } finally {
      visiting.delete(k);
    }
  }
  function value(k) {
    try {
      return compute(k);
    } catch (e) {
      return typeof e === 'string' ? e : '#REF!';
    }
  }
  const fmt = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function display(k, v) {
    if (typeof v !== 'number') return v;
    const f = db.styles[k]?.format ?? formats[k];
    return f === '%'
      ? (v * 100).toFixed(2) + '%'
      : f === '常规'
      ? String(+v.toFixed(7))
      : f === '整数'
      ? Math.round(v).toLocaleString('zh-CN')
      : (f === '货币' ? '¥' : '') + fmt.format(v);
  }

  function charts() {
    const panel = $('#graphs');
    panel.hidden = sheet >= 4 || graphsHidden;
    if (panel.hidden) return;
    const W = panel.clientWidth,
      H = Math.min(354, Math.max(164, (innerHeight - 299) / 2));
    const combos = [
      [
        ['月度营业收入与成本对比', 'B', 'D'],
        ['毛利率与营业利润率走势', 'F', 'I'],
      ],
      [
        ['华东与华南销售额对比', 'B', 'C'],
        ['华北与华中销售额走势', 'D', 'E'],
      ],
      [
        ['销售费用与管理费用对比', 'C', 'D'],
        ['期间费用率走势', 'I'],
      ],
      [
        ['预算与实际收入对比', 'B', 'C'],
        ['收入与利润达成率走势', 'E', 'I'],
      ],
    ];
    panel.innerHTML = combos[sheet]
      .map(([title, ...cols], line) => {
        const series = cols.map((c) => income.map((_, i) => Number(value(key(c + (i + 4)))) || 0));
        const pct = formats[key(cols[0] + 4)] === '%',
          colors = line ? ['#2875c7', '#60a443'] : ['#4472c4', '#ed7d31'];
        const biggest = Math.max(pct ? 0.01 : 1, ...series.flat()),
          smallest = Math.min(0, ...series.flat()),
          rough = (biggest - smallest) / 5,
          unit = 10 ** Math.floor(Math.log10(rough)),
          step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * unit >= rough) * unit;
        const top = Math.ceil(biggest / step),
          bottom = Math.floor(smallest / step),
          left = 49,
          right = W - 13,
          width = (right - left) / 12,
          base = H - 28,
          y = (n) => base - ((base - 48) * (n / step - bottom)) / (top - bottom),
          x = (i) => left + (i + 0.5) * width;
        let out =
          '<svg viewBox="0 0 ' +
          W +
          ' ' +
          H +
          '" role="img" aria-label="' +
          title +
          '" xmlns="http://www.w3.org/2000/svg">';
        function text(x, y, t, size = 11, anchor = 'middle', weight = 400) {
          out +=
            '<text x="' +
            x +
            '" y="' +
            y +
            '" text-anchor="' +
            anchor +
            '" font-size="' +
            size +
            '" font-weight="' +
            weight +
            '" fill="#454545">' +
            String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
            '</text>';
        }
        function rect(x, y, w, h, c) {
          out +=
            '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>';
        }
        text(W / 2, 20, title + (pct ? '' : '（万元）'), 15, 'middle', 500);
        for (let i = bottom; i <= top; i++) {
          rect(left, y(i * step), right - left, 0.9, '#d9d9d9');
          text(
            left - 7,
            y(i * step) + 4,
            pct ? +(i * step * 100).toFixed(2) + '%' : (i * step).toLocaleString('en-US'),
            11,
            'end'
          );
        }
        for (let i = 0; i < 12; i++) text(x(i), H - 10, String(value(key('A' + (i + 4)))).slice(0, 4));
        series.forEach((arr, j) => {
          const color = colors[j],
            legend = W / 2 + (j - (series.length - 1) / 2) * 109;
          rect(legend - 37, line ? 34 : 30, 16, line ? 2 : 9, color);
          text(legend - 16, 39, String(value(key(cols[j] + 3))).slice(0, 7), 11, 'start');
          if (line)
            out +=
              '<polyline fill="none" stroke="' +
              color +
              '" stroke-width="2.5" points="' +
              arr.map((v, i) => x(i) + ',' + y(v)).join(' ') +
              '"/>';
          arr.forEach((v, i) => {
            const h = y(v),
              w = width * 0.34;
            if (line) out += '<circle cx="' + x(i) + '" cy="' + h + '" r="3.2" fill="' + color + '"/>';
            else rect(x(i) + (j - 1) * w + 1, Math.min(y(0), h), w - 1, Math.abs(y(0) - h), color);
          });
        });
        return out + '</svg>';
      })
      .join('');
  }
  const cells = new Map();
  function buildGrid() {
    const w = sheet < 4 ? 'var(--first)' : '90px';
    let html =
      '<colgroup><col style="width:40px">' +
      Array.from({ length: 26 }, (_, i) => '<col style="width:' + (i < 10 ? w : '83px') + '">').join(
        ''
      ) +
      '</colgroup><thead><tr><th></th>' +
      Array.from({ length: 26 }, (_, i) => '<th>' + col(i) + '</th>').join('') +
      '</tr></thead><tbody>';
    grid.style.width = sheet < 4 ? 'calc(40px + var(--first)*10 + 1328px)' : '2268px';
    for (let r = 1; r <= 100; r++) {
      html += '<tr><th>' + r + '</th>';
      for (let i = 0; i < 26; i++) {
        const merged = i === 0 && sheet < 4 && [1, 2, 18, 29].includes(r);
        let c = '';
        if (sheet < 4 && i < 10) {
          c = merged
            ? r === 1
              ? 'barhead'
              : r === 2
              ? 'meta'
              : 'section'
            : [3, 19, 30].includes(r)
            ? 'head'
            : ([16, 27].includes(r) ? 'total' : r < 35 && r % 2 === 0 ? 'band' : '') +
              (i === 0 ? ' period' : '');
        }
        html +=
          '<td class="' +
          c +
          '" data-ref="' +
          col(i) +
          r +
          '"' +
          (merged ? ' colspan="10"' : '') +
          '></td>';
        if (merged) i = 9;
      }
      html += '</tr>';
    }
    grid.innerHTML = html + '</tbody>';
    cells.clear();
    $$('td', grid).forEach((td) => cells.set(td.dataset.ref, td));
  }
  function refresh() {
    cache = {};
    for (const [a, td] of cells) {
      const k = key(a),
        style = db.styles[k] || {},
        v = value(k);
      if (v === '' && !td.textContent && !td.style.cssText && !db.styles[k]) continue;
      td.textContent = display(k, v);
      td.style.cssText = '';
      if (
        ((sheet === 0 && a[0] === 'C') || (a[0] === 'J' && +a.slice(1) >= 20)) &&
        typeof v === 'number'
      ) {
        td.classList.toggle('pos', v > 0);
        td.classList.toggle('neg', v < 0);
      } else td.classList.remove('neg', 'pos');
      if (a[0] === 'J' && sheet === 0 && +a.slice(1) <= 15 && typeof v === 'number') {
        const n = Math.max(0, Math.min(100, v * 86));
        td.style.backgroundImage =
          'linear-gradient(90deg,#9ed6ac,#dbf0e0 ' + n + '%,transparent ' + n + '%)';
      }
      for (const [prop, v] of Object.entries(style)) if (prop !== 'format') td.style[prop] = v;
    }
    charts();
    select(active, false);
  }
  function select(a, scroll = true) {
    const td = cells.get(a) || cells.get('A' + a.slice(1));
    if (!td) return;
    $$('.hi,.sel', grid).forEach((el) => el.classList.remove('hi', 'sel'));
    active = td.dataset.ref;
    lastCells[sheet] = active;
    td.classList.add('sel');
    td.parentNode.cells[0].classList.add('hi');
    grid.rows[0].cells[active.charCodeAt(0) - 64].classList.add('hi');
    addr.value = active;
    expr.value = raw(key());
    const v = value(key());
    $('#xStat').textContent = typeof v === 'number' ? '计数: 1　　 求和: ' + display(key(), v) : '';
    if (scroll) {
      const b = td.getBoundingClientRect(),
        box = view.getBoundingClientRect();
      const dx =
        Math.min(0, b.left - box.left - 40 * zoom) || Math.max(0, b.right - box.left - view.clientWidth);
      const dy =
        Math.min(0, b.top - box.top - 22 * zoom) || Math.max(0, b.bottom - box.top - view.clientHeight);
      view.scrollBy(dx, dy);
    }
  }
  function paintTabs() {
    tabs.innerHTML =
      '<button class="xArrow" data-do="上一表">◀</button><button class="xArrow" data-do="下一表">▶</button>' +
      names
        .map(
          (n, i) =>
            '<button data-tab="' +
            i +
            '" class="' +
            (sheet === i ? 'current' : '') +
            '">' +
            n +
            '</button>'
        )
        .join('') +
      '<button data-do="新增" class="newTab" title="新建工作表">+</button>';
  }
  function changeSheet(i) {
    if (i < 0 || i >= names.length) return;
    commit();
    sheet = i;
    active = lastCells[i] || 'A1';
    view.scrollTo(0, 0);
    buildGrid();
    paintTabs();
    refresh();
    select(active);
    view.focus({ preventScroll: true });
  }
  let messageTimer;
  function message(msg) {
    state.textContent = msg;
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => (state.textContent = editing ? '编辑' : '就绪'), 2400);
  }
  function persist() {
    save('excel' + year, db);
    if (!local) message('仅本次有效');
  }
  function apply(entry, forward) {
    const v = forward ? entry.after : entry.before,
      d = db[entry.group];
    if (v === undefined) delete d[entry.k];
    else d[entry.k] = v;
    persist();
    refresh();
  }
  function update(group, after) {
    const k = key(),
      entry = { group, k, before: db[group][k], after };
    undo.push(entry);
    if (undo.length > 120) undo.shift();
    redo.length = 0;
    apply(entry, true);
  }
  function begin(useBar = false, initial) {
    const td = cells.get(active);
    editing = useBar ? expr : editor;
    state.textContent = '编辑';
    if (!useBar) {
      Object.assign(editor.style, {
        left: td.offsetLeft + 'px',
        top: td.offsetTop + 'px',
        width: Math.max(td.offsetWidth, 112) + 'px',
        height: td.offsetHeight + 'px',
      });
      editor.hidden = false;
      editor.value = initial ?? raw(key());
      expr.value = editor.value;
      editor.focus({ preventScroll: true });
      editor.setSelectionRange(editor.value.length, editor.value.length);
    }
  }
  function commit(cancel = false) {
    if (!editing) return;
    const next = editing.value;
    editing = null;
    editor.hidden = true;
    state.textContent = '就绪';
    if (!cancel && next !== raw(key())) update('cells', next);
    else expr.value = raw(key());
  }
  function move(dx, dy) {
    let c = active.charCodeAt(0) - 65,
      r = +active.slice(1);
    if (dx === 1 && cells.get(active).colSpan > 1) dx = 10;
    select(col(clamp(c + dx, 25)) + Math.max(1, Math.min(100, r + dy)));
  }
  function go() {
    let a = addr.value.trim().toUpperCase();
    if (/^[A-Z]\d+$/.test(a)) select(a);
    addr.value = active;
    view.focus({ preventScroll: true });
  }
  function keys(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      popup.hidden = true;
      commit(true);
      addr.value = active;
      view.focus();
      return;
    }
    if (e.target === addr) {
      if (e.key === 'Enter') go();
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      const action = { z: '撤销', y: '重做', s: '保存', b: '加粗', i: '斜体', u: '下划线', f: '定位' }[
        e.key.toLowerCase()
      ];
      if (action && (!editing || action === '保存')) {
        e.preventDefault();
        run(action);
      }
      return;
    }
    if (e.isComposing || e.altKey) return;
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      commit();
      view.focus({ preventScroll: true });
      if (e.key === 'Tab') move(e.shiftKey ? -1 : 1, 0);
      else move(0, e.shiftKey ? -1 : 1);
      return;
    }
    if (editing) return;
    const delta = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      Home: [-26, 0],
      End: [26, 0],
    };
    if (delta[e.key]) {
      e.preventDefault();
      move(...delta[e.key]);
      return;
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      update('cells', '');
    } else if (e.key.length === 1) {
      e.preventDefault();
      begin(false, e.key);
    } else if (e.key === 'Process' || e.keyCode === 229) begin(false, '');
  }
  grid.onpointerdown = (e) => {
    const td = e.target.closest('td');
    if (!td) return;
    commit();
    select(td.dataset.ref, false);
    view.focus({ preventScroll: true });
  };
  grid.ondblclick = (e) => {
    if (e.target.closest('td')) begin();
  };
  expr.onfocus = () => begin(true);
  editor.oninput = () => (expr.value = editor.value);
  view.addEventListener('focusout', (e) => {
    if (e.target === editor && editing === editor && e.relatedTarget === view) commit();
  });
  view.oncopy = (e) => {
    if (!editing) {
      e.preventDefault();
      e.clipboardData.setData('text/plain', cells.get(active).textContent);
    }
  };
  view.onpaste = (e) => {
    if (!editing) {
      e.preventDefault();
      update('cells', e.clipboardData.getData('text/plain').trim());
    }
  };
  book.addEventListener('pointerdown', (e) => {
    if (!popup.contains(e.target)) popup.hidden = true;
    if (e.target !== editor && e.target !== expr && !e.target.closest('[data-do="取消"],#xExit'))
      commit();
  });

  const svg = (paths, w = 17) =>
    '<svg width="' +
    w +
    '" height="' +
    w +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">' +
    paths +
    '</svg>';
  const pic = {
    paste:
      '<rect x="3" y="4" width="14" height="17" rx="1" fill="#ffcf75" stroke="#ba7620"/><path d="M7 3H9V1H12V3H14V6H7Z" fill="#ddd"/><path fill="white" stroke="#41779c" d="M10 10H18L22 14V23H10Z"/><path d="M13 16H19M13 19H19"/>',
    copy: '<path stroke="#306db4" fill="white" d="M3 2H12L16 6V17H3ZM9 8H17L21 12V22H9Z"/><path d="M12 14H18M12 17H18"/>',
    cut: '<path d="M3 2L15 16M20 2L8 16"/><g stroke="#3479c9" stroke-width="2"><circle cx="6" cy="18" r="3"/><circle cx="17" cy="18" r="3"/></g>',
    brush: '<path fill="#f8bb61" d="M2 3H21V11H2Z"/><path d="M18 11V14H11V21" stroke-width="2"/>',
    paint:
      '<path fill="#ffed5c" d="M2 22H23" stroke="#ffdc1c" stroke-width="4"/><path d="M4 12L13 3L20 11L11 19ZM7 1L12 8"/><path fill="#4b87cb" d="M21 13L23 18H19Z"/>',
    border:
      '<path d="M3 3H21V21H3ZM3 12H21M12 3V21" stroke-dasharray="2 1"/><path d="M2 21H22" stroke-width="3"/>',
    table:
      '<rect fill="white" x="2" y="3" width="20" height="18" stroke="#628097"/><path d="M2 6H22M2 15H22" stroke="#93c2eb" stroke-width="4"/><path d="M8 3V21M15 3V21M2 10H22" stroke="#628097"/>',
    color:
      '<rect x="2" y="3" width="20" height="18" fill="#eaf2fa"/><path d="M2 6H22M2 12H22M2 18H22" stroke="#ea8b77" stroke-width="5"/><path d="M2 12H22" stroke="#ffe58d" stroke-width="5"/><path d="M2 18H22" stroke="#7cc39c" stroke-width="5"/><path stroke="white" d="M9 3V21M15 3V21"/>',
    filter: '<path d="M1 3H23L14 13V20L10 22V13Z" fill="#dae8f3" stroke="#47668a"/>',
    search:
      '<circle cx="9" cy="9" r="7" stroke="#4790c2" stroke-width="2"/><path d="M14 14L22 22" stroke-width="3"/>',
    bulb: '<path d="M10 18C10 14 5 14 5 9A7 7 0 0 1 19 9C19 14 14 14 14 18ZM10 21H14" stroke="#ad790e" fill="#ffdb73"/>',
    merge:
      '<path d="M2 4H22V20H2ZM2 8H22M2 16H22"/><path d="M2 12H9L6 10M9 12L6 14M22 12H15L18 10M15 12L18 14" stroke="#2875af"/>',
    wrap: '<path d="M2 5H20M2 10H18A4 4 0 0 1 18 18H12L15 15M12 18L15 21M2 16H8"/>',
    chart:
      '<path d="M4 2V21H23"/><path d="M8 19V10M14 19V5M20 19V13" stroke="#4472c4" stroke-width="4"/>',
    sort: '<path d="M18 2V21L14 17M18 21L22 17"/><path d="M2 10L6 2L10 10M4 7H8M2 13H10L2 21H10" stroke="#2d79a7"/>',
    share: '<path d="M5 9H2V21H22V9H19M12 15V2L7 7M12 2L17 7"/>',
  };
  const tool = (a, label, cls = '') =>
    '<button class="' + cls + '" title="' + a + '" data-do="' + a + '">' + label + '</button>';
  const tall = (a, p, caption = a) => tool(a, svg(pic[p], 27) + '<span>' + caption + '</span>', 'tall');
  const bar = (v) => '<div class="xrow">' + v + '</div>',
    stack = (a, b) => '<div class="xBars">' + bar(a) + bar(b) + '</div>';
  const group = (title, html) => '<section>' + bar(html) + '<small>' + title + '</small></section>';
  const combo = (a, v, w) =>
    tool(a, '<span style="text-align:left;width:' + w + 'px">' + v + '</span>⌄', 'xCombo');
  function align(n) {
    let path = '';
    for (let i = 0; i < 4; i++) {
      const y = i * 5 + 4,
        L = i % 2 === 0 ? 18 : 10,
        b = n === 0 ? 2 : n === 1 ? 12 - L / 2 : 22 - L;
      path += '<path d="M' + b + ' ' + y + 'h' + L + '" stroke-width="2"/>';
    }
    return svg(path);
  }
  const ribbons = [
    group(
      '剪贴板',
      tall('粘贴', 'paste', '粘贴⌄') +
        stack(
          tool('剪切', svg(pic.cut)) + tool('复制', svg(pic.copy)),
          tool('格式刷', svg(pic.brush) + '格式刷')
        )
    ),
    group(
      '字体',
      stack(
        combo('字体', '等线', 85) +
          combo('字号', '11', 26) +
          tool('增大字号', 'A⁺', 'xLarge') +
          tool('减小字号', 'A⁻', 'xLarge'),
        tool('加粗', '<b>B</b>', 'xLarge') +
          tool('斜体', '<i>I</i>', 'xLarge') +
          tool('下划线', '<u>U</u>', 'xLarge') +
          '　' +
          tool('边框', svg(pic.border) + '⌄') +
          tool('填充颜色', svg(pic.paint) + '⌄') +
          tool('字体颜色', '<b style="border-bottom:3px solid #d22">A</b>⌄', 'xLarge')
      )
    ),
    group(
      '对齐方式',
      stack(
        ['顶端对齐', '垂直居中', '底端对齐']
          .map((v, i) => tool(v, svg('<path d="M3 2V22M21 2V22M6 ' + (i * 6 + 4) + 'H18m-12 4h12"/>')))
          .join('') + tool('自动换行', svg(pic.wrap) + '自动换行'),
        ['左对齐', '居中', '右对齐'].map((v, i) => tool(v, align(i))).join('') +
          tool('水平居中', svg(pic.merge) + '水平居中⌄')
      )
    ),
    group(
      '数字',
      stack(
        combo('数字格式', '常规', 112),
        tool('货币', '¥ ⌄', 'xLarge') +
          tool('百分比', '%', 'xLarge') +
          tool('整数', ',', 'xLarge') +
          tool('数值', ' .00 ↔')
      )
    ),
    group(
      '样式',
      tall('条件格式', 'color', '条件格式⌄') +
        tall('套用表格格式', 'table', '套用表格<br>格式⌄') +
        tall('单元格样式', 'color', '单元格<br>样式⌄')
    ),
    group(
      '单元格',
      tall('插入', 'table', '插入⌄') + tall('删除', 'table', '删除⌄') + tall('格式', 'table', '格式⌄')
    ),
    group(
      '编辑',
      stack(tool('求和', '<b style="font:18px Georgia">Σ</b> ⌄'), tool('清除', '◇ ⌄')) +
        tall('筛选', 'filter', '排序和<br>筛选⌄') +
        tall('定位', 'search', '查找和<br>选择⌄')
    ),
  ];
  const nav = ['文件', '开始', '插入', '页面布局', '公式', '数据', '审阅', '视图', '帮助'];
  $('#xNav').innerHTML =
    nav.map((n, i) => '<button data-nav="' + i + '">' + n + '</button>').join('') +
    '<span class="grow"></span>' +
    tool('定位', svg(pic.bulb) + '搜索工作表') +
    tool('导出', svg(pic.share) + '导出');
  function ribbon(i = 1) {
    $$('[data-nav]').forEach((el, j) => el.setAttribute('aria-selected', i === j));
    $('#ribbon').hidden = false;
    $('#ribbon').innerHTML =
      i === 1
        ? ribbons.join('')
        : group(
            nav[i],
            [
              ['保存', '导出', '打印'],
              [],
              ['新增', '函数', '图表'],
              ['缩小', '放大', '打印'],
              ['求和', '平均值', '最大值', '最小值', '计数'],
              ['筛选', '定位', '清除'],
              ['查找', '定位'],
              ['网格线', '图表', '全屏', '缩小', '放大'],
              ['使用说明'],
            ][i]
              .map((a) => tall(a, a === '图表' ? 'chart' : a === '查找' ? 'search' : 'table'))
              .join('')
          ) +
          ribbons[2] +
          ribbons[3];
  }
  ribbon();
  function menuAt(btn, list, fn) {
    popup.replaceChildren();
    for (const item of list) {
      const b = document.createElement('button');
      b.textContent = item;
      b.onclick = () => {
        popup.hidden = true;
        fn(item);
        view.focus();
      };
      popup.append(b);
    }
    popup.hidden = false;
    const r = btn.getBoundingClientRect();
    popup.style.left = clamp(r.left, innerWidth - popup.offsetWidth) + 'px';
    popup.style.top = r.bottom + 'px';
  }
  function style(prop, v) {
    const k = key(),
      old = db.styles[k] || {};
    update('styles', { ...old, [prop]: old[prop] === v ? '' : v });
  }
  function setZoom(v, follow = true) {
    const z = $('#xZoom');
    z.value = v;
    zoom = Number(z.value) / 100;
    $('#surface').style.zoom = zoom;
    $('#xPercent').textContent = z.value + '%';
    if (follow) select(active);
  }
  $('#xZoom').oninput = (e) => setZoom(e.target.value);
  let copy = '',
    brush = null;
  grid.addEventListener('click', () => {
    if (brush) {
      update('styles', brush);
      brush = null;
    }
  });
  function csv() {
    const text = Array.from(grid.tBodies[0].rows)
      .map((tr) =>
        Array.from(tr.cells)
          .slice(1)
          .map((td) => '"' + td.textContent.replaceAll('"', '""').replace(/^[=+@-]/, "'$&") + '"')
          .join(',')
      )
      .join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/csv' }));
    a.download = names[sheet] + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  function run(action, b) {
    commit(action === '取消');
    const props = {
      加粗: ['fontWeight', 'bold'],
      斜体: ['fontStyle', 'italic'],
      下划线: ['textDecoration', 'underline'],
      左对齐: ['textAlign', 'left'],
      居中: ['textAlign', 'center'],
      右对齐: ['textAlign', 'right'],
      顶端对齐: ['verticalAlign', 'top'],
      垂直居中: ['verticalAlign', 'middle'],
      底端对齐: ['verticalAlign', 'bottom'],
      自动换行: ['whiteSpace', 'normal'],
      边框: ['outline', '1px solid #333'],
    };
    const fns = { 求和: 'SUM', 平均值: 'AVERAGE', 最小值: 'MIN', 最大值: 'MAX', 计数: 'COUNT' };
    if (props[action]) style(...props[action]);
    else if (fns[action]) {
      const c = active[0],
        r = +active.slice(1);
      begin(false, '=' + fns[action] + '(' + c + (r > 4 ? 4 : 1) + ':' + c + Math.max(1, r - 1) + ')');
      return;
    } else
      switch (action) {
        case '上一表':
          changeSheet(sheet - 1);
          break;
        case '下一表':
          changeSheet(sheet + 1);
          break;
        case '新增':
          if (db.extra < 12) {
            names.push('Sheet' + ++db.extra);
            persist();
            changeSheet(names.length - 1);
          }
          break;
        case '撤销':
        case '重做': {
          const back = action === '撤销',
            from = back ? undo : redo,
            to = back ? redo : undo;
          if (from.length) {
            const entry = from.pop();
            to.push(entry);
            const [si, a] = entry.k.split(':');
            if (+si !== sheet) changeSheet(+si);
            active = a;
            apply(entry, !back);
            select(a);
          }
          break;
        }
        case '收起功能区':
          $('#ribbon').hidden = !$('#ribbon').hidden;
          break;
        case '全屏':
          (document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen()
          )?.catch(() => {});
          break;
        case '字体':
          menuAt(b, ['等线', '微软雅黑', '宋体', 'Arial', 'Calibri'], (v) => style('fontFamily', v));
          break;
        case '字号':
          menuAt(b, [9, 10, 11, 12, 14, 16, 18], (v) => style('fontSize', v + 'pt'));
          break;
        case '增大字号':
        case '减小字号':
          style(
            'fontSize',
            Math.min(
              36,
              Math.max(
                9,
                parseFloat(getComputedStyle(cells.get(active)).fontSize) +
                  (action === '增大字号' ? 1 : -1)
              )
            ) + 'px'
          );
          break;
        case '百分比':
          style('format', '%');
          break;
        case '数字格式':
        case '格式':
          menuAt(b, ['常规', '数值', '货币', '%', '整数'], (v) => style('format', v));
          break;
        case '整数':
        case '数值':
        case '货币':
          style('format', action);
          break;
        case '填充颜色':
        case '字体颜色':
        case '单元格样式':
        case '套用表格格式': {
          const palette =
            action === '字体颜色'
              ? { 红色: '#b00', 绿色: '#176b3a', 蓝色: '#154593', 黑色: '#111' }
              : { 浅黄: '#fff2a4', 浅蓝: '#cadffd', 浅绿: '#c6efce', 浅红: '#ffc7ce', 白色: 'white' };
          menuAt(b, Object.keys(palette), (n) =>
            style(action === '字体颜色' ? 'color' : 'background', palette[n])
          );
          break;
        }
        case '条件格式':
          style('background', Number(value(key())) >= 0 ? '#c6efce' : '#ffc7ce');
          break;
        case '格式刷':
          brush = db.styles[key()] || {};
          message('请选择目标单元格');
          break;
        case '水平居中':
          style('textAlign', 'center');
          break;
        case '函数':
          menuAt(b, Object.keys(fns), (v) => run(v));
          break;
        case '插入':
          menuAt(b, ['新建工作表', '插入函数'], (v) => run(v === '新建工作表' ? '新增' : '函数', b));
          break;
        case '删除':
        case '清除':
          update('cells', '');
          break;
        case '筛选':
          menuAt(b, ['显示全部', '仅显示正数', '仅显示负数'], (v) => {
            for (let i = 4; i <= 15; i++) {
              let n = value(key(active[0] + i));
              grid.rows[i].hidden =
                v === '仅显示正数' ? !(n > 0) : v === '仅显示负数' ? !(n < 0) : false;
            }
          });
          break;
        case '网格线':
          $('#surface').style.setProperty(
            '--line',
            $('#surface').style.getPropertyValue('--line') ? '' : 'transparent'
          );
          break;
        case '图表':
          graphsHidden = !graphsHidden;
          charts();
          break;
        case '放大':
        case '缩小':
          manualZoom = true;
          setZoom(zoom * 100 + (action === '放大' ? 5 : -5));
          break;
        case '复制':
        case '剪切':
          copy = raw(key());
          navigator.clipboard?.writeText(copy).catch(() => {});
          if (action === '剪切') update('cells', '');
          message('已复制');
          break;
        case '粘贴':
          if (copy) update('cells', copy);
          else message('请使用 Ctrl+V 粘贴');
          break;
        case '定位':
        case '查找':
          addr.focus();
          addr.select();
          message('输入地址并按 Enter');
          return;
        case '打印':
          window.print();
          break;
        case '导出':
          csv();
          break;
        case '保存':
          persist();
          if (local) message('已保存到本地');
          break;
        case '使用说明':
          message('双击编辑，Enter 确认，Esc 取消，Ctrl+Z 撤销');
          break;
      }
    if (!editing) view.focus({ preventScroll: true });
  }
  book.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.nav) ribbon(+b.dataset.nav);
    else if (b.dataset.tab) changeSheet(+b.dataset.tab);
    else if (b.dataset.do) run(b.dataset.do, b);
  });
  buildGrid();
  paintTabs();
  refresh();
  let manualZoom = false;
  $('#xZoom').addEventListener('input', () => (manualZoom = true));
  function fit() {
    if (!manualZoom)
      setZoom(
        innerWidth >= 900 && innerWidth < 1170 ? Math.floor((innerWidth / 1170) * 20) * 5 : 100,
        false
      );
    charts();
  }
  fit();
  window.addEventListener('resize', fit);
})();
