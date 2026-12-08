/* ============================================================
 * exercises.js  第7章 Python 文件操作 练习题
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
 * ========================================================= */

/* 图1：统计文件行数 */
const FLOW_LINES = {
  title: '流程图：统计文件行数',
  viewBox: '0 0 560 640',
  maxWidth: 600,
  svg: `
    ${defs('f1')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f1', 280, 54, 84)}
    ${io(170, 84, 220, 44, '文件名 data.txt')}
    ${ar('f1', 280, 128, 158)}
    ${proc(150, 158, 260, 44, 'open(data.txt) 只读')}
    ${ar('f1', 280, 202, 232)}
    ${proc(160, 232, 240, 44, 'count = 0')}
    ${ar('f1', 280, 276, 306)}
    ${proc(150, 306, 260, 44, '逐行 for line in f')}
    ${ar('f1', 280, 350, 386)}
    ${proc(160, 386, 240, 44, 'count += 1')}
    ${ar('f1', 280, 430, 456)}
    <path d="M410,350 L470,350 L470,490 L280,490" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f1)"/>
    ${io(170, 490, 220, 44, '输出 count')}
    ${ar('f1', 280, 534, 560)}
    ${proc(150, 560, 260, 44, 'f.close()')}
    ${ar('f1', 280, 604, 624)}
    ${oval(280, 636, '结束', '#dc2626')}
  `
};

/* 图2：统计含关键字的行数 */
const FLOW_KEYLINE = {
  title: '流程图：统计包含 "Python" 的行数',
  viewBox: '0 0 560 720',
  maxWidth: 600,
  svg: `
    ${defs('f2')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f2', 280, 54, 84)}
    ${proc(150, 84, 260, 44, 'open(data.txt) 只读')}
    ${ar('f2', 280, 128, 158)}
    ${proc(160, 158, 240, 44, 'count = 0')}
    ${ar('f2', 280, 202, 232)}
    ${proc(150, 232, 260, 44, 'for line in f')}
    ${ar('f2', 280, 276, 312)}
    ${dec(280, 352, "'Python' in line?")}
    <text x="400" y="344" font-size="12" fill="#64748b">是</text>
    <text x="300" y="400" font-size="12" fill="#64748b">否</text>
    ${ar('f2', 280, 392, 428)}
    ${proc(160, 428, 240, 44, 'count += 1')}
    ${ar('f2', 280, 472, 498)}
    <path d="M410,352 L470,352 L470,540 L280,540" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f2)"/>
    ${io(170, 498, 220, 44, '输出 count')}
    ${ar('f2', 280, 542, 568)}
    ${proc(150, 568, 260, 44, 'f.close()')}
    ${ar('f2', 280, 612, 638)}
    ${oval(280, 660, '结束', '#dc2626')}
  `
};

/* 图3：复制文件 */
const FLOW_COPY = {
  title: '流程图：复制文件 source.txt → copy.txt',
  viewBox: '0 0 560 640',
  maxWidth: 600,
  svg: `
    ${defs('f3')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f3', 280, 54, 84)}
    ${proc(140, 84, 280, 44, 'open(source.txt) 读')}
    ${ar('f3', 280, 128, 158)}
    ${proc(150, 158, 260, 44, 'content = f.read()')}
    ${ar('f3', 280, 202, 232)}
    ${proc(140, 232, 280, 44, 'open(copy.txt, "w") 写')}
    ${ar('f3', 280, 276, 306)}
    ${proc(150, 306, 260, 44, 'g.write(content)')}
    ${ar('f3', 280, 350, 380)}
    ${proc(140, 380, 280, 44, 'g.close(); f.close()')}
    ${ar('f3', 280, 424, 454)}
    ${io(170, 454, 220, 44, '输出 复制完成')}
    ${ar('f3', 280, 498, 524)}
    ${oval(280, 596, '结束', '#dc2626')}
  `
};

