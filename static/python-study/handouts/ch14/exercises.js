/* ============================================================
 * exercises.js  第14章 Matplotlib 可视化 练习题
 * 类型：chooser（选择）/ fill（填空）/ code（编程，含 SVG 流程图）
 * 编程题由浏览器内置的 matplotlib 3.5.2 + pandas 1.5.3 自动运行并比对输出
 * ============================================================ */

/* ---------- SVG 流程图通用定义（箭头 marker） ---------- */
function defs(id) {
  return `<defs>
    <marker id="ar-${id}" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,6 L9,3 z" fill="#64748b"/>
    </marker>
  </defs>`;
}
/** 竖向箭头 */
function ar(id, x, y1, y2) {
  return `<path d="M${x},${y1} L${x},${y2}" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-${id})"/>`;
}
/** 开始/结束 椭圆 */
function oval(cx, cy, label, fill) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="62" ry="24" fill="${fill}"/>
    <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14">${label}</text>`;
}
/** 处理矩形 */
function proc(x, y, w, h, label) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#306898"/>
    <text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="13">${label}</text>`;
}
/** 输入/输出 平行四边形 */
function io(x, y, w, h, label) {
  const sk = 18;
  return `<polygon points="${x + sk},${y} ${x + w},${y} ${x + w - sk},${y + h} ${x},${y + h}" fill="#f59e0b"/>
    <text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="13">${label}</text>`;
}
/** 判断菱形 */
function dec(cx, cy, label) {
  return `<polygon points="${cx},${cy - 40} ${cx + 110},${cy} ${cx},${cy + 40} ${cx - 110},${cy}" fill="#7c3aed"/>
    <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13">${label}</text>`;
}

/* ============================================================
 * 编程题流程图（每题一个）
 * ============================================================ */

/* 图1：读数据 → 取前5 → 画折线 → 求最大值 → 输出 */
const FLOW_P1 = {
  title: '流程图：画前5名主观题折线图并输出最高分',
  viewBox: '0 0 560 620',
  maxWidth: 600,
  svg: `
    ${defs('p1')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p1', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 cj.csv')}
    ${ar('p1', 280, 128, 158)}
    ${proc(110, 158, 340, 44, "df = df[:5]  取前 5 名")}
    ${ar('p1', 280, 202, 232)}
    ${proc(110, 232, 340, 44, "x = df['姓名']   y = df['主观题']")}
    ${ar('p1', 280, 276, 306)}
    ${proc(90, 306, 380, 44, "plt.plot(x, y, ...)  画折线图")}
    ${ar('p1', 280, 350, 380)}
    ${proc(110, 380, 340, 44, "m = y.max()  求最高分")}
    ${ar('p1', 280, 424, 454)}
    ${io(150, 454, 260, 44, "print(f'最高分：{m}')")}
    ${ar('p1', 280, 498, 528)}
    ${oval(280, 566, '结束', '#dc2626')}
  `
};

/* 图2：分组 → 求均值 → 找最大 → 输出 */
const FLOW_P2 = {
  title: '流程图：按班级求主观题平均分并找出最高的班',
  viewBox: '0 0 560 640',
  maxWidth: 600,
  svg: `
    ${defs('p2')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p2', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 cj.csv')}
    ${ar('p2', 280, 128, 158)}
    ${proc(60, 158, 440, 44, "g = df.groupby(by='班级', as_index=False)['主观题'].mean()")}
    ${ar('p2', 280, 202, 232)}
    ${proc(90, 232, 380, 44, "g 是两列：班级、主观题（各班平均分）")}
    ${ar('p2', 280, 276, 306)}
    ${proc(90, 306, 380, 44, "k = g['主观题'].idxmax()  平均分最大的行号")}
    ${ar('p2', 280, 350, 380)}
    ${proc(90, 380, 380, 44, "name = g.loc[k, '班级']  取班级名")}
    ${ar('p2', 280, 424, 454)}
    ${io(130, 454, 300, 44, "print(f'平均分最高的班级：{name}')")}
    ${ar('p2', 280, 498, 528)}
    ${oval(280, 586, '结束', '#dc2626')}
  `
};

