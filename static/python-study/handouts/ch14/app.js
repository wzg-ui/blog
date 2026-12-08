/* ============================================================
 * app.js  第14章 Matplotlib 可视化
 *   内容渲染 + 代码运行（浏览器内置 matplotlib）+ 交互演示 +
 *   流程图 + 练习评分
 *
 * 依赖：
 *   exercises.js  (window.EXERCISES   练习题)
 *   Pyodide 0.24.1（内置 matplotlib 3.5.2 + pandas 1.5.3 + numpy 1.25.2）
 *
 * 说明 1：本章代码块的运行结果不是文字，而是「图」。
 *         运行器在每次执行后会把当前所有 figure 转成 PNG 显示出来。
 * 说明 2：Pyodide 里没有中文字体，随课件附带一份 SimHei 子集
 *         （fonts/simhei-subset.ttf），启动时注册进 matplotlib，
 *         所以 plt.rcParams['font.sans-serif']=['SimHei'] 能正常显示中文。
 * ============================================================ */
(function () {
  'use strict';

  /* =========================================================
   * 1. 工具函数
   * ========================================================= */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const stripFinalNewline = (s) => s.endsWith('\n') ? s.slice(0, -1) : s;

  /* =========================================================
   * 2. 示例数据（写入浏览器虚拟文件系统）
   *    对应原 PPT 反复使用的 cj.xlsx / cjyc.xlsx。
   *    浏览器里没有 openpyxl，读不了 Excel，所以统一改用 csv；
   *    read_csv 与 read_excel 的参数（usecols / index_col / names）
   *    完全一致，教学要点不受影响。
   * ========================================================= */
  const F = {
    /* 成绩表：14 名学生、5 个班（对应 cj.xlsx） */
    cj: { 'cj.csv': `姓名,班级,性别,客观题,主观题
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
` },
    /* 带异常值的成绩表（对应 cjyc.xlsx）：赵同学 12、冯同学 55 明显离群 */
    cjyc: { 'cjyc.csv': `姓名,班级,性别,客观题,主观题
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
` }
  };

  /* 三个班平均分的饼图数据（各班级主观题均值） */
  const PIE_DATA = [
    { name: '1班', v: 42.7 },
    { name: '2班', v: 41.3 },
    { name: '3班', v: 41.0 },
    { name: '4班', v: 40.0 },
    { name: '5班', v: 39.0 }
  ];

  /* =========================================================
   * 3. 章节内容
   * ========================================================= */
  const SECTIONS = [

    /* ---------- 1. 本章导览 ---------- */
    {
      id: 'intro',
      title: '14.0 本章导览',
      eyebrow: '第 14 章',
      lead: 'matplotlib 是 Python 最常用的绘图库。本章围绕「画一张图 → 把图调好看 → 换一种图表 → 存成文件」这条主线展开，四部分内容层层递进。',
      blocks: [
        { type: 'cards', items: [
          { icon: '✏️', title: '14.1 基本绘图 plot 函数', desc: 'plot(x, y, format_string)：一条命令画出折线，format_string 一次控制颜色、线型、标记。' },
          { icon: '🎛️', title: '14.2 图表的常用设置', desc: '画布、坐标轴、文本标签、标题与图例、注释——把「能看」的图变成「好看且能读懂」的图。' },
          { icon: '📊', title: '14.3 常用图表的绘制', desc: '折线/散点、柱形、直方、饼形、面积、热力、箱形、3D、多子图，共 9 类。' },
          { icon: '💾', title: '14.4 图表的保存', desc: 'savefig() 存成图片文件，注意必须写在 show() 之前。' }
        ]},
        { type: 'h2', text: '14.0.1 两个核心概念：figure 与 axes' },
        { type: 'p', html: '初学者最容易混淆的是 <code>figure</code> 和 <code>axes</code>。可以这样记：' },
        { type: 'table', head: ['概念', '中文', '是什么', '常用创建方式'], rows: [
          ['<code>figure</code>', '画布', '整张「纸」，包括背景色和所有子图', '<code>plt.figure(figsize=(6,4))</code>'],
          ['<code>axes</code>', '坐标系 / 子图', '真正画线画柱的那块区域，含 x/y 轴', '<code>plt.subplot(2,2,1)</code>、<code>plt.gca()</code>']
        ]},
        { type: 'tip', kind: 'info', title: '一句话理解', body: '一张 <strong>figure（纸）</strong>上可以贴多张 <strong>axes（图）</strong>。平时写的 <code>plt.plot()</code>、<code>plt.bar()</code> 其实都是在「当前这张 axes」上画——所以 14.3.9 画多个子图时，每换一个 <code>subplot()</code> 就换了一张 axes。' },
        { type: 'h2', text: '14.0.2 本章的统一开头' },
        { type: 'p', html: 'PPT 里每个例子都以前面三行开头，其中后两行专门用来<strong>解决中文和负号显示成方块</strong>的问题：' },
        { type: 'code', name: 'ex14_0.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

# 解决中文乱码：把默认字体换成黑体
plt.rcParams['font.sans-serif'] = ['SimHei']
# 解决负号 '-' 显示成方块的问题
plt.rcParams['axes.unicode_minus'] = False

print('中文与负号设置完成')`,
          expected: '中文与负号设置完成' },
        { type: 'tip', kind: 'warn', title: '这两行不写会怎样', body: '不设置字体会出现一堆「□□□」；不设置 <code>axes.unicode_minus</code>，负号会变成方块。Windows 上 <code>SimHei</code>（黑体）一定存在；macOS 一般用 <code>Arial Unicode MS</code>，Linux 常用 <code>WenQuanYi Micro Hei</code>。' }
      ]
    },

    /* ---------- 2. 14.1 基本绘图 plot ---------- */
    {
      id: 'plot_basic',
      title: '14.1 基本绘图 plot 函数',
      eyebrow: '第 14 章',
      lead: 'plot() 是 matplotlib 里最基础的绘图函数，画的是折线图。它的第三个参数 format_string 是一个「速记串」，一条字符串同时指定颜色、线型和标记。',
      blocks: [
        { type: 'h2', text: '14.1.1 plot 的完整写法' },
        { type: 'p', html: '<code>plot(x, y, format_string, **kwargs)</code>：<code>x</code> 是横轴数据、<code>y</code> 是纵轴数据；<code>format_string</code> 控制曲线格式；<code>**kwargs</code> 用来传其他关键字参数（如 <code>mfc</code>、<code>linewidth</code>）。' },
        { type: 'table', head: ['组成部分', '参数', '可选值（常用）', '说明'], rows: [
          ['颜色', '<code>color</code>', '<code>b</code> 蓝 / <code>g</code> 绿 / <code>r</code> 红 / <code>m</code> 洋红 / <code>c</code> 青 / <code>y</code> 黄 / <code>k</code> 黑', '也可以用 <code>#ff0000</code> 这种十六进制'],
          ['线型', '<code>linestyle</code>', '<code>-</code> 实线 / <code>--</code> 双画线 / <code>-.</code> 点画线 / <code>:</code> 虚线', '注意 <code>-.</code> 是两个字符'],
          ['标记', '<code>marker</code>', '<code>o</code> 圆 / <code>s</code> 方块 / <code>^</code> 三角 / <code>*</code> 星号 / <code>p</code> 五边形 / <code>&lt;</code> 左三角', '标在每个数据点上'],
          ['标记填充色', '<code>mfc</code>', '同 color 的取值，<code>w</code> 为白色', '<code>mfc=\'w\'</code> 就是空心标记']
        ]},
        { type: 'widget', widget: 'fmtvis', title: '交互演示：format_string 三段式', sub: '改颜色 / 线型 / 标记，看图形和代码同步变化' },
        { type: 'code', name: 'ex14_1.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']
plt.rcParams['axes.unicode_minus'] = False

df = pd.read_csv('cj.csv')[:5]   # 只取前 5 名同学
x = df['姓名']        # x 轴数据
y = df['主观题']      # y 轴数据

plt.plot(x, y, color='m', linestyle='-.', marker='o', mfc='b')
plt.show()` },
        { type: 'tip', kind: 'info', title: '预期输出是一张图', body: '本章代码块运行后，<strong>图会直接显示在代码下方</strong>（不是文字）。如果只想看数字结果，可以像别的章节那样加 <code>print()</code>。' },
        { type: 'h2', text: '14.1.2 速记写法与完整写法等价' },
        { type: 'p', html: '上面的写法也可以缩成一条字符串：<code>plt.plot(x, y, \'mo-.\')</code>——顺序是<strong>颜色 + 标记 + 线型</strong>，可以任意省略其中几段。但一旦有多个参数（比如还要设 <code>mfc</code>），建议用完整写法，可读性更好。' },
        { type: 'code', name: 'ex14_2.py', stdCode:
`import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

x = [1, 2, 3, 4, 5]
y = [2, 4, 3, 5, 4]

# 同一个坐标系里叠加四条线，对比「线型 + 标记」的组合效果
plt.plot(x, y,         color='r', linestyle='-',  marker='o', mfc='w', label='实线 + 圆点')
plt.plot(x, [v + 1 for v in y], color='g', linestyle='--', marker='s', mfc='w', label='双画线 + 方块')
plt.plot(x, [v + 2 for v in y], color='b', linestyle='-.', marker='^', mfc='w', label='点画线 + 三角')
plt.plot(x, [v + 3 for v in y], color='m', linestyle=':',  marker='*', mfc='w', label='虚线 + 星号')

plt.legend()
plt.show()` },
        { type: 'tip', kind: 'warn', title: '避坑：颜色字母与英文单词不能混用', body: '<code>color=\'red\'</code> 和 <code>color=\'r\'</code> 都行，但 <code>color=\'r\'</code> 里的 <code>r</code> <strong>不能写成 <code>R</code></strong>（大写会被当成非法颜色值）。同理 <code>linestyle</code> 只认符号，不认 <code>solid</code> 以外的描述词。' }
      ]
    },

    /* ---------- 3. 14.2.1 设置画布 ---------- */
    {
      id: 'canvas',
      title: '14.2.1 设置画布',
      eyebrow: '第 14 章',
      lead: '画布（figure）是整张图的外层容器。figure() 最常用的两个参数是 figsize（宽高，单位英寸）和 facecolor（背景色）。',
      blocks: [
        { type: 'table', head: ['参数', '含义', '示例'], rows: [
          ['<code>figsize</code>', '画布宽、高，单位是<strong>英寸</strong>（不是像素）', '<code>figsize=(6, 4)</code> → 默认 100 dpi 下约 600×400 像素'],
          ['<code>facecolor</code>', '画布背景色（坐标系之外的区域）', '<code>facecolor=\'red\'</code>、<code>\'#eef5ff\'</code>'],
          ['<code>dpi</code>', '每英寸像素数，越大越清晰、文件越大', '<code>dpi=150</code>']
        ]},
        { type: 'widget', widget: 'canvasvis', title: '交互演示：figsize 与背景色', sub: '拖动宽高滑块，看画布比例和像素尺寸怎么变' },
        { type: 'code', name: 'ex14_3.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')[:5]

# 设置画布：宽 6 英寸、高 4 英寸、背景红色
fig = plt.figure(figsize=(6, 4), facecolor='red')

x = df['姓名']
y = df['主观题']
plt.plot(x, y, color='m', linestyle=':', marker='<', mfc='w')
plt.show()` },
        { type: 'tip', kind: 'info', title: '为什么只看到四周变红', body: '<code>facecolor</code> 设置的是<strong>画布</strong>底色；坐标系（axes）本身还有一层白色底（<code>axes.facecolor</code>），所以红色只出现在坐标系四周的空白处。想让坐标系也变色，要额外设 <code>ax.set_facecolor(...)</code>。' }
      ]
    },

    /* ---------- 4. 14.2.2 设置坐标轴 ---------- */
    {
      id: 'axis',
      title: '14.2.2 设置坐标轴',
      eyebrow: '第 14 章',
      lead: '坐标轴设置包括三件事：给轴起名字（xlabel / ylabel）、定刻度（xticks / yticks）、加网格线（grid）。',
      blocks: [
        { type: 'table', head: ['函数', '作用', '关键参数'], rows: [
          ['<code>plt.xlabel(s)</code>', 'x 轴标题', '<code>fontsize</code>、<code>color</code>'],
          ['<code>plt.ylabel(s)</code>', 'y 轴标题', '同上'],
          ['<code>plt.xticks(ticks, labels)</code>', 'x 轴刻度位置与刻度文字', '只给 <code>ticks</code> 就只改位置；给 <code>labels</code> 还能换文字'],
          ['<code>plt.yticks(ticks, labels)</code>', 'y 轴刻度位置与刻度文字', '同上'],
          ['<code>plt.grid(axis=)</code>', '网格线', '<code>axis=\'y\'</code> 横向、<code>\'x\'</code> 纵向、<code>\'both\'</code> 全都要']
        ]},
        { type: 'code', name: 'ex14_4.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')[:5]
x = df['姓名']
y = df['主观题']

plt.plot(x, y, color='m', linestyle=':', marker='<', mfc='w')

plt.xlabel('学生姓名')      # x 轴标题
plt.ylabel('主观题成绩')    # y 轴标题
plt.xticks(range(0, 5))     # x 轴刻度：0~4 共 5 个位置
plt.yticks(range(34, 46))   # y 轴刻度：34~45
plt.grid(axis='y')          # 只显示横向网格线

plt.show()` },
        { type: 'tip', kind: 'warn', title: 'xticks 的两个坑', body: '① 当 x 是<strong>字符串</strong>（姓名、月份）时，matplotlib 会把它们按 0、1、2… 排列，所以 <code>range(0,5)</code> 正好对应 5 个名字；② <code>xticks</code> 里给的位置<strong>必须是数据里真实存在的刻度</strong>，写 <code>range(0,10)</code> 不会报错，但会把轴拉长、图形被挤到左边。' }
      ]
    },

    /* ---------- 5. 14.2.3 添加文本标签 ---------- */
    {
      id: 'text_label',
      title: '14.2.3 添加文本标签',
      eyebrow: '第 14 章',
      lead: 'text(x, y, s) 可以在指定的坐标位置写一段文字，最常见的用法是把每个数据点的数值标在点旁边。',
      blocks: [
        { type: 'p', html: '<code>text(x, y, s)</code>：<code>x</code>、<code>y</code> 是文字要放的坐标，<code>s</code> 是文字内容。常配 <code>ha</code>（水平对齐）、<code>va</code>（垂直对齐）、<code>fontsize</code> 使用。' },
        { type: 'code', name: 'ex14_5.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')[:5]
x = df['姓名']
y = df['主观题']

plt.plot(x, y, color='m', linestyle=':', marker='<', mfc='w')
plt.xlabel('学生姓名')
plt.ylabel('主观题成绩')
plt.xticks(range(0, 5))
plt.yticks(range(34, 46))

# 逐个数据点标上数值：放在点的正上方 0.5 个单位处
for a, b in zip(x, y):
    plt.text(a, b + 0.5, '%.1f' % b, ha='center', va='bottom', fontsize=11)

plt.show()` },
        { type: 'table', head: ['参数', '含义', '本例取值'], rows: [
          ['<code>ha</code>', 'horizontal alignment，水平对齐', '<code>\'center\'</code> 以文字中心对齐 x 坐标'],
          ['<code>va</code>', 'vertical alignment，垂直对齐', '<code>\'bottom\'</code> 文字底边贴在 y 坐标上'],
          ['<code>\'%.1f\' % b</code>', '把数值格式化成 1 位小数', '<code>45.0</code>']
        ]},
        { type: 'tip', kind: 'info', title: '为什么要 b + 0.5', body: '直接写 <code>b</code> 会让文字压在标记上。往上偏移一点点（本例 0.5 个数据单位）就清爽了。偏移量要<strong>跟着 y 轴量级走</strong>：如果 y 是几万，就得偏移几百。' }
      ]
    },

    /* ---------- 6. 14.2.4 标题与图例 ---------- */
    {
      id: 'title_legend',
      title: '14.2.4 设置标题和图例',
      eyebrow: '第 14 章',
      lead: '一个坐标系里画了多条线时，必须靠图例告诉读者哪条线是谁。title() 给整张图起名，legend() 生成图例，loc 控制图例放在哪个角。',
      blocks: [
        { type: 'p', html: '<code>legend(labels, loc=)</code>：<code>labels</code> 按<strong>绘制顺序</strong>一一对应；<code>loc</code> 常用取值有 <code>best</code>（自动选最空的位置）、<code>upper right</code>、<code>upper left</code>、<code>lower left</code>、<code>lower right</code>、<code>center left</code> 等。' },
        { type: 'widget', widget: 'legendvis', title: '交互演示：图例位置 loc', sub: '点九宫格里任意位置，看图例跑到哪、代码怎么写' },
        { type: 'code', name: 'ex14_6.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')[:5]
x = df['姓名']
y1 = df['主观题']
y2 = df['客观题']

plt.plot(x, y1, color='r', linestyle='-', marker='p', mfc='w')
plt.plot(x, y2, color='g', linestyle='-', marker='*', mfc='w')

plt.xlabel('学生姓名')
plt.ylabel('主客观题成绩')
plt.title('学生主客观题成绩', fontsize=18)   # 图表标题
plt.xticks(range(0, 5))
plt.yticks(range(25, 46))
plt.legend(['主观题', '客观题'], loc='lower right')   # 图例

plt.show()` },
        { type: 'tip', kind: 'warn', title: '避坑：图例文字的顺序', body: '<code>legend([\'主观题\',\'客观题\'])</code> 是按<strong>画线的先后顺序</strong>对应的——先画的那条线叫「主观题」。如果两条线顺序写反了，图例会张冠李戴。更稳妥的写法是在 <code>plot()</code> 里加 <code>label=\'主观题\'</code>，然后直接 <code>plt.legend()</code>。' }
      ]
    },

    /* ---------- 7. 14.2.5 添加注释 ---------- */
    {
      id: 'annotate',
      title: '14.2.5 添加注释',
      eyebrow: '第 14 章',
      lead: 'annotate() 比 text() 多了一样东西：箭头。它可以把一段说明文字放在空白处，再用箭头指向真正要说明的那个点。',
      blocks: [
        { type: 'table', head: ['参数', '含义'], rows: [
          ['<code>xy</code>', '被注释的那个点（箭头指向的坐标）'],
          ['<code>xytext</code>', '注释文字所在的坐标'],
          ['<code>xycoords</code>', '<code>\'data\'</code> 表示 xy 用的是数据坐标（默认值）'],
          ['<code>arrowprops</code>', '箭头样式字典，如 <code>dict(facecolor=\'r\', shrink=0.05)</code>']
        ]},
        { type: 'code', name: 'ex14_7.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')[:5]
x = df['姓名']
y = df['主观题']

plt.plot(x, y, color='r', linestyle='-', marker='p', mfc='w')
plt.xlabel('学生姓名')
plt.ylabel('主观题成绩')
plt.title('学生主观题成绩', fontsize=18)
plt.xticks(range(0, 5))
plt.yticks(range(34, 47))

for a, b in zip(x, y):
    plt.text(a, b + 0.5, '%.1f' % b, ha='center', va='bottom', fontsize=11)

# 把「最高成绩」四个字放在 (2.5, 43.5)，箭头指向 (1, 45)
plt.annotate('最高成绩', xy=(1, 45), xytext=(2.5, 43.5),
             xycoords='data',
             arrowprops=dict(facecolor='r', shrink=0.05))

plt.legend(['主观题'], loc='lower right')
plt.show()` },
        { type: 'tip', kind: 'info', title: 'text 与 annotate 怎么选', body: '只是「在某个点旁边写个数字」→ 用 <code>text()</code>；要「把说明文字放远一点、再用箭头指回来」→ 用 <code>annotate()</code>。两者可以同时用，本例就是数值用 text、重点说明用 annotate。' }
      ]
    },
    /* ---------- 8. 14.3 导览：怎么选图 ---------- */
    {
      id: 'charts_intro',
      title: '14.3 常用图表的绘制',
      eyebrow: '第 14 章',
      lead: 'matplotlib 能画的图表很多，真正的难点不是记函数名，而是知道「什么数据该配什么图」。先用同一份数据感受一下五种基本图形的差别。',
      blocks: [
        { type: 'widget', widget: 'charttype', title: '交互演示：同一份数据，五种画法', sub: '点按钮切换图表类型，看各自的侧重点' },
        { type: 'h2', text: '14.3.0 怎么选图：一张表说清' },
        { type: 'table', head: ['你想看什么', '该选什么图', '函数'], rows: [
          ['随时间 / 顺序的变化趋势', '折线图', '<code>plot()</code>'],
          ['两个变量的关系、有没有离群点', '散点图', '<code>scatter()</code>'],
          ['不同类别之间的大小对比', '柱形图', '<code>bar()</code>'],
          ['数据落在各个区间的分布', '直方图', '<code>hist()</code>'],
          ['各部分占整体的比例', '饼形图', '<code>pie()</code>'],
          ['累计量随时间的变化', '面积图', '<code>stackplot()</code>'],
          ['二维表格里哪块数值高', '热力图', '<code>imshow()</code>'],
          ['数据的分散程度、找异常值', '箱形图', '<code>boxplot()</code>'],
          ['三个维度之间的关系', '3D 图', '<code>bar3d()</code> / <code>scatter()</code>'],
          ['多张图并排对比', '子图', '<code>subplot()</code>']
        ]},
        { type: 'tip', kind: 'info', title: '一个实用的判断顺序', body: '先问「我要看<strong>趋势</strong>还是<strong>比较</strong>还是<strong>分布</strong>还是<strong>占比</strong>」：<br>趋势 → 折线 / 面积；比较 → 柱形；分布 → 直方 / 箱形；占比 → 饼图。<br>拿不准的时候，<strong>柱形图几乎总是安全的默认选择</strong>。' }
      ]
    },

    /* ---------- 9. 14.3.1 折线图与散点图 ---------- */
    {
      id: 'line_scatter',
      title: '14.3.1 绘制折线图与散点图',
      eyebrow: '第 14 章',
      lead: '折线图用 plot()，强调「趋势」；散点图用 scatter()，强调「分布与相关性」。两者数据完全一样，读法却不同。',
      blocks: [
        { type: 'table', head: ['图表', '函数', '适合回答的问题'], rows: [
          ['折线图', '<code>plt.plot(x, y)</code>', '随时间 / 顺序怎么变化？'],
          ['散点图', '<code>plt.scatter(x, y)</code>', '两个变量有没有关系？有没有离群点？']
        ]},
        { type: 'p', html: '散点图也可以用 <code>plot()</code> 画，只要<strong>不给线型、只给标记</strong>：<code>plt.plot(x, y, \'ro\')</code> 与 <code>plt.scatter(x, y, color=\'red\')</code> 效果基本一样。区别在于 <code>scatter()</code> 能<strong>给每个点单独设大小和颜色</strong>（<code>s=</code>、<code>c=</code> 传数组），<code>plot()</code> 不行。' },
        { type: 'code', name: 'ex14_8.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')[:5]
x = df['姓名']
y = df['主观题']

plt.scatter(x, y, color='red')
# plt.plot(x, y, 'ro')      # 等价写法：不给线型、只给红色圆点

plt.xlabel('学生姓名')
plt.ylabel('主观题成绩')
plt.xticks(range(0, 5))
plt.yticks(range(34, 46))

for a, b in zip(x, y):
    plt.text(a, b + 0.5, '%.1f' % b, ha='center', va='bottom', fontsize=11)

plt.show()` }
      ]
    },

    /* ---------- 9. 14.3.2 柱形图 ---------- */
    {
      id: 'bar',
      title: '14.3.2 绘制柱形图',
      eyebrow: '第 14 章',
      lead: '柱形图用 bar(x, height, width, color) 绘制，适合比较不同类别的大小。多个系列并排就是「多柱形图」。',
      blocks: [
        { type: 'table', head: ['参数', '含义', '默认值'], rows: [
          ['<code>x</code>', 'x 轴上的类别位置', '—'],
          ['<code>height</code>', '柱子的高度，即 y 轴数据', '—'],
          ['<code>width</code>', '柱宽', '<code>0.8</code>'],
          ['<code>color</code>', '柱子的填充色', '—']
        ]},
        { type: 'h2', text: '（1）基本柱形图' },
        { type: 'code', name: 'ex14_9.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')[:5]
x = df['姓名']
y = df['主观题']

plt.bar(x, y, width=0.5, align='center', color='b')

plt.xlabel('学生姓名')
plt.ylabel('主观题成绩')
plt.title('学生主观题成绩', fontsize=18)

for a, b in zip(x, y):
    plt.text(a, b + 0.5, '%.1f' % b, ha='center', va='bottom', fontsize=11)

plt.legend(['主观题'], loc='best')
plt.show()` },
        { type: 'h2', text: '（2）多柱形图' },
        { type: 'p', html: '多柱形图的思路是：给两组柱子<strong>不同的 x 起点</strong>，一组从 0 开始、另一组从 0.3 开始，柱宽都取 0.3，它们就并排站开了。' },
        { type: 'code', name: 'ex14_10.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')[:5]
x1 = [0, 1, 2, 3, 4]                 # 主观题的柱子位置
x2 = [0.3, 1.3, 2.3, 3.3, 4.3]       # 客观题的柱子位置（整体右移 0.3）
y1 = df['主观题']
y2 = df['客观题']
name = ['孙同学', '江同学', '张同学', '汪同学', '吴同学']

plt.xticks(range(0, 5), name)        # 用姓名替换刻度数字
width = 0.3
plt.bar(x1, y1, width=0.3, color='orange')
plt.bar(x2, y2, width=0.3, color='blue')

plt.xlabel('学生姓名')
plt.ylabel('主客观题成绩')
plt.title('学生主客观题成绩', fontsize=18)

for a, b in zip(x1, y1):
    plt.text(a, b + 0.5, '%.1f' % b, ha='center', va='bottom', fontsize=9)
for a, b in zip(x2, y2):
    plt.text(a, b + 0.5, '%.1f' % b, ha='center', va='bottom', fontsize=9)

plt.legend(['主观题', '客观题'], loc='best')
plt.show()` },
        { type: 'tip', kind: 'warn', title: '原 PPT 这里有个小 bug', body: 'PPT 第二个循环写的是 <code>plt.text(a + width, ...)</code>，但 <code>x2</code> 已经整体右移过 0.3 了，再加一次就变成右移 0.6，数字会跑到柱子右边。本课件已改为直接写 <code>a</code>。' }
      ]
    },

    /* ---------- 10. 14.3.3 直方图 ---------- */
    {
      id: 'hist',
      title: '14.3.3 绘制直方图',
      eyebrow: '第 14 章',
      lead: '直方图看的是「数据的分布」：横轴是数据区间，纵轴是落在该区间的个数。它和柱形图长得像，但含义完全不同——柱形图比类别，直方图看分布。',
      blocks: [
        { type: 'table', head: ['参数', '含义'], rows: [
          ['<code>x</code>', '要统计的数据集（一列原始数据，不是频数）'],
          ['<code>bins</code>', '区间划分：给整数 = 分成几段；给列表 = 自定义每段的边界'],
          ['<code>facecolor</code> / <code>edgecolor</code>', '柱子填充色 / 边框色']
        ]},
        { type: 'code', name: 'ex14_11.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv')            # 这里用全部 14 人，不是前 5 个
x = df['主观题']

# bins=[30,40,50] 表示分成 [30,40) 和 [40,50) 两段
plt.hist(x, bins=[30, 40, 50], facecolor='blue', edgecolor='red')

plt.xlabel('分数')
plt.ylabel('学生数量')
plt.title('学生主观题成绩分布直方图', fontsize=18)
plt.show()` },
        { type: 'tip', kind: 'info', title: 'bins 给整数和给列表的区别', body: '<code>bins=2</code> 会<strong>自动</strong>把数据范围切成 2 段（边界由数据的最小最大值决定）；<code>bins=[30,40,50]</code> 则是<strong>手动</strong>指定边界。想让分段和业务对齐（比如 30 分以下 / 30–40 / 40–50）就用列表。' }
      ]
    },

    /* ---------- 11. 14.3.4 饼形图 ---------- */
    {
      id: 'pie',
      title: '14.3.4 绘制饼形图',
      eyebrow: '第 14 章',
      lead: '饼形图显示「各部分占整体的比例」。所有扇形的比例加起来是 100%，所以它只适合展示一个整体被拆开的情况。',
      blocks: [
        { type: 'table', head: ['参数', '含义'], rows: [
          ['<code>labels</code>', '每个扇形的标签'],
          ['<code>autopct</code>', '百分比格式，<code>\'%.1f%%\'</code> 表示保留 1 位小数（注意两个 <code>%</code>）'],
          ['<code>shadow</code>', '是否加阴影，默认 <code>False</code>'],
          ['<code>startangle</code>', '第一个扇形从哪个角度开始（90 = 从正上方开始）'],
          ['<code>radius</code>', '半径，越大饼越大'],
          ['<code>explode</code>', '把某个扇形「炸」出来，元组里每个数对应一个扇形'],
          ['<code>pctdistance</code> / <code>labeldistance</code>', '百分比文字 / 标签文字离圆心的距离']
        ]},
        { type: 'widget', widget: 'pievis', title: '交互演示：饼图的 explode 与 shadow', sub: '拖动分离距离、切换阴影和起始角度' },
        { type: 'h2', text: '（1）基础饼形图' },
        { type: 'code', name: 'ex14_12.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv', usecols=['班级', '主观题'])
df = df.groupby(by='班级', as_index=False).mean(numeric_only=True)
x = df['班级']
y = df['主观题']

plt.pie(y,                              # 绘图数据
        labels=x,                       # 每个扇形的标签
        labeldistance=1.03,             # 标签离圆心的距离
        autopct='%.1f%%',               # 百分比保留 1 位小数
        startangle=90,                  # 从正上方开始
        radius=0.5,                     # 半径
        center=(0.2, 0.2),              # 圆心位置
        textprops={'fontsize': 11, 'color': 'k'},
        pctdistance=0.6)                # 百分比离圆心的距离

plt.axis('equal')                       # 关键：保证是正圆，不是椭圆
plt.title('各班级主观题占比情况分析')
plt.show()` },
        { type: 'tip', kind: 'warn', title: '为什么一定要 plt.axis(\'equal\')', body: '不写这一行，饼图会被画布的长宽比<strong>拉成椭圆</strong>。这是饼图最常见的「翻车」点。另外 <code>autopct</code> 里的 <code>%%</code> 是转义，少写一个 <code>%</code> 会直接报格式错误。' },
        { type: 'h2', text: '（2）分裂饼形图' },
        { type: 'p', html: '<code>explode=(0, 0, 0, 0, 0.1)</code> 表示把<strong>第 5 个</strong>扇形向外拉开 0.1 的距离。想突出哪个就把哪个位置改成非 0。' },
        { type: 'code', name: 'ex14_13.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv', usecols=['班级', '主观题'])
df = df.groupby(by='班级', as_index=False).mean(numeric_only=True)
x = df['班级']
y = df['主观题']

plt.pie(y,
        labels=x,
        labeldistance=1.03,
        autopct='%.1f%%',
        startangle=90,
        radius=0.5,
        center=(0.2, 0.2),
        textprops={'fontsize': 11, 'color': 'k'},
        pctdistance=0.6,
        explode=(0, 0, 0, 0, 0.1),   # 只把第 5 个扇形分离出来
        shadow=True)                 # 顺便加上阴影

plt.axis('equal')
plt.title('各班级主观题占比情况分析')
plt.show()` }
      ]
    },

    /* ---------- 12. 14.3.5 面积图 ---------- */
    {
      id: 'area',
      title: '14.3.5 绘制面积图',
      eyebrow: '第 14 章',
      lead: '面积图用 stackplot() 绘制，本质是「折线 + 线下填充」。它可以一次传入多个 y 数据，形成堆叠面积图。',
      blocks: [
        { type: 'p', html: '<code>stackplot(x, y1, y2, ...)</code>：传一个 y 就是标准面积图，传多个 y 就是<strong>堆叠</strong>面积图——后一条线会叠在前一条上面，总高度等于各条之和。' },
        { type: 'h2', text: '（1）标准面积图' },
        { type: 'code', name: 'ex14_14.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv', usecols=['姓名', '主观题'])[:5]
x = df['姓名']
y = df['主观题']

plt.stackplot(x, y)
plt.title('前5个学生主观题得分情况')
plt.show()` },
        { type: 'h2', text: '（2）堆叠面积图' },
        { type: 'code', name: 'ex14_15.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv', usecols=['姓名', '客观题', '主观题'])[:5]