/* 图4：CSV 每行求平均 */
const FLOW_CSVAVG = {
  title: '流程图：CSV 每行求平均分',
  viewBox: '0 0 680 760',
  maxWidth: 640,
  svg: `
    ${defs('f4')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f4', 280, 54, 84)}
    ${proc(150, 84, 260, 44, 'open(scores.csv)')}
    ${ar('f4', 280, 128, 158)}
    ${proc(150, 158, 260, 44, 'for row in reader(f)')}
    ${ar('f4', 280, 202, 232)}
    ${proc(170, 232, 220, 44, 's = 0; n = len(row)')}
    ${ar('f4', 280, 276, 306)}
    ${proc(160, 306, 240, 44, 'for i in 1..n-1')}
    ${ar('f4', 280, 350, 380)}
    ${proc(170, 380, 220, 44, 's += int(row[i])')}
    ${ar('f4', 280, 424, 450)}
    <path d="M400,350 L470,350 L470,472 L280,472" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f4)"/>
    ${proc(150, 450, 260, 44, 'avg = s / (n-1)')}
    ${ar('f4', 280, 494, 520)}
    ${io(170, 520, 220, 44, '输出 avg')}
    ${ar('f4', 280, 564, 590)}
    <path d="M400,202 L500,202 L500,612 L280,612" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f4)"/>
    ${proc(150, 612, 260, 44, 'f.close()')}
    ${ar('f4', 280, 656, 682)}
    ${oval(280, 716, '结束', '#dc2626')}
  `
};

/* 图5：列出目录中的 .txt 文件 */
const FLOW_LISTTXT = {
  title: '流程图：列出 docs 目录下的 .txt 文件',
  viewBox: '0 0 560 700',
  maxWidth: 600,
  svg: `
    ${defs('f5')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('f5', 280, 54, 84)}
    ${proc(150, 84, 260, 44, 'names = os.listdir("docs")')}
    ${ar('f5', 280, 128, 158)}
    ${proc(160, 158, 240, 44, 'result = []')}
    ${ar('f5', 280, 202, 232)}
    ${proc(150, 232, 260, 44, 'for name in names')}
    ${ar('f5', 280, 276, 312)}
    ${dec(280, 352, 'name 以 .txt 结尾?')}
    <text x="410" y="344" font-size="12" fill="#64748b">是</text>
    <text x="300" y="400" font-size="12" fill="#64748b">否</text>
    ${ar('f5', 280, 392, 428)}
    ${proc(160, 428, 240, 44, 'result.append(name)')}
    ${ar('f5', 280, 472, 498)}
    <path d="M410,352 L470,352 L470,520 L280,520" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-f5)"/>
    ${io(170, 498, 220, 44, '输出 len(result)')}
    ${ar('f5', 280, 542, 568)}
    ${proc(150, 568, 260, 44, 'f.close()')}
    ${ar('f5', 280, 612, 638)}
    ${oval(280, 660, '结束', '#dc2626')}
  `
};

/* ============================================================
 * 练习题数据
 * ========================================================= */
