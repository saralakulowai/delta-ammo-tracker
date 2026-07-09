/**
 * G.T.I. 弹药价格追踪系统 — 主逻辑
 * 纯静态，所有数据内嵌，双击 index.html 即可使用（无需服务器）
 */

/* ================================================================
 * 内嵌数据 — 无需 fetch / 网络请求
 * ================================================================ */

const BULLETS_DATA = [
  {"caliber":"9x19mm PSO","level":3,"guns":"93R/MP5/Uzi/勇士/野牛/G17/G18/QSZ92G/QCQ171","ref_price":32},
  {"caliber":"9x19mm Pst","level":3,"guns":"93R/MP5/Uzi/勇士/野牛/G17/G18/QSZ92G/QCQ171","ref_price":75},
  {"caliber":"9x19mm RIP","level":3,"guns":"93R/MP5/Uzi/勇士/野牛/G17/G18/QSZ92G/QCQ171","ref_price":640},
  {"caliber":".357 Magnum HP","level":3,"guns":".357左轮手枪","ref_price":162},
  {"caliber":".357 Magnum JHP","level":3,"guns":".357左轮手枪","ref_price":459},
  {"caliber":".357 Magnum FMJ","level":3,"guns":".357左轮手枪","ref_price":770},
  {"caliber":"45-70 Govt RN","level":3,"guns":"Marlin 1895杠杆步枪","ref_price":374},
  {"caliber":"5.45x39mm T","level":3,"guns":"AK-12/AKS-74U/KC17","ref_price":89},
  {"caliber":"5.45x39mm PS","level":3,"guns":"AK-12/AKS-74U/KC17","ref_price":340},
  {"caliber":"5.56x45mm M855","level":3,"guns":"M4A1/K416/AUG/CAR-15/Mini-14/SG552/M16A4/M249","ref_price":451},
  {"caliber":"4.6x30mm Subsonic SX","level":3,"guns":"MP7","ref_price":490},
  {"caliber":"5.7x28mm L191","level":3,"guns":"P90/Five-seveN","ref_price":440},
  {"caliber":"5.7x28mm SS197SR","level":3,"guns":"P90/Five-seveN","ref_price":330},
  {"caliber":"5.8x42mm DVP88","level":3,"guns":"腾龙/QBZ95-1/QJB201","ref_price":275},
  {"caliber":"7.62x39mm PS","level":3,"guns":"AKM/PTR-32/SKS","ref_price":300},
  {"caliber":"7.62x51mm BPZ","level":3,"guns":"G3/SCAR-H/M14/SR-25/PSG-1/R93/M700/SR9","ref_price":280},
  {"caliber":"7.62x54R T46M","level":3,"guns":"PKM/SV-98/SVD","ref_price":422},
  {"caliber":"9x39mm SP5","level":3,"guns":"AS Val/VSS/SR-3M","ref_price":484},
  {"caliber":".45 ACP FMJ","level":3,"guns":"Vector/SMG-45/M1911","ref_price":520},
  {"caliber":".300 BLK (3级)","level":3,"guns":"K437/MCX LT","ref_price":400},
  {"caliber":"12 Gauge 箭形弹","level":3,"guns":"M870/SPAS-12等霰弹枪","ref_price":493},
  {"caliber":"12.7x55mm PS12A","level":3,"guns":"ASh-12","ref_price":659},
  {"caliber":"玻纤柳叶箭矢","level":3,"guns":"复合弓","ref_price":469},
  {"caliber":"6.8x51mm PLY-I","level":3,"guns":"M7/M250 (S10赛季)","ref_price":null},
  {"caliber":"9x39mm PAB-7","level":3,"guns":"AS Val/VSS/SR-3M (S10赛季)","ref_price":null},
  {"caliber":"9x19mm AP6.3 (PBP)","level":4,"guns":"93R/MP5/Uzi/勇士/野牛/G17/G18/QSZ92G/QCQ171","ref_price":900},
  {"caliber":"9x19mm 4级CT","level":4,"guns":"93R/MP5/QCQ171/Uzi/勇士/野牛 (S10赛季)","ref_price":null},
  {"caliber":".357 Magnum 独头AP","level":4,"guns":".357左轮手枪","ref_price":590},
  {"caliber":".45 ACP AP","level":4,"guns":"Vector/SMG-45/M1911","ref_price":800},
  {"caliber":".45 ACP 4级CT","level":4,"guns":"Vector/SMG-45/勇士/QCQ171 (S10赛季)","ref_price":null},
  {"caliber":"5.45x39mm BT","level":4,"guns":"AK-12/AKS-74U/KC17","ref_price":580},
  {"caliber":"5.56x45mm M855A1","level":4,"guns":"M4A1/K416/AUG/CAR-15/Mini-14/SG552/M16A4/M249","ref_price":1161},
  {"caliber":"4.6x30mm AP SX","level":4,"guns":"MP7","ref_price":900},
  {"caliber":"5.7x28mm SS193","level":4,"guns":"P90/Five-seveN","ref_price":950},
  {"caliber":"5.7x28mm R37.F","level":4,"guns":"P90/Five-seveN","ref_price":800},
  {"caliber":"5.8x42mm DBP10","level":4,"guns":"腾龙/QBZ95-1/QJB201","ref_price":1050},
  {"caliber":"5.8x42mm DBP10+P","level":4,"guns":"腾龙/QJB201 (S10赛季·超压弹)","ref_price":null},
  {"caliber":"7.62x39mm BP","level":4,"guns":"AKM/PTR-32/SKS","ref_price":1100},
  {"caliber":"7.62x51mm M80","level":4,"guns":"G3/SCAR-H/M14/SR-25/PSG-1/R93/M700/SR9","ref_price":3900},
  {"caliber":"7.62x54R LPS","level":4,"guns":"PKM/SV-98/SVD","ref_price":1825},
  {"caliber":"9x39mm SP6","level":4,"guns":"AS Val/VSS/SR-3M","ref_price":1820},
  {"caliber":"9x39mm PAB-9","level":4,"guns":"AS Val/VSS/SR-3M (S10赛季·易伤弹)","ref_price":null},
  {"caliber":".300 BLK BCP FMJ","level":4,"guns":"K437/MCX LT","ref_price":1410},
  {"caliber":"6.8x51mm FMJ","level":4,"guns":"M7/M250","ref_price":1760},
  {"caliber":"6.8x51mm PLY-II","level":4,"guns":"M7/M250 (S10赛季)","ref_price":null},
  {"caliber":"12.7x55mm PS12","level":4,"guns":"ASh-12","ref_price":4050},
  {"caliber":"碳纤维穿甲箭矢","level":4,"guns":"复合弓","ref_price":4900},
  {"caliber":"12 Gauge 独头RIP","level":4,"guns":"M870/SPAS-12等霰弹枪","ref_price":650},
  {"caliber":"12 Gauge 独头FTX","level":4,"guns":"M870/SPAS-12等霰弹枪","ref_price":620}
];

