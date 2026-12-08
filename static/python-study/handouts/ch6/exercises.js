/* ============================================================
 * exercises.js  第6章 Python 函数 练习题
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

/* 图1：统计字符串中的元音字母个数 */
const FLOW_VOWEL = {
  title: '流程图：统计元音字母个数',
  viewBox: '0 0 560 660',
  maxWidth: 600,
  svg: `
    ${defs('f1')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f1', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入字符串 s')}
    ${ar('f1', 280, 128, 158)}
    ${proc(160, 158, 240, 44, 'count = 0')}
    ${ar('f1', 280, 202, 232)}
    ${proc(160, 232, 240, 44, '依次取字符 ch ∈ s')}
    ${ar('f1', 280, 276, 306)}
    ${dec(280, 346, 'ch 是元音?')}
    <text x="400" y="338" font-size="12" fill="#64748b">是</text>
    <text x="300" y="396" font-size="12" fill="#64748b">否</text>
    ${ar('f1', 280, 386, 422)}
    ${proc(160, 422, 240, 44, 'count += 1')}
    ${ar('f1', 280, 466, 492)}
    <path d="M390,346 L470,346 L470,514 L280,514" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f1)"/>
    ${io(170, 492, 220, 44, '输出 count')}
    ${ar('f1', 280, 536, 562)}
    ${oval(280, 636, '结束', '#dc2626')}
  `
};

/* 图2：判断素数 */
const FLOW_PRIME = {
  title: '流程图：判断素数 is_prime',
  viewBox: '0 0 680 900',
  maxWidth: 640,
  svg: `
    ${defs('f2')}
    ${oval(320, 30, '开始', '#16a34a')}
    ${ar('f2', 320, 54, 80)}
    ${io(210, 80, 220, 44, '输入整数 n')}
    ${ar('f2', 320, 124, 150)}
    ${dec(320, 190, 'n < 2 ?')}
    <text x="436" y="180" font-size="12" fill="#64748b">是</text>
    <text x="336" y="248" font-size="12" fill="#64748b">否</text>
    ${io(450, 166, 190, 48, '输出 False')}
    <path d="M430,190 L450,190" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f2)"/>
    <path d="M640,190 L672,190 L672,840 L382,840" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f2)"/>
    ${ar('f2', 320, 230, 266)}
    ${proc(200, 266, 240, 44, 'i = 2')}
    ${ar('f2', 320, 310, 346)}
    ${dec(320, 386, 'i * i <= n ?')}
    <text x="436" y="376" font-size="12" fill="#64748b">否</text>
    <text x="336" y="434" font-size="12" fill="#64748b">是</text>
    ${io(450, 362, 190, 48, '输出 True')}
    <path d="M430,386 L450,386" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f2)"/>
    <path d="M640,386 L672,386 L672,840 L382,840" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f2)"/>
    ${ar('f2', 320, 426, 462)}
    ${dec(320, 502, 'n % i == 0 ?')}
    <text x="436" y="492" font-size="12" fill="#64748b">是</text>
    <text x="336" y="550" font-size="12" fill="#64748b">否</text>
    ${io(450, 478, 190, 48, '输出 False')}
    <path d="M430,502 L450,502" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f2)"/>
    <path d="M640,502 L672,502 L672,840 L382,840" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f2)"/>
    ${ar('f2', 320, 542, 578)}
    ${proc(200, 578, 240, 44, 'i += 1')}
    <path d="M320,622 L80,622 L80,386 L210,386" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f2)"/>
    ${oval(320, 840, '结束', '#dc2626')}
  `
};

