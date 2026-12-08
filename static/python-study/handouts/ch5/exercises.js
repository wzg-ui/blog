/* ============================================================
 * exercises.js  第5章 字符串与正则表达式 练习题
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
    ${defs('c1')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('c1', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入字符串 s')}
    ${ar('c1', 280, 128, 158)}
    ${proc(160, 158, 240, 44, 'count = 0')}
    ${ar('c1', 280, 202, 232)}
    ${proc(160, 232, 240, 44, '依次取字符 ch ∈ s')}
    ${ar('c1', 280, 276, 306)}
    ${dec(280, 346, 'ch 是小写元音 ?')}
    <text x="400" y="338" font-size="12" fill="#64748b">是</text>
    <text x="300" y="396" font-size="12" fill="#64748b">否</text>
    ${ar('c1', 280, 386, 422)}
    ${proc(160, 422, 240, 44, 'count += 1')}
    ${ar('c1', 280, 466, 492)}
    <path d="M390,346 L470,346 L470,514 L280,514" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-c1)"/>
    ${io(170, 492, 220, 44, '输出 count')}
    ${ar('c1', 280, 536, 562)}
    ${oval(280, 636, '结束', '#dc2626')}
  `
};

/* 图2：提取字符串中所有连续的数字串 */
const FLOW_NUM = {
  title: '流程图：提取所有数字串',
  viewBox: '0 0 560 420',
  maxWidth: 600,
  svg: `
    ${defs('c2')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('c2', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入字符串 s')}
    ${ar('c2', 280, 128, 158)}
    ${proc(120, 158, 320, 44, "nums = re.findall(r'\\d+', s)")}
    ${ar('c2', 280, 202, 228)}
    ${io(170, 228, 220, 44, '输出 nums')}
    ${ar('c2', 280, 272, 298)}
    ${oval(280, 372, '结束', '#dc2626')}
  `
};

/* 图3：统计每个单词出现的次数（词频） */
const FLOW_WORD = {
  title: '流程图：单词词频统计',
  viewBox: '0 0 560 620',
  maxWidth: 600,
  svg: `
    ${defs('c3')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('c3', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入文本 text')}
    ${ar('c3', 280, 128, 158)}
    ${proc(140, 158, 280, 44, 'words = text.split()')}
    ${ar('c3', 280, 202, 232)}
    ${proc(160, 232, 240, 44, 'dct = {}')}
    ${ar('c3', 280, 276, 306)}
    ${proc(160, 306, 240, 44, '取 word ∈ words')}
    ${ar('c3', 280, 350, 380)}
    ${proc(140, 380, 280, 44, 'dct[word] = dct.get(word, 0) + 1')}
    ${ar('c3', 280, 424, 450)}
    ${io(170, 450, 220, 44, '输出字典 dct')}
    ${ar('c3', 280, 494, 570)}
    ${oval(280, 594, '结束', '#dc2626')}
  `
};

/* 图4：用正则提取手机号 */
const FLOW_PHONE = {
  title: '流程图：提取手机号',
  viewBox: '0 0 560 420',
  maxWidth: 600,
  svg: `
    ${defs('c4')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('c4', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入文本 text')}
    ${ar('c4', 280, 128, 158)}
    ${proc(110, 158, 340, 44, "phones = re.findall(r'1[3-9]\\d{9}', text)")}
    ${ar('c4', 280, 202, 228)}
    ${io(170, 228, 220, 44, '输出 phones')}
    ${ar('c4', 280, 272, 298)}
    ${oval(280, 372, '结束', '#dc2626')}
  `
};

/* 图5：去除非字母数字字符 */
const FLOW_STRIP = {
  title: '流程图：去除非字母数字字符',
  viewBox: '0 0 560 420',
  maxWidth: 600,
  svg: `
    ${defs('c5')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('c5', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入字符串 s')}
    ${ar('c5', 280, 128, 158)}
    ${proc(100, 158, 360, 44, "result = re.sub(r'[^a-zA-Z0-9]', '', s)")}
    ${ar('c5', 280, 202, 228)}
    ${io(170, 228, 220, 44, '输出 result')}
    ${ar('c5', 280, 272, 298)}
    ${oval(280, 372, '结束', '#dc2626')}
  `
};


/* ============================================================
 * 练习题数据
 * ============================================================ */
