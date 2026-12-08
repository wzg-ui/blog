/* ============================================================
 * app.js  第13章 pandas 统计分析
 *   内容渲染 + 代码运行（浏览器内置 pandas）+ 交互演示 +
 *   流程图 + 练习评分
 *
 * 依赖：
 *   expected.js   (window.CH13_EXPECTED  预期输出，由真实运行结果生成)
 *   exercises.js  (window.EXERCISES      练习题)
 *   Pyodide 0.24.1（内置 pandas 1.5.3 + numpy 1.25.2）
 *
 * 说明：本章的「预期输出」全部由本机 pandas 1.5.3 真实执行得到，
 *      与浏览器内 Pyodide 所带 pandas 版本完全一致。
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
  /* 取真实运行得到的预期输出（见 expected.js） */
  const EXP = (n) => (window.CH13_EXPECTED || {})[n] || '';

  /* =========================================================
   * 2. 示例数据（写入浏览器的虚拟文件系统，供代码读取）
   *    对应原 PPT 中反复使用的 cj.xlsx 等文件。
   *    浏览器里没有 Excel 读写库，所以统一用 csv 呈现，
   *    read_csv 与 read_excel 的参数（header / names /
   *    index_col / usecols）完全一致，教学要点不受影响。
   * ========================================================= */
  const F = {
    /* 成绩表：14 名学生，5 个班，对应 PPT 里的 cj.xlsx */
    cj: { 'cj.csv': `姓名,学号,班级,性别,客观题,主观题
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
` },

    /* 带异常值的成绩表（对应 cjyc.xlsx）：汪同学 -10、徐同学 120 超出 0~50 */
    cjyc: { 'cjyc.csv': `姓名,学号,班级,性别,客观题,主观题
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
` },

    /* 带缺失值的成绩表（对应 cjqs.xlsx）：第 2、4、5 行的客观题为空 */
    cjqs: { 'cjqs.csv': `姓名,学号,班级,性别,客观题,主观题
孙同学,J0101,1班,男,43,44
江同学,J0102,2班,女,,45
张同学,J0103,3班,男,42,38
汪同学,J0104,4班,男,,35
吴同学,J0105,5班,女,,40
李同学,J0106,1班,女,38,42
赵同学,J0107,2班,男,45,41
周同学,J0108,3班,女,30,33
` },

    /* 带重复值的成绩表（对应 cjcf.xlsx）：孙同学学号重复、江同学整行重复、吴同学整行重复 */
    cjcf: { 'cjcf.csv': `姓名,学号,班级,性别,客观题,主观题
孙同学,J0101,1班,男,43,44
江同学,J0102,2班,女,35,45
孙同学,J0101,1班,男,43,40
张同学,J0103,3班,男,42,38
汪同学,J0104,4班,男,25,35
江同学,J0102,2班,女,35,45
吴同学,J0105,5班,女,37,40
吴同学,J0105,5班,女,37,40
` },

    /* 图书销量表（对应 salebook.xlsx），用于重采样 */
    sale: { 'salebook.csv': `日期,销量
2024-01-01,20
2024-01-02,15
2024-01-03,25
2024-01-04,30
2024-01-05,10
2024-01-06,22
2024-01-07,18
2024-01-08,26
2024-01-09,14
2024-01-10,35
2024-01-11,12
2024-01-12,28
` },

    /* 制表符分隔的成绩表（对应 cj.txt） */
    cjtxt: { 'cj.txt': `姓名\t学号\t班级\t性别\t客观题\t主观题
孙同学\tJ0101\t1班\t男\t43\t44
江同学\tJ0102\t2班\t女\t35\t45
张同学\tJ0103\t3班\t男\t42\t38
汪同学\tJ0104\t4班\t男\t25\t35
吴同学\tJ0105\t5班\t女\t37\t40
` },

    /* 无标题行的成绩表，用于演示 header=None + names */
    cjnoheader: { 'cj_noheader.csv': `孙同学,J0101,1班,男,43,44
江同学,J0102,2班,女,35,45
张同学,J0103,3班,男,42,38
汪同学,J0104,4班,男,25,35
吴同学,J0105,5班,女,37,40
` },

    /* 网页表格文件，用于演示 read_html */
    html: { 'table.html': `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>成绩表</title></head>
<body>
<h3>期末成绩</h3>
<table>
<tr><th>姓名</th><th>客观题</th><th>主观题</th></tr>
<tr><td>孙同学</td><td>43</td><td>44</td></tr>
<tr><td>江同学</td><td>35</td><td>45</td></tr>
<tr><td>张同学</td><td>42</td><td>38</td></tr>
<tr><td>汪同学</td><td>25</td><td>35</td></tr>
</table>
</body></html>
` }
  };

  /* 把若干组数据合并成一个 files 对象 */
  const mix = (...keys) => Object.assign({}, ...keys.map(k => F[k]));

  /* 公共表头：统一打开「列名对齐」选项，否则中文列名会错位 */
  const HEAD = `import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)`;

  /* =========================================================
   * 3. 课程内容数据
   *    覆盖原 PPT 第 13 章 89 页
   * ========================================================= */
  const SECTIONS = [
    /* ============= 0. 本章导览 ============= */
    {
      id: 'intro',
      title: '本章导览',
      eyebrow: '第 13 章',
      lead: '前面几章我们用列表、数组来装数据，但它们都缺少一样东西——「标签」。你拿到一张成绩表，想按班级求平均、按性别分组统计、把缺失的分数补上，用列表就得自己写一大堆循环。pandas 就是为此而生的：它把数据变成带标签的表格（DataFrame），一行行、一列列都有名字，筛选、分组、统计、清洗、导出全都有现成的函数。本章从创建 Series 和 DataFrame 讲起，一路走到数据的读取、筛选、汇总、清洗与导出。',
      blocks: [
        { type: 'h2', text: '本章知识地图' },
        { type: 'cards', items: [
          { icon: '🧩', title: 'pandas 数据结构', desc: 'Series（带标签的一维数组）、DataFrame（带标签的二维表格）、时间序列（date_range）。' },
          { icon: '📂', title: '读取文件中的数据', desc: 'read_excel 读 Excel、read_csv 读 csv / txt、read_html 读网页表格。' },
          { icon: '🔍', title: '数据的访问与条件筛选', desc: 'loc / iloc / at / iat 四种取数方式，以及用布尔表达式做条件筛选。' },
          { icon: '📊', title: '数据的统计函数', desc: 'sum / max / min / mean / median / std / var，以及 describe 一次看全。' },
          { icon: '✏️', title: '数据的基本操作', desc: '按行按列增加、修改行标签列标签、按条件删除，以及 sort_values 排序、rank 排名。' },
          { icon: '🗂️', title: '汇总与重采样', desc: 'groupby 分组、agg 聚合、pivot / pivot_table 透视表、crosstab 交叉表、resample 重采样。' },
          { icon: '🔗', title: '拆分与合并', desc: '用切片按行或按列拆开，再用 concat 拼回去。' },
          { icon: '🧹', title: '数据的清洗', desc: '异常值替换或删除、缺失值 dropna / fillna、重复值 duplicated / drop_duplicates。' },
          { icon: '💾', title: '数据的导出', desc: 'to_excel 写 Excel、to_csv 写 csv、to_sql 写入数据库。' }
        ]},
        { type: 'tip', kind: 'warn', title: '关于运行环境（请先读这一段）', body: '浏览器内置的是 <strong>pandas 1.5.3</strong>（Pyodide 0.24.1 自带）。受运行环境限制，有两处做了<strong>等价替换</strong>，不影响任何知识点：<br>① PPT 里的 <code>d:\\cj.xlsx</code> 等 Excel 文件，这里换成了<strong>内容完全相同的 <code>cj.csv</code></strong>（浏览器没有 Excel 读写库）。<code>read_excel</code> 与 <code>read_csv</code> 的参数用法一致，涉及 Excel 的代码会以<strong>「参考代码」</strong>形式给出，供你在本机 Python 里运行。<br>② PPT 里导出到 MySQL 的例子，这里换成了<strong>内置的 SQLite 数据库</strong>（浏览器装不了 MySQL 驱动），<code>to_sql</code> / <code>read_sql</code> 的写法完全一样。' },
        { type: 'h2', text: '本页包含的内容' },
        { type: 'ol', items: [
          '<strong>13.1 pandas 数据结构</strong>：创建 Series / DataFrame / 时间序列',
          '<strong>13.2 读取文件中的数据</strong>：read_excel / read_csv / read_html',
          '<strong>13.3 数据的访问与条件筛选</strong>：loc·iloc·at·iat / 布尔筛选',
          '<strong>13.4 数据的统计函数</strong>：七大统计函数 / describe / axis',
          '<strong>13.5 数据的基本操作</strong>：增加·修改·删除 / 排序 sort_values / 排名 rank',
          '<strong>13.6 数据的汇总与重采样</strong>：groupby / agg / pivot·pivot_table / crosstab / resample',
          '<strong>13.7 数据的拆分与合并</strong>：切片拆分 / concat 合并',
          '<strong>13.8 数据的清洗</strong>：异常值 / 缺失值 / 重复值',
          '<strong>13.9 数据的导出</strong>：to_excel / to_csv / to_sql',
          '<strong>13.10 本章小结</strong> + <strong>练习题</strong>'
        ]}
      ]
    },

    /* ============= 1. 创建 Series ============= */
    {
      id: 'series',
      title: '13.1.1 创建 Series 数据',
      eyebrow: '第 13 章',
      lead: 'Series 是 pandas 提供的一维数组，由「索引 + 值」两部分组成，看起来很像一个字典：左边是标签，右边是数据。它和 numpy 数组最大的区别就是多了索引，所以能按名字取数，而不是只能按位置。',
      blocks: [
        { type: 'h2', text: '13.1.1.1 Series 是什么' },
        { type: 'p', html: 'pandas 常用的数据结构有四种，本章重点讲前三种：' },
        { type: 'table', head: ['数据结构', '维度', '通俗理解', '本章是否重点'], rows: [
          ['<code>Series</code>', '一维', '带标签的一列数据，像 Excel 里的一列', '<strong>是</strong>'],
          ['<code>DataFrame</code>', '二维', '带标签的整张表格，像 Excel 的一个工作表', '<strong>是（最核心）</strong>'],
          ['<code>DatetimeIndex</code>', '一维', '时间序列，索引是日期时间', '<strong>是</strong>'],
          ['<code>Panel</code>', '三维', '多个表格叠在一起', '了解即可（已不推荐使用）']
        ]},
        { type: 'tip', kind: 'info', title: '一句话理解', body: '<strong>Series</strong> 就是「<strong>一列带名字的数据</strong>」——值在右、索引在左。<strong>DataFrame</strong> 就是「<strong>若干列 Series 拼成的一张表</strong>」——它有行索引（每行的名字）和列索引（每列的名字）。搞懂了 Series，DataFrame 就是水到渠成。' },
        { type: 'h2', text: '13.1.1.2 三种创建方式' },
        { type: 'p', html: '创建 Series 有三种常见方式：<strong>① 只给值</strong>（自动生成从 0 开始的整数索引）；<strong>② 给值 + 指定索引</strong>；<strong>③ 用字典创建</strong>（字典的「键」自动变成索引）。' },
        { type: 'code', name: 'ex13_1.py', stdCode:
`${HEAD}
print('默认索引创建Series对象为：')
s1 = pd.Series(range(1, 30, 8))
print(s1)
print('指定索引创建Series对象为：')
s2 = pd.Series([90, 78, 85], index=['李同学', '方同学', '周同学'])
print(s2)
print('使用字典创建Series对象为：')
s3 = pd.Series({'高数': 95, '英语': 120, 'Python': 86})
print(s3)`,
          expected: EXP('ex13_1') },
        { type: 'tip', kind: 'warn', title: '为什么代码里总跟着一句 set_option', body: 'pandas 默认按「字符个数」计算列宽，而中文的显示宽度是英文的两倍，于是<strong>列名和数据就会错位</strong>。加上 <code>pd.set_option(\'display.unicode.east_asian_width\', True)</code> 之后，pandas 会按东亚字符的实际宽度对齐。<strong>本页所有示例都加了这一行，你自己写代码时也建议加上。</strong>' },
        { type: 'p', html: 'Series 有三个最重要的属性：<code>values</code>（值）、<code>index</code>（索引）、<code>dtype</code>（数据类型）。它们分别对应「<strong>数据是什么、每行叫什么、存成什么类型</strong>」。' },
        { type: 'code', name: 'ex13_2.py', stdCode:
`import pandas as pd

s = pd.Series([90, 78, 85], index=['李同学', '方同学', '周同学'], name='成绩')
print('值   values：', s.values)
print('索引 index ：', list(s.index))
print('类型 dtype ：', s.dtype)
print('长度 size  ：', s.size)
print()
print(s)`,
          expected: EXP('ex13_2') },
        { type: 'tip', kind: 'info', title: '索引让 Series 能「按名字取数」', body: '因为有了索引，你可以写 <code>s[\'李同学\']</code> 直接拿到 90 分，而不用去数它是第几个。这也是 pandas 比 numpy 更适合处理「表格数据」的原因——<strong>现实里的数据几乎都带标签</strong>（姓名、日期、商品编号）。' }
      ]
    },

    /* ============= 2. 创建 DataFrame ============= */
    {
      id: 'dataframe',
      title: '13.1.2 创建 DataFrame 数据',
      eyebrow: '第 13 章',
      lead: 'DataFrame 是二维的表格型数据结构，是 pandas 里最核心、用得最多的类型。它由三部分组成：行索引 index、列索引 columns、值 data。理解了这三要素，后面的取数、筛选、分组就都有了抓手。',
      blocks: [
        { type: 'widget', widget: 'dfanatomy', title: '交互演示：DataFrame 的三个组成部分', sub: '把鼠标移到表头或行标签上试试' },
        { type: 'h2', text: '13.1.2.1 用二维列表创建' },
        { type: 'p', html: '把一个<strong>二维列表</strong>交给 <code>pd.DataFrame()</code>，再用 <code>index</code> 指定行标签、<code>columns</code> 指定列标签，就得到一张完整的表格。注意：<code>data</code> 里<strong>每一行的元素个数必须等于 columns 的个数</strong>，否则会报错。' },
        { type: 'code', name: 'ex13_3.py', stdCode:
`${HEAD}
data = [['男', 43, 44], ['女', 35, 45], ['男', 42, 38],
        ['男', 25, 35], ['女', 37, 40]]
index = ["孙同学", "江同学", "张同学", "汪同学", "吴同学"]
columns = ['性别', '客观题', '主观题']
s1 = pd.DataFrame(data=data, index=index, columns=columns)
print(s1)`,
          expected: EXP('ex13_3') },
        { type: 'p', html: '如果不指定 <code>index</code> 和 <code>columns</code>，pandas 会自动生成<strong>从 0 开始的非负整数</strong>作为行列索引。' },
        { type: 'code', name: 'ex13_4.py', stdCode:
`${HEAD}
data = [['男', 43, 44], ['女', 35, 45], ['男', 42, 38],
        ['男', 25, 35], ['女', 37, 40]]
s1 = pd.DataFrame(data=data)
print(s1)`,
          expected: EXP('ex13_4') },
        { type: 'h2', text: '13.1.2.2 用字典创建' },
        { type: 'p', html: '用字典创建更符合直觉：<strong>字典的「键」变成列名，「值」（一个列表）变成这一列的数据</strong>。这种方式在实际工作中最常用，因为从数据库或接口拿到的数据常常就是这种「按列组织」的格式。' },
        { type: 'code', name: 'ex13_5.py', stdCode:
`${HEAD}
s1 = pd.DataFrame({
    '性别': ["男", "女", "男", "男", "女"],
    '客观题': [43, 35, 42, 25, 37],
    '主观题': [44, 45, 38, 35, 40]
}, index=["孙同学", "江同学", "张同学", "汪同学", "吴同学"])
print(s1)`,
          expected: EXP('ex13_5') },
        { type: 'tip', kind: 'warn', title: '字典创建时列的顺序', body: '在 Python 3.7 及以上版本中，字典<strong>会保持插入顺序</strong>，所以上面代码里列的先后就是 <code>性别 → 客观题 → 主观题</code>。如果顺序不是你要的，可以在创建后再用 <code>df = df[[\'客观题\',\'主观题\',\'性别\']]</code> 调整。' },
        { type: 'h2', text: '13.1.2.3 从字典到表格：一次对照' },
        { type: 'code', name: 'ex13_6.py', stdCode:
`import pandas as pd

d = {'性别': ["男", "女", "男"], '客观题': [43, 35, 42], '主观题': [44, 45, 38]}
df = pd.DataFrame(d, index=["孙同学", "江同学", "张同学"])

print('列索引 columns：', list(df.columns))
print('行索引 index  ：', list(df.index))
print('形状 shape    ：', df.shape, '→', df.shape[0], '行', df.shape[1], '列')
print('值 values 的类型：', type(df.values).__name__)
print()
print(df.values)`,
          expected: EXP('ex13_6') }
      ]
    },

    /* ============= 3. 创建时间序列 ============= */
    {
      id: 'timeseries',
      title: '13.1.3 创建时间序列数据',
      eyebrow: '第 13 章',
      lead: '时间序列就是「索引是日期时间」的数据。pandas 提供了 date_range() 函数来批量生成日期，只要给出起点、终点（或个数）和时间间隔，它就能把整条时间轴铺开。这是做销售统计、日志分析的基础。',
      blocks: [
        { type: 'h2', text: '13.1.3.1 date_range() 的四个参数' },
        { type: 'syntax', html: `pd.date_range(start=None, end=None, periods=None, freq='D')` },
        { type: 'table', head: ['参数', '作用', '说明'], rows: [
          ['<code>start</code>', '起始日期', '可以是字符串 <code>\'20240618\'</code>，也可以是 <code>\'2024-06-18\'</code>'],
          ['<code>end</code>', '结束日期', '与 <code>periods</code> 二者<strong>至少给一个</strong>；两个都给则按 freq 走到不超过 end'],
          ['<code>periods</code>', '要生成的数据个数', '给定了 <code>start</code> 和 <code>periods</code>，就不需要 <code>end</code>'],
          ['<code>freq</code>', '时间间隔', '默认 <code>\'D\'</code>（每天），可加数字前缀如 <code>\'10D\'</code>、<code>\'2H\'</code>']
        ]},
        { type: 'h2', text: '13.1.3.2 freq 常用取值' },
        { type: 'table', head: ['取值', '含义', '取值', '含义'], rows: [
          ['<code>D</code>', '每天（默认）', '<code>H</code>', '每小时'],
          ['<code>W</code>', '每周', '<code>T</code> / <code>min</code>', '每分钟'],
          ['<code>M</code>', '每月<strong>最后一天</strong>', '<code>Y</code> / <code>A</code>', '每年<strong>最后一天</strong>'],
          ['<code>MS</code>', '每月<strong>第一天</strong>', '<code>YS</code>', '每年<strong>第一天</strong>']
        ]},
        { type: 'tip', kind: 'warn', title: 'M 和 MS 差一天，Y 和 YS 差一年', body: '这是最容易记混的地方：<code>M</code> 取的是<strong>月末</strong>最后一天，<code>MS</code> 取的是<strong>月初</strong>第一天；<code>Y</code> 取<strong>年末</strong>最后一天，<code>YS</code> 取<strong>年初</strong>第一天。做月度报表时，究竟要「每月 1 号」还是「每月最后一天」，选错了整张表就偏了。' },
        { type: 'code', name: 'ex13_7.py', stdCode:
`import pandas as pd

print('间隔2小时，4个数据:')
print(pd.date_range(start='20240618', periods=4, freq='2H'))
print('间隔10天:')
print(pd.date_range(start='20240601', end='20240630', freq='10D'))
print('间隔1月，月末最后一天:')
print(pd.date_range(start='20240101', end='20240531', freq='M'))
print('间隔1年，5个数据，年初第一天：')
print(pd.date_range(start='20230101', periods=5, freq='YS'))`,
          expected: EXP('ex13_7') },
        { type: 'tip', kind: 'info', title: '新旧版本差异（了解即可）', body: '上面的 <code>\'2H\'</code>、<code>\'M\'</code>、<code>\'Y\'</code> 在 pandas 1.x 里是标准写法。从 pandas 2.2 开始，官方建议改成小写 <code>\'2h\'</code>，并把 <code>\'M\'</code> 换成 <code>\'ME\'</code>、<code>\'Y\'</code> 换成 <code>\'YE\'</code>（<code>\'MS\'</code>、<code>\'YS\'</code> 不变），旧的写法会给出提示但暂时仍能用。<strong>本课件运行的是 pandas 1.5.3，所以按教材写法即可。</strong>' },
        { type: 'h2', text: '13.1.3.3 把日期变成 DataFrame 的索引' },
        { type: 'code', name: 'ex13_8.py', stdCode:
`import pandas as pd

# 生成 6 天的日期，作为行索引
dates = pd.date_range(start='2024-06-01', periods=6, freq='D')
df = pd.DataFrame({'销量': [20, 15, 25, 30, 10, 22]}, index=dates)
print(df)
print()
print('索引类型：', type(df.index).__name__)
print('取 6 月 3 日那天的数据：')
print(df.loc['2024-06-03'])`,
          expected: EXP('ex13_8') }
      ]
    },

    /* ============= 4. 读取文件中的数据 ============= */
    {
      id: 'read_file',
      title: '13.2 读取文件中的数据',
      eyebrow: '第 13 章',
      lead: '真实的数据不会手写在代码里，而是放在 Excel、csv、txt 甚至网页表格中。pandas 为每种来源都提供了对应的读取函数，读进来就直接变成 DataFrame，后面所有操作都能用上。',
      blocks: [
        { type: 'h2', text: '13.2.1 读取 Excel 文件：read_excel()' },
        { type: 'syntax', html: `pandas.read_excel(io, sheet_name=0, header=0, names=None, index_col=None, usecols=None)` },
        { type: 'table', head: ['参数', '作用', '常见取值'], rows: [
          ['<code>io</code>', '要读取的文件', '字符串路径，如 <code>\'d:/cj.xlsx\'</code>'],
          ['<code>sheet_name</code>', '读哪张工作表', '<code>0</code>=第一张（默认）；<code>None</code>=全部；<code>\'Sheet2\'</code>=按名字；<code>[0,1,\'Sheet3\']</code>=多张'],
          ['<code>header</code>', '哪一行当列名', '默认 <code>0</code>（第一行）；<code>None</code> 表示数据没有标题行'],
          ['<code>names</code>', '自定义列名列表', '配合 <code>header=None</code> 使用'],
          ['<code>index_col</code>', '哪一列当行索引', '默认 <code>None</code>；<code>0</code> 表示用第 0 列'],
          ['<code>usecols</code>', '只读取哪些列', '<code>[0,1,4,5]</code> 按位置；也可以写列名列表']
        ]},
        { type: 'tip', kind: 'info', title: 'sheet_name 的四种写法', body: '<code>sheet_name=0</code> 读第一张表；<code>sheet_name=\'Sheet2\'</code> 按名字读第二张表（等价于 <code>sheet_name=1</code>）；<code>sheet_name=None</code> 一次读出<strong>所有</strong>工作表，返回一个「表名 → DataFrame」的字典；<code>sheet_name=[0,1,\'Sheet3\']</code> 读出指定的多张表。<strong>只读第一张时不用写这个参数。</strong>' },
        { type: 'code', name: 'ex13_9.py', refOnly: true, refNote: '需要本机安装 pandas + openpyxl，浏览器环境无法运行（没有 Excel 读写库）', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

# 读取整个 Excel 文件，默认读第一张工作表
df1 = pd.read_excel('d:/cj.xlsx')
print(df1.head())          # 输出前 5 条，与 print(df1[:5]) 等价

# 只读第 0、1、4、5 列，并指定第 0 列（姓名）为行索引
df2 = pd.read_excel('d:/cj.xlsx', index_col=0, usecols=[0, 1, 4, 5])
print(df2.head())

# 数据没有标题行时，用 header=None + names 自己起列名
df3 = pd.read_excel('d:/cj.xlsx', header=None,
                    names=['姓名', '学号', '班级', '性别', '客观题', '主观题'])
print(df3.head())

# 一次读取所有工作表，返回字典
sheets = pd.read_excel('d:/cj.xlsx', sheet_name=None)
print(sheets.keys())` },
        { type: 'tip', kind: 'warn', title: '本页把 Excel 换成了 csv（重要）', body: '浏览器里的 pandas <strong>没有 Excel 读写库（openpyxl）</strong>，所以 <code>read_excel</code> / <code>to_excel</code> 无法在网页中运行，上面这段标了<strong>「参考代码」</strong>。<br>好消息是：<strong>read_excel 和 read_csv 的参数几乎完全一样</strong>——<code>header</code>、<code>names</code>、<code>index_col</code>、<code>usecols</code> 的用法一模一样，只是 read_csv 没有 <code>sheet_name</code>。<br>所以下面所有示例都用<strong>内容完全相同的 <code>cj.csv</code></strong> 来演示，你在本机换成 <code>pd.read_excel(\'d:/cj.xlsx\')</code> 就能跑通同样的逻辑。' },
        { type: 'h2', text: '13.2.2 读取 csv 文件：read_csv()' },
        { type: 'p', html: 'csv（逗号分隔值）是最通用的数据交换格式。用 <code>usecols</code> 可以只取需要的列，用 <code>encoding</code> 指定编码（中文文件常用 <code>\'utf-8\'</code> 或 <code>\'gbk\'</code>，选错会出现乱码）。' },
        { type: 'code', name: 'ex13_10.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

# 只读取第 0、4、5 列（姓名、客观题、主观题）
df = pd.read_csv('cj.csv', usecols=[0, 4, 5], encoding='utf-8')
print(df.head())`,
          expected: EXP('ex13_10'), files: F.cj },
        { type: 'widget', widget: 'csvparams', title: '交互演示：read_csv 的参数怎么影响结果', sub: '切换参数，看表格形状怎么变' },
        { type: 'h2', text: '13.2.3 读取 txt 文件：read_csv() 的 sep 参数' },
        { type: 'p', html: 'txt 文件也能用 <code>read_csv()</code> 读，只要用 <code>sep</code> 告诉 pandas「用什么符号分隔」。制表符分隔的文件写 <code>sep=\'\\t\'</code>，空格分隔写 <code>sep=\'\\s+\'</code>。' },
        { type: 'code', name: 'ex13_11.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

# txt 文件用制表符分隔，需要指定 sep='\\t'
df = pd.read_csv('cj.txt', sep='\\t', usecols=[0, 4, 5], encoding='utf-8')
print(df)`,
          expected: EXP('ex13_11'), files: F.cjtxt },
        { type: 'h2', text: '13.2.4 读取网页表格：read_html()' },
        { type: 'p', html: '<code>read_html()</code> 能把网页里所有 <code>&lt;table&gt;</code> 标签抓下来，<strong>返回一个 DataFrame 的列表</strong>，用下标取第几张表。注意：它<strong>不能像 read_csv 那样用 usecols 挑列</strong>，得先全部读进来再筛。' },
        { type: 'code', name: 'ex13_12.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

# read_html 返回的是「表格列表」，一个页面可能有多个表格
tables = pd.read_html('table.html')
print('共读到', len(tables), '个表格')
print('第 1 个表格：')
print(tables[0])

# 也可以直接用下标取，效果一样
df = pd.read_html('table.html')[0]
print()
print('取第 3 行：')
print(df.iloc[2])`,
          expected: EXP('ex13_12'), files: F.html },
        { type: 'tip', kind: 'warn', title: 'read_html 依赖三个库', body: '<code>read_html()</code> 需要 <code>lxml</code>、<code>beautifulsoup4</code>、<code>html5lib</code> 三个库，缺一个都会报 <code>ImportError</code>。本页运行环境已经全部装好，所以可以直接跑；你在本机用之前记得先 <code>pip install lxml beautifulsoup4 html5lib</code>。' },
        { type: 'h2', text: '13.2.5 读进来先看一眼：head / tail / shape / info' },
        { type: 'p', html: '数据读进来后，别急着分析，先「<strong>看一眼</strong>」：前几行长什么样？一共多少行多少列？每列是什么类型？有没有缺失？这几个函数能帮你快速摸底。' },
        { type: 'code', name: 'ex13_13.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
print('前 3 行：')
print(df.head(3))
print()
print('后 2 行：')
print(df.tail(2))
print()
print('形状 shape：', df.shape, '→', df.shape[0], '行', df.shape[1], '列')
print('列名 columns：', list(df.columns))
print('行数 len：', len(df))`,
          expected: EXP('ex13_13'), files: F.cj },
        { type: 'code', name: 'ex13_14.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
print('每列的数据类型和缺失情况：')
df.info()`,
          expected: EXP('ex13_14'), files: F.cj }
      ]
    },

    /* ============= 5. 数据的访问与条件筛选 ============= */
    {
      id: 'access',
      title: '13.3 数据的访问与条件筛选',
      eyebrow: '第 13 章',
      lead: '表格读进来了，接下来就是「把想要的那部分挑出来」。DataFrame 提供四个取数函数：loc()、iloc()、at()、iat()。记不住没关系，抓住一个规律就够了——名字里带 i 的用「整数下标」，不带的用「标签名字」。',
      blocks: [
        { type: 'widget', widget: 'dfslice', title: '交互演示：四种取数方式一次看懂', sub: '点按钮切换写法，观察哪些格子被选中' },
        { type: 'h2', text: '13.3.1 四个函数的分工' },
        { type: 'table', head: ['函数', '用什么定位', '返回什么', '典型场景'], rows: [
          ['<code>loc</code>', '<strong>标签</strong>（行名、列名）', '可以多行多列（DataFrame）', '<code>df.loc[\'孙同学\', \'客观题\']</code>'],
          ['<code>iloc</code>', '<strong>整数下标</strong>（第几行、第几列）', '可以多行多列（DataFrame）', '<code>df.iloc[0, 2]</code>'],
          ['<code>at</code>', '<strong>标签</strong>', '只返回<strong>单个值</strong>，最快', '<code>df.at[\'孙同学\', \'客观题\']</code>'],
          ['<code>iat</code>', '<strong>整数下标</strong>', '只返回<strong>单个值</strong>，最快', '<code>df.iat[0, 2]</code>']
        ]},
        { type: 'tip', kind: 'info', title: '一句话记住', body: '<strong>i 就是 integer（整数）</strong>：<code>iloc</code> / <code>iat</code> 用数字下标，<code>loc</code> / <code>at</code> 用标签名字。另外 <strong>a 结尾的 at / iat 只取一个值</strong>，另外两个可以取一片。' },
        { type: 'tip', kind: 'warn', title: '切片时最坑的一条：loc 含尾巴，iloc 不含', body: '这是本章最容易出错的地方：<br><code>df.loc[\'孙同学\':\'张同学\']</code> —— <strong>包含</strong>「张同学」这一行（标签切片，两端都算）。<br><code>df.iloc[0:3]</code> —— <strong>不包含</strong>第 3 行（位置切片，和列表一样左闭右开）。<br>原因是 <code>loc</code> 按「名字」切，而名字没有「下一个」的概念，所以只能两端都取。' },
        { type: 'h2', text: '13.3.2 DataFrame 数据访问实例（loc）' },
        { type: 'code', name: 'ex13_15.py', stdCode:
`${HEAD}
df = pd.DataFrame({
    '性别': ["男", "女", "男", "男", "女"],
    '班级': ["1班", "2班", "3班", "4班", "5班"],
    '客观题': [43, 35, 42, 25, 37],
    '主观题': [44, 45, 38, 35, 40]
}, index=["孙同学", "江同学", "张同学", "汪同学", "吴同学"])
print(df)
print('取指定多行：')
print(df.loc[['孙同学', '张同学']])
print('取标签切片（含两端）：')
print(df.loc['孙同学':'张同学'])
print('取行 + 取列：')
print(df.loc['孙同学':'张同学', ['客观题', '主观题']])
print('取所有行的两列：')
print(df.loc[:, ['客观题', '主观题']])
print('取单个值 at：')
print(df.at["孙同学", "客观题"])`,
          expected: EXP('ex13_15') },
        { type: 'p', html: '上面这段代码还可以用 <code>iloc</code> 写成等价形式，运行结果<strong>完全一样</strong>——只是把名字换成了下标。' },
        { type: 'code', name: 'ex13_16.py', stdCode:
`${HEAD}
df = pd.DataFrame({
    '性别': ["男", "女", "男", "男", "女"],
    '班级': ["1班", "2班", "3班", "4班", "5班"],
    '客观题': [43, 35, 42, 25, 37],
    '主观题': [44, 45, 38, 35, 40]
}, index=["孙同学", "江同学", "张同学", "汪同学", "吴同学"])
print(df.iloc[[0, 2]])        # 等价于 df.loc[['孙同学','张同学']]
print(df.iloc[:3])            # 等价于 df.loc['孙同学':'张同学']（注意不含第 3 行）
print(df.iloc[:3, [2, 3]])    # 前 3 行、第 2~3 列
print(df.iloc[:, [2, 3]])     # 所有行的第 2~3 列
print(df.iat[0, 2])           # 等价于 df.at['孙同学','客观题']`,
          expected: EXP('ex13_16') },
        { type: 'tip', kind: 'warn', title: 'df.客观题 和 df[\'客观题\'] 是一回事', body: '在 pandas 里，<code>df.客观题</code> 这种「点属性」写法等价于 <code>df[\'客观题\']</code>，都是取一列。<strong>但点属性写法有坑</strong>：如果列名和 DataFrame 自带的方法重名（比如叫 <code>count</code>、<code>sum</code>、<code>index</code>），点属性就会取到方法而不是列。所以<strong>推荐一律用方括号 <code>df[\'列名\']</code></strong>。' },
        { type: 'h2', text: '13.3.3 条件筛选：用布尔表达式挑数据' },
        { type: 'p', html: '把一个<strong>布尔序列</strong>当索引用，就能挑出满足条件的行。多条件组合必须用 <code>&amp;</code>（与）、<code>|</code>（或）、<code>~</code>（非），<strong>不能用 and / or / not</strong>，而且<strong>每个条件都要加括号</strong>。' },
        { type: 'code', name: 'ex13_17.py', stdCode:
`${HEAD}
df = pd.DataFrame({
    '性别': ["男", "女", "男", "男", "女"],
    '班级': ["1班", "2班", "3班", "4班", "5班"],
    '客观题': [43, 35, 42, 25, 37],
    '主观题': [44, 45, 38, 35, 40]
}, index=["孙同学", "江同学", "张同学", "汪同学", "吴同学"])
print('客观题大于 35 且主观题大于 40：')
print(df[(df.客观题 > 35) & (df.主观题 > 40)])
print('行索引等于江同学：')
print(df[df.index == '江同学'][['客观题', '主观题']])
print('再按行求和：')
print(df[df.index == '江同学'][['客观题', '主观题']].sum(axis=1))
print('行索引在给定集合中的最大值：')
print(df[df.index.isin(['孙同学', '张同学'])]['客观题'].max())
print('客观题在 35~40 之间：')
print(df[df['客观题'].between(35, 40)])`,
          expected: EXP('ex13_17') },
        { type: 'tip', kind: 'danger', title: '三个必踩的坑', body: '① <strong>括号不能省</strong>：<code>df[df.客观题&gt;35 &amp; df.主观题&gt;40]</code> 会报错，因为 <code>&amp;</code> 的优先级比 <code>&gt;</code> 高，必须先算比较再算与。<br>② <strong>不能用 and</strong>：<code>and</code> 是 Python 关键字，作用在整列上会报 <code>ValueError: The truth value of a Series is ambiguous</code>，必须用 <code>&amp;</code>。<br>③ <strong>用 <code>~</code> 取反</strong>：想要「不等于」写 <code>df[~(df.性别 == \'男\')]</code>，不能写 <code>not</code>。' },
        { type: 'p', html: '同样的条件，用 <code>df.loc[条件]</code> 也能写，结果一致。<strong>推荐用 <code>df.loc[...]</code> 的写法</strong>，因为它更明确、也更不容易触发警告。' },
        { type: 'code', name: 'ex13_18.py', stdCode:
`${HEAD}
df = pd.DataFrame({
    '性别': ["男", "女", "男", "男", "女"],
    '班级': ["1班", "2班", "3班", "4班", "5班"],
    '客观题': [43, 35, 42, 25, 37],
    '主观题': [44, 45, 38, 35, 40]
}, index=["孙同学", "江同学", "张同学", "汪同学", "吴同学"])
print(df.loc[(df.客观题 > 35) & (df.主观题 > 40)])
print(df.loc[df.index == '江同学'][['客观题', '主观题']])
print(df.loc[df.index.isin(['孙同学', '张同学'])]['客观题'].max())
print(df.loc[df['客观题'].between(35, 40)])`,
          expected: EXP('ex13_18') },
        { type: 'h2', text: '13.3.4 Series 数据的访问与筛选' },
        { type: 'p', html: 'Series 的取数和 DataFrame 思路一样：<code>s[[\'标签1\',\'标签2\']]</code> 按标签取多个，<code>s[\'起\':\'止\']</code> 按标签切片（<strong>含两端</strong>），条件筛选同样传布尔序列。' },
        { type: 'code', name: 'ex13_19.py', stdCode:
`${HEAD}
print('使用字典创建Series对象为：')
s1 = pd.Series({'高数': 95, '英语': 120, 'Python': 86})
print(s1)
print('访问高数及其分数：')
print(s1[['高数']])
print('访问高数、Python 及其分数：')
print(s1[['高数', 'Python']])
print('访问从高数到Python及其分数：')
print(s1['高数':'Python'])`,
          expected: EXP('ex13_19') },
        { type: 'code', name: 'ex13_20.py', stdCode:
`${HEAD}
print('使用字典创建Series对象为：')
s1 = pd.Series({'高数': 95, '英语': 120, 'Python': 86})
print(s1)
print('访问高数及其分数：')
print(s1.loc[['高数']])            # 等价于 print(s1.iloc[[0]])
print('访问高数、Python 及其分数：')
print(s1.loc[['高数', 'Python']])  # 等价于 print(s1.iloc[[0, 2]])
print('访问从高数到Python及其分数：')
print(s1.loc['高数':'Python'])     # 等价于 print(s1.iloc[0:3])`,
          expected: EXP('ex13_20') },
        { type: 'code', name: 'ex13_21.py', stdCode:
`${HEAD}
s1 = pd.Series({'高数': 95, '英语': 120, 'Python': 86})
print(s1)
print('查看 s1 中成绩在 [90, 95] 的数据：')
print(s1[s1.between(90, 95)])
print('查看 s1 中 90 分以上的数据：')
print(s1[s1 > 90])
print('查看 s1 中大于 95 或者小于等于 90 的数据：')
print(s1[(s1 > 95) | (s1 <= 90)])   # 条件表达式两侧的括号不能省略`,
          expected: EXP('ex13_21') }
      ]
    },

    /* ============= 6. 数据的统计函数 ============= */
    {
      id: 'stats',
      title: '13.4 数据的统计函数',
      eyebrow: '第 13 章',
      lead: 'Series 和 DataFrame 都内置了一套统计函数，不用写循环就能算出求和、平均、最大最小、中位数、标准差、方差。这些函数会自动跳过缺失值和文本列，非常省心。',
      blocks: [
        { type: 'h2', text: '13.4.1 七个常用统计函数' },
        { type: 'table', head: ['函数', '含义', '举例'], rows: [
          ['<code>sum()</code>', '求和', '<code>s1.sum()</code>'],
          ['<code>max()</code>', '最大值', '<code>s1.max()</code>'],
          ['<code>min()</code>', '最小值', '<code>s1.min()</code>'],
          ['<code>mean()</code>', '平均值', '<code>s1.mean()</code>'],
          ['<code>median()</code>', '中位数', '<code>s1.median()</code>'],
          ['<code>std()</code>', '标准差', '<code>s1.std()</code>'],
          ['<code>var()</code>', '方差', '<code>s1.var()</code>']
        ]},
        { type: 'tip', kind: 'info', title: '平均数 vs 中位数', body: '<strong>平均数</strong>把所有数加起来再除，容易被极端值拉偏；<strong>中位数</strong>是排好序后正中间的那个数，更「抗干扰」。比如 5 个人月薪分别是 3000、3500、4000、4500、50000，平均数是 13000（被最后一个人拉高了），中位数却是 4000——<strong>后者更能代表「大多数人的水平」</strong>。这就是为什么房价、工资通常看中位数。' },
        { type: 'h2', text: '13.4.2 Series 的统计' },
        { type: 'code', name: 'ex13_22.py', stdCode:
`import pandas as pd

s1 = pd.Series({'C#': 80, '高数': 95, 'Python': 88, 'Java': 97, '英语': 90})
print(s1)
print('s1的中值:', s1.median())
print('s1的平均值:', s1.mean())
print('s1的最大值:', s1.max())
print('s1的最小值:', s1.min())
print('s1的和:', s1.sum())
print('s1的标准差:', s1.std())
print('s1的方差:', s1.var())`,
          expected: EXP('ex13_22') },
        { type: 'tip', kind: 'warn', title: '标准差和方差差一个「平方」', body: '<strong>方差</strong>是每个数减平均数的差、平方后求平均，单位是「原单位的平方」；<strong>标准差</strong>是方差开根号，单位回到原来。<code>s1.var()</code> 和 <code>s1.std()</code> 满足 <code>std = sqrt(var)</code>。两者都衡量数据「散不散」——越大说明成绩差距越大。' },
        { type: 'h2', text: '13.4.3 DataFrame 的统计与 axis' },
        { type: 'p', html: 'DataFrame 调用统计函数时，<strong>默认对每一列分别计算</strong>（<code>axis=0</code>），返回一个以列名为索引的 Series。想「按行」计算就把 <code>axis</code> 设成 <code>1</code>。' },
        { type: 'tip', kind: 'warn', title: '表里有文本列时，求平均要加 numeric_only', body: '像「姓名」「性别」「班级」这样的<strong>文本列没法求平均</strong>。<br>新版本 pandas 要求你<strong>明确表态</strong>这些列怎么办，所以要写成 <code>df.mean(numeric_only=True)</code>——意思是「只算数值列，文本列跳过」。<br>如果不写，pandas 会给出一个 <code>FutureWarning</code> 提示你（旧版本是直接忽略文本列，新版本不再默认这么做）。<strong>养成显式写 <code>numeric_only=True</code> 的习惯</strong>，代码在哪个版本都不会出问题。' },
        { type: 'code', name: 'ex13_23.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
print('原始表格（注意"性别""班级"是文本列）：')
print(df.head(3))
print()
print('直接求平均 —— 用 numeric_only=True 告诉 pandas 只算数值列：')
print(df.mean(numeric_only=True))
print()
print('各列最大值（axis=0，默认；max 对文本列也有效，取字典序最大的那个）：')
print(df.max())`,
          expected: EXP('ex13_23'), files: F.cj },
        { type: 'tip', kind: 'info', title: 'pandas 的 axis 和 numpy 是一致的', body: '这一点常被搞混，其实两个库的规则相同：<strong>axis=0 表示「沿着行的方向往下走」</strong>，也就是把每一列的数字汇总起来；<strong>axis=1 表示「沿着列的方向往右走」</strong>，把每一行的数字汇总起来。<br>记法：<strong>axis 指的是「被压缩掉的那个方向」</strong>——<code>axis=0</code> 压掉行，得到每列的结果；<code>axis=1</code> 压掉列，得到每行的结果。' },
        { type: 'code', name: 'ex13_24.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv', usecols=[4, 5])
print('按列求和（axis=0，默认）：')
print(df.sum())
print()
print('按行求和 —— 每个学生的总分（axis=1）：')
print(df.sum(axis=1))
print()
print('按行求最大值：')
print(df.max(axis=1))`,
          expected: EXP('ex13_24'), files: F.cj },
        { type: 'h2', text: '13.4.4 describe()：一次看全所有统计量' },
        { type: 'p', html: '<code>describe()</code> 会一次性给出<strong>个数、平均值、标准差、最小值、四分位数、最大值</strong>，是做数据探索时最先敲的一条命令。' },
        { type: 'code', name: 'ex13_25.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv', usecols=[4, 5])
print(df.describe().round(2))
print()
print('四分之一分位数（25%）：')
print(df.quantile(0.25))`,
          expected: EXP('ex13_25'), files: F.cj },
        { type: 'tip', kind: 'info', title: '四分位数怎么看', body: '把数据从小到大排队，<strong>25%</strong> 表示「有四分之一的数比它小」，<strong>50%</strong> 就是中位数，<strong>75%</strong> 表示「有四分之三的数比它小」。<code>describe()</code> 里的 <code>count</code> 是<strong>非空值的个数</strong>——如果它小于总行数，说明这一列有缺失值。' }
      ]
    },

    /* ============= 7. 数据的增加、修改和删除 ============= */
    {
      id: 'modify',
      title: '13.5.1 数据的增加、修改和删除',
      eyebrow: '第 13 章',
      lead: '数据到手后，经常要「补一列附加题分数」「改掉写错的名字」「删掉不合格的记录」。pandas 对增、改、删各有对应的写法，核心口诀是：<strong>增加用赋值，修改用定位，删除用 drop</strong>。',
      blocks: [
        { type: 'h2', text: '13.5.1.1 增加数据：按列增加' },
        { type: 'p', html: '最直接的方式是<strong>给一个不存在的列名赋值</strong>，新列会加在最后；如果想插在中间，用 <code>insert(位置, 列名, 数据)</code>。' },
        { type: 'code', name: 'ex13_26.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(5)
df['附加题'] = [10, 7, 8, 5, 7]      # 新列加在最后一列
print(df)`,
          expected: EXP('ex13_26'), files: F.cj },
        { type: 'code', name: 'ex13_27.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(5)
df.insert(4, '附加题', [10, 7, 8, 5, 7])   # 插到第 4 列的位置
print(df)`,
          expected: EXP('ex13_27'), files: F.cj },
        { type: 'tip', kind: 'warn', title: '赋值时列的个数必须对上', body: '新列的数据长度<strong>必须等于行数</strong>，否则报 <code>ValueError: Length of values does not match length of index</code>。另外 <code>insert()</code> 的<strong>第一个参数是插入位置的序号</strong>（从 0 开始），插进去之后原来的列会自动往右挪，<strong>列名不能重复</strong>。' },
        { type: 'h2', text: '13.5.1.2 增加数据：按行增加' },
        { type: 'p', html: '按行增加用 <code>df.loc[新行标签] = [各列的值]</code>。如果这个标签<strong>还不存在</strong>，pandas 就自动在末尾加一行。' },
        { type: 'code', name: 'ex13_28.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(5)
print('原来的行索引：', list(df.index))
df.loc[5] = ['钱同学', 'J0115', '5班', '女', 25, 50]
print(df)
print('现在的行索引：', list(df.index))`,
          expected: EXP('ex13_28'), files: F.cj },
        { type: 'p', html: '要一次加<strong>多行</strong>，用 <code>pd.concat()</code> 把两个 DataFrame 上下拼起来。' },
        { type: 'code', name: 'ex13_29.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
df1 = df[:3]        # 前 3 条
df2 = df[11:]       # 后 3 条
df3 = pd.concat([df1, df2])
print(df3)
print()
print('合并后的行数：', len(df3), '（索引保留了原来的编号）')`,
          expected: EXP('ex13_29'), files: F.cj },
        { type: 'tip', kind: 'danger', title: '教材里的 df.append() 已经不能用了', body: '老版本教材（包括本 PPT）用 <code>df1.append(df2)</code> 来追加行。这个方法在 pandas 1.4 被标记为<strong>不推荐</strong>，在 <strong>pandas 2.0 中被彻底移除</strong>，新版 pandas 里调用会直接报 <code>AttributeError: \'DataFrame\' object has no attribute \'append\'</code>。<br><strong>统一改用 <code>pd.concat([df1, df2])</code></strong> 即可，功能完全一样。本课件运行的是 pandas 1.5.3，<code>append</code> 虽然还能跑但会给出警告，所以示例里一律用 <code>concat</code>。' },
        { type: 'h2', text: '13.5.1.3 修改数据：改行列标签' },
        { type: 'p', html: '给 <code>index</code> 属性赋值可以改行标签，给 <code>columns</code> 属性赋值可以改列标签。<strong>赋值时新标签的个数必须和原来的个数一致</strong>。' },
        { type: 'code', name: 'ex13_30.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(3)
print('改之前：')
print(df)
df.index = ["No1", "No2", "No3"]      # 修改行标签
print('改行标签之后：')
print(df)`,
          expected: EXP('ex13_30'), files: F.cj },
        { type: 'code', name: 'ex13_31.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(3)
print('原来的列名：', list(df.columns))
df.columns = ['姓名', '学号', '班级', '性别', '选择题', '证明题']   # 修改列标签
print('改列标签之后：')
print(df)`,
          expected: EXP('ex13_31'), files: F.cj },
        { type: 'h2', text: '13.5.1.4 修改数据：改行、改列、改单个值' },
        { type: 'table', head: ['要改什么', '写法', '说明'], rows: [
          ['整行', '<code>df.iloc[0, :] = [值1, 值2, ...]</code>', '<code>:</code> 表示该行的所有列'],
          ['整列', '<code>df.loc[:, \'列名\'] = [值1, 值2, ...]</code>', '冒号表示所有行'],
          ['单个值', '<code>df.loc[行标签, \'列名\'] = 值</code>', '最常用、最直观'],
          ['单个值（按下标）', '<code>df.iat[行号, 列号] = 值</code>', '速度最快']
        ]},
        { type: 'code', name: 'ex13_32.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(3)
print('改之前：')
print(df)

df.iloc[0, :] = ['毛同学', 'J0031', '1班', '男', 40, 45]   # 改整行
df.loc[:, '客观题'] = [37, 29, 50]                          # 改整列
df.loc[1, '客观题'] = 45                                    # 改单个值

print('改之后：')
print(df)`,
          expected: EXP('ex13_32'), files: F.cj },
        { type: 'tip', kind: 'info', title: '为什么 df.iloc[0, :] 能改到原表', body: '<code>df.iloc[0, :] = ...</code> 是「赋值语句」，赋值给 DataFrame 的切片时 pandas 会直接<strong>写回原表</strong>；而 <code>x = df.iloc[0, :]</code> 是「取值」，拿到的是副本，改它不会影响原表。这也是 pandas 里「读」和「写」长得像但行为不同的经典陷阱。' },
        { type: 'h2', text: '13.5.1.5 删除数据：drop() 删行' },
        { type: 'syntax', html: `df.drop(labels=None, axis=0, index=None, columns=None, inplace=False)` },
        { type: 'p', html: '<code>drop()</code> <strong>默认按行删除</strong>（<code>axis=0</code>），要删列得写 <code>axis=1</code>。特别注意 <code>inplace</code>：<strong>不写 <code>inplace=True</code> 时，原表纹丝不动</strong>，只是返回了一个删好的新表。' },
        { type: 'code', name: 'ex13_33.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(3)
print('删除前：')
print(df)

df.drop(0, inplace=True)      # 等价于 df.drop(index=0, inplace=True) 或 df.drop(labels=0, inplace=True)
print('删除第 0 行后：')
print(df)`,
          expected: EXP('ex13_33'), files: F.cj },
        { type: 'code', name: 'ex13_34.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(3)
# 删除"客观题"大于 38 的所有行：先找出这些行的索引，再按索引删除
print('要被删掉的行：')
print(df[df['客观题'] > 38])
df.drop(index=df[df['客观题'] > 38].index[0:], inplace=True)
print('删除后：')
print(df)`,
          expected: EXP('ex13_34'), files: F.cj },
        { type: 'h2', text: '13.5.1.6 删除数据：drop() 删列' },
        { type: 'code', name: 'ex13_35.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(3)
df.drop('客观题', axis=1, inplace=True)   # 等价于 df.drop(columns='客观题', inplace=True)
print(df)`,
          expected: EXP('ex13_35'), files: F.cj },
        { type: 'code', name: 'ex13_36.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(3)
# 一次删多列：把列名放到列表里
df.drop(['客观题', '主观题'], axis=1, inplace=True)
print(df)`,
          expected: EXP('ex13_36'), files: F.cj },
        { type: 'tip', kind: 'warn', title: 'inplace 用还是不用', body: '<code>inplace=True</code> 表示「<strong>就地修改原表</strong>」，函数不返回东西；不写则返回新表、原表不变。<br>常见错误是写了 <code>df.drop(0)</code> 却发现表没变——因为结果被丢掉了，应该写 <code>df = df.drop(0)</code>。<br>另外要提醒的是：新版本 pandas 正在逐步<strong>淡化 <code>inplace</code></strong>，官方更推荐 <code>df = df.drop(0)</code> 这种「重新赋值」的写法，链条式调用也更方便。' }
      ]
    },

    /* ============= 8. 数据排序和排名 ============= */
    {
      id: 'sort_rank',
      title: '13.5.2 数据排序和排名',
      eyebrow: '第 13 章',
      lead: '排序（sort_values）是「把行按某个值重排」，排名（rank）是「算出每一行在这个值上排第几」。两者常常一起用——比如先按总分降序排好，再给每个人标上名次。',
      blocks: [
        { type: 'h2', text: '13.5.2.1 sort_values() 按值排序' },
        { type: 'syntax', html: `df.sort_values(by, axis=0, ascending=True, inplace=False, na_position='last')` },
        { type: 'table', head: ['参数', '作用', '说明'], rows: [
          ['<code>by</code>', '按哪些列排序', '单列直接写列名；多列写成列表 <code>[\'性别\',\'客观题\']</code>'],
          ['<code>ascending</code>', '升序还是降序', '<code>True</code> 升序（默认）；可以传列表为<strong>每列单独指定</strong>'],
          ['<code>inplace</code>', '是否原地排序', '<code>True</code> 改原表；默认 <code>False</code> 返回新表'],
          ['<code>na_position</code>', '缺失值放哪', '<code>\'last\'</code>（默认，放最后）或 <code>\'first\'</code>']
        ]},
        { type: 'code', name: 'ex13_37.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
print('按"性别"升序、"客观题"降序排列（注意 ascending 是列表）：')
print(df.sort_values(by=['性别', '客观题'], ascending=[True, False]).head(8))`,
          expected: EXP('ex13_37'), files: F.cj },
        { type: 'tip', kind: 'warn', title: 'ascending 传列表时长度必须对上', body: '当 <code>by</code> 是列表时，<code>ascending</code> 如果也传列表，<strong>长度必须和 by 一样</strong>，否则报 <code>ValueError: Length of ascending (x) != length of by (y)</code>。<br>上面例子里 <code>by=[\'性别\',\'客观题\']</code> 配 <code>ascending=[True,False]</code>，意思是「<strong>性别升序</strong>排，性别相同的再按<strong>客观题降序</strong>排」。' },
        { type: 'code', name: 'ex13_38.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
print('排序前前 5 行：')
print(df.head(5))

df.sort_values(by='客观题', inplace=True)   # 原地排序，df 本身被改
print('按客观题升序、原地排序后：')
print(df.head(5))`,
          expected: EXP('ex13_38'), files: F.cj },
        { type: 'h2', text: '13.5.2.2 rank() 排名' },
        { type: 'syntax', html: `df.rank(axis=0, method='average', ascending=True)` },
        { type: 'p', html: '排名的难点在于<strong>「遇到相同的值怎么排」</strong>，这就是 <code>method</code> 参数。假设有 5 个人分数是 90、90、90、85、80：' },
        { type: 'widget', widget: 'rankvis', title: '交互演示：相同值时 rank 的四种排法', sub: '切换 method，看同一组分数排出不同名次' },
        { type: 'table', head: ['method', '规则', '上例中三个 90 分的名次'], rows: [
          ['<code>average</code>', '取平均（默认）', '<strong>2.0</strong>（三个 90 分占了第 1、2、3 名，取平均）'],
          ['<code>min</code>', '取最小', '<strong>1</strong>（并列的都算「最好」的那个名次）'],
          ['<code>max</code>', '取最大', '<strong>3</strong>（并列的都算「最差」的那个名次）'],
          ['<code>first</code>', '按出现顺序依次排', '<strong>1、2、3</strong>（不会并列，但谁先出现谁靠前）']
        ]},
        { type: 'code', name: 'ex13_39.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

s = pd.Series([90, 90, 90, 85, 80], index=['甲', '乙', '丙', '丁', '戊'])
print('原始分数：')
print(s)
for m in ['average', 'min', 'max', 'first']:
    print(f'method={m:8s} →', list(s.rank(method=m, ascending=False)))`,
          expected: EXP('ex13_39') },
        { type: 'code', name: 'ex13_40.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
df['总分'] = df['客观题'] + df['主观题']
# 先按总分降序排序，再给每个人标上名次
df = df.sort_values(by='总分', ascending=False)
df['顺序排名'] = df['总分'].rank(method='first', ascending=False)
df['并列排名'] = df['总分'].rank(method='min', ascending=False)
print(df[['姓名', '客观题', '主观题', '总分', '顺序排名', '并列排名']].head(8))`,
          expected: EXP('ex13_40'), files: F.cj },
        { type: 'tip', kind: 'info', title: '为什么排名会出现小数', body: '默认的 <code>method=\'average\'</code> 会让并列的名次取平均，所以出现 <code>2.0</code>、<code>3.5</code> 这样的小数。<br>做成绩排名时通常有两种选择：<strong>「顺序排名」用 <code>method=\'first\'</code></strong>（不会并列，但谁先出现谁靠前）；<strong>「并列排名」用 <code>method=\'min\'</code></strong>（同分同名次，后面的人名次往后跳）。<strong>先和业务方确认用哪种，再写代码。</strong>' }
      ]
    },

    /* ============= 9. 数据的分组 ============= */
    {
      id: 'groupby',
      title: '13.6.1 数据的分组',
      eyebrow: '第 13 章',
      lead: '「按班级统计平均分」「按性别看人数」——这类需求用 groupby 一行就能搞定。它的思路是经典的「拆分 — 应用 — 合并」：先按某个字段把表切成几块，对每块算一个结果，再把结果拼成一张新表。',
      blocks: [
        { type: 'widget', widget: 'groupvis', title: '交互演示：分组就是「拆分 → 应用 → 合并」', sub: '切换分组字段和聚合函数' },
        { type: 'h2', text: '13.6.1.1 groupby() 的用法' },
        { type: 'syntax', html: `df.groupby(by=None, axis=0, level=None, as_index=True)` },
        { type: 'table', head: ['参数', '作用', '说明'], rows: [
          ['<code>by</code>', '按什么分组', '可以是列名、列名列表，也可以是行索引的名字'],
          ['<code>as_index</code>', '分组列是否作索引', '<code>True</code>（默认）作为结果的行索引；<code>False</code> 则保留为普通列'],
          ['<code>axis</code>', '沿哪个方向分组', '默认 <code>0</code>（按行分组），一般不用改']
        ]},
        { type: 'tip', kind: 'info', title: 'groupby 之后发生了什么', body: '<code>df.groupby(\'班级\')</code> 本身<strong>不会算出任何东西</strong>，它只是返回一个「分组对象」，相当于把牌按花色分好了堆。<strong>必须再接一个聚合函数</strong>（<code>mean()</code>、<code>sum()</code>、<code>count()</code>…）才会真正出结果。这就像 SQL 里的 <code>GROUP BY</code> 后面必须跟聚合函数一样。' },
        { type: 'h2', text: '13.6.1.2 按列名分组求平均' },
        { type: 'code', name: 'ex13_41.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
# 按班级分组，分别对客观题和主观题求平均分，保留两位小数
print(df.groupby(by='班级')[['客观题', '主观题']].mean().round(2))`,
          expected: EXP('ex13_41'), files: F.cj },
        { type: 'tip', kind: 'warn', title: '为什么写成 [[\'客观题\',\'主观题\']] 而不直接 .mean()', body: '教材里的写法是 <code>df.groupby(\'班级\').mean()</code>。这样写在新版 pandas 里会提示你：<strong>表里有「姓名」「学号」这样的文本列，到底要不要参与计算？</strong><br>所以我们把它写清楚——<strong>先选出要聚合的两列，再求平均</strong>：<code>df.groupby(\'班级\')[["客观题","主观题"]].mean()</code>。<br>这样输出里只有你要的数字，意图也更明确。如果非要直接 <code>.mean()</code>，请补上 <code>numeric_only=True</code>，pandas 会自动跳过文本列。' },
        { type: 'h2', text: '13.6.1.3 按行索引分组' },
        { type: 'p', html: '如果某个字段已经是行索引，直接 <code>groupby(by=\'索引名\')</code> 也能分组。' },
        { type: 'code', name: 'ex13_42.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
df1 = df.set_index('性别', drop=True)      # 把"性别"设为行索引
print('设置索引后的前 3 行：')
print(df1.head(3))
print()
print('按性别分组，对客观题、主观题求平均：')
print(df1.groupby(by='性别')[['客观题', '主观题']].mean().round(2))`,
          expected: EXP('ex13_42'), files: F.cj },
        { type: 'h2', text: '13.6.1.4 分组计数：非数值列的用法' },
        { type: 'p', html: '数值列可以求和求平均，<strong>文本列不能</strong>，但可以<strong>计数</strong>——这正是「统计每个班有多少人」的做法。' },
        { type: 'code', name: 'ex13_43.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
print('按班级分组，统计每个班级的人数：')
print(df.groupby(by='班级')['性别'].count())
print()
print('按性别分组，统计男女生人数：')
print(df.groupby(by='性别')['姓名'].count())
print()
print('用 size() 也能数每组有多少行：')
print(df.groupby(by='班级').size())`,
          expected: EXP('ex13_43'), files: F.cj },
        { type: 'tip', kind: 'warn', title: 'count() 和 size() 不一样', body: '<code>count()</code> 数的是<strong>非空值的个数</strong>，<code>size()</code> 数的是<strong>这一组一共有几行</strong>（包含空值）。如果某列有缺失值，两者的结果就会不同。<br>另外 <code>groupby(...)[\'性别\'].count()</code> 里的 <code>[\'性别\']</code> 其实可以换成任意一列，结果都一样——因为数的是「这一组有几行」。' },
        { type: 'h2', text: '13.6.1.5 agg()：不同列用不同的聚合函数' },
        { type: 'p', html: '想「客观题求平均、主观题求和」怎么办？用 <code>agg()</code>（或写成全称 <code>aggregate()</code>），传一个<strong>「列名 → 函数」的字典</strong>即可。' },
        { type: 'code', name: 'ex13_44.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
print('按班级分组：客观题求平均、主观题求和：')
print(df.groupby(by='班级')[['客观题', '主观题']]
        .aggregate({'客观题': ['mean'], '主观题': ['sum']}).round(2))
print()
print('一列同时用多个函数：')
print(df.groupby(by='班级')['客观题'].agg(['count', 'mean', 'max', 'min']).round(2))`,
          expected: EXP('ex13_44'), files: F.cj },
        { type: 'tip', kind: 'info', title: 'agg 返回的是「多层列名」', body: '注意上面输出的列名是<strong>两层</strong>的（比如「客观题 / mean」）。这是 pandas 的 MultiIndex 列，取的时候要写 <code>df1[(\'客观题\',\'mean\')]</code>，有点绕。<br>如果只想看一层，可以在后面接 <code>.round(2)</code> 之前用 <code>df1.columns = [\'客观题均值\', \'主观题合计\']</code> 手动拍平，或者干脆分两次单独算。' }
      ]
    },

    /* ============= 10. 透视表与交叉表 ============= */
    {
      id: 'pivot',
      title: '13.6.2 数据的透视表与交叉表',
      eyebrow: '第 13 章',
      lead: '分组的结果是「一列一行」的竖排列表，而透视表把它摊开成「横竖交叉」的矩阵——左边是行、上面是列、中间是值。这正好是 Excel 里「数据透视表」的用法，也是数据分析中最常见的呈现方式。',
      blocks: [
        { type: 'widget', widget: 'pivotvis', title: '交互演示：透视表怎么把数据「摊开」', sub: '选三个字段，分别当行、列、值' },
        { type: 'h2', text: '13.6.2.1 三种透视方式的区别' },
        { type: 'table', head: ['方法', '能否聚合', '是否要提前分组', '典型用途'], rows: [
          ['<code>pivot()</code>', '<strong>不能</strong>', '<strong>需要</strong>先用 groupby 算好', '单纯把「长表」掰成「宽表」'],
          ['<code>pivot_table()</code>', '<strong>能</strong>，用 <code>aggfunc</code> 指定', '不需要', '直接一步做出带统计的透视表'],
          ['<code>crosstab()</code>', '<strong>能</strong>，默认统计频次', '不需要', '专门做交叉表 / 频次统计']
        ]},
        { type: 'tip', kind: 'info', title: '一句话区分', body: '<code>pivot()</code> 只会「<strong>摆位置</strong>」，遇到同一个格子有多个值就直接报错，所以必须先用 <code>groupby()</code> 把值算成一个。<br><code>pivot_table()</code> 是「<strong>摆位置 + 算统计</strong>」一步到位，还能用 <code>margins=True</code> 加一行一列的合计。<br><code>crosstab()</code> 是「<strong>专门数频次</strong>」的透视表，默认就是数个数。' },
        { type: 'h2', text: '13.6.2.2 pivot() 实现透视表' },
        { type: 'code', name: 'ex13_45.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
df['总分'] = df['客观题'] + df['主观题']

# 第一步：先用 groupby 把「班级 + 性别」的总分平均值算出来
df1 = df.groupby(by=['班级', '性别'], as_index=False)['总分'].mean().round(2)
print('分组后的长表：')
print(df1)
print()
# 第二步：用 pivot 把"性别"这一列的值摊开成列
df2 = df1.pivot(index='班级', columns='性别', values='总分')
print('pivot 之后的透视表：')
print(df2)`,
          expected: EXP('ex13_45'), files: F.cj },
        { type: 'h2', text: '13.6.2.3 pivot_table() 一步做出透视表' },
        { type: 'syntax', html: `df.pivot_table(values=None, index=None, columns=None, aggfunc='mean', margins=False)` },
        { type: 'code', name: 'ex13_46.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
df['总分'] = df['客观题'] + df['主观题']

# 不用提前分组，直接指定「值 / 行 / 列 / 聚合方式」
print(df.pivot_table(index='班级', columns='性别', values='总分',
                     aggfunc='mean', margins=True).round(2))`,
          expected: EXP('ex13_46'), files: F.cj },
        { type: 'tip', kind: 'info', title: 'margins=True 多出来的一行一列', body: '加上 <code>margins=True</code> 之后，结果里会多出一列「All」和一行「All」，分别是<strong>每一行的汇总</strong>和<strong>每一列的汇总</strong>。最后一行最后的那个数就是<strong>全体平均</strong>。做报表时很实用。<br>注意：<code>margins</code> 的汇总方式是<strong>对已有结果再算一次</strong>（这里是对各班的平均值再求平均），不一定是全体原始数据的平均值——如果各组人数不一样，两者会有细微差别。' },
        { type: 'h2', text: '13.6.2.4 crosstab() 交叉表：统计频次' },
        { type: 'syntax', html: `pd.crosstab(index, columns, values=None, aggfunc=None, margins=False)` },
        { type: 'code', name: 'ex13_47.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
print('查看各班男女生的人数（不写 aggfunc，默认就是数个数）：')
print(pd.crosstab(df.班级, df.性别))
print()
print('加上 margins=True 看合计：')
print(pd.crosstab(df.班级, df.性别, margins=True))`,
          expected: EXP('ex13_47'), files: F.cj },
        { type: 'p', html: '给 <code>crosstab()</code> 传 <code>values</code> 和 <code>aggfunc</code>，它也能做<strong>带聚合的透视表</strong>。' },
        { type: 'code', name: 'ex13_48.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
df['总分'] = df['客观题'] + df['主观题']

# 用 crosstab 查看班级男女生的总分平均值
print(pd.crosstab(df.班级, df.性别, df.总分, aggfunc='mean').round(2))`,
          expected: EXP('ex13_48'), files: F.cj },
        { type: 'tip', kind: 'warn', title: 'pivot_table 和 crosstab 可以互相替换', body: '同样是「数各班男女生人数」，下面三种写法<strong>结果完全一样</strong>：<br><code>pd.crosstab(df.班级, df.性别)</code><br><code>df.pivot_table(index=\'班级\', columns=\'性别\', values=\'姓名\', aggfunc=\'count\')</code><br><code>pd.pivot_table(df, index=\'班级\', columns=\'性别\', values=\'姓名\', aggfunc=\'count\')</code><br>区别只在于：<strong>crosstab 是 pandas 的函数</strong>（第一个参数直接传 Series），<strong>pivot_table 既是 pandas 的函数、也是 DataFrame 的方法</strong>（写成方法时表名在点号左边）。<br>习惯上：<strong>只是数频次就用 crosstab，要指定聚合函数就用 pivot_table。</strong>' }
      ]
    },

    /* ============= 11. 数据的重采样 ============= */
    {
      id: 'resample',
      title: '13.6.3 数据的重采样技术',
      eyebrow: '第 13 章',
      lead: '重采样就是「改变时间频率」——把每天一条的数据变成每 3 天一条，或把每分钟的数据汇总成每小时。它本质上是一种「按时间分组」，所以思路和 groupby 完全一致，只是分组的依据换成了时间段。',
      blocks: [
        { type: 'syntax', html: `df.resample(rule, on=None).sum()   # 或 .mean() / .max() / .count()` },
        { type: 'table', head: ['参数', '作用', '说明'], rows: [
          ['<code>rule</code>', '时间间隔', '<code>\'3D\'</code> 每 3 天、<code>\'W\'</code> 每周、<code>\'M\'</code> 每月'],
          ['<code>on</code>', '按哪一列重采样', '该列必须是<strong>日期时间类型</strong>；不写则用行索引']
        ]},
        { type: 'tip', kind: 'warn', title: '两个前提条件', body: '① <strong>索引或指定列必须是日期时间类型</strong>。从 csv 读进来的日期默认是字符串，必须先 <code>pd.to_datetime()</code> 转换，否则会报 <code>TypeError: Only valid with DatetimeIndex</code>。<br>② <strong>重采样后一定要接聚合函数</strong>（<code>.sum()</code>、<code>.mean()</code>…），否则只是一个 Resampler 对象，不会出结果——和 groupby 一样。' },
        { type: 'code', name: 'ex13_49.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('salebook.csv')[['日期', '销量']].copy()
df['日期'] = pd.to_datetime(df['日期'])      # 字符串 → 日期时间类型
print('原始数据（每天一条）：')
print(df)
print()
print('写法一：先把日期设为索引，再 resample')
df1 = df.set_index('日期', drop=True)
print(df1.resample('3D').sum())
print()
print('写法二：用 on 参数指定按"日期"列重采样，不用设索引')
print(df.resample('3D', on='日期').sum())`,
          expected: EXP('ex13_49'), files: F.sale },
        { type: 'tip', kind: 'info', title: '为什么结果里有 2024-01-01 / 04 / 07 / 10', body: '<code>resample(\'3D\')</code> 会从<strong>第一个日期开始</strong>，每 3 天划一个区间：1 日~3 日、4 日~6 日、7 日~9 日、10 日~12 日。<strong>每个区间的标签取的是区间第一天</strong>，所以显示成 01-01、01-04、01-07、01-10。<br>如果数据里某段时间完全没有记录，那个区间<strong>仍然会出现</strong>，值显示为 <code>0</code>（用 <code>sum</code>）或 <code>NaN</code>（用 <code>mean</code>）——这正好可以用来发现「哪几天没生意」。' }
      ]
    },

    /* ============= 12. 数据的拆分与合并 ============= */
    {
      id: 'split_merge',
      title: '13.7 数据的拆分与合并',
      eyebrow: '第 13 章',
      lead: '「拆分」和「合并」是一对反操作：拆分就是把一张表切成几张小表分别处理，合并就是用 concat() 把它们拼回去。理解这一对操作，就能处理「分批读取大文件」「把多个月的数据合成年报」这类实际问题。',
      blocks: [
        { type: 'h2', text: '13.7.1 concat() 的用法' },
        { type: 'syntax', html: `pd.concat(objs, axis=0, ignore_index=False, join='outer')` },
        { type: 'table', head: ['参数', '作用', '说明'], rows: [
          ['<code>objs</code>', '要合并的对象', '一个<strong>列表</strong>，里面放多个 DataFrame 或 Series'],
          ['<code>axis</code>', '沿哪个方向合并', '<code>0</code>（默认）<strong>纵向</strong>按行拼接；<code>1</code> <strong>横向</strong>按列拼接'],
          ['<code>ignore_index</code>', '是否重排行索引', '<code>True</code> 重新生成 0,1,2…；默认 <code>False</code> 保留原索引'],
          ['<code>join</code>', '列不一致时怎么办', '<code>\'outer\'</code>（默认）取并集，缺的补 NaN；<code>\'inner\'</code> 取交集']
        ]},
        { type: 'h2', text: '13.7.2 按行拆分与合并（axis=0）' },
        { type: 'code', name: 'ex13_50.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
df1 = df[:3]        # 拆出前 3 条
df2 = df[11:]       # 拆出后 3 条
print('df1 有', len(df1), '行，df2 有', len(df2), '行')
print()
df3 = pd.concat([df1, df2])     # 纵向合并（axis=0 是默认值）
print(df3)
print()
print('合并后共', len(df3), '行')`,
          expected: EXP('ex13_50'), files: F.cj },
        { type: 'tip', kind: 'warn', title: '合并后行索引会重复', body: '因为 df1 和 df2 都保留了原来的行索引，直接纵向合并后，<strong>行索引会出现重复</strong>（比如 df1 的 11、12、13 和 df2 的 11、12、13）。<br>这在后续用 <code>loc</code> 按索引取数时会出错（一次取到多行）。解决办法是加 <code>ignore_index=True</code>：<br><code>pd.concat([df1, df2], ignore_index=True)</code> —— 行索引会重新编号成 0,1,2,…<br>教材里用的 <code>df1.append(df2)</code> 同样会保留原索引，而且 <code>append</code> 在 pandas 2.0 已被移除，建议一律改用 <code>concat</code>。' },
        { type: 'h2', text: '13.7.3 按列拆分与合并（axis=1）' },
        { type: 'code', name: 'ex13_51.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv').head(3).copy()
df1 = df.iloc[:, [0, 1, 2]]     # 拆出前 3 列
df2 = df.iloc[:, 3:]            # 拆出后 3 列
print('df1 的列：', list(df1.columns))
print('df2 的列：', list(df2.columns))
print()
df3 = pd.concat([df1, df2], axis=1)   # 横向合并，axis=1
print('横向合并后：')
print(df3)`,
          expected: EXP('ex13_51'), files: F.cj },
        { type: 'tip', kind: 'danger', title: '横向合并靠什么对齐', body: '按列合并（<code>axis=1</code>）时，pandas 是<strong>按行索引对齐</strong>的，不是按先后顺序。如果两个表的行索引不一样（比如一个已经 <code>drop</code> 掉了几行），合并后会出现大量 <code>NaN</code>。<br>所以按列拆之前，最好确认两个表的行索引是一致的；不确定时先 <code>reset_index(drop=True)</code> 把索引抹平成 0,1,2…。' }
      ]
    },

    /* ============= 13. 数据的清洗 ============= */
    {
      id: 'clean',
      title: '13.8 数据的清洗',
      eyebrow: '第 13 章',
      lead: '真实数据总是「脏」的：分数填成了 120、某一格忘了填、同一个人录了两遍。这些噪声会让统计结果失真，所以分析之前必须先清洗。本章覆盖三类最常见的脏数据：异常值、缺失值、重复值。',
      blocks: [
        { type: 'h2', text: '13.8.1 处理异常值' },
        { type: 'p', html: '异常值是指<strong>严重超出正常范围</strong>的数值，通常是录入错误造成的（比如满分 50 却填了 120）。处理方式有两种：<strong>替换</strong>成合理值，或者直接<strong>删除</strong>。' },
        { type: 'tip', kind: 'info', title: '替换还是删除？', body: '要看数据量和异常原因：<br>• <strong>替换</strong>——数据量小、异常值不多，或者你确信真实值应该在某个范围内（比如用平均分或边界值补上）。<br>• <strong>删除</strong>——异常值占比很小，或者它明显是错误记录（比如「年龄 = 300」）。<br>不管用哪种，<strong>都要在报告里写清楚处理了多少条</strong>，否则结论不可信。' },
        { type: 'code', name: 'ex13_52.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cjyc.csv')
print('查询客观题的异常值（小于 0 或大于 50）：')
print(df[(df.客观题 < 0) | (df.客观题 > 50)])
print()
# 把异常值统一替换为 25
df.loc[(df.客观题 < 0) | (df.客观题 > 50), '客观题'] = 25
print('替换后再查，已经没有异常值了：')
print(df[(df.客观题 < 0) | (df.客观题 > 50)])
print()
print('替换后的完整数据：')
print(df)`,
          expected: EXP('ex13_52'), files: F.cjyc },
        { type: 'code', name: 'ex13_53.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cjyc.csv')
print('删除前共', len(df), '行')
# 先找出异常行的索引，再按索引整行删除
df.drop(index=df[(df.客观题 < 0) | (df.客观题 > 50)].index[0:], inplace=True)
print('删除异常值后共', len(df), '行')
print('再查异常值：')
print(df[(df.客观题 < 0) | (df.客观题 > 50)])`,
          expected: EXP('ex13_53'), files: F.cjyc },
        { type: 'tip', kind: 'warn', title: 'index[0:] 这个写法在干什么', body: '<code>df[条件].index</code> 拿到的是「满足条件的行的<strong>标签</strong>」，它是一个 Index 对象；<code>[0:]</code> 把它转成一个普通的列表形式传给 <code>drop</code>。<br>其实直接写 <code>df.drop(index=df[条件].index, inplace=True)</code> 也可以，加不加 <code>[0:]</code> 效果一样——教材里带上它只是为了保险。' },
        { type: 'h2', text: '13.8.2 处理缺失值' },
        { type: 'p', html: '缺失值在 pandas 里显示为 <code>NaN</code>（Not a Number）。先<strong>查</strong>——用 <code>isnull()</code> 找出哪几行缺了；再<strong>治</strong>——<strong>丢掉</strong>（<code>dropna</code>）或<strong>补上</strong>（<code>fillna</code>）。' },
        { type: 'widget', widget: 'missingvis', title: '交互演示：四种缺失值处理方式的对比', sub: '点按钮切换，看客观题那一列怎么变' },
        { type: 'code', name: 'ex13_54.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cjqs.csv')
print('客观题有缺失的行：')
print(df[df['客观题'].isnull()])
print()
print('用 notnull() 反过来查没缺失的行：')
print(df[df['客观题'].notnull()])
print()
print('丢弃任何含缺失值的行，剩', len(df.dropna()), '行：')
print(df.dropna())`,
          expected: EXP('ex13_54'), files: F.cjqs },
        { type: 'syntax', html: `df.dropna(axis=0, how='any', inplace=False)
df.fillna(value=None, method=None, axis=None, inplace=False)` },
        { type: 'table', head: ['参数', '取值', '含义'], rows: [
          ['<code>dropna</code> 的 <code>how</code>', '<code>\'any\'</code>（默认）', '只要这一行<strong>有任意一个</strong>缺失值就丢掉'],
          ['', '<code>\'all\'</code>', '这一行<strong>全部</strong>都是缺失值才丢掉'],
          ['<code>dropna</code> 的 <code>axis</code>', '<code>0</code> / <code>1</code>', '<code>0</code> 丢行（默认），<code>1</code> 丢列'],
          ['<code>fillna</code> 的 <code>value</code>', '标量 / 字典 / Series', '要填充成什么值，如 <code>fillna(25)</code>'],
          ['<code>fillna</code> 的 <code>method</code>', '<code>\'pad\'</code> / <code>\'ffill\'</code>', '用<strong>上一个</strong>有效值往下填'],
          ['', '<code>\'backfill\'</code> / <code>\'bfill\'</code>', '用<strong>下一个</strong>有效值往上填']
        ]},
        { type: 'code', name: 'ex13_55.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cjqs.csv')
