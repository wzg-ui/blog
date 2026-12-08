/* ============================================================
 * exercises.js  第9章 Python 异常处理 练习题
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

/* 图1：安全除法（try/except 捕获两类异常） */
const FLOW_P1 = {
  title: '流程图：读取 a、b 并安全相除',
  viewBox: '0 0 560 560',
  maxWidth: 600,
  svg: `
    ${defs('p1')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p1', 280, 54, 84)}
    ${io(160, 84, 240, 44, '读入一行 a b')}
    ${ar('p1', 280, 128, 168)}
    ${dec(280, 210, 'a,b 合法?')}
    <text x="300" y="272" font-size="12" fill="#64748b">是</text>
    <text x="400" y="200" font-size="12" fill="#64748b">否</text>
    ${ar('p1', 280, 250, 286)}
    ${proc(120, 286, 260, 44, 'c = a / b；输出')}
    <path d="M390,210 L490,210 L490,286" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p1)"/>
    ${proc(390, 286, 200, 44, 'print("出错了")')}
    <path d="M250,330 L250,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    <path d="M490,330 L490,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p1', 280, 400, 446)}
    ${oval(280, 490, '结束', '#dc2626')}
  `
};

/* 图2：年龄检查（raise 主动抛异常） */
const FLOW_P2 = {
  title: '流程图：校验年龄，非法则 raise',
  viewBox: '0 0 560 520',
  maxWidth: 600,
  svg: `
    ${defs('p2')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p2', 280, 54, 84)}
    ${io(160, 84, 240, 44, '读入年龄 age')}
    ${ar('p2', 280, 128, 168)}
    ${dec(280, 210, 'age >= 0 ?')}
    <text x="300" y="272" font-size="12" fill="#64748b">是</text>
    <text x="400" y="200" font-size="12" fill="#64748b">否</text>
    ${ar('p2', 280, 250, 286)}
    ${proc(120, 286, 260, 44, '输出 年龄合法')}
    <path d="M390,210 L490,210 L490,286" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p2)"/>
    ${proc(390, 286, 200, 44, 'raise ValueError')}
    <path d="M250,330 L250,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    <path d="M490,330 L490,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p2', 280, 400, 446)}
    ${oval(280, 490, '结束', '#dc2626')}
  `
};

/* 图3：自定义异常（用户名校验） */
const FLOW_P3 = {
  title: '流程图：用户名非法则抛自定义异常',
  viewBox: '0 0 560 520',
  maxWidth: 600,
  svg: `
    ${defs('p3')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p3', 280, 54, 84)}
    ${io(160, 84, 240, 44, '读入用户名 name')}
    ${ar('p3', 280, 128, 168)}
    ${dec(280, 210, 'name=="admin"?')}
    <text x="330" y="200" font-size="12" fill="#64748b">是</text>
    <text x="170" y="250" font-size="12" fill="#64748b">否</text>
    <path d="M390,210 L490,210 L490,286" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p3)"/>
    ${proc(390, 286, 200, 44, 'raise 自定义异常')}
    ${ar('p3', 280, 250, 286)}
    ${proc(120, 286, 260, 44, '输出 欢迎, name')}
    <path d="M490,330 L490,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    <path d="M250,330 L250,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p3', 280, 400, 446)}
    ${oval(280, 490, '结束', '#dc2626')}
  `
};

/* 图4：文件读取（finally 收尾） */
const FLOW_P4 = {
  title: '流程图：读取文件，finally 必执行',
  viewBox: '0 0 560 560',
  maxWidth: 600,
  svg: `
    ${defs('p4')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p4', 280, 54, 84)}
    ${io(160, 84, 240, 44, '读入文件名')}
    ${ar('p4', 280, 128, 168)}
    ${dec(280, 210, '文件存在?')}
    <text x="300" y="272" font-size="12" fill="#64748b">是</text>
    <text x="400" y="200" font-size="12" fill="#64748b">否</text>
    ${ar('p4', 280, 250, 286)}
    ${proc(120, 286, 260, 44, '读取并输出一行')}
    <path d="M390,210 L490,210 L490,286" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p4)"/>
    ${proc(390, 286, 200, 44, '输出 文件不存在')}
    <path d="M250,330 L250,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    <path d="M490,330 L490,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    ${proc(150, 420, 260, 44, 'finally: 输出 操作结束')}
    ${ar('p4', 280, 464, 500)}
    ${oval(280, 524, '结束', '#dc2626')}
  `
};

