/* ============================================================
 * exercises.js  第13章 pandas 统计分析 练习题
 * 类型：chooser（选择）/ fill（填空）/ code（编程，含 SVG 流程图）
 * 编程题由浏览器内置的 pandas 1.5.3 自动运行并比对输出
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

/* 图1：条件筛选 → 排序 → 输出 */
const FLOW_P1 = {
  title: '流程图：按条件筛选并按成绩降序排序',
  viewBox: '0 0 560 560',
  maxWidth: 600,
  svg: `
    ${defs('p1')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p1', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 cj.csv')}
    ${ar('p1', 280, 128, 158)}
    ${proc(90, 158, 380, 44, 'df1 = df[df.客观题 >= 40]')}
    ${ar('p1', 280, 202, 232)}
    ${proc(70, 232, 420, 44, "df1 = df1.sort_values(by='客观题', ascending=False)")}
    ${ar('p1', 280, 276, 306)}
    ${proc(90, 306, 380, 44, "len(df1) / list(df1['姓名']) / list(df1['客观题'])")}
    ${ar('p1', 280, 350, 380)}
    ${io(170, 380, 220, 44, '输出三行结果')}
    ${ar('p1', 280, 424, 458)}
    ${oval(280, 512, '结束', '#dc2626')}
  `
};

/* 图2：分组 → 聚合 → 合并 */
const FLOW_P2 = {
  title: '流程图：按班级分组求平均分（拆分-应用-合并）',
  viewBox: '0 0 560 630',
  maxWidth: 600,
  svg: `
    ${defs('p2')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p2', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 cj.csv')}
    ${ar('p2', 280, 128, 158)}
    ${proc(90, 158, 380, 44, "g = df.groupby(by='班级')")}
    ${ar('p2', 280, 202, 232)}
    ${proc(90, 232, 380, 44, '① 拆分：按班级把 14 行切成 5 组')}
    ${ar('p2', 280, 276, 306)}
    ${proc(70, 306, 420, 44, "② 应用：每组算 [['客观题','主观题']].mean()")}
    ${ar('p2', 280, 350, 380)}
    ${proc(70, 380, 420, 44, '③ 合并：5 个结果拼回一张表，round(2)')}
    ${ar('p2', 280, 424, 454)}
    ${io(170, 454, 220, 44, '输出各班平均分')}
    ${ar('p2', 280, 498, 528)}
    ${oval(280, 582, '结束', '#dc2626')}
  `
};

/* 图3：统计缺失 → 求均值 → 判断 → 填充 */
const FLOW_P3 = {
  title: '流程图：用平均值填充缺失值',
  viewBox: '0 0 560 730',
  maxWidth: 600,
  svg: `
    ${defs('p3')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p3', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 cjqs.csv')}
    ${ar('p3', 280, 128, 158)}
    ${proc(100, 158, 360, 44, "统计缺失个数：df['客观题'].isnull().sum()")}
    ${ar('p3', 280, 202, 232)}
    ${proc(100, 232, 360, 44, "avg = df['客观题'].mean()  （自动跳过 NaN）")}
    ${ar('p3', 280, 276, 310)}
    ${dec(280, 350, '还有缺失值吗 ?')}
    <text x="150" y="344" class="fnote">是</text>
    <text x="400" y="344" class="fnote">否</text>
    <path d="M170,350 L100,350 L100,430" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p3)"/>
    ${proc(20, 430, 160, 48, 'fillna(avg)')}
    <path d="M390,350 L460,350 L460,430" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p3)"/>
    ${proc(380, 430, 160, 48, '保持不变')}
    ${ar('p3', 100, 478, 520)}
    ${ar('p3', 460, 478, 520)}
    <path d="M100,520 L460,520" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p3', 280, 520, 552)}
    ${io(170, 552, 220, 44, '输出填充后的客观题')}
    ${ar('p3', 280, 596, 626)}
    ${oval(280, 680, '结束', '#dc2626')}
  `
};

