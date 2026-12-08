/* ============================================================
 * exercises.js  第4章 序列类型练习题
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

/* 图1：筛选大于平均值的元素 */
const FLOW_AVG = {
  title: '流程图：筛选大于平均值的元素',
  viewBox: '0 0 560 660',
  maxWidth: 600,
  svg: `
    ${defs('f1')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f1', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入列表 lst')}
    ${ar('f1', 280, 128, 158)}
    ${proc(160, 158, 240, 44, 'avg = sum(lst)/len(lst)')}
    ${ar('f1', 280, 202, 232)}
    ${proc(160, 232, 240, 44, 'result = [ ]　(空列表)')}
    ${ar('f1', 280, 276, 306)}
    ${proc(160, 306, 240, 44, '依次取 x ∈ lst')}
    ${ar('f1', 280, 350, 380)}
    ${dec(280, 420, 'x &gt; avg ?')}
    <text x="400" y="412" font-size="12" fill="#64748b">是</text>
    <text x="300" y="470" font-size="12" fill="#64748b">否</text>
    ${ar('f1', 280, 460, 496)}
    ${proc(160, 496, 240, 44, 'result.append(x)')}
    ${ar('f1', 280, 540, 566)}
    <!-- 否：右侧绕行 -->
    <path d="M390,420 L470,420 L470,588 L280,588" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f1)"/>
    ${io(170, 566, 220, 44, '输出 result')}
    ${ar('f1', 280, 610, 636)}
    ${oval(280, 660 - 24, '结束', '#dc2626')}
  `
};

/* 图2：列表去重（保持原顺序） */
const FLOW_UNIQ = {
  title: '流程图：列表去重（保持原顺序）',
  viewBox: '0 0 560 660',
  maxWidth: 600,
  svg: `
    ${defs('f2')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f2', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入列表 lst')}
    ${ar('f2', 280, 128, 158)}
    ${proc(160, 158, 240, 44, 'seen = set()　result = [ ]')}
    ${ar('f2', 280, 202, 232)}
    ${proc(160, 232, 240, 44, '依次取 x ∈ lst')}
    ${ar('f2', 280, 276, 306)}
    ${dec(280, 346, 'x 不在 seen 中 ?')}
    <text x="400" y="338" font-size="12" fill="#64748b">是</text>
    <text x="300" y="396" font-size="12" fill="#64748b">否</text>
    ${ar('f2', 280, 386, 422)}
    ${proc(140, 422, 280, 44, 'result.append(x);  seen.add(x)')}
    ${ar('f2', 280, 466, 492)}
    <path d="M390,346 L470,346 L470,514 L280,514" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f2)"/>
    ${io(170, 492, 220, 44, '输出 result')}
    ${ar('f2', 280, 536, 562)}
    ${oval(280, 636, '结束', '#dc2626')}
  `
};

/* 图3：字符频次统计 */
const FLOW_FREQ = {
  title: '流程图：统计字符出现次数',
  viewBox: '0 0 560 660',
  maxWidth: 600,
  svg: `
    ${defs('f3')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f3', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入字符串 s')}
    ${ar('f3', 280, 128, 158)}
    ${proc(160, 158, 240, 44, 'dct = { }　(空字典)')}
    ${ar('f3', 280, 202, 232)}
    ${proc(160, 232, 240, 44, '依次取字符 ch ∈ s')}
    ${ar('f3', 280, 276, 306)}
    ${dec(280, 346, 'ch 已在 dct 中 ?')}
    <text x="400" y="338" font-size="12" fill="#64748b">是</text>
    <text x="300" y="396" font-size="12" fill="#64748b">否</text>
    ${ar('f3', 280, 386, 422)}
    ${proc(160, 422, 240, 44, 'dct[ch] = 1　(首次出现)')}
    ${ar('f3', 280, 466, 492)}
    <path d="M390,346 L470,346 L470,514 L280,514" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f3)"/>
    <!-- 是分支：计数 +1，放在右侧 -->
    <rect x="470" y="325" width="88" height="42" rx="6" fill="#306898"/>
    <text x="514" y="351" text-anchor="middle" font-size="12">dct[ch]+=1</text>
    ${io(170, 492, 220, 44, '输出字典 dct')}
    ${ar('f3', 280, 536, 562)}
    ${oval(280, 636, '结束', '#dc2626')}
  `
};