print('填充前，客观题有缺失的行：')
print(df[df['客观题'].isnull()])
# 只把"客观题"列的缺失值填成 25，其他列不动
df.loc[df.客观题.isnull(), '客观题'] = 25
print()
print('填充后：')
print(df)`,
          expected: EXP('ex13_55'), files: F.cjqs },
        { type: 'p', html: '如果缺失值比较多、或者想「按前一个值延续」，用 <code>fillna()</code> 更省事。下面把三种填法放在一起对比：' },
        { type: 'code', name: 'ex13_56.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

base = pd.read_csv('cjqs.csv')
print('原始客观题（注意有 NaN）：', list(base['客观题']))
print()

d1 = base.copy()
d1['客观题'] = d1['客观题'].fillna(25)
print('① fillna(25) 填固定值：', list(d1['客观题']))

d2 = base.copy()
d2['客观题'] = d2['客观题'].fillna(method='pad')        # 等价于 .ffill()
print("② method='pad'  用上一个有效值往下填：", list(d2['客观题']))

d3 = base.copy()
d3['客观题'] = d3['客观题'].fillna(method='backfill')   # 等价于 .bfill()
print("③ method='backfill' 用下一个有效值往上填：", list(d3['客观题']))

print()
base['填25'] = d1['客观题']
base['往下填'] = d2['客观题']
base['往上填'] = d3['客观题']
print(base[['姓名', '客观题', '填25', '往下填', '往上填']])`,
          expected: EXP('ex13_56'), files: F.cjqs },
        { type: 'tip', kind: 'warn', title: '为什么客观题变成了 43.0 而不是 43', body: '注意原始数据里 <code>43</code> 显示成了 <code>43.0</code>。原因很简单：<strong>整数列里一旦混进 NaN，整列就必须变成浮点型</strong>——因为 <code>NaN</code> 是浮点数，整数类型装不下它。<br>填充完之后，如果希望变回整数，可以加一句 <code>df[\'客观题\'] = df[\'客观题\'].astype(int)</code>。<br>另外提醒：<code>method=\'pad\'</code> 这种写法在 pandas 2.1 之后被标记为不推荐，新写法是直接调 <code>.ffill()</code> / <code>.bfill()</code>，效果完全一样。' },
        { type: 'h2', text: '13.8.3 处理重复值' },
        { type: 'syntax', html: `df.duplicated(subset=None, keep='first')        # 检测，返回布尔序列
df.drop_duplicates(subset=None, keep='first', inplace=False)   # 删除` },
        { type: 'table', head: ['keep 取值', '含义'], rows: [
          ['<code>\'first\'</code>（默认）', '重复的<strong>第一次</strong>出现标记为 <code>False</code>（不算重复），后面的标记为 <code>True</code>'],
          ['<code>\'last\'</code>', '重复的<strong>最后一次</strong>出现标记为 <code>False</code>，前面的标记为 <code>True</code>'],
          ['<code>False</code>', '<strong>所有</strong>重复行都标记为 <code>True</code>（方便一次看全）']
        ]},
        { type: 'code', name: 'ex13_57.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cjcf.csv')
