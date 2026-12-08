/* ============================================================
 * app.js  主逻辑：内容渲染 + 代码运行 + 练习评分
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
   *    顺序覆盖原 PPT 全部 44 页要点 + 网络补充
   * ========================================================= */
  const SECTIONS = [
    /* ============= 0. 本章导览 ============= */
    {
      id: 'intro',
      title: '本章导览',
      eyebrow: '第 3 章',
      lead: '本章系统学习 Python 流程控制语句：顺序、选择、循环三种基本结构，以及它们的综合应用。',
      blocks: [
        { type: 'h2', text: '三种基本控制结构' },
        { type: 'cards', items: [
          { icon: '①', title: '顺序结构', desc: '语句从上到下依次执行，是程序最基础的执行方式。' },
          { icon: '②', title: '选择结构', desc: '根据条件选择不同分支执行：单分支、双分支、多分支、嵌套。' },
          { icon: '③', title: '循环结构', desc: '重复执行某段代码：for 循环、while 循环、break 与 continue。' }
        ]},
        { type: 'h2', text: '本页包含的内容' },
        { type: 'ol', items: [
          '<strong>3.1 顺序结构</strong>：从最简单的一句句执行开始',
          '<strong>3.2 选择结构</strong>：单分支 / 双分支 / 多分支 / 嵌套',
          '<strong>3.3 循环结构</strong>：for / while / break & continue / 嵌套',
          '<strong>3.4 综合实例</strong>：完数、最大公约数、冒泡排序 / 选择排序（<strong>带动画演示</strong>）',
          '<strong>3.5 常见错误</strong>：把初学者最容易踩的坑汇总',
          '<strong>3.6 本章小结</strong>',
          '<strong>练习题</strong>：选择 / 填空 / 编程题共 18 题'
        ]}
      ]
    },

    /* ============= 1. 顺序结构 ============= */
    {
      id: 'seq',
      title: '3.1 顺序结构',
      eyebrow: '第 3 章',
      lead: '程序默认的执行方式：代码从上到下，一条一条顺序执行。',
      blocks: [
        { type: 'p', html: 'Python 程序具有三种典型的控制结构：<strong>顺序结构、选择结构、循环结构</strong>。顺序结构最简单——程序按语句的书写顺序，从上到下执行。' },
        { type: 'tip', kind: 'info', title: '什么是"语句"', body: '一行 Python 代码通常就是一条语句，例如 <code>x = 1</code>、<code>print("hi")</code>。顺序结构就是让这些语句按顺序被执行。' },
        { type: 'h3', text: '示例：交换三位整数的个位与百位' },
        { type: 'p', html: '输入一个三位数 <code>x</code>，把它的<strong>个位</strong>和<strong>百位</strong>交换后输出。例如 123 → 321。' },
        { type: 'code', name: 'exchange_3digit.py', stdCode:
`x = 123                 # 改改这个值试试
a = x // 100            # 提取百位数
b = x // 10 % 10        # 提取十位数
c = x % 10              # 提取个位数
y = c * 100 + b * 10 + a
print("原数:", x, "  交换后:", y)`,
          expected: '原数: 123   交换后: 321' },
        { type: 'h3', text: '关键运算' },
        { type: 'ul', items: [
          '<code>x // 100</code> 整除 100，得到百位',
          '<code>x // 10 % 10</code> 整除 10 再对 10 取余，得到十位',
          '<code>x % 10</code> 对 10 取余，得到个位',
          '位运算完成后用 <code>新百位 × 100 + 新十位 × 10 + 新个位</code> 重组'
        ]}
      ]
    },

    /* ============= 2. 选择结构 ============= */
    {
      id: 'select',
      title: '3.2 选择结构',
      eyebrow: '第 3 章',
      lead: '让程序具备"判断能力"——根据条件的真假，选择不同的执行分支。',
      blocks: [
        { type: 'h2', text: '3.2.1 单分支 if' },
        { type: 'p', html: '单分支结构是"满足条件才执行"——条件为真执行语句块，否则跳过。' },
        { type: 'syntax', html:
`<span class="kw">if</span> <span class="var">表达式</span>:
    <span class="cmt"># 语句块（条件为真时执行，必须缩进）</span>` },
        { type: 'tip', kind: 'warn', title: '四条铁律', body:
          '① 条件表达式后<strong>必须有冒号</strong> :<br>' +
          '② 表达式可是一个值/变量，<strong>非 0 即真，0 即假</strong><br>' +
          '③ <strong>语句块必须缩进</strong>（推荐 4 个空格）<br>' +
          '④ 若语句块只有一条语句，可直接写在冒号后面' },
        { type: 'h3', text: '示例：两位数中间插入"数字和"' },
        { type: 'p', html: '输入两位数 x，若十位与个位之和 &lt; 10，则把"和"插入十位与个位之间构成三位数；否则原样输出。' },
        { type: 'code', name: 'insert_digit.py', stdCode:
`x = 12                  # 改改试试，比如 x=87 → 和=15 不满足
a = x // 10             # 十位
b = x % 10              # 个位
if a + b < 10:
    x = a * 100 + (a + b) * 10 + b
print("结果:", x)`,
          expected: '结果: 132   (1+2=3<10, 插入后变成 132)' },

        { type: 'h2', text: '3.2.2 双分支 if-else' },
        { type: 'p', html: '"非此即彼"——条件为真执行块 1，否则执行块 2。' },
        { type: 'syntax', html:
`<span class="kw">if</span> <span class="var">表达式</span>:
    <span class="cmt"># 语句块 1（条件为真）</span>
<span class="kw">else</span>:
    <span class="cmt"># 语句块 2（条件为假）</span>` },
        { type: 'h3', text: '示例：判断能否构成等腰三角形' },
        { type: 'code', name: 'isosceles.py', stdCode:
`a, b, c = 3, 4, 5       # 改改任意一条边试试
if (a + b > c and a + c > b and b + c > a) and (a == b or b == c or a == c):
    print("能构成等腰三角形")
else:
    print("不能构成等腰三角形")`,
          expected: '不能构成等腰三角形 (3,4,5 直角但不等腰；改 a=3, b=3, c=5 再试)' },
        { type: 'h3', text: '三元表达式（一行 if-else）' },
        { type: 'p', html: 'Python 还支持把简单的 if-else 写成<strong>三元表达式</strong>：' },
        { type: 'syntax', html:
`<span class="var">变量</span> = <span class="var">value1</span> <span class="kw">if</span> <span class="var">条件</span> <span class="kw">else</span> <span class="var">value2</span>` },
        { type: 'code', name: 'ternary.py', stdCode:
`x = 7
y = x**2 if x > 0 else x + 1
print(y)`,
          expected: '49' },

        { type: 'h2', text: '3.2.3 多分支 if-elif-else' },
        { type: 'p', html: '多分支按顺序判断条件，<strong>最先满足的分支被执行，最多执行一个分支</strong>。' },
        { type: 'syntax', html:
`<span class="kw">if</span> <span class="var">表达式1</span>:
    <span class="cmt"># 语句块 1</span>
<span class="kw">elif</span> <span class="var">表达式2</span>:
    <span class="cmt"># 语句块 2</span>
<span class="kw">elif</span> <span class="var">表达式3</span>:
    <span class="cmt"># 语句块 3</span>
...
[<span class="kw">else</span>:
    <span class="cmt"># 语句块 n</span>]` },
        { type: 'tip', kind: 'warn', title: '条件顺序很重要',
          body: '多分支按<strong>从严格到宽松</strong>或<strong>从高到低</strong>的顺序排列。例：判断成绩时，若把 <code>score&gt;=60</code> 放在 <code>score&gt;=90</code> 前面，所有及格分都会被判为"及格"，"优秀"分支永远进不去。' },
        { type: 'h3', text: '示例 1：成绩评级' },
        { type: 'code', name: 'grade.py', stdCode:
`x = 59                  # 改成 85、70、60 试试
if x >= 85:
    print("优秀")
elif x >= 70:
    print("中等")
elif x >= 60:
    print("及格")
else:
    print("不及格")`,
          expected: '不及格' },
        { type: 'h3', text: '示例 2：商场分段折扣' },
        { type: 'p', html: '设消费金额为 x，付款为 y，分段函数：<br>' +
          'y = 0.9x（x≤200）&nbsp;&nbsp;|&nbsp;&nbsp;0.8x（200&lt;x≤400）&nbsp;&nbsp;|&nbsp;&nbsp;0.5x（x&gt;400）' },
        { type: 'code', name: 'discount.py', stdCode:
`x = 350                 # 改改试试 100、250、500
if x <= 200:
    y = 0.9 * x
elif x <= 400:
    y = 0.8 * x
else:
    y = 0.5 * x
print("消费 %.2f 元, 实付 %.2f 元" % (x, y))`,
          expected: '消费 350.00 元, 实付 280.00 元' },

        { type: 'h2', text: '3.2.4 嵌套的分支结构' },
        { type: 'p', html: '3 种选择结构可以<strong>相互嵌套</strong>，外层满足后再判断内层。' },
        { type: 'syntax', html:
`<span class="kw">if</span> <span class="var">表达式1</span>:
    <span class="kw">if</span> <span class="var">表达式2</span>:
        <span class="cmt"># 语句块 1</span>
    <span class="kw">else</span>:
        <span class="cmt"># 语句块 2</span>` },
        { type: 'tip', kind: 'warn', title: '嵌套缩进',
          body: '嵌套时必须严格遵守<strong>不同级别语句块的缩进</strong>，建议每层 4 空格。嵌套层数不宜超过 3 层，否则可读性会急剧下降。' },
        { type: 'h3', text: '示例：三个数找最大' },
        { type: 'code', name: 'max3.py', stdCode:
`a, b, c = 5, 9, 2       # 改改试试
if a >= b:
    if a >= c:
        print("最大数是:", a)
    else:
        print("最大数是:", c)
else:
    if b >= c:
        print("最大数是:", b)
    else:
        print("最大数是:", c)`,
          expected: '最大数是: 9' }
      ]
    },

    /* ============= 3. 循环结构 ============= */
    {
      id: 'loop',
      title: '3.3 循环结构',
      eyebrow: '第 3 章',
      lead: '让程序具备"重复能力"——按给定条件重复执行某段代码。',
      blocks: [
        { type: 'h2', text: '3.3.1 for 循环' },
        { type: 'p', html: 'for 循环<strong>遍历序列对象</strong>（列表/元组/字符串/range 等），每取出一个值就执行一次语句块。' },
        { type: 'syntax', html:
`<span class="kw">for</span> <span class="var">循环变量</span> <span class="kw">in</span> <span class="var">序列对象</span>:
    <span class="cmt"># 语句块（序列有几个元素就执行几次）</span>
[<span class="kw">else</span>:
    <span class="cmt"># 循环正常结束后执行（不被 break 中断时）</span>]` },
        { type: 'tip', kind: 'info', title: 'range() 速查', body:
          '<code>range(stop)</code> → 0..stop-1<br>' +
          '<code>range(start, stop)</code> → start..stop-1<br>' +
          '<code>range(start, stop, step)</code> → 按步长 step<br>' +
          '<code>range(1,6)</code> → 1,2,3,4,5（左闭右开，<strong>不含 6</strong>）' },
        { type: 'h3', text: '示例 1：计算 n 的阶乘' },
        { type: 'code', name: 'factorial.py', stdCode:
`n = 5                   # 改改试试
t = 1
for i in range(1, n + 1):
    t = t * i
print("%d! = %d" % (n, t))`,
          expected: '5! = 120' },
        { type: 'h3', text: '示例 2：四叶玫瑰数（for 版）' },
        { type: 'p', html: '四叶玫瑰数：4 位正整数，其各位数字的四次方和等于它本身。' },
        { type: 'code', name: 'rose_for.py', stdCode:
`for i in range(1000, 10000):
    a = i // 1000        # 千位
    b = i // 100 % 10    # 百位
    c = i // 10 % 10     # 十位
    d = i % 10           # 个位
    if i == a**4 + b**4 + c**4 + d**4:
        print(i, end="  ")
print()`,
          expected: '1634  8208  9474  (末尾两个空格是 end="  " 带来的)' },
        { type: 'h3', text: '示例 3：随机数奇数和' },
        { type: 'code', name: 'rand_sum.py', stdCode:
`import random
s = 0
print("产生的 10 个随机数为:")
for i in range(10):
    a = random.randint(10, 99)
    print(a, end=" ")
    if a % 2 != 0:
        s = s + a
print()
print("奇数和 s =", s)`,
          expected: '每次运行结果不同——这正是随机数的有趣之处' },

        { type: 'h2', text: '3.3.2 while 循环' },
        { type: 'p', html: 'while 循环<strong>按条件重复</strong>：条件为真就一直执行，直到条件为假。' },
        { type: 'syntax', html:
`<span class="kw">while</span> <span class="var">表达式</span>:
    <span class="cmt"># 语句块（条件为真时反复执行）</span>
[<span class="kw">else</span>:
    <span class="cmt"># 条件为假时执行（不被 break 中断时）</span>]` },
        { type: 'tip', kind: 'danger', title: '小心死循环',
          body: '循环体中<strong>必须有修改循环变量的语句</strong>，让条件最终变假；或者用 <code>break</code> 主动跳出。否则程序会永远跑下去，浏览器会卡死。' },
        { type: 'h3', text: '示例 1：四叶玫瑰数（while 版）' },
        { type: 'code', name: 'rose_while.py', stdCode:
`i = 1000
while i < 10000:
    a = i // 1000
    b = i // 100 % 10
    c = i // 10 % 10
    d = i % 10
    if i == a**4 + b**4 + c**4 + d**4:
        print(i, end="  ")
    i += 1                # ⚠️ 千万别忘了这行
print()`,
          expected: '1634  8208  9474  (末尾两个空格是 end="  " 带来的)' },
        { type: 'h3', text: '示例 2：累加 2+24+246+2468' },
        { type: 'code', name: 'while_sum.py', stdCode:
`s, t, i = 0, 0, 2
while i <= 8:
    t = t * 10 + i
    s = s + t
    i = i + 2
print("s =", s)`,
          expected: 's = 2740  (因为 2+24+246+2468 = 2740)' },

        { type: 'h2', text: '3.3.3 break 与 continue' },
        { type: 'h3', text: '1) break —— 强行终止整个循环' },
        { type: 'code', name: 'break_for.py', stdCode:
`for s in "HelloWorld":
    if s == "W":
        break
    print(s, end="")`,
          expected: 'Hello' },
        { type: 'code', name: 'break_while.py', stdCode:
`i, s = 3, 0
while i < 10:
    i = i + 1
    if i % 3 == 0:
        break
    s = s + i
print(s)`,
          expected: '9  (i=4 → s=4; i=5 → s=9; i=6 → break)' },
        { type: 'h3', text: '素数判定（for + break + else 组合）' },
        { type: 'code', name: 'prime.py', stdCode:
`n = 17                  # 改改试试
for i in range(2, n):
    if n % i == 0:
        print("%d 不是素数" % n)
        break
else:
    print("%d 是素数" % n)`,
          expected: '17 是素数  (注：else 是 for 正常走完才执行，被 break 跳过则不执行)' },
        { type: 'h3', text: '2) continue —— 跳过本轮，进入下一轮' },
        { type: 'code', name: 'continue_for.py', stdCode:
`for s in "HelloWorld":
    if s == "W":
        continue
    print(s, end="")`,
          expected: 'Helloorld  (W 被跳过)' },
        { type: 'code', name: 'continue_while.py', stdCode:
`i, s = 3, 0
while i < 10:
    i = i + 1
    if i % 3 == 0:
        continue
    s = s + i
print(s)`,
          expected: '34  (累加 4,5,7,8,10 = 34，跳过 6,9)' },

        { type: 'h2', text: '3.3.4 循环的嵌套' },
        { type: 'p', html: '在一个循环体内<strong>再写一个完整的循环</strong>，称为循环嵌套。执行时由外层进入内层，内层跑完一圈才回到外层。' },
        { type: 'tip', kind: 'info', title: '嵌套规则', body:
          '① 外层执行一次，内层执行完整一轮<br>' +
          '② 内层 <code>break</code> 只能跳出<strong>内层</strong>，不影响外层<br>' +
          '③ 嵌套只能层层包含，<strong>不能内外交叉</strong>' },
        { type: 'h3', text: '示例：1!+2!+…+n!（for 嵌 for）' },
        { type: 'code', name: 'factorial_sum.py', stdCode:
`n = 4                   # 改改试试
s = 0
for i in range(1, n + 1):
    t = 1
    for j in range(1, i + 1):
        t = t * j        # 内层算 i!
    s = s + t
print("1!+2!+...+n! =", s)`,
          expected: '1!+2!+3!+4! = 33  (1+2+6+24)' },
        { type: 'h3', text: '扩展：四种嵌套组合都能实现' },
        { type: 'p', html: '第 31-34 页演示了 for+for、while+while、for+while、while+for 四种组合，都能完成阶乘和。你能自己写一写吗？' }
      ]
    },

    /* ============= 4. 综合实例 ============= */
    {
      id: 'comprehensive',
      title: '3.4 综合实例',
      eyebrow: '第 3 章',
      lead: '把选择 + 循环组合起来，解决更接近实际的问题。',
      blocks: [
        { type: 'h3', text: '实例 1：1000 以内的所有完数' },
        { type: 'p', html: '若一个数恰好等于它的<strong>真因子之和</strong>，则称为完数。例：6 = 1+2+3 → 6 是完数。' },
        { type: 'code', name: 'perfect.py', stdCode:
`for i in range(1, 1001):
    s = 0
    for j in range(1, i):
        if i % j == 0:
            s = s + j
    if s == i:
        print(i, end="  ")
print()`,
          expected: '6  28  496' },

        { type: 'h3', text: '实例 2：求最大公约数与最小公倍数（辗转相除）' },
        { type: 'gcdanim',
          a: 12, b: 18,
          title: '辗转相除法（欧几里得算法）',
          sub: '核心只有一句：a, b = b, a % b —— 不断用"除数"和"余数"替换原来的两个数，直到余数为 0，此时的除数 b 就是最大公约数。下面的分段条直观展示 a = b × 商 + 余数。' },
        { type: 'code', name: 'gcd_lcm.py', stdCode:
`a, b = 12, 18            # 改改试试
if a < b:
    a, b = b, a
s = a * b
while a % b != 0:
    a, b = b, (a % b)
else:
    print("最大公约数为: %d" % b)
    print("最小公倍数为: %d" % (s // b))`,
          expected: '最大公约数为: 6\n最小公倍数为: 36' },

        { type: 'h3', text: '实例 3：求 200 以内最大的 10 个素数之和' },
        { type: 'code', name: 'top10prime.py', stdCode:
`s, k = 0, 0
for i in range(200, 1, -1):
    for j in range(2, i):
        if i % j == 0:
            break
    else:
        s = s + i
        k = k + 1
        if k == 10:
            break
print("200 以内最大的 10 个素数之和:", s)`,
          expected: '200 以内最大的 10 个素数之和: 1800' },

        { type: 'h3', text: '实例 4：冒泡排序' },
        { type: 'p', html: '冒泡排序的核心：<strong>两两比较相邻元素</strong>，若顺序错就交换，一趟下来最大的元素"冒"到末尾。' },
        { type: 'sortanim',
          algo: 'bubble',
          mode: 'asc',
          data: [15, 20, 7, 85, 34, 67, 80, 10, 13, 52],
          title: '冒泡排序',
          sub: '相邻元素两两比较与交换，每趟把当前未排序区间的最大值"冒"到末尾。可切换升/降序，支持单步执行。' },
        { type: 'code', name: 'bubble.py', stdCode:
`lst = [15, 20, 7, 85, 34, 67, 80, 10, 13, 52]
print("排序前:", lst)
n = len(lst)
for i in range(n - 1):
    for j in range(n - 1 - i):
        if lst[j] > lst[j + 1]:
            lst[j], lst[j + 1] = lst[j + 1], lst[j]
print("排序后:", lst)`,
          expected: '排序前: [15, 20, 7, 85, 34, 67, 80, 10, 13, 52]\n排序后: [7, 10, 13, 15, 20, 34, 52, 67, 80, 85]  (相邻元素两两比较交换 → 升序)' },

        { type: 'h3', text: '实例 5：选择排序' },
        { type: 'p', html: '选择排序的核心：每趟在未排序部分<strong>找最大（最小）</strong>，与该趟首位交换。' },
        { type: 'sortanim',
          algo: 'selection',
          mode: 'max',
          data: [15, 20, 7, 85, 34, 67, 80, 10, 13, 52],
          title: '选择排序',
          sub: '每趟在未排序区间中"扫描"出最大值（或最小值），记下它的下标 k，再与这一趟的首位交换。可切换找最大 / 找最小。' },
        { type: 'code', name: 'selection.py', stdCode:
`lst = [15, 20, 7, 85, 34, 67, 80, 10, 13, 52]
print("排序前:", lst)
n = len(lst)
for i in range(n - 1):
    Max = lst[i]
    k = i
    for j in range(i + 1, n):
        if lst[j] > Max:
            Max = lst[j]
            k = j
    if k != i:
        lst[i], lst[k] = lst[k], lst[i]   # 把最大值换到第 i 位
print("排序后:", lst)`,
          expected: '排序前: [15, 20, 7, 85, 34, 67, 80, 10, 13, 52]\n排序后: [85, 80, 67, 52, 34, 20, 15, 13, 10, 7]  (代码找"最大值"放前面,所以是降序)' },

        { type: 'h3', text: '实例 6：交错级数求和' },
        { type: 'p', html: '求 s = 1 − 1/4 + 1/7 − 1/10 + 1/13 − … ，直到累加项的绝对值 &lt; 10⁻⁵ 为止。' },
        { type: 'code', name: 'series.py', stdCode:
`i, f, s = 1, 1, 0
while (1.0 / i) >= 1e-5:
    t = f * 1.0 / i
    s += t
    i += 3
    f = -f
print("s = %.6f" % s)`,
          expected: 's = 0.785373  (近似 π/4)' },

        { type: 'h3', text: '实例 7：1+22+333+…+7777777' },
        { type: 'code', name: 'repeating.py', stdCode:
`s = 1
for i in range(2, 8):
    t = i
    for j in range(1, i):
        t = t * 10 + i
    s = s + t
print("s =", s)`,
          expected: 's = 8504798  (因为 1+22+333+4444+55555+666666+7777777 = 8504798)' },

        { type: 'h3', text: '实例 8：数字三角形' },
        { type: 'code', name: 'triangle.py', stdCode:
`for i in range(1, 6):
    print(" " * (5 - i), end="")    # 行首空格
    for j in range(1, 2 * i):
        print(j, end="")
    print()`,
          expected: '    1\n   123\n  12345\n 1234567\n123456789' }
      ]
    },

    /* ============= 5. 常见错误（网络补充） ============= */
    {
      id: 'pitfalls',
      title: '3.5 常见错误与避坑',
      eyebrow: '第 3 章',
      lead: '这一节汇总初学者最容易犯的错误。90% 的报错都来自这几种。',
      blocks: [
        { type: 'tip', kind: 'danger', title: '坑 1：缩进错误（最高频）',
          body: 'Python 用缩进表示代码块，<code>if / for / while / def / class</code> 下的语句必须<strong>统一缩进</strong>。<br>' +
                '❌ <code>print("hi")</code> 没缩进 → IndentationError<br>' +
                '❌ 一个文件混用 Tab 和空格 → 各种莫名错误<br>' +
                '✅ 全用<strong>4 个空格</strong>，永远别混' },
        { type: 'tip', kind: 'danger', title: '坑 2：死循环',
          body: '<code>while</code> 循环忘了更新循环变量，条件永远为真，浏览器会卡死甚至崩溃。' +
                '<pre>count = 0\nwhile count &lt; 5:\n    print(count)    # 漏了 count += 1</pre>' },
        { type: 'tip', kind: 'danger', title: '坑 3：= 与 == 混用',
          body: '<code>=</code> 是<strong>赋值</strong>，<code>==</code> 才是<strong>比较</strong>。<br>' +
                '❌ <code>if x = 5:</code> → SyntaxError<br>' +
                '✅ <code>if x == 5:</code>' },
        { type: 'tip', kind: 'danger', title: '坑 4：忘记冒号',
          body: '<code>if / elif / else / for / while / def / class</code> 末尾<strong>必须</strong>有 <code>:</code>，漏掉直接 SyntaxError。' },
        { type: 'tip', kind: 'danger', title: '坑 5：多分支顺序错误',
          body: '把宽松条件放前面，会"吞掉"所有更严格的判断。例如：' +
                '<pre>score = 95\nif score &gt;= 60:        # 错：永远命中\n    print("及格")\nelif score &gt;= 90:     # 永远不会到\n    print("优秀")</pre>' },
        { type: 'tip', kind: 'warn', title: '坑 6：缩进决定了代码块的归属',
          body: '同样一段代码，<code>print("world")</code> 缩进与否会得到完全不同的执行路径。养成<strong>看见冒号就缩进、看见 dedent 就回到外层</strong>的好习惯。' },
        { type: 'tip', kind: 'info', title: '实用技巧：pass 占位',
          body: '有时候你想先搭好语法结构再补代码，但 <code>if xxx:</code> 后面不能空着——否则 SyntaxError。这时用 <code>pass</code> 占位即可：' +
                '<pre>if x == 1:\n    print("hello")\nelif x == 2:\n    pass     # 暂时不写\nelse:\n    print("其他")</pre>' }
      ]
    },

    /* ============= 6. 本章小结 ============= */
    {
      id: 'summary',
      title: '3.6 本章小结',
      eyebrow: '第 3 章',
      lead: '回顾本章要点，建立整体知识框架。',
      blocks: [
        { type: 'h3', text: '知识结构' },
        { type: 'cards', items: [
          { icon: '选', title: '选择结构', desc: '单分支 if / 双分支 if-else / 多分支 if-elif-else / 嵌套分支' },
          { icon: '循', title: '循环结构', desc: 'for / while / break & continue / 循环嵌套 / else 子句' },
          { icon: '排', title: '排序算法', desc: '冒泡排序（邻位交换）& 选择排序（每趟选最值）' },
          { icon: '例', title: '综合应用', desc: '完数、最大公约数、级数求和、数字金字塔等' }
        ]},
        { type: 'h3', text: '易错点速查' },
        { type: 'ul', items: [
          '<strong>缩进</strong>必须统一（4 空格），不要混 Tab',
          '<strong>冒号</strong>别忘了，<code>if/for/while/def</code> 后面都要',
          '<code>while</code> 循环一定要<strong>有循环变量更新</strong>',
          '<code>break</code> 结束整个循环，<code>continue</code> 跳过本轮',
          '多分支条件<strong>从严格到宽松</strong>排列',
          '<code>range(a, b)</code> 左闭右开，<strong>不含 b</strong>'
        ]},
      ]
    },

    /* ============= 7. 练习题 ============= */
    {
      id: 'exercises',
      title: '练习题',
      eyebrow: '巩固练习',
      lead: '共 18 道题：选择题、填空题、编程题。做完后可以看到每题的解析。',
      isExercise: true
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
    code: (b) => renderCodeBlock(b),
    sortanim: (b) => renderSortAnim(b),
    gcdanim: (b) => renderGcdAnim(b),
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
    return `
      <div class="code-block" data-code-id="${id}">
        <div class="code-head">
          <span class="code-name">${b.name || 'untitled.py'}</span>
          <div class="code-actions">
            <button class="btn btn-ghost btn-reset" title="恢复原始代码">↺ 重置</button>
            <button class="btn btn-primary btn-run" title="运行这段代码（需要先加载 Python 解释器）">▶ 运行</button>
          </div>
        </div>
        <textarea class="code-textarea" spellcheck="false" rows="${(b.stdCode.split('\n').length + 1)}">${esc(b.stdCode)}</textarea>
        <div class="code-output"></div>
        ${b.expected ? `<div class="expected"><strong>预期输出：</strong>${esc(b.expected)}</div>` : ''}
      </div>`;
  }

  /* =========================================================
   * 4.5 排序算法动画演示（冒泡排序 / 选择排序）
   *     纯 JS 实现，不依赖 Pyodide，可播放 / 暂停 / 单步 / 重置
   * ========================================================= */
  const SA_BAR_MAX = 150;                       // 柱子最大像素高度
  const saAllIdx = (n) => Array.from({ length: n }, (_, i) => i);
  const saFmt = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  // 与动画对应的伪代码（高亮行）
  function saCodeLines(algo, mode) {
    if (algo === 'bubble') {
      const op = mode === 'desc' ? '<' : '>';
      return [
        'for i in range(n - 1):',
        '    for j in range(n - 1 - i):',
        `        if lst[j] ${op} lst[j + 1]:`,
        '            lst[j], lst[j + 1] = lst[j + 1], lst[j]'
      ];
    }
    const V = mode === 'min' ? 'Min' : 'Max';
    const op = mode === 'min' ? '<' : '>';
    return [
      'for i in range(n - 1):',
      `    ${V} = lst[i]`,
      '    k = i',
      '    for j in range(i + 1, n):',
      `        if lst[j] ${op} ${V}: ${V} = lst[j]; k = j`,
      '    if k != i: lst[i], lst[k] = lst[k], lst[i]'
    ];
  }

  // 生成冒泡排序的每一步快照
  function genBubbleSteps(src, mode) {
    const a = src.slice();
    const n = a.length;
    const steps = [];
    let cmp = 0, swap = 0;
    const cmpSym = mode === 'desc' ? '<' : '>';
    // tail(i)：已完成 i 趟后，末尾 i 个位置（下标 n-i ~ n-1）已就位；i=0 时为空
    const tail = (i) => { const s = []; for (let k = n - i; k < n; k++) s.push(k); return s; };
    const word = mode === 'desc' ? '最小' : '最大';

    steps.push({ arr: a.slice(), sorted: [], compare: [], swapPair: [], pivot: [], hl: -1, pass: 0, cmp, swap,
      desc: `**初始状态**：共 ${n} 个元素，需要 ${n - 1} 趟。每趟把未排序区间的${word}值"冒"到末尾。` });

    for (let i = 0; i < n - 1; i++) {
      steps.push({ arr: a.slice(), sorted: tail(i), compare: [], swapPair: [], pivot: [], hl: 0, pass: i + 1, cmp, swap,
        desc: `**第 ${i + 1} 趟开始**：外层 i = ${i}，内层 j 从 0 循环到 ${n - 2 - i}。` });
      for (let j = 0; j < n - 1 - i; j++) {
        cmp++;
        const need = mode === 'desc' ? (a[j] < a[j + 1]) : (a[j] > a[j + 1]);
        steps.push({ arr: a.slice(), sorted: tail(i), compare: [j, j + 1], swapPair: [], pivot: [], hl: 2, pass: i + 1, cmp, swap,
          desc: `比较 **a[${j}]=${a[j]}** 与 **a[${j + 1}]=${a[j + 1]}**：${a[j]} ${cmpSym} ${a[j + 1]} 为 ${need ? '真' : '假'} → ${need ? '顺序错误，需要交换' : '顺序正确，不交换'}。` });
        if (need) {
          const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
          swap++;
          steps.push({ arr: a.slice(), sorted: tail(i), compare: [], swapPair: [j, j + 1], pivot: [], hl: 3, pass: i + 1, cmp, swap,
            desc: `**交换** a[${j}] 与 a[${j + 1}] → [${a.join(', ')}]` });
        }
      }
      steps.push({ arr: a.slice(), sorted: tail(i + 1), compare: [], swapPair: [], pivot: [], hl: 0, pass: i + 1, cmp, swap,
        desc: `**第 ${i + 1} 趟结束**：${word}值 ${a[n - 1 - i]} 已就位（下标 ${n - 1 - i}），未排序区间缩小为 0 ~ ${n - 2 - i}。` });
    }
    steps.push({ arr: a.slice(), sorted: saAllIdx(n), compare: [], swapPair: [], pivot: [], hl: -1, pass: n - 1, cmp, swap,
      desc: `**排序完成**：共比较 ${cmp} 次，交换 ${swap} 次 → [${a.join(', ')}]` });
    return steps;
  }

  // 生成选择排序的每一步快照（mode: max=找最大→降序, min=找最小→升序）
  function genSelectionSteps(src, mode) {
    const a = src.slice();
    const n = a.length;
    const steps = [];
    let cmp = 0, swap = 0;
    const V = mode === 'min' ? 'Min' : 'Max';
    const cmpSym = mode === 'min' ? '<' : '>';
    const word = mode === 'min' ? '最小' : '最大';
    const head = (i) => { const s = []; for (let k = 0; k < i; k++) s.push(k); return s; };

    steps.push({ arr: a.slice(), sorted: [], compare: [], swapPair: [], pivot: [], hl: -1, pass: 0, cmp, swap,
      desc: `**初始状态**：共 ${n} 个元素，需要 ${n - 1} 趟。每趟在未排序区间找${word}值，与这一趟的首位交换。` });

    for (let i = 0; i < n - 1; i++) {
      let best = a[i], k = i;
      steps.push({ arr: a.slice(), sorted: head(i), compare: [], swapPair: [], pivot: [i], hl: 1, pass: i + 1, cmp, swap,
        desc: `**第 ${i + 1} 趟开始**：先假设 a[${i}]=${a[i]} 是${word}值 → ${V} = ${best}，k = ${i}。` });
      for (let j = i + 1; j < n; j++) {
        cmp++;
        const better = mode === 'min' ? (a[j] < best) : (a[j] > best);
        steps.push({ arr: a.slice(), sorted: head(i), compare: [j], swapPair: [], pivot: [k], hl: 4, pass: i + 1, cmp, swap,
          desc: `扫描 **a[${j}]=${a[j]}**：${a[j]} ${cmpSym} ${V}(${best}) 为 ${better ? '真' : '假'} → ${better ? `更新 ${V} = ${a[j]}，k = ${j}` : '不更新'}。` });
        if (better) {
          best = a[j]; k = j;
          steps.push({ arr: a.slice(), sorted: head(i), compare: [], swapPair: [], pivot: [k], hl: 4, pass: i + 1, cmp, swap,
            desc: `**记录新${word}值**：${V} = ${best}，下标 k = ${k}（注意：此时还没交换，只是记住位置）。` });
        }
      }
      if (k !== i) {
        const t = a[i]; a[i] = a[k]; a[k] = t;
        swap++;
        steps.push({ arr: a.slice(), sorted: head(i), compare: [], swapPair: [i, k], pivot: [], hl: 5, pass: i + 1, cmp, swap,
          desc: `**交换**：k(${k}) ≠ i(${i}) → 交换 a[${i}] 与 a[${k}] → [${a.join(', ')}]` });
      } else {
        steps.push({ arr: a.slice(), sorted: head(i), compare: [], swapPair: [], pivot: [i], hl: 5, pass: i + 1, cmp, swap,
          desc: `k(${k}) == i(${i}) → 首位本来就是${word}值，**无需交换**。` });
      }
      steps.push({ arr: a.slice(), sorted: head(i + 1), compare: [], swapPair: [], pivot: [], hl: 0, pass: i + 1, cmp, swap,
        desc: `**第 ${i + 1} 趟结束**：${word}值 ${a[i]} 已放到下标 ${i}，未排序区间缩小为 ${i + 1} ~ ${n - 1}。` });
    }
    steps.push({ arr: a.slice(), sorted: saAllIdx(n), compare: [], swapPair: [], pivot: [], hl: -1, pass: n - 1, cmp, swap,
      desc: `**排序完成**：共比较 ${cmp} 次，交换 ${swap} 次 → [${a.join(', ')}]` });
    return steps;
  }

  let animSeq = 0;
  const animStates = new Map();   // animId -> { algo, data, mode, steps, i, timer, playing }

  function renderSortAnim(b) {
    const id = `anim-${++animSeq}`;
    const modeBtns = b.algo === 'bubble'
      ? `<button class="sa-mode-btn" data-mode-val="asc">升序 ↑</button>
         <button class="sa-mode-btn" data-mode-val="desc">降序 ↓</button>`
      : `<button class="sa-mode-btn" data-mode-val="max">降序 ↓（找最大，同下方代码）</button>
         <button class="sa-mode-btn" data-mode-val="min">升序 ↑（找最小）</button>`;
    return `
      <div class="sort-anim" data-anim-id="${id}" data-algo="${b.algo}" data-mode="${b.mode}" data-data="${b.data.join(',')}">
        <div class="sa-head">
          <div>
            <div class="sa-title">动画演示 · ${esc(b.title || '排序算法')}</div>
            <div class="sa-sub">${esc(b.sub || '')}</div>
          </div>
          <div class="sa-mode">${modeBtns}</div>
        </div>
        <div class="sa-legend">
          <span><i class="lg lg-default"></i>未排序</span>
          <span><i class="lg lg-compare"></i>正在比较</span>
          <span><i class="lg lg-swap"></i>发生交换</span>
          <span><i class="lg lg-pivot"></i>当前最值</span>
          <span><i class="lg lg-sorted"></i>已就位</span>
        </div>
        <div class="sa-stage"><div class="sa-bars"></div></div>
        <div class="sa-controls">
          <button class="btn btn-primary sa-play">▶ 播放</button>
          <button class="btn btn-ghost sa-prev">⏮ 上一步</button>
          <button class="btn btn-ghost sa-next">⏭ 下一步</button>
          <button class="btn btn-ghost sa-reset">↺ 重置</button>
          <label class="sa-speed">速度
            <input type="range" class="sa-speed-input" min="1" max="10" value="6">
          </label>
        </div>
        <div class="sa-progress"><i class="sa-progress-bar"></i></div>
        <div class="sa-desc">点击「播放」自动演示，或用「下一步」手动单步执行。</div>
        <div class="sa-codebox"><div class="sa-code"></div></div>
        <div class="sa-stats">
          <span>比较 <b class="sa-cmp">0</b> 次</span>
          <span>交换 <b class="sa-swap">0</b> 次</span>
          <span>第 <b class="sa-pass">0</b> 趟</span>
          <span class="sa-step-count">步骤 <b class="sa-idx">0</b> / <b class="sa-total">0</b></span>
        </div>
      </div>`;
  }

  function saRenderCode(el, hl) {
    const st = animStates.get(el.dataset.animId);
    const lines = saCodeLines(st.algo, st.mode);
    $('.sa-code', el).innerHTML = lines.map((ln, i) =>
      `<div class="sa-code-line${i === hl ? ' is-active' : ''}"><span class="sa-ln">${i + 1}</span><span>${esc(ln)}</span></div>`
    ).join('');
  }

  function saRender(el) {
    const st = animStates.get(el.dataset.animId);
    const s = st.steps[st.i];
    const maxV = Math.max.apply(null, st.data);
    $('.sa-bars', el).innerHTML = s.arr.map((v, i) => {
      const h = Math.max(10, Math.round(v / maxV * SA_BAR_MAX));
      const cls = ['sa-bar'];
      if (s.sorted && s.sorted.indexOf(i) >= 0) cls.push('is-sorted');
      if (s.pivot && s.pivot.indexOf(i) >= 0) cls.push('is-pivot');
      if (s.compare && s.compare.indexOf(i) >= 0) cls.push('is-compare');
      if (s.swapPair && s.swapPair.indexOf(i) >= 0) cls.push('is-swap');
      return `<div class="${cls.join(' ')}" title="a[${i}] = ${v}">
        <div class="sa-bar-val" style="bottom:${h + 20}px">${v}</div>
        <div class="sa-bar-fill" style="height:${h}px"></div>
        <div class="sa-bar-idx">${i}</div>
      </div>`;
    }).join('');
    $('.sa-desc', el).innerHTML = saFmt(s.desc);
    $('.sa-cmp', el).textContent = s.cmp;
    $('.sa-swap', el).textContent = s.swap;
    $('.sa-pass', el).textContent = s.pass;
    $('.sa-idx', el).textContent = st.i + 1;
    $('.sa-total', el).textContent = st.steps.length;
    const pct = st.steps.length > 1 ? (st.i / (st.steps.length - 1) * 100) : 100;
    $('.sa-progress-bar', el).style.width = pct.toFixed(2) + '%';
    saRenderCode(el, s.hl);
  }

  function saGoto(el, i) {
    const st = animStates.get(el.dataset.animId);
    st.i = Math.max(0, Math.min(st.steps.length - 1, i));
    saRender(el);
  }

  function saPause(el) {
    const st = animStates.get(el.dataset.animId);
    if (st && st.timer) { clearInterval(st.timer); st.timer = null; }
    if (st) st.playing = false;
    const btn = $('.sa-play', el);
    if (btn) btn.innerHTML = '▶ 播放';
  }

  function saStopAll() {
    animStates.forEach((st, id) => {
      if (st.timer) { clearInterval(st.timer); st.timer = null; }
      st.playing = false;
    });
    $$('.sort-anim .sa-play').forEach(b => { b.innerHTML = '▶ 播放'; });
  }

  function saRebuild(el, mode) {
    const st = animStates.get(el.dataset.animId);
    st.mode = mode;
    el.dataset.mode = mode;
    st.steps = st.algo === 'bubble' ? genBubbleSteps(st.data, mode) : genSelectionSteps(st.data, mode);
    st.i = 0;
    $$('.sa-mode-btn', el).forEach(b => b.classList.toggle('is-active', b.dataset.modeVal === mode));
    saRender(el);
  }

  function attachSortAnimEvents(root) {
    $$('.sort-anim', root).forEach(el => {
      const id = el.dataset.animId;
      const st = {
        algo: el.dataset.algo,
        data: el.dataset.data.split(',').map(Number),
        mode: el.dataset.mode,
        steps: [], i: 0, timer: null, playing: false
      };
      animStates.set(id, st);
      saRebuild(el, st.mode);

      const speedInput = $('.sa-speed-input', el);
      const delay = () => Math.round(1300 / Number(speedInput.value || 6));

      const startTimer = () => {
        if (st.timer) clearInterval(st.timer);
        st.timer = setInterval(() => {
          if (st.i >= st.steps.length - 1) { saPause(el); return; }
          saGoto(el, st.i + 1);
        }, delay());
      };

      $('.sa-play', el).addEventListener('click', () => {
        if (st.playing) { saPause(el); return; }
        if (st.i >= st.steps.length - 1) saGoto(el, 0);
        st.playing = true;
        $('.sa-play', el).innerHTML = '⏸ 暂停';
        startTimer();
        saGoto(el, st.i + 1 > st.steps.length - 1 ? st.i : st.i + 1);
      });
      $('.sa-prev', el).addEventListener('click', () => { saPause(el); saGoto(el, st.i - 1); });
      $('.sa-next', el).addEventListener('click', () => { saPause(el); saGoto(el, st.i + 1); });
      $('.sa-reset', el).addEventListener('click', () => { saPause(el); saGoto(el, 0); });
      speedInput.addEventListener('input', () => { if (st.playing) startTimer(); });
      $$('.sa-mode-btn', el).forEach(btn => {
        btn.addEventListener('click', () => { saPause(el); saRebuild(el, btn.dataset.modeVal); });
      });
    });
  }

  /* =========================================================
   * 4.6 辗转相除法动画演示（最大公约数 / 最小公倍数）
   * ========================================================= */
  function gaCodeLines() {
    return [
      'a, b = 12, 18            # 改改试试',
      'if a < b:',
      '    a, b = b, a',
      's = a * b',
      'while a % b != 0:',
      '    a, b = b, (a % b)',
      'else:',
      '    print("最大公约数为: %d" % b)',
      '    print("最小公倍数为: %d" % (s // b))'
    ];
  }

  // 生成辗转相除的每一步快照
  function genGcdSteps(a0, b0) {
    let a = a0, b = b0;
    const steps = [];
    steps.push({ a, b, showR: null, hl: 0, kind: 'init',
      desc: `**初始**：a = ${a0}，b = ${b0}。下面用辗转相除法（欧几里得算法）求它们的最大公约数。` });

    if (a < b) {
      steps.push({ a, b, showR: null, hl: 1, kind: 'compare',
        desc: `判断 **a < b**？${a} < ${b} 为 **真** → 需要交换，保证 a ≥ b（否则第一次取余就会出错）。` });
      const t = a; a = b; b = t;
      steps.push({ a, b, showR: null, hl: 2, kind: 'swap',
        desc: `**交换后**：a = ${a}，b = ${b}。` });
    } else {
      steps.push({ a, b, showR: null, hl: 1, kind: 'compare',
        desc: `判断 **a < b**？${a} < ${b} 为 **假** → 不需要交换，直接进入下一步。` });
    }

    const s = a * b;
    steps.push({ a, b, s, showR: null, hl: 3, kind: 'mul',
      desc: `**先记下原乘积**：s = a × b = ${a} × ${b} = ${s}。两数交换/取余后原值会丢失，最后要用它求最小公倍数。` });

    let round = 0;
    for (;;) {
      round++;
      const q = Math.floor(a / b), r = a % b;
      if (r !== 0) {
        steps.push({ a, b, s, q, r, showR: r, hl: 4, kind: 'divide', round,
          desc: `**第 ${round} 轮**：a % b = ${a} % ${b} = **${r} ≠ 0** → while 条件成立，进入循环体。也就是 ${a} ÷ ${b} = ${q} 余 ${r}。` });
        const na = b, nb = r;
        steps.push({ a: na, b: nb, s, q, r, showR: nb, hl: 5, kind: 'update', round,
          barA: a, barB: b, barNote: '上一轮',
          desc: `**更新**（核心一步）：a ← 原来的 b = ${na}；b ← 刚才的余数 = ${nb}。然后回到 while 重新判断。` });
        a = na; b = nb;
      } else {
        steps.push({ a, b, s, q, r: 0, showR: 0, hl: 4, kind: 'divide', round,
          desc: `**第 ${round} 轮**：a % b = ${a} % ${b} = **0** → while 条件不成立，循环结束，转去执行 else 分支。` });
        break;
      }
    }
    const gcd = b, lcm = s / b;
    steps.push({ a, b, s, gcd, lcm, showR: 0, hl: [7, 8], kind: 'done',
      desc: `**结束**：此时 b = ${gcd} 就是最大公约数；最小公倍数 = s ÷ 最大公约数 = ${s} ÷ ${gcd} = **${lcm}**。` });
    return steps;
  }

  let gcdSeq = 0;
  const gcdStates = new Map();

  function renderGcdAnim(b) {
    const id = `gcd-${++gcdSeq}`;
    return `
      <div class="gcd-anim" data-anim-id="${id}" data-a="${b.a}" data-b="${b.b}">
        <div class="ga-head">
          <div>
            <div class="ga-title">动画演示 · ${esc(b.title || '辗转相除法')}</div>
            <div class="ga-sub">${esc(b.sub || '')}</div>
          </div>
        </div>
        <div class="ga-inputs">
          <label>a = <input class="ga-in-a" type="number" min="1" max="99999" value="${b.a}"></label>
          <label>b = <input class="ga-in-b" type="number" min="1" max="99999" value="${b.b}"></label>
          <button class="btn btn-ghost ga-apply">应用</button>
          <span class="ga-presets">试试：
            <button class="ga-preset" data-a="12" data-b="18">12, 18</button>
            <button class="ga-preset" data-a="36" data-b="24">36, 24</button>
            <button class="ga-preset" data-a="1071" data-b="462">1071, 462</button>
            <button class="ga-preset" data-a="100" data-b="7">100, 7</button>
          </span>
        </div>
        <div class="ga-stage">
          <div class="ga-cards">
            <div class="ga-card is-a"><span class="ga-clabel">a（被除数）</span><span class="ga-cval ga-a">—</span></div>
            <div class="ga-card is-b"><span class="ga-clabel">b（除数 → 最终 GCD）</span><span class="ga-cval ga-b">—</span></div>
            <div class="ga-card is-r"><span class="ga-clabel">余数 a % b</span><span class="ga-cval ga-r">—</span></div>
          </div>
          <div class="ga-barwrap">
            <div class="ga-bar"></div>
            <div class="ga-barlegend"></div>
          </div>
        </div>
        <div class="ga-controls">
          <button class="btn btn-primary ga-play">▶ 播放</button>
          <button class="btn btn-ghost ga-prev">⏮ 上一步</button>
          <button class="btn btn-ghost ga-next">⏭ 下一步</button>
          <button class="btn btn-ghost ga-reset">↺ 重置</button>
          <label class="ga-speed">速度 <input type="range" class="ga-speed-input" min="1" max="10" value="6"></label>
        </div>
        <div class="ga-progress"><i class="ga-progress-bar"></i></div>
        <div class="ga-stats">
          <span>循环轮次 <b class="ga-round">0</b></span>
          <span class="ga-step-count">步骤 <b class="ga-idx">1</b> / <b class="ga-total">1</b></span>
        </div>
        <div class="ga-desc">点击「播放」自动演示，或用「下一步」手动单步执行。</div>
        <div class="ga-codebox"><div class="ga-code"></div></div>
        <div class="ga-trace"></div>
        <div class="ga-result"></div>
      </div>`;
  }

  function gaRenderCode(el, hl) {
    const on = (i) => Array.isArray(hl) ? hl.indexOf(i) >= 0 : i === hl;
    $('.ga-code', el).innerHTML = gaCodeLines().map((ln, i) =>
      `<div class="sa-code-line${on(i) ? ' is-active' : ''}"><span class="sa-ln">${i + 1}</span><span>${esc(ln)}</span></div>`
    ).join('');
  }

  function gaRender(el) {
    const st = gcdStates.get(el.dataset.animId);
    const s = st.steps[st.i];

    $('.ga-a', el).textContent = s.a;
    $('.ga-b', el).textContent = s.b;
    const rCard = $('.ga-r', el).parentNode;
    if (s.showR === null || s.showR === undefined) {
      $('.ga-r', el).textContent = '—';
      rCard.className = 'ga-card is-r';
    } else {
      $('.ga-r', el).textContent = s.showR;
      rCard.className = 'ga-card is-r ' + (s.showR === 0 ? 'is-zero' : 'is-nonzero');
    }

    // 分段条：a = b × q + r（update 步沿用上一轮的分解，避免提前泄露下一轮结果）
    const ba = (s.barA !== undefined) ? s.barA : s.a;
    const bb = (s.barB !== undefined) ? s.barB : s.b;
    const note = s.barNote ? `<span class="ga-barnote">${esc(s.barNote)}</span>` : '';
    const q = Math.floor(ba / bb), r = ba % bb;
    const unit = bb / ba * 100, rW = r / ba * 100;
    const showLabel = unit >= 9 && q <= 12;
    let segs = '';
    for (let i = 0; i < q; i++) {
      segs += `<div class="ga-seg is-q" style="width:${unit.toFixed(3)}%">${showLabel ? bb : ''}</div>`;
    }
    if (r > 0) segs += `<div class="ga-seg is-r" style="width:${rW.toFixed(3)}%">${rW >= 7 ? r : ''}</div>`;
    $('.ga-bar', el).innerHTML = segs || `<div class="ga-seg is-r" style="width:100%">${ba}</div>`;
    if (q === 0) {
      $('.ga-barlegend', el).innerHTML = `
        <span class="ga-lg"><i class="lg lg-r"></i>余数 r = ${r}</span>
        <span class="ga-eq">${ba} &lt; ${bb}，商为 0 → <b>需要先交换 a、b</b></span>`;
    } else if (r > 0) {
      $('.ga-barlegend', el).innerHTML = `${note}
        <span class="ga-lg"><i class="lg lg-default"></i>b = ${bb}${q > 1 ? `（${q} 段）` : ''}</span>
        <span class="ga-lg"><i class="lg lg-r"></i>余数 r = ${r}</span>
        <span class="ga-eq">${ba} = ${bb} × ${q} + ${r}</span>`;
    } else {
      $('.ga-barlegend', el).innerHTML = `${note}
        <span class="ga-lg"><i class="lg lg-default"></i>b = ${bb}${q > 1 ? `（${q} 段）` : ''}</span>
        <span class="ga-eq">${ba} = ${bb} × ${q} + 0 → <b>余数为 0，b 能整除 a</b></span>`;
    }

    // 过程表格
    const rows = st.steps.slice(0, st.i + 1).filter(x => x.kind === 'divide');
    $('.ga-trace', el).innerHTML = rows.length ? `
      <table class="ga-table">
        <thead><tr><th>轮次</th><th>a</th><th>b</th><th>商 a÷b</th><th>余数 a%b</th><th>结果</th></tr></thead>
        <tbody>${rows.map(x => `<tr>
          <td>第 ${x.round} 轮</td><td>${x.a}</td><td>${x.b}</td><td>${x.q}</td>
          <td class="${x.r === 0 ? 'is-zero' : ''}">${x.r}</td>
          <td>${x.r === 0 ? '结束循环 → else' : '继续循环'}</td>
        </tr>`).join('')}</tbody>
      </table>` : '';

    // 结果
    const resEl = $('.ga-result', el);
    if (s.kind === 'done') {
      resEl.className = 'ga-result is-shown';
      resEl.innerHTML = `
        <div class="ga-res-item"><span>最大公约数 GCD</span><b>${s.gcd}</b></div>
        <div class="ga-res-item"><span>最小公倍数 LCM</span><b>${s.lcm}</b></div>
        <div class="ga-res-formula">LCM = a × b ÷ GCD = ${s.s} ÷ ${s.gcd} = ${s.lcm}</div>`;
    } else {
      resEl.className = 'ga-result';
      resEl.innerHTML = '';
    }

    $('.ga-desc', el).innerHTML = saFmt(s.desc);
    $('.ga-round', el).textContent = s.round || 0;
    $('.ga-idx', el).textContent = st.i + 1;
    $('.ga-total', el).textContent = st.steps.length;
    const pct = st.steps.length > 1 ? (st.i / (st.steps.length - 1) * 100) : 100;
    $('.ga-progress-bar', el).style.width = pct.toFixed(2) + '%';
    gaRenderCode(el, s.hl);
  }

  function gaGoto(el, i) {
    const st = gcdStates.get(el.dataset.animId);
    st.i = Math.max(0, Math.min(st.steps.length - 1, i));
    gaRender(el);
  }

  function gaPause(el) {
    const st = gcdStates.get(el.dataset.animId);
    if (st && st.timer) { clearInterval(st.timer); st.timer = null; }
    if (st) st.playing = false;
    const btn = $('.ga-play', el);
    if (btn) btn.innerHTML = '▶ 播放';
  }

  function gaStopAll() {
    gcdStates.forEach(st => {
      if (st.timer) { clearInterval(st.timer); st.timer = null; }
      st.playing = false;
    });
    $$('.gcd-anim .ga-play').forEach(b => { b.innerHTML = '▶ 播放'; });
  }

  function gaRebuild(el, a, b) {
    const st = gcdStates.get(el.dataset.animId);
    st.a = a; st.b = b;
    el.dataset.a = a; el.dataset.b = b;
    st.steps = genGcdSteps(a, b);
    st.i = 0;
    gaRender(el);
  }

  function attachGcdAnimEvents(root) {
    $$('.gcd-anim', root).forEach(el => {
      const id = el.dataset.animId;
      const st = { a: Number(el.dataset.a), b: Number(el.dataset.b), steps: [], i: 0, timer: null, playing: false };
      gcdStates.set(id, st);
      gaRebuild(el, st.a, st.b);

      const speedInput = $('.ga-speed-input', el);
      const delay = () => Math.round(1400 / Number(speedInput.value || 6));
      const startTimer = () => {
        if (st.timer) clearInterval(st.timer);
        st.timer = setInterval(() => {
          if (st.i >= st.steps.length - 1) { gaPause(el); return; }
          gaGoto(el, st.i + 1);
        }, delay());
      };

      $('.ga-play', el).addEventListener('click', () => {
        if (st.playing) { gaPause(el); return; }
        if (st.i >= st.steps.length - 1) gaGoto(el, 0);
        st.playing = true;
        $('.ga-play', el).innerHTML = '⏸ 暂停';
        startTimer();
        gaGoto(el, Math.min(st.i + 1, st.steps.length - 1));
      });
      $('.ga-prev', el).addEventListener('click', () => { gaPause(el); gaGoto(el, st.i - 1); });
      $('.ga-next', el).addEventListener('click', () => { gaPause(el); gaGoto(el, st.i + 1); });
      $('.ga-reset', el).addEventListener('click', () => { gaPause(el); gaGoto(el, 0); });
      speedInput.addEventListener('input', () => { if (st.playing) startTimer(); });

      const applyInputs = () => {
        let a = parseInt($('.ga-in-a', el).value, 10);
        let b = parseInt($('.ga-in-b', el).value, 10);
        if (!(a >= 1)) a = 1;
        if (!(b >= 1)) b = 1;
        if (a > 99999) a = 99999;
        if (b > 99999) b = 99999;
        $('.ga-in-a', el).value = a;
        $('.ga-in-b', el).value = b;
        gaPause(el);
        gaRebuild(el, a, b);
      };
      $('.ga-apply', el).addEventListener('click', applyInputs);
      $$('.ga-preset', el).forEach(btn => {
        btn.addEventListener('click', () => {
          $('.ga-in-a', el).value = btn.dataset.a;
          $('.ga-in-b', el).value = btn.dataset.b;
          applyInputs();
        });
      });
    });
  }

  /* =========================================================
   * 5. 练习题渲染
   * ========================================================= */
  function renderExercises() {
    const ex = window.EXERCISES || [];
    let html = '';
    const counts = { chooser: 0, fill: 0, code: 0 };
    ex.forEach(e => { if (counts[e.type] !== undefined) counts[e.type]++; });

    // 表头
    html += `<div class="tip tip-info">
      <div class="tip-title">练习题说明</div>
      <div>本节共 <b>${ex.length}</b> 道题（选择 ${counts.chooser}、填空 ${counts.fill}、编程 ${counts.code}）。
      提交后会立即显示对错与解析。<b>编程题</b>由浏览器内置的 Python 解释器（Pyodide）自动运行你的代码并比对输出。</div>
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
        // question 含 ___ 占位符，替换为 input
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
        body = `
          <div class="exercise-code">
            <textarea class="code-textarea" data-code-input="${e.id}" spellcheck="false" rows="6">${esc(e.starterCode)}</textarea>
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
   * 6. Pyodide 集成
   *    - 优先尝试 jsdelivr，失败时切换 npmmirror（国内快）
   *    - 不阻塞 UI：遮罩层 pointer-events:none
   *    - 进度通过 topbar 状态条 + 输出区"运行中…"提示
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

  function showPyMask(show) {
    // 兼容旧接口，但 mask 现在已是 pointer-events:none，不再阻挡点击
    const m = $('#py-mask');
    if (m) m.hidden = !show;
  }

  async function tryLoadPyodide() {
    if (typeof window.loadPyodide !== 'function') {
      // 需要先注入 script
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = PY_CDN_LIST[0] + 'pyodide.js';
        s.onload = resolve;
        s.onerror = () => {
          // 尝试备选 CDN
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
    // 依次尝试 CDN 直到成功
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
      .then(p => {
        pyodide = p;
        updatePyStatus('ready', 'Python 已就绪');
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

  /* =========================================================
   * 7. 代码块交互
   * ========================================================= */
  function attachCodeBlockEvents(root) {
    $$('.code-block', root).forEach(block => {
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
        out.innerHTML = '<span class="out-label">▶</span>运行中…  <span style="color:#9ca3af;">（首次需加载 Python 解释器，可能稍慢）</span>';
        try {
          const { stdout, stderr } = await runPythonWithIO(ta.value, '');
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
   * 8. 练习题交互
   * ========================================================= */
  const exerciseState = {};   // exId -> { done, correct, ... }
  const STORAGE_KEY = 'py-ch3-exercises-v1';

  function loadExerciseState() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      Object.assign(exerciseState, data);
    } catch (e) { /* ignore */ }
  }
  function saveExerciseState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(exerciseState)); } catch (e) {}
  }

  function showFeedback(exId, kind, title, body) {
    const fb = $(`[data-feedback="${exId}"]`);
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
    const results = [];
    let allOk = true;
    for (let i = 0; i < ex.tests.length; i++) {
      const t = ex.tests[i];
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
      const inputText = t.input ? `输入: <code>${esc(t.input)}</code>` : '无输入';
      html += `<div style="margin:4px 0;">${sym} 测试 ${i+1}: ${inputText}<br>`;
      if (r.ok) {
        html += `&nbsp;&nbsp;输出: <code>${esc(r.stdout || '(空)')}</code></div>`;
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

    $$('.btn-ex-check', root).forEach(btn => {
      btn.addEventListener('click', () => {
        const exId = btn.dataset.ex;
        const e = ex.find(x => x.id === exId);
        if (!e) return;
        const fb = $(`[data-feedback="${exId}"]`);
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
        const card = btn.closest('.exercise');
        if (e.type === 'chooser') {
          $$('.opt', card).forEach((label, idx) => {
            const input = label.querySelector('input');
            input.disabled = false;
            input.checked = false;
            label.classList.remove('is-correct', 'is-wrong');
          });
        } else if (e.type === 'fill') {
          $$('.fill-input', card).forEach(inp => {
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
        const stEl = card.querySelector('.exercise-state');
        stEl.textContent = '';
        delete exerciseState[exId];
        saveExerciseState();
        updateScore();
      });
    });

    Object.entries(exerciseState).forEach(([exId, st]) => {
      const e = ex.find(x => x.id === exId);
      if (!e) return;
      const ex = document.querySelector(`[data-ex="${exId}"]`);
      if (!ex) return;
      const stEl = ex.querySelector('.exercise-state');
      if (e.type === 'chooser') {
        $$('.opt', ex).forEach((label, idx) => {
          const input = label.querySelector('input');
          input.disabled = true;
          if (idx === e.answer) label.classList.add('is-correct');
          if (idx === st.chosen && !st.correct) label.classList.add('is-wrong');
          if (idx === st.chosen) input.checked = true;
        });
        stEl.textContent = st.correct ? '✅ 已答对' : '❌ 已答错（可重做）';
      } else if (e.type === 'fill') {
        const inputs = $$('.fill-input', ex);
        inputs.forEach((inp, i) => {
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
    const progress = Math.round((Object.keys(exerciseState).length / ex.length) * 100);
    const pill = $('#progress-pill');
    if (pill) {
      const answered = Object.keys(exerciseState).length;
      pill.textContent = `进度 ${answered}/${ex.length}`;
      pill.style.background = answered === ex.length ? 'var(--success)' : 'var(--py-yellow)';
      pill.style.color = answered === ex.length ? '#fff' : 'var(--py-blue-dark)';
    }
    const sec = SECTIONS.find(s => s.id === 'exercises');
    if (sec) {
      const nav = document.querySelector(`.nav-link[data-sec="exercises"]`);
      if (nav) nav.classList.toggle('is-done', progress === 100);
    }
  }

  /* =========================================================
   * 9. 章节导航与渲染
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
    saStopAll();
    gaStopAll();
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
      attachSortAnimEvents(main);
      attachGcdAnimEvents(main);
      if (window.hljs) {
        $$('pre.syntax code, pre code.language-python', main).forEach(b => {
          try { window.hljs.highlightElement(b); } catch (e) {}
        });
      }
    }
    history.replaceState(null, '', '#' + id);
  }

  /* =========================================================
   * 10. 启动
   * ========================================================= */
  function init() {
    loadExerciseState();
    buildNav();

    const initial = location.hash.replace('#', '') || SECTIONS[0].id;
    switchSection(SECTIONS.find(s => s.id === initial) ? initial : SECTIONS[0].id);

    // 异步预加载 Pyodide（不阻塞首屏，不显示遮罩）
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