/* 图3：直方图统计各区间人数 */
const FLOW_P3 = {
  title: '流程图：用 bins=[30,40,50] 统计各分数段人数',
  viewBox: '0 0 560 620',
  maxWidth: 600,
  svg: `
    ${defs('p3')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p3', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 cj.csv（全部 14 人）')}
    ${ar('p3', 280, 128, 158)}
    ${proc(110, 158, 340, 44, "y = df['主观题']")}
    ${ar('p3', 280, 202, 232)}
    ${proc(70, 232, 420, 44, "counts, edges = np.histogram(y, bins=[30,40,50])")}
    ${ar('p3', 280, 276, 306)}
    ${proc(110, 306, 340, 44, "counts 就是两个区间的频数")}
    ${ar('p3', 280, 350, 380)}
    ${proc(90, 380, 380, 44, "plt.hist(y, bins=[30,40,50])  画图")}
    ${ar('p3', 280, 424, 454)}
    ${io(120, 454, 320, 44, "print(f'各区间人数：{list(counts)}')")}
    ${ar('p3', 280, 498, 528)}
    ${oval(280, 566, '结束', '#dc2626')}
  `
};

/* 图4：四分位差找异常值（含判断分支） */
const FLOW_P4 = {
  title: '流程图：用 1.5 倍四分位差找异常值',
  viewBox: '0 0 560 850',
  maxWidth: 600,
  svg: `
    ${defs('p4')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p4', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 cjyc.csv')}
    ${ar('p4', 280, 128, 158)}
    ${proc(110, 158, 340, 44, "x = df['客观题']")}
    ${ar('p4', 280, 202, 232)}
    ${proc(90, 232, 380, 44, "Q1 = x.quantile(0.25)   Q3 = x.quantile(0.75)")}
    ${ar('p4', 280, 276, 306)}
    ${proc(110, 306, 340, 44, "IQR = Q3 - Q1")}
    ${ar('p4', 280, 350, 380)}
    ${proc(70, 380, 420, 44, "low = Q1 - 1.5*IQR    up = Q3 + 1.5*IQR")}
    ${ar('p4', 280, 424, 440)}
    ${dec(280, 480, 'x < low 或 x > up ?')}
    <text x="150" y="470" class="fnote">是</text>
    <text x="410" y="470" class="fnote">否</text>
    <path d="M170,480 L120,480 L120,560" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p4)"/>
    <path d="M390,480 L440,480 L440,560" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p4)"/>
    ${proc(30, 560, 180, 48, '计入异常值')}
    ${proc(350, 560, 180, 48, '跳过')}
    <path d="M120,608 L120,630 L280,630 L280,650" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p4)"/>
    <path d="M440,608 L440,630 L280,630" stroke="#64748b" stroke-width="2" fill="none"/>
    ${proc(110, 650, 340, 44, "val = x[(x < low) | (x > up)]")}
    ${ar('p4', 280, 694, 724)}
    ${io(120, 724, 320, 44, "print(f'异常值个数：{len(val)}')")}
    ${ar('p4', 280, 768, 788)}
    ${oval(280, 812, '结束', '#dc2626')}
  `
};

/* 图5：subplot 位置换算 */
const FLOW_P5 = {
  title: '流程图：在 2×2 的第 3 格画图并换算行列号',
  viewBox: '0 0 560 640',
  maxWidth: 600,
  svg: `
    ${defs('p5')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p5', 280, 54, 84)}
    ${proc(110, 84, 340, 44, "plt.figure()  建画布")}
    ${ar('p5', 280, 128, 158)}
    ${proc(130, 158, 300, 44, "plt.subplot(2, 2, 3)")}
    ${ar('p5', 280, 202, 232)}
    ${proc(90, 232, 380, 44, "row = (3 - 1) // 2 + 1   →  2")}
    ${ar('p5', 280, 276, 306)}
    ${proc(90, 306, 380, 44, "col = (3 - 1) % 2 + 1    →  1")}
    ${ar('p5', 280, 350, 380)}
    ${proc(110, 380, 340, 44, "plt.bar(...)  在第 3 格画柱形图")}
    ${ar('p5', 280, 424, 454)}
    ${io(110, 454, 340, 44, "print(f'第 3 个位置：第 {row} 行第 {col} 列')")}
    ${ar('p5', 280, 498, 528)}
    ${oval(280, 586, '结束', '#dc2626')}
  `
};

/* ============================================================
 * 练习用的示例数据（与 app.js 中的 cj.csv / cjyc.csv 一致）
 * ============================================================ */