x = df['姓名']
y1 = df['主观题']
y2 = df['客观题']

# 传两个 y，就自动堆叠；colors 按顺序对应两条
plt.stackplot(x, y1, y2, colors=['#6d904f', '#fc4f30'])
plt.title('前5个学生主客观题得分情况')
plt.legend(['客观题', '主观题'], loc='best')
plt.show()` },
        { type: 'tip', kind: 'warn', title: '堆叠面积图读图要点', body: '堆叠之后，<strong>上面那条线的高度不是它自己的值，而是「它 + 下面所有层」的累计值</strong>。所以只能看趋势和各层的相对厚度，不能直接读绝对值。要读绝对值请用普通折线图。' }
      ]
    },

    /* ---------- 13. 14.3.6 热力图 ---------- */
    {
      id: 'heatmap',
      title: '14.3.6 绘制热力图',
      eyebrow: '第 14 章',
      lead: '热力图把二维表格的每个数值映射成一块颜色，用颜色的深浅表达数值高低，特别适合「行列都不多、想一眼看出哪块最突出」的场景。',
      blocks: [
        { type: 'p', html: '<code>imshow(数据)</code> 直接把二维数据画成色块，<code>colorbar()</code> 在旁边加上颜色刻度条。x/y 轴上的刻度默认是 0、1、2…，要用 <code>xticks</code> / <code>yticks</code> 换成真实标签。' },
        { type: 'code', name: 'ex14_16.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv', usecols=['姓名', '客观题', '主观题'])[:5]
name = df['姓名']
data = df.loc[:, ['客观题', '主观题']]     # 只保留两列数值

plt.imshow(data)
plt.xticks(range(0, 2), ['客观题', '主观题'])   # 列标签
plt.yticks(range(0, 5), name)                  # 行标签（5 个姓名）
plt.colorbar()                                 # 显示右侧颜色条
plt.title('前5个学生主客观题得分情况')
plt.show()` },
        { type: 'tip', kind: 'info', title: '颜色深浅代表什么', body: '默认色图（viridis）里，<strong>越亮（偏黄）数值越大，越暗（偏紫）数值越小</strong>。右侧 <code>colorbar</code> 就是图例。想让「红高蓝低」符合直觉，可以加 <code>cmap=\'Reds\'</code> 或 <code>cmap=\'coolwarm\'</code>。' }
      ]
    },

    /* ---------- 14. 14.3.7 箱形图 ---------- */
    {
      id: 'boxplot',
      title: '14.3.7 绘制箱形图',
      eyebrow: '第 14 章',
      lead: '箱形图用五个数概括一组数据：最小值、下四分位数、中位数、上四分位数、最大值。它的最大优点是不受异常值影响，也是识别异常值最常用的工具。',
      blocks: [
        { type: 'widget', widget: 'boxvis', title: '交互演示：箱形图解剖与异常值判定', sub: '切换 1.5 倍 / 3 倍四分位差，看哪些点被判为异常' },
        { type: 'table', head: ['参数', '含义'], rows: [
          ['<code>whis</code>', '须的长度，以四分位差 IQR 为单位，默认 <code>1.5</code>'],
          ['<code>widths</code>', '箱子的宽度'],
          ['<code>patch_artist</code>', '<code>True</code> 才允许给箱子填色'],
          ['<code>showmeans</code>', '是否显示均值（默认显示的是中位数）'],
          ['<code>boxprops</code> / <code>medianprops</code> / <code>meanprops</code> / <code>flierprops</code>', '分别设置箱子 / 中位线 / 均值点 / 异常点的样式'],
          ['<code>labels</code>', 'x 轴刻度文字，给 <code>[\'\']</code> 可以去掉']
        ]},
        { type: 'code', name: 'ex14_17.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cjyc.csv', usecols=['姓名', '客观题'])
x = df['客观题']

plt.boxplot(x,
            whis=1.5,            # 1.5 倍四分位差
            widths=0.2,          # 箱子宽度
            patch_artist=True,   # 允许填充颜色
            showmeans=True,      # 显示均值
            boxprops={'facecolor': 'Blue'},
            flierprops={'markerfacecolor': 'red', 'markeredgecolor': 'red', 'markersize': 5},
            meanprops={'marker': '>', 'markerfacecolor': 'green', 'markersize': 6},
            medianprops={'linestyle': '-.', 'color': 'orange'},
            labels=[''])         # 去掉 x 轴刻度值
plt.show()

# 用同样的规则手动算出异常值，验证箱形图上那几个红点
Q1 = df['客观题'].quantile(q=0.25)
Q3 = df['客观题'].quantile(q=0.75)
low_limit = Q1 - 1.5 * (Q3 - Q1)
up_limit = Q3 + 1.5 * (Q3 - Q1)

val = df['客观题'][(df['客观题'] > up_limit) | (df['客观题'] < low_limit)]
print('异常值如下：')
print(val)`,
          expected: '异常值如下：\n6     12\n11    55\nName: 客观题, dtype: int64' },
        { type: 'tip', kind: 'info', title: '箱形图上的四种点', body: '橙色点画线 = <strong>中位数</strong>；绿色 <code>&gt;</code> = <strong>均值</strong>；上下两条横线（须）= <strong>正常范围</strong>的边界；红色圆点 = 超出须的<strong>异常值</strong>。均值和中位数离得越远，说明数据越偏斜。<br>输出里的 <code>6</code> 和 <code>11</code> 是<strong>行号</strong>（从 0 开始数），分别对应赵同学（12 分）和冯同学（55 分）。' }
      ]
    },

    /* ---------- 15. 14.3.8 3D 图 ---------- */
    {
      id: 'plot3d',
      title: '14.3.8 绘制 3D 图',
      eyebrow: '第 14 章',
      lead: '三维图能同时展示三个维度的关系。用法上的关键差别是：先创建一张「3D 坐标系」，再调用它的方法（ax.bar3d / ax.scatter），而不是 plt.bar3d。',
      blocks: [
        { type: 'p', html: '绘制三维图的三步：<br>① <code>import mpl_toolkits.mplot3d</code>（注册 3D 投影）；<br>② <code>ax = plt.subplot(projection=\'3d\')</code> 创建 3D 坐标系；<br>③ 用 <code>ax.bar3d()</code> / <code>ax.scatter()</code> / <code>ax.plot_surface()</code> 画图。' },
        { type: 'table', head: ['方法', '图形', '关键参数'], rows: [
          ['<code>ax.bar3d(x, y, z, dx, dy, dz)</code>', '三维柱状图', '<code>x,y,z</code> 柱底坐标；<code>dx,dy,dz</code> 三个方向的跨度'],
          ['<code>ax.scatter(xs, ys, zs)</code>', '三维散点图', '<code>s</code> 点大小、<code>c</code> 颜色'],
          ['<code>ax.plot_surface(X, Y, Z)</code>', '三维曲面', '需要网格化的 X、Y、Z']
        ]},
        { type: 'h2', text: '（1）3D 柱形图' },
        { type: 'code', name: 'ex14_18.py', stdCode:
`import pandas as pd
import matplotlib.pyplot as plt
import mpl_toolkits.mplot3d          # 注册 3D 投影

plt.rcParams['font.sans-serif'] = ['SimHei']

df = pd.read_csv('cj.csv', usecols=['性别', '客观题', '主观题'])
# 按性别求均值，并用 reindex 固定顺序为 男、女
df = df.groupby(by='性别').mean(numeric_only=True).reindex(['男', '女'])

ax = plt.subplot(projection='3d')   # 创建三维坐标系

# x 轴 = 性别（0 男、1 女），y 轴 = 题型（0 客观题、1 主观题），z 轴 = 分数
ax.bar3d([0, 1], [0, 0], [0, 0], 0.3, 0.3, df['客观题'].values, color='r')   # 客观题
ax.bar3d([0, 1], [1, 1], [0, 0], 0.3, 0.3, df['主观题'].values, color='b')   # 主观题

# 刻度标在柱子的中心（柱底 + 跨度的一半）
ax.set_xticks([0.15, 1.15])
ax.set_xticklabels(['男', '女'])
ax.set_yticks([0.15, 1.15])
ax.set_yticklabels(['客观题', '主观题'])
ax.set_zlabel('成绩')
plt.show()` },
        { type: 'tip', kind: 'warn', title: '原 PPT 这段代码的坐标对错了', body: 'PPT 里写的是 <code>ax.bar3d([0]*2, range(2), ...)</code> 配 <code>df[\'客观题\'].values</code>，等于把「女生的客观题」画在了「男生」那一列上，四根柱子的含义全错位。本课件已改成<strong>先固定 x=性别、y=题型，再分别传入客观题 / 主观题两组高度</strong>，四根柱子才真正对应（男·客观、女·客观、男·主观、女·主观）。' },
        { type: 'h2', text: '（2）三维散点图' },
        { type: 'code', name: 'ex14_19.py', stdCode:
`import numpy as np
import matplotlib.pyplot as plt
import mpl_toolkits.mplot3d

np.random.seed(14)                  # 固定随机种子，保证每次结果一样

x = np.random.randint(0, 50, 10)
y = np.random.randint(0, 50, 10)
z = np.random.randint(0, 50, 10)

ax = plt.subplot(projection='3d')
ax.scatter(x, y, z, c='r', marker='*', s=180, linewidth=2, edgecolor='b')

ax.set_xlabel('X')
ax.set_ylabel('Y')
ax.set_zlabel('Z')
ax.set_title('三维散点图', fontsize=18)
plt.show()` },
        { type: 'tip', kind: 'warn', title: '两个容易踩的坑', body: '① 忘了 <code>import mpl_toolkits.mplot3d</code>，<code>projection=\'3d\'</code> 会报 <code>ValueError: Unknown projection \'3d\'</code>；② 三维图的坐标轴是用 <code>ax.set_zlabel()</code> 而不是 <code>plt.zlabel()</code>——<code>plt</code> 根本没有 zlabel 这个函数。' }
      ]
    },

    /* ---------- 16. 14.3.9 多个子图表 ---------- */
    {
      id: 'subplots',
      title: '14.3.9 绘制多个子图表',
      eyebrow: '第 14 章',
      lead: 'subplot(m, n, k) 把画布切成 m 行 n 列，然后在第 k 个格子里画图。编号规则是「从左到右、从上到下」。',
      blocks: [
        { type: 'widget', widget: 'subplotvis', title: '交互演示：subplot 的位置编号', sub: '点格子看编号，切 2×1 / 2×2 对比' },
        { type: 'table', head: ['写法', '含义'], rows: [
          ['<code>subplot(2, 2, 1)</code>', '2 行 2 列，第 1 个（左上）'],
          ['<code>subplot(2, 2, 3)</code>', '2 行 2 列，第 3 个（左下）'],
          ['<code>subplot(2, 1, 1)</code>', '2 行 1 列，第 1 个（整个上半部分）'],
          ['<code>subplot(2, 2, 2)</code>', '2 行 2 列，第 2 个（右上）']
        ]},
        { type: 'tip', kind: 'info', title: '两个必须遵守的规则', body: '① <strong>每画一个子图都要调用一次 subplot()</strong>，它负责「切换当前坐标系」；② <strong>编号 k 不能超过 m×n</strong>。注意 <code>subplot(2,2,3)</code> 和 <code>subplot(2,1,1)</code> 不能混着用——一旦换了行列数，之前画的子图布局就被重新划分了。' },
        { type: 'p', html: '<strong>综合案例</strong>：某品牌汽车 6 个分公司 2023 年的销量与销售额如下，要求画 3 个子图（折线图、柱形图、面积图）。' },
        { type: 'table', head: ['月份', '分公司', '销量（辆）', '销售额（亿元）'], rows: [
          ['1月', '北京', '84000', '2050'],
          ['2月', '上海', '65000', '1100'],
          ['3月', '广州', '60000', '1560'],
          ['4月', '深圳', '65000', '1680'],
          ['5月', '浙江', '49500', '1430'],
          ['6月', '山东', '39800', '1420']
        ]},
        { type: 'code', name: 'ex14_20.py', stdCode:
`import numpy as np
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['SimHei']

x_month = np.array(['1月', '2月', '3月', '4月', '5月', '6月'])
y_sales = np.array([2050, 1100, 1560, 1680, 1430, 1420])
x_citys = np.array(['北京', '上海', '广州', '深圳', '浙江', '山东'])
y_salecount = np.array([84000, 65000, 60000, 65000, 49500, 39800])

fig = plt.figure(figsize=(7, 7))

# 第 1 个子图：折线图（占上半部分，2 行 1 列的第 1 个）
plt.subplot(2, 1, 1)
plt.ylabel('销量(辆)')
plt.title('分公司某品牌汽车的销量')
plt.plot(x_citys, y_salecount, '--o')

# 第 2 个子图：柱形图（2 行 2 列的第 3 个 = 左下）
plt.subplot(2, 2, 3)
plt.ylabel('销售额(亿元)')
plt.title('2023年上半年某品牌汽车的销售额')
plt.bar(x_month, y_sales)

# 第 3 个子图：面积图（2 行 2 列的第 4 个 = 右下）
plt.subplot(2, 2, 4)
plt.title('分公司某品牌汽车的销量')
plt.stackplot(x_citys, y_salecount)

plt.show()` },
        { type: 'tip', kind: 'warn', title: '为什么这里能混用 2×1 和 2×2', body: '本例<strong>先</strong>用 <code>subplot(2,1,1)</code> 占满上半部分，<strong>再</strong>用 <code>subplot(2,2,3)</code> 和 <code>(2,2,4)</code> 占下半部分左右两格。顺序反了（先 2×2 再 2×1）会把前面画的图盖掉。这是 PPT 例子里刻意安排的顺序，值得注意。' }
      ]
    },

    /* ---------- 17. 14.4 图表的保存 ---------- */
    {
      id: 'savefig',
      title: '14.4 图表的保存',
      eyebrow: '第 14 章',
      lead: 'savefig() 把当前图形存成图片文件。它有一个非常关键的顺序要求：必须写在 plt.show() 之前。',
      blocks: [
        { type: 'p', html: '<code>plt.savefig(路径)</code>：扩展名决定格式（<code>.png</code> / <code>.jpg</code> / <code>.pdf</code> / <code>.svg</code>）。还可以用 <code>dpi=</code> 提高清晰度、<code>bbox_inches=\'tight\'</code> 去掉多余白边。' },
        { type: 'code', name: 'ex14_21.py', stdCode:
`import matplotlib.pyplot as plt

# 第 1 个子图：折线图
plt.subplot(2, 2, 1)
plt.plot([1, 3, 5, 7, 9])

# 第 2 个子图：散点图
plt.subplot(2, 2, 2)
plt.plot([1, 2, 3, 4, 5], [2, 7, 9, 14, 19], 'r*')

# 第 3 个子图：饼形图
plt.subplot(2, 2, 3)
plt.pie([5, 3, 22, 50, 4, 7], autopct='%1.1f%%')

# 第 4 个子图：柱形图
plt.subplot(2, 2, 4)
plt.bar([1, 2, 3, 4, 5], [15, 25, 35, 45, 55])

plt.savefig('imag.png')     # 必须在 show() 之前
print('已保存 imag.png')
plt.show()`,
          expected: '已保存 imag.png' },
        { type: 'tip', kind: 'danger', title: '避坑：顺序反了会存出一张白图', body: '写成 <code>plt.show()</code> 在前、<code>plt.savefig()</code> 在后，存出来的图片是<strong>全白</strong>的。原因是 <code>show()</code> 之后当前图形已经被清空，<code>savefig()</code> 拿到的是一个空画布。这是考试和作业里最高频的错误。' },
        { type: 'tip', kind: 'info', title: '浏览器里存到哪了', body: '本课件运行在浏览器沙箱里，<code>imag.png</code> 存在<strong>虚拟文件系统</strong>中，不会真的出现在你的电脑桌面上。代码下方显示的图就是「保存后再展示」的效果。要真正落到本地，需要在本机 Python 环境运行这段代码。' }
      ]
    },

    /* ---------- 18. 本章小结 ---------- */
    {
      id: 'summary',
      title: '14.5 本章小结',
      eyebrow: '第 14 章',
      lead: '把本章的 API 按「画图 → 修饰 → 保存」串起来记，比死记参数表有效得多。',
      blocks: [
        { type: 'table', head: ['环节', '核心函数', '一句话记住'], rows: [
          ['画折线', '<code>plt.plot(x, y, format_string)</code>', '格式串 = 颜色 + 标记 + 线型'],
          ['画散点', '<code>plt.scatter(x, y)</code>', '能逐点设大小颜色'],
          ['画柱形', '<code>plt.bar(x, height, width)</code>', '比类别大小'],
          ['画直方', '<code>plt.hist(x, bins)</code>', '看数据分布'],
          ['画饼图', '<code>plt.pie(y, labels, autopct)</code>', '看占比，记得 axis(\'equal\')'],
          ['画面积', '<code>plt.stackplot(x, y1, y2)</code>', '多个 y 自动堆叠'],
          ['画热力', '<code>plt.imshow(data)</code>', '二维数值 → 颜色'],
          ['画箱形', '<code>plt.boxplot(x)</code>', '五数概括 + 找异常值'],
          ['画 3D', '<code>ax.bar3d / ax.scatter</code>', '先 subplot(projection=\'3d\')'],
          ['画子图', '<code>plt.subplot(m, n, k)</code>', '每画一个都要调一次'],
          ['修饰', '<code>xlabel / ylabel / title / legend / grid / text / annotate</code>', '名字、图例、网格、标注'],
          ['保存', '<code>plt.savefig(path)</code>', '必须写在 show() 之前']
        ]},
        { type: 'flow', title: '本章完整流程：从数据到图片文件', viewBox: '0 0 560 470', maxWidth: 600, svg: `
          <defs><marker id="ar-sum" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#64748b"/></marker></defs>
          <ellipse cx="280" cy="28" rx="46" ry="20" fill="#16a34a"/>
          <text x="280" y="34" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">开始</text>
          <path d="M280,48 L280,76" stroke="#64748b" stroke-width="2" marker-end="url(#ar-sum)"/>
          <rect x="150" y="76" width="260" height="44" rx="6" fill="#f59e0b"/>
          <text x="280" y="103" text-anchor="middle" fill="#fff" font-size="13">读入数据 read_csv</text>
          <path d="M280,120 L280,148" stroke="#64748b" stroke-width="2" marker-end="url(#ar-sum)"/>
          <rect x="130" y="148" width="300" height="44" rx="6" fill="#306898"/>
          <text x="280" y="175" text-anchor="middle" fill="#fff" font-size="13">plt.figure() 建画布</text>
          <path d="M280,192 L280,220" stroke="#64748b" stroke-width="2" marker-end="url(#ar-sum)"/>
          <rect x="110" y="220" width="340" height="44" rx="6" fill="#306898"/>
          <text x="280" y="247" text-anchor="middle" fill="#fff" font-size="13">选绘图函数：plot / bar / pie / …</text>
          <path d="M280,264 L280,292" stroke="#64748b" stroke-width="2" marker-end="url(#ar-sum)"/>
          <rect x="110" y="292" width="340" height="44" rx="6" fill="#306898"/>
          <text x="280" y="319" text-anchor="middle" fill="#fff" font-size="13">修饰：标题 / 图例 / 坐标轴 / 标注</text>
          <path d="M280,336 L280,364" stroke="#64748b" stroke-width="2" marker-end="url(#ar-sum)"/>
          <rect x="130" y="364" width="300" height="44" rx="6" fill="#306898"/>
          <text x="280" y="391" text-anchor="middle" fill="#fff" font-size="13">plt.savefig() 保存</text>
          <path d="M280,408 L280,424" stroke="#64748b" stroke-width="2" marker-end="url(#ar-sum)"/>
          <ellipse cx="280" cy="444" rx="46" ry="20" fill="#dc2626"/>
          <text x="280" y="450" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">结束</text>
        ` }
      ]
    },

    /* ---------- 19. 练习题 ---------- */
    {
      id: 'exercises',
      title: '第 14 章 练习题',
      eyebrow: '第 14 章',
      lead: '共 19 题：9 道选择、5 道填空、5 道编程。选择题与填空题点选项即时判分；编程题会真的运行你的代码并比对输出。',
      isExercise: true,
      blocks: []
    }
  ];
  /* =========================================================
   * 4. 区块渲染器
   * ========================================================= */
  const renderers = {
    h2: (b) => `<h3 class="sub-title">${b.text}</h3>`,
    h3: (b) => `<h4 class="sub-title-3">${b.text}</h4>`,
    p: (b) => `<p class="para">${b.html}</p>`,
    note: (b) => `<div class="note">${b.html}</div>`,
    tip: (b) => {
      const label = { info: '提示', warn: '注意', danger: '避坑', success: '建议' }[b.kind] || '提示';
      return `<div class="tip tip-${b.kind}">
        <div class="tip-title">${label}：${b.title || ''}</div>
        <div>${b.body}</div>
      </div>`;
    },
    cards: (b) => {
      const items = b.items.map(it => `
        <div class="card">
          <div class="card-icon">${it.icon || '◆'}</div>
          <div class="card-title">${it.title}</div>
          <div class="card-desc">${it.desc}</div>
        </div>`).join('');
      return `<div class="cards">${items}</div>`;
    },
    ul: (b) => `<ul>${b.items.map(i => `<li>${i}</li>`).join('')}</ul>`,
    ol: (b) => `<ol>${b.items.map(i => `<li>${i}</li>`).join('')}</ol>`,
    table: (b) => {
      const head = b.head.map(h => `<th>${h}</th>`).join('');
      const rows = b.rows.map(r =>
        `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    },
    code: (b) => renderCodeBlock(b),
    flow: (b) => renderFlow(b),
    widget: (b) => renderWidget(b),
    divider: () => `<hr style="border:none;border-top:1px dashed var(--border);margin:24px 0;">`
  };

  function renderBlocks(blocks) {
    return blocks.map(b => {
      const r = renderers[b.type];
      if (!r) return '';
      return r(b);
    }).join('');
  }

  /* =========================================================
   * 5. 代码块组件（可编辑、可运行）
   * ========================================================= */
  let codeBlockSeq = 0;
  function renderCodeBlock(b) {
    const id = `code-${++codeBlockSeq}`;
    const filesAttr = (b.files != null) ? ` data-files="${esc(JSON.stringify(b.files))}"` : '';
    const rows = Math.min(b.stdCode.split('\n').length + 1, 40);
    const refBadge = b.refOnly
      ? `<span class="code-badge" title="${esc(b.refNote || '')}">参考代码 · 需本机运行</span>`
      : '';
    return `
      <div class="code-block${b.refOnly ? ' is-ref' : ''}" data-code-id="${id}"${filesAttr}>
        <div class="code-head">
          <span class="code-name">${b.name || 'untitled.py'}</span>
          ${refBadge}
          <div class="code-actions">
            ${b.refOnly ? '' : '<button class="btn btn-ghost btn-reset" title="恢复原始代码">↺ 重置</button>'}
            ${b.refOnly ? '' : '<button class="btn btn-primary btn-run" title="运行这段代码">▶ 运行</button>'}
          </div>
        </div>
        ${b.refOnly ? `<div class="code-refnote">${esc(b.refNote || '')}</div>` : ''}
        <textarea class="code-textarea" spellcheck="false" rows="${rows}"${b.refOnly ? ' readonly' : ''}>${esc(b.stdCode)}</textarea>
        <div class="code-output"></div>
        ${b.expected ? `<div class="expected"><strong>预期输出：</strong>${esc(b.expected)}</div>` : ''}
      </div>`;
  }

  /* =========================================================
   * 5b. 流程图组件（可折叠）
   * ========================================================= */
  let flowSeq = 0;
  function renderFlow(b) {
    const id = `flow-${++flowSeq}`;
    const collapsed = !!b.collapsed;
    return `
      <div class="flow-wrap${collapsed ? ' is-collapsed' : ''}" data-flow-id="${id}">
        <div class="flow-head" data-flow-toggle="${id}">
          <span class="flow-title">${b.title || '流程图'}</span>
          <span class="flow-toggle"><span class="flow-arrow">▼</span> 点击${collapsed ? '展开' : '收起'}</span>
        </div>
        <div class="flow-body">
          <svg class="flow-svg" viewBox="${b.viewBox || '0 0 560 400'}" width="100%" style="max-width:${b.maxWidth || 620}px;height:auto;display:block;margin:0 auto;">
            ${b.svg}
          </svg>
        </div>
        <div class="flow-legend">
          <span><i class="lg-start"></i>开始/结束</span>
          <span><i class="lg-proc"></i>处理步骤</span>
          <span><i class="lg-io"></i>输入/输出</span>
          <span><i class="lg-dec"></i>判断</span>
        </div>
      </div>`;
  }

  function attachFlowEvents(root) {
    $$('.flow-wrap', root).forEach(wrap => {
      const head = $('.flow-head', wrap);
      const toggle = $('.flow-toggle', wrap);
      if (!head || head.dataset.bound) return;
      head.dataset.bound = '1';
      head.addEventListener('click', () => {
        const collapsed = wrap.classList.toggle('is-collapsed');
        if (toggle) {
          toggle.innerHTML = `<span class="flow-arrow">▼</span> 点击${collapsed ? '展开' : '收起'}`;
        }
      });
    });
  }

  /* =========================================================
   * 6. 交互演示组件
   * ========================================================= */
  function renderWidget(b) {
    const w = WIDGETS[b.widget];
    if (!w) return '';
    return `
      <div class="widget" data-widget="${b.widget}">
        <div class="widget-head">
          <span class="widget-badge">交互演示</span>
          <span class="widget-title">${b.title || ''}</span>
          ${b.sub ? `<span class="widget-sub">${b.sub}</span>` : ''}
        </div>
        <div class="widget-body">${w.html(b)}</div>
      </div>`;
  }

  /* ---------- matplotlib 配色 / 线型 ---------- */
  const MC = {
    b: '#0000ff', g: '#008000', r: '#ff0000', m: '#ff00ff',
    c: '#00bcd4', y: '#d4a900', k: '#000000', w: '#ffffff'
  };
  const MDASH = { '-': 'none', '--': '8 6', '-.': '10 4 2 4', ':': '2 5' };

  /* 一个点的标记形状 */
  function markerSvg(kind, x, y, color, fill, size) {
    const r = size || 5;
    switch (kind) {
      case 'o': return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${color}" stroke-width="2"/>`;
      case 's': return `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" fill="${fill}" stroke="${color}" stroke-width="2"/>`;
      case '^': return `<polygon points="${x},${y - r - 1} ${x + r + 1},${y + r} ${x - r - 1},${y + r}" fill="${fill}" stroke="${color}" stroke-width="2"/>`;
      case '*': return `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="16" fill="${color}">★</text>`;
      case 'p': return `<polygon points="${x},${y - r - 2} ${x + r + 1},${y - r * 0.3} ${x + r * 0.7},${y + r + 1} ${x - r * 0.7},${y + r + 1} ${x - r - 1},${y - r * 0.3}" fill="${fill}" stroke="${color}" stroke-width="2"/>`;
      case '<': return `<polygon points="${x - r - 1},${y} ${x + r},${y - r - 1} ${x + r},${y + r + 1}" fill="${fill}" stroke="${color}" stroke-width="2"/>`;
      case 'none': return '';
      default: return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${color}" stroke-width="2"/>`;
    }
  }

  /* 通用坐标框 */
  function axesFrame(w, h) {
    return `
      <line x1="34" y1="${h - 30}" x2="${w - 12}" y2="${h - 30}" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="34" y1="14" x2="34" y2="${h - 30}" stroke="#94a3b8" stroke-width="1.5"/>
      <polygon points="${w - 12},${h - 30} ${w - 20},${h - 34} ${w - 20},${h - 26}" fill="#94a3b8"/>
      <polygon points="34,14 30,22 38,22" fill="#94a3b8"/>`;
  }

  const WIDGETS = {

    /* ---------- 1. format_string 三段式 ---------- */
    fmtvis: {
      html: () => `
        <div class="mpl-stage">
          <div class="mpl-stage-title">同一个 plot()，换 format_string 的三段</div>
          <svg class="mpl-svg" id="fmt-svg" viewBox="0 0 320 190"></svg>
        </div>
        <div class="mpl-row">
          <label>颜色 <select id="fmt-color">
            <option value="b">b 蓝</option><option value="g">g 绿</option>
            <option value="r">r 红</option><option value="m" selected>m 洋红</option>
            <option value="c">c 青</option><option value="y">y 黄</option>
            <option value="k">k 黑</option>
          </select></label>
          <label>线型 <select id="fmt-ls">
            <option value="-">- 实线</option><option value="--">-- 双画线</option>
            <option value="-." selected>-. 点画线</option><option value=":">: 虚线</option>
          </select></label>
          <label>标记 <select id="fmt-mk">
            <option value="o" selected>o 圆</option><option value="s">s 方块</option>
            <option value="^">^ 三角</option><option value="*">* 星号</option>
            <option value="p">p 五边形</option><option value="&lt;">&lt; 左三角</option>
            <option value="none">不画标记</option>
          </select></label>
          <label>mfc <select id="fmt-mfc">
            <option value="#ffffff">w 白色（空心）</option>
            <option value="same">与线同色（实心）</option>
          </select></label>
        </div>
        <div class="mpl-pre" id="fmt-code"></div>`,
      init: (root) => {
        const svg = $('#fmt-svg', root);
        const code = $('#fmt-code', root);
        const draw = () => {
          const col = $('#fmt-color', root).value;
          const ls = $('#fmt-ls', root).value;
          const mk = $('#fmt-mk', root).value;
          const mfcSel = $('#fmt-mfc', root).value;
          const stroke = MC[col];
          const fill = mfcSel === 'same' ? stroke : mfcSel;
          const xs = [52, 96, 140, 184, 228, 272];
          const vs = [2, 4, 3, 5, 4, 6];
          const ys = vs.map(v => 160 - (v / 6.5) * 130);
          const pts = xs.map((x, i) => `${x},${ys[i]}`).join(' ');
          const marks = mk === 'none' ? '' : xs.map((x, i) => markerSvg(mk, x, ys[i], stroke, fill, 5)).join('');
          svg.innerHTML = axesFrame(320, 190)
            + `<polyline points="${pts}" fill="none" stroke="${stroke}" stroke-width="2.4"
                 stroke-dasharray="${MDASH[ls]}" stroke-linejoin="round"/>`
            + marks;
          code.textContent = `plt.plot(x, y, color='${col}', linestyle='${ls}', marker='${mk === 'none' ? 'None' : mk}'`
            + (mfcSel === 'same' ? ')' : `, mfc='w')`);
        };
        ['fmt-color', 'fmt-ls', 'fmt-mk', 'fmt-mfc'].forEach(id => {
          $('#' + id, root).addEventListener('change', draw);
        });
        draw();
      }
    },

    /* ---------- 2. 画布 figsize ---------- */
    canvasvis: {
      html: () => `
        <div class="mpl-canvas-wrap">
          <div class="mpl-canvas" id="cv-box">600 × 400</div>
        </div>
        <div class="mpl-row">
          <label>宽 <input type="range" id="cv-w" min="2" max="10" step="0.5" value="6"><span class="mpl-val" id="cv-wv">6</span> 英寸</label>
          <label>高 <input type="range" id="cv-h" min="2" max="10" step="0.5" value="4"><span class="mpl-val" id="cv-hv">4</span> 英寸</label>
          <label>背景 <select id="cv-c">
            <option value="#ffffff">白（默认）</option>
            <option value="#ff0000">red</option>
            <option value="#eef5ff">浅蓝</option>
            <option value="#e8f7ec">浅绿</option>
            <option value="#fff4c2">浅黄</option>
          </select></label>
        </div>
        <div class="mpl-pre" id="cv-code"></div>
        <div class="mpl-out" id="cv-out"></div>`,
      init: (root) => {
        const box = $('#cv-box', root);
        const out = $('#cv-out', root);
        const code = $('#cv-code', root);
        const draw = () => {
          const w = parseFloat($('#cv-w', root).value);
          const h = parseFloat($('#cv-h', root).value);
          const c = $('#cv-c', root).value;
          $('#cv-wv', root).textContent = w;
          $('#cv-hv', root).textContent = h;
          const scale = Math.min(300 / w, 210 / h);
          box.style.width = (w * scale) + 'px';
          box.style.height = (h * scale) + 'px';
          box.style.background = c;
          box.style.color = (c === '#ff0000') ? '#fff' : '#334155';
          box.textContent = `${w * 100} × ${h * 100}`;
          code.textContent = `plt.figure(figsize=(${w}, ${h}), facecolor='${c}')`;
          out.innerHTML = `宽高比 = <strong>${w} : ${h}</strong>，默认 100 dpi 下实际像素约 <strong>${w * 100} × ${h * 100}</strong>。`
            + (w === h ? ' 宽高相等 → 正方形画布。' : (w > h ? ' 宽大于高 → 横向画布，适合折线 / 柱形。' : ' 高大于宽 → 纵向画布，适合多子图上下排列。'));
        };
        ['cv-w', 'cv-h', 'cv-c'].forEach(id => $('#' + id, root).addEventListener('input', draw));
        $('#cv-c', root).addEventListener('change', draw);
        draw();
      }
    },

    /* ---------- 3. 同一份数据换图表 ---------- */
    charttype: {
      html: () => `
        <div class="mpl-btns" id="ct-btns">
          <button data-t="line" class="is-on">折线图 plot</button>
          <button data-t="bar">柱形图 bar</button>
          <button data-t="pie">饼形图 pie</button>
          <button data-t="area">面积图 stackplot</button>
          <button data-t="scatter">散点图 scatter</button>
        </div>
        <div class="mpl-stage" style="margin-top:12px;">
          <div class="mpl-stage-title">同一份数据：孙 43、江 45、张 44、汪 35、吴 42（主观题）</div>
          <svg class="mpl-svg" id="ct-svg" viewBox="0 0 340 220"></svg>
        </div>
        <div class="mpl-out" id="ct-out"></div>`,
      init: (root) => {
        const svg = $('#ct-svg', root);
        const out = $('#ct-out', root);
        const names = ['孙', '江', '张', '汪', '吴'];
        const vals = [43, 45, 44, 35, 42];
        const COLORS = ['#306898', '#f59e0b', '#16a34a', '#7c3aed', '#dc2626'];

        const yOf = v => 190 - ((v - 30) / 20) * 160;
        const xOf = i => 62 + i * 56;

        function pieSvg() {
          const total = vals.reduce((a, b) => a + b, 0);
          let acc = -90, s = '';
          vals.forEach((v, i) => {
            const ang = v / total * 360;
            const a1 = acc * Math.PI / 180, a2 = (acc + ang) * Math.PI / 180;
            const cx = 170, cy = 110, r = 82;
            const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
            const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
            const large = ang > 180 ? 1 : 0;
            s += `<path d="M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z"
                    fill="${COLORS[i]}" stroke="#fff" stroke-width="1.5"/>`;
            const mid = (acc + ang / 2) * Math.PI / 180;
            s += `<text x="${(cx + r * 0.62 * Math.cos(mid)).toFixed(1)}" y="${(cy + r * 0.62 * Math.sin(mid)).toFixed(1)}"
                    text-anchor="middle" font-size="11" fill="#fff" font-weight="700">${(v / total * 100).toFixed(1)}%</text>`;
            acc += ang;
          });
          return s;
        }

        function render(t) {
          let s = '';
          if (t === 'line') {
            s = axesFrame(340, 220);
            vals.forEach((v, i) => { s += `<text x="${xOf(i)}" y="206" text-anchor="middle" font-size="11" fill="#64748b">${names[i]}</text>`; });
            s += `<polyline points="${vals.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ')}"
                    fill="none" stroke="#306898" stroke-width="2.4" stroke-linejoin="round"/>`;
            s += vals.map((v, i) => `<circle cx="${xOf(i)}" cy="${yOf(v)}" r="4.5" fill="#fff" stroke="#306898" stroke-width="2"/>`).join('');
          } else if (t === 'bar') {
            s = axesFrame(340, 220);
            vals.forEach((v, i) => {
              const x = xOf(i) - 18, y = yOf(v), hh = 190 - y;
              s += `<rect x="${x}" y="${y}" width="36" height="${hh}" fill="${COLORS[i]}" rx="2"/>`;
              s += `<text x="${xOf(i)}" y="206" text-anchor="middle" font-size="11" fill="#64748b">${names[i]}</text>`;
              s += `<text x="${xOf(i)}" y="${y - 5}" text-anchor="middle" font-size="10.5" fill="#475569">${v}</text>`;
            });
          } else if (t === 'pie') {
            s = pieSvg();
            vals.forEach((v, i) => {
              const a = (-90 + [0, 1, 2, 3, 4].slice(0, i).reduce((acc, k) => acc + vals[k] / vals.reduce((a, b) => a + b, 0) * 360, 0)) * Math.PI / 180;
              s += `<text x="${(170 + 104 * Math.cos(a)).toFixed(1)}" y="${(110 + 104 * Math.sin(a)).toFixed(1)}"
                      text-anchor="middle" font-size="11" fill="#334155">${names[i]}</text>`;
            });
          } else if (t === 'area') {
            s = axesFrame(340, 220);
            vals.forEach((v, i) => { s += `<text x="${xOf(i)}" y="206" text-anchor="middle" font-size="11" fill="#64748b">${names[i]}</text>`; });
            const pts = vals.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ');
            s += `<polygon points="62,190 ${pts} ${xOf(4)},190" fill="#306898" fill-opacity=".35" stroke="none"/>`;
            s += `<polyline points="${pts}" fill="none" stroke="#306898" stroke-width="2.4"/>`;
          } else {
            s = axesFrame(340, 220);
            vals.forEach((v, i) => { s += `<text x="${xOf(i)}" y="206" text-anchor="middle" font-size="11" fill="#64748b">${names[i]}</text>`; });
            s += vals.map((v, i) => `<circle cx="${xOf(i)}" cy="${yOf(v)}" r="6" fill="#dc2626" fill-opacity=".8"/>`).join('');
          }
          svg.innerHTML = s;
          const tips = {
            line: '折线图：<strong>点之间连了线</strong>，强调「趋势」和「顺序」。适合时间序列。',
            bar: '柱形图：<strong>用高度比大小</strong>，类别之间没有顺序关系。适合比较 5 个同学的成绩。',
            pie: '饼形图：<strong>用面积比占比</strong>。注意 5 个值很接近时，饼图其实很难看出差别——这是饼图的局限。',
            area: '面积图：<strong>折线 + 线下填充</strong>，视觉上更「重」，适合强调累计量。',
            scatter: '散点图：<strong>只画点、不连线</strong>，适合看分布和相关。这里因为 x 是类别，看起来像一排点。'
          };
          out.innerHTML = tips[t];
        }

        $('#ct-btns', root).addEventListener('click', (e) => {
          const btn = e.target.closest('button[data-t]');
          if (!btn) return;
          $$('#ct-btns button', root).forEach(b => b.classList.toggle('is-on', b === btn));
          render(btn.dataset.t);
        });
        render('line');
      }
    },

    /* ---------- 4. legend 的 loc ---------- */
    legendvis: {
      html: () => `
        <div class="mpl-2col">
          <div class="mpl-stage">
            <div class="mpl-stage-title">图例会跑到这里</div>
            <svg class="mpl-svg" id="lg-svg" viewBox="0 0 330 220"></svg>
          </div>
          <div>
            <div class="mpl-loc-grid" id="lg-grid">
              <button data-loc="upper left">upper left</button>
              <button data-loc="upper center">upper center</button>
              <button data-loc="upper right" class="is-on">upper right</button>
              <button data-loc="center left">center left</button>
              <button data-loc="center">center</button>
              <button data-loc="center right">center right</button>
              <button data-loc="lower left">lower left</button>
              <button data-loc="lower center">lower center</button>
              <button data-loc="lower right">lower right</button>
            </div>
            <div class="mpl-pre" id="lg-code"></div>
          </div>
        </div>
        <div class="mpl-out" id="lg-out"></div>`,
      init: (root) => {
        const svg = $('#lg-svg', root);
        const code = $('#lg-code', root);
        const out = $('#lg-out', root);
        const W = 330, H = 220, BW = 104, BH = 42, M = 8;

        const pos = (loc) => {
          let x, y;
          if (loc.includes('upper')) y = M;
          else if (loc.includes('lower')) y = H - BH - M;
          else y = (H - BH) / 2;
          if (loc.includes('left')) x = M;
          else if (loc.includes('right')) x = W - BW - M;
          else x = (W - BW) / 2;
          return { x, y };
        };

        const draw = (loc) => {
          const p = pos(loc);
          const xs = [46, 110, 174, 238, 300];
          const y1 = [150, 120, 132, 96, 108];
          const y2 = [168, 150, 158, 130, 142];
          svg.innerHTML = axesFrame(W, H)
            + `<polyline points="${xs.map((x, i) => `${x},${y1[i]}`).join(' ')}" fill="none" stroke="#dc2626" stroke-width="2.2"/>`
            + `<polyline points="${xs.map((x, i) => `${x},${y2[i]}`).join(' ')}" fill="none" stroke="#16a34a" stroke-width="2.2"/>`
            + `<rect x="${p.x}" y="${p.y}" width="${BW}" height="${BH}" rx="4" fill="#fff" stroke="#cbd5e1" stroke-width="1.2" opacity=".97"/>`
            + `<line x1="${p.x + 10}" y1="${p.y + 14}" x2="${p.x + 32}" y2="${p.y + 14}" stroke="#dc2626" stroke-width="2.4"/>`
            + `<text x="${p.x + 38}" y="${p.y + 18}" font-size="11" fill="#334155">主观题</text>`
            + `<line x1="${p.x + 10}" y1="${p.y + 30}" x2="${p.x + 32}" y2="${p.y + 30}" stroke="#16a34a" stroke-width="2.4"/>`
            + `<text x="${p.x + 38}" y="${p.y + 34}" font-size="11" fill="#334155">客观题</text>`;
          code.textContent = `plt.legend(['主观题', '客观题'], loc='${loc}')`;
          out.innerHTML = `<code>loc='${loc}'</code>：`
            + (loc === 'best' ? '自动挑最空的位置。'
              : `图例贴在坐标系的<strong>${loc.replace('upper', '上').replace('lower', '下').replace('center', '中间').replace('left', '左').replace('right', '右')}</strong>侧。`);
        };
        $('#lg-grid', root).addEventListener('click', (e) => {
          const btn = e.target.closest('button[data-loc]');
          if (!btn) return;
          $$('#lg-grid button', root).forEach(b => b.classList.toggle('is-on', b === btn));
          draw(btn.dataset.loc);
        });
        draw('upper right');
      }
    },

    /* ---------- 5. 饼图 explode / shadow ---------- */
    pievis: {
      html: () => `
        <div class="mpl-2col">
          <div class="mpl-stage">
            <div class="mpl-stage-title">各班级主观题平均分占比</div>
            <svg class="mpl-svg" id="pv-svg" viewBox="0 0 320 240"></svg>
          </div>
          <div>
            <div class="mpl-row">
              <label>分离 <input type="range" id="pv-ex" min="0" max="35" step="1" value="0"><span class="mpl-val" id="pv-exv">0</span></label>
            </div>
            <div class="mpl-row">
              <label>起始角 <select id="pv-sa">
                <option value="90" selected>90（正上方）</option>
                <option value="0">0（正右方）</option>
                <option value="180">180</option>
                <option value="270">270</option>
              </select></label>
              <label><input type="checkbox" id="pv-sh"> shadow 阴影</label>
            </div>
            <div class="mpl-pre" id="pv-code"></div>
          </div>
        </div>
        <div class="mpl-out" id="pv-out"></div>`,
      init: (root) => {
        const svg = $('#pv-svg', root);
        const code = $('#pv-code', root);
        const out = $('#pv-out', root);
        const COLORS = ['#306898', '#f59e0b', '#16a34a', '#7c3aed', '#dc2626'];

        const draw = () => {
          const ex = parseFloat($('#pv-ex', root).value) / 100;
          const sa = parseFloat($('#pv-sa', root).value);
          const sh = $('#pv-sh', root).checked;
          $('#pv-exv', root).textContent = ex.toFixed(2);
          const total = PIE_DATA.reduce((a, b) => a + b.v, 0);
          const cx = 150, cy = 116, r = 86;
          let acc = sa, s = '';
          PIE_DATA.forEach((d, i) => {
            const ang = d.v / total * 360;
            const a1 = -acc * Math.PI / 180, a2 = -(acc + ang) * Math.PI / 180;
            const mid = -(acc + ang / 2) * Math.PI / 180;
            const off = (i === 0 && ex > 0) ? ex * 100 : 0;
            const ox = off * Math.cos(mid), oy = off * Math.sin(mid);
            const x1 = cx + ox + r * Math.cos(a1), y1 = cy + oy + r * Math.sin(a1);
            const x2 = cx + ox + r * Math.cos(a2), y2 = cy + oy + r * Math.sin(a2);
            const large = ang > 180 ? 1 : 0;
            if (sh) {
              s += `<path d="M${cx + ox + 5},${cy + oy + 6} L${x1 + 5},${y1 + 6} A${r},${r} 0 ${large} 0 ${x2 + 5},${y2 + 6} Z"
                      fill="#000" opacity=".18"/>`;
            }
            s += `<path d="M${cx + ox},${cy + oy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large} 0 ${x2.toFixed(2)},${y2.toFixed(2)} Z"
                    fill="${COLORS[i]}" stroke="#fff" stroke-width="1.5"/>`;
            s += `<text x="${(cx + ox + r * 0.62 * Math.cos(mid)).toFixed(1)}" y="${(cy + oy + r * 0.62 * Math.sin(mid)).toFixed(1)}"
                    text-anchor="middle" font-size="11" fill="#fff" font-weight="700">${(d.v / total * 100).toFixed(1)}%</text>`;
            s += `<text x="${(cx + ox + (r + 20) * Math.cos(mid)).toFixed(1)}" y="${(cy + oy + (r + 20) * Math.sin(mid) + 4).toFixed(1)}"
                    text-anchor="middle" font-size="11.5" fill="#334155">${d.name}</text>`;
            acc += ang;
          });
          svg.innerHTML = s;
          const exArr = [0, 1, 2, 3, 4].map(i => (i === 0 ? ex.toFixed(1) : '0')).join(', ');
          code.textContent = `plt.pie(y, labels=x, autopct='%.1f%%', startangle=${sa},\n`
            + `        explode=(${exArr})${sh ? ', shadow=True' : ''})`;
          out.innerHTML = ex === 0
            ? '分离距离为 0 时，5 个扇形拼成一个完整的圆。'
            : `<code>explode=(0.${String(Math.round(ex * 100)).padStart(2, '0')}, 0, 0, 0, 0)</code> 把第 1 个扇形（1班）向外拉开了 <strong>${ex.toFixed(2)}</strong> 个半径的距离。`;
        };
        $('#pv-ex', root).addEventListener('input', draw);
        $('#pv-sa', root).addEventListener('change', draw);
        $('#pv-sh', root).addEventListener('change', draw);
        draw();
      }
    },

    /* ---------- 6. 箱形图解剖 ---------- */
    boxvis: {
      html: () => `
        <div class="mpl-2col">
          <div class="mpl-stage">
            <div class="mpl-stage-title">箱形图的五个数 + 异常值</div>
            <svg class="mpl-svg" id="bx-svg" viewBox="0 0 330 250"></svg>
          </div>
          <div>
            <div class="mpl-row">
              <label>whis <select id="bx-whis">
                <option value="1" >1.0</option>
                <option value="1.5" selected>1.5（默认）</option>
                <option value="3">3.0</option>
              </select></label>
            </div>
            <div class="mpl-legend" id="bx-legend"></div>
          </div>
        </div>
        <div class="mpl-out" id="bx-out"></div>`,
      init: (root) => {
        const svg = $('#bx-svg', root);
        const out = $('#bx-out', root);
        const legend = $('#bx-legend', root);
        const DATA = [43, 38, 45, 36, 40, 44, 12, 41, 39, 43, 37, 55, 35, 42].sort((a, b) => a - b);

        const quantile = (arr, q) => {
          const pos = q * (arr.length - 1);
          const lo = Math.floor(pos), hi = Math.ceil(pos);
          return arr[lo] + (pos - lo) * (arr[hi] - arr[lo]);
        };

        const draw = () => {
          const whis = parseFloat($('#bx-whis', root).value);
          const q1 = quantile(DATA, 0.25), q2 = quantile(DATA, 0.5), q3 = quantile(DATA, 0.75);
          const iqr = q3 - q1;
          const lowL = q1 - whis * iqr, upL = q3 + whis * iqr;
          const inside = DATA.filter(v => v >= lowL && v <= upL);
          const outliers = DATA.filter(v => v < lowL || v > upL);
          const wLow = Math.min.apply(null, inside), wUp = Math.max.apply(null, inside);
          const mean = DATA.reduce((a, b) => a + b, 0) / DATA.length;

          const yMin = 5, yMax = 75;
          const Y = v => 220 - (v - yMin) / (yMax - yMin) * 195;
          const cx = 150, bw = 56;

          let s = `<line x1="30" y1="220" x2="300" y2="220" stroke="#94a3b8" stroke-width="1.4"/>`;
          // 异常值
          outliers.forEach(v => {
            s += `<circle cx="${cx}" cy="${Y(v).toFixed(1)}" r="4" fill="#dc2626"/>`;
            s += `<text x="${cx + 12}" y="${(Y(v) + 4).toFixed(1)}" font-size="10.5" fill="#dc2626">${v}</text>`;
          });
          // 须
          s += `<line x1="${cx}" y1="${Y(wUp).toFixed(1)}" x2="${cx}" y2="${Y(q3).toFixed(1)}" stroke="#334155" stroke-width="1.8"/>`;
          s += `<line x1="${cx - 18}" y1="${Y(wUp).toFixed(1)}" x2="${cx + 18}" y2="${Y(wUp).toFixed(1)}" stroke="#334155" stroke-width="1.8"/>`;
          s += `<line x1="${cx}" y1="${Y(q1).toFixed(1)}" x2="${cx}" y2="${Y(wLow).toFixed(1)}" stroke="#334155" stroke-width="1.8"/>`;
          s += `<line x1="${cx - 18}" y1="${Y(wLow).toFixed(1)}" x2="${cx + 18}" y2="${Y(wLow).toFixed(1)}" stroke="#334155" stroke-width="1.8"/>`;
          // 箱体
          s += `<rect x="${cx - bw / 2}" y="${Y(q3).toFixed(1)}" width="${bw}" height="${(Y(q1) - Y(q3)).toFixed(1)}"
                  fill="#306898" fill-opacity=".22" stroke="#306898" stroke-width="1.8"/>`;
          // 中位数
          s += `<line x1="${cx - bw / 2}" y1="${Y(q2).toFixed(1)}" x2="${cx + bw / 2}" y2="${Y(q2).toFixed(1)}"
                  stroke="#f59e0b" stroke-width="2.6" stroke-dasharray="10 4 2 4"/>`;
          // 均值
          s += `<polygon points="${cx + bw / 2 + 6},${Y(mean).toFixed(1)} ${cx + bw / 2 + 16},${(Y(mean) - 5).toFixed(1)} ${cx + bw / 2 + 16},${(Y(mean) + 5).toFixed(1)}"
                  fill="#16a34a"/>`;
          // 标注
          const ann = (v, txt, color) => `<text x="${cx - bw / 2 - 10}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="${color}">${txt}</text>`;
          s += ann(wUp, '上须 ' + wUp, '#334155');
          s += ann(q3, 'Q3 ' + q3.toFixed(2), '#306898');
          s += ann(q2, '中位数 ' + q2.toFixed(2), '#b45309');
          s += ann(q1, 'Q1 ' + q1.toFixed(2), '#306898');
          s += ann(wLow, '下须 ' + wLow, '#334155');
          svg.innerHTML = s;

          legend.innerHTML = `
            <span><i style="background:#306898;opacity:.45;border:1px solid #306898"></i>箱体：Q1 ~ Q3，中间 50% 的数据</span>
            <span><i style="background:#f59e0b"></i>橙色点画线：中位数 ${q2.toFixed(2)}</span>
            <span><i style="background:#16a34a"></i>绿色三角：均值 ${mean.toFixed(2)}</span>
            <span><i style="background:#334155"></i>两条须：正常范围的上下界</span>
            <span><i style="background:#dc2626"></i>红点：异常值（共 ${outliers.length} 个）</span>`;

          out.innerHTML = `IQR = Q3 − Q1 = ${q3.toFixed(2)} − ${q1.toFixed(2)} = <strong>${iqr.toFixed(2)}</strong>；`
            + `正常范围 = [Q1 − ${whis}×IQR, Q3 + ${whis}×IQR] = <strong>[${lowL.toFixed(2)}, ${upL.toFixed(2)}]</strong>。`
            + `按这个规则，${outliers.length} 个点被判为异常值${outliers.length ? '（' + outliers.join('、') + '）' : ''}。`
            + (whis === 1.5 ? ' 这就是 <code>boxplot(whis=1.5)</code> 的默认判定标准。' : '');
        };
        $('#bx-whis', root).addEventListener('change', draw);
        draw();
      }
    },

    /* ---------- 7. subplot 位置编号 ---------- */
    subplotvis: {
      html: () => `
        <div class="mpl-btns" id="sp-btns">
          <button data-m="2,2" class="is-on">2 行 2 列</button>
          <button data-m="2,1">2 行 1 列</button>
          <button data-m="1,2">1 行 2 列</button>
        </div>
        <div class="mpl-row" style="align-items:flex-start;">
          <div class="mpl-grid2" id="sp-grid"></div>
          <div style="flex:1;min-width:220px;">
            <div class="mpl-pre" id="sp-code"></div>
            <div class="mpl-out" id="sp-out" style="margin-top:10px;"></div>
          </div>
        </div>`,
      init: (root) => {
        const grid = $('#sp-grid', root);
        const code = $('#sp-code', root);
        const out = $('#sp-out', root);
        let m = 2, n = 2, k = 1;

        const layout = () => {
          grid.classList.toggle('is-one', n === 1);
          grid.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
          let html = '';
          for (let i = 1; i <= m * n; i++) {
            html += `<div class="cell${i === k ? ' is-on' : ''}" data-k="${i}">${i}<small>subplot(${m},${n},${i})</small></div>`;
          }
          grid.innerHTML = html;
          code.textContent = `plt.subplot(${m}, ${n}, ${k})`;
          const row = Math.ceil(k / n), col = ((k - 1) % n) + 1;
          out.innerHTML = `画布切成 <strong>${m} 行 × ${n} 列</strong>，当前是第 <strong>${k}</strong> 个 → `
            + `位于<strong>第 ${row} 行第 ${col} 列</strong>。编号顺序是<strong>从左到右、从上到下</strong>。`;
        };

        grid.addEventListener('click', (e) => {
          const cell = e.target.closest('.cell');
          if (!cell) return;
          k = parseInt(cell.dataset.k, 10);
          layout();
        });
        $('#sp-btns', root).addEventListener('click', (e) => {
          const btn = e.target.closest('button[data-m]');
          if (!btn) return;
          const parts = btn.dataset.m.split(',');
          m = parseInt(parts[0], 10); n = parseInt(parts[1], 10); k = 1;
          $$('#sp-btns button', root).forEach(b => b.classList.toggle('is-on', b === btn));
          layout();
        });
        layout();
      }
    }
  };

  function attachWidgetEvents(root) {
    $$('.widget', root).forEach(w => {
      if (w.dataset.bound) return;
      w.dataset.bound = '1';
      const cfg = WIDGETS[w.dataset.widget];
      if (cfg && typeof cfg.init === 'function') {
        try { cfg.init(w); } catch (e) { console.error('widget init 失败：', w.dataset.widget, e); }
      }
    });
  }
  /* =========================================================
   * 7. 练习题渲染
   * ========================================================= */
  function renderExercises() {
    const ex = window.EXERCISES || [];
    let html = '';
    const counts = { chooser: 0, fill: 0, code: 0 };
    ex.forEach(e => { if (counts[e.type] !== undefined) counts[e.type]++; });

    html += `<div class="tip tip-info">
      <div class="tip-title">练习题说明</div>
      <div>本节共 <b>${ex.length}</b> 道题（选择 ${counts.chooser}、填空 ${counts.fill}、编程 ${counts.code}）。
      提交后会立即显示对错与解析。<b>编程题</b>由浏览器内置的 Python 解释器（Pyodide + matplotlib + pandas）自动运行你的代码并比对输出，
      并且<b>每题都配有解题流程图</b>，点击标题栏可展开/收起。</div>
    </div>`;

    ex.forEach((e, idx) => {
      const num = idx + 1;
      const tagClass = { chooser: 'tag-chooser', fill: 'tag-fill', code: 'tag-code' }[e.type];
      const tagName = { chooser: '选择', fill: '填空', code: '编程' }[e.type];
      let body = '';
      if (e.type === 'chooser') {
        body = `<div class="exercise-options">
          ${e.options.map((opt, i) => `
            <label class="opt">
              <input type="radio" name="${e.id}" value="${i}">
              <span>${String.fromCharCode(65 + i)}. ${opt}</span>
            </label>`).join('')}
        </div>`;
      } else if (e.type === 'fill') {
        const parts = e.question.split('___');
        let questionHtml = '';
        for (let i = 0; i < parts.length; i++) {
          questionHtml += `<code>${esc(parts[i])}</code>`;
          if (i < parts.length - 1) {
            questionHtml += `<input class="fill-input" data-fill="${i}" placeholder="填空 ${i + 1}" size="10">`;
          }
        }
        body = `<div class="exercise-fill" style="margin:8px 0;">
          <pre style="background:var(--code-bg);border:1px solid var(--border);border-radius:6px;padding:10px 12px;font-size:13px;line-height:1.7;white-space:pre-wrap;">${questionHtml}</pre>
        </div>`;
      } else if (e.type === 'code') {
        const flowHtml = e.flow ? renderFlow({
          title: e.flow.title || '解题思路流程图',
          svg: e.flow.svg,
          viewBox: e.flow.viewBox,
          maxWidth: e.flow.maxWidth,
          collapsed: e.flow.collapsed === true
        }) : '';
        body = `
          ${flowHtml}
          <div class="exercise-code">
            <textarea class="code-textarea" data-code-input="${e.id}" spellcheck="false" rows="12">${esc(e.starterCode)}</textarea>
            <div class="code-output" data-code-output="${e.id}"></div>
          </div>`;
      }
      const actions = e.type === 'code'
        ? `<button class="btn btn-success btn-ex-run" data-ex="${e.id}">▶ 运行测试</button>
           <button class="btn btn-ghost btn-ex-reset" data-ex="${e.id}">↺ 重置代码</button>`
        : `<button class="btn btn-primary btn-ex-check" data-ex="${e.id}">提交答案</button>
           <button class="btn btn-ghost btn-ex-reset" data-ex="${e.id}">↺ 重做</button>`;
      html += `
        <div class="exercise" data-ex="${e.id}">
          <div class="exercise-head">
            <span class="exercise-tag ${tagClass}">${tagName}</span>
            <span class="exercise-num">第 ${num} / ${ex.length} 题</span>
            <span class="exercise-title">${e.title}</span>
          </div>
          <div class="exercise-desc">${e.desc}</div>
          ${body}
          <div class="exercise-actions">
            ${actions}
            <span class="exercise-state" style="margin-left:auto;font-size:12.5px;color:var(--text-muted);"></span>
          </div>
          <div class="feedback" data-feedback="${e.id}"></div>
        </div>`;
    });

    html += `<div class="exercise-nav">
      <span>完成情况将自动保存在浏览器中（localStorage）</span>
      <span class="exercise-score" id="exercise-score">得分 <b id="score-num">0</b> / ${ex.length}</span>
    </div>`;
    return html;
  }

  /* =========================================================
   * 8. Pyodide 集成（含 matplotlib）
   *    Pyodide 0.24.1 内置 matplotlib 3.5.2 + pandas 1.5.3 + numpy 1.25.2
   *    图表通过 AGG 后端渲染成 PNG（base64）再显示到页面
   * ========================================================= */
  let pyodide = null;
  let pyLoadingPromise = null;
  const PY_CDN_LIST = [
    'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/',
    'https://registry.npmmirror.com/-/binary/pyodide/v0.24.1/full/',
    'https://pyodide-cdn2.iodide.io/v0.24.1/full/'
  ];
  const PY_FONT_FILE = 'simhei.ttf';

  /* 一次性初始化：AGG 后端 + 中文字体 + show() 空操作 */
  const PY_SETUP = `
import sys, io, os, json, base64, warnings
import matplotlib
matplotlib.use('AGG')          # 无界面后端：把图画到内存里
import matplotlib.pyplot as plt

# ---- 注册随课件附带的中文字体（SimHei 子集）----
try:
    import matplotlib.font_manager as fm
    if os.path.exists('${PY_FONT_FILE}'):
        fm.fontManager.addfont('${PY_FONT_FILE}')
        _name = fm.FontProperties(fname='${PY_FONT_FILE}').get_name()
        plt.rcParams['font.sans-serif'] = [_name, 'DejaVu Sans']
    plt.rcParams['axes.unicode_minus'] = False
except Exception as _e:
    pass

# ---- AGG 后端没有窗口，show() 改为空操作；图由运行器统一收集 ----
plt.show = lambda *a, **k: None
`;

  function updatePyStatus(state, text) {
    const el = $('#py-status');
    if (!el) return;
    el.classList.remove('py-status--loading', 'py-status--ready', 'py-status--error');
    el.classList.add(`py-status--${state}`);
    el.querySelector('.py-status-text').textContent = text;
  }

  function showMask(on) {
    const m = $('#py-mask');
    if (m) m.hidden = !on;
  }

  async function tryLoadPyodide() {
    if (typeof window.loadPyodide !== 'function') {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = PY_CDN_LIST[0] + 'pyodide.js';
        s.onload = resolve;
        s.onerror = () => {
          const s2 = document.createElement('script');
          s2.src = PY_CDN_LIST[1] + 'pyodide.js';
          s2.onload = resolve;
          s2.onerror = reject;
          document.head.appendChild(s2);
        };
        document.head.appendChild(s);
      });
    }
    if (typeof window.loadPyodide !== 'function') {
      throw new Error('Pyodide 脚本无法从任何 CDN 加载，请检查网络');
    }
    let lastErr = null;
    for (const cdn of PY_CDN_LIST) {
      try {
        updatePyStatus('loading', '正在从 CDN 加载 Python…');
        const p = await window.loadPyodide({ indexURL: cdn });
        return p;
      } catch (e) {
        lastErr = e;
        continue;
      }
    }
    throw lastErr || new Error('所有 Pyodide CDN 均不可达');
  }

  async function ensurePyodide() {
    if (pyodide) return pyodide;
    if (pyLoadingPromise) return pyLoadingPromise;
    updatePyStatus('loading', '正在加载 Python 解释器与 matplotlib（首次约 40 MB）…');
    showMask(true);
    pyLoadingPromise = tryLoadPyodide()
      .then(async p => {
        updatePyStatus('loading', '正在加载 matplotlib / pandas（首次需下载约 30 MB）…');
        try {
          await p.loadPackage(['numpy', 'pandas', 'matplotlib']);
        } catch (e) {
          console.warn('matplotlib 加载失败：', e);
          throw new Error('matplotlib 库加载失败，请检查网络后刷新页面重试');
        }
        /* 中文字体：随课件一起分发，避免图表里的中文变成方块 */
        try {
          const resp = await fetch('fonts/simhei-subset.ttf');
          if (resp.ok) {
            const buf = await resp.arrayBuffer();
            p.FS.writeFile(PY_FONT_FILE, new Uint8Array(buf));
          } else {
            console.warn('中文字体文件缺失，图表中文可能显示为方块');
          }
        } catch (e) {
          console.warn('中文字体加载失败：', e);
        }
        p.runPython(PY_SETUP);
        /* 数据文件：本章所有示例都要读 cj.csv / cjyc.csv。
           统一在初始化时写入虚拟文件系统（当前工作目录），
           这样任何一个代码块都不会因为漏写 data-files 而 FileNotFoundError。
           用 Python 的 open() 写而不是 FS.writeFile，确保 UTF-8 编码一致。 */
        try {
          const allFiles = {};
          Object.values(F).forEach(group => Object.assign(allFiles, group));
          const lines = Object.entries(allFiles).map(([fn, content]) =>
            `with open(${JSON.stringify(fn)}, 'w', encoding='utf-8') as _f:\n    _f.write(${JSON.stringify(content)})`
          );
          p.runPython(lines.join('\n'));
          p.runPython(
            'import os\n' +
            Object.keys(allFiles).map(fn => `assert os.path.exists(${JSON.stringify(fn)}), '缺少数据文件 ' + ${JSON.stringify(fn)}`).join('\n')
          );
        } catch (e) {
          console.warn('数据文件写入虚拟文件系统失败：', e);
        }
        pyodide = p;
        updatePyStatus('ready', 'Python + matplotlib 已就绪');
        showMask(false);
        return p;
      })
      .catch(err => {
        updatePyStatus('error', 'Python 加载失败（请检查网络）');
        showMask(false);
        pyLoadingPromise = null;
        throw err;
      });
    return pyLoadingPromise;
  }

  /* 运行代码：stdout / stderr / warnings 三路捕获 + 图形转 PNG */
  async function runPythonWithIO(code, stdin = '') {
    const py = await ensurePyodide();
    const setup = `
import sys, io, warnings
sys.stdin = io.StringIO(${JSON.stringify(stdin)})
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
_warn_buf = io.StringIO()
def _ch14_showwarning(message, category, filename, lineno, file=None, line=None):
    _warn_buf.write(category.__name__ + ': ' + str(message) + '\\n')
warnings.showwarning = _ch14_showwarning
warnings.simplefilter('always')
# 与教学内容无关的版本弃用提示，屏蔽掉
warnings.filterwarnings('ignore', category=DeprecationWarning)
import matplotlib.pyplot as plt
plt.close('all')          # 每次运行从干净状态开始
`;
    py.runPython(setup);
    let stdout = '', stderr = '', warns = '';
    try {
      await py.runPythonAsync(code);
    } catch (e) {
      stderr = String(e && e.message ? e.message : e);
    }
    try { stdout = py.runPython('sys.stdout.getvalue()'); } catch (_) {}
    try { if (!stderr) stderr = py.runPython('sys.stderr.getvalue()'); } catch (_) {}
    try { warns = py.runPython('_warn_buf.getvalue()'); } catch (_) {}

    /* 把当前所有 figure 渲染成 PNG（base64） */
    let images = [];
    try {
      py.runPython(`
import matplotlib.pyplot as _plt
_imgs = []
for _n in _plt.get_fignums():
    _f = _plt.figure(_n)
    _b = io.BytesIO()
    # 3D 坐标系用 bbox_inches='tight' 会把 z 轴标签裁掉，单独处理
    _is3d = any(getattr(_ax, 'name', '') == '3d' for _ax in _f.axes)
    if _is3d:
        _f.savefig(_b, format='png', dpi=110, facecolor=_f.get_facecolor())
    else:
        _f.savefig(_b, format='png', dpi=110, bbox_inches='tight',
                   pad_inches=0.12, facecolor=_f.get_facecolor())
    _imgs.append(base64.b64encode(_b.getvalue()).decode('ascii'))
_plt.close('all')
_fig_json = json.dumps(_imgs)
`);
      images = JSON.parse(py.runPython('_fig_json') || '[]');
    } catch (e) {
      console.warn('图形导出失败：', e);
    }

    return {
      stdout: stripFinalNewline(stdout),
      stderr: stripFinalNewline(stderr),
      warns: stripFinalNewline(warns),
      images: images
    };
  }

  /* 把虚拟文件写入 Pyodide 的文件系统 */
  async function writeVirtualFiles(files) {
    if (!files) return;
    const py = await ensurePyodide();
    const prep = Object.entries(files).map(([fn, content]) => {
      const d = JSON.stringify(fn);
      const c = JSON.stringify(content);
      return `import os\n_dir=${JSON.stringify(fn.split('/').slice(0, -1).join('/'))}\nif _dir:\n    os.makedirs(_dir, exist_ok=True)\nwith open(${d}, 'w', encoding='utf-8') as _f:\n    _f.write(${c})`;
    }).join('\n');
    py.runPython(prep);
  }

  /* 把图片数组拼成 HTML */
  function figuresHtml(images) {
    if (!images || !images.length) return '';
    return images.map((b64, i) =>
      `<figure class="code-figure">
         <img src="data:image/png;base64,${b64}" alt="运行结果图 ${i + 1}">
         <figcaption>运行结果图${images.length > 1 ? ' ' + (i + 1) + ' / ' + images.length : ''}</figcaption>
       </figure>`).join('');
  }

  /* =========================================================
   * 9. 代码块交互
   * ========================================================= */
  function attachCodeBlockEvents(root) {
    $$('.code-block', root).forEach(block => {
      if (block.dataset.bound) return;
      block.dataset.bound = '1';
      const ta = $('.code-textarea', block);
      const original = ta.value;
      const out = $('.code-output', block);
      window.HandoutWriting?.bindExample(ta, block);
      const btnRun = $('.btn-run', block);
      const btnReset = $('.btn-reset', block);

      if (btnRun) btnRun.addEventListener('click', async () => {
        btnRun.disabled = true;
        const oldText = btnRun.innerHTML;
        btnRun.innerHTML = '⏳ 运行中…';
        out.className = 'code-output is-shown';
        out.innerHTML = '<span class="out-label">▶</span>运行中…  <span style="color:#9ca3af;">（首次需加载 Python 与 matplotlib，可能稍慢）</span>';
        try {
          if (block.dataset.files) {
            await writeVirtualFiles(JSON.parse(block.dataset.files));
          }
          const { stdout, stderr, warns, images } = await runPythonWithIO(ta.value);
          if (stderr) {
            out.className = 'code-output is-shown is-err';
            out.innerHTML = `<span class="out-label">✖</span>${esc(stderr)}` + figuresHtml(images);
          } else {
            out.className = 'code-output is-shown is-ok';
            const head = images.length
              ? `<span class="out-label">✔</span>运行成功，已生成 ${images.length} 张图`
              : `<span class="out-label">✔</span>${esc(stdout || '(无输出)')}`;
            out.innerHTML = head
              + (images.length && stdout ? `<div class="out-text">${esc(stdout)}</div>` : '')
              + figuresHtml(images);
            if (warns) {
              out.innerHTML += `<div class="warn-bar"><strong>⚠ 警告（不影响结果）：</strong>\n${esc(warns)}</div>`;
            }
          }
        } catch (e) {
          out.className = 'code-output is-shown is-err';
          out.innerHTML = `<span class="out-label">✖</span>${esc(e.message || e)}`;
        } finally {
          btnRun.disabled = false;
          btnRun.innerHTML = oldText;
        }
      });

      if (btnReset) btnReset.addEventListener('click', () => {
        if (window.HandoutWriting) window.HandoutWriting.reset(ta, original);
        else ta.value = original;
        out.className = 'code-output';
        out.innerHTML = '';
      });
    });
  }

  /* =========================================================
   * 10. 练习题交互
   * ========================================================= */
  const exerciseState = {};
  const STORAGE_KEY = 'py-ch14-exercises-v1';

  function loadExerciseState() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      Object.assign(exerciseState, data);
    } catch (e) {}
  }
  function saveExerciseState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(exerciseState)); } catch (e) {}
  }

  function showFeedback(exId, kind, title, body) {
    const fb = $(`[data-feedback="${exId}"]`);
    if (!fb) return;
    fb.className = `feedback is-shown is-${kind}`;
    fb.innerHTML = `<strong>${title}</strong>${body}`;
  }

  function normalizeStr(s) {
    return stripFinalNewline(String(s)).replace(/\s+/g, ' ').trim();
  }

  function compareOutputs(actual, expected, flexible = false) {
    if (!flexible) return stripFinalNewline(actual) === stripFinalNewline(expected);
    return normalizeStr(actual) === normalizeStr(expected);
  }

  async function checkCodingExercise(ex) {
    const ta = $(`[data-code-input="${ex.id}"]`);
    const code = ta.value;
    const out = $(`[data-code-output="${ex.id}"]`);
    out.className = 'code-output is-shown';
    out.innerHTML = '<span class="out-label">▶</span>运行测试中…';
    await ensurePyodide();
    const results = [];
    let allOk = true;
    for (let i = 0; i < ex.tests.length; i++) {
      const t = ex.tests[i];
      if (t.files) {
        try { await writeVirtualFiles(t.files); } catch (_) {}
      }
      const r = await runPythonWithIO(code, t.input || '');
      const ok = compareOutputs(r.stdout, t.expected, ex.flexibleMatch);
      results.push({ ...t, actual: r.stdout, stderr: r.stderr, ok, images: r.images });
      if (!ok) allOk = false;
    }
    out.className = 'code-output is-shown ' + (allOk ? 'is-ok' : 'is-err');
    let html = `<strong>${allOk ? '✔ 全部通过' : '✖ 未全部通过'}</strong>`;
    html += '<div style="margin-top:6px;">';
    ex.tests.forEach((t, i) => {
      const r = results[i];
      const sym = r.ok ? '✅' : '❌';
      const inputText = t.input ? `输入: <code>${esc(t.input)}</code>`
        : (t.files ? `数据文件: <code>${esc(Object.keys(t.files).join(', '))}</code>` : '无输入');
      html += `<div style="margin:4px 0;">${sym} 测试 ${i + 1}: ${inputText}<br>`;
      if (r.ok) {
        html += `&nbsp;&nbsp;输出: <code>${esc(r.actual || '(空)')}</code></div>`;
      } else {
        html += `&nbsp;&nbsp;期望: <code>${esc(t.expected)}</code><br>`;
        html += `&nbsp;&nbsp;实际: <code>${esc(r.actual || '(空)')}</code>`;
        if (r.stderr) html += `<br>&nbsp;&nbsp;错误: <code style="color:#fca5a5;">${esc(r.stderr)}</code>`;
        html += '</div>';
      }
    });
    html += '</div>';
    html += figuresHtml(results.length ? results[results.length - 1].images : []);
    out.innerHTML = html;
    return allOk;
  }

  function updateScore() {
    const ex = window.EXERCISES || [];
    let n = 0;
    ex.forEach(e => { if (exerciseState[e.id] && exerciseState[e.id].correct) n++; });
    const el = $('#score-num');
    if (el) el.textContent = n;
    const pill = $('#progress-pill');
    if (pill) {
      const pct = ex.length ? Math.round(n / ex.length * 100) : 0;
      pill.textContent = `进度 ${pct}%`;
    }
  }

  function attachExerciseEvents(root) {
    const ex = window.EXERCISES || [];
    window.HandoutWriting?.bindExercises(root, ex);
    attachFlowEvents(root);

    $$('.btn-ex-check', root).forEach(btn => {
      btn.addEventListener('click', () => {
        const exId = btn.dataset.ex;
        const e = ex.find(x => x.id === exId);
        if (!e) return;
        const stEl = btn.closest('.exercise').querySelector('.exercise-state');

        if (e.type === 'chooser') {
          const checked = $(`input[name="${exId}"]:checked`);
          if (!checked) {
            showFeedback(exId, 'bad', '⚠ 还没选呢', '请先选择一个答案再提交。');
            return;
          }
          const chosen = parseInt(checked.value);
          const correct = chosen === e.answer;
          $$('.opt', btn.closest('.exercise')).forEach((label, idx) => {
            const input = label.querySelector('input');
            input.disabled = true;
            if (idx === e.answer) label.classList.add('is-correct');
            if (idx === chosen && !correct) label.classList.add('is-wrong');
          });
          showFeedback(exId,
            correct ? 'ok' : 'bad',
            correct ? '✔ 回答正确！' : '✖ 回答错误',
            `<div>${e.explanation}</div>`);
          stEl.textContent = correct ? '✅ 已答对' : '❌ 已答错（可重做）';
          exerciseState[exId] = { type: 'chooser', correct, chosen, ts: Date.now() };
        } else if (e.type === 'fill') {
          const inputs = $$('.fill-input', btn.closest('.exercise'));
          const userAns = inputs.map(i => i.value.trim());
          const correctAns = e.blanks.map(a => a.trim());
          const allCorrect = userAns.length === correctAns.length &&
            userAns.every((u, i) => u === correctAns[i]);
          inputs.forEach((inp, i) => {
            inp.disabled = true;
            if (userAns[i] === correctAns[i]) inp.classList.add('is-correct');
            else inp.classList.add('is-wrong');
          });
          showFeedback(exId,
            allCorrect ? 'ok' : 'bad',
            allCorrect ? '✔ 全部填对！' : '✖ 部分错误',
            `<div>${e.explanation}</div>` +
            (allCorrect ? '' :
              `<div style="margin-top:6px;">正确答案：${correctAns.map(a => `<code>${esc(a)}</code>`).join(' / ')}</div>`));
          stEl.textContent = allCorrect ? '✅ 已答对' : '❌ 已答错（可重做）';
          exerciseState[exId] = { type: 'fill', correct: allCorrect, user: userAns, ts: Date.now() };
        }
        saveExerciseState();
        updateScore();
      });
    });

    $$('.btn-ex-run', root).forEach(btn => {
      btn.addEventListener('click', async () => {
        const exId = btn.dataset.ex;
        const e = ex.find(x => x.id === exId);
        if (!e) return;
        const stEl = btn.closest('.exercise').querySelector('.exercise-state');
        btn.disabled = true;
        const old = btn.innerHTML;
        btn.innerHTML = '⏳ 测试中…';
        try {
          const ok = await checkCodingExercise(e);
          showFeedback(exId,
            ok ? 'ok' : 'partial',
            ok ? '🎉 代码通过所有测试！' : '还有测试未通过',
            `<div>${e.explanation}</div>`);
          stEl.textContent = ok ? '✅ 已通过' : '🟡 部分通过（可继续修改）';
          exerciseState[exId] = { type: 'code', correct: ok, ts: Date.now() };
          saveExerciseState();
          updateScore();
        } catch (err) {
          showFeedback(exId, 'bad', '✖ 运行出错', `<div>${esc(err.message || err)}</div>`);
        } finally {
          btn.disabled = false;
          btn.innerHTML = old;
        }
      });
    });

    $$('.btn-ex-reset', root).forEach(btn => {
      btn.addEventListener('click', () => {
        const exId = btn.dataset.ex;
        const e = ex.find(x => x.id === exId);
        if (!e) return;
        const exEl = btn.closest('.exercise');
        if (e.type === 'chooser') {
          $$('.opt', exEl).forEach((label) => {
            const input = label.querySelector('input');
            input.disabled = false;
            input.checked = false;
            label.classList.remove('is-correct', 'is-wrong');
          });
        } else if (e.type === 'fill') {
          $$('.fill-input', exEl).forEach(inp => {
            inp.disabled = false;
            inp.value = '';
            inp.classList.remove('is-correct', 'is-wrong');
          });
        } else if (e.type === 'code') {
          const ta = $(`[data-code-input="${exId}"]`);
          if (window.HandoutWriting) window.HandoutWriting.reset(ta, e.starterCode);
          else ta.value = e.starterCode;
          const out = $(`[data-code-output="${exId}"]`);
          out.className = 'code-output';
          out.innerHTML = '';
        }
        const fb = $(`[data-feedback="${exId}"]`);
        if (fb) { fb.className = 'feedback'; fb.innerHTML = ''; }
        const stEl = exEl.querySelector('.exercise-state');
        if (stEl) stEl.textContent = '';
        delete exerciseState[exId];
        saveExerciseState();
        updateScore();
      });
    });
  }

  /* =========================================================
   * 11. 导航
   * ========================================================= */
  function buildNav() {
    const list = $('#nav-list');
    list.innerHTML = SECTIONS.map(s => `
      <li>
        <a class="nav-link" data-sec="${s.id}" href="#${s.id}">
          <span class="nav-dot"></span>
          <span class="nav-text">${esc(s.title)}</span>
        </a>
      </li>
    `).join('');
    list.addEventListener('click', (ev) => {
      const link = ev.target.closest('.nav-link');
      if (!link) return;
      switchSection(link.dataset.sec);
    });
  }

  function switchSection(id) {
    const sec = SECTIONS.find(s => s.id === id);
    if (!sec) return;
    $$('.nav-link').forEach(link => {
      const active = link.dataset.sec === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const main = $('#content');
    main.scrollTop = 0;
    if (sec.isExercise) {
      main.innerHTML = `
        <div class="section-head"><span class="section-eyebrow">${esc(sec.eyebrow)}</span></div>
        <h2 class="section-title">${esc(sec.title)}</h2>
        <p class="section-lead">${esc(sec.lead)}</p>
        ${renderExercises()}`;
      attachExerciseEvents(main);
      updateScore();
    } else {
      main.innerHTML = `
        <div class="section-head"><span class="section-eyebrow">${esc(sec.eyebrow)}</span></div>
        <h2 class="section-title">${esc(sec.title)}</h2>
        <p class="section-lead">${esc(sec.lead)}</p>
        ${renderBlocks(sec.blocks)}`;
      attachCodeBlockEvents(main);
      attachFlowEvents(main);
      attachWidgetEvents(main);
    }
    window.scrollTo({ top: 0 });
    history.replaceState(null, '', '#' + id);
  }

  /* =========================================================
   * 12. 启动
   * ========================================================= */
  function init() {
    loadExerciseState();
    buildNav();

    const initial = location.hash.replace('#', '') || SECTIONS[0].id;
    switchSection(SECTIONS.find(s => s.id === initial) ? initial : SECTIONS[0].id);

    setTimeout(() => {
      ensurePyodide().catch(err => {
        console.warn('Pyodide 预加载失败：', err);
      });
    }, 800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