/* 图4：加列 → 透视表 */
const FLOW_P4 = {
  title: '流程图：用透视表看各班男女生的总分均值',
  viewBox: '0 0 560 630',
  maxWidth: 600,
  svg: `
    ${defs('p4')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p4', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 cj.csv')}
    ${ar('p4', 280, 128, 158)}
    ${proc(90, 158, 380, 44, "df['总分'] = df['客观题'] + df['主观题']")}
    ${ar('p4', 280, 202, 232)}
    ${proc(80, 232, 400, 44, "pivot_table(index='班级', columns='性别')")}
    ${ar('p4', 280, 276, 306)}
    ${proc(80, 306, 400, 44, "values='总分', aggfunc='mean'")}
    ${ar('p4', 280, 350, 380)}
    ${proc(90, 380, 380, 44, '行 = 班级   列 = 性别   格 = 总分均值')}
    ${ar('p4', 280, 424, 454)}
    ${io(170, 454, 220, 44, '输出透视表')}
    ${ar('p4', 280, 498, 528)}
    ${oval(280, 582, '结束', '#dc2626')}
  `
};

/* 图5：判断异常 → 替换 → 分组统计 */
const FLOW_P5 = {
  title: '流程图：异常值清洗后再分组统计',
  viewBox: '0 0 560 680',
  maxWidth: 600,
  svg: `
    ${defs('p5')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p5', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 cjyc.csv')}
    ${ar('p5', 280, 128, 168)}
    ${dec(280, 210, '客观题 < 0 或 > 50 ?')}
    <text x="150" y="204" class="fnote">是</text>
    <text x="400" y="204" class="fnote">否</text>
    <path d="M170,210 L100,210 L100,302" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p5)"/>
    ${proc(20, 302, 160, 48, '替换为 0')}
    <path d="M390,210 L460,210 L460,302" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p5)"/>
    ${proc(380, 302, 160, 48, '保留原值')}
    ${ar('p5', 100, 350, 400)}
    ${ar('p5', 460, 350, 400)}
    <path d="M100,400 L460,400" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p5', 280, 400, 432)}
    ${proc(70, 432, 420, 44, "groupby('班级')['客观题'].mean().round(2)")}
    ${ar('p5', 280, 476, 506)}
    ${io(170, 506, 220, 44, '输出各班平均分')}
    ${ar('p5', 280, 550, 580)}
    ${oval(280, 634, '结束', '#dc2626')}
  `
};

/* ============================================================
 * 练习题数据
 * ============================================================ */

/* 编程题用到的成绩数据（与课件示例一致） */
const EX_CJ = `姓名,学号,班级,性别,客观题,主观题
孙同学,J0101,1班,男,43,44
江同学,J0102,2班,女,35,45
张同学,J0103,3班,男,42,38
汪同学,J0104,4班,男,25,35
吴同学,J0105,5班,女,37,40
李同学,J0106,1班,女,38,42
赵同学,J0107,2班,男,45,41
周同学,J0108,3班,女,30,33
徐同学,J0109,4班,男,48,46
钱同学,J0110,5班,女,29,36
郑同学,J0111,1班,男,40,39
王同学,J0112,2班,女,33,44
陈同学,J0113,3班,男,36,37
刘同学,J0114,4班,女,41,43
`;

/* 编程题 2 用的小数据集 */
const EX_CJ_SMALL = `姓名,学号,班级,性别,客观题,主观题
孙同学,J0101,1班,男,43,44
江同学,J0102,2班,女,35,45
张同学,J0103,1班,男,42,38
汪同学,J0104,2班,女,25,35
吴同学,J0105,1班,女,37,40
李同学,J0106,2班,男,38,42
`;

/* 编程题 3 用的缺失值数据 */
const EX_CJQS = `姓名,学号,班级,性别,客观题,主观题
孙同学,J0101,1班,男,43,44
江同学,J0102,2班,女,,45
张同学,J0103,3班,男,42,38
汪同学,J0104,4班,男,,35
吴同学,J0105,5班,女,,40
李同学,J0106,1班,女,38,42
赵同学,J0107,2班,男,45,41
周同学,J0108,3班,女,30,33
`;

/* 编程题 5 用的异常值数据 */
const EX_CJYC = `姓名,学号,班级,性别,客观题,主观题
孙同学,J0101,1班,男,43,44
江同学,J0102,2班,女,35,45
张同学,J0103,3班,男,42,38
汪同学,J0104,4班,男,-10,35
吴同学,J0105,5班,女,37,40
李同学,J0106,1班,女,38,42
赵同学,J0107,2班,男,45,41
周同学,J0108,3班,女,30,33
徐同学,J0109,4班,男,120,46
钱同学,J0110,5班,女,29,36
郑同学,J0111,1班,男,40,39
王同学,J0112,2班,女,33,44
陈同学,J0113,3班,男,36,37
刘同学,J0114,4班,女,41,43
`;

/* ============================================================
 * 题目列表
 * ============================================================ */