/* 图3：递归阶乘 */
const FLOW_FACT = {
  title: '流程图：递归求阶乘 factorial(n)',
  viewBox: '0 0 640 580',
  maxWidth: 620,
  svg: `
    ${defs('f3')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f3', 280, 54, 80)}
    ${io(170, 80, 220, 44, '输入整数 n')}
    ${ar('f3', 280, 124, 158)}
    ${proc(140, 158, 280, 44, '调用 factorial(n)')}
    ${ar('f3', 280, 202, 238)}
    ${dec(280, 278, 'n == 0 ?')}
    <text x="400" y="270" font-size="12" fill="#64748b">是</text>
    <text x="300" y="326" font-size="12" fill="#64748b">否</text>
    ${ar('f3', 280, 318, 354)}
    ${io(170, 354, 220, 44, '返回 1')}
    ${ar('f3', 280, 398, 434)}
    ${io(170, 434, 220, 44, '输出结果')}
    ${proc(410, 340, 220, 64, '返回 n×factorial(n-1)')}
    <path d="M390,278 L520,278 L520,340" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f3)"/>
    <path d="M520,404 L520,456 L390,456" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f3)"/>
    ${ar('f3', 280, 478, 504)}
    ${oval(280, 534, '结束', '#dc2626')}
  `
};

/* 图4：生成前 n 项斐波那契数列 */
const FLOW_FIB = {
  title: '流程图：生成前 n 项斐波那契',
  viewBox: '0 0 560 448',
  maxWidth: 600,
  svg: `
    ${defs('f4')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f4', 280, 54, 80)}
    ${io(170, 80, 220, 44, '输入整数 n')}
    ${ar('f4', 280, 124, 158)}
    ${proc(140, 158, 280, 44, 'a, b = 0, 1; result = []')}
    ${ar('f4', 280, 202, 238)}
    ${proc(110, 238, 340, 44, '循环 n 次：append(b); a, b = b, a+b')}
    ${ar('f4', 280, 282, 318)}
    ${io(170, 318, 220, 44, '输出 result')}
    ${ar('f4', 280, 362, 388)}
    ${oval(280, 414, '结束', '#dc2626')}
  `
};

/* 图5：反转字符串 */
const FLOW_REVERSE = {
  title: '流程图：反转字符串 reverse_str',
  viewBox: '0 0 560 360',
  maxWidth: 600,
  svg: `
    ${defs('f5')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f5', 280, 54, 80)}
    ${io(170, 80, 220, 44, '输入字符串 s')}
    ${ar('f5', 280, 124, 158)}
    ${proc(140, 158, 280, 44, 'result = s[::-1]')}
    ${ar('f5', 280, 202, 238)}
    ${io(170, 238, 220, 44, '输出 result')}
    ${ar('f5', 280, 282, 308)}
    ${oval(280, 334, '结束', '#dc2626')}
  `
};

/* ============================================================
 * 练习题数据
 * ============================================================ */
