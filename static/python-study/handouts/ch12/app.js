/* ============================================================
 * app.js  第12章 numpy 数值计算
 *   内容渲染 + 代码运行（含 numpy）+ 交互演示 + 流程图 + 练习评分
 * 依赖：exercises.js (window.EXERCISES) + Pyodide (window.loadPyodide)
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
   * 2. 课程内容数据
   *    覆盖原 PPT 第 12 章 63 页：创建数组 / 访问与增删改 /
   *    形状与运算 / 函数运算 / 布尔与分段 / 堆叠合并 /
   *    矩阵 / 文件读写 / 综合应用
   * ========================================================= */
  const SECTIONS = [
    /* ============= 0. 本章导览 ============= */
    {
      id: 'intro',
      title: '本章导览',
      eyebrow: '第 12 章',
      lead: '前面的章节里，一组数据我们通常用列表或元组来存。但做数值计算时，列表就力不从心了——它不支持「整组一起算」，做一次加法得写循环。numpy（Numerical Python）提供了新的数据类型 ndarray（数组），把「一组数」当成一个整体来运算，速度又快、代码又短。本章从创建数组讲起，一路覆盖索引切片、形状变换、各类函数运算，最后落到矩阵与文件读写。',
      blocks: [
        { type: 'h2', text: '本章知识地图' },
        { type: 'cards', items: [
          { icon: '🧱', title: '数组的创建', desc: 'array() / arange() / linspace() / logspace() / 随机数组 / 特殊数组（zeros、ones、identity、diag）。' },
          { icon: '🔍', title: '访问与增删改', desc: '索引与切片、append / insert / delete、元素修改、argsort / sort 排序。' },
          { icon: '📐', title: '形状与运算', desc: 'reshape / resize、转置 T、与标量及数组的运算、广播机制、内积 dot。' },
          { icon: '🧮', title: '函数运算', desc: '算术、舍入、三角函数，以及 sum / mean / max / min / median / var / std 等统计函数。' },
          { icon: '🎯', title: '布尔与分段', desc: '关系运算、条件查询 x[x&gt;3]、where 二值化、piecewise 多值化。' },
          { icon: '🔗', title: '堆叠与合并', desc: 'hstack / vstack / concatenate，以及矩阵的创建、运算与转置。' },
          { icon: '💾', title: '文件读写', desc: 'loadtxt 从 txt / csv 读取数据，savetxt 把结果保存回文件。' }
        ]},
        { type: 'h2', text: '本页包含的内容' },
        { type: 'ol', items: [
          '<strong>12.1 创建数组</strong>：array / arange / linspace / logspace / 随机 / 特殊数组',
          '<strong>12.2 访问与增删改</strong>：索引切片 / append·insert·delete / 修改 / 排序',
          '<strong>12.3 形状变换与数组运算</strong>：reshape·resize / 转置 / 标量与数组运算 / 广播 / 内积',
          '<strong>12.4 数组的函数运算</strong>：算术 / 舍入 / 三角 / 统计分析',
          '<strong>12.5 布尔运算与分段处理</strong>：关系运算 / 条件查询 / where / piecewise',
          '<strong>12.6 数组堆叠与合并</strong>：hstack / vstack / concatenate',
          '<strong>12.7 numpy 矩阵</strong>：创建 / 运算与转置 / 矩阵函数',
          '<strong>12.8 文件数据的读取与保存</strong>：loadtxt / savetxt',
          '<strong>12.9 综合应用</strong>：销售数据统计 + 可达性矩阵',
          '<strong>12.10 本章小结</strong> + <strong>练习题</strong>'
        ]}
      ]
    },

    /* ============= 1. 创建数组 ============= */
    {
      id: 'create_array',
      title: '12.1 创建数组',
      eyebrow: '第 12 章',
      lead: 'numpy 的数组（ndarray）是用来存储若干数据的连续内存空间，其中每一个元素的数据类型必须相同。创建数组最常用的是 array() 函数，此外还有 arange()、linspace()、zeros()、ones() 等。',
      blocks: [
        { type: 'h2', text: '12.1.1 数组与列表有什么不同' },
        { type: 'p', html: 'numpy 数组 <code>ndarray</code> 和我们熟悉的 <code>list</code> 长得很像，但本质不同：' },
        { type: 'table', head: ['对比项', 'list 列表', 'ndarray 数组'], rows: [
          ['元素类型', '可以混装（数字、字符串、对象…）', '必须全部相同（统一的 dtype）'],
          ['运算方式', '整体相加会报错，得写循环', '支持整组一起运算（向量化）'],
          ['存储与速度', '存的是对象指针，慢', '存的是连续内存的原始数值，快'],
          ['形状', '没有「形状」概念', '有 <code>shape</code>、<code>ndim</code>、<code>size</code> 等属性'],
          ['导入', '内置，直接用', '需要 <code>import numpy as np</code>']
        ]},
        { type: 'tip', kind: 'info', title: '一句话理解', body: '<strong>列表</strong>像一排<strong>贴着标签的盒子</strong>，每个盒子能放任何东西；<strong>数组</strong>像一块<strong>豆腐</strong>——切成几行几列（shape），每格都是同一种「材质」（dtype），所以能整体搬动、整体运算。' },
        { type: 'h2', text: '12.1.2 用 array() 创建数组' },
        { type: 'p', html: '<code>array()</code> 函数可以把<strong>列表、元组、range 对象</strong>转换为数组，一维、多维都可以。' },
        { type: 'code', name: 'ex12_1.py', stdCode:
`import numpy as np

print(np.array([1, 3, 5, 7, 9]))          # 把列表转换为数组
print(np.array((1, 3, 5, 7, 9)))          # 把元组转换为数组
print(np.array(range(1, 10, 2)))          # 把 range 对象转换为数组
print(np.array([[1, 3, 5], [7, 9, 11]]))  # 二维数组（2 行 3 列）`,
          expected: '[1 3 5 7 9]\n[1 3 5 7 9]\n[1 3 5 7 9]\n[[ 1  3  5]\n [ 7  9 11]]' },
        { type: 'tip', kind: 'warn', title: '输出里为什么有奇怪的空格', body: 'numpy 打印数组时会<strong>按列对齐</strong>，所以 <code>[[ 1  3  5]</code> 里 1 前面多一个空格、元素之间是两个空格——这是为了让各列宽度一致，<strong>不是数据变了</strong>。' },
        { type: 'h2', text: '12.1.3 用 arange() 创建等差数组' },
        { type: 'p', html: '<code>arange()</code> 的用法类似内置的 <code>range()</code>，可传三个参数：<strong>初值、终值、步长</strong>（同样<strong>不包含终值</strong>）。' },
        { type: 'code', name: 'ex12_2.py', stdCode:
`import numpy as np

print(np.arange(6))          # 0~5，等价于 range(6)
print(np.arange(1, 9, 3))    # 从 1 开始，步长 3，不含 9`,
          expected: '[0 1 2 3 4 5]\n[1 4 7]' },
        { type: 'h2', text: '12.1.4 用 linspace() 创建指定个数的等差数组' },
        { type: 'p', html: '<code>linspace()</code> 通过<strong>初值、终值、元素个数</strong>来创建等差数组。注意三点：① 默认<strong>包含终值</strong>；② 设 <code>endpoint=False</code> 则不含终值；③ 默认元素类型是<strong>浮点型</strong>，可用 <code>dtype</code> 改成整型。' },
        { type: 'code', name: 'ex12_3.py', stdCode:
`import numpy as np

print(np.linspace(0, 8, 9))                     # 等差数组，包含 9 个数（含终值）
print(np.linspace(0, 8, 9, dtype=np.int32))     # 指定为整型
print(np.linspace(0, 8, 9, endpoint=False))     # 不含终值，步长 = 8/9`,
          expected: '[0. 1. 2. 3. 4. 5. 6. 7. 8.]\n[0 1 2 3 4 5 6 7 8]\n[0.         0.88888889 1.77777778 2.66666667 3.55555556 4.44444444\n 5.33333333 6.22222222 7.11111111]' },
        { type: 'p', html: '<code>logspace()</code> 与 <code>linspace()</code> 类似，但初值和终值是 <strong>10 的幂</strong>（默认基数 10，可用 <code>base</code> 改）。它创建的是<strong>等比数列</strong>。' },
        { type: 'code', name: 'ex12_4.py', stdCode:
`import numpy as np

print(np.logspace(0, 20, 5))          # 相当于 10 ** np.linspace(0, 20, 5)
print(np.logspace(0, 20, 5, base=3))  # 相当于 3 ** np.linspace(0, 20, 5)`,
          expected: '[1.e+00 1.e+05 1.e+10 1.e+15 1.e+20]\n[1.0000000e+00 2.4300000e+02 5.9049000e+04 1.4348907e+07 3.4867844e+09]' },
        { type: 'h2', text: '12.1.5 创建随机数组' },
        { type: 'p', html: '<code>randint()</code> 生成随机整数，<code>rand()</code> 生成 [0, 1) 之间的随机小数，<code>standard_normal()</code> 从标准正态分布中采样。' },
        { type: 'tip', kind: 'warn', title: '随机数每次都不同', body: '随机函数每次运行结果都不一样。为了让结果<strong>可复现</strong>（方便对照），这里先调用 <code>np.random.seed(42)</code> 固定随机种子；<strong>去掉这一行，你每次运行得到的数字都会变</strong>，但格式和范围不变。' },
        { type: 'code', name: 'ex12_5.py', stdCode:
`import numpy as np

np.random.seed(42)                        # 固定随机种子，让结果可复现
print(np.random.randint(0, 20, 5))        # 5 个 [0,20) 的随机整数
print(np.random.randint(0, 20, (3, 2)))   # 3 行 2 列的随机整数
print(np.random.rand(5))                  # 5 个 [0,1) 的随机小数
print(np.random.standard_normal(5))       # 5 个标准正态分布随机数`,
          expected: '[ 6 19 14 10  7]\n[[ 6 18]\n [10 10]\n [ 3  7]]\n[0.70807258 0.02058449 0.96990985 0.83244264 0.21233911]\n[-0.46341769 -0.46572975  0.24196227 -1.91328024 -1.72491783]' },
        { type: 'h2', text: '12.1.6 创建特殊数组' },
        { type: 'table', head: ['函数', '作用', '例子'], rows: [
          ['zeros(shape)', '元素全部为 0', '<code>np.zeros((2,3))</code> → 2 行 3 列全 0'],
          ['ones(shape)', '元素全部为 1', '<code>np.ones((3,2))</code> → 3 行 2 列全 1'],
          ['identity(n) / eye(n)', '单位矩阵（主对角线为 1，其余为 0）', '<code>np.identity(3)</code> → 3×3'],
          ['diag(序列)', '主对角线为指定值，其余为 0', '<code>np.diag((1,2,3))</code>']
        ]},
        { type: 'code', name: 'ex12_6.py', stdCode:
`import numpy as np

print(np.zeros((2, 3)))        # 全 0 二维数组，2 行 3 列
print(np.ones((3, 2)))         # 全 1 二维数组，3 行 2 列
print(np.identity(3))          # 单位矩阵，3 行 3 列
print(np.diag((1, 2, 3)))      # 主对角线元素分别为 1、2、3`,
          expected: '[[0. 0. 0.]\n [0. 0. 0.]]\n[[1. 1.]\n [1. 1.]\n [1. 1.]]\n[[1. 0. 0.]\n [0. 1. 0.]\n [0. 0. 1.]]\n[[1 0 0]\n [0 2 0]\n [0 0 3]]' },
        { type: 'tip', kind: 'danger', title: '避坑：形状要写成元组或列表', body: '① <code>zeros()</code>、<code>ones()</code> 的<strong>形状必须用元组或列表</strong>表示，2 行 3 列写成 <code>(2, 3)</code>，<strong>不能</strong>写成 <code>zeros(2, 3)</code>；<br>② <code>diag()</code> 的参数同样要用元组或列表；<br>③ <code>zeros()</code>、<code>ones()</code>、<code>eye()</code>、<code>identity()</code> 生成的元素<strong>默认是浮点型</strong>（所以打印出来带小数点），可用 <code>dtype=np.int32</code> 改成整型。' }
      ]
    },

    /* ============= 2. 访问与增删改 ============= */
    {
      id: 'access_modify',
      title: '12.2 访问、增删改与排序',
      eyebrow: '第 12 章',
      lead: '数组建好之后，就要能「取出想要的元素」并「改掉不想要的」。numpy 用索引和切片来访问元素，用 append / insert / delete 来增删，用 sort / argsort 来排序。',
      blocks: [
        { type: 'h2', text: '12.2.1 一维数组的索引与切片' },
        { type: 'p', html: '一维数组的索引切片和列表<strong>几乎完全一样</strong>：下标从 0 开始，<code>a[start:stop:step]</code> 切片<strong>不含 stop</strong>，负数表示从末尾数。' },
        { type: 'code', name: 'ex12_7.py', stdCode:
`import numpy as np

a = np.arange(1, 20, 2)
print(a)          # 原数组
print(a[1:5])     # 下标 1~4
print(a[3:])      # 从下标 3 到末尾
print(a[:-3])     # 从头到倒数第 3 个（不含）
print(a[::-1])    # 逆序
print(a[::2])     # 每隔一个取一个`,
          expected: '[ 1  3  5  7  9 11 13 15 17 19]\n[3 5 7 9]\n[ 7  9 11 13 15 17 19]\n[ 1  3  5  7  9 11 13]\n[19 17 15 13 11  9  7  5  3  1]\n[ 1  5  9 13 17]' },
        { type: 'h2', text: '12.2.2 二维数组的索引与切片' },
        { type: 'p', html: '二维数组用 <code>a[行, 列]</code> 定位，也可以用 <code>a[行下标列表, 列下标列表]</code> 一次性取出<strong>多个</strong>元素（这叫「花式索引」）。' },
        { type: 'code', name: 'ex12_8.py', stdCode:
`import numpy as np

a = np.array(([1, 3, 5], [7, 9, 11], [13, 15, 17]))
print(a)
print(a[1])            # 第 1 行
print(a[1][0])         # 第 1 行第 0 列，等价于 a[1, 0]
print(a[[0, 2]])       # 第 0 行和第 2 行
print(a[:, [0, 2]])    # 所有行的第 0、2 列
print(a[[0, 2], [2, 1]])  # 取 (0,2) 和 (2,1) 两个元素
print(a[0:2])          # 第 0~1 行`,
          expected: '[[ 1  3  5]\n [ 7  9 11]\n [13 15 17]]\n[ 7  9 11]\n7\n[[ 1  3  5]\n [13 15 17]]\n[[ 1  5]\n [ 7 11]\n [13 17]]\n[ 5 15]\n[[ 1  3  5]\n [ 7  9 11]]' },
        { type: 'tip', kind: 'danger', title: '避坑：切片得到的是「视图」，不是副本', body: '切片（如 <code>b = a[0:2]</code>）返回的是<strong>视图（view）</strong>——它和原数组<strong>共享同一块内存</strong>。改 <code>b</code> 会<strong>连带改掉 a</strong>！想要独立副本，请用 <code>b = a[0:2].copy()</code>。<br>这一点和第 4 章列表的切片不同（列表切片是复制），初学最容易在这里踩坑。' },
        { type: 'h2', text: '12.2.3 增加元素：append() 与 insert()' },
        { type: 'p', html: '<code>append()</code> 在数组<strong>尾部</strong>追加，<code>insert()</code> 在<strong>指定位置</strong>插入。两者都<strong>返回新数组，原数组保持不变</strong>；一次追加/插入多个元素时，多个元素用 <code>[]</code> 或 <code>()</code> 括起来。' },
        { type: 'code', name: 'ex12_9.py', stdCode:
`import numpy as np

x = np.arange(1, 10, 2)
print(x)
print(np.append(x, 2))            # 尾部追加一个元素
print(np.append(x, [4, 6]))       # 尾部追加多个元素
print(np.insert(x, 2, 0))         # 在下标 2 处插入一个元素
print(np.insert(x, 2, (15, 16)))  # 在下标 2 处插入多个元素
print(x)                          # 原数组没有变`,
          expected: '[1 3 5 7 9]\n[1 3 5 7 9 2]\n[1 3 5 7 9 4 6]\n[1 3 0 5 7 9]\n[ 1  3 15 16  5  7  9]\n[1 3 5 7 9]' },
        { type: 'h2', text: '12.2.4 修改元素' },
        { type: 'p', html: '用下标可以直接修改<strong>一个或多个</strong>元素，而且<strong>原数组会被改变</strong>（这是原地修改）。切片赋值时，右边可以是单个值、一维序列，或与原区域形状一致的嵌套序列。' },
        { type: 'code', name: 'ex12_10.py', stdCode:
`import numpy as np

x = np.array(([1, 3, 5], [7, 9, 11], [13, 15, 17]))
print(x)
x[1, 0] = 6            # 改一个元素
print(x)
x[1:, 1:] = 0          # 用单个值填充一个区域
print(x)
x[1:, 1:] = [2, 4]     # 用一维序列填充
print(x)
x[1:, 1:] = [[5, 6], [7, 8]]   # 用嵌套序列填充
print(x)`,
          expected: '[[ 1  3  5]\n [ 7  9 11]\n [13 15 17]]\n[[ 1  3  5]\n [ 6  9 11]\n [13 15 17]]\n[[ 1  3  5]\n [ 6  0  0]\n [13  0  0]]\n[[ 1  3  5]\n [ 6  2  4]\n [13  2  4]]\n[[ 1  3  5]\n [ 6  5  6]\n [13  7  8]]' },
        { type: 'h2', text: '12.2.5 删除元素：delete()' },
        { type: 'p', html: '<code>delete()</code> 返回<strong>新数组</strong>，原数组保持不变。二维数组用 <code>axis</code> 指定删行还是删列：<code>axis=0</code> 删<strong>行</strong>，<code>axis=1</code> 删<strong>列</strong>。' },
        { type: 'code', name: 'ex12_11.py', stdCode:
`import numpy as np

x = np.array(([1, 3, 5], [7, 9, 11], [13, 15, 17]))
print(x)
x1 = np.delete(x, 2, axis=0)     # 删除第 2 行（axis=0 表示按行删）
print(x1)
x2 = np.delete(x, 0, axis=1)     # 删除第 0 列（axis=1 表示按列删）
print(x2)
x3 = np.delete(x, (1, 2), 0)     # 删除第 1 行和第 2 行
print(x3)
print(x)                          # 原数组没变`,
          expected: '[[ 1  3  5]\n [ 7  9 11]\n [13 15 17]]\n[[ 1  3  5]\n [ 7  9 11]]\n[[ 3  5]\n [ 9 11]\n [15 17]]\n[[1 3 5]]\n[[ 1  3  5]\n [ 7  9 11]\n [13 15 17]]' },
        { type: 'h2', text: '12.2.6 数组排序：sort() 与 argsort()' },
        { type: 'table', head: ['函数', '返回', '是否改变原数组'], rows: [
          ['<code>np.argsort(x)</code>', '排序后各元素<strong>在原数组中的下标</strong>', '否（返回新数组）'],
          ['<code>x.sort()</code>', '无返回值（原地排序）', '<strong>是</strong>（原数组顺序改变）'],
          ['<code>np.sort(x)</code>', '排好序的新数组', '否']
        ]},
        { type: 'code', name: 'ex12_12.py', stdCode:
`import numpy as np

x = np.array([7, 5, 3, 6])
print(np.argsort(x))            # 排序后元素的原下标
print(x[np.argsort(x)])         # 用下标数组取值 = 排好序
x.sort()                        # 原地排序，原数组被改变
print(x)

np.random.seed(50)
x = np.random.randint(1, 20, (2, 4))
print(x)
x.sort(axis=0)                  # 二维数组纵向排序（每列各自排）
print(x)
x.sort(axis=1)                  # 二维数组横向排序（每行各自排）
print(x)`,
          expected: '[2 1 3 0]\n[3 5 6 7]\n[3 5 6 7]\n[[17  1 12 14]\n [ 2  5  7  6]]\n[[ 2  1  7  6]\n [17  5 12 14]]\n[[ 1  2  6  7]\n [ 5 12 14 17]]' },
        { type: 'tip', kind: 'warn', title: 'axis 到底怎么理解', body: '<code>axis=0</code> 表示<strong>沿着「行」的方向压缩</strong>，也就是<strong>把每一列</strong>当成一组来算（纵向）；<code>axis=1</code> 表示<strong>沿着「列」的方向压缩</strong>，也就是<strong>把每一行</strong>当成一组来算（横向）。<br>一句话记：<strong>axis 是「要被消掉的那个维度」</strong>——<code>axis=0</code> 消掉行，结果长度 = 列数。' }
      ]
    },

    /* ============= 3. 形状变换与数组运算 ============= */
    {
      id: 'shape_op',
      title: '12.3 形状变换与数组运算',
      eyebrow: '第 12 章',
      lead: '数组的「形状」是它最核心的属性。本节讲怎么改形状、怎么转置，以及数组和标量、数组和数组之间怎么运算。',
      blocks: [
        { type: 'h2', text: '12.3.1 改变数组形状：reshape() 与 resize()' },
        { type: 'table', head: ['方法', '是否改变原数组', '元素总数'], rows: [
          ['<code>x.reshape(...)</code>', '否，返回新数组（视图）', '必须不变，否则报错'],
          ['<code>x.resize(...)</code>', '<strong>是</strong>，原地修改', '可增可减：不足<strong>补 0</strong>，超出则<strong>丢弃</strong>'],
          ['<code>np.reshape(x, ...)</code>', '否，返回新数组', '必须不变'],
          ['<code>np.resize(x, ...)</code>', '否，返回新数组', '不足时<strong>循环重复</strong>原数据补齐'],
          ['<code>x.shape = (m, n)</code>', '<strong>是</strong>，原地改', '必须不变']
        ]},
        { type: 'widget', widget: 'reshapevis', title: '交互演示：reshape 改变形状', sub: '点不同形状，看 12 个元素怎么「重新摆盘」' },
        { type: 'code', name: 'ex12_13.py', stdCode:
`import numpy as np

x = np.arange(1, 20, 2)     # 10 个元素的一维数组
print(x)
y = x.reshape(2, 5)         # 变成 2 行 5 列（返回新数组）
print(y)
print(y.shape, y.size)      # 形状与元素个数
y.shape = 5, 2              # 直接改 shape 属性，原地修改
print(y)

x = np.arange(1, 20, 2)
x.resize((3, 4))            # 元素不够，自动补 0
print(x)
print(np.resize(x, (4, 5)))   # numpy 的 resize：循环重复补齐
print(np.reshape(x, (4, 3)))  # numpy 的 reshape：不改变元素总数`,
          expected: '[ 1  3  5  7  9 11 13 15 17 19]\n[[ 1  3  5  7  9]\n [11 13 15 17 19]]\n(2, 5) 10\n[[ 1  3]\n [ 5  7]\n [ 9 11]\n [13 15]\n [17 19]]\n[[ 1  3  5  7]\n [ 9 11 13 15]\n [17 19  0  0]]\n[[ 1  3  5  7  9]\n [11 13 15 17 19]\n [ 0  0  1  3  5]\n [ 7  9 11 13 15]]\n[[ 1  3  5]\n [ 7  9 11]\n [13 15 17]\n [19  0  0]]' },
        { type: 'h2', text: '12.3.2 数组转置' },
        { type: 'p', html: '转置就是<strong>行列互换</strong>。数组的 <code>T</code> 属性和 <code>transpose()</code> 方法都能实现，二者等价。' },
        { type: 'code', name: 'ex12_14.py', stdCode:
`import numpy as np

x = np.arange(10).reshape(2, 5)    # 2 行 5 列
print(x)
print('转置后的数组为：')
print(x.T)             # T 属性行列转置
print(x.transpose())   # transpose() 函数行列转置`,
          expected: '[[0 1 2 3 4]\n [5 6 7 8 9]]\n转置后的数组为：\n[[0 5]\n [1 6]\n [2 7]\n [3 8]\n [4 9]]\n[[0 5]\n [1 6]\n [2 7]\n [3 8]\n [4 9]]' },
        { type: 'h2', text: '12.3.3 数组与标量的运算' },
        { type: 'p', html: '数组与标量（一个数）做加、减、乘、除、幂运算时，会<strong>对数组里每个元素分别运算</strong>，返回新数组，<strong>原数组不变</strong>。' },
        { type: 'code', name: 'ex12_15.py', stdCode:
`import numpy as np

x = np.array((11, 12, 13, 14, 15))
print(x * 3)     # 数组与数值相乘，返回新数组
print(x / 3)     # 数组与数值相除
print(x // 3)    # 数组与数值整除
print(x ** 2)    # 幂运算
print(x)         # 原数组保持不变`,
          expected: '[33 36 39 42 45]\n[3.66666667 4.         4.33333333 4.66666667 5.        ]\n[3 4 4 4 5]\n[121 144 169 196 225]\n[11 12 13 14 15]' },
        { type: 'h2', text: '12.3.4 数组与数组的运算与广播' },
        { type: 'p', html: '两个<strong>等长</strong>数组之间可以逐元素做加、减、乘、除、幂运算。长度不同时，如果<strong>符合广播规则</strong>也能算，否则报错。' },
        { type: 'tip', kind: 'info', title: '广播（Broadcasting）规则', body: '把两个数组的 shape <strong>从右往左</strong>逐位对齐比较，每一位满足下面任一条即可广播：<br>① 两边<strong>相等</strong>；② 其中一边是 <strong>1</strong>。<br>不满足的那一位就会报 <code>ValueError: operands could not be broadcast together</code>。广播时形状为 1 的那一维会被「虚拟拉伸」到另一边的长度。' },
        { type: 'widget', widget: 'broadcastvis', title: '交互演示：广播机制', sub: '选两个形状，看它们能不能一起运算、结果是什么形状' },
        { type: 'code', name: 'ex12_16.py', stdCode:
`import numpy as np

# 等长数组相加：对应位置元素相加
print(np.array([0, 2, 4, 6]) + np.array([1, 3, 5, 7]))
# 长度不同但可广播：每个元素都加 1
print(np.array([0, 2, 4, 6]) + np.array([1]))
# 不同维度相加：a 的每个元素加到 b 的每一行对应位置上
a = np.array((1, 2, 3))
b = np.array(([1, 2, 3], [4, 5, 6], [7, 8, 9]))
print(a + b)`,
          expected: '[ 1  5  9 13]\n[1 3 5 7]\n[[ 2  4  6]\n [ 5  7  9]\n [ 8 10 12]]' },
        { type: 'h2', text: '12.3.5 内积运算：dot()' },
        { type: 'p', html: '内积就是「对应元素相乘再求和」。三种写法等价：<code>np.dot(x, y)</code>、<code>x.dot(y)</code>、<code>sum(x * y)</code>。' },
        { type: 'code', name: 'ex12_17.py', stdCode:
`import numpy as np

x = np.array((1, 2, 3, 4))
y = np.array((4, 5, 6, 7))
print(np.dot(x, y))   # numpy 的 dot() 函数
print(x.dot(y))       # 数组自带的 dot() 方法
print(sum(x * y))     # 先逐元素相乘，再求和`,
          expected: '60\n60\n60' }
      ]
    },

    /* ============= 4. 数组的函数运算 ============= */
    {
      id: 'func_op',
      title: '12.4 数组的函数运算',
      eyebrow: '第 12 章',
      lead: 'numpy 提供了大量函数，可以对数组里所有元素批量计算并返回新数组。本节按「算术、舍入、三角、统计分析」四类来讲。',
      blocks: [
        { type: 'h2', text: '12.4.1 算术函数' },
        { type: 'p', html: '算术函数主要有 <code>add()</code>、<code>subtract()</code>、<code>multiply()</code>、<code>divide()</code>，分别对应加、减、乘、除，作用和 <code>+ - * /</code> 运算符一样，但可以当成函数传递。' },
        { type: 'code', name: 'ex12_18.py', stdCode:
`import numpy as np

x1 = np.array([[1, 2, 3], [4, 5, 6]])
x2 = np.array([2, 4, 6])          # 形状 (3,) 广播到 (2,3)
print(np.add(x1, x2))             # 加
print(np.subtract(x1, x2))        # 减
print(np.multiply(x1, x2))        # 乘（逐元素）
print(np.divide(x1, x2))          # 除`,
          expected: '[[ 3  6  9]\n [ 6  9 12]]\n[[-1 -2 -3]\n [ 2  1  0]]\n[[ 2  8 18]\n [ 8 20 36]]\n[[0.5  0.5  0.5 ]\n [2.   1.25 1.  ]]' },
        { type: 'h2', text: '12.4.2 舍入函数' },
        { type: 'table', head: ['函数', '作用', '例子（x = 2.54）'], rows: [
          ['<code>around(x)</code>', '四舍五入取整', '→ 3.0'],
          ['<code>around(x, 1)</code>', '四舍五入保留 1 位小数', '→ 2.5'],
          ['<code>ceil(x)</code>', '向上取整', '→ 3.0'],
          ['<code>floor(x)</code>', '向下取整', '→ 2.0']
        ]},
        { type: 'code', name: 'ex12_19.py', stdCode:
`import numpy as np

x = np.array([2.54, 4.24, 10, 0.213, -5.789])
print(np.around(x))              # 四舍五入取整
print(np.around(x, decimals=1))  # 四舍五入保留 1 位小数
print(np.around(x, 1))           # 同上，简写
print(np.ceil(x))                # 向上取整
print(np.floor(x))               # 向下取整`,
          expected: '[ 3.  4. 10.  0. -6.]\n[ 2.5  4.2 10.   0.2 -5.8]\n[ 2.5  4.2 10.   0.2 -5.8]\n[ 3.  5. 10.  1. -5.]\n[ 2.  4. 10.  0. -6.]' },
        { type: 'tip', kind: 'warn', title: '注意 Python 的「四舍五入」', body: 'Python / numpy 的 <code>around()</code> 用的是<strong>「四舍六入五取偶」</strong>（银行家舍入），不是我们小学学的「四舍五入」。例如 <code>np.around(0.5)</code> 得到 <code>0.0</code>、<code>np.around(1.5)</code> 得到 <code>2.0</code>、<code>np.around(2.5)</code> 得到 <code>2.0</code>。如果业务上要求严格四舍五入，需要自己用 <code>decimal</code> 模块处理。' },
        { type: 'h2', text: '12.4.3 三角函数' },
        { type: 'p', html: '三角函数包括 <code>sin()</code>、<code>cos()</code>、<code>tan()</code> 等。注意：<strong>它们的参数是弧度，不是角度</strong>，所以要先乘 <code>np.pi / 180</code> 把度数转成弧度。' },
        { type: 'code', name: 'ex12_20.py', stdCode:
`import numpy as np

x = np.array([30, 45, 60, 90, 180])
print(np.sin(x * np.pi / 180))   # 乘 pi/180 转化为弧度`,
          expected: '[5.00000000e-01 7.07106781e-01 8.66025404e-01 1.00000000e+00\n 1.22464680e-16]' },
        { type: 'h2', text: '12.4.4 统计分析函数' },
        { type: 'p', html: '这类函数最常用：<code>sum()</code> 求和、<code>mean()</code> 平均、<code>max()</code> / <code>min()</code> 最值、<code>median()</code> 中位数、<code>var()</code> 方差、<code>std()</code> 标准差。' },
        { type: 'p', html: '它们有两种等价写法：<strong>数组对象调用</strong>（<code>x.sum()</code>）或 <strong>numpy 调用</strong>（<code>np.sum(x)</code>）。<strong>唯一的例外是 <code>median()</code></strong>——数组对象本身没有这个方法，<strong>只能用 <code>np.median(x)</code></strong>。' },
        { type: 'widget', widget: 'axisvis', title: '交互演示：axis 与统计函数', sub: '点不同 axis，看「纵向」「横向」到底怎么算' },
        { type: 'code', name: 'ex12_21.py', stdCode:
`import numpy as np

x = np.array([[1, 3, 5], [7, 9, 11]])
print(x)
print('对数组所有元素求和：', x.sum())
print('对数组元素纵向求和：', x.sum(axis=0))
print('对数组元素横向求和：', x.sum(axis=1))
print('对所有数组元素求平均值：', x.mean())
print('对数组元素纵向求平均值：', x.mean(axis=0))
print('对数组元素横向求平均值：', x.mean(axis=1))`,
          expected: '[[ 1  3  5]\n [ 7  9 11]]\n对数组所有元素求和： 36\n对数组元素纵向求和： [ 8 12 16]\n对数组元素横向求和： [ 9 27]\n对所有数组元素求平均值： 6.0\n对数组元素纵向求平均值： [4. 6. 8.]\n对数组元素横向求平均值： [3. 9.]' },
        { type: 'code', name: 'ex12_22.py', stdCode:
`import numpy as np

x = np.array([[1, 3, 5], [7, 9, 11]])
print('所有数组元素的最大值：', x.max())
print('对数组元素纵向求最大值：', x.max(axis=0))
print('对数组元素横向求最大值：', x.max(axis=1))
print('所有数组元素的最小值：', x.min())
print('对数组元素横向求最小值：', x.min(axis=1))

x1 = np.array([3, 2, 5, 4, 1])   # 奇数个元素
x2 = np.array([3, 2, 5, 4])      # 偶数个元素
print('数组 x1 中位数为：', np.median(x1))
print('数组 x2 中位数为：', np.median(x2))
print('数组方差：', np.var(x1))
print('数组标准差：', np.std(x1))`,
          expected: '所有数组元素的最大值： 11\n对数组元素纵向求最大值： [ 7  9 11]\n对数组元素横向求最大值： [ 5 11]\n所有数组元素的最小值： 1\n对数组元素横向求最小值： [1 7]\n数组 x1 中位数为： 3.0\n数组 x2 中位数为： 3.5\n数组方差： 2.0\n数组标准差： 1.4142135623730951' },
        { type: 'tip', kind: 'danger', title: '避坑：x.median() 会报错', body: '<code>median()</code> 不是数组的方法，写 <code>x1.median()</code> 会抛出 <code>AttributeError: \'numpy.ndarray\' object has no attribute \'median\'</code>。中位数<strong>必须写成 <code>np.median(x1)</code></strong>。而 <code>sum / mean / max / min / var / std</code> 两种写法都行。' }
      ]
    },

    /* ============= 5. 布尔运算与分段处理 ============= */
    {
      id: 'bool_where',
      title: '12.5 布尔运算与分段处理',
      eyebrow: '第 12 章',
      lead: '数组可以和标量或等长数组做关系运算，得到一个「全是 True/False」的数组；再用它作为下标，就能把符合条件的元素「筛」出来。where() 和 piecewise() 则可以对元素做分段赋值。',
      blocks: [
        { type: 'h2', text: '12.5.1 数组的布尔运算' },
        { type: 'p', html: '关系运算符（<code>&gt;</code>、<code>&lt;</code>、<code>&gt;=</code>、<code>&lt;=</code>、<code>==</code>、<code>!=</code>）作用于数组时，会<strong>对每个元素分别比较</strong>，返回一个同形状的布尔数组。' },
        { type: 'table', head: ['函数', '作用'], rows: [
          ['<code>np.all(条件)</code>', '数组中<strong>所有</strong>元素都满足条件才返回 True'],
          ['<code>np.any(条件)</code>', '数组中<strong>只要有任意一个</strong>元素满足条件就返回 True']
        ]},
        { type: 'code', name: 'ex12_23.py', stdCode:
`import numpy as np

np.random.seed(1)
x = np.random.randint(0, 10, 4)
y = np.random.randint(0, 10, 4)
print('x=', x, 'y=', y)
print(x > 3)          # 逐元素判断是否大于 3
print(np.all(x < 6))  # 是否所有元素都小于 6
print(np.any(x > 6))  # 是否存在大于 6 的元素
print(x == y)         # 逐元素判断与 y 是否相等`,
          expected: 'x= [5 8 9 5] y= [0 0 1 7]\n[ True  True  True  True]\nFalse\nTrue\n[False False False False]' },
        { type: 'h2', text: '12.5.2 数组查询：数组[条件表达式]' },
        { type: 'p', html: '语法是 <code>数组[条件表达式]</code>，表示「取出符合条件的元素」。当条件由多个子条件组成时：<strong>每个子条件要用括号包起来</strong>，<strong>与</strong>用 <code>&amp;</code>，<strong>或</strong>用 <code>|</code>（<strong>不能用 <code>and</code> / <code>or</code></strong>）。' },
        { type: 'code', name: 'ex12_24.py', stdCode:
`import numpy as np

np.random.seed(1)
x = np.random.randint(0, 10, 4)
y = np.random.randint(0, 10, 4)
print('x=', x, 'y=', y)
print('查询 x 数组中大于 3 的元素：', x[x > 3])
print('查询 x 数组中大于 3 的奇数：', x[(x > 3) & (x % 2 == 1)])
print('查询 x 数组中的奇数或者大于 3 的数：', x[(x > 3) | (x % 2 == 1)])
print('查询 x 中等于 y 对应位置元素的值：', x[x == y])`,
          expected: 'x= [5 8 9 5] y= [0 0 1 7]\n查询 x 数组中大于 3 的元素： [5 8 9 5]\n查询 x 数组中大于 3 的奇数： [5 9 5]\n查询 x 数组中的奇数或者大于 3 的数： [5 8 9 5]\n查询 x 中等于 y 对应位置元素的值： []' },
        { type: 'tip', kind: 'danger', title: '避坑：多条件不能用 and / or', body: 'Python 的 <code>and</code> / <code>or</code> 是「短路求值」，只能判断<strong>整个对象</strong>的真假，用在数组上会报 <code>ValueError: The truth value of an array ... is ambiguous</code>。必须改用<strong>按位运算符 <code>&amp;</code> / <code>|</code></strong>，并且每个子条件<strong>都要加括号</strong>（因为 <code>&amp;</code> 的优先级比比较运算符高）。' },
        { type: 'h2', text: '12.5.3 布尔运算结合函数使用' },
        { type: 'code', name: 'ex12_25.py', stdCode:
`import numpy as np

x = np.array([3, 2, 5, 4, 8])
# True/False 参与求和时，True 当 1、False 当 0，于是 sum 就是「计数」
print('统计值大于 2 且小于 6 的元素个数：', sum((x > 2) & (x < 6)))
print('对值大于 2 且小于 6 的元素求和：', sum(x[(x > 2) & (x < 6)]))`,
          expected: '统计值大于 2 且小于 6 的元素个数： 3\n对值大于 2 且小于 6 的元素求和： 12' },
        { type: 'h2', text: '12.5.4 分段处理：where()' },
        { type: 'p', html: '<code>where(condition, [x, y])</code> 适合对元素做<strong>「二值化」</strong>：满足 condition 的元素取 x，否则取 y。当<strong>只传一个参数</strong>时，<code>where(condition)</code> 等价于查询条件，返回满足条件的元素<strong>下标</strong>。' },
        { type: 'widget', widget: 'wherevis', title: '交互演示：where 分段处理', sub: '拖动阈值，看每个元素被分到哪一段' },
        { type: 'code', name: 'ex12_26.py', stdCode:
`import numpy as np

x = np.array([3, 2, 5, 4, 8, 10])
print('大于 4 的元素值对应 0，其他元素对应 1：', np.where(x > 4, 0, 1))
print('查询 x 数组中大于 4 的元素：', x[np.where(x > 4)])
print('x<4 则取 1，x>8 则取 x*2，其他元素为 0：',
      np.piecewise(x, [x < 4, x > 8], [1, lambda v: v * 2]))`,
          expected: '大于 4 的元素值对应 0，其他元素对应 1： [1 1 0 1 0 0]\n查询 x 数组中大于 4 的元素： [ 5  8 10]\nx<4 则取 1，x>8 则取 x*2，其他元素为 0： [ 1  1  0  0  0 20]' },
        { type: 'h2', text: '12.5.5 多值分段：piecewise()' },
        { type: 'p', html: '<code>piecewise(x, condlist, funclist)</code> 可以对元素做<strong>「多值化」</strong>，分段可以超过 2 个：' },
        { type: 'table', head: ['参数', '含义'], rows: [
          ['<code>x</code>', '要处理的数组'],
          ['<code>condlist</code>', '条件列表，可以有多个条件'],
          ['<code>funclist</code>', '与条件一一对应的操作列表（可以是常数，也可以是函数）']
        ]},
        { type: 'code', name: 'ex12_27.py', stdCode:
`import numpy as np

x = np.array([-3, 0, 4, 7, 10, 15])

# 四段，条件互不重叠：<0 -> 0，0~5 -> 1，5~10 -> x*2，>=10 -> x+100
y = np.piecewise(x,
                 [x < 0, (x >= 0) & (x < 5), (x >= 5) & (x < 10), x >= 10],
                 [0, 1, lambda v: v * 2, lambda v: v + 100])
print('x =', x)
print('四段分段结果：', y)

# 条件没覆盖到的元素会被置为 0
z = np.piecewise(x, [x < 0, x >= 10], [0, lambda v: v + 100])
print('只写两段：', z)

# 条件有重叠时，写在后面的会覆盖前面的
w = np.piecewise(x, [x >= 5, x >= 10], [1, 2])
print('条件重叠时：', w)`,
          expected: 'x = [-3  0  4  7 10 15]\n四段分段结果： [  0   1   1  14 110 115]\n只写两段： [  0   0   0   0 110 115]\n条件重叠时： [0 0 0 1 2 2]' },
        { type: 'tip', kind: 'warn', title: 'piecewise 的两个要点', body: '① <strong>后面的条件会覆盖前面的条件</strong>（不是「先命中先生效」）——所以条件要写成<strong>互不重叠</strong>的，像例子里那样用 <code>&amp;</code> 把每段区间卡死；② <strong>没有被任何条件覆盖到的元素会被置为 0</strong>。写条件时一定要想清楚「剩下的元素怎么办」。' },
        { type: 'tip', kind: 'info', title: '怎么看懂第三组结果', body: '条件写成 <code>[x &gt;= 5, x &gt;= 10]</code> 时，7 只满足第一个条件，得 1；10 和 15 <strong>两个条件都满足</strong>，于是先被赋 1、又被后面的 2 覆盖，最终得 2。这也正是「条件要互不重叠」的原因。' }
      ]
    },

    /* ============= 6. 数组堆叠与合并 ============= */
    {
      id: 'stack_merge',
      title: '12.6 数组堆叠与合并',
      eyebrow: '第 12 章',
      lead: '堆叠数组是指沿着特定方向把多个数组合并到一起。numpy 提供了 hstack() 和 vstack() 分别做水平、垂直堆叠，concatenate() 则用 axis 参数统一控制方向。',
      blocks: [
        { type: 'h2', text: '12.6.1 三种堆叠方式' },
        { type: 'table', head: ['函数', '方向', '等价写法', '要求'], rows: [
          ['<code>np.hstack((x1, x2))</code>', '水平（左右拼接）', '<code>np.concatenate((x1,x2), axis=1)</code>', '行数必须相同'],
          ['<code>np.vstack((x1, x2))</code>', '垂直（上下拼接）', '<code>np.concatenate((x1,x2), axis=0)</code>', '列数必须相同'],
          ['<code>np.concatenate(..., axis=n)</code>', '沿第 n 个轴拼接', '—', '其余维度必须一致']
        ]},
        { type: 'code', name: 'ex12_28.py', stdCode:
`import numpy as np

x1 = np.array([[1, 2, 3], [4, 5, 6]])
x2 = np.array([[7, 8, 9], [10, 11, 12]])

print('使用 hstack 水平堆叠两个数组：')
print(np.hstack((x1, x2)))
print('使用 concatenate 水平堆叠两个数组：')
print(np.concatenate((x1, x2), axis=1))
print('使用 vstack 垂直堆叠两个数组：')
print(np.vstack((x1, x2)))
print('使用 concatenate 垂直堆叠两个数组：')
print(np.concatenate((x1, x2), axis=0))`,
          expected: '使用 hstack 水平堆叠两个数组：\n[[ 1  2  3  7  8  9]\n [ 4  5  6 10 11 12]]\n使用 concatenate 水平堆叠两个数组：\n[[ 1  2  3  7  8  9]\n [ 4  5  6 10 11 12]]\n使用 vstack 垂直堆叠两个数组：\n[[ 1  2  3]\n [ 4  5  6]\n [ 7  8  9]\n [10 11 12]]\n使用 concatenate 垂直堆叠两个数组：\n[[ 1  2  3]\n [ 4  5  6]\n [ 7  8  9]\n [10 11 12]]' },
        { type: 'tip', kind: 'info', title: '一维数组也能堆叠', body: '两个一维数组用 <code>hstack</code> 会首尾相接成一个更长的<strong>一维</strong>数组；用 <code>vstack</code> 会拼成一个<strong>二维</strong>数组（每个原数组变成一行）。这一点在做数据整合时很有用。' }
      ]
    },

    /* ============= 7. numpy 矩阵 ============= */
    {
      id: 'matrix',
      title: '12.7 numpy 矩阵',
      eyebrow: '第 12 章',
      lead: 'numpy 除了数组，还提供矩阵（matrix）类型。矩阵有数组的所有属性和方法，但运算规则（尤其是乘法和幂）与数组不同。',
      blocks: [
        { type: 'h2', text: '12.7.1 矩阵与数组的区别' },
        { type: 'table', head: ['对比项', '数组 ndarray', '矩阵 matrix'], rows: [
          ['形式上', '两者外形相同', '两者外形相同'],
          ['本质', '一种数据<strong>存储方式</strong>', '数学上的<strong>概念</strong>'],
          ['元素类型', '可以包含任意类型', '<strong>只能包含数字</strong>'],
          ['维度', '可以是任意维', '<strong>必须是二维</strong>'],
          ['<code>*</code> 乘法', '逐元素相乘', '<strong>矩阵乘法</strong>'],
          ['<code>**</code> 幂', '逐元素求幂', '<strong>矩阵连乘</strong>']
        ]},
        { type: 'tip', kind: 'info', title: '同一个 *，两种含义', body: '这是数组和矩阵最关键的差别：数组 <code>a * b</code> 是<strong>对应位置相乘</strong>；矩阵 <code>a * b</code> 是<strong>矩阵乘法</strong>（行 × 列求和）。写代码时一定要清楚自己手里是数组还是矩阵。' },
        { type: 'h2', text: '12.7.2 创建矩阵' },
        { type: 'p', html: '用 <code>matrix()</code> 或它的简写 <code>mat()</code> 把列表、元组、range 对象、数组转换为矩阵。也可以直接用字符串：<strong>分号分行、空格分列</strong>。' },
        { type: 'code', name: 'ex12_29.py', stdCode:
`import numpy as np

x1 = np.matrix([[1, 3, 5], [7, 9, 11]])     # 由列表转换
print('把列表转换为矩阵：', x1, sep='\\n')
x2 = np.matrix((1, 2, 3, 4))                # 由元组转换（变成 1 行 4 列）
print('把元组转换为矩阵：', x2)
x3 = np.matrix(range(6))                    # 由 range 转换
print('把 range 对象转换为矩阵：', x3)
x4 = np.matrix(np.array([[1, 3], [5, 7]]))  # 由数组转换
print('把数组转换为矩阵：', x4, sep='\\n')
x5 = np.mat('1 3 5;7 9 11')                 # 字符串写法：分号分行，空格分列
print('用字符串创建矩阵：', x5, sep='\\n')`,
          expected: '把列表转换为矩阵：\n[[ 1  3  5]\n [ 7  9 11]]\n把元组转换为矩阵： [[1 2 3 4]]\n把 range 对象转换为矩阵： [[0 1 2 3 4 5]]\n把数组转换为矩阵：\n[[1 3]\n [5 7]]\n用字符串创建矩阵：\n[[ 1  3  5]\n [ 7  9 11]]' },
        { type: 'tip', kind: 'warn', title: '补充：矩阵用 zeros / ones / 随机数也能造', body: 'PPT 里还演示了 <code>np.matrix(np.zeros((3,3)))</code>、<code>np.mat(np.ones((2,3)))</code>、<code>np.mat(np.random.randint(1,10,size=(2,3)))</code>——先用数组函数造出数组，再套一层 <code>matrix()</code> 即可。<br>另外提醒：<strong>numpy 官方已不推荐使用 matrix 类</strong>（未来可能移除），新代码建议统一用 <code>ndarray</code> + <code>@</code> 运算符做矩阵乘法。本章按教材要求讲矩阵，实际写项目时了解即可。' },
        { type: 'h2', text: '12.7.3 矩阵运算与转置' },
        { type: 'p', html: '矩阵的加、减、除与数组类似（逐元素）；<strong>乘法要求左边矩阵的列数 = 右边矩阵的行数</strong>。转置用属性 <code>T</code>。' },
        { type: 'widget', widget: 'matmulvis', title: '交互演示：矩阵乘法', sub: '看「列数 = 行数」这个条件怎么决定能不能相乘' },
        { type: 'code', name: 'ex12_30.py', stdCode:
`import numpy as np

x1 = np.mat([[1, 3, 5], [7, 9, 11]])    # 2 行 3 列
x2 = np.mat([2, 4, 6])                  # 1 行 3 列
x3 = np.mat([[2, 4], [6, 8], [10, 12]]) # 3 行 2 列

print('矩阵加法为：', x1 + x2, sep='\\n')
print('矩阵减法为：', x1 - x2, sep='\\n')
print('矩阵除法为：', x1 / x2, sep='\\n')
print('矩阵乘法为：', x1 * x3, sep='\\n')   # 2x3 乘 3x2 = 2x2`,
          expected: '矩阵加法为：\n[[ 3  7 11]\n [ 9 13 17]]\n矩阵减法为：\n[[-1 -1 -1]\n [ 5  5  5]]\n矩阵除法为：\n[[0.5        0.75       0.83333333]\n [3.5        2.25       1.83333333]]\n矩阵乘法为：\n[[ 70  88]\n [178 232]]' },
        { type: 'code', name: 'ex12_31.py', stdCode:
`import numpy as np

x1 = np.mat('1 3 5;7 9 11')   # 用字符串创建矩阵
print('原矩阵为：\\n', x1)
print('矩阵转置结果为：\\n', x1.T)   # T 属性实现转置`,
          expected: '原矩阵为：\n [[ 1  3  5]\n [ 7  9 11]]\n矩阵转置结果为：\n [[ 1  7]\n [ 3  9]\n [ 5 11]]' },
        { type: 'h2', text: '12.7.4 矩阵函数' },
        { type: 'p', html: '矩阵也提供 <code>max()</code>、<code>min()</code>、<code>sum()</code>、<code>mean()</code> 等函数；此外 numpy 的 <code>cov()</code> 计算<strong>协方差</strong>，<code>std()</code> 计算<strong>标准差</strong>。' },
        { type: 'code', name: 'ex12_32.py', stdCode:
`import numpy as np

x = np.matrix([[1, 2, 3], [4, 5, 6]])
print('所有元素平均值为：', x.mean())
print('纵向平均值为：', x.mean(axis=0))
print('横向平均值为：\\n', x.mean(axis=1))`,
          expected: '所有元素平均值为： 3.5\n纵向平均值为： [[2.5 3.5 4.5]]\n横向平均值为：\n [[2.]\n [5.]]' },
        { type: 'code', name: 'ex12_33.py', stdCode:
`import numpy as np

x = np.mat([[-2.5, -1.5, 4], [3, 1.2, 0.15]])
print('协方差为：\\n', np.cov(x))
print('标准差为：', np.std(x))
print('横向标准差为：\\n', np.std(x, axis=1))`,
          expected: '协方差为：\n [[12.25   -4.35  ]\n [-4.35    2.0775]]\n标准差为： 2.3024895946199915\n横向标准差为：\n [[2.85773803]\n [1.17686023]]' }
      ]
    },

    /* ============= 8. 文件数据的读取与保存 ============= */
    {
      id: 'file_io',
      title: '12.8 文件数据的读取与保存',
      eyebrow: '第 12 章',
      lead: '真实的数据往往存在文件里。numpy 用 loadtxt() 从 txt / csv 读取数据，用 savetxt() 把结果写回文件。',
      blocks: [
        { type: 'h2', text: '12.8.1 loadtxt() 读取数据' },
        { type: 'p', html: '<code>np.loadtxt(fname, delimiter=..., skiprows=..., usecols=..., encoding=...)</code> 用于从文本文件加载数据，txt 和 csv 都能读。常用参数：' },
        { type: 'table', head: ['参数', '含义'], rows: [
          ['<code>delimiter</code>', '分隔符。csv 用 <code>\',\'</code>，空格分隔的文件可省略'],
          ['<code>skiprows</code>', '跳过开头的行数（常用于跳过表头），默认 0'],
          ['<code>usecols</code>', '要读取的列下标（从 0 开始），默认读所有列'],
          ['<code>encoding</code>', '编码。中文文件要写 <code>\'utf-8\'</code>'],
          ['<code>dtype</code>', '数据类型，默认 float（所以读进来带小数点）']
        ]},
        { type: 'tip', kind: 'info', title: '本例的数据文件', body: '下面的例子中，数据文件 <code>order.csv</code> 已放在与代码<strong>同一个目录</strong>下（点击运行时会自动准备好）。它记录了商品 A、B 最近 10 天的销售额，<strong>两列显示</strong>，第 1 行是表头。' },
        { type: 'code', name: 'ex12_34.py', stdCode:
`import numpy as np

# 跳过第 1 行表头，逗号分隔，utf-8 编码
orderdata = np.loadtxt('order.csv', delimiter=',', skiprows=1, encoding='utf-8')
print("读取的销售信息数组：\\n", orderdata)
print("获取总销售额：", np.sum(orderdata))
print("获取每种商品总销售额：", np.sum(orderdata, axis=0))
print("获取每种商品平均销售额：", np.mean(orderdata, axis=0))
print("获取大于 100 的数据：", orderdata[orderdata > 100])`,
          files: { 'order.csv': '商品A,商品B\n120,90\n135,110\n98,150\n210,80\n76,120\n143,95\n180,60\n95,130\n160,105\n110,140\n' },
          expected: '读取的销售信息数组：\n [[120.  90.]\n [135. 110.]\n [ 98. 150.]\n [210.  80.]\n [ 76. 120.]\n [143.  95.]\n [180.  60.]\n [ 95. 130.]\n [160. 105.]\n [110. 140.]]\n获取总销售额： 2407.0\n获取每种商品总销售额： [1327. 1080.]\n获取每种商品平均销售额： [132.7 108. ]\n获取大于 100 的数据： [120. 135. 110. 150. 210. 120. 143. 180. 130. 160. 105. 110. 140.]' },
        { type: 'h2', text: '12.8.2 数据按行排列时：用 usecols 取列' },
        { type: 'p', html: '如果数据是<strong>按行</strong>存放的（一行代表一种商品，各天的销售额依次排开），就要用 <code>usecols</code> 把「日期列」排除掉，并且统计时改用 <code>axis=1</code>。' },
        { type: 'code', name: 'ex12_35.py', stdCode:
`import numpy as np

# 第 0 列是商品名（文字），只取第 1~10 列的数字
orderdata = np.loadtxt('order1.csv', delimiter=',', usecols=list(range(1, 11)), encoding='utf-8')
print("销售信息数组:\\n", orderdata)
print("获取总销售额:", np.sum(orderdata))
print("获取每种商品总销售额:", np.sum(orderdata, axis=1))
print("获取每种商品平均销售额:", np.mean(orderdata, axis=1))
print("获取大于 100 的数据:", orderdata[orderdata > 100])`,
          files: { 'order1.csv': 'A,120,135,98,210,76,143,180,95,160,110\nB,90,110,150,80,120,95,60,130,105,140\n' },
          expected: '销售信息数组:\n [[120. 135.  98. 210.  76. 143. 180.  95. 160. 110.]\n [ 90. 110. 150.  80. 120.  95.  60. 130. 105. 140.]]\n获取总销售额: 2407.0\n获取每种商品总销售额: [1327. 1080.]\n获取每种商品平均销售额: [132.7 108. ]\n获取大于 100 的数据: [120. 135. 210. 143. 180. 160. 110. 110. 150. 120. 130. 105. 140.]' },
        { type: 'h2', text: '12.8.3 savetxt() 保存数据' },
        { type: 'p', html: '<code>np.savetxt(fname, 数组, fmt=...)</code> 把数组写入文件，<strong>文件不存在会自动创建</strong>。<code>fmt</code> 控制输出格式（如 <code>\'%.2f\'</code> 保留两位小数、<code>\'%d\'</code> 输出整数）；不指定时默认用科学计数法。' },
        { type: 'code', name: 'ex12_36.py', stdCode:
`import numpy as np

orderdata = np.loadtxt('order1.csv', delimiter=',', usecols=list(range(1, 11)), encoding='utf-8')
result = orderdata[(orderdata > 100) & (orderdata < 300)]
print("获取大于 100 且小于 300 的数据：", result)

# 保存到文件，文件不存在会自动创建；fmt 指定保留两位小数
np.savetxt('order.txt', result, fmt='%.2f')
print("已保存到 order.txt")

# 读回来看看写进去的是什么
with open('order.txt', encoding='utf-8') as f:
    print(f.read())`,
          files: { 'order1.csv': 'A,120,135,98,210,76,143,180,95,160,110\nB,90,110,150,80,120,95,60,130,105,140\n' },
          expected: '获取大于 100 且小于 300 的数据： [120. 135. 210. 143. 180. 160. 110. 110. 150. 120. 130. 105. 140.]\n已保存到 order.txt\n120.00\n135.00\n210.00\n143.00\n180.00\n160.00\n110.00\n110.00\n150.00\n120.00\n130.00\n105.00\n140.00\n' }
      ]
    },

    /* ============= 9. 综合应用 ============= */
    {
      id: 'application',
      title: '12.9 numpy 综合应用',
      eyebrow: '第 12 章',
      lead: '把前面学的数组创建、堆叠合并、广播、布尔查询、分段处理串起来，做一个销售统计的完整例子；再用矩阵解决一个「图的路径可达性」问题。',
      blocks: [
        { type: 'h2', text: '12.9.1 numpy 数组的应用：销售统计' },
        { type: 'p', html: '<strong>需求：</strong>有两种商品 10 天的销售数量，分别存在 <code>order2.csv</code>、<code>order3.csv</code> 中；每种商品的单价存在 <code>order4.csv</code> 中。要求：把两个销售数量文件<strong>合并</strong>后，统计总销售额、每种商品总销售额、每种商品最小销售额，以及每种商品<strong>未达到最低销售额 1800 的天数</strong>。' },
        { type: 'code', name: 'ex12_37.py', stdCode:
`import numpy as np

orderdata1 = np.loadtxt('order2.csv', delimiter=',', skiprows=1, encoding='utf-8')
orderdata2 = np.loadtxt('order3.csv', delimiter=',', skiprows=1, encoding='utf-8')
orderdj    = np.loadtxt('order4.csv', delimiter=',', skiprows=1, encoding='utf-8')

# 两个一维数组先变成 10 行 1 列，再水平合并
orderdata1.shape = (10, 1)
orderdata2.shape = (10, 1)
orderdata = np.hstack((orderdata1, orderdata2))

print("商品销售数量数组\\n", orderdata)
print("每种商品单价数组\\n", orderdj)
print("获取总销售额", np.sum(orderdj * orderdata))
print("获取每种商品总销售额", np.sum(orderdj * orderdata, axis=0))
print("获取每种商品最小销售额", np.min(orderdj * orderdata, axis=0))
# 低于 1800 记为 1，否则记为 0；按列求和 = 未达标的天数
orderdata3 = np.where(orderdj * orderdata < 1800, 1, 0)
print("获取每种商品未达到最低销售额 1800 的天数", np.sum(orderdata3, axis=0))`,
          files: {
            'order2.csv': 'A\n120\n135\n98\n210\n76\n143\n180\n95\n160\n110\n',
            'order3.csv': 'B\n90\n110\n150\n80\n120\n95\n60\n130\n105\n140\n',
            'order4.csv': 'price\n15\n12\n'
          },
          expected: '商品销售数量数组\n [[120.  90.]\n [135. 110.]\n [ 98. 150.]\n [210.  80.]\n [ 76. 120.]\n [143.  95.]\n [180.  60.]\n [ 95. 130.]\n [160. 105.]\n [110. 140.]]\n每种商品单价数组\n [15. 12.]\n获取总销售额 32865.0\n获取每种商品总销售额 [19905. 12960.]\n获取每种商品最小销售额 [1140.  720.]\n获取每种商品未达到最低销售额 1800 的天数 [4 9]' },
        { type: 'h2', text: '12.9.2 numpy 矩阵的应用：可达性矩阵' },
        { type: 'p', html: '<strong>背景：</strong>可达性矩阵用于描述一个有向图中「两个结点之间是否存在路径」。设邻接矩阵为 A，则 <code>B = A + A² + A³ + A⁴</code>；把 B 中所有非 0 元素改为 1、0 保持不变，就得到该图的<strong>可达性矩阵</strong>。' },
        { type: 'tip', kind: 'info', title: '为什么这么算', body: '邻接矩阵 A 中 <code>A[i][j] = 1</code> 表示 i 到 j 有<strong>一条边</strong>；<code>A²[i][j]</code> 不为 0 表示 i 到 j 存在<strong>长度为 2 的路径</strong>；依次类推。把它们加起来，只要有一条长度 ≤ 4 的路径，B 的对应位置就不为 0。<strong>这里必须用矩阵（matrix），因为 <code>*</code> 才是矩阵乘法</strong>——如果用数组，<code>*</code> 会变成逐元素相乘，结果就错了。' },
        { type: 'code', name: 'ex12_38.py', stdCode:
`import numpy as np

# 4 个结点的有向图，邻接矩阵 A
a = np.mat([[0, 1, 0, 0],
            [0, 0, 1, 1],
            [1, 1, 0, 1],
            [1, 0, 0, 0]])

s = a          # s 用来累加 A + A² + A³ + A⁴
t = a          # t 用来依次保存 A²、A³、A⁴
for i in range(3):
    t = t * a      # 矩阵乘法
    s = s + t
print("B 矩阵计算结果为：\\n", s)

for i in range(4):
    for j in range(4):
        if s[i, j] != 0:
            s[i, j] = 1
print("该矩阵的可达性矩阵为：\\n", s)`,
          expected: 'B 矩阵计算结果为：\n [[3 4 2 3]\n [5 5 4 6]\n [7 7 4 7]\n [3 2 1 2]]\n该矩阵的可达性矩阵为：\n [[1 1 1 1]\n [1 1 1 1]\n [1 1 1 1]\n [1 1 1 1]]' }
      ]
    },

    /* ============= 10. 小结 ============= */
    {
      id: 'summary',
      title: '12.10 本章小结',
      eyebrow: '第 12 章',
      lead: '回顾本章核心知识点，然后进入练习题。',
      blocks: [
        { type: 'h2', text: '本章要点' },
        { type: 'ul', items: [
          '<strong>创建数组</strong>：<code>array()</code> 转换列表/元组/range；<code>arange(初,终,步)</code> 等差（不含终值）；<code>linspace(初,终,个数)</code> 指定个数（默认含终值、默认浮点）；<code>logspace()</code> 等比；<code>zeros/ones/identity/diag</code> 特殊数组（默认浮点）。',
          '<strong>访问与增删改</strong>：索引切片同列表；<strong>切片返回视图</strong>，改它会连带改原数组；<code>append/insert/delete</code> 返回新数组不改原数组；<code>sort()</code> 原地排序，<code>argsort()</code> 返回排序后的下标。',
          '<strong>形状与运算</strong>：<code>reshape()</code> 不改原数组且元素总数不变；<code>resize()</code> 原地改、可补 0 或丢弃；<code>T</code> 转置；数组与标量/数组运算<strong>逐元素</strong>进行。',
          '<strong>广播规则</strong>：shape 从右往左逐位比较，<strong>相等或其一为 1</strong> 即可广播，否则报错。',
          '<strong>函数运算</strong>：算术（add/subtract/multiply/divide）、舍入（around/ceil/floor）、三角（sin/cos/tan，<strong>参数是弧度</strong>）、统计（sum/mean/max/min/median/var/std）。',
          '<strong>axis 的含义</strong>：<code>axis=0</code> 沿行方向压缩（对每列算），<code>axis=1</code> 沿列方向压缩（对每行算）。',
          '<strong>布尔运算与查询</strong>：关系运算返回布尔数组；查询写 <code>x[条件]</code>，多条件用 <code>&amp;</code> / <code>|</code> 且<strong>每个子条件加括号</strong>；<code>np.all()</code> / <code>np.any()</code> 做整体判断。',
          '<strong>分段处理</strong>：<code>where(cond, x, y)</code> 二值化，单参数时返回下标；<code>piecewise()</code> 多值化，<strong>未覆盖的元素置 0</strong>。',
          '<strong>堆叠合并</strong>：<code>hstack</code> 水平、<code>vstack</code> 垂直、<code>concatenate(axis=n)</code> 通用。',
          '<strong>矩阵</strong>：必须二维、只能放数字；<code>*</code> 是<strong>矩阵乘法</strong>（与数组不同）；<code>T</code> 转置；<code>cov()</code> 协方差、<code>std()</code> 标准差。',
          '<strong>文件读写</strong>：<code>loadtxt()</code> 读（delimiter / skiprows / usecols / encoding），<code>savetxt()</code> 存（fmt 控制格式）。'
        ]},
        { type: 'tip', kind: 'success', title: '易错速记', body:
          '① <code>np.zeros(2, 3)</code> 报错，形状必须写成<strong>元组</strong> <code>(2, 3)</code>；<br>' +
          '② 切片是<strong>视图</strong>，改它会影响原数组，要独立副本用 <code>.copy()</code>；<br>' +
          '③ <code>x.reshape()</code> 不改变原数组、元素总数必须一致；<code>x.resize()</code> 会改原数组、可补 0；<br>' +
          '④ 多条件查询用 <code>&amp;</code> / <code>|</code>，<strong>不能用 and / or</strong>，且每个子条件要加括号；<br>' +
          '⑤ <code>x.median()</code> 会报错，中位数只能写 <code>np.median(x)</code>；<br>' +
          '⑥ <code>axis=0</code> 是<strong>纵向</strong>（对每列算），别记反；<br>' +
          '⑦ 三角函数的参数是<strong>弧度</strong>，度转弧度要乘 <code>np.pi / 180</code>；<br>' +
          '⑧ 数组的 <code>*</code> 是逐元素相乘，矩阵的 <code>*</code> 是矩阵乘法，别混用。' },
        { type: 'divider' }
      ]
    },

    /* ============= 11. 练习题 ============= */
    {
      id: 'exercises',
      isExercise: true,
      title: '练习题',
      eyebrow: '第 12 章',
      lead: '巩固本章知识：选择题考查概念，填空题考查语法，编程题在浏览器里真实运行 numpy 并自动评分（每题配有解题流程图）。'
    }
  ];

  /* =========================================================
   * 3. Block 渲染器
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
   * 4. 代码块组件（可编辑、可运行）
   * ========================================================= */
  let codeBlockSeq = 0;
  function renderCodeBlock(b) {
    const id = `code-${++codeBlockSeq}`;
    const stdinAttr = (b.stdin != null) ? ` data-stdin="${esc(JSON.stringify(b.stdin))}"` : '';
    const filesAttr = (b.files != null) ? ` data-files="${esc(JSON.stringify(b.files))}"` : '';
    const rows = (b.stdCode.split('\n').length + 1);
    return `
      <div class="code-block" data-code-id="${id}"${stdinAttr}${filesAttr}>
        <div class="code-head">
          <span class="code-name">${b.name || 'untitled.py'}</span>
          <div class="code-actions">
            <button class="btn btn-ghost btn-reset" title="恢复原始代码">↺ 重置</button>
            <button class="btn btn-primary btn-run" title="运行这段代码">▶ 运行</button>
          </div>
        </div>
        <textarea class="code-textarea" spellcheck="false" rows="${rows}">${esc(b.stdCode)}</textarea>
        <div class="code-output"></div>
        ${b.expected ? `<div class="expected"><strong>预期输出：</strong>${esc(b.expected)}</div>` : ''}
      </div>`;
  }

  /* =========================================================
   * 4b. 流程图组件（可折叠）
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
   * 5. 交互演示组件（WIDGETS）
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

  /* --- 小工具：把二维数组渲染成网格 --- */
  function gridHtml(data, opt) {
    opt = opt || {};
    const cls = 'np-arr' + (opt.compact ? ' is-compact' : '');
    const rows = data.map((row, ri) => {
      const tds = row.map((v, ci) => {
        const attrs = [`data-r="${ri}"`, `data-c="${ci}"`];
        return `<td ${attrs.join(' ')}>${v}</td>`;
      }).join('');
      return `<tr>${tds}</tr>`;
    }).join('');
    return `<table class="${cls}">${rows}</table>`;
  }

  const WIDGETS = {
    /* --- reshape 形状演示 --- */
    reshapevis: {
      html: () => {
        const flat = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const one = `<table class="np-arr is-compact"><tr>${flat.map(v => `<td>${v}</td>`).join('')}</tr></table>`;
        return `
          <div class="np-stage">
            <div class="np-stage-title">原数组 x（12 个元素）</div>
            ${one}
            <div class="np-arr-cap">x = np.arange(1, 13) &nbsp;→&nbsp; x.shape = (12,)</div>
          </div>
          <div class="np-arrow-row"><span class="np-arrow-mid">↓</span><span style="font-size:13px;color:var(--text-soft);">x.reshape(...)</span></div>
          <div class="np-btns">
            <button class="np-btn is-active" data-rs="3,4">reshape(3, 4)</button>
            <button class="np-btn" data-rs="4,3">reshape(4, 3)</button>
            <button class="np-btn" data-rs="2,6">reshape(2, 6)</button>
            <button class="np-btn" data-rs="5,3">reshape(5, 3)</button>
          </div>
          <div class="np-stage" style="margin-top:12px;">
            <div class="np-stage-title">结果</div>
            <div data-rs-out></div>
          </div>
          <div class="widget-note">规律：<strong>元素总数必须保持不变</strong>（12 个元素只能切成 3×4、4×3、2×6、1×12…）。12 切不出 5×3（需要 15 个），所以最后那个按钮会<strong>报错</strong>——这正是 <code>reshape</code> 的硬约束。切完之后元素是<strong>按行顺序依次填进去</strong>的。</div>`;
      },
      init: (root) => {
        const out = root.querySelector('[data-rs-out]');
        const flat = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const btns = root.querySelectorAll('[data-rs]');
        function show(spec) {
          const [r, c] = spec.split(',').map(Number);
          if (r * c !== flat.length) {
            out.innerHTML = `<div class="np-out"><span class="err">ValueError: cannot reshape array of size ${flat.length} into shape (${r},${c})</span></div>`;
            return;
          }
          const grid = [];
          for (let i = 0; i < r; i++) grid.push(flat.slice(i * c, (i + 1) * c));
          out.innerHTML = gridHtml(grid) + `<div class="np-arr-cap">x.reshape(${r}, ${c}) &nbsp;→&nbsp; shape = (${r}, ${c})，size = ${r * c}</div>`;
        }
        btns.forEach(b => b.addEventListener('click', () => {
          btns.forEach(x => x.classList.remove('is-active'));
          b.classList.add('is-active');
          show(b.dataset.rs);
        }));
        show('3,4');
      }
    },

    /* --- axis 与统计函数 --- */
    axisvis: {
      html: () => {
        const d = [[1, 3, 5], [7, 9, 11]];
        return `
          <div class="np-stage">
            <div class="np-stage-title">二维数组 x（2 行 3 列）</div>
            ${gridHtml(d)}
            <div class="np-arr-cap">x = np.array([[1, 3, 5], [7, 9, 11]]) &nbsp;→&nbsp; shape = (2, 3)</div>
          </div>
          <div class="np-axis-legend">
            <span><i class="v"></i>axis=0 纵向：把每<strong>列</strong>压成一个数</span>
            <span><i class="h"></i>axis=1 横向：把每<strong>行</strong>压成一个数</span>
          </div>
          <div class="np-btns">
            <button class="np-btn is-active" data-ax="none">x.sum()</button>
            <button class="np-btn" data-ax="0">x.sum(axis=0)</button>
            <button class="np-btn" data-ax="1">x.sum(axis=1)</button>
            <button class="np-btn" data-ax="mean0">x.mean(axis=0)</button>
            <button class="np-btn" data-ax="mean1">x.mean(axis=1)</button>
          </div>
          <div class="np-out" data-axis-out></div>
          <div class="widget-note">点不同按钮，网格里的<strong>配色会告诉你「谁和谁被归为一组」</strong>：<code>axis=0</code> 时同一列的格子同色（纵向压成一列），<code>axis=1</code> 时同一行的格子同色（横向压成一行）。记牢：<strong>axis 就是「要被消掉的那个维度」</strong>。</div>`;
      },
      init: (root) => {
        const d = [[1, 3, 5], [7, 9, 11]];
        const out = root.querySelector('[data-axis-out]');
        const btns = root.querySelectorAll('[data-ax]');
        const PAL = ['#306898', '#f59e0b', '#7c3aed', '#16a34a'];
        function paint(mode) {
          root.querySelectorAll('.np-arr td').forEach(td => {
            td.removeAttribute('style');
            td.classList.remove('is-hi', 'is-hi2', 'is-dim');
          });
          if (mode === 'none') return;
          const byCol = (mode === '0' || mode === 'mean0');
          root.querySelectorAll('.np-arr td').forEach(td => {
            const r = +td.dataset.r, c = +td.dataset.c;
            const idx = byCol ? c : r;
            td.style.background = PAL[idx % PAL.length];
            td.style.color = '#fff';
            td.style.borderColor = PAL[idx % PAL.length];
          });
        }
        function run(mode) {
          paint(mode);
          if (mode === 'none') {
            out.innerHTML = `<span class="p">>>> </span>x.sum()\n<span class="v">36</span>   <span class="p"># 所有元素加起来：1+3+5+7+9+11</span>`;
          } else if (mode === '0') {
            out.innerHTML = `<span class="p">>>> </span>x.sum(axis=0)\n<span class="v">[ 8 12 16]</span>   <span class="p"># 每列求和：(1+7), (3+9), (5+11)</span>`;
          } else if (mode === '1') {
            out.innerHTML = `<span class="p">>>> </span>x.sum(axis=1)\n<span class="v">[ 9 27]</span>   <span class="p"># 每行求和：(1+3+5), (7+9+11)</span>`;
          } else if (mode === 'mean0') {
            out.innerHTML = `<span class="p">>>> </span>x.mean(axis=0)\n<span class="v">[4. 6. 8.]</span>   <span class="p"># 每列平均：(1+7)/2, (3+9)/2, (5+11)/2</span>`;
          } else if (mode === 'mean1') {
            out.innerHTML = `<span class="p">>>> </span>x.mean(axis=1)\n<span class="v">[3. 9.]</span>   <span class="p"># 每行平均：(1+3+5)/3, (7+9+11)/3</span>`;
          }
        }
        btns.forEach(b => b.addEventListener('click', () => {
          btns.forEach(x => x.classList.remove('is-active'));
          b.classList.add('is-active');
          run(b.dataset.ax);
        }));
        run('none');
      }
    },

    /* --- 广播机制 --- */
    broadcastvis: {
      html: () => {
        const shapes = ['(3,)', '(2, 3)', '(2, 1)', '(1, 3)', '(2,)', '(3, 1)'];
        const opts = shapes.map(s => `<option value="${s}">${s}</option>`).join('');
        return `
          <div class="np-row">
            <span class="np-field">A 的形状
              <select class="np-select" data-bc-a>${opts}</select>
            </span>
            <span class="np-field">B 的形状
              <select class="np-select" data-bc-b>${opts}</select>
            </span>
            <button class="np-btn" data-bc-run>试算 A + B</button>
          </div>
          <div class="np-bc-pair">
            <div class="np-bc-side"><div class="lbl" data-bc-albl>A</div><div data-bc-agrid></div></div>
            <div class="np-arrow-mid" style="text-align:center;">＋</div>
            <div class="np-bc-side"><div class="lbl" data-bc-blbl>B</div><div data-bc-bgrid></div></div>
          </div>
          <div class="np-out" data-bc-out></div>
          <div class="widget-note">判定方法：把两个 shape <strong>从右往左</strong>逐位比较，每一位<strong>相等</strong>或<strong>其中一个是 1</strong> 就能广播；对不上的那一位就报 <code>ValueError</code>。结果形状 = 每一位取两边<strong>较大的那个</strong>（缺位按 1 算）。</div>`;
      },
      init: (root) => {
        const selA = root.querySelector('[data-bc-a]');
        const selB = root.querySelector('[data-bc-b]');
        const out = root.querySelector('[data-bc-out]');
        const gA = root.querySelector('[data-bc-agrid]');
        const gB = root.querySelector('[data-bc-bgrid]');
        const lA = root.querySelector('[data-bc-albl]');
        const lB = root.querySelector('[data-bc-blbl]');
        const parse = (s) => s.replace(/[()]/g, '').split(',').map(x => parseInt(x.trim(), 10)).filter(n => !isNaN(n));

        function makeGrid(shape) {
          if (shape.length === 1) return gridHtml([shape.map((_, i) => i + 1)], { compact: true });
          const [r, c] = shape;
          const g = [];
          let v = 1;
          for (let i = 0; i < r; i++) { const row = []; for (let j = 0; j < c; j++) row.push(v++); g.push(row); }
          return gridHtml(g, { compact: true });
        }
        function broadcast(sa, sb) {
          const n = Math.max(sa.length, sb.length);
          const a = sa.slice().reverse(), b = sb.slice().reverse();
          const res = [];
          for (let i = 0; i < n; i++) {
            const x = a[i] === undefined ? 1 : a[i];
            const y = b[i] === undefined ? 1 : b[i];
            if (x !== y && x !== 1 && y !== 1) return null;
            res.push(Math.max(x, y));
          }
          return res.reverse();
        }
        function run() {
          const sa = parse(selA.value), sb = parse(selB.value);
          gA.innerHTML = makeGrid(sa); gB.innerHTML = makeGrid(sb);
          lA.textContent = `A  shape = ${selA.value}`;
          lB.textContent = `B  shape = ${selB.value}`;
          const res = broadcast(sa, sb);
          if (!res) {
            out.innerHTML = `<span class="np-badge no">不能广播</span>\n<span class="err">ValueError: operands could not be broadcast together with shapes ${selA.value} ${selB.value}</span>`;
          } else {
            out.innerHTML = `<span class="np-badge ok">可以广播</span>\n<span class="p">>>> </span>(A + B).shape\n<span class="v">(${res.join(', ')})</span>`;
          }
        }
        root.querySelector('[data-bc-run]').addEventListener('click', run);
        selA.addEventListener('change', run);
        selB.addEventListener('change', run);
        selA.value = '(2, 3)'; selB.value = '(3,)';
        run();
      }
    },

    /* --- where 分段处理 --- */
    wherevis: {
      html: () => {
        const d = [3, 2, 5, 4, 8, 10];
        return `
          <div class="np-stage">
            <div class="np-stage-title">数组 x</div>
            ${gridHtml([d], { compact: true })}
            <div class="np-arr-cap">x = np.array([3, 2, 5, 4, 8, 10])</div>
          </div>
          <div class="np-slider-row">
            <span>阈值 t =</span><b data-wh-t>4</b>
            <input type="range" min="0" max="11" value="4" data-wh-range>
          </div>
          <div class="np-stage" style="margin-top:6px;">
            <div class="np-stage-title">np.where(x &gt; t, 0, 1)　满足条件的取 0，否则取 1</div>
            <div data-wh-grid></div>
          </div>
          <div class="np-btns">
            <button class="np-btn is-active" data-wh-mode="where">where 二值化</button>
            <button class="np-btn" data-wh-mode="query">x[x &gt; t] 查询</button>
          </div>
          <div class="np-out" data-wh-out></div>
          <div class="widget-note"><code>where(条件, x, y)</code>：满足条件的元素取 <code>x</code>，否则取 <code>y</code>——适合把数据<strong>二值化</strong>。只传条件一个参数时（<code>where(x&gt;t)</code>）返回的是<strong>满足条件的下标</strong>，正好用来做查询。</div>`;
      },
      init: (root) => {
        const d = [3, 2, 5, 4, 8, 10];
        const range = root.querySelector('[data-wh-range]');
        const tLabel = root.querySelector('[data-wh-t]');
        const grid = root.querySelector('[data-wh-grid]');
        const out = root.querySelector('[data-wh-out]');
        const btns = root.querySelectorAll('[data-wh-mode]');
        let mode = 'where';
        function render() {
          const t = +range.value;
          tLabel.textContent = t;
          if (mode === 'where') {
            const res = d.map(v => v > t ? 0 : 1);
            grid.innerHTML = gridHtml([res], { compact: true });
            out.innerHTML = `<span class="p">>>> </span>np.where(x > ${t}, 0, 1)\n<span class="v">${fmtArr(res)}</span>`;
          } else {
            const idx = [];
            d.forEach((v, i) => { if (v > t) idx.push(i); });
            const res = idx.map(i => d[i]);
            const painted = d.map((v, i) => idx.includes(i) ? v : `<span style="opacity:.35">${v}</span>`);
            grid.innerHTML = `<table class="np-arr is-compact"><tr>${painted.map(v => `<td>${v}</td>`).join('')}</tr></table>`;
            out.innerHTML = `<span class="p">>>> </span>np.where(x > ${t})   <span class="p"># 返回下标</span>\n<span class="v">(${idx.join(', ')})</span>\n<span class="p">>>> </span>x[x > ${t}]\n<span class="v">${fmtArr(res)}</span>`;
          }
        }
        function fmtArr(a) {
          return '[' + a.map(v => (typeof v === 'string' ? v : v)).join(' ') + ']';
        }
        range.addEventListener('input', render);
        btns.forEach(b => b.addEventListener('click', () => {
          btns.forEach(x => x.classList.remove('is-active'));
          b.classList.add('is-active');
          mode = b.dataset.whMode;
          render();
        }));
        render();
      }
    },

    /* --- 矩阵乘法 --- */
    matmulvis: {
      html: () => `
        <div class="np-row">
          <span class="np-field">B 的形状
            <select class="np-select" data-mm-b>
              <option value="3,2">3 × 2（可乘）</option>
              <option value="2,3">2 × 3（不可乘）</option>
              <option value="3,4">3 × 4（可乘）</option>
              <option value="4,2">4 × 2（不可乘）</option>
            </select>
          </span>
        </div>
        <div class="np-mm-grid">
          <div style="text-align:center;"><div class="np-arr-cap">A（2 × 3）</div><div data-mm-a></div></div>
          <div class="np-mm-op">×</div>
          <div style="text-align:center;"><div class="np-arr-cap" data-mm-bcap>B</div><div data-mm-bgrid></div></div>
          <div class="np-mm-op">=</div>
          <div style="text-align:center;"><div class="np-arr-cap">结果</div><div data-mm-res></div></div>
        </div>
        <div class="np-out" data-mm-out></div>
        <div class="widget-note">矩阵乘法的硬条件：<strong>左边矩阵的列数 = 右边矩阵的行数</strong>。A 是 2×3，所以 B 的行数必须是 <strong>3</strong>；乘出来的结果形状是 <strong>(A 的行数, B 的列数)</strong>。注意这里用的是<strong>矩阵</strong>（<code>np.mat</code>），<code>*</code> 才是矩阵乘法。</div>`,
      init: (root) => {
        const A = [[1, 3, 5], [7, 9, 11]];
        const selB = root.querySelector('[data-mm-b]');
        const gA = root.querySelector('[data-mm-a]');
        const gB = root.querySelector('[data-mm-bgrid]');
        const gR = root.querySelector('[data-mm-res]');
        const bcap = root.querySelector('[data-mm-bcap]');
        const out = root.querySelector('[data-mm-out]');
        function makeB(r, c) { const g = []; let v = 2; for (let i = 0; i < r; i++) { const row = []; for (let j = 0; j < c; j++) row.push(v), v += 2; g.push(row); } return g; }
        function mul(a, b) {
          const n = a.length, m = b[0].length, k = b.length;
          const res = [];
          for (let i = 0; i < n; i++) { const row = []; for (let j = 0; j < m; j++) { let s = 0; for (let p = 0; p < k; p++) s += a[i][p] * b[p][j]; row.push(s); } res.push(row); }
          return res;
        }
        function run() {
          const [r, c] = selB.value.split(',').map(Number);
          const B = makeB(r, c);
          gA.innerHTML = gridHtml(A, { compact: true });
          gB.innerHTML = gridHtml(B, { compact: true });
          bcap.textContent = `B（${r} × ${c}）`;
          if (r !== 3) {
            gR.innerHTML = `<div style="font-size:26px;color:var(--danger);">✖</div>`;
            out.innerHTML = `<span class="np-badge no">不能相乘</span>\n<span class="err">ValueError: shapes (2,3) and (${r},${c}) not aligned: 3 (dim 1) != ${r} (dim 0)</span>`;
            return;
          }
          const R = mul(A, B);
          gR.innerHTML = gridHtml(R, { compact: true });
          out.innerHTML = `<span class="np-badge ok">可以相乘</span>\n<span class="p">>>> </span>A * B\n<span class="v">${R.map(row => '[' + row.join(' ') + ']').join('\n ')}</span>   <span class="p"># 形状 (2, ${c})</span>`;
        }
        selB.addEventListener('change', run);
        run();
      }
    }
  };

  function attachWidgetEvents(root) {
    $$('.widget', root).forEach(w => {
      const key = w.dataset.widget;
      const def = WIDGETS[key];
      if (!def || !def.init) return;
      if (w.dataset.bound) return;
      w.dataset.bound = '1';
      def.init(w.querySelector('.widget-body') || w);
    });
  }

  /* =========================================================
   * 6. 练习题渲染
   * ========================================================= */
  function renderExercises() {
    const ex = window.EXERCISES || [];
    let html = '';
    const counts = { chooser: 0, fill: 0, code: 0 };
    ex.forEach(e => { if (counts[e.type] !== undefined) counts[e.type]++; });

    html += `<div class="tip tip-info">
      <div class="tip-title">练习题说明</div>
      <div>本节共 <b>${ex.length}</b> 道题（选择 ${counts.chooser}、填空 ${counts.fill}、编程 ${counts.code}）。
      提交后会立即显示对错与解析。<b>编程题</b>由浏览器内置的 Python 解释器（Pyodide + numpy）自动运行你的代码并比对输出，
      并且<b>每题都配有解题流程图</b>，点击标题栏可展开/收起。</div>
    </div>`;

    ex.forEach((e, idx) => {
      const num = idx + 1;
      const tagClass = { chooser: 'tag-chooser', fill: 'tag-fill', code: 'tag-code' }[e.type];
      const tagName  = { chooser: '选择', fill: '填空', code: '编程' }[e.type];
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
            questionHtml += `<input class="fill-input" data-fill="${i}" placeholder="填空 ${i+1}" size="10">`;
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
            <textarea class="code-textarea" data-code-input="${e.id}" spellcheck="false" rows="10">${esc(e.starterCode)}</textarea>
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
   * 7. Pyodide 集成（含 numpy）
   * ========================================================= */
  let pyodide = null;
  let pyLoadingPromise = null;
  const PY_CDN_LIST = [
    'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/',
    'https://registry.npmmirror.com/-/binary/pyodide/v0.24.1/full/',
    'https://pyodide-cdn2.iodide.io/v0.24.1/full/'
  ];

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
    updatePyStatus('loading', '正在加载 Python 解释器（首次需下载约 10 MB）…');
    pyLoadingPromise = tryLoadPyodide()
      .then(async p => {
        updatePyStatus('loading', '正在加载 numpy 库…');
        try {
          await p.loadPackage('numpy');
        } catch (e) {
          console.warn('numpy 加载失败：', e);
          throw new Error('numpy 库加载失败，请检查网络后刷新页面重试');
        }
        pyodide = p;
        updatePyStatus('ready', 'Python + numpy 已就绪');
        try { p.runPython('import sys, io'); } catch (_) {}
        return p;
      })
      .catch(err => {
        updatePyStatus('error', 'Python 加载失败（请检查网络）');
        pyLoadingPromise = null;
        throw err;
      });
    return pyLoadingPromise;
  }

  async function runPythonWithIO(code, stdin = '') {
    const py = await ensurePyodide();
    const setup = `
import sys, io
sys.stdin = io.StringIO(${JSON.stringify(stdin)})
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
`;
    py.runPython(setup);
    let stdout = '', stderr = '';
    try {
      await py.runPythonAsync(code);
      stdout = py.runPython('sys.stdout.getvalue()');
      stderr = py.runPython('sys.stderr.getvalue()');
    } catch (e) {
      stderr = String(e && e.message ? e.message : e);
    }
    return { stdout: stripFinalNewline(stdout), stderr: stripFinalNewline(stderr) };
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
   * 8. 代码块交互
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

      btnRun.addEventListener('click', async () => {
        btnRun.disabled = true;
        const oldText = btnRun.innerHTML;
        btnRun.innerHTML = '⏳ 运行中…';
        out.className = 'code-output is-shown';
        out.innerHTML = '<span class="out-label">▶</span>运行中…  <span style="color:#9ca3af;">（首次需加载 Python 解释器与 numpy，可能稍慢）</span>';
        try {
          const stdin = block.dataset.stdin ? JSON.parse(block.dataset.stdin) : '';
          if (block.dataset.files) {
            await writeVirtualFiles(JSON.parse(block.dataset.files));
          }
          const { stdout, stderr } = await runPythonWithIO(ta.value, stdin);
          if (stderr) {
            out.className = 'code-output is-shown is-err';
            out.innerHTML = `<span class="out-label">✖</span>${esc(stderr)}`;
          } else {
            out.className = 'code-output is-shown is-ok';
            out.innerHTML = `<span class="out-label">✔</span>${esc(stdout || '(无输出)')}`;
          }
        } catch (e) {
          out.className = 'code-output is-shown is-err';
          out.innerHTML = `<span class="out-label">✖</span>${esc(e.message || e)}`;
        } finally {
          btnRun.disabled = false;
          btnRun.innerHTML = oldText;
        }
      });

      btnReset.addEventListener('click', () => {
        if (window.HandoutWriting) window.HandoutWriting.reset(ta, original);
        else ta.value = original;
        out.className = 'code-output';
        out.innerHTML = '';
      });
    });
  }

  /* =========================================================
   * 9. 练习题交互
   * ========================================================= */
  const exerciseState = {};
  const STORAGE_KEY = 'py-ch12-exercises-v1';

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
      const inputText = t.input ? `输入: <code>${esc(t.input)}</code>` : (t.files ? `数据文件: <code>${esc(Object.keys(t.files).join(', '))}</code>` : '无输入');
      html += `<div style="margin:4px 0;">${sym} 测试 ${i+1}: ${inputText}<br>`;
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

    // 恢复之前的状态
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
   * 10. 章节导航与渲染
   * ========================================================= */
  function buildNav() {
    const list = $('#nav-list');
    list.innerHTML = SECTIONS.map((s, i) => `
      <li>
        <button type="button" class="nav-link" data-sec="${s.id}" data-idx="${i+1}">
          <span class="nav-idx">${(i+1).toString().padStart(2, '0')}</span>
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
   * 11. 启动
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
