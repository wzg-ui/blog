/* ============================================================
 * exercises.js  第12章 numpy 数值计算 练习题
 * 类型：chooser（选择）/ fill（填空）/ code（编程，含 SVG 流程图）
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
    <text x="${x + w/2}" y="${y + h/2 + 5}" text-anchor="middle" font-size="13">${label}</text>`;
}
/** 输入/输出 平行四边形 */
function io(x, y, w, h, label) {
  const sk = 18;
  return `<polygon points="${x+sk},${y} ${x+w},${y} ${x+w-sk},${y+h} ${x},${y+h}" fill="#f59e0b"/>
    <text x="${x + w/2}" y="${y + h/2 + 5}" text-anchor="middle" font-size="13">${label}</text>`;
}
/** 判断菱形 */
function dec(cx, cy, label) {
  return `<polygon points="${cx},${cy-40} ${cx+110},${cy} ${cx},${cy+40} ${cx-110},${cy}" fill="#7c3aed"/>
    <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13">${label}</text>`;
}

/* ============================================================
 * 编程题流程图（每题一个）
 * ============================================================ */

/* 图1：读数据 → 建数组 → 统计 */
const FLOW_P1 = {
  title: '流程图：读取数据并做基本统计',
  viewBox: '0 0 560 540',
  maxWidth: 600,
  svg: `
    ${defs('p1')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p1', 280, 54, 84)}
    ${io(150, 84, 260, 44, '逐行读取 data.txt')}
    ${ar('p1', 280, 128, 158)}
    ${proc(130, 158, 300, 44, 'data = np.loadtxt(...)')}
    ${ar('p1', 280, 202, 232)}
    ${proc(120, 232, 320, 44, 'sum / mean / max / min')}
    ${ar('p1', 280, 276, 306)}
    ${io(170, 306, 220, 44, '输出统计结果')}
    ${ar('p1', 280, 350, 386)}
    ${oval(280, 440, '结束', '#dc2626')}
  `
};

/* 图2：求平均 → 判断 → 筛选 */
const FLOW_P2 = {
  title: '流程图：筛选出大于平均值的元素',
  viewBox: '0 0 560 650',
  maxWidth: 600,
  svg: `
    ${defs('p2')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p2', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 data.txt')}
    ${ar('p2', 280, 128, 158)}
    ${proc(140, 158, 280, 44, 'avg = data.mean()')}
    ${ar('p2', 280, 202, 246)}
    ${dec(280, 290, '元素 > avg ?')}
    <text x="152" y="284" class="fnote">是</text>
    <text x="398" y="284" class="fnote">否</text>
    <path d="M170,290 L100,290 L100,382" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p2)"/>
    ${proc(20, 382, 160, 48, '保留该元素')}
    <path d="M390,290 L460,290 L460,382" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p2)"/>
    ${proc(380, 382, 160, 48, '剔除该元素')}
    ${ar('p2', 100, 430, 480)}
    ${ar('p2', 460, 430, 480)}
    <path d="M100,480 L460,480" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p2', 280, 480, 512)}
    ${io(170, 512, 220, 44, '输出筛选结果')}
    ${ar('p2', 280, 556, 588)}
    ${oval(280, 624, '结束', '#dc2626')}
  `
};

/* 图3：reshape → 按 axis 求和 */
const FLOW_P3 = {
  title: '流程图：reshape 变形后按 axis 统计',
  viewBox: '0 0 560 540',
  maxWidth: 600,
  svg: `
    ${defs('p3')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p3', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 12 个数')}
    ${ar('p3', 280, 128, 158)}
    ${proc(130, 158, 300, 44, 'x = data.reshape(3, 4)')}
    ${ar('p3', 280, 202, 232)}
    ${proc(120, 232, 320, 44, 'x.sum(axis=0) 每列求和')}
    ${ar('p3', 280, 276, 306)}
    ${proc(120, 306, 320, 44, 'x.sum(axis=1) 每行求和')}
    ${ar('p3', 280, 350, 380)}
    ${io(170, 380, 220, 44, '输出结果')}
    ${ar('p3', 280, 424, 458)}
    ${oval(280, 512, '结束', '#dc2626')}
  `
};