window.EXERCISES = [
  /* ---------- 选择题 ---------- */
  {
    id: 'c1', type: 'chooser',
    title: '关于函数定义，下列说法正确的是？',
    desc: '下面关于 def 定义函数的语法描述，正确的是？',
    options: [
      'def 关键字后面不需要冒号',
      '函数体语句不需要缩进',
      '没有参数时圆括号可以省略',
      '函数以 def 开头，后接函数标识符和圆括号，以冒号结尾'
    ],
    answer: 3,
    explanation: '函数定义格式：def 函数名(形参):，以冒号结尾，函数体必须缩进；无参数时圆括号也不能省略，形参不声明类型。'
  },
  {
    id: 'c2', type: 'chooser',
    title: '值传递方式下，函数体内对形参的修改对实参：',
    desc: '值传递（数字、字符串、元组等）时，函数内改了形参，外面的实参会怎样？',
    options: [
      '有影响',
      '无影响',
      '视具体数值而定',
      '一定会报错'
    ],
    answer: 1,
    explanation: '值传递时形参是实参的副本（数字、字符串、元组等不可变对象），函数内修改形参不影响外面的实参。'
  },
  {
    id: 'c3', type: 'chooser',
    title: '以下哪种数据类型最适合作为"址传递"的实参？',
    desc: '址传递要求形参和实参共用同一块内存，哪种数据类型合适？',
    options: [
      '数字',
      '字符串',
      '列表',
      '元组'
    ],
    answer: 2,
    explanation: '址传递要求实参与形参共用同一块内存，必须是可变对象，一般是列表、字典等；数字、字符串、元组不可变，只能值传递。'
  },
  {
    id: 'c4', type: 'chooser',
    title: '关键字参数（key=value）在调用函数时必须放在：',
    desc: '调用函数时，关键字参数应该放在什么位置？',
    options: [
      '位置参数之前',
      '任意位置都可以',
      '位置参数之后',
      '函数的最后一行'
    ],
    answer: 2,
    explanation: '关键字参数必须跟在位置参数后面，否则会触发语法错误。'
  },
  {
    id: 'c5', type: 'chooser',
    title: '默认参数在形参表中必须位于：',
    desc: '带默认值的参数应该放在形参表的什么位置？',
    options: [
      '最左端',
      '最右端',
      '正中间',
      '任意位置'
    ],
    answer: 1,
    explanation: '默认参数必须在位置参数之后，出现在形参表的最右端，如 def f(a, b, c=3)。'
  },
  {
    id: 'c6', type: 'chooser',
    title: '可变长度的位置参数在形参前使用：',
    desc: '可变长度的位置参数（把多余实参收进元组）前使用什么符号？',
    options: [
      '一个星号 *',
      '两个星号 **',
      '一个 & 符号',
      '一个 # 符号'
    ],
    answer: 0,
    explanation: '可变长度位置参数用 *args，将多余的位置实参收进一个元组；**kwargs 用于可变长度关键字参数。'
  },
  {
    id: 'c7', type: 'chooser',
    title: '关于 lambda 函数，下列说法错误的是？',
    desc: '关于 lambda 匿名函数，哪一个说法是错误的？',
    options: [
      '可以写在一行内',
      '可以包含循环结构',
      '不使用 def 语句',
      '只能包含一个表达式'
    ],
    answer: 1,
    explanation: 'lambda 只能包含一个表达式，不允许包含 if/for/while 等选择、循环结构；它不使用 def，可一行定义。'
  },
  {
    id: 'c8', type: 'chooser',
    title: '生成器函数使用哪个关键字代替 return 向调用者返回数据？',
    desc: '生成器函数用哪个关键字取代 return 来逐个返回数据？',
    options: [
      'break',
      'print',
      'yield',
      'return'
    ],
    answer: 2,
    explanation: '生成器函数用 yield 返回数据，调用后返回的是生成器对象，需用 for 循环遍历其中的元素。'
  },

  /* ---------- 填空题 ---------- */
  {
    id: 'f1', type: 'fill',
    title: '在 Python 中，定义函数使用的关键字是 ______。',
    desc: '定义函数时使用的关键字是什么？',
    question: '___ func():\n    print("hi")    # 函数定义开头的关键字',
    blanks: ['def'],
    explanation: '用 def 开头定义函数，如 def func():。'
  },
  {
    id: 'f2', type: 'fill',
    title: '调用函数时，若实参顺序与形参不对应但能正确传值，一定使用了 ______ 参数。',
    desc: '哪种参数允许打乱顺序传值？',
    question: 'def f(a, b):\n    return a + b\nprint(f(b=2, ___=1))    # 用键=值的形式传参',
    blanks: ['a'],
    explanation: '关键字参数（key=value）可以打乱顺序传值，且必须放在位置参数之后。'
  },
  {
    id: 'f3', type: 'fill',
    title: '在函数内部要给全局变量赋值，必须用 ______ 关键字声明。',
    desc: '函数内修改全局变量需要哪个关键字？',
    question: 'x = 1\ndef g():\n    ___ x\n    x = 10    # 声明后才能修改全局变量',
    blanks: ['global'],
    explanation: 'global 声明后，函数内对该变量的赋值会修改全局变量而非创建局部变量。'
  },
  {
    id: 'f4', type: 'fill',
    title: '生成器函数中用 ______ 语句把数据返回给调用者（每次返回一个值并暂停保留状态）。',
    desc: '生成器函数用什么代替 return 返回值？',
    question: 'def gen():\n    ___ 1    # 每次产出一个值并暂停\n    yield 2',
    blanks: ['yield'],
    explanation: 'yield 取代 return，使函数变成生成器，调用后得到生成器对象，可逐次产出值。'
  },

  /* ---------- 编程题（含流程图） ---------- */
  {
    id: 'p1', type: 'code',
    title: '统计元音字母个数',
    desc: '编写函数 <code>count_vowels(s)</code>，返回字符串 <code>s</code> 中<strong>元音字母（a、e、i、o、u，不区分大小写）</strong>的个数。',
    starterCode: `def count_vowels(s):
    count = 0
    for ch in s:
        if ch.lower() in 'aeiou':
            count += 1
    return count

s = input()
print(count_vowels(s))`,
    flow: FLOW_VOWEL,
    tests: [
      { input: 'Hello World', expected: '3' },
      { input: 'PYTHON', expected: '1' },
      { input: 'bcdfg', expected: '0' }
    ],
    flexibleMatch: true,
    explanation: 'Hello World 中的元音为 e、o、o 共 3 个；PYTHON 只有 O 是元音（1 个）；bcdfg 没有元音（0 个）。'
  },
  {
    id: 'p2', type: 'code',
    title: '判断素数',
    desc: '编写函数 <code>is_prime(n)</code>，判断正整数 <code>n</code> 是否为素数：是返回 <code>True</code>，否则返回 <code>False</code>。',
    starterCode: `def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True

n = int(input())
print(is_prime(n))`,
    flow: FLOW_PRIME,
    tests: [
      { input: '17', expected: 'True' },
      { input: '20', expected: 'False' },
      { input: '2', expected: 'True' }
    ],
    flexibleMatch: true,
    explanation: '17 只能被 1 和 17 整除 → True；20 能被 2、4、5、10 整除 → False；2 是最小的素数 → True。'
  },
  {
    id: 'p3', type: 'code',
    title: '递归阶乘',
    desc: '编写函数 <code>factorial(n)</code>，用<strong>递归</strong>方式返回 n 的阶乘（n ≥ 0，规定 0! = 1）。',
    starterCode: `def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)

n = int(input())
print(factorial(n))`,
    flow: FLOW_FACT,
    tests: [
      { input: '5', expected: '120' },
      { input: '0', expected: '1' },
      { input: '6', expected: '720' }
    ],
    flexibleMatch: true,
    explanation: '5! = 120，0! = 1，6! = 720。递归在 n 减到 0 时返回 1 并逐层相乘。'
  },
  {
    id: 'p4', type: 'code',
    title: '前 n 项斐波那契数列',
    desc: '编写函数 <code>fib_list(n)</code>，返回前 <code>n</code> 项 Fibonacci 数列（从 <code>1, 1</code> 开始）的列表。',
    starterCode: `def fib_list(n):
    a, b = 0, 1
    result = []
    for _ in range(n):
        result.append(b)
        a, b = b, a + b
    return result

n = int(input())
print(fib_list(n))`,
    flow: FLOW_FIB,
    tests: [
      { input: '7', expected: '[1, 1, 2, 3, 5, 8, 13]' }
    ],
    flexibleMatch: true,
    explanation: '前 7 项斐波那契为 [1, 1, 2, 3, 5, 8, 13]（F(1)=1, F(2)=1, F(3)=2, ...）。'
  },
  {
    id: 'p5', type: 'code',
    title: '反转字符串',
    desc: '编写函数 <code>reverse_str(s)</code>，返回字符串 <code>s</code> 的逆序字符串。',
    starterCode: `def reverse_str(s):
    return s[::-1]

s = input()
print(reverse_str(s))`,
    flow: FLOW_REVERSE,
    tests: [
      { input: 'Python', expected: 'nohtyP' },
      { input: 'abc', expected: 'cba' }
    ],
    flexibleMatch: true,
    explanation: 'Python 反转后是 nohtyP；abc 反转后是 cba。'
  }
];