/* 图4：两个列表的交集与差集 */
const FLOW_SETOP = {
  title: '流程图：求两列表的交集与差集',
  viewBox: '0 0 560 590',
  maxWidth: 600,
  svg: `
    ${defs('f4')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f4', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入列表 A、B')}
    ${ar('f4', 280, 128, 158)}
    ${proc(150, 158, 260, 44, 'sa = set(A);  sb = set(B)')}
    ${ar('f4', 280, 202, 232)}
    ${proc(150, 232, 260, 44, 'both = sa &amp; sb　(交集)')}
    ${ar('f4', 280, 276, 306)}
    ${proc(150, 306, 260, 44, 'onlyA = sa - sb　(仅 A 有)')}
    ${ar('f4', 280, 350, 380)}
    ${io(170, 380, 220, 44, '输出 both 和 onlyA')}
    ${ar('f4', 280, 424, 450)}
    ${oval(280, 524, '结束', '#dc2626')}
  `
};

/* 图5：成绩统计（字典遍历） */
const FLOW_SCORE = {
  title: '流程图：学生成绩统计',
  viewBox: '0 0 560 660',
  maxWidth: 600,
  svg: `
    ${defs('f5')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f5', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入成绩字典 dct')}
    ${ar('f5', 280, 128, 158)}
    ${proc(150, 158, 260, 44, 'total = 0;  best = ""')}
    ${ar('f5', 280, 202, 232)}
    ${proc(150, 232, 260, 44, '取 (姓名, 分数) ∈ dct')}
    ${ar('f5', 280, 276, 306)}
    ${proc(150, 306, 260, 44, 'total += 分数')}
    ${ar('f5', 280, 350, 380)}
    ${dec(280, 420, '分数 &gt; best 分数 ?')}
    <text x="400" y="412" font-size="12" fill="#64748b">是</text>
    <text x="300" y="470" font-size="12" fill="#64748b">否</text>
    ${ar('f5', 280, 460, 496)}
    ${proc(150, 496, 260, 44, 'best = 姓名')}
    ${ar('f5', 280, 540, 566)}
    <path d="M390,420 L470,420 L470,588 L280,588" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f5)"/>
    ${io(170, 566, 220, 44, '输出平均分与最高分')}
    ${ar('f5', 280, 610, 636)}
    ${oval(280, 636, '结束', '#dc2626')}
  `
};

/* 图6：zip 合成字典并筛选 */
const FLOW_ZIP = {
  title: '流程图：两列表合成字典并筛选',
  viewBox: '0 0 560 660',
  maxWidth: 600,
  svg: `
    ${defs('f6')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f6', 280, 54, 84)}
    ${io(170, 84, 220, 44, '输入 keys、values')}
    ${ar('f6', 280, 128, 158)}
    ${proc(150, 158, 260, 44, 'dct = dict(zip(k, v))')}
    ${ar('f6', 280, 202, 232)}
    ${proc(150, 232, 260, 44, 'result = { }　(空字典)')}
    ${ar('f6', 280, 276, 306)}
    ${proc(150, 306, 260, 44, '取 (k, v) ∈ dct.items()')}
    ${ar('f6', 280, 350, 380)}
    ${dec(280, 420, 'v &gt;= 60 ?')}
    <text x="400" y="412" font-size="12" fill="#64748b">是</text>
    <text x="300" y="470" font-size="12" fill="#64748b">否</text>
    ${ar('f6', 280, 460, 496)}
    ${proc(150, 496, 260, 44, 'result[k] = v')}
    ${ar('f6', 280, 540, 566)}
    <path d="M390,420 L470,420 L470,588 L280,588" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f6)"/>
    ${io(170, 566, 220, 44, '输出 result')}
    ${ar('f6', 280, 610, 636)}
    ${oval(280, 636, '结束', '#dc2626')}
  `
};


/* ============================================================
 * 练习题数据
 * ============================================================ */