print('原始数据共', len(df), '行：')
print(df)
print()
print('① duplicated(keep=False)：整行完全相同的都标出来')
print(df[df.duplicated(keep=False)])
print()
print("② duplicated(subset=['学号'], keep=False)：只看学号")
print(df[df.duplicated(subset=['学号'], keep=False)])
print()
print("③ drop_duplicates(keep='first') 保留第一次出现，剩", len(df.drop_duplicates(keep='first')), '行：')
print(df.drop_duplicates(keep='first'))
print()
print("④ drop_duplicates(keep='last') 保留最后一次出现，剩", len(df.drop_duplicates(keep='last')), '行：')
print(df.drop_duplicates(keep='last'))`,
          expected: EXP('ex13_57'), files: F.cjcf },
        { type: 'tip', kind: 'info', title: 'subset 决定了「什么叫重复」', body: '默认情况下，pandas 要求<strong>所有列的值都相同</strong>才算重复。但现实里经常是「学号一样、但名字写错了一个字」，这时整行比较就查不出来。<br>用 <code>subset=[\'学号\']</code> 告诉 pandas：<strong>只要学号相同就算同一个人</strong>。做数据清洗时，<strong>「用哪个字段判断重复」往往比「怎么去重」更重要</strong>——用错了字段，可能把两个同名的人误删掉一个。' }
      ]
    },

    /* ============= 14. 数据的导出 ============= */
    {
      id: 'export',
      title: '13.9 数据的导出',
      eyebrow: '第 13 章',
      lead: '清洗、统计完成之后，结果要「交出去」——存成 Excel 发给同事、存成 csv 交给系统、写进数据库供其他程序查询。pandas 的导出函数都以 to_ 开头，参数风格统一。',
      blocks: [
        { type: 'h2', text: '13.9.1 导出到 Excel：to_excel()' },
        { type: 'p', html: '<code>to_excel()</code> 可以把结果写到 Excel 的<strong>单张工作表</strong>，也可以一次写<strong>多张工作表</strong>；文件不存在时会自动创建。' },
        { type: 'code', name: 'ex13_58.py', refOnly: true, refNote: '需要本机安装 pandas + openpyxl，浏览器环境无法运行', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_excel('d:/cj.xlsx')
df1 = df.loc[df.客观题 > 30]

# 导出到单张工作表：存到 df1.xlsx 的 sheet2 里
df1.to_excel('d:/df1.xlsx', sheet_name='sheet2')

# 不想把行索引也写进去，加上 index=False
df1.to_excel('d:/df1.xlsx', sheet_name='sheet2', index=False)` },
        { type: 'code', name: 'ex13_59.py', refOnly: true, refNote: '需要本机安装 pandas + openpyxl，浏览器环境无法运行', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_excel('d:/cj.xlsx')
df1 = df.loc[df.客观题 > 30]
df2 = df.loc[df.客观题 <= 30]

# 一次写多张工作表：先用 ExcelWriter 打开一个文件
work = pd.ExcelWriter('d:/df2.xlsx')
df1.to_excel(work, sheet_name='df1')     # 写第一张表
df2.to_excel(work, sheet_name='df2')     # 写第二张表
work.save()                              # 别忘了保存！` },
        { type: 'tip', kind: 'warn', title: '多表导出最容易忘的两件事', body: '① <strong>忘了 <code>work.save()</code></strong>：用 <code>ExcelWriter</code> 时数据是攒在内存里的，不调用 <code>save()</code> 文件就是空的（新版更推荐 <code>with pd.ExcelWriter(...) as work:</code> 的写法，出代码块会自动保存）。<br>② <strong>行索引被写进了表格</strong>：默认 <code>to_excel</code> 会把行索引也写成一列，打开 Excel 会发现最左边多了一列 0、1、2…。通常加上 <code>index=False</code> 更符合预期。' },
        { type: 'h2', text: '13.9.2 导出到 csv：to_csv()' },
        { type: 'code', name: 'ex13_60.py', stdCode:
`import pandas as pd
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
df1 = df.loc[df.客观题 > 30]
print('符合条件的有', len(df1), '行')

# 导出到 csv。encoding 用 utf-8，index=False 表示不写行索引
df1.to_csv('df1.csv', encoding='utf-8', index=False)
print('已保存到 df1.csv')

# 读回来验证一下
print(pd.read_csv('df1.csv'))`,
          expected: EXP('ex13_60'), files: F.cj },
        { type: 'tip', kind: 'warn', title: '用 Excel 打开 csv 中文乱码怎么办', body: 'csv 本身不保存编码信息，用哪个编码读是关键。<code>utf-8</code> 通用性最好，但 <strong>Windows 版 Excel 默认按 GBK 打开 csv</strong>，双击 utf-8 的中文 csv 就会乱码。<br>两个办法：① 导出时用 <code>encoding=\'gb2312\'</code>（或 <code>\'gbk\'</code>），Excel 双击就正常；② 保持 <code>utf-8</code>，但在 Excel 里用「数据 → 从文本/CSV」手动选 UTF-8 导入。<br><strong>给同事的文件建议用 gb2312，给程序读的文件建议用 utf-8。</strong>' },
        { type: 'h2', text: '13.9.3 导出到数据库：to_sql()' },
        { type: 'p', html: 'pandas 还能把 DataFrame 直接写进数据库表，并用 SQL 查回来。<code>to_sql()</code> 的 <code>if_exists</code> 有三个取值：<code>\'fail\'</code>（默认，表存在就报错）、<code>\'replace\'</code>（先删表再建）、<code>\'append\'</code>（追加数据）。' },
        { type: 'code', name: 'ex13_61.py', stdCode:
`import pandas as pd
import sqlite3
pd.set_option('display.unicode.east_asian_width', True)

df = pd.read_csv('cj.csv')
df1 = df.loc[df.客观题 > 30]

# 浏览器里没有 MySQL 驱动，这里用 Python 内置的 SQLite 演示。
# 在本机连 MySQL 时，把下面两行换成：
#   from sqlalchemy import create_engine
#   con = create_engine('mysql+pymysql://root:1234567@localhost:3306/xscj?charset=utf8')
con = sqlite3.connect('cj.db')

# 把 DataFrame 写入数据库表 cj，if_exists='replace' 表示表已存在就覆盖
df1.to_sql(name='cj', con=con, if_exists='replace', index=False)
print('已写入数据库表 cj，共', len(df1), '条记录')
print()
print('把整张表读回来：')
print(pd.read_sql('SELECT * FROM cj', con).head(3))
print()
print('执行自定义 SQL —— 客观题大于 40 的记录：')
print(pd.read_sql('SELECT 姓名, 班级, 客观题 FROM cj WHERE 客观题 > 40', con))
con.close()`,
          expected: EXP('ex13_61'), files: F.cj },
        { type: 'tip', kind: 'info', title: 'to_sql 的 index 参数', body: '和 <code>to_excel</code> 一样，<code>to_sql</code> 默认也会把行索引写成一列。<strong>写进数据库时通常不想要这一列</strong>（表里已经有主键了），所以一般写 <code>index=False</code>。<br>另外 <code>read_sql()</code> 既能传「表名」，也能传「完整的 SQL 查询语句」——传表名时它会自动拼成 <code>SELECT * FROM 表名</code>。' }
      ]
    },

    /* ============= 15. 本章小结 ============= */
    {
      id: 'summary',
      title: '13.10 本章小结',
      eyebrow: '第 13 章',
      lead: 'pandas 的功能看着多，其实可以收成一条完整的流水线：读进来 → 看清楚 → 挑出来 → 算出来 → 洗干净 → 存出去。这一节把全章的函数按这条线重新串一遍，再集中说说最容易踩的坑。',
      blocks: [
        { type: 'h2', text: '全章知识主线' },
        { type: 'flow', title: '流程图：pandas 数据分析的完整流程', viewBox: '0 0 620 470', maxWidth: 660, svg: `<defs>
  <marker id="sm-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8"/>
  </marker>
</defs>
<rect x="180" y="14" width="260" height="42" rx="21" fill="#16a34a"/>
<text x="310" y="40" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">开始：拿到一份原始数据</text>
<line x1="310" y1="56" x2="310" y2="82" stroke="#94a3b8" stroke-width="2" marker-end="url(#sm-ar)"/>
<rect x="170" y="84" width="280" height="46" rx="8" fill="#f59e0b"/>
<text x="310" y="103" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="700">① 读取：read_excel / read_csv / read_html</text>
<text x="310" y="121" text-anchor="middle" fill="#fff" font-size="11.5">读进来就变成 DataFrame</text>
<line x1="310" y1="130" x2="310" y2="156" stroke="#94a3b8" stroke-width="2" marker-end="url(#sm-ar)"/>
<rect x="170" y="158" width="280" height="46" rx="8" fill="#306898"/>
<text x="310" y="177" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="700">② 摸底：head / tail / shape / info / describe</text>
<text x="310" y="195" text-anchor="middle" fill="#fff" font-size="11.5">先看清有多少行、什么类型、有没有空</text>
<line x1="310" y1="204" x2="310" y2="230" stroke="#94a3b8" stroke-width="2" marker-end="url(#sm-ar)"/>
<rect x="170" y="232" width="280" height="46" rx="8" fill="#306898"/>
<text x="310" y="251" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="700">③ 挑选：loc / iloc / at / iat + 布尔条件</text>
<text x="310" y="269" text-anchor="middle" fill="#fff" font-size="11.5">df[(df.客观题&gt;35) &amp; (df.主观题&gt;40)]</text>
<line x1="310" y1="278" x2="310" y2="304" stroke="#94a3b8" stroke-width="2" marker-end="url(#sm-ar)"/>
<rect x="170" y="306" width="280" height="46" rx="8" fill="#306898"/>
<text x="310" y="325" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="700">④ 汇总：groupby / agg / pivot_table / resample</text>
<text x="310" y="343" text-anchor="middle" fill="#fff" font-size="11.5">拆分 → 应用 → 合并</text>
<line x1="310" y1="352" x2="310" y2="378" stroke="#94a3b8" stroke-width="2" marker-end="url(#sm-ar)"/>
<rect x="170" y="380" width="280" height="46" rx="8" fill="#7c3aed"/>
<text x="310" y="399" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="700">⑤ 清洗：异常值 / 缺失值 / 重复值</text>
<text x="310" y="417" text-anchor="middle" fill="#fff" font-size="11.5">dropna / fillna / drop_duplicates</text>
<line x1="310" y1="426" x2="310" y2="452" stroke="#94a3b8" stroke-width="2" marker-end="url(#sm-ar)"/>
<rect x="180" y="454" width="260" height="42" rx="21" fill="#dc2626"/>
<text x="310" y="480" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">⑥ 导出：to_excel / to_csv / to_sql</text>` },
        { type: 'h2', text: '函数速查表（按流程分组）' },
        { type: 'table', head: ['环节', '常用函数', '一句话记住'], rows: [
          ['创建数据', '<code>pd.Series()</code> <code>pd.DataFrame()</code> <code>pd.date_range()</code>', '一维用 Series，二维用 DataFrame'],
          ['读取文件', '<code>pd.read_excel()</code> <code>pd.read_csv()</code> <code>pd.read_html()</code>', '读进来先 <code>head()</code> 看一眼'],
          ['取数', '<code>loc</code> <code>iloc</code> <code>at</code> <code>iat</code>', '带 i 用下标，不带 i 用标签'],
          ['条件筛选', '<code>df[条件]</code> <code>isin()</code> <code>between()</code> <code>isnull()</code>', '多条件用 <code>&amp;</code> <code>|</code>，括号不能省'],
          ['统计', '<code>sum</code> <code>mean</code> <code>max</code> <code>min</code> <code>median</code> <code>std</code> <code>var</code> <code>describe</code>', '<code>axis=0</code> 按列算，<code>axis=1</code> 按行算'],
          ['增删改', '<code>df[新列]=</code> <code>insert()</code> <code>drop()</code> <code>df.index=</code> <code>df.columns=</code>', '增改用赋值，删除用 drop'],
          ['排序排名', '<code>sort_values()</code> <code>rank()</code>', '排序重排行，排名给名次'],
          ['分组汇总', '<code>groupby()</code> <code>agg()</code> <code>pivot_table()</code> <code>crosstab()</code> <code>resample()</code>', '分组之后必须接聚合函数'],
          ['拆分合并', '<code>pd.concat()</code>', '<code>axis=0</code> 竖着拼，<code>axis=1</code> 横着拼'],
          ['清洗', '<code>dropna()</code> <code>fillna()</code> <code>duplicated()</code> <code>drop_duplicates()</code>', '先查出来看，再决定丢还是补'],
          ['导出', '<code>to_excel()</code> <code>to_csv()</code> <code>to_sql()</code>', '常配 <code>index=False</code>']
        ]},
        { type: 'h2', text: '最容易踩的十个坑' },
        { type: 'ol', items: [
          '<strong>中文列名错位</strong>：忘记 <code>pd.set_option(\'display.unicode.east_asian_width\', True)</code>。',
          '<strong>loc 切片含尾巴</strong>：<code>df.loc[\'A\':\'C\']</code> 会取到 C，而 <code>df.iloc[0:3]</code> 取不到第 3 行。',
          '<strong>多条件忘了括号</strong>：必须写 <code>(df.a&gt;1) &amp; (df.b&lt;2)</code>，且不能用 <code>and</code>。',
          '<strong>忘了 inplace=True</strong>：<code>df.drop(0)</code> 之后原表没变，应该是 <code>df = df.drop(0)</code>。',
          '<strong>用了 df.append()</strong>：pandas 2.0 已移除，改用 <code>pd.concat([df1, df2])</code>。',
          '<strong>concat 后索引重复</strong>：加 <code>ignore_index=True</code> 重新编号。',
          '<strong>resample 前忘了转日期类型</strong>：必须先 <code>pd.to_datetime()</code>。',
          '<strong>分组后直接 .mean() 报类型错误</strong>：先选出数值列，或加 <code>numeric_only=True</code>。',
          '<strong>填完缺失值变成 43.0</strong>：NaN 是浮点数，整列被迫升为 float，需要时用 <code>.astype(int)</code> 转回。',
          '<strong>导出时多了一列索引</strong>：加上 <code>index=False</code>。'
        ]},
        { type: 'tip', kind: 'success', title: '给初学者的三句话', body: '① <strong>先看清数据再动手</strong>——<code>head()</code>、<code>info()</code>、<code>describe()</code> 花不了十秒，能省掉半小时的排查。<br>② <strong>每一步都打印出来看</strong>——pandas 的链式调用很长，中间结果对不对，只有打印出来才知道。<br>③ <strong>警惕「悄悄改掉原表」</strong>——<code>inplace=True</code>、赋值给切片，都可能在你没注意时改动数据。不确定时先 <code>df.copy()</code> 备份一份。' }
      ]
    },

    /* ============= 16. 练习题 ============= */
    {
      id: 'exercises',
      title: '练习题',
      eyebrow: '第 13 章',
      isExercise: true,
      lead: '共 19 道题：9 道选择题、5 道填空题、5 道编程题。编程题可以直接在网页里运行，系统会自动比对你的输出；每题都配了流程图，点标题栏可以展开。',
      blocks: []
    }
  ];

  /* =========================================================
   * 4. Block 渲染器
   * ========================================================= */
  const renderers = {
    h2: (b) => `<h2 class="h2">${b.text}</h2>`,
    h3: (b) => `<h3 class="h3">${b.text}</h3>`,
    p: (b) => `<p>${b.html}</p>`,
    syntax: (b) => `<pre class="syntax">${b.html}</pre>`,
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
   *    refOnly: 标注「参考代码」，不在浏览器里运行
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
   * 6. 交互演示组件（WIDGETS）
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

  /* --- 通用：把数据渲染成「带行索引和列名的表格」 --- */
  function pdTable(cols, body, opt) {
    opt = opt || {};
    const th = cols.map((h, i) => `<th data-c="${i}">${h}</th>`).join('');
    const trs = body.map((r, ri) => {
      const cells = r.cells.map((v, ci) => {
        const isNaNv = (v === null || v === undefined || v === 'NaN');
        const txt = (v === null || v === undefined) ? 'NaN' : v;
        return `<td${isNaNv ? ' class="is-nan"' : ''} data-r="${ri}" data-c="${ci}">${txt}</td>`;
      }).join('');
      return `<tr><th class="pd-idx" data-r="${ri}">${r.index}</th>${cells}</tr>`;
    }).join('');
    const head = opt.noCorner ? '' : '<th class="pd-corner" title="左上角：行索引 / 列索引">◤</th>';
    return `<div class="table-wrap"><table class="pd-df">`
      + `<thead><tr>${head}${th}</tr></thead><tbody>${trs}</tbody></table></div>`;
  }

  const WIDGETS = {
    /* ---------- 1. DataFrame 三要素 ---------- */
    dfanatomy: {
      html: () => `
        <div class="np-stage">
          <div class="np-stage-title">DataFrame 的三个组成部分</div>
          <div class="table-wrap">
            <table class="pd-df" id="dfa-t">
              <thead><tr>
                <th class="pd-corner">◤</th>
                <th data-c="0">性别</th><th data-c="1">班级</th><th data-c="2">客观题</th>
              </tr></thead>
              <tbody>
                <tr><th class="pd-idx" data-r="0">孙同学</th><td data-r="0" data-c="0">男</td><td data-r="0" data-c="1">1班</td><td data-r="0" data-c="2">43</td></tr>
                <tr><th class="pd-idx" data-r="1">江同学</th><td data-r="1" data-c="0">女</td><td data-r="1" data-c="1">2班</td><td data-r="1" data-c="2">35</td></tr>
                <tr><th class="pd-idx" data-r="2">张同学</th><td data-r="2" data-c="0">男</td><td data-r="2" data-c="1">3班</td><td data-r="2" data-c="2">42</td></tr>
              </tbody>
            </table>
          </div>
          <div class="pd-anat-legend">
            <span><i class="sw-idx"></i>行索引 index —— 每行的名字，<code>df.index</code></span>
            <span><i class="sw-col"></i>列索引 columns —— 每列的名字，<code>df.columns</code></span>
            <span><i class="sw-val"></i>值 data —— 格子里真正的内容，<code>df.values</code></span>
          </div>
        </div>
        <div class="np-out" id="dfa-out">把鼠标移到<strong>蓝色行标签</strong>或<strong>橙色列名</strong>上，看看会选中什么。</div>`,
      init: (root) => {
        const t = $('#dfa-t', root), out = $('#dfa-out', root);
        if (!t) return;
        const clear = () => $$('td, th', t).forEach(e => e.classList.remove('is-hi', 'is-hi2'));
        t.addEventListener('mouseover', (e) => {
          const el = e.target.closest('td, th');
          if (!el || !t.contains(el)) return;
          clear();
          if (el.classList.contains('pd-idx')) {
            const r = el.dataset.r;
            $$(`td[data-r="${r}"]`, t).forEach(x => x.classList.add('is-hi'));
            el.classList.add('is-hi');
            out.innerHTML = `选中<strong>第 ${Number(r) + 1} 行</strong>（行索引 = <code>${el.textContent}</code>）。`
              + `在 pandas 里写 <code>df.loc['${el.textContent}']</code> 就能取到这一行。`;
          } else if (el.tagName === 'TH' && el.dataset.c !== undefined) {
            const c = el.dataset.c;
            $$(`td[data-c="${c}"]`, t).forEach(x => x.classList.add('is-hi2'));
            el.classList.add('is-hi2');
            out.innerHTML = `选中<strong>第 ${Number(c) + 1} 列</strong>（列索引 = <code>${el.textContent}</code>）。`
              + `在 pandas 里写 <code>df['${el.textContent}']</code> 就能取到这一列。`;
          } else if (el.tagName === 'TD') {
            el.classList.add('is-hi');
            out.innerHTML = `选中一个<strong>单元格</strong>（第 ${Number(el.dataset.r) + 1} 行、第 ${Number(el.dataset.c) + 1} 列）。`
              + `在 pandas 里写 <code>df.at['孙同学', '客观题']</code> 就能取到这个值。`;
          }
        });
        t.addEventListener('mouseleave', () => {
          clear();
          out.innerHTML = '把鼠标移到<strong>蓝色行标签</strong>或<strong>橙色列名</strong>上，看看会选中什么。';
        });
      }
    },

    /* ---------- 2. loc / iloc / at / iat 切片演示 ---------- */
    dfslice: {
      html: () => {
        const cols = ['性别', '班级', '客观题', '主观题'];
        const data = [
          ['男', '1班', 43, 44], ['女', '2班', 35, 45], ['男', '3班', 42, 38],
          ['男', '4班', 25, 35], ['女', '5班', 37, 40]
        ];
        const names = ['孙同学', '江同学', '张同学', '汪同学', '吴同学'];
        const btns = OPS_DSLICE.map((o, i) =>
          `<button class="np-btn${i === 0 ? ' is-active' : ''}" data-op="${i}">${esc(o.label)}</button>`).join('');
        return `
          <div class="table-wrap">
            <table class="pd-df" id="dsl-t">
              <thead><tr><th class="pd-corner">◤</th>${cols.map((c, i) => `<th data-c="${i}">${c}</th>`).join('')}</tr></thead>
              <tbody>${data.map((row, ri) => `<tr><th class="pd-idx" data-r="${ri}">${names[ri]}</th>${row.map((v, ci) => `<td data-r="${ri}" data-c="${ci}">${v}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
          </div>
          <div class="np-btns" id="dsl-btns">${btns}</div>
          <div class="np-out" id="dsl-out"></div>`;
      },
      init: (root) => {
        const t = $('#dsl-t', root), out = $('#dsl-out', root), btns = $('#dsl-btns', root);
        if (!t || !btns) return;
        const apply = (idx) => {
          const o = OPS_DSLICE[idx];
          $$('td, th', t).forEach(e => e.classList.remove('is-hi', 'is-hi2', 'is-dim'));
          if (o.rows.length === 1 && o.cols.length === 1) {
            $$(`td[data-r="${o.rows[0]}"][data-c="${o.cols[0]}"]`, t).forEach(e => e.classList.add('is-hi'));
          } else {
            $$('td', t).forEach(e => e.classList.add('is-dim'));
            o.rows.forEach(r => o.cols.forEach(c => {
              $$(`td[data-r="${r}"][data-c="${c}"]`, t).forEach(e => {
                e.classList.remove('is-dim');
                e.classList.add('is-hi2');
              });
            }));
            o.rows.forEach(r => {
              const el = $(`th.pd-idx[data-r="${r}"]`, t);
              if (el) el.classList.add('is-hi');
            });
            o.cols.forEach(c => {
              const el = $(`th[data-c="${c}"]`, t);
              if (el) el.classList.add('is-hi2');
            });
          }
          $$('button', btns).forEach((b, i) => b.classList.toggle('is-active', i === idx));
          out.innerHTML = `<span class="v">${esc(o.expr)}</span>\n\n`
            + `选中：<strong>${o.rows.length}</strong> 行 × <strong>${o.cols.length}</strong> 列\n`
            + `<span class="p">${o.note}</span>`;
        };
        btns.addEventListener('click', (e) => {
          const b = e.target.closest('button[data-op]');
          if (b) apply(Number(b.dataset.op));
        });
        apply(0);
      }
    },

    /* ---------- 3. read_csv 参数演示 ---------- */
    csvparams: {
      html: () => {
        const btns = OPS_CSV.map((o, i) =>
          `<button class="np-btn${i === 0 ? ' is-active' : ''}" data-op="${i}">${esc(o.title)}</button>`).join('');
        return `
          <div class="pd-2col">
            <div>
              <div class="np-stage-title">cj.csv 原始内容（前 3 行）</div>
              <pre class="pd-pre">姓名,学号,班级,性别,客观题,主观题
孙同学,J0101,1班,男,43,44
江同学,J0102,2班,女,35,45
张同学,J0103,3班,男,42,38</pre>
            </div>
            <div>
              <div class="np-stage-title">读进来的结果</div>
              <div id="csv-res"></div>
            </div>
          </div>
          <div class="np-btns" id="csv-btns">${btns}</div>
          <div class="np-out" id="csv-out"></div>`;
      },
      init: (root) => {
        const res = $('#csv-res', root), out = $('#csv-out', root), btns = $('#csv-btns', root);
        if (!btns) return;
        const apply = (idx) => {
          const o = OPS_CSV[idx];
          res.innerHTML = pdTable(o.cols, o.body);
          $$('button', btns).forEach((b, i) => b.classList.toggle('is-active', i === idx));
          out.innerHTML = `<span class="v">${esc(o.code)}</span>\n\n<span class="p">${o.note}</span>`;
        };
        btns.addEventListener('click', (e) => {
          const b = e.target.closest('button[data-op]');
          if (b) apply(Number(b.dataset.op));
        });
        apply(0);
      }
    },

    /* ---------- 4. groupby 拆分-应用-合并 ---------- */
    groupvis: {
      html: () => {
        const gBtns = ['班级', '性别'].map((g, i) =>
          `<button class="np-btn${i === 0 ? ' is-active' : ''}" data-g="${g}">按「${g}」分组</button>`).join('');
        const aBtns = [['mean', '求平均 mean'], ['sum', '求和 sum'], ['count', '计数 count']].map(([v, t], i) =>
          `<button class="np-btn${i === 0 ? ' is-active' : ''}" data-a="${v}">${t}</button>`).join('');
        return `
          <div class="np-row"><span class="pd-lbl">分组字段：</span><span class="np-btns" style="margin:0;" id="gp-g">${gBtns}</span></div>
          <div class="np-row"><span class="pd-lbl">聚合函数：</span><span class="np-btns" style="margin:0;" id="gp-a">${aBtns}</span></div>
          <div class="pd-3col">
            <div><div class="np-stage-title">① 原始数据</div><div id="gp-src"></div></div>
            <div><div class="np-stage-title">② 按组拆开</div><div id="gp-split"></div></div>
            <div><div class="np-stage-title">③ 合并结果</div><div id="gp-res"></div></div>
          </div>
          <div class="np-out" id="gp-out"></div>`;
      },
      init: (root) => {
        const gEl = $('#gp-g', root), aEl = $('#gp-a', root);
        if (!gEl) return;
        let G = '班级', A = 'mean';
        const palette = ['is-g1', 'is-g2', 'is-g3', 'is-g4'];
        const render = () => {
          const key = G;
          const groups = {};
          GP_DATA.forEach(r => { (groups[r[key]] = groups[r[key]] || []).push(r); });
          const keys = Object.keys(groups);

          $('#gp-src', root).innerHTML = pdTable(
            ['姓名', '班级', '性别', '客观题', '主观题'],
            GP_DATA.map(r => ({ index: r.姓名, cells: [r.班级, r.性别, r.客观题, r.主观题] }))
          );
          const srcT = $('#gp-src table', root);
          GP_DATA.forEach((r, ri) => {
            const gi = keys.indexOf(r[key]);
            $$(`td[data-r="${ri}"]`, srcT).forEach(td => td.classList.add(palette[gi % 4]));
            const th = $(`th[data-r="${ri}"]`, srcT);
            if (th) th.classList.add(palette[gi % 4]);
          });

          $('#gp-split', root).innerHTML = keys.map((k, i) => {
            const rows = groups[k];
            return `<div class="pd-group pd-group-${i % 4}">
              <div class="pd-group-title">${key} = ${k} <span class="pd-cnt">${rows.length} 人</span></div>
              ${pdTable(['客观题', '主观题'], rows.map(r => ({ index: r.姓名, cells: [r.客观题, r.主观题] })))}
            </div>`;
          }).join('');

          const agg = (arr) => {
            if (A === 'count') return arr.length;
            const s = arr.reduce((a, b) => a + b, 0);
            return A === 'sum' ? s : Math.round(s / arr.length * 100) / 100;
          };
          const body = keys.map(k => ({
            index: k,
            cells: [agg(groups[k].map(r => r.客观题)), agg(groups[k].map(r => r.主观题))]
          }));
          $('#gp-res', root).innerHTML = pdTable(['客观题', '主观题'], body);

          const fnName = { mean: 'mean()', sum: 'sum()', count: 'count()' }[A];
          const sel = A === 'count' ? "['姓名']" : "[['客观题', '主观题']]";
          $('#gp-out', root).innerHTML =
            `<span class="v">df.groupby(by='${key}')${sel}.${fnName}</span>\n\n`
            + `<span class="p">第 ① 步按「${key}」把 ${GP_DATA.length} 行拆成 ${keys.length} 组；`
            + `第 ② 步对每组分别算 ${fnName}；第 ③ 步把 ${keys.length} 个结果按组名拼回一张表。</span>`;
        };
        gEl.addEventListener('click', (e) => {
          const b = e.target.closest('button[data-g]');
          if (!b) return;
          G = b.dataset.g;
          $$('button', gEl).forEach(x => x.classList.toggle('is-active', x === b));
          render();
        });
        aEl.addEventListener('click', (e) => {
          const b = e.target.closest('button[data-a]');
          if (!b) return;
          A = b.dataset.a;
          $$('button', aEl).forEach(x => x.classList.toggle('is-active', x === b));
          render();
        });
        render();
      }
    },

    /* ---------- 5. 透视表演示 ---------- */
    pivotvis: {
      html: () => {
        const iBtns = ['班级', '性别'].map((g, i) =>
          `<button class="np-btn${i === 0 ? ' is-active' : ''}" data-i="${g}">index = ${g}</button>`).join('');
        const vBtns = ['客观题', '主观题', '总分'].map((g, i) =>
          `<button class="np-btn${i === 0 ? ' is-active' : ''}" data-v="${g}">values = ${g}</button>`).join('');
        return `
          <div class="np-row"><span class="pd-lbl">行：</span><span class="np-btns" style="margin:0;" id="pv-i">${iBtns}</span></div>
          <div class="np-row"><span class="pd-lbl">值：</span><span class="np-btns" style="margin:0;" id="pv-v">${vBtns}</span></div>
          <div class="pd-2col">
            <div><div class="np-stage-title">① 原始数据（长表）</div><div id="pv-src"></div></div>
            <div><div class="np-stage-title">② 透视表（宽表）</div><div id="pv-res"></div></div>
          </div>
          <div class="np-out" id="pv-out"></div>`;
      },
      init: (root) => {
        const iEl = $('#pv-i', root), vEl = $('#pv-v', root);
        if (!iEl) return;
        let I = '班级', V = '客观题';
        const render = () => {
          const C = I === '班级' ? '性别' : '班级';
          $('#pv-src', root).innerHTML = pdTable(
            ['姓名', '班级', '性别', '客观题', '主观题', '总分'],
            GP_DATA.map(r => ({ index: r.姓名, cells: [r.班级, r.性别, r.客观题, r.主观题, r.客观题 + r.主观题] }))
          );
          const rowsIdx = [...new Set(GP_DATA.map(r => r[I]))];
          const colsIdx = [...new Set(GP_DATA.map(r => r[C]))];
          const body = rowsIdx.map(rk => ({
            index: rk,
            cells: colsIdx.map(ck => {
              const sel = GP_DATA.filter(r => r[I] === rk && r[C] === ck);
              if (!sel.length) return null;
              const vals = sel.map(r => V === '总分' ? r.客观题 + r.主观题 : r[V]);
              return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 100) / 100;
            })
          }));
          $('#pv-res', root).innerHTML = pdTable(colsIdx, body);
          const hasNaN = body.some(r => r.cells.some(c => c === null));
          $('#pv-out', root).innerHTML =
            `<span class="v">df.pivot_table(index='${I}', columns='${C}', values='${V}', aggfunc='mean')</span>\n\n`
            + `<span class="p">index 决定「谁当行」，columns 决定「谁当列」，values 决定「格子里填什么」，`
            + `aggfunc='mean' 表示同一个格子里有多条数据时取平均。`
            + (hasNaN
              ? '<br>灰色的 NaN 表示「这一行和这一列的组合在原数据里根本没有记录」——<strong>不是 0，是「没有」</strong>。'
              : '<br>本例中每个格子都至少有一条记录，所以没有出现 NaN。') + `</span>`;
        };
        iEl.addEventListener('click', (e) => {
          const b = e.target.closest('button[data-i]');
          if (!b) return;
          I = b.dataset.i;
          $$('button', iEl).forEach(x => x.classList.toggle('is-active', x === b));
          render();
        });
        vEl.addEventListener('click', (e) => {
          const b = e.target.closest('button[data-v]');
          if (!b) return;
          V = b.dataset.v;
          $$('button', vEl).forEach(x => x.classList.toggle('is-active', x === b));
          render();
        });
        render();
      }
    },

    /* ---------- 6. rank 的四种 method ---------- */
    rankvis: {
      html: () => {
        const btns = [['average', 'average（默认）'], ['min', 'min'], ['max', 'max'], ['first', 'first']].map(([v, t], i) =>
          `<button class="np-btn${i === 0 ? ' is-active' : ''}" data-m="${v}">${t}</button>`).join('');
        return `
          <div class="np-row" style="margin-bottom:4px;">
            <span class="pd-lbl">原始分数（按分数降序排名，分高者名次靠前）：</span>
          </div>
          <div id="rk-src"></div>
          <div class="np-btns" id="rk-btns">${btns}</div>
          <div id="rk-res"></div>
          <div class="np-out" id="rk-out"></div>`;
      },
      init: (root) => {
        const btns = $('#rk-btns', root);
        if (!btns) return;
        const S = [{ n: '甲', v: 90 }, { n: '乙', v: 90 }, { n: '丙', v: 90 }, { n: '丁', v: 85 }, { n: '戊', v: 80 }];
        $('#rk-src', root).innerHTML = pdTable(['姓名', '分数'], S.map(r => ({ index: r.n, cells: [r.v] })));
        const apply = (m) => {
          const sorted = [...S].sort((a, b) => b.v - a.v);
          const rankMap = {};
          let i = 0;
          while (i < sorted.length) {
            let j = i;
            while (j + 1 < sorted.length && sorted[j + 1].v === sorted[i].v) j++;
            const lo = i + 1, hi = j + 1;
            sorted.slice(i, j + 1).forEach(r => {
              rankMap[r.n] = m === 'average' ? (lo + hi) / 2 : m === 'min' ? lo : hi;
            });
            i = j + 1;
          }
          const body = S.map(r => ({
            index: r.n,
            cells: [r.v, m === 'first' ? sorted.findIndex(x => x.n === r.n) + 1 : rankMap[r.n]]
          }));
          $('#rk-res', root).innerHTML = pdTable(['姓名', '分数', '名次'], body);
          $$('button', btns).forEach(b => b.classList.toggle('is-active', b.dataset.m === m));
          const desc = {
            average: '三个 90 分占了第 1、2、3 名，取平均 → 都是 <strong>2.0</strong>（所以名次会出现小数）',
            min: '三个 90 分都取<strong>最好</strong>的那个名次 → 都是 <strong>1</strong>（并列第一）',
            max: '三个 90 分都取<strong>最差</strong>的那个名次 → 都是 <strong>3</strong>（后面的人名次不跳号）',
            first: '按<strong>出现顺序</strong>依次给名次 → <strong>1、2、3</strong>（不会并列，但谁先出现谁占便宜）'
          }[m];
          $('#rk-out', root).innerHTML =
            `<span class="v">s.rank(method='${m}', ascending=False)</span>\n\n<span class="p">${desc}</span>`;
        };
        btns.addEventListener('click', (e) => {
          const b = e.target.closest('button[data-m]');
          if (b) apply(b.dataset.m);
        });
        apply('average');
      }
    },

    /* ---------- 7. 缺失值处理 ---------- */
    missingvis: {
      html: () => {
        const btns = [['raw', '原始数据'], ['dropna', 'dropna() 删掉'], ['fill25', 'fillna(25) 填固定值'],
          ['ffill', "method='pad' 往下填"], ['bfill', "method='backfill' 往上填"]].map(([v, t], i) =>
          `<button class="np-btn${i === 0 ? ' is-active' : ''}" data-m="${v}">${t}</button>`).join('');
        return `
          <div class="pd-2col">
            <div><div class="np-stage-title">① 原始数据</div><div id="ms-src"></div></div>
            <div><div class="np-stage-title">② 处理结果</div><div id="ms-res"></div></div>
          </div>
          <div class="np-btns" id="ms-btns">${btns}</div>
          <div class="np-out" id="ms-out"></div>`;
      },
      init: (root) => {
        const btns = $('#ms-btns', root);
        if (!btns) return;
        const N = ['孙同学', '江同学', '张同学', '汪同学', '吴同学', '李同学'];
        const V = [43, null, 42, null, null, 38];
        $('#ms-src', root).innerHTML = pdTable(['姓名', '客观题'], N.map((n, i) => ({ index: n, cells: [V[i]] })));
        const apply = (m) => {
          let rows, note;
          if (m === 'raw') {
            rows = N.map((n, i) => ({ index: n, cells: [V[i]] }));
            note = '缺失值在 pandas 里显示为 <code>NaN</code>。注意 43 变成了 <code>43.0</code>——<strong>整数列里一旦混进 NaN，整列就被迫升级成浮点型</strong>。';
          } else if (m === 'dropna') {
            rows = N.map((n, i) => ({ index: n, cells: [V[i]] })).filter(r => r.cells[0] !== null);
            note = '<code>dropna()</code> 把<strong>整行</strong>都丢掉了。数据少了 3 条——如果缺失很分散，这会让样本量掉得很快。';
          } else if (m === 'fill25') {
            rows = N.map((n, i) => ({ index: n, cells: [V[i] === null ? 25 : V[i]] }));
            note = '<code>fillna(25)</code> 把缺失都补成同一个值。<strong>简单，但会拉平数据分布</strong>——如果 25 本身不是合理值，反而会引入偏差。';
          } else if (m === 'ffill') {
            rows = []; let last = null;
            N.forEach((n, i) => {
              const v = V[i] === null ? last : V[i];
              last = v;
              rows.push({ index: n, cells: [v] });
            });
            note = "<code>fillna(method='pad')</code>（新写法 <code>.ffill()</code>）用<strong>上一个有效值</strong>往下填，适合「状态延续」类数据，比如库存、余额。";
          } else {
            const back = new Array(N.length).fill(null);
            let nxt = null;
            for (let i = N.length - 1; i >= 0; i--) { if (V[i] !== null) nxt = V[i]; back[i] = nxt; }
            rows = N.map((n, i) => ({ index: n, cells: [back[i]] }));
            note = "<code>fillna(method='backfill')</code>（新写法 <code>.bfill()</code>）用<strong>下一个有效值</strong>往上填，适合「结果回填」类数据。";
          }
          $('#ms-res', root).innerHTML = pdTable(['姓名', '客观题'], rows);
          $$('button', btns).forEach(b => b.classList.toggle('is-active', b.dataset.m === m));
          const code = {
            raw: "df = pd.read_csv('cjqs.csv')",
            dropna: 'df.dropna()',
            fill25: "df['客观题'] = df['客观题'].fillna(25)",
            ffill: "df['客观题'] = df['客观题'].fillna(method='pad')",
            bfill: "df['客观题'] = df['客观题'].fillna(method='backfill')"
          }[m];
          $('#ms-out', root).innerHTML =
            `<span class="v">${esc(code)}</span>\n\n<span class="p">${note}</span>`;
        };
        btns.addEventListener('click', (e) => {
          const b = e.target.closest('button[data-m]');
          if (b) apply(b.dataset.m);
        });
        apply('raw');
      }
    }
  };

  /* ---------- 组件用到的静态数据 ---------- */
  /* 切片演示的 10 种写法 */
  const OPS_DSLICE = [
    { label: 'loc 取多行', expr: "df.loc[['孙同学', '张同学']]", rows: [0, 2], cols: [0, 1, 2, 3], note: '按<strong>标签</strong>取多行：行名要放进列表里。' },
    { label: 'loc 标签切片', expr: "df.loc['孙同学':'张同学']", rows: [0, 1, 2], cols: [0, 1, 2, 3], note: '标签切片<strong>两端都包含</strong>，所以取到 3 行。' },
    { label: 'loc 行+列', expr: "df.loc['孙同学':'张同学', ['客观题','主观题']]", rows: [0, 1, 2], cols: [2, 3], note: '逗号前是行、逗号后是列，一次限定两个方向。' },
    { label: 'loc 所有行', expr: "df.loc[:, ['客观题','主观题']]", rows: [0, 1, 2, 3, 4], cols: [2, 3], note: '单独的冒号 <code>:</code> 表示「所有行」。' },
    { label: 'at 取单值', expr: "df.at['孙同学', '客观题']", rows: [0], cols: [2], note: '<code>at</code> 只取<strong>一个值</strong>，返回的是标量（43），速度最快。' },
    { label: 'iloc 取多行', expr: 'df.iloc[[0, 2]]', rows: [0, 2], cols: [0, 1, 2, 3], note: '按下标取，结果和 <code>loc[[\'孙同学\',\'张同学\']]</code> 完全一样。' },
    { label: 'loc 切片 → 3 行', expr: "df.loc['江同学':'汪同学']", rows: [1, 2, 3], cols: [0, 1, 2, 3], note: '从「江同学」到「汪同学」，<strong>两端都包含</strong>，共 3 行。' },
    { label: 'iloc 同样区间 → 2 行', expr: 'df.iloc[1:3]', rows: [1, 2], cols: [0, 1, 2, 3], note: '下标 1 到 3、<strong>不含 3</strong>，只有 2 行！—— 这就是 loc 和 iloc 最坑的区别。' },
    { label: 'iloc 行+列', expr: 'df.iloc[:3, [2, 3]]', rows: [0, 1, 2], cols: [2, 3], note: '前 3 行、第 2~3 列。注意 <code>[:3]</code> 不含下标 3。' },
    { label: 'iat 取单值', expr: 'df.iat[0, 2]', rows: [0], cols: [2], note: '<code>iat</code> 按下标取一个值，结果和 <code>df.at[\'孙同学\',\'客观题\']</code> 一样。' }
  ];

  /* read_csv 参数演示的 5 种写法（结果表按 pandas 的真实行为预先算好） */
  const OPS_CSV = [
    {
      title: '最简写法', code: "df = pd.read_csv('cj.csv')",
      cols: ['姓名', '学号', '班级', '性别', '客观题', '主观题'],
      body: [
        { index: '0', cells: ['孙同学', 'J0101', '1班', '男', 43, 44] },
        { index: '1', cells: ['江同学', 'J0102', '2班', '女', 35, 45] },
        { index: '2', cells: ['张同学', 'J0103', '3班', '男', 42, 38] }
      ],
      note: '<strong>什么都不写</strong>时：第一行当作列名，行索引自动生成 0、1、2…，所有列都读进来。'
    },
    {
      title: 'usecols 只取几列', code: "df = pd.read_csv('cj.csv', usecols=[0, 4, 5])",
      cols: ['姓名', '客观题', '主观题'],
      body: [
        { index: '0', cells: ['孙同学', 43, 44] },
        { index: '1', cells: ['江同学', 35, 45] },
        { index: '2', cells: ['张同学', 42, 38] }
      ],
      note: '<code>usecols</code> 按<strong>位置</strong>（从 0 开始）挑列。列多的大表用它能<strong>大幅加快读取速度、省内存</strong>。'
    },
    {
      title: 'index_col 指定行索引', code: "df = pd.read_csv('cj.csv', index_col=0, usecols=[0,4,5])",
      cols: ['客观题', '主观题'],
      body: [
        { index: '孙同学', cells: [43, 44] },
        { index: '江同学', cells: [35, 45] },
        { index: '张同学', cells: [42, 38] }
      ],
      note: '<code>index_col=0</code> 把第 0 列（姓名）<strong>提出来当行索引</strong>，它就不再是普通的一列了。这样就能写 <code>df.loc[\'孙同学\']</code> 按名字取行。'
    },
    {
      title: 'header=None 没有表头', code: "df = pd.read_csv('cj.csv', header=None)",
      cols: [0, 1, 2, 3, 4, 5],
      body: [
        { index: '0', cells: ['姓名', '学号', '班级', '性别', '客观题', '主观题'] },
        { index: '1', cells: ['孙同学', 'J0101', '1班', '男', 43, 44] },
        { index: '2', cells: ['江同学', 'J0102', '2班', '女', 35, 45] }
      ],
      note: '<code>header=None</code> 告诉 pandas「<strong>文件里没有标题行</strong>」，于是第一行也当成了数据，列名变成 0~5。<strong>数据行数因此多了一行</strong>。'
    },
    {
      title: 'header=None + names', code: "df = pd.read_csv('cj.csv', header=None, names=['姓名','学号','班级','性别','客观题','主观题'])",
      cols: ['姓名', '学号', '班级', '性别', '客观题', '主观题'],
      body: [
        { index: '0', cells: ['姓名', '学号', '班级', '性别', '客观题', '主观题'] },
        { index: '1', cells: ['孙同学', 'J0101', '1班', '男', 43, 44] },
        { index: '2', cells: ['江同学', 'J0102', '2班', '女', 35, 45] }
      ],
      note: '<code>header=None</code> 配 <code>names=[...]</code>：自己指定列名。这里第一行本来就是标题，所以出现了一行「值等于列名」的怪数据——<strong>names 是给真正没有标题行的文件用的</strong>。'
    }
  ];

  /* groupby / pivot 演示共用的 6 行数据 */
  const GP_DATA = [
    { 姓名: '孙同学', 班级: '1班', 性别: '男', 客观题: 43, 主观题: 44 },
    { 姓名: '江同学', 班级: '2班', 性别: '女', 客观题: 35, 主观题: 45 },
    { 姓名: '张同学', 班级: '1班', 性别: '男', 客观题: 42, 主观题: 38 },
    { 姓名: '汪同学', 班级: '2班', 性别: '女', 客观题: 25, 主观题: 35 },
    { 姓名: '吴同学', 班级: '1班', 性别: '女', 客观题: 37, 主观题: 40 },
    { 姓名: '李同学', 班级: '2班', 性别: '男', 客观题: 38, 主观题: 42 }
  ];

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
      提交后会立即显示对错与解析。<b>编程题</b>由浏览器内置的 Python 解释器（Pyodide + pandas）自动运行你的代码并比对输出，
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
   * 8. Pyodide 集成（含 pandas）
   *    Pyodide 0.24.1 内置 pandas 1.5.3 + numpy 1.25.2
   * ========================================================= */
  let pyodide = null;
  let pyLoadingPromise = null;
  const PY_CDN_LIST = [
    'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/',
    'https://registry.npmmirror.com/-/binary/pyodide/v0.24.1/full/',
    'https://pyodide-cdn2.iodide.io/v0.24.1/full/'
  ];
  /* read_html / to_sql 需要的可选包，加载失败不影响主流程 */
  const PY_OPTIONAL_PKGS = ['lxml', 'beautifulsoup4', 'html5lib', 'sqlite3'];

  function updatePyStatus(state, text) {
    const el = $('#py-status');
    if (!el) return;
    el.classList.remove('py-status--loading', 'py-status--ready', 'py-status--error');
    el.classList.add(`py-status--${state}`);
    el.querySelector('.py-status-text').textContent = text;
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
    updatePyStatus('loading', '正在加载 Python 解释器与 pandas（首次约 20 MB）…');
    pyLoadingPromise = tryLoadPyodide()
      .then(async p => {
        updatePyStatus('loading', '正在加载 pandas（首次需下载约 15 MB）…');
        try {
          await p.loadPackage(['numpy', 'pandas']);
        } catch (e) {
          console.warn('pandas 加载失败：', e);
          throw new Error('pandas 库加载失败，请检查网络后刷新页面重试');
        }
        /* 可选依赖：read_html 用 lxml/bs4/html5lib，to_sql 用 sqlite3 */
        try {
          await p.loadPackage(PY_OPTIONAL_PKGS);
        } catch (e) {
          console.warn('部分可选包加载失败（read_html / to_sql 可能不可用）：', e);
        }
        pyodide = p;
        updatePyStatus('ready', 'Python + pandas 已就绪');
        try { p.runPython('import sys, io, warnings'); } catch (_) {}
        return p;
      })
      .catch(err => {
        updatePyStatus('error', 'Python 加载失败（请检查网络）');
        pyLoadingPromise = null;
        throw err;
      });
    return pyLoadingPromise;
  }

  /* 运行代码：把 stdout / stderr / warnings 分成三路分别捕获
     —— 警告（如 SettingWithCopyWarning）单独显示成黄色提示，
        不会和真正的报错混在一起。 */
  async function runPythonWithIO(code, stdin = '') {
    const py = await ensurePyodide();
    const setup = `
import sys, io, warnings
sys.stdin = io.StringIO(${JSON.stringify(stdin)})
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
_warn_buf = io.StringIO()
def _ch13_showwarning(message, category, filename, lineno, file=None, line=None):
    _warn_buf.write(category.__name__ + ': ' + str(message) + '\\n')
warnings.showwarning = _ch13_showwarning
warnings.simplefilter('always')
# numpy 1.25 与 pandas 1.5 内部 API 的兼容性提示，与学习内容无关，屏蔽掉
warnings.filterwarnings('ignore', category=DeprecationWarning)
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
    return {
      stdout: stripFinalNewline(stdout),
      stderr: stripFinalNewline(stderr),
      warns: stripFinalNewline(warns)
    };
  }

  /* 把虚拟文件写入 Pyodide 的文件系统（与练习代码共享工作目录） */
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
        out.innerHTML = '<span class="out-label">▶</span>运行中…  <span style="color:#9ca3af;">（首次需加载 Python 与 pandas，可能稍慢）</span>';
        try {
          if (block.dataset.files) {
            await writeVirtualFiles(JSON.parse(block.dataset.files));
          }
          const { stdout, stderr, warns } = await runPythonWithIO(ta.value);
          if (stderr) {
            out.className = 'code-output is-shown is-err';
            out.innerHTML = `<span class="out-label">✖</span>${esc(stderr)}`;
          } else {
            out.className = 'code-output is-shown is-ok';
            out.innerHTML = `<span class="out-label">✔</span>${esc(stdout || '(无输出)')}`;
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
  const STORAGE_KEY = 'py-ch13-exercises-v1';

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
      results.push({ ...t, actual: r.stdout, stderr: r.stderr, ok });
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
    out.innerHTML = html;
    return allOk;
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
        fb.className = 'feedback';
        fb.innerHTML = '';
        const stEl = exEl.querySelector('.exercise-state');
        stEl.textContent = '';
        delete exerciseState[exId];
        saveExerciseState();
        updateScore();
      });
    });

    /* 恢复之前的状态 */
    Object.entries(exerciseState).forEach(([exId, st]) => {
      const e = ex.find(x => x.id === exId);
      if (!e) return;
      const exEl = document.querySelector(`[data-ex="${exId}"]`);
      if (!exEl) return;
      const stEl = exEl.querySelector('.exercise-state');
      if (e.type === 'chooser') {
        $$('.opt', exEl).forEach((label, idx) => {
          const input = label.querySelector('input');
          input.disabled = true;
          if (idx === e.answer) label.classList.add('is-correct');
          if (idx === st.chosen && !st.correct) label.classList.add('is-wrong');
          if (idx === st.chosen) input.checked = true;
        });
        stEl.textContent = st.correct ? '✅ 已答对' : '❌ 已答错（可重做）';
      } else if (e.type === 'fill') {
        $$('.fill-input', exEl).forEach((inp, i) => {
          inp.value = st.user[i] || '';
          inp.disabled = true;
          if (st.correct) inp.classList.add('is-correct');
          else {
            if (inp.value === e.blanks[i]) inp.classList.add('is-correct');
            else inp.classList.add('is-wrong');
          }
        });
        stEl.textContent = st.correct ? '✅ 已答对' : '❌ 已答错（可重做）';
      } else if (e.type === 'code') {
        stEl.textContent = st.correct ? '✅ 已通过' : '🟡 部分通过（可继续修改）';
      }
    });
    updateScore();
  }

  function updateScore() {
    const ex = window.EXERCISES || [];
    let correct = 0;
    ex.forEach(e => {
      if (exerciseState[e.id] && exerciseState[e.id].correct) correct++;
    });
    const el = $('#score-num');
    if (el) el.textContent = correct;
    const answered = Object.keys(exerciseState).length;
    const pill = $('#progress-pill');
    if (pill) {
      pill.textContent = `进度 ${answered}/${ex.length}`;
      pill.style.background = answered === ex.length ? 'var(--success)' : 'var(--py-yellow)';
      pill.style.color = answered === ex.length ? '#fff' : 'var(--py-blue-dark)';
    }
    const nav = document.querySelector('.nav-link[data-sec="exercises"]');
    if (nav) nav.classList.toggle('is-done', answered === ex.length && ex.length > 0);
  }

  /* =========================================================
   * 11. 章节导航与渲染
   * ========================================================= */
  function buildNav() {
    const list = $('#nav-list');
    list.innerHTML = SECTIONS.map((s, i) => `
      <li>
        <button type="button" class="nav-link" data-sec="${s.id}" data-idx="${i + 1}">
          <span class="nav-idx">${(i + 1).toString().padStart(2, '0')}</span>
          <span>${s.title}</span>
          <span class="nav-check">✓</span>
        </button>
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