/* 图4：布尔判断 → 分段标记 */
const FLOW_P4 = {
  title: '流程图：布尔查询与 where 分段',
  viewBox: '0 0 560 620',
  maxWidth: 600,
  svg: `
    ${defs('p4')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p4', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 data.txt')}
    ${ar('p4', 280, 128, 168)}
    ${dec(280, 210, '元素 > 60 ?')}
    <text x="152" y="204" class="fnote">是</text>
    <text x="398" y="204" class="fnote">否</text>
    <path d="M170,210 L100,210 L100,302" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p4)"/>
    ${proc(20, 302, 160, 48, '标记为 1')}
    <path d="M390,210 L460,210 L460,302" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p4)"/>
    ${proc(380, 302, 160, 48, '标记为 0')}
    ${ar('p4', 100, 350, 400)}
    ${ar('p4', 460, 350, 400)}
    <path d="M100,400 L460,400" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p4', 280, 400, 432)}
    ${proc(140, 432, 280, 44, '统计并输出结果')}
    ${ar('p4', 280, 476, 510)}
    ${oval(280, 576, '结束', '#dc2626')}
  `
};

/* 图5：文件读写综合 */
const FLOW_P5 = {
  title: '流程图：读取 csv → 统计 → 筛选 → 保存',
  viewBox: '0 0 560 800',
  maxWidth: 600,
  svg: `
    ${defs('p5')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p5', 280, 54, 84)}
    ${io(140, 84, 280, 44, '读入 order.csv')}
    ${ar('p5', 280, 128, 158)}
    ${proc(140, 158, 280, 44, 'data = np.loadtxt(...)')}
    ${ar('p5', 280, 202, 232)}
    ${proc(140, 232, 280, 44, '统计总销售额 / 每种商品')}
    ${ar('p5', 280, 276, 326)}
    ${dec(280, 366, '元素 > 100 ?')}
    <text x="152" y="360" class="fnote">是</text>
    <text x="398" y="360" class="fnote">否</text>
    <path d="M170,366 L100,366 L100,452" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p5)"/>
    ${proc(20, 452, 160, 48, '保留该元素')}
    <path d="M390,366 L460,366 L460,452" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p5)"/>
    ${proc(380, 452, 160, 48, '丢弃该元素')}
    ${ar('p5', 100, 500, 550)}
    ${ar('p5', 460, 500, 550)}
    <path d="M100,550 L460,550" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p5', 280, 550, 582)}
    ${proc(120, 582, 320, 44, 'np.savetxt 保存到 out.txt')}
    ${ar('p5', 280, 626, 658)}
    ${io(170, 658, 220, 44, '读回并输出')}
    ${ar('p5', 280, 702, 736)}
    ${oval(280, 772, '结束', '#dc2626')}
  `
};

/* ============================================================
 * 练习题数据
 * ============================================================ */