const N = [null,null,null,null,null,null,null];

const PRICE_DATA = {
  "2026-07-08": {
    "9x19mm PSO": N,"9x19mm Pst": N,"9x19mm RIP": N,
    ".357 Magnum HP": N,".357 Magnum JHP": N,".357 Magnum FMJ": N,
    "45-70 Govt RN": N,"5.45x39mm T": N,"5.45x39mm PS": N,
    "5.56x45mm M855": N,"4.6x30mm Subsonic SX": N,"5.7x28mm L191": N,
    "5.7x28mm SS197SR": N,"5.8x42mm DVP88": N,"7.62x39mm PS": N,
    "7.62x51mm BPZ": N,"7.62x54R T46M": N,"9x39mm SP5": N,
    ".45 ACP FMJ": N,".300 BLK (3级)": N,"12 Gauge 箭形弹": N,
    "12.7x55mm PS12A": N,"玻纤柳叶箭矢": N,"6.8x51mm PLY-I": N,
    "9x39mm PAB-7": N,"9x19mm AP6.3 (PBP)": N,"9x19mm 4级CT": N,
    ".357 Magnum 独头AP": N,".45 ACP AP": N,".45 ACP 4级CT": N,
    "5.45x39mm BT": N,"5.56x45mm M855A1": N,"4.6x30mm AP SX": N,
    "5.7x28mm SS193": N,"5.7x28mm R37.F": N,"5.8x42mm DBP10": N,
    "5.8x42mm DBP10+P": N,"7.62x39mm BP": N,"7.62x51mm M80": N,
    "7.62x54R LPS": N,"9x39mm SP6": N,"9x39mm PAB-9": N,
    ".300 BLK BCP FMJ": N,"6.8x51mm FMJ": N,"6.8x51mm PLY-II": N,
    "12.7x55mm PS12": N,"碳纤维穿甲箭矢": N,"12 Gauge 独头RIP": N,
    "12 Gauge 独头FTX": N
  },
  "2026-07-09": {
    "9x19mm PSO": [null, null, null, 29, null, null, null],"9x19mm Pst": [null, null, null, 88, null, null, null],"9x19mm RIP": [null, null, null, 618, null, null, null],
    ".357 Magnum HP": [null, null, null, 152, null, null, null],".357 Magnum JHP": [null, null, null, 519, null, null, null],".357 Magnum FMJ": [null, null, null, 590, null, null, null],
    "45-70 Govt RN": [null, null, null, 554, null, null, null],"5.45x39mm T": [null, null, null, 100, null, null, null],"5.45x39mm PS": [null, null, null, 399, null, null, null],
    "5.56x45mm M855": [null, null, null, 466, null, null, null],"4.6x30mm Subsonic SX": [null, null, null, 492, null, null, null],"5.7x28mm L191": [null, null, null, 480, null, null, null],
    "5.7x28mm SS197SR": [null, null, null, 97, null, null, null],"5.8x42mm DVP88": [null, null, null, 388, null, null, null],"7.62x39mm PS": [null, null, null, 401, null, null, null],
    "7.62x51mm BPZ": [null, null, null, 568, null, null, null],"7.62x54R T46M": [null, null, null, 482, null, null, null],"9x39mm SP5": [null, null, null, 524, null, null, null],
    ".45 ACP FMJ": [null, null, null, 566, null, null, null],".300 BLK (3级)": N,"12 Gauge 箭形弹": [null, null, null, 553, null, null, null],
    "12.7x55mm PS12A": [null, null, null, 799, null, null, null],"玻纤柳叶箭矢": [null, null, null, 769, null, null, null],"6.8x51mm PLY-I": N,
    "9x39mm PAB-7": N,"9x19mm AP6.3 (PBP)": [null, null, null, 1546, null, null, null],"9x19mm 4级CT": N,
    ".357 Magnum 独头AP": N,".45 ACP AP": [null, null, null, 1750, null, null, null],".45 ACP 4级CT": N,
    "5.45x39mm BT": [null, null, null, 1016, null, null, null],"5.56x45mm M855A1": [null, null, null, 1911, null, null, null],"4.6x30mm AP SX": [null, null, null, 4547, null, null, null],
    "5.7x28mm SS193": [null, null, null, 2013, null, null, null],"5.7x28mm R37.F": [null, null, null, 477, null, null, null],"5.8x42mm DBP10": [null, null, null, 2408, null, null, null],
    "5.8x42mm DBP10+P": N,"7.62x39mm BP": [null, null, null, 1401, null, null, null],"7.62x51mm M80": [null, null, null, 1658, null, null, null],
    "7.62x54R LPS": [null, null, null, 1930, null, null, null],"9x39mm SP6": [null, null, null, 2361, null, null, null],"9x39mm PAB-9": N,
    ".300 BLK BCP FMJ": N,"6.8x51mm FMJ": [null, null, null, 1889, null, null, null],"6.8x51mm PLY-II": N,
    "12.7x55mm PS12": [null, null, null, 3642, null, null, null],"碳纤维穿甲箭矢": [null, null, null, 6374, null, null, null],"12 Gauge 独头RIP": [null, null, null, 163, null, null, null],
    "12 Gauge 独头FTX": [null, null, null, 519, null, null, null]
  }
};