const EX_CJ = {
  'cj.csv': `姓名,班级,性别,客观题,主观题
孙同学,1班,男,43,43
江同学,1班,女,38,45
张同学,2班,男,45,44
汪同学,2班,女,36,35
吴同学,3班,男,40,42
李同学,3班,女,44,45
赵同学,4班,男,33,37
钱同学,4班,女,41,40
周同学,5班,男,39,36
郑同学,5班,女,43,42
王同学,1班,男,37,40
冯同学,2班,女,46,45
陈同学,3班,男,35,36
褚同学,4班,女,42,43
`
};

const EX_CJYC = {
  'cjyc.csv': `姓名,班级,性别,客观题,主观题
孙同学,1班,男,43,43
江同学,1班,女,38,45
张同学,2班,男,45,44
汪同学,2班,女,36,35
吴同学,3班,男,40,42
李同学,3班,女,44,45
赵同学,4班,男,12,37
钱同学,4班,女,41,40
周同学,5班,男,39,36
郑同学,5班,女,43,42
王同学,1班,男,37,40
冯同学,2班,女,55,45
陈同学,3班,男,35,36
褚同学,4班,女,42,43
`
};

/* ============================================================
 * 题目
 * ============================================================ */
window.EXERCISES = [

  /* ---------------- 选择题 9 道 ---------------- */
  {
    id: 'c1', type: 'chooser',
    title: "plot() 中 color='m' 表示什么颜色？",
    desc: 'matplotlib 用单个字母作为颜色速记符。',
    options: ['蓝色', '绿色', '洋红色', '黑色'],
    answer: 2,
    explanation: "颜色字母：<code>b</code> 蓝、<code>g</code> 绿、<code>r</code> 红、<code>m</code> 洋红（magenta）、<code>c</code> 青、<code>y</code> 黄、<code>k</code> 黑。注意黑色是 <code>k</code> 不是 <code>b</code>（<code>b</code> 已经被蓝色占用）。"
  },
  {
    id: 'c2', type: 'chooser',
    title: '要设置画布的大小为 6×4 英寸，应该怎么写？',
    desc: '画布是整张图最外层的容器。',
    options: ["plt.figure(figsize=(6, 4))", "plt.plot(figsize=(6, 4))", "plt.bar(figsize=(6, 4))", "plt.savefig(figsize=(6, 4))"],
    answer: 0,
    explanation: '<code>figure()</code> 专门用来创建/设置画布，<code>figsize=(宽, 高)</code>，单位是<strong>英寸</strong>。默认 100 dpi 下 6×4 英寸约等于 600×400 像素。'
  },
  {
    id: 'c3', type: 'chooser',
    title: '给 x 轴加标题，用哪个函数？',
    desc: '坐标轴标题和图表标题是两个不同的东西。',
    options: ['plt.title()', 'plt.xlabel()', 'plt.ylabel()', 'plt.legend()'],
    answer: 1,
    explanation: '<code>xlabel</code> = x 轴标题，<code>ylabel</code> = y 轴标题，<code>title</code> = 整张图的标题，<code>legend</code> = 图例。四个函数各管一件事，别混。'
  },
  {
    id: 'c4', type: 'chooser',
    title: '只想显示横向网格线（垂直于 y 轴），应该怎么写？',
    desc: 'grid() 的 axis 参数控制方向。',
    options: ["plt.grid(axis='x')", "plt.grid(axis='y')", "plt.grid(axis='both')", 'plt.grid()'],
    answer: 1,
    explanation: "<code>axis='y'</code> 表示「沿 y 轴方向取刻度画线」，画出来是<strong>横向</strong>的线；<code>axis='x'</code> 画的是纵向线；<code>plt.grid()</code> 不写参数等于 both。"
  },
  {
    id: 'c5', type: 'chooser',
    title: '把图例放在右下角，loc 应该取什么值？',
    desc: 'loc 决定图例贴在坐标系的哪个角。',
    options: ["loc='upper right'", "loc='lower right'", "loc='center'", "loc='best'"],
    answer: 1,
    explanation: "<code>upper</code> 是上、<code>lower</code> 是下、<code>right</code> 是右，所以右下角是 <code>'lower right'</code>。而 <code>'best'</code> 是让 matplotlib 自己挑一个最不挡数据的位置。"
  },
  {
    id: 'c6', type: 'chooser',
    title: '要在图上加一段说明文字并用箭头指向某个数据点，用哪个函数？',
    desc: '注意「带箭头」这个关键词。',
    options: ['plt.text()', 'plt.annotate()', 'plt.title()', 'plt.xlabel()'],
    answer: 1,
    explanation: "<code>annotate()</code> 支持 <code>arrowprops</code> 画箭头，能把文字放远、箭头指回来；<code>text()</code> 只能在指定坐标写一段字，没有箭头。"
  },
  {
    id: 'c7', type: 'chooser',
    title: '要展示「学生成绩的分布情况」（每个分数段有多少人），用哪个函数？',
    desc: '注意「分布」和「比大小」的区别。',
    options: ['plt.bar()', 'plt.hist()', 'plt.pie()', 'plt.plot()'],
    answer: 1,
    explanation: '<code>hist()</code> 是直方图，专门看<strong>数据分布</strong>（区间 + 频数）；<code>bar()</code> 是柱形图，比的是<strong>类别</strong>的大小。两者外形像，含义不同。'
  },
  {
    id: 'c8', type: 'chooser',
    title: '想把饼图中占比最大的那一块「炸」出来，应该设置哪个参数？',
    desc: '「分裂饼形图」的关键参数。',
    options: ['shadow', 'startangle', 'explode', 'radius'],
    answer: 2,
    explanation: "<code>explode</code> 是一个元组，每个数对应一个扇形离圆心的距离。想突出第 1 块就写 <code>explode=(0.1, 0, 0, 0, 0)</code>。"
  },
  {
    id: 'c9', type: 'chooser',
    title: 'subplot(2, 2, 3) 表示什么？',
    desc: 'subplot(m, n, k) 的三个参数各有含义。',
    options: ['2 行 2 列中的第 3 个（左下角）', '2 行 3 列中的第 2 个', '3 行 2 列中的第 2 个', '2 行 2 列中的第 3 行'],
    answer: 0,
    explanation: 'm=2 行、n=2 列、k=3 是第 3 个。编号<strong>从左到右、从上到下</strong>：1 左上、2 右上、3 左下、4 右下。'
  },

  /* ---------------- 填空题 5 道 ---------------- */
  {
    id: 'f1', type: 'fill',
    title: '线型符号的含义',
    desc: '补全下面的线型取值。',
    question: "plt.plot(x, y, linestyle='-.')  中的 '-.' 表示 ___ 线。",
    blanks: ['点画'],
    explanation: "四种线型：<code>'-'</code> 实线、<code>'--'</code> 双画线（虚线）、<code>'-.'</code> 点画线、<code>':'</code> 点线。注意 <code>'-.'</code> 是两个字符拼起来的。"
  },
  {
    id: 'f2', type: 'fill',
    title: 'bar() 的参数',
    desc: '回忆 bar(x, height, width, color) 四个参数。',
    question: 'plt.bar(x, height, width)  中 height 表示柱子的 ___（也就是 y 轴数据）。',
    blanks: ['高度'],
    explanation: '<code>x</code> 是类别位置，<code>height</code> 是柱子的高度（y 轴数据），<code>width</code> 是柱宽（默认 0.8），<code>color</code> 是填充色。'
  },
  {
    id: 'f3', type: 'fill',
    title: 'pie() 的 autopct',
    desc: '这个参数控制扇形上显示什么。',
    question: "plt.pie(y, autopct='%.1f%%')  中 autopct 用于设置 ___ 的显示格式。",
    blanks: ['百分比'],
    explanation: "<code>autopct</code> 控制扇形上<strong>百分比</strong>的格式，<code>'%.1f%%'</code> 表示保留 1 位小数。默认值是 <code>None</code>，即不显示百分比。注意格式串里的两个 <code>%</code>——一个给格式化、一个是百分号本身。"
  },
  {
    id: 'f4', type: 'fill',
    title: 'savefig 的顺序',
    desc: '这是考试里最高频的坑。',
    question: 'plt.savefig() 必须写在 plt.show() ___，否则保存下来的是一张白图。',
    blanks: ['之前'],
    explanation: '<code>show()</code> 之后当前图形会被清空，此时 <code>savefig()</code> 拿到的是空画布，存出来全白。所以顺序必须是 <code>savefig()</code> → <code>show()</code>。'
  },
  {
    id: 'f5', type: 'fill',
    title: 'subplot 的格子总数',
    desc: 'm 行 n 列一共能放几个子图？',
    question: 'plt.subplot(2, 1, 1)  表示把画布切成 2 行 1 列，一共可以放 ___ 个子图。',
    blanks: ['2'],
    explanation: '<code>subplot(m, n, k)</code> 把画布切成 m 行 n 列，共 <strong>m×n</strong> 个格子，k 是当前要画的那一格（从 1 开始，从左到右、从上到下）。'
  },

  /* ---------------- 编程题 5 道 ---------------- */
  {
    id: 'p1', type: 'code',
    title: '画前 5 名主观题折线图并输出最高分',
    desc: '读入 <code>cj.csv</code>，取前 5 名同学，用 <code>plot()</code> 画出主观题折线图，然后打印这 5 人中的主观题最高分。输出必须形如 <code>最高分：45</code>（冒号后不要空格）。',
    starterCode: `import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')[:5]
x = df['姓名']
y = df['主观题']

# TODO 1：用 plot() 画出折线图（颜色、线型、标记自选）

# TODO 2：求主观题的最高分，并按格式打印
m = 0        # ← 改成真正的最高分
print(f'最高分：{m}')

plt.show()`,
    tests: [{ files: EX_CJ, expected: '最高分：45' }],
    explanation: '用 <code>y.max()</code> 取最大值。注意 <code>df[:5]</code> 只取前 5 行，这 5 人的主观题是 43、45、44、35、42，最高 45。',
    flow: FLOW_P1
  },
  {
    id: 'p2', type: 'code',
    title: '按班级求主观题平均分并找出最高的班',
    desc: '读入 <code>cj.csv</code>，按 <code>班级</code> 分组求 <code>主观题</code> 的平均分，打印平均分最高的班级名。输出必须形如 <code>平均分最高的班级：1班</code>。',
    starterCode: `import pandas as pd

df = pd.read_csv('cj.csv')

# TODO 1：按班级分组，求主观题平均分（结果是一张两列的表：班级、主观题）
g = df.groupby(by='班级', as_index=False)['主观题'].mean()

# TODO 2：找出平均分最大的那一行的行号，再取班级名
k = 0                            # ← 改成 g['主观题'].idxmax()
name = g.loc[k, '班级']

print(f'平均分最高的班级：{name}')`,
    tests: [{ files: EX_CJ, expected: '平均分最高的班级：1班' }],
    explanation: '各班主观题平均分：1班 42.67、2班 41.33、3班 41.00、4班 40.00、5班 39.00，所以是 <code>1班</code>。<code>idxmax()</code> 返回的是<strong>行标签</strong>，用它配合 <code>loc</code> 才能取到班级名。',
    flow: FLOW_P2
  },
  {
    id: 'p3', type: 'code',
    title: '统计各分数段人数（直方图 + 频数）',
    desc: '读入 <code>cj.csv</code>，用 <code>bins=[30, 40, 50]</code> 统计主观题各区间的人数，画出直方图并打印频数列表。输出必须形如 <code>各区间人数：[4, 10]</code>。',
    starterCode: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')
y = df['主观题']

# TODO 1：用 np.histogram 统计两个区间的人数
counts, edges = [0, 0], [30, 40, 50]     # ← 改成真正的调用

# TODO 2：画直方图
# plt.hist(y, bins=[30, 40, 50], facecolor='blue', edgecolor='red')

print(f'各区间人数：{list(counts)}')
plt.show()`,
    tests: [{ files: EX_CJ, expected: '各区间人数：[4, 10]' }],
    explanation: '14 人的主观题成绩里，落在 <code>[30,40)</code> 的有 35、37、36、36 共 <strong>4</strong> 人，落在 <code>[40,50]</code> 的有 10 人。注意 numpy 的区间是<strong>左闭右开</strong>，40 分会被算进第二段。',
    flow: FLOW_P3
  },
  {
    id: 'p4', type: 'code',
    title: '用 1.5 倍四分位差找出异常值个数',
    desc: '读入 <code>cjyc.csv</code>，用 1.5 倍四分位差规则判断 <code>客观题</code> 中的异常值，打印异常值的个数。输出必须形如 <code>异常值个数：2</code>。异常值满足 <code>x &lt; Q1 - 1.5*IQR</code> 或 <code>x &gt; Q3 + 1.5*IQR</code>。',
    starterCode: `import pandas as pd

df = pd.read_csv('cjyc.csv')
x = df['客观题']

Q1 = x.quantile(q=0.25)
Q3 = x.quantile(q=0.75)
IQR = Q3 - Q1

low = Q1 - 1.5 * IQR      # 正常下界
up = Q3 + 1.5 * IQR       # 正常上界

# TODO：筛出超出上下界的值，并数出个数
val = None                 # ← 改成筛选表达式
n = 0                      # ← 改成 len(val)

print(f'异常值个数：{n}')`,
    tests: [{ files: EX_CJYC, expected: '异常值个数：2' }],
    explanation: '<code>Q1 = 37.25</code>、<code>Q3 = 43</code>、<code>IQR = 5.75</code>，所以正常范围是 <code>[28.625, 51.625]</code>。12 和 55 都超出这个范围，共 <strong>2</strong> 个。这正是 <code>boxplot(whis=1.5)</code> 画出的那几个红点。',
    flow: FLOW_P4
  },
  {
    id: 'p5', type: 'code',
    title: '在 2×2 的第 3 格画柱形图并换算行列号',
    desc: '建立画布，在 <code>subplot(2, 2, 3)</code> 的位置画一张柱形图，同时用公式换算出这个位置是第几行第几列并打印。输出必须形如 <code>第 3 个位置：第 2 行第 1 列</code>。',
    starterCode: `import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

k = 3                       # 第 3 个位置
plt.figure(figsize=(6, 6))
plt.subplot(2, 2, k)

# TODO 1：在这个位置画一张柱形图
# plt.bar([1, 2, 3], [15, 25, 35])

# TODO 2：换算出行列号
row = 0                     # ← 改成 (k-1)//2 + 1
col = 0                     # ← 改成 (k-1)%2 + 1

print(f'第 {k} 个位置：第 {row} 行第 {col} 列')
plt.show()`,
    tests: [{ expected: '第 3 个位置：第 2 行第 1 列' }],
    explanation: '2 行 2 列的编号是 1 左上、2 右上、3 左下、4 右下。第 3 个落在<strong>第 2 行第 1 列</strong>。公式：行 <code>(k-1)//2 + 1</code>、列 <code>(k-1)%2 + 1</code>。',
    flow: FLOW_P5
  }
];

{
  const references = {
    "p1": "import pandas as pd\nimport matplotlib.pyplot as plt\n\nplt.rcParams['font.sans-serif'] = ['SimHei']\n\ndf = pd.read_csv('cj.csv')[:5]\nx = df['姓名']\ny = df['主观题']\n\n\nplt.plot(x, y, marker='o')\nm = y.max()\nprint(f'最高分：{m}')\n\nplt.show()",
    "p2": "import pandas as pd\n\ndf = pd.read_csv('cj.csv')\n\ng = df.groupby(by='班级', as_index=False)['主观题'].mean()\n\nk = g['主观题'].idxmax()\nname = g.loc[k, '班级']\n\nprint(f'平均分最高的班级：{name}')",
    "p3": "import numpy as np\nimport pandas as pd\nimport matplotlib.pyplot as plt\n\nplt.rcParams['font.sans-serif'] = ['SimHei']\n\ndf = pd.read_csv('cj.csv')\ny = df['主观题']\n\ncounts, edges = np.histogram(y, bins=[30, 40, 50])\n\nplt.hist(y, bins=edges, edgecolor='black')\n\nprint(f'各区间人数：{list(counts)}')\nplt.show()",
    "p4": "import pandas as pd\n\ndf = pd.read_csv('cjyc.csv')\nx = df['客观题']\n\nQ1 = x.quantile(q=0.25)\nQ3 = x.quantile(q=0.75)\nIQR = Q3 - Q1\n\nlow = Q1 - 1.5 * IQR      # 正常下界\nup = Q3 + 1.5 * IQR       # 正常上界\n\nval = x[(x < low) | (x > up)]\nn = len(val)\n\nprint(f'异常值个数：{n}')",
    "p5": "import matplotlib.pyplot as plt\n\nplt.rcParams['font.sans-serif'] = ['SimHei']\n\nk = 3                       # 第 3 个位置\nplt.figure(figsize=(6, 6))\nplt.subplot(2, 2, k)\n\nplt.bar([1, 2, 3], [15, 25, 35])\n\nrow = (k - 1) // 2 + 1\ncol = (k - 1) % 2 + 1\n\nprint(f'第 {k} 个位置：第 {row} 行第 {col} 列')\nplt.show()"
  };
  for (const exercise of window.EXERCISES) {
    if (Object.hasOwn(references, exercise.id)) exercise.referenceCode = references[exercise.id];
  }
}
