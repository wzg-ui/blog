/* ============================================================
 * app.js  第7章 Python 文件操作：内容渲染 + 代码运行 + 流程图 + 练习评分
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
    eyebrow: '第 7 章',
    lead: '文件是程序与外部世界交换数据的主要媒介。本章讲解如何用 open() 打开/关闭文件，如何用 read/readline/writelines 等方法读写内容，如何用 seek/tell 定位指针；随后介绍 os / shutil 模块进行目录与文件管理，以及 csv 模块处理结构化数据；最后用几个综合案例把知识串起来。',
    blocks: [
      { type: 'h2', text: '本章知识地图' },
      { type: 'cards', items: [
        { icon: '📂', title: '文件的打开与关闭', desc: 'open() 的 mode 参数、with 语句自动关闭、close() 的重要性。' },
        { icon: '📖', title: '文件内容读写', desc: 'read / readline / readlines 读取；write / writelines 写入；seek / tell 定位。' },
        { icon: '🗂', title: '目录与文件操作', desc: 'os 模块管理目录、shutil.copy 复制、os.rename / os.remove 改名删除。' },
        { icon: '📊', title: 'CSV 文件', desc: '用 pandas 或标准库 csv 创建、读写逗号分隔值文件。' },
        { icon: '🧩', title: '文件操作应用', desc: '合并文件、批量替换、按行统计等综合案例。' }
      ]},
      { type: 'h2', text: '本页包含的内容' },
      { type: 'ol', items: [
        '<strong>7.1 文件的打开与关闭</strong>',
        '<strong>7.2 文件内容的读写操作</strong>：读取 / 写入 / 定位读写',
        '<strong>7.3 文件和目录操作</strong>：目录操作 + 常用文件操作函数',
        '<strong>7.4 CSV 文件</strong>：创建 + 读写',
        '<strong>7.5 文件操作的应用</strong>：合并 / 替换 / 统计',
        '<strong>7.6 本章小结</strong> + <strong>练习题</strong>'
      ]}
    ]
  },

  /* ============= 1. 文件的打开与关闭 ============= */
  {
    id: 'open_close',
    title: '7.1 文件的打开与关闭',
    eyebrow: '第 7 章',
    lead: '对文件读写分三步：打开（open）→ 读写 → 关闭（close）。open() 返回"文件对象"，后续所有读写都通过它完成。',
    blocks: [
      { type: 'h2', text: '7.1.1 打开文件 open()' },
      { type: 'syntax', html: 'fileobject = open(filename[, mode][, encoding])' },
      { type: 'p', html: '参数 <code>filename</code> 是文件名（可含路径）；<code>mode</code> 指定打开方式，默认只读 <code>"r"</code>；<code>encoding</code> 指定文本编码（<strong>只用于文本文件</strong>，推荐 <code>"utf-8"</code>）。open() 返回一个<strong>文件对象</strong>，通过它读写文件。' },
      { type: 'tip', kind: 'warn', title: '三条注意', body:
        '① <code>encoding</code> 必须显式写，否则中文在 Windows 下默认 GBK 容易乱码。<br>' +
        '② 不写 <code>mode</code> 时默认 <code>"r"</code>，<strong>文件不存在会抛异常</strong>。<br>' +
        '③ 文本模式读写的是"字符"，二进制模式（加 <code>b</code>）读写的是"字节"。' },
      { type: 'h2', text: '7.1.2 打开模式 mode' },
      { type: 'table', head: ['模式', '含义', '文件不存在', '能否读', '能否写'], rows: [
        ['r', '只读', '抛异常', '✅', '❌'],
        ['w', '写入（清空原有内容）', '新建', '❌', '✅'],
        ['a', '追加（写到最后）', '新建', '❌', '✅'],
        ['r+', '读写', '抛异常', '✅', '✅'],
        ['w+', '读写（先清空）', '新建', '✅', '✅'],
        ['a+', '读写（追加）', '新建', '✅', '✅'],
        ['b', '二进制（配合以上）', '—', '字节', '字节']
      ]},
      { type: 'tip', kind: 'info', title: 'w 与 a 的区别', body: '<code>w</code> 会<strong>清空</strong>原文件再从头写；<code>a</code> 不清空，新内容<strong>追加到末尾</strong>。二进制模式还有 <code>rb / wb / ab / rb+ / wb+ / ab+</code>，后三者可读可写。' },
      { type: 'h2', text: '7.1.3 示例：只读打开并读出内容' },
      { type: 'code', name: 'open_read.py', stdCode:
`# 先准备一个测试文件（网页运行环境演示用）
with open('test.txt', 'w', encoding='utf-8') as f:
    f.write('Python是程序设计语言')
# 以只读方式打开并读出全部内容
myfile = open('test.txt', 'r', encoding='utf-8')
print(myfile.read())
myfile.close()`, expected: 'Python是程序设计语言' },
      { type: 'h2', text: '7.1.4 示例：用 w 模式写入新内容' },
      { type: 'code', name: 'open_write.py', stdCode:
`# w 模式：文件不存在则新建，存在则清空后写入
myfile = open('test.txt', 'w', encoding='utf-8')
myfile.write('Python应用很广泛')
myfile.close()
# 再打开读回，确认写入成功
with open('test.txt', 'r', encoding='utf-8') as myfile:
    print(myfile.read())`, expected: 'Python应用很广泛' },
      { type: 'h2', text: '7.1.5 用 with 语句（推荐）' },
      { type: 'p', html: '<code>with open(...) as 变量:</code> 会在代码块结束后<strong>自动关闭文件</strong>，无需手写 close()，最不容易出错，推荐使用。' },
      { type: 'code', name: 'open_with.py', stdCode:
`with open('test.txt', 'w', encoding='utf-8') as myfile:
    myfile.write('Python应用很广泛')
# 离开 with 块后文件已自动关闭
with open('test.txt', 'r', encoding='utf-8') as myfile:
    print(myfile.read())`, expected: 'Python应用很广泛' },
      { type: 'h2', text: '7.1.6 关闭文件 close()' },
      { type: 'p', html: '用 open() 打开后，无论读还是写，最后都要 <code>close()</code> 关闭文件，否则可能<strong>数据没真正写盘</strong>或占用系统资源。忘记关闭是新手常见 bug。' },
      { type: 'tip', kind: 'success', title: '最佳实践', body: '永远优先用 <code>with open(...) as f:</code>，它等价"打开 + 最后 close()"，而且即使中间出错也会安全关闭。' }
    ]
  },

  /* ============= 2. 文件内容的读写 ============= */
  {
    id: 'content_ops',
    title: '7.2 文件内容的读写操作',
    eyebrow: '第 7 章',
    lead: '打开文件后，用 read 系列方法读取，用 write 系列方法写入；seek / tell 可以在文件的任意位置读写。',
    blocks: [
      { type: 'h2', text: '7.2.1 读取文件：read / readline / readlines' },
      { type: 'p', html: '三个方法分别按"全部/按行/全部行"读取，都返回<strong>字符串</strong>（readlines 返回字符串列表）。' },
      { type: 'table', head: ['方法', '作用', '说明'], rows: [
        ['read([size])', '读 size 个字符', '省略 size 读全部内容'],
        ['readline([size])', '读一整行（含 \\n）', 'size 小于本行长度时只读 size 个字符'],
        ['readlines([size])', '读所有行 → 列表', '每行都含 \\n']
      ]},
      { type: 'h3', text: '示例：read(size) 读指定字符数' },
      { type: 'code', name: 'read_size.py', stdCode:
`with open('test.txt', 'w', encoding='utf-8') as f:
    f.write('Python应用很广泛')
myfile = open('test.txt', 'r', encoding='utf-8')
s = myfile.read(6)        # 读前 6 个字符
print(s)
myfile.seek(0)            # 指针回到文件开头
s = myfile.read()         # 读全部内容
print(s)
myfile.close()`, expected: 'Python\nPython应用很广泛' },
      { type: 'h3', text: '示例：readline() 按行读' },
      { type: 'code', name: 'read_line.py', stdCode:
`with open('test.txt', 'w', encoding='utf-8') as f:
    f.write('Python应用很广泛')
myfile = open('test.txt', 'r', encoding='utf-8')
print(myfile.readline(6))   # 读前 6 个字符
myfile.seek(0)
print(myfile.readline(12))  # 读前 12 个字符（本行只有 8 个）
myfile.seek(0)
print(myfile.readline())    # 读完整一行
myfile.close()`, expected: 'Python\nPython应用很广泛\nPython应用很广泛' },
      { type: 'h3', text: '示例：readlines() 读全部行' },
      { type: 'code', name: 'read_lines.py', stdCode:
`with open('mytest.txt', 'w', encoding='utf-8') as f:
    f.write('Python应用很广泛\\nJAVA应用很广泛\\nC语言应用很广泛')
with open('mytest.txt', 'r', encoding='utf-8') as myfile:
    print(myfile.readlines(4))   # size 很小，只取到第一行
    myfile.seek(0)
    print(myfile.readlines())`, expected: "['Python应用很广泛\\n']\n['Python应用很广泛\\n', 'JAVA应用很广泛\\n', 'C语言应用很广泛']" },
      { type: 'tip', kind: 'danger', title: '注意换行符 \\n', body: 'readline / readlines 读到的每行都<strong>自带末尾的 \\n</strong>。比较或处理时记得先 <code>.strip()</code> 去掉，否则容易多出空行。' },
      { type: 'h2', text: '7.2.2 写入文件：write / writelines' },
      { type: 'p', html: '<code>write(string)</code> 写入字符串，<strong>不会自动加换行</strong>，需自己写 <code>\\n</code>；<code>writelines(seq)</code> 把字符串序列依次写入，也<strong>不加换行</strong>。' },
      { type: 'h3', text: '示例：write() 写入' },
      { type: 'code', name: 'write_demo.py', stdCode:
`myfile = open('test.txt', 'w+', encoding='utf-8')
myfile.write('Python支持很多扩展库\\n')   # 手动加换行
myfile.write('Python语言非常受欢迎')       # 这行不换行
myfile.seek(0)
print(myfile.read())
myfile.close()`, expected: 'Python支持很多扩展库\nPython语言非常受欢迎' },
      { type: 'h3', text: '示例：writelines() 写入序列' },
      { type: 'code', name: 'writelines_demo.py', stdCode:
`myfile = open('test.txt', 'w+', encoding='utf-8')
lst = ['Python\\n', 'Java\\n']
myfile.writelines(lst)   # 每个字符串本身带 \\n，所以各占一行
myfile.seek(0)
print(myfile.read())
myfile.close()`, expected: 'Python\nJava' },
      { type: 'tip', kind: 'warn', title: 'write 的三个注意', body:
        '① 只能写<strong>字符串</strong>（二进制模式写字节串）；<br>' +
        '② 写入会<strong>覆盖</strong>原文件内容（w/w+ 模式）；<br>' +
        '③ 写完指针停在<strong>文件末尾</strong>，要读需先 <code>seek(0)</code>。' },
      { type: 'h2', text: '7.2.3 定位读写：seek / tell' },
      { type: 'p', html: '想从指定位置读写，用 <code>seek()</code> 移动文件指针，用 <code>tell()</code> 查看当前位置。' },
      { type: 'syntax', html: 'fileobject.seek(cookie, whence)<br>whence: 0=文件头(默认)  1=当前位置  2=文件尾' },
      { type: 'table', head: ['whence', '含义'], rows: [
        ['0', '从文件头偏移 cookie'],
        ['1', '从当前位置偏移 cookie'],
        ['2', '从文件尾偏移 cookie']
      ]},
      { type: 'h3', text: '示例：seek / tell 精确定位' },
      { type: 'code', name: 'seek_demo.py', stdCode:
`with open('test.txt', 'w', encoding='utf-8') as f:
    f.write('0123456789')      # 10 个数字，便于精确定位
f = open('test.txt', 'r', encoding='utf-8')
print(f.read(4))   # 读 4 个字符
print(f.tell())    # 当前指针位置 = 4
f.seek(0)          # 回到文件头
print(f.read(8))   # 读 8 个字符
f.seek(0, 2)       # whence=2：移到文件尾
print(f.tell())    # 文件总长 = 10
print(f.read())    # 已在末尾，读到空串
f.close()`, expected: '0123\n4\n01234567\n10\n' },
      { type: 'h3', text: '示例：tell() 与中文的字节位置' },
      { type: 'code', name: 'tell_demo.py', stdCode:
`myfile = open('test.txt', 'w+', encoding='utf-8')
myfile.write('Python是程序设计语言')
print(myfile.tell())   # 当前指针位置（字节）`, expected: '27' },
      { type: 'tip', kind: 'danger', title: '中文占 3 个字节！', body: '在文本模式下，<code>tell()</code> 返回的是<strong>字节偏移</strong>：英文字母/数字占 1 字节，<strong>中文在 UTF-8 下占 3 字节</strong>。所以 <code>Python是程序设计语言</code>（6 个英文 + 7 个中文）的 tell() = 6×1 + 7×3 = <strong>27</strong>。用 seek 定位中文文件时要心里有数。' }
    ]
  },

  /* ============= 3. 文件和目录操作 ============= */
  {
    id: 'dir_ops',
    title: '7.3 文件和目录操作',
    eyebrow: '第 7 章',
    lead: '除了读写内容，还能用 os 模块管理目录（获取/切换/新建/判断/列出/删除），用 shutil / os 管理文件（复制/改名/删除）。',
    blocks: [
      { type: 'h2', text: '7.3.1 目录操作（os 模块）' },
      { type: 'table', head: ['函数', '作用', '类比 Windows 命令'], rows: [
        ['os.getcwd()', '获取当前工作目录', '—'],
        ['os.chdir(path)', '切换到指定目录', 'cd'],
        ['os.makedirs(path)', '递归新建目录', 'md'],
        ['os.path.exists(path)', '判断目录/文件是否存在', '—'],
        ['os.listdir([path])', '列出目录内容', 'dir'],
        ['os.path.isdir(s)', 's 是否为目录', '—'],
        ['os.path.isfile(s)', 's 是否为文件', '—'],
        ['os.rmdir(s)', '删除空目录', 'rm（仅空目录）']
      ]},
      { type: 'h3', text: '示例：新建、切换、判断、列出目录' },
      { type: 'code', name: 'dir_demo.py', stdCode:
`import os
os.makedirs('sandbox/demo', exist_ok=True)
print(os.path.exists('sandbox/demo'))          # 目录存在吗？
os.makedirs('sandbox/demo/pdffile/2023', exist_ok=True)
print(os.listdir('sandbox'))                   # 列出 sandbox 下内容
print(os.path.isdir('sandbox/demo'), os.path.isfile('sandbox/demo'))  # 是目录？是文件？
os.rmdir('sandbox/demo/pdffile/2023')          # 删除空目录
print(os.listdir('sandbox/demo'))`, expected: "True\n['demo']\nTrue False\n['pdffile']" },
      { type: 'tip', kind: 'warn', title: 'os.rmdir 只能删空目录', body: '目录里还有子目录或文件时 <code>os.rmdir()</code> 会报错；非空目录要先用 <code>shutil.rmtree()</code> 递归删除（危险，慎用）。' },
      { type: 'h2', text: '7.3.2 常用文件操作函数' },
      { type: 'table', head: ['函数', '作用'], rows: [
        ['shutil.copy(src, dst)', '复制文件（src→dst）'],
        ['os.rename(src, dst)', '重命名文件或目录'],
        ['os.remove(path)', '删除文件']
      ]},
      { type: 'h3', text: '示例：复制、改名、删除文件' },
      { type: 'code', name: 'fileops_demo.py', stdCode:
`import os, shutil
os.makedirs('work', exist_ok=True)
os.chdir('work')                       # 进入 work 目录，避免污染课程根目录
with open('src.txt', 'w', encoding='utf-8') as f:
    f.write('hello')
shutil.copy('src.txt', 'dst.txt')      # 复制文件
print(sorted(os.listdir('.')))
os.rename('dst.txt', 'ren.txt')        # 改名
print(sorted(os.listdir('.')))
os.remove('ren.txt')                   # 删除文件
print(sorted(os.listdir('.')))`, expected: "['dst.txt', 'src.txt']\n['ren.txt', 'src.txt']\n['src.txt']" },
      { type: 'tip', kind: 'danger', title: '删除不可逆！', body: 'os.remove / shutil.rmtree 是<strong>物理删除</strong>，不经过回收站。写脚本批量删除前，一定先用 <code>os.path.exists</code> / 打印预览确认目标，避免误删重要文件。' }
    ]
  },

  /* ============= 4. CSV 文件 ============= */
  {
    id: 'csv_file',
    title: '7.4 CSV 文件',
    eyebrow: '第 7 章',
    lead: 'CSV（逗号分隔值）是纯文本表格格式，每行一条记录，字段间用逗号分隔。可用 pandas 创建，也可用标准库 csv 读写。',
    blocks: [
      { type: 'h2', text: '7.4.1 CSV 文件简介与创建' },
      { type: 'p', html: 'CSV 由若干"字段数相同"的行组成，一行一个样本；可用 Excel、记事本打开，也可用 Python 生成。Excel 的表格能"另存为 CSV"。' },
      { type: 'tip', kind: 'info', title: '用 pandas 创建（本地环境）', body:
        'pandas 是数据分析常用库，<code>df.to_csv()</code> 可一键导出 CSV。但 pandas 体积较大（约 30MB），<strong>浏览器环境未预装</strong>，建议在本地 Anaconda / Jupyter 中运行。下面给出等价的、可在本网页运行的<strong>标准库 csv 版本</strong>。' },
      { type: 'syntax', html:
        "import pandas as pd<br>data = [[43,44],[35,45],[42,38]]<br>index = ['孙同学','江同学','张同学']<br>columns = ['客观题','主观题']<br>df = pd.DataFrame(data, index=index, columns=columns)<br>df.to_csv('result.csv')" },
      { type: 'h2', text: '7.4.2 CSV 读写（标准库 csv 模块）' },
      { type: 'p', html: '标准库 <code>csv</code> 提供 <code>reader()</code> / <code>writer()</code>：<code>writerow()</code> 写一行，<code>writerows()</code> 写多行；reader 逐行迭代得到"字符串列表"。' },
      { type: 'code', name: 'csv_rw.py', stdCode:
`from csv import reader, writer
# 写入
with open('result.csv', 'w', newline='', encoding='utf-8') as mf:
    wr = writer(mf)
    wr.writerow(['汪同学', 25, 35])
    wr.writerow(['吴同学', 37, 40])
# 读出并显示
with open('result.csv', encoding='utf-8') as mf:
    for line in reader(mf):
        if line:
            print(line)`, expected: "['汪同学', '25', '35']\n['吴同学', '37', '40']" },
      { type: 'tip', kind: 'success', title: 'reader 读出来都是字符串', body: 'csv 读出的每个字段都是<strong>字符串</strong>。要做数值计算记得先 <code>int()</code> / <code>float()</code> 转换（如上例的年龄是 <code>\'25\'</code> 不是 <code>25</code>）。' }
    ]
  },

  /* ============= 5. 文件操作的应用 ============= */
  {
    id: 'applications',
    title: '7.5 文件操作的应用',
    eyebrow: '第 7 章',
    lead: '把前面知识串起来：合并多个文件、批量替换文本、按行统计——这些都是真实项目中高频的文件处理任务。',
    blocks: [
      { type: 'h2', text: '7.5.1 合并多个文件' },
      { type: 'p', html: '把 test1.txt、test2.txt 的内容合并到 test3.txt：逐个读出追加到列表，再一次性写入。' },
      { type: 'code', name: 'merge_files.py', stdCode:
`with open('test1.txt', 'w', encoding='utf-8') as f:
    f.write('第一行内容\\n第二行内容\\n')
with open('test2.txt', 'w', encoding='utf-8') as f:
    f.write('第三行内容\\n')

lst = []
def readfile(file, lst):
    with open(file, 'r+', encoding='utf-8') as mf:
        for line in mf.readlines():
            lst.append(line)
    return lst

readfile('test1.txt', lst)
readfile('test2.txt', lst)
with open('test3.txt', 'w', encoding='utf-8') as mf:
    mf.writelines(lst)

with open('test3.txt', encoding='utf-8') as f:
    print(f.read())`, expected: '第一行内容\n第二行内容\n第三行内容' },
      { type: 'h2', text: '7.5.2 批量替换文本' },
      { type: 'p', html: '把 test3.txt 中所有"应用"改成"使用"：逐行读、替换、再写回。' },
      { type: 'code', name: 'replace_text.py', stdCode:
`with open('test3.txt', 'w', encoding='utf-8') as f:
    f.write('Python应用很广泛\\nJava应用很广泛\\n')

lst = []
with open('test3.txt', 'r', encoding='utf-8') as mf:
    for line in mf.readlines():
        tline = line.replace('应用', '使用')
        lst.append(tline)
with open('test3.txt', 'w', encoding='utf-8') as mf:
    mf.writelines(lst)

with open('test3.txt', encoding='utf-8') as f:
    print(f.read())`, expected: 'Python使用很广泛\nJava使用很广泛' },
      { type: 'h2', text: '7.5.3 按行统计（CSV）' },
      { type: 'p', html: '读取 order.csv（商品近 10 天销售额），计算每种商品的平均销售额。注意第 1 列是名称，后面才是数字。' },
      { type: 'code', name: 'avg_sales.py', stdCode:
`from csv import reader
with open('order.csv', 'w', encoding='utf-8') as f:
    f.write('商品甲,10,20,30,40,50,60,70,80,90,100\\n')
    f.write('商品乙,15,25,35,45,55,65,75,85,95,105\\n')

with open('order.csv', 'r', encoding='utf-8') as mf:
    for line in reader(mf):
        n = len(line)
        s = 0
        for i in range(1, n):
            s = s + eval(line[i])
        print(round(s / (n - 1), 2))`, expected: '55.0\n60.0' },
      { type: 'tip', kind: 'info', title: '思路小结', body: '文件批量处理套路几乎都是：<strong>打开 → 逐行读 → 处理（统计/替换/过滤）→ 关闭/写回</strong>。把"一行一行的循环"和"列表暂存"组合起来，就能应对大多数文本处理需求。' }
    ]
  },

  /* ============= 6. 小结 ============= */
  {
    id: 'summary',
    title: '7.6 本章小结',
    eyebrow: '第 7 章',
    lead: '回顾本章核心知识点，然后进入练习题。',
    blocks: [
      { type: 'h2', text: '本章要点' },
      { type: 'ul', items: [
        '文件的<strong>打开与关闭</strong>：open() 的 mode（r/w/a/r+/w+/a+ 及 b），推荐 <code>with open()</code> 自动关闭。',
        '文件<strong>内容读写</strong>：read / readline / readlines 读取；write / writelines 写入（不自动换行）。',
        '<strong>定位读写</strong>：seek(cookie, whence) 移动指针，tell() 查看位置；中文在 UTF-8 占 3 字节。',
        '<strong>目录与文件操作</strong>：os.getcwd / chdir / makedirs / listdir / rmdir；shutil.copy 复制、os.rename 改名、os.remove 删除。',
        '<strong>CSV 文件</strong>：pandas 创建，标准库 csv 的 reader / writer 读写，读出字段都是字符串。',
        '<strong>综合应用</strong>：文件合并、批量替换、按行统计。'
      ]},
      { type: 'tip', kind: 'success', title: '易错速记', body:
        '① 文本读写务必加 <code>encoding="utf-8"</code>；<br>' +
        '② write 不会自动加换行，循环写多行要自己在末尾加 <code>\\n</code>；<br>' +
        '③ 写完要读，先 <code>seek(0)</code>；<br>' +
        '④ with 语句比手写 close() 更安全；<br>' +
        '⑤ os.rmdir 只能删空目录，删除不可逆要谨慎。' },
      { type: 'divider' }
    ]
  },

  /* ============= 7. 练习题 ============= */
  {
    id: 'exercises',
    isExercise: true,
    title: '练习题',
    eyebrow: '第 7 章',
    lead: '巩固本章知识：选择题考查概念，填空题考查 API，编程题在浏览器里真实运行 Python 并自动评分（每题配有流程图）。'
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
  const STORAGE_KEY = 'py-ch7-exercises-v1';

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
    const py = await ensurePyodide();
    const results = [];
    const fixturePaths = new Set(ex.tests.flatMap(test => Object.keys(test.files || {})));
    let allOk = true;
    for (let i = 0; i < ex.tests.length; i++) {
      const t = ex.tests[i];
      // Each sample gets exactly its own files, including when a test is rerun.
      for (const path of fixturePaths) {
        if (py.FS.analyzePath(path).exists) py.FS.unlink(path);
      }
      // 预先在 Pyodide 虚拟文件系统写入测试用文件（如有）
      // 用 Python 自身的 open() 写入，保证与练习代码 open() 的 cwd 一致
      if (py && t.files) {
        try {
          const prep = Object.entries(t.files).map(([fn, content]) => {
            const d = JSON.stringify(fn);
            const c = JSON.stringify(content);
            return `import os\n_dir=${JSON.stringify(fn.split('/').slice(0, -1).join('/'))}\nif _dir:\n    os.makedirs(_dir, exist_ok=True)\nwith open(${d}, 'w', encoding='utf-8') as _f:\n    _f.write(${c})`;
          }).join('\n');
          py.runPython(prep);
        } catch (_) {}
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
      const inputText = t.input ? `输入: <code>${esc(t.input)}</code>` : '无输入';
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
