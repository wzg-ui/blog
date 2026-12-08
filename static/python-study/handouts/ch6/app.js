/* ============================================================
 * app.js  第6章 Python 函数：内容渲染 + 代码运行 + 流程图 + 练习评分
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
   *    覆盖原 PPT 第 5 章 62 页：字符串基本操作 / 字符串常用方法 /
   *    正则表达式（符号 / re 模块 / 应用）
   * ========================================================= */
const SECTIONS = [
  /* ============= 0. 本章导览 ============= */
  {
    id: 'intro',
    title: '本章导览',
    eyebrow: '第 6 章',
    lead: '函数是 Python 程序的基本组成单位，能把可复用的代码封装起来多次调用。本章依次讲解：函数定义与调用、参数传递方式（值传递/址传递）、四类参数类型、序列解包、lambda 函数、递归函数、生成器函数，以及变量作用域。',
    blocks: [
      { type: 'h2', text: '本章知识地图' },
      { type: 'cards', items: [
        { icon: 'def', title: '函数定义与调用', desc: '用 def 定义函数、缩进写函数体、return 返回值并调用。' },
        { icon: '↔', title: '参数传递方式', desc: '值传递（数字/字符串/元组）与址传递（列表/字典等可变对象）。' },
        { icon: 'λ', title: '参数类型与解包', desc: '位置/关键字/默认/可变长参数，以及 * 与 ** 序列解包。' },
        { icon: '↻', title: 'lambda · 递归 · 生成器', desc: '一行式 lambda、自我调用的递归、yield 生成器。' },
        { icon: '◑', title: '变量作用域', desc: '局部变量与全局变量，global 关键字修改全局变量。' }
      ]},
      { type: 'h2', text: '本页包含的内容' },
      { type: 'ol', items: [
        '<strong>6.1 函数的定义与调用</strong>',
        '<strong>6.2 函数参数的传递方式</strong>：值传递 / 址传递',
        '<strong>6.3 函数参数的类型</strong>：位置 / 关键字 / 默认 / 可变长参数',
        '<strong>6.4 参数传递的序列解包</strong>：* 与 **',
        '<strong>6.5 lambda 函数</strong>',
        '<strong>6.6 递归函数</strong>',
        '<strong>6.7 生成器函数</strong>',
        '<strong>6.8 变量作用域</strong>',
        '<strong>6.9 本章小结</strong> + <strong>练习题</strong>'
      ]}
    ]
  },

  /* ============= 1. 函数的定义与调用 ============= */
  {
    id: 'define',
    title: '6.1 函数的定义与调用',
    eyebrow: '第 6 章',
    lead: '函数是可以被重复调用的代码段；它能提高程序的模块性和代码的复用率。定义函数以 def 开头，调用时写函数名加括号。',
    blocks: [
      { type: 'h2', text: '6.1.1 什么是函数' },
      { type: 'p', html: '函数是构成 Python 程序的基本模块，是<strong>可重复使用的代码段</strong>；使用函数能提高应用的<strong>模块性</strong>和代码的<strong>重复利用率</strong>，一个函数可以多次调用。' },
      { type: 'h2', text: '6.1.2 函数定义' },
      { type: 'syntax', html: 'def 函数名([形式参数列表]):<br>&nbsp;&nbsp;&nbsp;&nbsp;函数体<br>&nbsp;&nbsp;&nbsp;&nbsp;[return [表达式]]' },
      { type: 'tip', kind: 'warn', title: '定义规则（三条）', body:
        '① 以 <code>def</code> 关键词开头，后接函数名和圆括号 <code>()</code>，以<strong>冒号</strong>结尾；函数体语句<strong>必须缩进</strong>。<br>' +
        '② 圆括号内是<strong>形参</strong>，没有形参时圆括号也不能省略；形参<strong>不需要声明类型</strong>。<br>' +
        '③ <code>return [表达式]</code> 选择性地返回一个值；不带表达式的 return 相当于返回 <code>None</code>。' },
      { type: 'code', name: 'func_hello.py', stdCode:
`def inputmge():
    print("Hello world!")
inputmge()       # 调用函数`, expected: 'Hello world!' },
      { type: 'h2', text: '6.1.3 函数调用' },
      { type: 'p', html: '调用格式为 <code>函数名([实际参数表])</code>，圆括号中的参数称为<strong>实参</strong>；无实参时圆括号同样不能省略。' },
      { type: 'code', name: 'func_average.py', stdCode:
`def average(m, n):
    s = 0
    for i in range(m, n + 1):
        s = s + i
    return s / (n - m + 1)
print(average(1, 10))
print(average(20, 100))
print(average(50, 150))`, expected: '5.5\n60.0\n100.0' },
      { type: 'tip', kind: 'success', title: '思考', body: 'average(1,10) 计算 1~10 的平均值得到 5.5；average(20,100) 得 60.0；average(50,150) 得 100.0。试着把 <code>range(m, n+1)</code> 改成 <code>range(m, n)</code>，结果会变成多少？' }
    ]
  },

  /* ============= 2. 参数传递方式 ============= */
  {
    id: 'passing',
    title: '6.2 函数参数的传递方式',
    eyebrow: '第 6 章',
    lead: '函数调用通常有"值传递"和"址传递"两种方式，区别在于形参和实参是否共用同一块内存。',
    blocks: [
      { type: 'h2', text: '6.2.1 值传递方式' },
      { type: 'p', html: '值传递：调用时为形参分配与实参<strong>不同</strong>的内存单元，把实参的值<strong>复制</strong>给形参。函数体内形参的改变<strong>不影响</strong>实参。适合值传递的实参一般是<strong>数字、字符串或元组</strong>等不可变对象。' },
      { type: 'code', name: 'pass_by_value.py', stdCode:
`def exchange(x, y):
    x, y = y, x
    print("x={},y={}".format(x, y))
a, b = eval(input("请输入两个数："))
exchange(a, b)
print("a={},b={}".format(a, b))`,
        stdin: '3, 8', expected: '请输入两个数：x=8,y=3\na=3,b=8' },
      { type: 'tip', kind: 'warn', title: '为什么 a、b 没交换？', body: 'exchange 里交换的是形参 <code>x、y</code> 的副本，<strong>外面的实参 a、b 完全没动</strong>。这就是"值传递"——函数内改形参，调用方看不出变化。' },
      { type: 'h2', text: '6.2.2 址传递方式' },
      { type: 'p', html: '址传递：把实参的<strong>地址</strong>传给形参，形参和实参<strong>占用同一段内存</strong>。函数体内形参的改变<strong>直接作用到实参</strong>。这就要求实参是<strong>可变对象</strong>（一般是列表、字典等）。' },
      { type: 'code', name: 'pass_by_ref.py', stdCode:
`def change(lst):
    lst.pop()
    print("形参为：{0},实参为：{1}".format(lst, lst1))
lst1 = [1, 2, 3, 4]
change(lst1)`, expected: '形参为：[1, 2, 3],实参为：[1, 2, 3]' },
      { type: 'tip', kind: 'danger', title: '注意', body: 'change 里 <code>lst.pop()</code> 删掉了最后一个元素，因为形参 lst 和实参 lst1 指向<strong>同一个列表</strong>，所以打印的"形参"和"实参"都变成了 [1, 2, 3]。调用后原列表 lst1 也被改了！' }
    ]
  },

  /* ============= 3. 函数参数的类型 ============= */
  {
    id: 'paramtypes',
    title: '6.3 函数参数的类型',
    eyebrow: '第 6 章',
    lead: '函数参数的类型分为：位置参数、关键字参数、默认参数、不定长参数。',
    blocks: [
      { type: 'h2', text: '6.3.1 位置参数' },
      { type: 'p', html: '实参与形参个数完全相同，<strong>按位置、按顺序</strong>传递，要求实参和形参的数量、位置一一对应。' },
      { type: 'code', name: 'param_pos.py', stdCode:
`def ave(a, b):
    print('参数按顺序传递后:a={0},b={1}'.format(a, b))
    return (a + b) / 2
print(ave(4, 6))`, expected: '参数按顺序传递后:a=4,b=6\n5.0' },
      { type: 'h2', text: '6.3.2 关键字参数' },
      { type: 'p', html: '调用函数时用 <code>键=值</code> 显式指定给哪个形参传参，<strong>实参顺序可以和形参不一致</strong>。关键字参数必须<strong>跟在位置参数后面</strong>。' },
      { type: 'code', name: 'param_kw1.py', stdCode:
`def ave(a, b):
    print('参数传递后:a={0},b={1}'.format(a, b))
    return (a + b) / 2
print(ave(b=6, a=4))`, expected: '参数传递后:a=4,b=6\n5.0' },
      { type: 'code', name: 'param_kw2.py', stdCode:
`def ave(c, a, b):
    print('参数传递后:a={0},b={1}'.format(a, b))
    return (a + b) / 3
print(ave(5, b=6, a=4))`, expected: '参数传递后:a=4,b=6\n3.3333333333333335' },
      { type: 'h2', text: '6.3.3 默认参数' },
      { type: 'p', html: '定义函数时给某个参数指定<strong>默认值</strong>，调用时若没传该参数就用默认值。' },
      { type: 'tip', kind: 'info', title: '默认参数 vs 关键字参数', body: '① 关键字参数是<strong>调用时</strong>用 key=value 传值；默认参数是<strong>定义时</strong>就给出默认值。<br>② 默认值应设为<strong>不可变类型</strong>。<br>③ 默认参数必须在位置参数之后，出现在形参表<strong>最右端</strong>。' },
      { type: 'code', name: 'param_default.py', stdCode:
`def ave(a, b, c=3):
    print('参数传递后:a={0},b={1},c={2}'.format(a, b, c))
    return '{:.2f}'.format((a + b + c) / 3)
print(ave(4, 6, 5))
print(ave(4, 6))`, expected: '参数传递后:a=4,b=6,c=5\n5.00\n参数传递后:a=4,b=6,c=3\n4.33' },
      { type: 'h2', text: '6.3.4 可变长度参数' },
      { type: 'p', html: '可变长度参数指一个形参能接收<strong>数量可变</strong>的实参，分两种：' },
      { type: 'code', name: 'param_args.py', stdCode:
`# (1) 可变长度的位置参数：*args 把多余位置实参收到一个元组
def ave(a, b, c=3, *args):
    print('a={0},b={1},c={2},args={3}'.format(a, b, c, args))
    return '{:.2f}'.format((a + b + c + sum(args)) / (3 + len(args)))
print(ave(4, 5, 6, 7, 8, 9))`, expected: 'a=4,b=5,c=6,args=(7, 8, 9)\n6.50' },
      { type: 'code', name: 'param_kwargs.py', stdCode:
`# (2) 可变长度的关键字参数：**kwargs 把多余关键字实参收到一个字典
def ave(a, b, **kwargs):
    print('a={0},b={1},kwargs={2}'.format(a, b, kwargs))
    kwargs = dict(zip(kwargs.values(), kwargs.keys()))
    return '{:.2f}'.format((a + b + sum(kwargs)) / (2 + len(kwargs)))
print(ave(4, b=5, c=6, d=7))`, expected: "a=4,b=5,kwargs={'c': 6, 'd': 7}\n5.50" }
    ]
  },

  /* ============= 4. 参数传递的序列解包 ============= */
  {
    id: 'unpack',
    title: '6.4 参数传递的序列解包',
    eyebrow: '第 6 章',
    lead: '当函数有多个位置形参时，可以用列表、元组、集合、字典或可迭代对象作为实参，并在实参名前加 *，由解释器自动"解包"成多个单独的值传进去。',
    blocks: [
      { type: 'p', html: '实参前加一个星号 <code>*</code>：把列表 / 元组 / 集合 / 字典（解包<strong>键</strong>）/ map / range 等可迭代对象中的元素，分别传给多个单变量形参。' },
      { type: 'code', name: 'unpack_star.py', stdCode:
`def ave(a, b, c):
    print('a={0},b={1},c={2}'.format(a, b, c))
    return '{:.2f}'.format((a + b + c) / 3)
lst = [1, 2, 3]
print(ave(*lst))               # 对列表进行解包
dct = {1: 'one', 2: 'two', 3: 'three'}
print(ave(*dct))               # 对字典的键进行解包
dct = {'one': 1, 'two': 2, 'three': 3}
print(ave(*dct.values()))      # 对字典的值进行解包
mp = map(int, ['1', '2', '3'])  # 对 map 对象进行解包
print(ave(*mp))
rg = range(1, 4)
print(ave(*rg))               # 对 range 对象进行解包`, expected: 'a=1,b=2,c=3\n2.00\na=1,b=2,c=3\n2.00\na=1,b=2,c=3\n2.00\na=1,b=2,c=3\n2.00\na=1,b=2,c=3\n2.00' },
      { type: 'p', html: '实参前加<strong>两个</strong>星号 <code>**</code>：针对<strong>字典的值</strong>进行解包，字典的<strong>键要与形参名一致</strong>，否则会报错。' },
      { type: 'code', name: 'unpack_dstar.py', stdCode:
`def ave(a, b, c):
    print('a={0},b={1},c={2}'.format(a, b, c))
    return '{:.2f}'.format((a + b + c) / 3)
dct = {'a': 1, 'b': 2, 'c': 3}
print(ave(**dct))   # 对字典进行解包，注意键与形参一致`, expected: 'a=1,b=2,c=3\n2.00' },
      { type: 'tip', kind: 'warn', title: '易错点', body: '<code>*dct</code> 解包的是<strong>键</strong>（如 {1:..,2:..,3:..} 得到 1,2,3），<code>*dct.values()</code> 解包的是<strong>值</strong>；而 <code>**dct</code> 要求键名等于形参名，把"值"赋给对应形参。' }
    ]
  },

  /* ============= 5. lambda 函数 ============= */
  {
    id: 'lambda',
    title: '6.5 lambda 函数',
    eyebrow: '第 6 章',
    lead: 'lambda 用来定义简单、能在一行内表示的函数，没有 def 语句，且只能包含一个表达式（不允许选择、循环等结构）。',
    blocks: [
      { type: 'p', html: '<strong>函数名 = lambda 参数列表 : 表达式</strong>。其中参数列表可以是单个或多个参数，表达式即函数要做的操作。' },
      { type: 'code', name: 'lambda_basic.py', stdCode:
`ave = lambda x, y: (x + y) / 2   # 求两个数的平均值
print(ave(3, 5))`, expected: '4.0' },
      { type: 'p', html: 'lambda 常用于 <code>sorted()</code>、<code>max()</code>、<code>min()</code> 的 <code>key</code> 参数，以及 <code>filter()</code>、<code>reduce()</code> 的筛选/运算条件。' },
      { type: 'code', name: 'lambda_sort.py', stdCode:
`lst = ['15', '7', '26', '39']
# 按各位数字之和升序排序
print(sorted(lst, key=lambda s: sum(map(int, s))))
# 输出字符串长度最小的元素
print(min(lst, key=lambda s: len(s)))`, expected: "['15', '7', '26', '39']\n7" },
      { type: 'code', name: 'lambda_filter.py', stdCode:
`lst = ['15', '7', '26', '39']
# 筛选出长度 >= 2 的元素
print(list(filter(lambda s: len(s) >= 2, lst)))
# 列表中所有数字累乘
lst2 = [1, 2, 3, 4]
from functools import reduce
print(reduce(lambda a, b: a * b, lst2))`, expected: "['15', '26', '39']\n24" }
    ]
  },

  /* ============= 6. 递归函数 ============= */
  {
    id: 'recursion',
    title: '6.6 递归函数',
    eyebrow: '第 6 章',
    lead: '函数在定义时直接或间接调用自身，就是递归函数。递归要有"终止条件"，否则会无限递归。',
    blocks: [
      { type: 'p', html: '例：用递归实现非负整数的阶乘 <code>n! = n × (n-1)!</code>（当 n=0 时结果为 1）。' },
      { type: 'code', name: 'rec_fact.py', stdCode:
`def f(n):
    if n == 0:
        return 1
    else:
        return f(n - 1) * n   # 递归调用
n = eval(input("输入一个整数:"))
print("{}!={}".format(n, f(n)))`, stdin: '5', expected: '输入一个整数:5!=120' },
      { type: 'p', html: '例：递归求 Fibonacci 数列（原 PPT 用 random 生成个数，这里固定为 7 项以便演示）。规则：f(1)=1, f(2)=1, f(n)=f(n-1)+f(n-2)。' },
      { type: 'code', name: 'rec_fib.py', stdCode:
`def fib(n):
    if n == 1 or n == 2:
        f = 1
    else:
        f = fib(n - 1) + fib(n - 2)
    return f
n = 7   # 固定个数便于演示（原 PPT 用 random.randint(5, 10)）
print(n)
for i in range(1, n + 1):
    print("%d" % (fib(i)), end=' ')`, expected: '7\n1 1 2 3 5 8 13 ' },
      { type: 'p', html: '例：<strong>汉诺塔（Hanoi）</strong>问题。有 A、B、C 三根柱子，A 柱上叠放着 n 个盘子（从下到上由大到小）。每次只能移动一个盘子，且任何时候大盘子都不能压在小盘子上面；目标把所有盘子从 A 移到 C（可借助 B）。<br>递归思路：把"把 n 个盘子从 A 经 B 移到 C"分解为三步——① 把上面 n−1 个盘子从 A 经 C 移到 B；② 把最底下最大的盘子从 A 直接移到 C；③ 把那 n−1 个盘子从 B 经 A 移到 C。n=1 时直接移动，这就是<strong>终止条件</strong>。' },
      { type: 'code', name: 'rec_hanoi.py', stdCode:
`def hanoi(n, a, b, c):
    if n == 1:
        print(a, '-->', c)
    else:
        hanoi(n - 1, a, c, b)   # 把 n-1 个盘子从 A 经 C 移到 B
        print(a, '-->', c)       # 移动最大盘子 A -> C
        hanoi(n - 1, b, a, c)   # 把 n-1 个盘子从 B 经 A 移到 C
hanoi(3, 'A', 'B', 'C')`, expected: "A --> C\nA --> B\nC --> B\nA --> C\nB --> A\nB --> C\nA --> C" },
      { type: 'tip', kind: 'info', title: '为什么这样能行？', body: '汉诺塔的精妙在于"大事化小"：移动 n 个盘子的步骤，依赖移动 n−1 个盘子的步骤，而后者又依赖移动 n−2 个…… 直到 n=1 这个一眼就能看出的最简情况。三个参数的含义是 <code>hanoi(数量, 起点柱, 中转柱, 目标柱)</code>——注意每次调用时三根柱子的角色会交换。试着把 <code>hanoi(3, ...)</code> 改成 <code>hanoi(4, ...)</code>，观察步数从 7 增加到 15（规律是 2ⁿ−1 步）。' },
      { type: 'hanoi', title: '动画演示 · 汉诺塔递归搬盘子', sub: '默认 3 个盘子，共 7 步。在上方输入框里改 n（1~10）再点“生成动画”即可重新生成盘数与步数。对照上面的代码看递归如何“大事化小”：每一步都是同一个 hanoi 函数的自我调用，只是柱子角色在互换。' }
    ]
  },

  /* ============= 7. 生成器函数 ============= */
  {
    id: 'generator',
    title: '6.7 生成器函数',
    eyebrow: '第 6 章',
    lead: '生成器函数也用 def 定义，但用 yield 取代 return；它返回的不是单个值，而是一个"生成器对象"，要用 for 循环遍历。',
    blocks: [
      { type: 'tip', kind: 'info', title: '生成器 vs 普通函数', body: '① 生成器用 <code>yield</code> 返回数据，普通函数用 <code>return</code>。<br>② 普通函数可返回任意类型；生成器执行后返回的是<strong>生成器对象</strong>，不能直接 print，需 for 遍历。' },
      { type: 'p', html: '例：生成器版 Fibonacci（固定输出 7 项演示）。' },
      { type: 'code', name: 'gen_fib.py', stdCode:
`def fib(n):
    a, b = 0, 1
    for i in range(1, n + 1):
        yield b
        a, b = b, a + b
n = 7   # 固定个数便于演示
print(n)
for i in fib(n):
    print("%d" % i, end=' ')`, expected: '7\n1 1 2 3 5 8 13 ' },
      { type: 'p', html: '例：生成器计算 n 的阶乘（固定 n=5 演示）。' },
      { type: 'code', name: 'gen_fact.py', stdCode:
`def f(n):
    t = 1
    for i in range(1, n + 1):
        t = t * i
    yield t
n = 5
print(n)
for i in f(n):
    print("%d!=%d" % (n, i), end=' ')`, expected: '5\n5!=120 ' },
      { type: 'p', html: '例：用生成器输出 [1,20] 的偶数；以及等价的生成器表达式（原 PPT 此处 end 引号有误，已修正）。' },
      { type: 'code', name: 'gen_even.py', stdCode:
`def even(n):
    for i in range(1, n + 1):
        if i % 2 == 0:
            yield i
for i in even(20):
    print("%d" % i, end=' ')
print()
# 生成器表达式（更简洁）
even2 = (i for i in range(1, 21) if i % 2 == 0)
for i in even2:
    print("%d" % i, end=' ')`, expected: '2 4 6 8 10 12 14 16 18 20 \n2 4 6 8 10 12 14 16 18 20 ' }
    ]
  },

  /* ============= 8. 变量作用域 ============= */
  {
    id: 'scope',
    title: '6.8 变量作用域',
    eyebrow: '第 6 章',
    lead: '变量可分为全局变量和局部变量；"作用域"指变量起作用的代码范围，从定义位置开始，定义之前访问会报错。',
    blocks: [
      { type: 'p', html: '<strong>局部变量</strong>：定义在函数内部，作用域仅在函数内，函数结束即被删除、不可再访问。<br><strong>全局变量</strong>：定义在所有函数外部，程序全程有效；当函数内未特别声明同名局部变量时，全局变量起作用。' },
      { type: 'h2', text: '6.8.1 局部变量与全局变量' },
      { type: 'code', name: 'scope_local.py', stdCode:
`x, y = [1, 2]      # x,y是全局变量，序列解包后x=1,y=2
def func():
    x, y = [4, 5]     # x,y是局部变量，作用域仅在函数内部
    print("函数内部：x={},y={}".format(x, y))
func()
print("函数外部：x={},y={}".format(x, y))`, expected: '函数内部：x=4,y=5\n函数外部：x=1,y=2' },
      { type: 'h2', text: '6.8.2 global 关键字' },
      { type: 'p', html: '要在函数内部<strong>给全局变量赋值</strong>，必须用 <code>global</code> 声明，否则会被当成局部变量。' },
      { type: 'code', name: 'scope_global.py', stdCode:
`x, y = [1, 2]         # x,y是全局变量
def func():
    global x
    x, y = [4, 5]     # x是全局变量,y是局部变量
    print("函数内部：x={},y={}".format(x, y))
print("函数外部：x={},y={}".format(x, y))  # 函数调用前
func()
print("函数外部：x={},y={}".format(x, y))  # 函数调用后`, expected: '函数外部：x=1,y=2\n函数内部：x=4,y=5\n函数外部：x=4,y=2' }
    ]
  },

  /* ============= 9. 本章小结 ============= */
  {
    id: 'summary',
    title: '6.9 本章小结',
    eyebrow: '第 6 章',
    lead: '本章系统学习了 Python 函数的核心知识点。',
    blocks: [
      { type: 'h2', text: '本章要点' },
      { type: 'ol', items: [
        '<strong>用户自定义函数</strong>：用 <code>def</code> 定义、缩进写函数体、<code>return</code> 返回值后调用',
        '<strong>参数传递方式</strong>：值传递（不可变对象，形参改了实参不变）/ 址传递（可变对象，形参改了实参跟着变）',
        '<strong>参数类型</strong>：位置参数、关键字参数、默认参数、可变长参数（*args / **kwargs）',
        '<strong>序列解包</strong>：实参前加 * 解包元素、加 ** 解包字典（键要匹配形参名）',
        '<strong>lambda 函数</strong>：一行式匿名函数，常用于 key / filter / reduce',
        '<strong>递归函数</strong>：函数自我调用，务必有终止条件',
        '<strong>生成器函数</strong>：用 <code>yield</code> 返回，得到生成器对象，用 for 遍历',
        '<strong>变量作用域</strong>：局部变量 vs 全局变量；函数内改全局变量要用 <code>global</code>'
      ]},
    ]
  },

  /* ============= 10. 练习题 ============= */
  {
    id: 'exercises',
    title: '练习题',
    eyebrow: '第 6 章',
    lead: '共 17 题：8 道选择题、4 道填空题、5 道编程题（每题配流程图）。做对会自动记录进度，刷新页面不丢失。',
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
    table: (b) => {
      const head = b.head.map(h => `<th>${h}</th>`).join('');
      const rows = b.rows.map(r =>
        `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    },
    code: (b) => renderCodeBlock(b),
    flow: (b) => renderFlow(b),
    hanoi: (b) => renderHanoiAnim(b),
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
    return `
      <div class="code-block" data-code-id="${id}"${stdinAttr}>
        <div class="code-head">
          <span class="code-name">${b.name || 'untitled.py'}</span>
          <div class="code-actions">
            <button class="btn btn-ghost btn-reset" title="恢复原始代码">↺ 重置</button>
            <button class="btn btn-primary btn-run" title="运行这段代码">▶ 运行</button>
          </div>
        </div>
        <textarea class="code-textarea" spellcheck="false" rows="${(b.stdCode.split('\n').length + 1)}">${esc(b.stdCode)}</textarea>
        <div class="code-output"></div>
        ${b.expected ? `<div class="expected"><strong>预期输出：</strong>${esc(b.expected)}</div>` : ''}
      </div>`;
  }

  /* =========================================================
   * 4b. 流程图组件（可折叠）
   *    b.svg 为内联 SVG 字符串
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

  /** 绑定流程图折叠事件 */
  function attachFlowEvents(root) {
    $$('.flow-wrap', root).forEach(wrap => {
      const head = $('.flow-head', wrap);
      const toggle = $('.flow-toggle', wrap);
      head.addEventListener('click', () => {
        const collapsed = wrap.classList.toggle('is-collapsed');
        if (toggle) {
          toggle.innerHTML = `<span class="flow-arrow">▼</span> 点击${collapsed ? '展开' : '收起'}`;
        }
      });
    });
  }

  /* =========================================================
   * 4c. 汉诺塔 递归搬盘子 动画演示（.hanoi-anim）
   *     基于 copyanim 的“播放 / 单步 / 重置 / 调速”框架，
   *     但盘子用 requestAnimationFrame 真实地在柱子间平移、抬升、落下。
   * ========================================================= */
  let hkSeq = 0;
  const hkStates = new Map();   // hkId -> state

  const HK = {
    vbW: 700, vbH: 440,
    pegX: { A: 130, B: 350, C: 570 },
    baseY: 360,        // 地面/底座上沿 y
    rodTop: 70,        // 柱子顶端 y
    diskH: 26,
    minW: 46, maxW: 140,
    travelY: 40,       // 搬运时盘子抬升到的高度（柱子顶端之上）
    palette: ['#ff8787', '#ffd43b', '#69db7c', '#4dabf7', '#b197fc', '#ffa94d']
  };

  function hkDiskWidth(size, n) {
    if (n <= 1) return HK.maxW;
    return HK.minW + (size - 1) * ((HK.maxW - HK.minW) / (n - 1));
  }
  function hkLevelY(level) {        // level 0 = 最底层
    return HK.baseY - level * HK.diskH - HK.diskH / 2;
  }
  function hkDiskEl(size, n) {
    const w = hkDiskWidth(size, n);
    const color = HK.palette[(size - 1) % HK.palette.length];
    return `<g class="hk-disk" data-size="${size}">
      <rect x="${-w / 2}" y="${-HK.diskH / 2}" width="${w}" height="${HK.diskH}" rx="6" fill="${color}" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>
      <text x="0" y="5" text-anchor="middle" class="hk-disk-num">${size}</text>
    </g>`;
  }
  function hkSetDisk(el, x, y) { el.setAttribute('transform', `translate(${x}, ${y})`); }

  // 与 rec_hanoi.py 完全一致的递归，生成 [from, to] 移动序列
  function hkGenMoves(n, a, b, c, out) {
    if (n === 1) { out.push([a, c]); return; }
    hkGenMoves(n - 1, a, c, b, out);
    out.push([a, c]);
    hkGenMoves(n - 1, b, a, c, out);
  }

  function renderHanoiAnim(b) {
    const id = `hanoi-${++hkSeq}`;
    const n = b.n || 3;
    const disks = Array.from({ length: n }, (_, i) => hkDiskEl(i + 1, n)).join('');
    const label = (p, x) => `<text class="hk-peg-label" x="${x}" y="${HK.baseY + 34}" text-anchor="middle">${p}</text>`;
    return `
      <div class="hanoi-anim" data-hk-id="${id}">
        <div class="hk-head">
          <div class="hk-title">${esc(b.title || '汉诺塔动画演示')}</div>
          <div class="hk-sub">${esc(b.sub || '')}</div>
        </div>
        <div class="hk-setup">
          <label class="hk-n-label">盘子数 n：<input type="number" class="hk-n-input" min="1" max="10" step="1" value="${n}"></label>
          <button class="btn btn-primary hk-build">↻ 生成动画</button>
          <span class="hk-formula">共 <b class="hk-total-steps">${Math.pow(2, n) - 1}</b> 步（2ⁿ − 1）</span>
        </div>
        <div class="hk-stage">
          <svg class="hk-svg" viewBox="0 0 ${HK.vbW} ${HK.vbH}" width="100%" style="max-width:720px;height:auto;display:block;margin:0 auto;">
            <rect class="hk-ground" x="20" y="${HK.baseY}" width="${HK.vbW - 40}" height="14" rx="4"/>
            ${['A', 'B', 'C'].map(p => `<rect class="hk-rod" x="${HK.pegX[p] - 5}" y="${HK.rodTop}" width="10" height="${HK.baseY - HK.rodTop}" rx="4"/>`).join('')}
            ${label('A', HK.pegX.A)}${label('B', HK.pegX.B)}${label('C', HK.pegX.C)}
            <g class="hk-disks">${disks}</g>
          </svg>
        </div>
        <div class="hk-step-title"></div>
        <div class="hk-movelog"></div>
        <div class="hk-controls">
          <button class="btn btn-primary hk-play">▶ 播放</button>
          <button class="btn btn-ghost hk-prev">⏮ 上一步</button>
          <button class="btn btn-ghost hk-next">⏭ 下一步</button>
          <button class="btn btn-ghost hk-reset">↺ 重置</button>
          <label class="hk-speed">速度 <input type="range" class="hk-speed-input" min="1" max="10" value="6"></label>
        </div>
        <div class="hk-progress"><i class="hk-progress-bar"></i></div>
        <div class="hk-desc"></div>
        <div class="hk-step-count">步骤 <b class="hk-idx">0</b> / <b class="hk-total">7</b></div>
      </div>`;
  }

  function hkSnap(st) {
    ['A', 'B', 'C'].forEach(p => {
      st.pegs[p].forEach((size, level) => {
        const disk = st.diskEls[size];
        disk.classList.remove('is-moving');
        hkSetDisk(disk, HK.pegX[p], hkLevelY(level));
      });
    });
  }

  function hkUpdateText(el, st) {
    let title, desc;
    if (st.step === 0) {
      title = '初始状态';
      desc = `A 柱上叠着 ${st.n} 个盘子（从下到上由大到小）。目标是把整摞搬到 C 柱，可借助 B 柱；规则：每次只移动一个盘子，且大盘子永远不能压在小盘子上面。`;
    } else {
      const [from, to] = st.moves[st.step - 1];
      const size = st.pegs[to].length ? st.pegs[to][st.pegs[to].length - 1] : '?';
      title = `第 ${st.step} 步：${from} 柱 → ${to} 柱`;
      desc = `把 ${from} 柱最上面的 <b>${size}</b> 号盘子移到 ${to} 柱。只有当 ${to} 柱为空、或它顶端盘子比 ${size} 号更大时这一步才合法——递归正是靠这条规则保证每一步都安全。`;
    }
    $('.hk-step-title', el).innerHTML = title;
    $('.hk-desc', el).innerHTML = desc;
    $('.hk-idx', el).textContent = st.step;
    $('.hk-total', el).textContent = st.moves.length;
    const totalSteps = $('.hk-total-steps', el);
    if (totalSteps) totalSteps.textContent = st.moves.length;
    const pct = st.moves.length ? (st.step / st.moves.length * 100) : 100;
    $('.hk-progress-bar', el).style.width = pct.toFixed(1) + '%';
    $('.hk-movelog', el).innerHTML = st.moves.map((m, i) => {
      const cls = i < st.step ? 'done' : (i === st.step ? 'current' : '');
      return `<span class="hk-move ${cls}">${i + 1}. ${m[0]}→${m[1]}</span>`;
    }).join('');
  }

  function hkTween(el, size, srcPos, destPos, dur) {
    const st = hkStates.get(el.dataset.hkId);
    const disk = st.diskEls[size];
    disk.classList.add('is-moving');
    const t0 = performance.now();
    const travelY = HK.travelY;
    if (st.rafId) cancelAnimationFrame(st.rafId);
    function frame(now) {
      if (!hkStates.get(el.dataset.hkId)) return;
      const t = Math.min(1, (now - t0) / dur);
      let x, y;
      if (t < 0.35) { const k = t / 0.35; x = srcPos.x; y = srcPos.y + (travelY - srcPos.y) * k; }
      else if (t < 0.65) { const k = (t - 0.35) / 0.30; x = srcPos.x + (destPos.x - srcPos.x) * k; y = travelY; }
      else { const k = (t - 0.65) / 0.35; x = destPos.x; y = travelY + (destPos.y - travelY) * k; }
      hkSetDisk(disk, x, y);
      if (t < 1) st.rafId = requestAnimationFrame(frame);
      else { disk.classList.remove('is-moving'); st.rafId = null; hkSnap(st); }
    }
    st.rafId = requestAnimationFrame(frame);
  }

  function hkStepFwd(el, animDur) {
    const st = hkStates.get(el.dataset.hkId);
    if (st.step >= st.moves.length) return;
    const [from, to] = st.moves[st.step];
    const size = st.pegs[from][st.pegs[from].length - 1];
    const srcPos = { x: HK.pegX[from], y: hkLevelY(st.pegs[from].length - 1) };
    st.pegs[from].pop();
    st.pegs[to].push(size);
    st.step++;
    hkUpdateText(el, st);
    hkSetDisk(st.diskEls[size], srcPos.x, srcPos.y);
    const destPos = { x: HK.pegX[to], y: hkLevelY(st.pegs[to].length - 1) };
    hkTween(el, size, srcPos, destPos, animDur());
  }

  function hkStepBack(el, animDur) {
    const st = hkStates.get(el.dataset.hkId);
    if (st.step <= 0) return;
    const [from, to] = st.moves[st.step - 1];
    const size = st.pegs[to][st.pegs[to].length - 1];
    const srcPos = { x: HK.pegX[to], y: hkLevelY(st.pegs[to].length - 1) };
    st.pegs[to].pop();
    st.pegs[from].push(size);
    st.step--;
    hkUpdateText(el, st);
    hkSetDisk(st.diskEls[size], srcPos.x, srcPos.y);
    const destPos = { x: HK.pegX[from], y: hkLevelY(st.pegs[from].length - 1) };
    hkTween(el, size, srcPos, destPos, animDur());
  }

  function hkReset(el) {
    const st = hkStates.get(el.dataset.hkId);
    if (st.rafId) { cancelAnimationFrame(st.rafId); st.rafId = null; }
    st.step = 0;
    st.pegs = { A: [], B: [], C: [] };
    for (let s = st.n; s >= 1; s--) st.pegs.A.push(s);
    hkSnap(st);
    hkUpdateText(el, st);
  }

  function hkPause(el) {
    const st = hkStates.get(el.dataset.hkId);
    if (st.timer) { clearTimeout(st.timer); st.timer = null; }
    st.playing = false;
    const btn = $('.hk-play', el); if (btn) btn.innerHTML = '▶ 播放';
  }

  function hkPlayLoop(el, animDur) {
    const st = hkStates.get(el.dataset.hkId);
    if (!st.playing) return;
    if (st.step >= st.moves.length) { hkPause(el); return; }
    hkStepFwd(el, animDur);
    const gap = animDur() + Math.round(700 / (Number($('.hk-speed-input', el).value || 6)));
    st.timer = setTimeout(() => hkPlayLoop(el, animDur), gap);
  }

  function hkStopAll() {
    hkStates.forEach((st) => {
      if (st.timer) { clearTimeout(st.timer); st.timer = null; }
      st.playing = false;
      if (st.rafId) { cancelAnimationFrame(st.rafId); st.rafId = null; }
    });
    $$('.hanoi-anim .hk-play').forEach(b => b.innerHTML = '▶ 播放');
  }

  // 根据用户输入的 n 重新生成动画（重建盘子元素 + 移动序列 + 重置状态）
  function hkRebuild(el, rawN) {
    let n = Math.max(1, Math.min(10, Math.floor(Number(rawN) || 3)));
    const st = hkStates.get(el.dataset.hkId);
    if (st.rafId) { cancelAnimationFrame(st.rafId); st.rafId = null; }
    if (st.timer) { clearTimeout(st.timer); st.timer = null; }
    st.playing = false;
    const playBtn = $('.hk-play', el); if (playBtn) playBtn.innerHTML = '▶ 播放';
    const nInput = $('.hk-n-input', el); if (nInput) nInput.value = n;
    // 重置盘子数上限提示
    if (nInput) nInput.max = '10';
    // 重建 SVG 中的盘子元素
    const disksG = $('.hk-disks', el);
    if (disksG) disksG.innerHTML = Array.from({ length: n }, (_, i) => hkDiskEl(i + 1, n)).join('');
    // 重新生成移动序列
    const moves = [];
    hkGenMoves(n, 'A', 'B', 'C', moves);
    st.n = n;
    st.moves = moves;
    st.step = 0;
    st.pegs = { A: [], B: [], C: [] };
    for (let s = n; s >= 1; s--) st.pegs.A.push(s);
    st.diskEls = {};
    $$('.hk-disk', el).forEach(d => { st.diskEls[Number(d.dataset.size)] = d; });
    hkSnap(st);
    hkUpdateText(el, st);
  }

  function attachHanoiEvents(root) {
    $$('.hanoi-anim', root).forEach(el => {
      const id = el.dataset.hkId;
      const n = Number($('.hk-n-input', el).value || 3);
      const moves = [];
      hkGenMoves(n, 'A', 'B', 'C', moves);
      const state = { n, moves, step: 0, pegs: { A: [], B: [], C: [] }, diskEls: {}, playing: false, timer: null, rafId: null };
      for (let s = n; s >= 1; s--) state.pegs.A.push(s);
      state.diskEls = {};
      $$('.hk-disk', el).forEach(d => { state.diskEls[Number(d.dataset.size)] = d; });
      hkStates.set(id, state);
      hkSnap(state);
      hkUpdateText(el, state);

      const speed = () => Number($('.hk-speed-input', el).value || 6);
      const animDur = () => Math.round(640 - speed() * 34);

      $('.hk-play', el).addEventListener('click', () => {
        const st = hkStates.get(id);
        if (st.playing) { hkPause(el); return; }
        if (st.step >= st.moves.length) hkReset(el);
        st.playing = true;
        $('.hk-play', el).innerHTML = '⏸ 暂停';
        hkPlayLoop(el, animDur);
      });
      $('.hk-prev', el).addEventListener('click', () => { hkPause(el); hkStepBack(el, animDur); });
      $('.hk-next', el).addEventListener('click', () => { hkPause(el); hkStepFwd(el, animDur); });
      $('.hk-reset', el).addEventListener('click', () => { hkPause(el); hkReset(el); });
      $('.hk-speed-input', el).addEventListener('input', () => {});
      const nInput = $('.hk-n-input', el);
      const buildBtn = $('.hk-build', el);
      const doBuild = () => hkRebuild(el, nInput.value);
      if (buildBtn) buildBtn.addEventListener('click', doBuild);
      if (nInput) nInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doBuild(); } });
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

    html += `<div class="tip tip-info">
      <div class="tip-title">练习题说明</div>
      <div>本节共 <b>${ex.length}</b> 道题（选择 ${counts.chooser}、填空 ${counts.fill}、编程 ${counts.code}）。
      提交后会立即显示对错与解析。<b>编程题</b>由浏览器内置的 Python 解释器（Pyodide）自动运行你的代码并比对输出，
      并且<b>每题都配有流程图</b>，点击标题栏可展开/收起。</div>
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
            <textarea class="code-textarea" data-code-input="${e.id}" spellcheck="false" rows="8">${esc(e.starterCode)}</textarea>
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
    const m = $('#py-mask');
    if (m) m.hidden = !show;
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
          const stdin = block.dataset.stdin ? JSON.parse(block.dataset.stdin) : '';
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
   * 8. 练习题交互
   * ========================================================= */
  const exerciseState = {};
  const STORAGE_KEY = 'py-ch6-exercises-v1';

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
    const progress = ex.length ? Math.round((Object.keys(exerciseState).length / ex.length) * 100) : 0;
    const pill = $('#progress-pill');
    if (pill) {
      const answered = Object.keys(exerciseState).length;
      pill.textContent = `进度 ${answered}/${ex.length}`;
      pill.style.background = answered === ex.length ? 'var(--success)' : 'var(--py-yellow)';
      pill.style.color = answered === ex.length ? '#fff' : 'var(--py-blue-dark)';
    }
    const nav = document.querySelector('.nav-link[data-sec="exercises"]');
    if (nav) nav.classList.toggle('is-done', progress === 100);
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
    $$('.nav-link').forEach(link => {
      const active = link.dataset.sec === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const main = $('#content');
    hkStopAll();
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
      attachHanoiEvents(main);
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