/* ================================================================
 * 应用逻辑
 * ================================================================ */
(function () {
  'use strict';

  const TIME_SLOTS = ['01:00', '08:20', '12:30', '15:30', '19:30', '20:30', '21:00'];

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const elDateSelect = $('#date-select');
  const elFilterBtns = $$('.filter-btn');
  const elTableBody = $('#table-body');
  const elTableHead = $('#table-head');
  const elFooterInfo = $('#footer-info');
  const elFooterUpdate = $('#footer-update');
  const elLoading = $('#loading-overlay');
  const elStatsTotal = $('#stat-total');
  const elStatsLv3 = $('#stat-lv3');
  const elStatsLv4 = $('#stat-lv4');

  let currentDate = '';
  let currentLevel = 'all';

  /* ---- 工具函数 ---- */

  function getBulletPrices(caliber) {
    const day = PRICE_DATA[currentDate];
    if (!day) return null;
    return day[caliber] || null;
  }

  function filterBullets() {
    if (currentLevel === 'all') return BULLETS_DATA;
    const level = parseInt(currentLevel);
    return BULLETS_DATA.filter(b => b.level === level);
  }

  function formatPrice(val) {
    if (val === null || val === undefined) return '\u2014';
    return val.toLocaleString('zh-CN');
  }

  function escHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---- 渲染 ---- */

  function buildTableHead() {
    let html = '<tr>';
    html += '<th class="caliber-col">弹药型号</th>';
    html += '<th class="guns-col">适配枪械</th>';
    for (const t of TIME_SLOTS) {
      html += `<th class="price-col">${t}</th>`;
    }
    html += '<th class="ref-col">参考均价</th>';
    html += '</tr>';
    elTableHead.innerHTML = html;
  }

  function buildTableBody() {
    const filtered = filterBullets();
    let html = '';

    for (const bullet of filtered) {
      const level = bullet.level;
      const rowClass = 'row-level-' + level;
      const badgeClass = level === 3 ? 'lv3' : 'lv4';
      const badgeText = level === 3 ? 'Lv.3' : 'Lv.4';

      html += `<tr class="${rowClass}">`;
      html += `<td><span class="level-badge ${badgeClass}">${badgeText}</span>${escHtml(bullet.caliber)}</td>`;
      html += `<td class="guns-cell">${escHtml(bullet.guns)}</td>`;

      const prices = getBulletPrices(bullet.caliber);
      for (let i = 0; i < 7; i++) {
        const price = prices ? prices[i] : null;
        if (price !== null && price !== undefined) {
          html += `<td class="price-cell">${formatPrice(price)}</td>`;
        } else {
          html += `<td class="price-cell null-price">—</td>`;
        }
      }

      const ref = bullet.ref_price;
      if (ref !== null && ref !== undefined) {
        html += `<td class="ref-cell">${formatPrice(ref)}</td>`;
      } else {
        html += `<td class="ref-cell null-ref">待定</td>`;
      }

      html += '</tr>';
    }

    elTableBody.innerHTML = html;
  }

  function updateStats() {
    const filtered = filterBullets();
    const lv3Count = filtered.filter(b => b.level === 3).length;
    const lv4Count = filtered.filter(b => b.level === 4).length;
    elStatsTotal.textContent = filtered.length;
    elStatsLv3.textContent = lv3Count;
    elStatsLv4.textContent = lv4Count;
  }

  function updateFooter() {
    const day = PRICE_DATA[currentDate];
    if (day) {
      elFooterInfo.textContent = '数据日期: ' + currentDate;
      const hasData = Object.values(day).some(arr =>
        Array.isArray(arr) && arr.some(v => v !== null)
      );
      elFooterUpdate.textContent = hasData ? '已更新' : '待更新';
    } else {
      elFooterInfo.textContent = '数据日期: ' + currentDate;
      elFooterUpdate.textContent = '无价格数据';
    }
  }

  /* ---- 日期选择器 ---- */

  function populateDateSelect() {
    const dates = Object.keys(PRICE_DATA).sort();
    elDateSelect.innerHTML = '';
    for (const d of dates) {
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = d;
      elDateSelect.appendChild(opt);
    }
    if (dates.length > 0) {
      const latest = dates[dates.length - 1];
      elDateSelect.value = latest;
      currentDate = latest;
    }
  }

  /* ---- 事件 ---- */

  function onDateChange() {
    currentDate = elDateSelect.value;
    buildTableBody();
    updateStats();
    updateFooter();
  }

  function onFilterClick(btn) {
    elFilterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentLevel = btn.dataset.level;
    buildTableBody();
    updateStats();
  }

  /* ---- 初始化 ---- */

  function init() {
    buildTableHead();
    populateDateSelect();

    buildTableBody();
    updateStats();
    updateFooter();

    elDateSelect.addEventListener('change', onDateChange);
    elFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => onFilterClick(btn));
    });

    // 隐藏加载遮罩
    elLoading.classList.remove('show');
  }

  document.addEventListener('DOMContentLoaded', init);

})();
