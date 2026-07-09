---
AIGC:
    Label: "1"
    ContentProducer: 001191440300708461136T1XGW3
    ProduceID: f425803558cc50fd636d8aa56eadafb2_abca537c7b5811f1aac35254006c9bbf
    ReservedCode1: trh+HKJYFzLK/oFO+/zUQMhRZOconddTyYWn2j0Zju3jMkZ20bDF1oXQeJkp9XOn8X2M7sreuUY2IhsWVZJxewlXfSEquiO86QbXEIAOh/Vq7QQT7HK/BInLb3p+DNZn27Du7yRcL7MOjePto+vk28OyKzJAoqTHRNHB7ntEv0xfgSEMT5AUZgM94B4=
    ContentPropagator: 001191440300708461136T1XGW3
    PropagateID: f425803558cc50fd636d8aa56eadafb2_abca537c7b5811f1aac35254006c9bbf
    ReservedCode2: trh+HKJYFzLK/oFO+/zUQMhRZOconddTyYWn2j0Zju3jMkZ20bDF1oXQeJkp9XOn8X2M7sreuUY2IhsWVZJxewlXfSEquiO86QbXEIAOh/Vq7QQT7HK/BInLb3p+DNZn27Du7yRcL7MOjePto+vk28OyKzJAoqTHRNHB7ntEv0xfgSEMT5AUZgM94B4=
---

# G.T.I. 弹药价格追踪系统

三角洲行动（Delta Force）弹药市场每日价格追踪面板。黑绿科技军事风，纯静态网站，**双击 `index.html` 即可使用，无需任何服务器**。

## 功能

- 展示全部 49 款 3/4 级子弹的每日 7 个时间点价格
- 按等级（3 级 / 4 级）筛选弹药
- 切换不同日期查看历史价格数据
- 参考均价列醒目展示（深绿底荧光绿）

## 文件结构

```
delta_ammo_tracker/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式表
├── js/
│   └── app.js          # 主逻辑 + 所有数据内嵌
├── data/
│   ├── bullets.json    # 子弹基础信息（存档参考）
│   ├── 2026-07-08.json # 每日价格快照（存档参考）
│   └── 2026-07-09.json # 每日价格快照（存档参考）
└── README.md
```

## 工作原理

所有子弹基础信息和每日价格数据**已内嵌在 `js/app.js` 中**，无需 fetch 网络请求，因此直接用浏览器双击 `index.html`（file:// 协议）即可正常工作。

- `BULLETS_DATA` 常量：包含全部 49 款子弹的元数据（型号、等级、适配枪械、参考均价）
- `PRICE_DATA` 常量：以日期为 key，每款子弹 7 个时间点价格为 value 的对象

`data/` 目录下的 JSON 文件保留作为存档参考，实际运行时不会读取。

## 如何添加新日期数据

编辑 `js/app.js`，在 `PRICE_DATA` 对象中新增一个日期条目。格式：

```js
const PRICE_DATA = {
  // ... 已有日期 ...

  "2026-07-10": {
    "9x19mm PSO": [32, 32, 33, 34, 35, 34, 33],
    "9x19mm Pst": [75, 76, 74, 78, 80, 79, 77],
    // ... 全部 49 款子弹 ...
  }
};
```

- key 为完整的子弹型号名（必须与 `BULLETS_DATA` 中的 `caliber` 字段完全一致）
- value 为包含 7 个整数的数组，依次对应时间点：`01:00 / 08:20 / 12:30 / 15:30 / 19:30 / 20:30 / 21:00`
- 无数据的时间点填 `null`，前端渲染时显示 "—"
- 保存后刷新页面，日期下拉框会自动出现新日期

## 数据格式说明

### 子弹元数据 (BULLETS_DATA)

```js
{
  "caliber": "弹药型号",
  "level": 3,           // 3 或 4
  "guns": "适配枪械列表",
  "ref_price": 参考均价  // 暂无数据为 null
}
```

### 每日价格 (PRICE_DATA)

以日期字符串（如 `"2026-07-08"`）为 key，值为一个对象：子弹型号 → 7 元素价格数组的映射。

## 技术栈

纯 HTML + CSS + Vanilla JavaScript，无任何依赖，无需构建工具。所有数据内嵌于 JS 文件中，file:// 协议可直接运行。

## 浏览器兼容

支持所有现代浏览器（Chrome、Firefox、Edge、Safari）。
*（内容由AI生成，仅供参考）*