window.EXERCISES = [
  /* ---------- 选择题 ---------- */
  {
    id: 'c1', type: 'chooser',
    title: '打开文件时，若省略 mode 参数，默认以哪种方式打开？',
    desc: '回忆 open(filename[, mode][, encoding]) 中 mode 的默认值。',
    options: ['r（只读）', 'w（写入）', 'a（追加）', 'rb（二进制只读）'],
    answer: 0,
    explanation: '不写 mode 时默认 <code>"r"</code>，即只读；文件不存在会抛 FileNotFoundError。'
  },
  {
    id: 'c2', type: 'chooser',
    title: '用 "w" 模式打开一个已经存在的文件，会发生什么？',
    desc: '对比 w 与 a 的语义。',
    options: ['在原内容后面追加', '清空原内容，从头开始写', '什么都不做直接报错', '只读打开，不修改内容'],
    answer: 1,
    explanation: '<code>w</code> 模式会<strong>清空</strong>原文件再从头写；若要保留并追加用 <code>a</code>。'
  },
  {
    id: 'c3', type: 'chooser',
    title: '下列哪种写法能在代码块结束后自动关闭文件？',
    desc: '哪种方式最不容易忘记 close()。',
    options: ['f = open(x); ...; f.close()', 'with open(x) as f: ...', 'open(x).read()', '都行，效果一样'],
    answer: 1,
    explanation: '<code>with open(...) as f:</code> 离开代码块后<strong>自动关闭</strong>文件，即使中间出错也安全，强烈推荐。'
  },
  {
    id: 'c4', type: 'chooser',
    title: 'readlines() 方法返回的数据类型是？',
    desc: '它把所有行读出来后如何组织。',
    options: ['一个长字符串', '字符串列表（每行一项）', '字典', '整数（行数）'],
    answer: 1,
    explanation: 'readlines() 返回<strong>字符串列表</strong>，每个元素是一行（含行尾的 \\n）。'
  },
  {
    id: 'c5', type: 'chooser',
    title: 'write() 方法写入字符串时，会自动在末尾加换行符吗？',
    desc: '需要自己处理换行吗？',
    options: ['会自动加 \\n', '不会，需要手动加 \\n', '只在 w 模式加', '只在 a 模式加'],
    answer: 1,
    explanation: 'write 不会自动换行；循环写多行时要在字符串末尾自己加 <code>\\n</code>。'
  },
  {
    id: 'c6', type: 'chooser',
    title: '想让文件指针从"文件末尾"开始定位，seek(cookie, whence) 的 whence 应取？',
    desc: 'whence=0 文件头，1 当前位置，2 文件尾。',
    options: ['0', '1', '2', '任意值都行'],
    answer: 2,
    explanation: '<code>seek(0, 2)</code> 表示移动到文件尾；结合 <code>tell()</code> 可得到文件总长度。'
  },
  {
    id: 'c7', type: 'chooser',
    title: '在 UTF-8 编码下，一个中文字符通常占用几个字节？',
    desc: '这与 tell() 返回的字节位置有关。',
    options: ['1', '2', '3', '4'],
    answer: 2,
    explanation: 'UTF-8 下中文通常占 <strong>3 字节</strong>，英文/数字占 1 字节，所以含中文文件 tell() 返回的字节数偏大。'
  },
  {
    id: 'c8', type: 'chooser',
    title: '要删除一个"非空"目录（连同里面的文件），正确的函数是？',
    desc: 'os.rmdir 只能删空目录。',
    options: ['os.rmdir()', 'os.remove()', 'shutil.rmtree()', 'os.chdir()'],
    answer: 2,
    explanation: '<code>os.rmdir()</code> 只能删空目录；非空目录用 <code>shutil.rmtree()</code> 递归删除（不可逆，慎用）。'
  },

  /* ---------- 填空题 ---------- */
  {
    id: 'f1', type: 'fill',
    title: '以只读方式打开文件 test.txt 并指定 UTF-8 编码',
    desc: '在横线处填入合适的 mode 值。',
    question: 'open(\'test.txt\', ___, encoding=\'utf-8\')',
    blanks: ['r'],
    explanation: '只读模式写 <code>"r"</code>（也可不写，因为默认就是 r），但显式写出更清晰。'
  },
  {
    id: 'f2', type: 'fill',
    title: '把字符串列表逐行写入文件',
    desc: '用哪个方法可以一次写入一个序列？',
    question: '把列表 lines 里的字符串写入文件，应使用 f.___(lines)',
    blanks: ['writelines'],
    explanation: '<code>writelines(seq)</code> 把序列中每个字符串写入文件；它本身不加换行，需要每个字符串自带 \\n。'
  },
  {
    id: 'f3', type: 'fill',
    title: '切换当前工作目录',
    desc: '相当于 Windows 的 cd 命令。',
    question: '切换到指定目录 path，使用 os.___(path)',
    blanks: ['chdir'],
    explanation: '<code>os.chdir(path)</code> 改变当前工作目录，之后相对路径都基于它。'
  },
  {
    id: 'f4', type: 'fill',
    title: '读写 CSV 文件要导入的模块',
    desc: 'Python 标准库自带。',
    question: '用标准库读写 CSV 文件，需要 from ___ import reader, writer',
    blanks: ['csv'],
    explanation: '标准库 <code>csv</code> 提供 reader / writer；pandas 也能处理 CSV 但需额外安装。'
  },

  /* ---------- 编程题（含流程图） ---------- */
  {
    id: 'p1', type: 'code',
    title: '统计文件行数',
    desc: '读取 data.txt，统计它一共有多少行，打印行数。',
    starterCode:
`# data.txt 已由测试环境准备好
# 请统计它的行数并打印
with open('data.txt', 'r', encoding='utf-8') as f:
    count = 0
    for line in f:
        count += 1
    print(count)`,
    flow: FLOW_LINES,
    tests: [
      { files: { 'data.txt': 'line one\nline two\nline three\n' }, expected: '3' },
      { files: { 'data.txt': 'a\nb\nc\nd\ne\n' }, expected: '5' }
    ]
  },
  {
    id: 'p2', type: 'code',
    title: '统计包含关键字的行数',
    desc: '读取 data.txt，统计其中包含 "Python" 的行有多少行，打印该数量。',
    starterCode:
`# data.txt 已由测试环境准备好
# 统计包含 "Python" 的行数并打印
with open('data.txt', 'r', encoding='utf-8') as f:
    count = 0
    for line in f:
        if 'Python' in line:
            count += 1
    print(count)`,
    flow: FLOW_KEYLINE,
    tests: [
      { files: { 'data.txt': 'Python很棒\nJava也好\nPython易学\n' }, expected: '2' },
      { files: { 'data.txt': 'hello\nworld\npython\n' }, expected: '0' }
    ]
  },
  {
    id: 'p3', type: 'code',
    title: '复制文件',
    desc: '把 source.txt 的内容复制到 copy.txt（可用 shutil.copy 或 read/write），然后打印 "复制完成"。',
    starterCode:
`# source.txt 已由测试环境准备好
# 请把它的内容复制到 copy.txt，并打印"复制完成"
import shutil
shutil.copy('source.txt', 'copy.txt')
print('复制完成')`,
    flow: FLOW_COPY,
    tests: [
      { files: { 'source.txt': 'hello world\n' }, expected: '复制完成' },
      { files: { 'source.txt': '第一行\n第二行\n' }, expected: '复制完成' }
    ]
  },
  {
    id: 'p4', type: 'code',
    title: 'CSV 每行求平均分',
    desc: 'scores.csv 中每行第一列是姓名，后面是若干整数成绩。请逐行计算平均分（保留 2 位小数）并打印。',
    starterCode:
`# scores.csv 已由测试环境准备好
from csv import reader
with open('scores.csv', 'r', encoding='utf-8') as f:
    for row in reader(f):
        s = 0
        n = len(row)
        for i in range(1, n):
            s += int(row[i])
        print(round(s / (n - 1), 2))`,
    flow: FLOW_CSVAVG,
    tests: [
      { files: { 'scores.csv': '张三,80,90,70\n李四,60,75,90\n' }, expected: '80.0\n75.0' },
      { files: { 'scores.csv': '甲,10,20,30\n乙,100,100,100\n' }, expected: '20.0\n100.0' }
    ]
  },
  {
    id: 'p5', type: 'code',
    title: '列出目录下的 .txt 文件',
    desc: 'docs 目录下有若干文件，请统计其中扩展名为 .txt 的文件数量并打印。',
    starterCode:
`# docs/ 目录已由测试环境准备好
import os
names = os.listdir('docs')
result = []
for name in names:
    if name.endswith('.txt'):
        result.append(name)
print(len(result))`,
    flow: FLOW_LISTTXT,
    tests: [
      { files: { 'docs/a.txt': '', 'docs/b.txt': '', 'docs/c.csv': '', 'docs/d.md': '' }, expected: '2' },
      { files: { 'docs/x.txt': '', 'docs/y.txt': '', 'docs/z.txt': '' }, expected: '3' }
    ]
  }
];