window.EXERCISES = [
  /* ---------- 选择题 ---------- */
  {
    id: 'c1', type: 'chooser',
    title: '字符串长度',
    desc: '执行 <code>s = \'学习Python\'</code> 后，<code>len(s)</code> 的结果是？',
    options: ['6', '8', '11', '14'],
    answer: 1,
    explanation: '字符串中一个汉字、一个字母都各算 1 个字符。学、习（2 个汉字）+ Python（6 个英文字母）= 共 8 个字符。'
  },
  {
    id: 'c2', type: 'chooser',
    title: '字符串切片',
    desc: '<code>s = \'abc\'</code>，则 <code>s[1:3]</code> 的结果是？',
    options: ["'bc'", "'ab'", "'b'", "'c'"],
    answer: 0,
    explanation: '切片 <code>[1:3]</code> 取索引 1、2 对应的字符（左闭右开，不含索引 3），即 b、c，结果为 "bc"。'
  },
  {
    id: 'c3', type: 'chooser',
    title: 'upper() 方法',
    desc: "<code>'Python'.upper()</code> 的返回值是？",
    options: ["'python'", "'PYTHON'", "'Python'", "'PytHon'"],
    answer: 1,
    explanation: 'upper() 把字符串中所有英文字母转为大写，返回新字符串 "PYTHON"。'
  },
  {
    id: 'c4', type: 'chooser',
    title: 'strip() 方法',
    desc: "<code>s = '  hi  '</code>，执行 <code>s.strip()</code> 后结果是？",
    options: ["'  hi'", "'hi  '", "'hi'", "'  hi  '"],
    answer: 2,
    explanation: 'strip() 删除字符串<strong>两侧</strong>的空白字符（中间的空格保留），结果为 "hi"。'
  },
  {
    id: 'c5', type: 'chooser',
    title: 'isupper() 判断',
    desc: "<code>'Hello'.isupper()</code> 的返回值是？",
    options: ['True', 'False', "'HELLO'", "'hello'"],
    answer: 1,
    explanation: 'isupper() 判断字符串是否<strong>全为大写</strong>。Hello 含小写字母 e，所以返回 False。'
  },
  {
    id: 'c6', type: 'chooser',
    title: 'split() 方法',
    desc: "<code>'a,b,c'.split(',')</code> 的结果是？",
    options: ["['a', 'b', 'c']", "['a,b,c']", "'a b c'", "['a','b','c']"],
    answer: 0,
    explanation: "split(',') 以逗号为分隔符把字符串切成列表 <code>['a', 'b', 'c']</code>。"
  },
  {
    id: 'c7', type: 'chooser',
    title: 're.search 正则提取',
    desc: "<code>re.search(r'\\d+', 'abc123').group()</code> 的结果是？",
    options: ["'abc'", "'123'", "'abc123'", 'None'],
    answer: 1,
    explanation: 're.search 扫描整个字符串，<code>\\d+</code> 匹配连续的数字；\'abc123\' 中第一个数字串是 123。'
  },
  {
    id: 'c8', type: 'chooser',
    title: '字符串的不可变性',
    desc: '关于字符串，下列说法正确的是？',
    options: [
      '字符串创建后可以用 <code>s[0] = \'x\'</code> 修改第 1 个字符',
      '字符串创建后不能修改其中的字符；<code>s1 + s2</code> 会生成一个新字符串',
      '字符串是可变类型，可以原地追加',
      '<code>del s</code> 之后还能继续访问 <code>s</code>'
    ],
    answer: 1,
    explanation: '字符串是<strong>不可变类型</strong>：不能修改单个字符，连接/替换都会生成新字符串；del 删除变量后访问会报 NameError。'
  },
  {
    id: 'c9', type: 'chooser',
    title: '贪婪 vs 非贪婪',
    desc: '对于字符串 <code>"&lt;a&gt;x&lt;/a&gt;&lt;b&gt;y&lt;/b&gt;"</code>，<code>re.findall(r\'&lt;.*?&gt;\', s)</code> 的结果是？',
    options: [
      '["&lt;a&gt;x&lt;/a&gt;&lt;b&gt;y&lt;/b&gt;"]（整个串作为一个标签）',
      '["&lt;a&gt;", "&lt;/a&gt;", "&lt;b&gt;", "&lt;/b&gt;"]（每个标签分别匹配）',
      '["&lt;a&gt;x&lt;/a&gt;"]（只匹配第一段）',
      '[]（匹配失败）'
    ],
    answer: 1,
    explanation: '非贪婪 <code>&lt;.*?&gt;</code> 遇到第一个 <code>&gt;</code> 就停，因此会逐个匹配每个独立的标签，得到 4 个结果。若用贪婪 <code>&lt;.*&gt;</code> 才会把整串当作一个结果。'
  },
  {
    id: 'c10', type: 'chooser',
    title: '点号与换行',
    desc: '文本跨多行时，<code>re.search(r\'BEGIN(.*?)END\', text)</code> 返回 None。最可能的原因是？',
    options: [
      '应该用非贪婪 <code>.*?</code> 而不是贪婪 <code>.*</code>',
      '点号 <code>.</code> 默认不匹配换行符，需要加 <code>re.DOTALL</code> 标志',
      '把 <code>.*?</code> 写成 <code>.+?</code> 即可',
      'Python 正则不支持跨行匹配'
    ],
    answer: 1,
    explanation: '这不是贪婪问题，而是 <code>.</code> 默认不匹配 <code>\\n</code>。跨多行文本要加 <code>re.DOTALL</code>（或 <code>re.S</code>），让 <code>.</code> 也能匹配换行。'
  },

  /* ---------- 填空题 ---------- */
  {
    id: 'f1', type: 'fill',
    title: '字符串转大写',
    desc: '把字符串中的英文字母全部转换为大写，用哪个方法？',
    question: 's = "hello"\nprint(s.___())    # 输出 HELLO',
    blanks: ['upper'],
    explanation: 'upper() 把字符串中所有英文字母转为大写，返回新字符串（不改原字符串）。'
  },
  {
    id: 'f2', type: 'fill',
    title: '删除两侧空白',
    desc: '删除字符串两侧的空白字符，用哪个方法？',
    question: "s = '  hi  '\nprint(s.___())    # 输出 'hi'",
    blanks: ['strip'],
    explanation: 'strip() 删除两侧空白；lstrip()/rstrip() 分别删除左/右侧空白。'
  },
  {
    id: 'f3', type: 'fill',
    title: '导入正则模块',
    desc: '使用正则表达式前，需要先导入哪个模块？',
    question: "___ re\nm = re.search(r'\\d+', 'a1b2')",
    blanks: ['import'],
    explanation: '正则表达式在标准库 <code>re</code> 模块中，必须先 <code>import re</code> 才能使用 re.search 等函数。'
  },
  {
    id: 'f4', type: 'fill',
    title: '判断全数字',
    desc: '判断字符串是否全部由数字组成，用哪个方法？',
    question: "s = '12345'\nprint(s.___())    # 输出 True",
    blanks: ['isdigit'],
    explanation: 'isdigit() 在字符串全部由数字组成时返回 True；isalpha() 判断全字母，isalnum() 判断字母或数字。'
  },

  /* ---------- 编程题（含流程图） ---------- */
  {
    id: 'p1', type: 'code',
    title: '统计元音字母个数',
    desc: '给定字符串 <code>s</code>，请统计其中<strong>元音字母（a、e、i、o、u，不区分大小写）</strong>的个数并输出。',
    starterCode: `s = "Hello, World!"
count = 0
for ch in s:
    if ch.lower() in 'aeiou':
        count += 1

print("元音字母个数:", count)`,
    flow: FLOW_VOWEL,
    tests: [
      { input: '', expected: '元音字母个数: 3' }
    ],
    flexibleMatch: true,
    explanation: 'Hello, World! 中的元音字母为 e、o、o，共 3 个（W 是大写但转小写后 o 仍计；H、l、l、r、l、d 不是元音）。'
  },
  {
    id: 'p2', type: 'code',
    title: '提取所有数字串',
    desc: '给定字符串 <code>s</code>，请<strong>提取其中所有连续的数字</strong>，用列表输出。',
    starterCode: `import re
s = "abc123def45gh6"
nums = re.findall(r'\\d+', s)
print(nums)`,
    flow: FLOW_NUM,
    tests: [
      { input: '', expected: "['123', '45', '6']" }
    ],
    flexibleMatch: true,
    explanation: "正则 \\d+ 匹配连续数字，findall 把所有数字串收集成列表 ['123', '45', '6']。"
  },
  {
    id: 'p3', type: 'code',
    title: '单词词频统计',
    desc: '给定一段英文文本 <code>text</code>，请统计<strong>每个单词出现的次数</strong>，用字典输出（键为单词，值为次数）。',
    starterCode: `text = "apple banana apple orange banana apple"
words = text.split()
dct = {}
for w in words:
    dct[w] = dct.get(w, 0) + 1

print(dct)`,
    flow: FLOW_WORD,
    tests: [
      { input: '', expected: "{'apple': 3, 'banana': 2, 'orange': 1}" }
    ],
    flexibleMatch: true,
    explanation: "apple 出现 3 次、banana 2 次、orange 1 次。Python 3.7+ 字典按插入顺序保存，输出 {'apple': 3, 'banana': 2, 'orange': 1}。"
  },
  {
    id: 'p4', type: 'code',
    title: '提取手机号',
    desc: '给定一段文本 <code>text</code>，请提取其中所有<strong>中国大陆手机号</strong>（1 开头，第二位 3-9，后面 9 位数字，共 11 位），用列表输出。',
    starterCode: `import re
text = "联系方式：13812345678，备用 15987654321，错误 12345"
phones = re.findall(r'1[3-9]\\d{9}', text)
print(phones)`,
    flow: FLOW_PHONE,
    tests: [
      { input: '', expected: "['13812345678', '15987654321']" }
    ],
    flexibleMatch: true,
    explanation: '1[3-9]\\d{9} 匹配 11 位手机号；12345 只有 5 位，不符合规则，被排除。'
  },
  {
    id: 'p5', type: 'code',
    title: '去除非字母数字字符',
    desc: '给定字符串 <code>s</code>，请<strong>去除所有非字母、非数字的字符</strong>（即只保留 a-z、A-Z、0-9），输出结果字符串。',
    starterCode: `import re
s = "Hello, World! 123"
result = re.sub(r'[^a-zA-Z0-9]', '', s)
print(result)`,
    flow: FLOW_STRIP,
    tests: [
      { input: '', expected: 'HelloWorld123' }
    ],
    flexibleMatch: true,
    explanation: "去掉空格、逗号、感叹号后，剩下 HelloWorld123。"
  }
];