window.EXERCISES = [
  /* ---------- 选择题 ---------- */
  {
    id: 'c1', type: 'chooser',
    title: '使用 numpy 时，标准的导入写法是？',
    desc: '回忆 numpy 的导入惯例。',
    options: ['import numpy', 'import numpy as np', 'from numpy import *', 'include numpy'],
    answer: 1,
    explanation: '约定俗成写成 <code>import numpy as np</code>，之后用 <code>np.xxx</code> 调用。这样既简短又能清楚区分哪些函数来自 numpy。'
  },
  {
    id: 'c2', type: 'chooser',
    title: 'np.arange(1, 10, 3) 的结果是？',
    desc: 'arange 的三个参数分别是初值、终值、步长。',
    options: ['[1 4 7 10]', '[1 4 7]', '[1 2 3 4 5 6 7 8 9]', '[4 7 10]'],
    answer: 1,
    explanation: '从 1 开始、每次加 3、<strong>不包含终值 10</strong>，得到 <code>[1 4 7]</code>。这与内置的 <code>range()</code> 规则一致。'
  },
  {
    id: 'c3', type: 'chooser',
    title: '关于 linspace() 与 arange()，下列说法正确的是？',
    desc: '对比两个函数「决定什么」。',
    options: [
      'linspace 用「步长」决定元素，arange 用「个数」决定',
      'linspace 用「元素个数」决定，默认包含终值',
      'linspace 默认不包含终值',
      'arange 默认包含终值'
    ],
    answer: 1,
    explanation: '<code>linspace(初, 终, 个数)</code> 由<strong>元素个数</strong>决定，<strong>默认包含终值</strong>（<code>endpoint=False</code> 才不含）；<code>arange(初, 终, 步长)</code> 由<strong>步长</strong>决定，<strong>不含终值</strong>。'
  },
  {
    id: 'c4', type: 'chooser',
    title: '对二维数组 x 执行 x.sum(axis=0)，含义是？',
    desc: '想一想 axis 到底表示哪个方向。',
    options: [
      '把每一行加起来',
      '把每一列加起来（纵向压缩）',
      '只对第一行求和',
      '对所有元素求和'
    ],
    answer: 1,
    explanation: '<code>axis=0</code> 表示<strong>沿着行的方向压缩</strong>，即<strong>把每一列</strong>当成一组求和，结果长度等于列数。<code>axis=1</code> 才是把每一行加起来。'
  },
  {
    id: 'c5', type: 'chooser',
    title: '执行 b = a[0:2] 之后修改 b 的元素，会发生什么？',
    desc: 'numpy 的切片与列表切片不一样。',
    options: [
      'a 不受影响，切片是复制',
      'a 的对应元素也会被改掉，切片是视图',
      '直接报错',
      'a 会被整体重新排序'
    ],
    answer: 1,
    explanation: 'numpy 的切片返回<strong>视图（view）</strong>，与原数组<strong>共享内存</strong>，改 b 会连带改 a。要独立副本请用 <code>a[0:2].copy()</code>。这一点与 Python 列表的切片（复制）不同。'
  },
  {
    id: 'c6', type: 'chooser',
    title: '要查询数组 x 中「大于 3 且小于 6」的元素，正确写法是？',
    desc: '多条件查询的运算符与括号。',
    options: [
      'x[x > 3 and x < 6]',
      'x[(x > 3) & (x < 6)]',
      'x[x > 3 & x < 6]',
      'x[x > 3 or x < 6]'
    ],
    answer: 1,
    explanation: '数组的多条件必须用按位运算符 <code>&amp;</code>（与）/ <code>|</code>（或），<strong>不能用 and / or</strong>；而且每个子条件<strong>都要加括号</strong>，否则优先级会出错。'
  },
  {
    id: 'c7', type: 'chooser',
    title: '数组 a 和矩阵 m 都做 a * b，两者含义有何不同？',
    desc: '这是数组与矩阵最关键的差别。',
    options: [
      '完全相同',
      '数组是逐元素相乘，矩阵是矩阵乘法',
      '数组是矩阵乘法，矩阵是逐元素相乘',
      '数组报错，矩阵正常'
    ],
    answer: 1,
    explanation: '数组的 <code>*</code> 是<strong>逐元素相乘</strong>；矩阵的 <code>*</code> 是<strong>矩阵乘法</strong>（行 × 列求和）。做矩阵运算时一定要清楚手里是数组还是矩阵。'
  },
  {
    id: 'c8', type: 'chooser',
    title: '求数组 x 的中位数，正确的写法是？',
    desc: '注意哪些函数是数组的方法，哪些不是。',
    options: ['x.median()', 'np.median(x)', 'x.median(axis=0)', 'median(x)'],
    answer: 1,
    explanation: '<code>median()</code> <strong>不是数组的方法</strong>，写 <code>x.median()</code> 会抛 <code>AttributeError</code>，必须用 <code>np.median(x)</code>。而 <code>sum / mean / max / min / var / std</code> 两种写法都支持。'
  },
  {
    id: 'c9', type: 'chooser',
    title: 'np.where(x > 4, 0, 1) 的作用是？',
    desc: 'where 的第一个参数是条件，后两个是取值。',
    options: [
      '把大于 4 的元素删掉',
      '大于 4 的元素取 0，其余取 1（二值化）',
      '大于 4 的元素取 1，其余取 0',
      '返回大于 4 的元素的下标'
    ],
    answer: 1,
    explanation: '<code>where(条件, x, y)</code>：<strong>满足条件取 x，否则取 y</strong>。所以这里是「大于 4 取 0，其余取 1」。若<strong>只传一个条件参数</strong>（<code>where(x&gt;4)</code>），返回的才是满足条件的<strong>下标</strong>。'
  },

  /* ---------- 填空题 ---------- */
  {
    id: 'f1', type: 'fill',
    title: '导入 numpy',
    desc: '在横线处填入关键字。',
    question: '___ numpy as np\n\na = np.array([1, 2, 3])',
    blanks: ['import'],
    explanation: '导入模块用关键字 <code>import</code>，写成 <code>import numpy as np</code>。'
  },
  {
    id: 'f2', type: 'fill',
    title: '创建指定个数的等差数组',
    desc: '哪个函数用「元素个数」来创建等差数组？',
    question: 'import numpy as np\n\nprint(np.___(0, 8, 9))   # 包含 9 个数的等差数组，含终值',
    blanks: ['linspace'],
    explanation: '用 <code>linspace(初值, 终值, 元素个数)</code> 创建等差数组，默认包含终值，默认元素类型为浮点型。'
  },
  {
    id: 'f3', type: 'fill',
    title: '创建全 0 数组',
    desc: '哪个函数能创建元素全为 0 的数组？',
    question: 'import numpy as np\n\nx = np.___((2, 3))   # 2 行 3 列，元素全为 0',
    blanks: ['zeros'],
    explanation: '用 <code>np.zeros(形状)</code> 创建全 0 数组。注意形状要写成<strong>元组</strong> <code>(2, 3)</code>，不能写成 <code>zeros(2, 3)</code>。'
  },
  {
    id: 'f4', type: 'fill',
    title: '改变数组形状',
    desc: '哪个方法能在不改变元素总数的前提下改变形状？',
    question: 'import numpy as np\n\nx = np.arange(12)\ny = x.___((3, 4))   # 变成 3 行 4 列，返回新数组',
    blanks: ['reshape'],
    explanation: '用 <code>reshape(新形状)</code> 改变形状，<strong>元素总数必须不变</strong>，且<strong>返回新数组、不改变原数组</strong>。若想原地修改可用 <code>resize()</code> 或直接改 <code>shape</code> 属性。'
  },
  {
    id: 'f5', type: 'fill',
    title: '分段处理',
    desc: '哪个函数能对元素做「二值化」？',
    question: 'import numpy as np\n\nx = np.array([3, 2, 5, 4, 8, 10])\nprint(np.___(x > 4, 0, 1))   # 大于 4 的取 0，其余取 1',
    blanks: ['where'],
    explanation: '用 <code>np.where(条件, x, y)</code> 做二值化：满足条件取 x，否则取 y。要多值化（超过 2 段）则用 <code>np.piecewise()</code>。'
  },

  /* ---------- 编程题（含流程图） ---------- */
  {
    id: 'p1', type: 'code',
    title: '读取数据并做基本统计',
    desc: 'data.txt 每行一个整数。请用 np.loadtxt() 把数据读成数组，然后依次输出：总和、平均值、最大值、最小值。输出格式为「标签: 值」，例如 <code>总和: 25</code>（注意冒号后有空格）。',
    starterCode:
`import numpy as np

# data.txt 每行一个整数
data = np.loadtxt('data.txt', dtype=int)

print("总和:", data.sum())
print("平均值:", data.mean())
print("最大值:", data.max())
print("最小值:", data.min())`,
    flow: FLOW_P1,
    tests: [
      { files: { 'data.txt': '5\n3\n9\n1\n7\n' }, expected: '总和: 25\n平均值: 5.0\n最大值: 9\n最小值: 1' },
      { files: { 'data.txt': '10\n20\n30\n' }, expected: '总和: 60\n平均值: 20.0\n最大值: 30\n最小值: 10' }
    ]
  },
  {
    id: 'p2', type: 'code',
    title: '筛选大于平均值的元素',
    desc: 'data.txt 每行一个整数。请先算出平均值并输出，再输出所有大于平均值的元素（用布尔索引 data[data &gt; avg] 一次筛出）。输出两行，格式为「平均值: 值」和「大于平均值的元素: [..]」。',
    starterCode:
`import numpy as np

data = np.loadtxt('data.txt', dtype=int)

avg = data.mean()
print("平均值:", avg)
print("大于平均值的元素:", data[data > avg])`,
    flow: FLOW_P2,
    tests: [
      { files: { 'data.txt': '1\n2\n3\n4\n5\n' }, expected: '平均值: 3.0\n大于平均值的元素: [4 5]' },
      { files: { 'data.txt': '10\n4\n8\n2\n' }, expected: '平均值: 6.0\n大于平均值的元素: [10  8]' }
    ]
  },
  {
    id: 'p3', type: 'code',
    title: 'reshape 变形后按 axis 统计',
    desc: 'data.txt 里有 12 个整数。请把它们读成一维数组，再用 reshape 变成 3 行 4 列，然后输出三行：矩阵形状、每列之和（axis=0）、每行之和（axis=1）。格式为「矩阵形状: (3, 4)」「每列之和: [..]」「每行之和: [..]」。',
    starterCode:
`import numpy as np

data = np.loadtxt('data.txt', dtype=int)   # 12 个数
x = data.reshape(3, 4)

print("矩阵形状:", x.shape)
print("每列之和:", x.sum(axis=0))
print("每行之和:", x.sum(axis=1))`,
    flow: FLOW_P3,
    tests: [
      { files: { 'data.txt': '1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12\n' },
        expected: '矩阵形状: (3, 4)\n每列之和: [15 18 21 24]\n每行之和: [10 26 42]' },
      { files: { 'data.txt': '2\n4\n6\n8\n10\n12\n14\n16\n18\n20\n22\n24\n' },
        expected: '矩阵形状: (3, 4)\n每列之和: [30 36 42 48]\n每行之和: [20 52 84]' }
    ]
  },
  {
    id: 'p4', type: 'code',
    title: '布尔查询与 where 分段',
    desc: 'data.txt 每行一个整数。请输出三行：① 大于 60 的元素；② 大于 60 的元素个数；③ 用 np.where 做的分段结果（大于 60 记 1，否则记 0）。格式为「大于60的元素: [..]」「大于60的个数: n」「分段结果: [..]」。',
    starterCode:
`import numpy as np

data = np.loadtxt('data.txt', dtype=int)

print("大于60的元素:", data[data > 60])
print("大于60的个数:", sum(data > 60))
print("分段结果:", np.where(data > 60, 1, 0))`,
    flow: FLOW_P4,
    tests: [
      { files: { 'data.txt': '50\n70\n65\n40\n' }, expected: '大于60的元素: [70 65]\n大于60的个数: 2\n分段结果: [0 1 1 0]' },
      { files: { 'data.txt': '10\n20\n30\n' }, expected: '大于60的元素: []\n大于60的个数: 0\n分段结果: [0 0 0]' }
    ]
  },
  {
    id: 'p5', type: 'code',
    title: '文件读写综合：统计与保存',
    desc: 'order.csv 第 1 行是表头，之后每行两个整数（两种商品当天的销售额）。请读入数据，输出「总销售额」和「每种商品总销售额」，然后把大于 100 的数据用 np.savetxt 保存到 out.txt（每个数一行，用 %d 格式），最后输出保存的个数和 out.txt 的内容。',
    starterCode:
`import numpy as np

data = np.loadtxt('order.csv', delimiter=',', skiprows=1, dtype=int)

print("总销售额:", data.sum())
print("每种商品总销售额:", data.sum(axis=0))

big = data[data > 100]
np.savetxt('out.txt', big, fmt='%d')
print("保存个数:", big.size)

with open('out.txt', encoding='utf-8') as f:
    print(f.read().strip())`,
    flow: FLOW_P5,
    tests: [
      { files: { 'order.csv': 'A,B\n120,90\n80,150\n' },
        expected: '总销售额: 440\n每种商品总销售额: [200 240]\n保存个数: 2\n120\n150' },
      { files: { 'order.csv': 'A,B\n60,30\n20,40\n' },
        expected: '总销售额: 150\n每种商品总销售额: [80 70]\n保存个数: 0\n' }
    ]
  }
];