/* 图5：数字校验（ValueError 捕获） */
const FLOW_P5 = {
  title: '流程图：判断字符串能否转整数',
  viewBox: '0 0 560 520',
  maxWidth: 600,
  svg: `
    ${defs('p5')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p5', 280, 54, 84)}
    ${io(160, 84, 240, 44, '读入字符串 s')}
    ${ar('p5', 280, 128, 168)}
    ${dec(280, 210, '能转整数?')}
    <text x="300" y="272" font-size="12" fill="#64748b">是</text>
    <text x="400" y="200" font-size="12" fill="#64748b">否</text>
    ${ar('p5', 280, 250, 286)}
    ${proc(120, 286, 260, 44, '输出 n * 2')}
    <path d="M390,210 L490,210 L490,286" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p5)"/>
    ${proc(390, 286, 200, 44, '输出 不是合法整数')}
    <path d="M250,330 L250,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    <path d="M490,330 L490,400 L280,400" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p5', 280, 400, 446)}
    ${oval(280, 490, '结束', '#dc2626')}
  `
};

/* ============================================================
 * 练习题数据
 * ============================================================ */
const EXERCISES = [
  /* ---------------- 选择题 ---------------- */
  {
    id: 'ex-cho-1', type: 'chooser',
    title: '异常的本质',
    desc: '下列关于<strong>异常（Exception）</strong>的描述，<strong>正确</strong>的是：',
    options: [
      '异常是程序<strong>运行时</strong>出现的错误，不处理会导致程序崩溃',
      '异常是编译阶段就发现的错误',
      '异常就是语法错误（SyntaxError）',
      '异常一旦产生，Python 会自动忽略并继续执行'
    ],
    answer: 0,
    explanation: '异常是<strong>运行时</strong>错误（如除零、文件不存在）。语法错误是 SyntaxError，发生在运行之前，且 try/except 捕获不到。'
  },
  {
    id: 'ex-cho-2', type: 'chooser',
    title: '除零异常',
    desc: '下面哪个异常表示“除以零”？',
    options: ['ZeroDivisionError', 'ValueError', 'TypeError', 'IndexError'],
    answer: 0,
    explanation: '除数为 0 会抛出 <code>ZeroDivisionError</code>。'
  },
  {
    id: 'ex-cho-3', type: 'chooser',
    title: 'except 的作用',
    desc: '在 <code>try/except</code> 结构中，<code>except</code> 块的作用是：',
    options: [
      '定义一个新的异常类',
      '捕获并处理 try 中产生的异常',
      '主动抛出一个异常',
      '直接结束整个程序'
    ],
    answer: 1,
    explanation: 'except 块用于<strong>捕获并处理</strong> try 块中抛出的异常，使程序不崩溃。'
  },
  {
    id: 'ex-cho-4', type: 'chooser',
    title: 'else 子句',
    desc: '关于 <code>try/except/else</code> 中的 <code>else</code>，正确的说法是：',
    options: [
      '只要 try 中发生了异常就执行',
      '只有当 try 中<strong>没有发生异常</strong>时才执行',
      '无论是否异常都一定会执行',
      '用来替代 except 捕获所有异常'
    ],
    answer: 1,
    explanation: 'else 必须放在所有 except 之后，<strong>仅当 try 块正常执行完（无异常）</strong>才执行。'
  },
  {
    id: 'ex-cho-5', type: 'chooser',
    title: 'finally 子句',
    desc: '关于 <code>finally</code> 子句，正确的说法是：',
    options: [
      '只有发生异常时才执行',
      '只有没发生异常时才执行',
      '<strong>无论是否发生异常，都一定会执行</strong>',
      '只能放在 try 之前'
    ],
    answer: 2,
    explanation: 'finally 用于“收尾”（关文件、释放资源），<strong>无论是否异常都执行</strong>，始终压轴。'
  },
  {
    id: 'ex-cho-6', type: 'chooser',
    title: 'raise 语句',
    desc: '<code>raise</code> 语句的作用是：',
    options: [
      '捕获异常',
      '<strong>主动抛出一个指定的异常</strong>',
      '定义一个新的函数',
      '结束循环'
    ],
    answer: 1,
    explanation: 'raise 用于<strong>主动抛出</strong>异常，把不合法的情况提前暴露出来。'
  },
  {
    id: 'ex-cho-7', type: 'chooser',
    title: '自定义异常基类',
    desc: '自定义一个异常类时，通常应继承：',
    options: ['Exception', 'BaseException', 'Error', 'object'],
    answer: 0,
    explanation: '惯例上自定义异常<strong>继承 Exception</strong>（它已是常规异常的基类，能被普通 except 捕获）。'
  },
  {
    id: 'ex-cho-8', type: 'chooser',
    title: '多个 except 的匹配',
    desc: '当 try 块可能抛出多种异常、且有多个 except 块时，Python 的匹配规则是：',
    options: [
      '同时执行所有能匹配的 except',
      '从下往上匹配',
      '<strong>从上到下，执行第一个能处理该异常的 except 块</strong>',
      '随机选一个执行'
    ],
    answer: 2,
    explanation: 'Python 按书写<strong>从上到下</strong>顺序匹配，执行第一个能处理的 except；所以具体异常写在前，通用 Exception 写在后。'
  },
  {
    id: 'ex-cho-9', type: 'chooser',
    title: '捕获所有异常',
    desc: '想“捕获所有异常并拿到异常对象 e”，推荐写成：',
    options: [
      'except Exception as e:',
      'except:',
      'except all:',
      'catch Exception'
    ],
    answer: 0,
    explanation: '<code>except Exception as e:</code> 能捕获绝大多数常规异常并拿到对象；裸 <code>except:</code> 虽能兜底但不推荐常用，且会掩盖 Bug。'
  },

  /* ---------------- 填空题 ---------------- */
  {
    id: 'ex-fill-1', type: 'fill',
    title: '补全 raise',
    desc: '当年龄不合法时主动抛出异常：',
    question: 'if age < 0:\n    ___ ValueError("年龄无效")',
    blanks: ['raise'],
    explanation: '用 <code>raise 异常类("信息")</code> 主动抛出异常。'
  },
  {
    id: 'ex-fill-2', type: 'fill',
    title: '补全自定义异常类',
    desc: '让自定义异常继承正确的基类：',
    question: 'class MyError(___):\n    pass',
    blanks: ['Exception'],
    explanation: '自定义异常应继承 <code>Exception</code>（或其子类）。'
  },
  {
    id: 'ex-fill-3', type: 'fill',
    title: '补全多异常捕获',
    desc: '在一个 except 中同时捕获两类异常：',
    question: 'except (ValueError, ___):\n    print("出错了")',
    blanks: ['ZeroDivisionError'],
    explanation: '把多个异常类型放进一个元组和同一个 except 配对，即可一次性捕获。'
  },
  {
    id: 'ex-fill-4', type: 'fill',
    title: '补全 finally',
    desc: '无论是否异常都执行收尾代码：',
    question: 'try:\n    f = open("a.txt")\nexcept:\n    pass\n___:\n    f.close()',
    blanks: ['finally'],
    explanation: '<code>finally</code> 块用于收尾（如关闭文件），一定会被执行。'
  },
  {
    id: 'ex-fill-5', type: 'fill',
    title: '补全 as',
    desc: '捕获异常并把对象绑定到变量 e：',
    question: 'try:\n    x = 1 / 0\nexcept ZeroDivisionError ___ e:\n    print(e)',
    blanks: ['as'],
    explanation: '<code>except 异常类型 as e:</code> 把异常对象绑定到 e，便于读取错误信息。'
  },

  /* ---------------- 编程题 ---------------- */
  {
    id: 'ex-code-1', type: 'code',
    title: '安全的除法',
    desc: '读入一行用空格分隔的两个整数 a、b，计算 a / b 并输出结果（浮点数）。用 try/except 同时捕获 ValueError 和 ZeroDivisionError，出错时输出“输入有误或除数不能为0”。',
    starterCode:
`s = input()
try:
    a, b = s.split()
    a = int(a); b = int(b)
    print(a / b)
except (ValueError, ZeroDivisionError):
    print("输入有误或除数不能为0")`,
    flow: FLOW_P1,
    tests: [
      { input: '6 3', expected: '2.0' },
      { input: '6 0', expected: '输入有误或除数不能为0' },
      { input: 'x 3', expected: '输入有误或除数不能为0' }
    ],
    explanation: '练习 try/except 同时捕获多种异常；注意 int() 转换也要在 try 内，否则非法输入会直接崩溃。'
  },
  {
    id: 'ex-code-2', type: 'code',
    title: '年龄校验',
    desc: '读入一个整数年龄。若为负数，用 raise ValueError("年龄不能为负") 抛出异常；否则输出“年龄合法： x”。用 try/except ValueError 捕获并输出“年龄无效”。',
    starterCode:
`try:
    age = int(input())
    if age < 0:
        raise ValueError("年龄不能为负")
    print("年龄合法：", age)
except ValueError:
    print("年龄无效")`,
    flow: FLOW_P2,
    tests: [
      { input: '20', expected: '年龄合法： 20' },
      { input: '-5', expected: '年龄无效' },
      { input: 'abc', expected: '年龄无效' }
    ],
    explanation: '练习 raise 主动抛异常 + except 捕获，把非法输入转成可控提示。'
  },
  {
    id: 'ex-code-3', type: 'code',
    title: '用户名保留名校验',
    desc: '定义一个异常类 InvalidUserError(Exception)。读入用户名，若为 "admin" 则 raise InvalidUserError("不能使用保留名")，否则输出“欢迎， x”。用 try/except 捕获自定义异常并打印它。',
    starterCode:
`class InvalidUserError(Exception):
    pass

name = input()
try:
    if name == 'admin':
        raise InvalidUserError("不能使用保留名")
    print("欢迎，", name)
except InvalidUserError as e:
    print(e)`,
    flow: FLOW_P3,
    tests: [
      { input: 'tom', expected: '欢迎， tom' },
      { input: 'admin', expected: '不能使用保留名' }
    ],
    explanation: '练习继承 Exception 定义自定义异常，并按“异常类型”精准捕获。'
  },
  {
    id: 'ex-code-4', type: 'code',
    title: '安全读文件',
    desc: '读入一个文件名，尝试打开并输出它的第一行（去掉首尾空白）。文件不存在时捕获 FileNotFoundError 输出“文件不存在”。无论成败都用 finally 输出“操作结束”。',
    starterCode:
`fname = input()
try:
    with open(fname, 'r', encoding='utf-8') as f:
        print(f.readline().strip())
except FileNotFoundError:
    print("文件不存在")
finally:
    print("操作结束")`,
    flow: FLOW_P4,
    tests: [
      { input: 'data.txt', expected: 'hello\n操作结束', files: { 'data.txt': 'hello\nworld' } },
      { input: 'missing.txt', expected: '文件不存在\n操作结束' }
    ],
    explanation: '练习 try/except/finally 组合，finally 用于必定执行的收尾动作。'
  },
  {
    id: 'ex-code-5', type: 'code',
    title: '数字校验器',
    desc: '读入一个字符串，尝试转成整数并输出它的 2 倍；若无法转换（ValueError）则输出“不是合法整数”。',
    starterCode:
`s = input()
try:
    n = int(s)
    print(n * 2)
except ValueError:
    print("不是合法整数")`,
    flow: FLOW_P5,
    tests: [
      { input: '21', expected: '42' },
      { input: '3.14', expected: '不是合法整数' },
      { input: 'abc', expected: '不是合法整数' }
    ],
    explanation: '练习用 try/except ValueError 把“可能失败的类型转换”包起来。'
  }
];

window.EXERCISES = EXERCISES;