window.EXERCISES = [

  /* ---------------- 选择题 9 道 ---------------- */
  {
    id: 'c1', type: 'chooser',
    title: 'Series 是什么',
    desc: '关于 pandas 的 Series，下列说法正确的是：',
    options: [
      'Series 只能存放数字，不能存放字符串',
      'Series 是一维数组，由「索引 + 值」两部分组成，值的类型可以不同',
      'Series 是二维表格，有行索引和列索引',
      '创建 Series 时必须显式指定索引，否则会报错'
    ],
    answer: 1,
    explanation: 'Series 是<strong>带标签的一维数组</strong>，由索引和值两部分组成，结构上很像字典。值的类型可以不同（不过类型不同时会变成 object 类型，运算会变慢）。创建时可以不给索引，pandas 会自动生成从 0 开始的整数索引。<strong>二维表格是 DataFrame，不是 Series。</strong>'
  },
  {
    id: 'c2', type: 'chooser',
    title: 'loc 切片到底取几行',
    desc: 'df 的行索引依次是 <code>孙同学、江同学、张同学、汪同学、吴同学</code>。执行 <code>df.loc[\'江同学\':\'汪同学\']</code>，返回几行？',
    options: ['1 行', '2 行（江、张）', '3 行（江、张、汪）', '会报错，标签不能用冒号切片'],
    answer: 2,
    explanation: '<strong>loc 的标签切片是「两端都包含」的</strong>，所以从「江同学」到「汪同学」会取到江、张、汪共 3 行。<br>对比一下：<code>df.iloc[1:3]</code> 只取下标 1、2 两行（<strong>不含 3</strong>）。<strong>一个含尾巴、一个不含，这是 loc 和 iloc 最本质的区别。</strong>'
  },
  {
    id: 'c3', type: 'chooser',
    title: '多条件筛选的正确写法',
    desc: '要筛选出「客观题大于 35 <strong>且</strong>主观题大于 40」的记录，正确的写法是：',
    options: [
      '<code>df[df.客观题 &gt; 35 and df.主观题 &gt; 40]</code>',
      '<code>df[df.客观题 &gt; 35 &amp; df.主观题 &gt; 40]</code>',
      '<code>df[(df.客观题 &gt; 35) &amp; (df.主观题 &gt; 40)]</code>',
      '<code>df[df.客观题 &gt; 35 &amp;&amp; df.主观题 &gt; 40]</code>'
    ],
    answer: 2,
    explanation: '两个要点：<br>① <strong>不能用 <code>and</code></strong>，它在整列上会报 <code>ValueError: The truth value of a Series is ambiguous</code>，必须用 <code>&amp;</code>（与）、<code>|</code>（或）、<code>~</code>（非）。<br>② <strong>每个条件都必须加括号</strong>，因为 <code>&amp;</code> 的优先级比 <code>&gt;</code> 高，不写括号会先算 <code>&amp;</code> 再算比较，结果完全错掉。<br>另外 <code>&amp;&amp;</code> 是 C/Java 的写法，Python 里不存在。'
  },
  {
    id: 'c4', type: 'chooser',
    title: '为什么 drop 之后表没变',
    desc: '执行 <code>df.drop(0)</code> 之后打印 <code>df</code>，发现第 0 行还在。原因是：',
    options: [
      'drop() 只能删列，不能删行',
      '没有写 inplace=True，drop() 返回的是删好的新表，原表保持不变',
      '行标签 0 不存在，所以什么也没删',
      '必须先调用 set_index() 才能删除'
    ],
    answer: 1,
    explanation: '<code>drop()</code> 默认 <code>inplace=False</code>，也就是<strong>返回一张新表、不动原表</strong>。结果被丢掉了，当然看起来「没删掉」。<br>两种改法：<code>df.drop(0, inplace=True)</code> 或 <code>df = df.drop(0)</code>。<br>顺带一提：新版 pandas 更推荐后一种「重新赋值」的写法，因为链式调用更方便，<code>inplace</code> 正在被逐步淡化。'
  },
  {
    id: 'c5', type: 'chooser',
    title: 'read_csv 的参数',
    desc: '想让读进来的 DataFrame 直接以第 0 列（姓名）作为行索引，应该加哪个参数？',
    options: ['<code>usecols=0</code>', '<code>header=None</code>', '<code>index_col=0</code>', '<code>names=0</code>'],
    answer: 2,
    explanation: '<code>index_col=0</code> 表示「用第 0 列当行索引」，这一列就不再是普通的数据列了，之后可以写 <code>df.loc[\'孙同学\']</code> 按名字取行。<br>容易混的是 <code>usecols=0</code> —— 它的意思是「只读第 0 列」，是<strong>挑选列</strong>，不是设为索引。'
  },
  {
    id: 'c6', type: 'chooser',
    title: 'groupby 之后为什么没结果',
    desc: '执行 <code>g = df.groupby(\'班级\')</code> 后 <code>print(g)</code>，看到的是什么？',
    options: [
      '各班的分组统计结果，自动算好了',
      '一个 Groupby 对象，不会自动出结果，必须再接 mean()、sum()、count() 等聚合函数',
      '直接报错，groupby 必须传列表',
      '原表按班级排序后的结果'
    ],
    answer: 1,
    explanation: '<code>groupby()</code> 只是「<strong>把牌按花色分好堆</strong>」，本身不做任何计算，返回的是一个 Groupby 对象。<br>必须再接一个聚合函数才会出结果，比如 <code>df.groupby(\'班级\')[[\'客观题\',\'主观题\']].mean()</code>。这跟 SQL 里 <code>GROUP BY</code> 后面必须跟聚合函数是一个道理。'
  },
  {
    id: 'c7', type: 'chooser',
    title: 'pivot 与 pivot_table 的区别',
    desc: '关于 <code>pivot()</code> 和 <code>pivot_table()</code>，下列说法正确的是：',
    options: [
      '两者完全一样，可以随便互换',
      'pivot() 不能聚合，同一格出现多个值会报错，需要先用 groupby() 算好；pivot_table() 可以用 aggfunc 直接聚合',
      'pivot_table() 不能指定聚合函数，只能数个数',
      'pivot() 只能用于 Series，不能用于 DataFrame'
    ],
    answer: 1,
    explanation: '<strong>pivot()</strong> 只会把数据「摆位置」，遇到同一格有多个值就报 <code>ValueError</code>，所以必须先用 <code>groupby()</code> 把值算成一个。<br><strong>pivot_table()</strong> 是「摆位置 + 算统计」一步到位，用 <code>aggfunc</code> 指定求平均还是求和，还能用 <code>margins=True</code> 加合计行/列。<br>另外 <code>crosstab()</code> 是专门数频次的透视表，默认 <code>aggfunc</code> 就是计数。'
  },
  {
    id: 'c8', type: 'chooser',
    title: 'resample 报错的原因',
    desc: '对 DataFrame 使用 <code>df.resample(\'3D\').sum()</code> 时，报错 <code>TypeError: Only valid with DatetimeIndex</code>。最可能的原因是：',
    options: [
      '数据量太少，不足以重采样',
      '日期列还是字符串类型，没有用 pd.to_datetime() 转换，也没有把日期设为索引',
      '没有指定 aggfunc 参数',
      '应该用 groupby() 而不是 resample()'
    ],
    answer: 1,
    explanation: '<code>resample()</code> 要求<strong>索引必须是日期时间类型</strong>。从 csv 读进来的日期默认是字符串，所以必须先 <code>pd.to_datetime()</code> 转换，再用 <code>set_index()</code> 设为索引；或者直接用 <code>df.resample(\'3D\', on=\'日期\')</code> 指定列。<br>另外别忘了后面要接聚合函数（<code>.sum()</code>、<code>.mean()</code>），否则拿到的只是一个 Resampler 对象。'
  },
  {
    id: 'c9', type: 'chooser',
    title: 'fillna 的填充方向',
    desc: '<code>df[\'客观题\'].fillna(method=\'pad\')</code> 的含义是：',
    options: [
      '把所有缺失值都填成 0',
      '用缺失值<strong>后面</strong>遇到的第一个有效值往上填',
      '用缺失值<strong>前面</strong>遇到的最后一个有效值往下填（等价于 .ffill()）',
      '删除所有含缺失值的行'
    ],
    answer: 2,
    explanation: '<code>method=\'pad\'</code> 和 <code>\'ffill\'</code> 是一回事（forward fill）：<strong>拿上一个有效值往下填</strong>，适合「状态延续」类数据，比如库存、账户余额。<br>反方向的是 <code>method=\'backfill\'</code>（等价于 <code>\'bfill\'</code>）：<strong>拿下一个有效值往上填</strong>。<br>新版本 pandas 更推荐直接写 <code>.ffill()</code> / <code>.bfill()</code>。'
  },

  /* ---------------- 填空题 5 道 ---------------- */
  {
    id: 'f1', type: 'fill',
    title: '常用函数名',
    desc: '补全下面用到的 pandas 函数名。',
    question: `用字典创建二维表格用 pd.___()；
读取 csv 文件用 pd.___()；
读取 Excel 文件用 pd.___()；
读取网页中的表格用 pd.___()。`,
    blanks: ['DataFrame', 'read_csv', 'read_excel', 'read_html'],
    explanation: '记忆规律：<strong>创建用 <code>pd.DataFrame()</code>；读取一律是 <code>read_</code> + 格式名</strong>——<code>read_csv</code>、<code>read_excel</code>、<code>read_html</code>。写出一律是 <code>to_</code> + 格式名——<code>to_csv</code>、<code>to_excel</code>、<code>to_sql</code>。'
  },
  {
    id: 'f2', type: 'fill',
    title: '四种取数方式',
    desc: 'df 的行索引是学生姓名（标签），请填出对应的取数函数。',
    question: `按<strong>标签</strong>取「孙同学」这一行：df.___['孙同学']；
按<strong>整数下标</strong>取第 0 行：df.___[[0]]；
按标签取第 0 行、第 2 列这一个值，最快的写法：df.___['孙同学', '客观题']；
按下标取第 0 行、第 2 列这一个值，最快的写法：df.___[0, 2]。`,
    blanks: ['loc', 'iloc', 'at', 'iat'],
    explanation: '口诀：<strong>带 i 的用整数下标，不带 i 的用标签；a 结尾的只取一个值。</strong><br><code>loc</code> / <code>iloc</code> 可以取一片（多行多列），<code>at</code> / <code>iat</code> 只取单个值、速度最快。'
  },
  {
    id: 'f3', type: 'fill',
    title: '统计函数',
    desc: 's 是一个 Series，df 是一个 DataFrame。请填出对应的统计函数。',
    question: `求平均值：s.___()；
求中位数：s.___()；
求标准差：s.___()；
一次看全个数、均值、标准差、四分位数和最大值：df.___()。`,
    blanks: ['mean', 'median', 'std', 'describe'],
    explanation: '七个常用统计函数：<code>sum / max / min / mean / median / std / var</code>。<br><code>describe()</code> 会一次性给出 <code>count、mean、std、min、25%、50%、75%、max</code>，是做数据探索时最先敲的一条命令。<br>提醒：<code>std()</code> 是标准差，<code>var()</code> 是方差，两者满足 <code>std = sqrt(var)</code>。'
  },
  {
    id: 'f4', type: 'fill',
    title: '分组与聚合',
    desc: '补全分组统计的代码。',
    question: `按班级分组、对客观题和主观题求平均并保留两位小数：
df.groupby(by='班级')[['客观题', '主观题']].___().round(2)

按班级分组，客观题求平均、主观题求和（不同列用不同函数）：
df.groupby('班级').___({'客观题': ['mean'], '主观题': ['sum']})

按班级分组，统计每个班级的人数：
df.groupby('班级')['姓名'].___()`,
    blanks: ['mean', 'agg', 'count'],
    explanation: '<code>groupby()</code> 之后必须接聚合函数。<br><code>mean()</code> 求平均、<code>sum()</code> 求和、<code>count()</code> 数非空个数（<code>size()</code> 才是数总行数）。<br>要让<strong>不同列用不同函数</strong>，就用 <code>agg()</code>（全称 <code>aggregate()</code>）传一个「列名 → 函数」的字典。'
  },
  {
    id: 'f5', type: 'fill',
    title: '数据清洗与导出',
    desc: '补全清洗和导出用到的函数。',
    question: `删除重复的行：df.___()；
检测哪些行是重复的（返回布尔序列）：df.___()；
丢弃任何含缺失值的行：df.___()；
把某列的缺失值都填成 25：df['客观题'].___(25)；
把结果保存成 csv 文件：df.___('df1.csv', encoding='utf-8')。`,
    blanks: ['drop_duplicates', 'duplicated', 'dropna', 'fillna', 'to_csv'],
    explanation: '清洗三件套：<strong>重复值</strong>用 <code>duplicated()</code> 查、<code>drop_duplicates()</code> 删；<strong>缺失值</strong>用 <code>isnull()</code> 查、<code>dropna()</code> 丢、<code>fillna()</code> 补；<strong>异常值</strong>用条件筛选查出来，再 <code>loc</code> 替换或 <code>drop</code> 删除。<br>导出统一用 <code>to_</code> 开头：<code>to_csv</code> / <code>to_excel</code> / <code>to_sql</code>，常配 <code>index=False</code> 避免把行索引也写进去。'
  },

  /* ---------------- 编程题 5 道 ---------------- */
  {
    id: 'p1', type: 'code',
    title: '按条件筛选并按成绩降序排序',
    desc: '<code>cj.csv</code> 是成绩表（列：姓名、学号、班级、性别、客观题、主观题）。请筛选出<strong>客观题 ≥ 40</strong> 的学生，按客观题<strong>从高到低</strong>排序，然后依次输出三行：人数、姓名列表、客观题列表。<br>输出格式示例：<code>人数: 6</code> / <code>姓名: [\'徐同学\', \'赵同学\']</code> / <code>客观题: [48, 45]</code>',
    starterCode:
`import pandas as pd

df = pd.read_csv('cj.csv')

# TODO 1：筛选出客观题 >= 40 的学生，结果存到 df1

# TODO 2：把 df1 按"客观题"从高到低排序（原地或重新赋值都可以）

print('人数:', len(df1))
print('姓名:', list(df1['姓名']))
print('客观题:', list(df1['客观题']))`,
    flow: FLOW_P1,
    tests: [
      { files: { 'cj.csv': EX_CJ }, expected: "人数: 6\n姓名: ['徐同学', '赵同学', '孙同学', '张同学', '刘同学', '郑同学']\n客观题: [48, 45, 43, 42, 41, 40]" },
      { files: { 'cj.csv': `姓名,学号,班级,性别,客观题,主观题
甲同学,X001,1班,男,50,45
乙同学,X002,2班,女,30,40
丙同学,X003,1班,女,41,38
丁同学,X004,2班,男,39,42
` }, expected: "人数: 2\n姓名: ['甲同学', '丙同学']\n客观题: [50, 41]" }
    ],
    explanation: '完整代码：<br><code>df1 = df[df.客观题 &gt;= 40]</code><br><code>df1 = df1.sort_values(by=\'客观题\', ascending=False)</code><br>要点：<strong>条件筛选返回的是新表</strong>，要用变量接住；<code>sort_values</code> 默认 <code>inplace=False</code>，也要重新赋值（或写 <code>inplace=True</code>）。<br>注意筛选后<strong>行索引还是原来的编号</strong>（比如 0、2、6…），如果想让索引重新从 0 开始，加 <code>.reset_index(drop=True)</code>。'
  },
  {
    id: 'p2', type: 'code',
    title: '按班级分组求平均分',
    desc: '<code>cj.csv</code> 是成绩表。请按<strong>班级</strong>分组，分别求<strong>客观题</strong>和<strong>主观题</strong>的平均分，<strong>保留两位小数</strong>，然后依次输出三行：班级列表、客观题平均分列表、主观题平均分列表。<br>输出格式示例：<code>班级: [\'1班\', \'2班\']</code> / <code>客观题平均: [40.33, 37.67]</code>',
    starterCode:
`import pandas as pd

df = pd.read_csv('cj.csv')

# TODO：按"班级"分组，对"客观题""主观题"求平均，保留两位小数，结果存到 g

print('班级:', list(g.index))
print('客观题平均:', list(g['客观题']))
print('主观题平均:', list(g['主观题']))`,
    flow: FLOW_P2,
    tests: [
      { files: { 'cj.csv': EX_CJ }, expected: "班级: ['1班', '2班', '3班', '4班', '5班']\n客观题平均: [40.33, 37.67, 36.0, 38.0, 33.0]\n主观题平均: [41.67, 43.33, 36.0, 41.33, 38.0]" },
      { files: { 'cj.csv': EX_CJ_SMALL }, expected: "班级: ['1班', '2班']\n客观题平均: [40.67, 32.67]\n主观题平均: [40.67, 40.67]" }
    ],
    explanation: '完整代码：<br><code>g = df.groupby(by=\'班级\')[[\'客观题\', \'主观题\']].mean().round(2)</code><br>要点：<br>① <code>groupby()</code> 之后<strong>必须接聚合函数</strong>，否则只是一个 Groupby 对象。<br>② <strong>先选出要聚合的两列</strong>（<code>[[\'客观题\',\'主观题\']]</code>），再 <code>.mean()</code>，这样就不会被「姓名」「性别」这些文本列干扰。<br>③ 结果的行索引就是<strong>组名</strong>，所以 <code>g.index</code> 就是班级列表。'
  },
  {
    id: 'p3', type: 'code',
    title: '用平均值填充缺失值',
    desc: '<code>cj.csv</code> 的「客观题」列有缺失值（显示为 <code>NaN</code>）。请先算出客观题的平均值（<code>mean()</code> 会自动跳过缺失值），再用这个平均值把缺失值补上，然后输出两行：缺失个数、填充后的客观题列表。<br>输出格式示例：<code>缺失个数: 3</code> / <code>填充后: [43.0, 39.6, 42.0]</code>',
    starterCode:
`import pandas as pd

df = pd.read_csv('cj.csv')

print('缺失个数:', df['客观题'].isnull().sum())

# TODO 1：算出客观题的平均值（会自动跳过缺失值），存到 avg
# TODO 2：用 avg 把"客观题"列的缺失值填上

print('填充后:', list(df['客观题']))`,
    flow: FLOW_P3,
    tests: [
      { files: { 'cj.csv': EX_CJQS }, expected: "缺失个数: 3\n填充后: [43.0, 39.6, 42.0, 39.6, 39.6, 38.0, 45.0, 30.0]" },
      { files: { 'cj.csv': `姓名,学号,班级,性别,客观题,主观题
甲同学,X001,1班,男,40,44
乙同学,X002,2班,女,,45
丙同学,X003,1班,女,50,38
` }, expected: "缺失个数: 1\n填充后: [40.0, 45.0, 50.0]" }
    ],
    explanation: '完整代码：<br><code>avg = df[\'客观题\'].mean()</code><br><code>df[\'客观题\'] = df[\'客观题\'].fillna(avg)</code><br>要点：<br>① <code>mean()</code> <strong>默认会跳过 NaN</strong>，所以平均值是剩下 5 个数的平均（43+42+38+45+30)/5 = 39.6。<br>② 注意原始数据里 <code>43</code> 显示成了 <code>43.0</code> —— <strong>整数列里一旦混进 NaN，整列就升级成浮点型</strong>（NaN 是浮点数，整数类型装不下它）。想变回整数可以加 <code>.astype(int)</code>。<br>③ 也可以用 <code>df[\'客观题\'].fillna(df[\'客观题\'].mean())</code> 一行写完。'
  },
  {
    id: 'p4', type: 'code',
    title: '用透视表看各班男女生的总分均值',
    desc: '<code>cj.csv</code> 是成绩表。请先新增一列<strong>总分</strong>（客观题 + 主观题），再用 <code>pivot_table()</code> 生成透视表：<strong>班级</strong>当行、<strong>性别</strong>当列、<strong>总分</strong>的平均值当格子内容。然后输出三行：行索引、列索引、1 班那一行。<br>输出格式示例：<code>行: [\'1班\', \'2班\']</code> / <code>列: [\'女\', \'男\']</code> / <code>1班: [80.0, 83.0]</code>',
    starterCode:
`import pandas as pd

df = pd.read_csv('cj.csv')
df['总分'] = df['客观题'] + df['主观题']

# TODO：生成透视表 —— 班级当行、性别当列、总分平均值当值，结果存到 pv

print('行:', list(pv.index))
print('列:', list(pv.columns))
print('1班:', list(pv.iloc[0]))`,
    flow: FLOW_P4,
    tests: [
      { files: { 'cj.csv': EX_CJ }, expected: "行: ['1班', '2班', '3班', '4班', '5班']\n列: ['女', '男']\n1班: [80.0, 83.0]" },
      { files: { 'cj.csv': EX_CJ_SMALL }, expected: "行: ['1班', '2班']\n列: ['女', '男']\n1班: [77.0, 83.5]" }
    ],
    explanation: '完整代码：<br><code>pv = df.pivot_table(index=\'班级\', columns=\'性别\', values=\'总分\', aggfunc=\'mean\')</code><br>要点：<br>① <code>pivot_table()</code> <strong>不用先分组</strong>，直接指定「行 / 列 / 值 / 聚合方式」四件事就出结果。<br>② 列的顺序是按<strong>性别取值排序</strong>的（女、男），不是按出现顺序。<br>③ 如果某个「班级 + 性别」的组合在原数据里没有记录，格子里会显示 <code>NaN</code> —— 那是「没有数据」，不是 0。<br>④ 想加合计行/列，加 <code>margins=True</code>。'
  },
  {
    id: 'p5', type: 'code',
    title: '异常值清洗后再分组统计',
    desc: '<code>cj.csv</code> 的「客观题」列混进了异常值（小于 0 或大于 50）。请先把这些异常值<strong>替换为 0</strong>，再按<strong>班级</strong>分组求客观题的平均分（保留两位小数），然后输出三行：异常值个数、清洗后的客观题列表、各班平均分列表。<br>输出格式示例：<code>异常值个数: 2</code> / <code>清洗后: [43, 35]</code> / <code>各班平均: [40.33, 37.67]</code>',
    starterCode:
`import pandas as pd

df = pd.read_csv('cj.csv')

print('异常值个数:', ((df.客观题 < 0) | (df.客观题 > 50)).sum())

# TODO 1：把"客观题"列中小于 0 或大于 50 的异常值替换为 0

# TODO 2：按"班级"分组，求客观题的平均分并保留两位小数，结果存到 avg

print('清洗后:', list(df['客观题']))
print('各班平均:', list(avg))`,
    flow: FLOW_P5,
    tests: [
      { files: { 'cj.csv': EX_CJYC }, expected: "异常值个数: 2\n清洗后: [43, 35, 42, 0, 37, 38, 45, 30, 0, 29, 40, 33, 36, 41]\n各班平均: [40.33, 37.67, 36.0, 13.67, 33.0]" },
      { files: { 'cj.csv': `姓名,学号,班级,性别,客观题,主观题
甲同学,X001,1班,男,60,44
乙同学,X002,2班,女,30,45
丙同学,X003,1班,女,-5,38
` }, expected: "异常值个数: 2\n清洗后: [0, 30, 0]\n各班平均: [0.0, 30.0]" }
    ],
    explanation: '完整代码：<br><code>df.loc[(df.客观题 &lt; 0) | (df.客观题 &gt; 50), \'客观题\'] = 0</code><br><code>avg = df.groupby(\'班级\')[\'客观题\'].mean().round(2)</code><br>要点：<br>① <strong>多条件必须用 <code>|</code> 而不是 <code>or</code></strong>，并且每个条件都要加括号。<br>② <code>df.loc[条件, \'列名\'] = 值</code> 是<strong>按条件批量赋值</strong>的标准写法，只改满足条件的格子，其他行不动。<br>③ 这一步会明显拉低 4 班的平均分（因为两个异常值都在 4 班）——这正是<strong>为什么要先清洗再统计</strong>：一个「120 分」的录入错误，能把整班的平均分带偏十几分。'
  }
];