window.EXERCISES = [
  /* ---------- 选择题 ---------- */
  {
    id: 'c1', type: 'chooser',
    title: '列表切片的结果',
    desc: '执行 <code>num = [3,5,7,9,11,13,15]</code> 后，<code>num[1:7:2]</code> 的结果是？',
    options: ['[5, 7, 9]', '[5, 9, 13]', '[7, 9, 11]', '[5, 7, 9, 11, 13]'],
    answer: 1,
    explanation: '切片 <code>[1:7:2]</code> 表示从索引 1 开始、到索引 7（不含）结束、步长为 2，即取索引 1、3、5 对应的元素：5、9、13。'
  },
  {
    id: 'c2', type: 'chooser',
    title: 'sort() 的返回值',
    desc: '执行 <code>b = [3,1,2]; x = b.sort()</code> 后，<code>x</code> 的值是？',
    options: ['[1, 2, 3]', 'None', '[3, 1, 2]', '报错'],
    answer: 1,
    explanation: '<code>sort()</code> 是<strong>原地排序</strong>，返回值是 <code>None</code>。想要得到排序后的<strong>新列表</strong>，应该用 <code>sorted(b)</code>。这是最经典的坑。'
  },
  {
    id: 'c3', type: 'chooser',
    title: '单元素元组',
    desc: '以下哪个表达式创建的是<strong>元组</strong>？',
    options: ['<code>(10)</code>', '<code>(10,)</code>', '<code>()</code>', '<code>10</code>'],
    answer: 1,
    explanation: '单元素元组<strong>必须加逗号</strong>：<code>(10,)</code> 才是元组；<code>(10)</code> 只是加了括号的整数 10。'
  },
  {
    id: 'c4', type: 'chooser',
    title: '空集合的创建',
    desc: '要创建一个空集合，正确的写法是？',
    options: ['<code>{}</code>', '<code>set()</code>', '<code>[]</code>', '<code>set{}</code>'],
    answer: 1,
    explanation: '<code>{}</code> 创建的是<strong>空字典</strong>；空集合必须用 <code>set()</code>。'
  },
  {
    id: 'c5', type: 'chooser',
    title: '字典的键',
    desc: '下列哪一项<strong>可以</strong>作为字典的键？',
    options: ['<code>[1, 2]</code>（列表）', '<code>{1: "a"}</code>（字典）', '<code>(1, 2)</code>（元组）', '<code>{1, 2}</code>（集合）'],
    answer: 2,
    explanation: '字典的键必须<strong>可哈希（不可变）</strong>。列表、字典、集合都是可变类型，不能作键；元组是不可变类型，可以作键。'
  },
  {
    id: 'c6', type: 'chooser',
    title: '生成器的特性',
    desc: '执行 <code>gr = (x for x in range(3))</code> 后，先 <code>list(gr)</code> 再 <code>tuple(gr)</code>，第二次的结果是？',
    options: ['<code>(0, 1, 2)</code>', '<code>()</code>（空）', '报错', '<code>(0, 1, 2, 0, 1, 2)</code>'],
    answer: 1,
    explanation: '生成器具有<strong>惰性求值</strong>特点，元素是<strong>一次性</strong>的。第一次 <code>list(gr)</code> 就把元素消耗光了，第二次 <code>tuple(gr)</code> 得到空元组。'
  },
  {
    id: 'c7', type: 'chooser',
    title: 'zip() 的长度规则',
    desc: '<code>list(zip([1,2,3], ["a","b"]))</code> 的结果是？',
    options: ['<code>[(1,"a"), (2,"b"), (3,None)]</code>', '<code>[(1,"a"), (2,"b")]</code>', '报错', '<code>[(1,"a"), (2,"b"), (3,"")]</code>'],
    answer: 1,
    explanation: '<code>zip()</code> 以<strong>最短</strong>的可迭代对象为准，多余的 3 被丢弃，结果是 <code>[(1, "a"), (2, "b")]</code>。'
  },
  {
    id: 'c8', type: 'chooser',
    title: '浅复制的影响',
    desc: '执行 <code>import copy; a = [[1,2],[3,4]]; b = a.copy(); b[0][0] = 99</code> 后，<code>a</code> 的值是？',
    options: ['<code>[[1,2],[3,4]]</code>', '<code>[[99,2],[3,4]]</code>', '<code>[[1,99],[3,4]]</code>', '报错'],
    answer: 1,
    explanation: '<code>copy()</code> 是<strong>浅复制</strong>，外层列表是新对象，但内层的 <code>[1,2]</code> 仍是<strong>同一个引用</strong>。修改内层会影响原列表。想要完全独立应该用 <code>copy.deepcopy(a)</code>。'
  },

  /* ---------- 填空题 ---------- */
  {
    id: 'f1', type: 'fill',
    title: '列表逆置',
    desc: '把列表 <code>num</code> 原地逆置，应调用哪个方法？',
    question: 'num = [1, 2, 3]\nnum.___()        # 原地逆置，返回 None\nprint(num)       # [3, 2, 1]',
    blanks: ['reverse'],
    explanation: '<code>reverse()</code> 原地逆置列表并返回 <code>None</code>。注意区分：内置函数 <code>reversed()</code> 返回的是 reversed 对象，不改原列表。'
  },
  {
    id: 'f2', type: 'fill',
    title: '字典安全取值',
    desc: '想在键不存在时返回默认值而不报错，应该用字典的哪个方法？',
    question: 'dct = {"a": 1}\nprint(dct.___("b", 0))    # 键不存在，输出 0，不报错',
    blanks: ['get'],
    explanation: '<code>get(key, default)</code> 在键不存在时返回默认值，而 <code>dct[key]</code> 会抛 <code>KeyError</code>。'
  },
  {
    id: 'f3', type: 'fill',
    title: 'reduce 的导入',
    desc: '<code>reduce()</code> 不在内置函数中，需要从哪个标准库导入？',
    question: 'from ___ import reduce\nfrom operator import add\nprint(reduce(add, [1, 2, 3, 4]))   # 10',
    blanks: ['functools'],
    explanation: '<code>reduce()</code> 位于标准库 <code>functools</code> 中，必须先 <code>from functools import reduce</code> 才能使用。'
  },
  {
    id: 'f4', type: 'fill',
    title: '集合去重',
    desc: '用一行代码把列表 <code>lst</code> 中的重复元素去掉（结果仍为列表）。',
    question: 'lst = [1, 2, 2, 3, 3]\nuniq = list(___(lst))     # [1, 2, 3]',
    blanks: ['set'],
    explanation: '集合<strong>自动去重</strong>且元素无序，所以 <code>list(set(lst))</code> 是常用的去重技巧。若需保持原顺序，则要自己写循环或用 <code>dict.fromkeys()</code>。'
  },

  /* ---------- 编程题（含流程图） ---------- */
  {
    id: 'p1', type: 'code',
    title: '筛选大于平均值的元素',
    desc: '给定列表 <code>lst</code>，请输出其中<strong>所有大于平均值</strong>的元素，组成一个新列表。<br>' +
          '要求：结果保持原列表中的<strong>相对顺序</strong>，用 for 循环实现。',
    starterCode: `lst = [85, 62, 90, 71, 55, 88, 76]

# 1. 计算平均值
avg = sum(lst) / len(lst)

# 2. 遍历，把大于平均值的元素加入 result
result = []
for x in lst:
    if x > avg:
        result.append(x)

print("平均值: %.1f" % avg)
print("大于平均值的元素:", result)`,
    flow: FLOW_AVG,
    tests: [
      { input: '', expected: '平均值: 75.3\n大于平均值的元素: [85, 90, 88, 76]' }
    ],
    flexibleMatch: false,
    explanation: '总分 85+62+90+71+55+88+76 = 527，平均值 527/7 ≈ 75.3。大于平均值的元素按原顺序是 85、90、88、76（62、71、55 被淘汰）。'
  },
  {
    id: 'p2', type: 'code',
    title: '列表去重（保持原顺序）',
    desc: '去掉列表中的重复元素，但<strong>保持原有先后顺序</strong>。',
    starterCode: `lst = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3]

seen = set()
result = []
for x in lst:
    if x not in seen:
        result.append(x)
        seen.add(x)

print("原列表:", lst)
print("去重后:", result)`,
    flow: FLOW_UNIQ,
    tests: [
      { input: '', expected: '原列表: [3, 1, 4, 1, 5, 9, 2, 6, 5, 3]\n去重后: [3, 1, 4, 5, 9, 2, 6]' }
    ],
    flexibleMatch: false,
    explanation: '遍历时，若元素<strong>不在</strong> seen 中就加入 result 并登记到 seen；已出现过则跳过。这样既去重又保序。'
  },
  {
    id: 'p3', type: 'code',
    title: '统计字符串中各字符出现次数',
    desc: '输入一个字符串，统计每个字符出现的次数，用<strong>字典</strong>保存结果并输出。<br>' +
          '要求：不使用 collections 模块，自己用 if 判断实现。',
    starterCode: `s = "programming"
dct = {}

for ch in s:
    if ch in dct:
        dct[ch] = dct[ch] + 1
    else:
        dct[ch] = 1

print(dct)`,
    flow: FLOW_FREQ,
    tests: [
      { input: '', expected: "{'p': 1, 'r': 2, 'o': 1, 'g': 2, 'a': 1, 'm': 2, 'i': 1, 'n': 1}" }
    ],
    flexibleMatch: false,
    explanation: '遍历每个字符：已存在则计数 +1，否则置 1。更简洁的写法是 <code>dct[ch] = dct.get(ch, 0) + 1</code>。'
  },
  {
    id: 'p4', type: 'code',
    title: '两个列表的交集与差集',
    desc: '给定两个列表 A、B，求：<br>' +
          '① 同时出现在两个列表中的元素（交集）<br>' +
          '② 只出现在 A 中的元素（差集）<br>' +
          '要求：结果都用 <strong>排序后的列表</strong>输出。',
    starterCode: `A = [1, 2, 3, 4, 5]
B = [3, 4, 5, 6, 7]

sa = set(A)
sb = set(B)

both = sorted(sa & sb)      # 交集：同时属于 A 和 B
onlyA = sorted(sa - sb)     # 差集：属于 A 不属于 B

print("交集:", both)
print("仅 A 有:", onlyA)`,
    flow: FLOW_SETOP,
    tests: [
      { input: '', expected: '交集: [3, 4, 5]\n仅 A 有: [1, 2]' }
    ],
    flexibleMatch: false,
    explanation: '集合运算天然适合"求共同/独有元素"。<code>&</code> 交集得 3,4,5；<code>-</code> 差集得 1,2。'
  },
  {
    id: 'p5', type: 'code',
    title: '学生成绩统计',
    desc: '给定成绩字典，请计算<strong>平均分</strong>并找出<strong>最高分的学生姓名</strong>。<br>' +
          '平均分保留 1 位小数。',
    starterCode: `dct = {"张三": 85, "李四": 92, "王五": 78, "赵六": 92, "孙七": 66}

total = 0
best = ""
bestScore = -1

for name, score in dct.items():
    total = total + score
    if score > bestScore:
        bestScore = score
        best = name

print("平均分: %.1f" % (total / len(dct)))
print("最高分: %s %d 分" % (best, bestScore))`,
    flow: FLOW_SCORE,
    tests: [
      { input: '', expected: '平均分: 82.6\n最高分: 李四 92 分' }
    ],
    flexibleMatch: false,
    explanation: '总分 413 / 5 = 82.6。最高分 92 分，李四和赵六都是 92，但因为用的是严格大于 <code>&gt;</code>，先遍历到的"李四"会保留下来。'
  },
  {
    id: 'p6', type: 'code',
    title: '用 zip 合成字典并筛选及格者',
    desc: '给定姓名列表和分数列表，先用 <code>zip()</code> 合成字典，再筛选出<strong>分数 ≥ 60</strong> 的同学，输出新字典。',
    starterCode: `names = ["张三", "李四", "王五", "赵六"]
scores = [85, 45, 72, 58]

# 1. 用 zip 合成字典
dct = dict(zip(names, scores))
print("全部:", dct)

# 2. 筛选及格（>= 60）
passed = {}
for k, v in dct.items():
    if v >= 60:
        passed[k] = v

print("及格:", passed)`,
    flow: FLOW_ZIP,
    tests: [
      { input: '', expected: "全部: {'张三': 85, '李四': 45, '王五': 72, '赵六': 58}\n及格: {'张三': 85, '王五': 72}" }
    ],
    flexibleMatch: false,
    explanation: '<code>zip()</code> 把姓名和分数一一配对，<code>dict()</code> 转成字典。再遍历 items() 把 ≥60 的挑出来即可。'
  }
];