{
  const references = {
    "p1": "import pandas as pd\n\ndf = pd.read_csv('cj.csv')\n\ndf1 = df[df['客观题'] >= 40]\n\ndf1 = df1.sort_values('客观题', ascending=False)\n\nprint('人数:', len(df1))\nprint('姓名:', list(df1['姓名']))\nprint('客观题:', list(df1['客观题']))",
    "p2": "import pandas as pd\n\ndf = pd.read_csv('cj.csv')\n\ng = df.groupby('班级')[['客观题', '主观题']].mean().round(2)\n\nprint('班级:', list(g.index))\nprint('客观题平均:', list(g['客观题']))\nprint('主观题平均:', list(g['主观题']))",
    "p3": "import pandas as pd\n\ndf = pd.read_csv('cj.csv')\n\nprint('缺失个数:', df['客观题'].isnull().sum())\n\navg = df['客观题'].mean()\ndf['客观题'] = df['客观题'].fillna(avg)\n\nprint('填充后:', list(df['客观题']))",
    "p4": "import pandas as pd\n\ndf = pd.read_csv('cj.csv')\ndf['总分'] = df['客观题'] + df['主观题']\n\npv = df.pivot_table(index='班级', columns='性别', values='总分', aggfunc='mean')\n\nprint('行:', list(pv.index))\nprint('列:', list(pv.columns))\nprint('1班:', list(pv.iloc[0]))",
    "p5": "import pandas as pd\n\ndf = pd.read_csv('cj.csv')\n\nprint('异常值个数:', ((df.客观题 < 0) | (df.客观题 > 50)).sum())\n\ndf.loc[(df['客观题'] < 0) | (df['客观题'] > 50), '客观题'] = 0\n\navg = df.groupby('班级')['客观题'].mean().round(2)\n\nprint('清洗后:', list(df['客观题']))\nprint('各班平均:', list(avg))"
  };
  for (const exercise of window.EXERCISES) {
    if (Object.hasOwn(references, exercise.id)) exercise.referenceCode = references[exercise.id];
  }
}
