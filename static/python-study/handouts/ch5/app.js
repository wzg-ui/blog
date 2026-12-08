/* ============================================================
 * app.js  第5章 字符串与正则表达式：内容渲染 + 代码运行 + 流程图 + 练习评分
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
      eyebrow: '第 5 章',
      lead: '字符串是 Python 最常用的数据类型，正则表达式则是处理文本的利器。本章先讲字符串的创建、切片与几十个常用方法，再系统学习正则表达式的语法与 re 模块。',
      blocks: [
        { type: 'h2', text: '三大知识板块' },
        { type: 'cards', items: [
          { icon: '" "', title: '字符串基本操作', desc: '创建与删除、连接扩展、长度计算、索引切片、成员资格判断。' },
          { icon: 'str', title: '字符串常用方法', desc: '查找/统计/替换、分隔连接、大小写转换、对齐、判断、format 格式化。' },
          { icon: 're', title: '正则表达式', desc: '常用符号、re 模块（compile/match/search/findall/sub/split）、爬虫实战。' }
        ]},
        { type: 'h2', text: '本页包含的内容' },
        { type: 'ol', items: [
          '<strong>5.1 字符串基本操作</strong>：创建删除、连接扩展、长度、索引切片、成员判断',
          '<strong>5.2 字符串常用方法</strong>：查找/替换/分隔连接/大小写/对齐/判断/格式化',
          '<strong>5.3 正则表达式简介与常用符号</strong>',
          '<strong>5.4 re 模块</strong>：compile / match / search / findall / sub / split',
          '<strong>5.5 正则表达式应用</strong>：贪婪与非贪婪、网页信息提取',
          '<strong>5.6 本章小结</strong>',
          '<strong>练习题</strong>：选择 / 填空 / 编程题（编程题配流程图）'
        ]}
      ]
    },

    /* ============= 1. 字符串基本操作 ============= */
    {
      id: 'basic',
      title: '5.1 字符串基本操作',
      eyebrow: '第 5 章',
      lead: '字符串用单引号、双引号或三引号界定，是 Python 中最常用的数据类型，且一旦创建其字符不可修改（不可变类型）。',
      blocks: [
        { type: 'h2', text: '5.1.1 字符串的创建与删除' },
        { type: 'p', html: '把字母、数字、汉字或其它符号用<strong>一对引号</strong>括起来就得到字符串。三引号 <code>\'\'\'</code> 可跨多行。用内置函数 <code>str()</code> 可以将其它类型转为字符串。' },
        { type: 'code', name: 'str_create.py', stdCode:
`# 1) 用不同引号创建字符串
s1 = 'abc'
s2 = "你好!"
s3 = '''可跨行
的字符串'''
print(s1, s2)
print(s3)

# 2) str() 把其它类型转换为字符串
lst = [1, 2, 3, 4]
print(str(lst))
print(str(1 + 2))
print(str(True))

# 3) 删除字符串（删除后不能再访问，否则报错）
s = 'abc'
del s
print('已删除变量 s（此后访问会报错）')`,
          expected: 'abc 你好!\n可跨行\n的字符串\n[1, 2, 3, 4]\n3\nTrue\n已删除变量 s（此后访问会报错）' },
        { type: 'tip', kind: 'warn', title: 'del 删除的是变量名', body:
          '<code>del s</code> 删除的是<strong>变量名与对象的绑定</strong>，删除后再访问会抛 <code>NameError</code>。字符串本身不可变，不能像列表那样 <code>s[0] = \'x\'</code> 去改某个字符。' },

        { type: 'h2', text: '5.1.2 字符串的连接与扩展' },
        { type: 'p', html: '虽然字符串元素不可修改，但可以用 <code>+</code> 拼接生成新串，用 <code>*</code> 重复扩展。相邻字符串字面量（仅空格分隔）也会自动拼接。' },
        { type: 'code', name: 'str_concat.py', stdCode:
`s1 = 'hello'
s2 = 'world'
print(s1 + s2)               # 拼接
print(s1 + ' ' + s2)         # 拼接并加空格
print('hello' 'world')       # 相邻的字符串字面量自动拼接
print(s1 * 2)                # 重复扩展
print(s1 * 3)`,
          expected: 'helloworld\nhello world\nhelloworld\nhellohello\nhellohellohello' },

        { type: 'h2', text: '5.1.3 字符串的长度计算' },
        { type: 'p', html: '内置函数 <code>len()</code> 统计字符个数：一个汉字、一个字母、一个数字、一个符号、一个空格都算 1 个字符；<strong>转义字符（如 \\n）只算 1 个</strong>。' },
        { type: 'code', name: 'str_len.py', stdCode:
`s = '学习Python'
print(len(s))              # 汉字、字母都算 1 个字符 -> 8

s = 'hello world'          # 含一个空格
print(len(s))

s = 'hello\\nworld'         # \\n 是转义字符，长度只算 1
print(len(s))

s = 'J\\141v\\141'          # \\141 是八进制表示的字母 a
print(len(s))
print(s)`,
          expected: '8\n11\n11\n4\nJava' },

        { type: 'h2', text: '5.1.4 字符串的索引和切片' },
        { type: 'p', html: '字符串支持<strong>正向索引</strong>（从 0 开始，从左往右）和<strong>反向索引</strong>（从 -1 开始，从右往左）。' },
        { type: 'syntax', html:
`<span class="var">字符串</span>[<span class="var">start</span> : <span class="var">end</span> : <span class="var">step</span>]   <span class="cmt"># 左闭右开，结果不含 end</span>` },
        { type: 'p', html: '<code>start</code> 默认 0，<code>end</code> 默认到末尾，<code>step</code> 默认 1（步长为 1 时可省略）。也可用 <code>for</code> 循环逐个遍历字符。' },
        { type: 'code', name: 'str_index.py', stdCode:
`s = '学习Python程序设计语言'
print(s[0])            # 正向索引：第 1 个字符
print(s[-1])           # 反向索引：最后 1 个
print(s[:8])           # 从头取到索引 7
print(s[8:])           # 从索引 8 取到末尾
print(s[2:8])          # 索引 2~7
print(s[:])            # 整个字符串

# 用 for 循环遍历每个字符
for ch in '风景优美':
    print(ch, end=' ')`,
          expected: '学\n言\n学习Python\n程序设计语言\nPython\n学习Python程序设计语言\n风 景 优 美 ' },

        { type: 'h2', text: '5.1.5 成员资格判断' },
        { type: 'p', html: '用成员运算符 <code>in</code> / <code>not in</code> 判断子串是否存在（<strong>区分大小写</strong>）。' },
        { type: 'code', name: 'str_member.py', stdCode:
`s = '学习Python程序设计语言'
print('程序' in s)             # True
print('计算机程序' not in s)   # True
print('python' in s)           # False（区分大小写）`,
          expected: 'True\nTrue\nFalse' }
      ]
    },

    /* ============= 2. 字符串常用方法 ============= */
    {
      id: 'methods',
      title: '5.2 字符串常用方法',
      eyebrow: '第 5 章',
      lead: '字符串对象自带几十个方法：查找、统计、替换、分隔连接、大小写转换、对齐、判断、格式化。它们都不修改原字符串，而是返回一个新字符串。',
      blocks: [
        { type: 'h2', text: '5.2.1 索引 index / rindex' },
        { type: 'p', html: '<code>index(obj)</code> 返回子串<strong>首次</strong>出现的位置；<code>rindex(obj)</code> 返回<strong>最后</strong>一次出现的位置。找不到会抛 <code>ValueError</code>。' },
        { type: 'syntax', html:
`<span class="var">strname</span>.index(<span class="var">obj</span>[, <span class="var">start</span>[, <span class="var">stop</span>]])` },
        { type: 'code', name: 'str_index_method.py', stdCode:
`s = 'Python是程序设计语言，程序设计语言有多种'
print(s.index('程序'))        # 首次出现位置
print(s.rindex('程序'))       # 最后一次出现位置`,
          expected: '7\n14' },

        { type: 'h2', text: '5.2.2 统计与查询 count / find' },
        { type: 'p', html: '<code>count(obj)</code> 统计子串出现次数；<code>find(obj)</code> 返回子串首次出现的索引，<strong>找不到返回 -1</strong>（不会报错）。' },
        { type: 'code', name: 'str_count_find.py', stdCode:
`s = 'Python是程序设计语言，程序设计语言有多种'
print(s.count('程序'))        # '程序' 出现次数

s2 = 'Python is a programming language.'
print(s2.find('is'))          # 找到，返回首字符索引
print(s2.find('Is'))          # 找不到，返回 -1
print(s2.find('is', 1, 6))    # 在 [1,6) 范围内查找`,
          expected: '2\n7\n-1\n-1' },

        { type: 'h2', text: '5.2.3 替换 replace / maketrans / translate' },
        { type: 'p', html: '<code>replace(old, new[, max])</code> 把 old 换成 new，可指定最多替换 max 次；返回<strong>新</strong>字符串，不改原串。<code>maketrans()</code>+<code>translate()</code> 可做字符级批量映射。' },
        { type: 'code', name: 'str_replace.py', stdCode:
`s = 'Python是程序设计语言，程序设计语言有多种'
print(s.replace('程序设计', '编程'))
print(s)                        # 原字符串不变（字符串不可变）

# maketrans + translate：批量字符映射
table = ''.maketrans('0123456789', '零壹贰叁肆伍陆柒捌玖')
print('Tel:563270'.translate(table))`,
          expected: 'Python是编程语言，编程语言有多种\nPython是程序设计语言，程序设计语言有多种\nTel:伍陆叁贰柒零' },

        { type: 'h2', text: '5.2.4 分隔与连接 split / rsplit / join' },
        { type: 'p', html: '<code>split(sep[, maxsplit])</code> 从左往右分隔，<code>rsplit()</code> 从右往左分隔，返回<strong>列表</strong>；<code>join(seq)</code> 把序列中的元素用指定字符连接成字符串。' },
        { type: 'code', name: 'str_split_join.py', stdCode:
`s = 'Python is  a  programming  language.'
print(s.split())                       # 默认按任意空白分隔（多个空格算一个）
print(s.rsplit(maxsplit=2))           # 从右往左，最多分隔 2 次

lst = ['Python', 'is', 'a', 'programming', 'language.']
print(' '.join(lst))                   # 用空格连接列表
print(''.join(('P', 'y', 't', 'h', 'o', 'n')))     # 拼接元组
print(':'.join(map(str, range(1, 10, 2))))          # 拼接 range`,
          expected: "['Python', 'is', 'a', 'programming', 'language.']\n['Python is  a', 'programming', 'language.']\nPython is a programming language.\nPython\n1:3:5:7:9" },

        { type: 'h2', text: '5.2.5 字母大小写转换' },
        { type: 'p', html: '<code>lower()</code> 全小写、<code>upper()</code> 全大写、<code>capitalize()</code> 句首大写、<code>title()</code> 每个单词首字母大写、<code>swapcase()</code> 大小写互换。' },
        { type: 'code', name: 'str_case.py', stdCode:
`s = 'Python is a programming language.'
print(s.lower())
print(s.upper())
print(s.capitalize())     # 仅句首首字母大写
print(s.title())          # 每个单词首字母大写
print(s.swapcase())       # 大小写互换`,
          expected: 'python is a programming language.\nPYTHON IS A PROGRAMMING LANGUAGE.\nPython is a programming language.\nPython Is A Programming Language.\npYTHON IS A PROGRAMMING LANGUAGE.' },

        { type: 'h2', text: '5.2.6 对齐 ljust / rjust / center' },
        { type: 'p', html: '<code>ljust/rjust/center(width[, fillchar])</code> 把字符串对齐并用 fillchar（默认空格）填充到指定宽度；若指定宽度小于原长则返回原串。' },
        { type: 'code', name: 'str_align.py', stdCode:
`s = 'Python'
print(repr(s.ljust(10)))         # 左对齐，空格填充到 10 位
print(repr(s.rjust(10, '%')))    # 右对齐，% 填充
print(repr(s.center(10, '*')))   # 居中对齐，* 填充
print(repr(s.ljust(4)))          # 宽度小于原长，返回原串` },

        { type: 'h2', text: '5.2.7 测试 startswith / endswith' },
        { type: 'p', html: '<code>startswith()</code> / <code>endswith()</code> 判断字符串是否以指定子串（可放入<strong>元组</strong>）开始 / 结束，返回 True / False。' },
        { type: 'code', name: 'str_startswith.py', stdCode:
`s = 'Python is a programming language.'
print(s.startswith('Python'))          # True
print(s.startswith('python'))          # False（区分大小写）
print(s.endswith(('；', '!', '.')))   # 以元组中任一结尾 -> True`,
          expected: 'True\nFalse\nTrue' },

        { type: 'h2', text: '5.2.8 删除两侧字符 strip / lstrip / rstrip' },
        { type: 'p', html: '<code>lstrip()</code> / <code>rstrip()</code> / <code>strip()</code> 删除左 / 右 / 两侧空白或指定字符（默认空白）。' },
        { type: 'code', name: 'str_strip.py', stdCode:
`s = '   %%Python is a programming language.%%   '
print(repr(s.lstrip()))        # 删除左侧空白
print(repr(s.rstrip()))        # 删除右侧空白
print(repr(s.strip()))         # 删除两侧空白
print(repr(s.strip(' %')))     # 删除两侧空白与字符 %` },

        { type: 'h2', text: '5.2.9 字符判断 is*' },
        { type: 'p', html: '一组以 <code>is</code> 开头的方法用于判断字符串的组成：' },
        { type: 'table', head: ['方法', '含义（满足则返回 True）'], rows: [
          ['<code>isalnum()</code>', '全部由字母或数字组成'],
          ['<code>isalpha()</code>', '全部由字母组成'],
          ['<code>isdigit()</code>', '全部由数字组成'],
          ['<code>isspace()</code>', '全部由空白字符组成'],
          ['<code>islower()</code>', '全部为小写字母'],
          ['<code>isupper()</code>', '全部为大写字母'],
          ['<code>istitle()</code>', '首字母大写（标题风格）']
        ]},
        { type: 'code', name: 'str_is.py', stdCode:
`s = 'Python 3.9'
print(s.isalnum())     # 含空格和 . -> False
print(s.isalpha())     # False
print(s.isdigit())     # False
print('abc'.islower())     # True
print('ABC'.isupper())     # True
print('Python'.istitle())  # True`,
          expected: 'False\nFalse\nFalse\nTrue\nTrue\nTrue' },

        { type: 'h2', text: '5.2.10 格式化字符串 format()' },
        { type: 'p', html: '<code>str.format()</code> 用 <code>{}</code> 占位符把数据按指定格式嵌入字符串。语法：<code>{数据编号:格式化规则}</code>。' },
        { type: 'syntax', html:
`{<span class="var">数据编号</span>:<span class="var">[对齐][符号][#0][宽度][,][.精度][类型]</span>}` },
        { type: 'p', html: '<code>对齐</code>用 <code>^</code>(居中) / <code>&lt;</code>(左) / <code>&gt;</code>(右)，前面可带一个填充字符；<code>,</code> 千分位；<code>.2f</code> 保留 2 位小数；<code>c</code> 把数字当字符。规则顺序必须严格按上表，不能乱序。' },
        { type: 'code', name: 'str_format.py', stdCode:
`# 1) 基本用法：按位置、按关键字
print('My name is {0}, and I am {1}.'.format('Mary', 8))
print('My name is {name}, and I am {age}.'.format(name='Mary', age=8))

# 2) 对齐 + 填充
print('{:>10}'.format('Python'))     # 右对齐，空格填充
print('{:=>10}'.format('Python'))    # 右对齐，= 填充

# 3) 数字格式
print('{:10,}'.format(1100000))      # 千分位分隔
print('{:^13.2f}'.format(110000))    # 居中小数
print('{:>010,}'.format(1100000))    # 0 填充（等价于填充字符设为 0）

# 4) 字符 / 字符串
print('{:<10s}'.format('Python'))    # 左对齐字符串
print('{:=>10c}'.format(65))         # 把 65 转成字符 A，右对齐` },
        { type: 'tip', kind: 'warn', title: 'format 规则顺序', body: '格式化规则必须严格按 <code>[对齐][符号][#0][宽度][千分位][.精度][类型]</code> 的顺序书写，否则会报错。例如 <code>{:>010,}</code> 中的 <code>0</code> 表示用 0 填充。' }
      ]
    },

    /* ============= 3. 正则表达式简介与常用符号 ============= */
    {
      id: 'regex',
      title: '5.3 正则表达式',
      eyebrow: '第 5 章',
      lead: '正则表达式是描述某种规则的字符串，常用于检查、检索、替换符合模式的文本，在数据挖掘与网络爬虫中应用广泛。',
      blocks: [
        { type: 'h2', text: '5.3.1 正则表达式简介' },
        { type: 'p', html: '正则表达式使用特定字符表示语法规则。下面先用一个最简单的例子感受：在文本中查找 <code>"Python"</code> 这个字符串。' },
        { type: 'code', name: 're_first.py', stdCode:
`import re

res = "Java Python C#"        # 要匹配的文本
pattern = r"Python"           # 正则表达式规则
matcher = re.search(pattern, res)
print(matcher.group())        # 打印匹配到的字符串`,
          expected: 'Python' },
        { type: 'tip', kind: 'info', title: '原始字符串 r"..."', body: '正则表达式里大量使用反斜杠 <code>\\</code>（如 <code>\\d</code>）。普通字符串中 <code>"\\d"</code> 要写两个反斜杠，为避免麻烦，<strong>正则几乎都用原始字符串 <code>r"..."</code></strong>，它不处理转义，所见即所得。' },

        { type: 'h2', text: '5.3.2 常用符号' },
        { type: 'h3', text: '1) 单个字符匹配规则' },
        { type: 'table', head: ['符号', '含义'], rows: [
          ['<code>.</code>', '匹配任意 1 个字符（除换行 \\n）'],
          ['<code>\\</code>', '转义，把特殊符号变成普通字符'],
          ['<code>[ ]</code>', '匹配方括号内列举的任意一个字符'],
          ['<code>\\d</code>', '匹配数字 0-9，相当于 [0-9]'],
          ['<code>\\D</code>', '匹配非数字，相当于 [^0-9]'],
          ['<code>\\s</code>', '匹配空白，相当于 [\\t\\n\\r\\f\\v]'],
          ['<code>\\S</code>', '匹配非空白'],
          ['<code>\\w</code>', '匹配字母、数字、下划线，相当于 [a-zA-Z0-9_]'],
          ['<code>\\W</code>', '匹配非字母数字下划线']
        ]},
        { type: 'h3', text: '2) 匹配次数规则' },
        { type: 'table', head: ['符号', '含义'], rows: [
          ['<code>*</code>', '前一个字符出现 0 次或无限次'],
          ['<code>+</code>', '前一个字符出现 1 次或无限次'],
          ['<code>?</code>', '前一个字符出现 0 次或 1 次'],
          ['<code>{m}</code>', '前一个字符出现 m 次'],
          ['<code>{m,}</code>', '前一个字符至少出现 m 次'],
          ['<code>{m,n}</code>', '前一个字符出现 m 到 n 次']
        ]},
        { type: 'h3', text: '3) 匹配模式规则（位置 / 分支）' },
        { type: 'table', head: ['符号', '含义'], rows: [
          ['<code>^</code>', '匹配字符串开头'],
          ['<code>$</code>', '匹配字符串结尾'],
          ['<code>\\b</code>', '匹配单词边界'],
          ['<code>\\B</code>', '匹配非单词边界'],
          ['<code>|</code>', '多个规则满足其一即可']
        ]},
        { type: 'code', name: 're_symbols.py', stdCode:
`import re
text = "我的电话是 025 1234567，备用 025-88886666"
# \\d 匹配数字，{3} 重复 3 次，\\s+ 匹配空白，\\d{3,8} 匹配 3~8 位数字
print(re.findall(r'\\d{3}\\s+\\d{3,8}', text))`,
          expected: "['025 1234567']" }
      ]
    },

    /* ============= 4. re 模块 ============= */
    {
      id: 'remod',
      title: '5.4 re 模块常用函数',
      eyebrow: '第 5 章',
      lead: 'Python 通过内置的 re 模块操作正则表达式。核心函数有 compile、match、search、findall、sub/subn、split。',
      blocks: [
        { type: 'h2', text: '5.4.1 re.compile() 预编译' },
        { type: 'p', html: '<code>re.compile(pattern, flags)</code> 把正则表达式编译成对象，可反复使用并提升效率。<code>flags</code> 常用：<code>re.I</code>（忽略大小写）、<code>re.M</code>（多行）、<code>re.S</code>（让 . 匹配换行）。' },
        { type: 'code', name: 're_compile.py', stdCode:
`import re
pattern = r"hello"
regex = re.compile(pattern, flags=re.I)   # 忽略大小写
text = "Hello world!"
m = re.search(regex, text)
print(m)            # 匹配对象
print(m.group())    # 匹配到的字符串`,
          expected: "<re.Match object; span=(0, 5), match='Hello'>\nHello" },

        { type: 'h2', text: '5.4.2 re.match() 从头匹配' },
        { type: 'p', html: '<code>re.match(pattern, string)</code> 只从<strong>字符串起始位置</strong>匹配，起点不匹配就返回 None。' },
        { type: 'code', name: 're_match.py', stdCode:
`import re
print(re.match(r'C#', 'C# is a programming language.'))
print(re.match(r'is', 'C# is a programming language.'))   # 起点不是 is，失败`,
          expected: "<re.Match object; span=(0, 2), match='C#'>\nNone" },

        { type: 'h2', text: '5.4.3 re.search() 扫描匹配' },
        { type: 'p', html: '<code>re.search(pattern, string)</code> 扫描整个字符串，返回<strong>第一个</strong>成功的匹配；找不到返回 None。' },
        { type: 'code', name: 're_search.py', stdCode:
`import re
m = re.search(r'\\d[a-zA-Z]+', 'b456,2abcd,_123')
print(m)
print(m.group())`,
          expected: "<re.Match object; span=(5, 10), match='2abcd'>\n2abcd" },

        { type: 'h2', text: '5.4.4 re.findall() 找出所有' },
        { type: 'p', html: '<code>re.findall(pattern, string)</code> 返回所有匹配子串组成的<strong>列表</strong>。' },
        { type: 'code', name: 're_findall.py', stdCode:
`import re
print(re.findall(r'[0-9a-zA-Z_]+', 'b456,2abcd,_123'))`,
          expected: "['b456', '2abcd', '_123']" },

        { type: 'h2', text: '5.4.5 re.sub() / re.subn() 替换' },
        { type: 'p', html: '<code>sub()</code> 返回替换后的新字符串；<code>subn()</code> 额外返回替换次数（元组形式）。' },
        { type: 'code', name: 're_sub.py', stdCode:
`import re
res = "bcd456 2ab _123gh"
print(re.sub(r'[a-zA-Z]+', '##', res))
print(re.subn(r'[a-zA-Z]+', '##', res))`,
          expected: "##456 2## _123##\n('##456 2## _123##', 3)" },

        { type: 'h2', text: '5.4.6 re.split() 正则分隔' },
        { type: 'p', html: '<code>re.split(pattern, string)</code> 按<strong>正则表达式</strong>作为分隔符切分字符串（与字符串的 split 按固定字符分隔相对）。' },
        { type: 'code', name: 're_split.py', stdCode:
`import re
s = 'abc12def123gh'
print(re.split(r'\\d+', s))      # 按数字分隔
print(re.split(r'[a-z]+', s))    # 按字母分隔`,
          expected: "['abc', 'def', 'gh']\n['', '12', '123', '']" }
      ]
    },

    /* ============= 5. 正则表达式应用 ============= */
    {
      id: 'app',
      title: '5.5 正则表达式应用',
      eyebrow: '第 5 章',
      lead: '正则最常用于从文本（尤其是网页源码）中按规则提取信息。掌握贪婪与非贪婪的区别是关键。',
      blocks: [
        { type: 'h2', text: '5.5.1 贪婪匹配 vs 非贪婪匹配' },
        { type: 'p', html: 'Python 正则里 <code>*</code>、<code>+</code>、<code>?</code>、<code>{m,n}</code> 这四个量词<strong>默认都是"贪婪"的</strong>：在满足后续模式的前提下，它们会<strong>尽可能多地</strong>吞掉字符。在量词后面加一个 <code>?</code>，就变成"非贪婪 / 懒惰"量词，改为<strong>尽可能少地</strong>匹配——只要后面的模式能接上就立刻停。' },
        { type: 'p', html: '本质区别来自<strong>正则引擎的回溯策略</strong>：贪婪量词先一口气吃满，再从右往左"吐"回去试探，直到后面的模式能匹配；非贪婪量词则先什么也不吃，再从左往右一点点"加"，一满足就停。下面用标签匹配直观感受一下。' },
        { type: 'code', name: 're_tag_compare.py', stdCode:
`import re
s = "<a>x</a><b>y</b>"
# 贪婪 <.*>：从第一个 < 一直吃到最后一个 >
print("贪婪  <.*>  :", re.findall(r'<.*>', s))
# 非贪婪 <.*?>：遇到第一个 > 就停，于是每个标签分别匹配
print("非贪婪 <.*?>:", re.findall(r'<.*?>', s))`,
          expected: "贪婪  <.*>  : ['<a>x</a><b>y</b>']\n非贪婪 <.*?>: ['<a>', '</a>', '<b>', '</b>']" },
        { type: 'tip', kind: 'warn', title: '一个常见误解', body: '非贪婪<strong>不等于"结果一定更短、更安全"</strong>。它只是在<strong>最靠左</strong>能匹配的位置上尽量少匹配。例如 <code>&lt;.*?&gt;</code> 在 <code>&lt;a&gt;&lt;b&gt;</code> 上匹配到的是第一个 <code>&lt;a&gt;</code>，而不是第二个 <code>&lt;b&gt;</code>。' },
        { type: 'p', html: '四种量词都能加 <code>?</code> 变懒惰，写法对照如下：' },
        { type: 'table', head: ['贪婪量词', '含义', '懒惰量词', '含义'], rows: [
          ['*', '0 次或多次（尽量多）', '*?', '0 次或多次（尽量少）'],
          ['+', '1 次或多次（尽量多）', '+?', '1 次或多次（尽量少）'],
          ['?', '0 次或 1 次（尽量多）', '??', '0 次或 1 次（尽量少）'],
          ['{m,n}', 'm~n 次（尽量多）', '{m,n}?', 'm~n 次（尽量少）']
        ]},
        { type: 'code', name: 're_quant_lazy.py', stdCode:
`import re
text = "abcbcacdefb"
print("贪婪  a.*b  :", re.findall(r'a.*b', text))
print("非贪婪 a.*?b :", re.findall(r'a.*?b', text))

# {m,n} 的懒惰版：能少匹配就少匹配
print("贪婪  a{3,5}  :", re.findall(r'a{3,5}', 'aaaaaa'))
print("非贪婪 a{3,5}? :", re.findall(r'a{3,5}?', 'aaaaaa'))`,
          expected: "贪婪  a.*b  : ['abcbcacdefb']\n非贪婪 a.*?b : ['ab', 'acdefb']\n贪婪  a{3,5}  : ['aaaaa']\n非贪婪 a{3,5}? : ['aaa', 'aaa']" },
        { type: 'p', html: '<code>*?</code>（0 次以上）和 <code>+?</code>（1 次以上）的差别在于<strong>能否匹配"空"</strong>。看下面的例子：' },
        { type: 'code', name: 're_star_plus.py', stdCode:
`import re
text = "<>text<>"
print(".*?（可为空）:", re.findall(r'<.*?>', text))
print(".+?（至少 1 个）:", re.findall(r'<.+?>', text))`,
          expected: ".*?（可为空）: ['<>', '<>']\n.+?（至少 1 个）: ['<>text<>']" },

        { type: 'h2', text: '5.5.2 经典陷阱：提取花括号 / 引号内容' },
        { type: 'p', html: '提取"被成对符号包裹的内容"是最容易踩坑的场景。用<strong>贪婪</strong>量词时，它会从第一个左括号一直吃到最后一个右括号，把中间所有分隔符也吞掉；改用<strong>非贪婪</strong>就能正确切分。' },
        { type: 'code', name: 're_brace.py', stdCode:
`import re
s = "Item {A}, Item {B}"
print("贪婪   {(.*)}  :", re.findall(r'{(.*)}', s))
print("非贪婪 {(.*?)} :", re.findall(r'{(.*?)}', s))`,
          expected: "贪婪   {(.*)}  : ['A}, Item {B']\n非贪婪 {(.*?)} : ['A', 'B']" },
        { type: 'code', name: 're_quote.py', stdCode:
`import re
text = "In 'quote 1', the author said, and then in 'quote 2', they said more."
print("贪婪   '(.*)'  :", re.findall(r"'(.*)'", text))
print("非贪婪 '(.*?)' :", re.findall(r"'(.*?)'", text))`,
          expected: "贪婪   '(.*)'  : [\"quote 1', the author said, and then in 'quote 2\"]\n非贪婪 '(.*?)' : ['quote 1', 'quote 2']" },

        { type: 'h2', text: '5.5.3 关键陷阱：点号 . 不匹配换行' },
        { type: 'p', html: '很多人写好了非贪婪表达式却仍然"提取不到"，其实问题不在贪婪——而是 <code>.</code> 默认<strong>不匹配换行符</strong>。一旦目标文本跨越多行，<code>.*?</code> 会在换行处提前停下。这时要加 <code>re.DOTALL</code>（或 <code>re.S</code>）标志，让 <code>.</code> 也能匹配 <code>\\n</code>。' },
        { type: 'code', name: 're_dotall.py', stdCode:
`import re
text = "BEGIN\\nline one\\nline two\\nEND"
# 没加 DOTALL：. 匹配不到换行，整段匹配失败
m1 = re.search(r'BEGIN(.*)END', text)
print("默认(无S) 贪婪:", m1)
# 加 re.DOTALL：. 能跨换行，配合非贪婪取中间内容
m2 = re.search(r'BEGIN(.*?)END', text, re.DOTALL)
print("DOTALL 非贪婪捕获:", repr(m2.group(1)) if m2 else None)`,
          expected: "默认(无S) 贪婪: None\nDOTALL 非贪婪捕获: '\\nline one\\nline two\\n'" },

        { type: 'h2', text: '5.5.4 更优解：否定字符类 [^X]*' },
        { type: 'p', html: '当分隔符是<strong>单个固定字符</strong>（如 <code>)</code>、<code>]</code>）时，与其用 <code>.*?</code>，不如用<strong>否定字符类</strong> <code>[^X]*</code>：它表示"匹配任意不是 X 的字符"。好处是引擎<strong>没有分支可回溯</strong>，通常更快、也更不容易"意外多匹配"。' },
        { type: 'code', name: 're_negclass.py', stdCode:
`import re
text = "call(alpha) and call(beta)"
# 非贪婪写法：依赖后面的 ) 来停
print("懒惰   \\(.*?\\)  :", re.findall(r'\\(.*?\\)', text))
# 否定字符类：明确"括号里不能有 )"，一步到位
print("否定类 \\(([^)]*)\\):", re.findall(r'\\(([^)]*)\\)', text))`,
          expected: "懒惰   \\(.*?\\)  : ['(alpha)', '(beta)']\n否定类 \\(([^)]*)\\): ['alpha', 'beta']" },

        { type: 'h2', text: '5.5.5 网页信息提取实战' },
        { type: 'p', html: '爬虫中常从 HTML 源码里用正则提取邮箱、电话、链接等。提取"被一对固定边界包裹"的内容时，<strong>非贪婪</strong>或<strong>否定字符类</strong>都可用，关键是把分隔符写准。下面演示提取所有邮箱地址。' },
        { type: 'code', name: 're_scrape.py', stdCode:
`import re

# 模拟一段网页源码
html = '''
<div>姓名：张三 邮箱：zhang@qq.com</div>
<div>姓名：李四 邮箱：li_si@163.com</div>
'''

# 用正则提取所有邮箱（字符类限定，避免贪婪吞过头）
emails = re.findall(r'[a-zA-Z0-9_]+@[a-zA-Z0-9]+\\.[a-zA-Z]+', html)
print(emails)`,
          expected: "['zhang@qq.com', 'li_si@163.com']" },

        { type: 'h2', text: '5.5.6 怎么选：贪婪还是非贪婪？' },
        { type: 'p', html: '没有"谁更好"，只有"哪种符合意图"：' },
        { type: 'ul', items: [
          '想<strong>提取每一段</strong>被相同分隔符包裹的内容（标签、引号、花括号）→ 用<strong>非贪婪 <code>.*?</code></strong> 或 <strong>否定字符类 <code>[^X]*</code></strong>。',
          '想<strong>取最大一段 / 最后一个</strong>（如用户名后的域名、整段日志）→ 用<strong>贪婪</strong>并配合锚点 <code>^</code> / <code>$</code>。',
          '分隔符是<strong>单个固定字符</strong>且性能敏感 → 优先<strong>否定字符类</strong>，避免回溯。',
          '文本<strong>跨多行</strong> → 别忘了加 <code>re.DOTALL</code>，否则 <code>.</code> 匹配不到换行。',
          '输入<strong>来自不可信用户</strong>（如搜索框、评论）→ 警惕<strong>灾难性回溯</strong>（ReDoS），尽量用具体字符类、避免嵌套量词。'
        ]},
        { type: 'tip', kind: 'info', title: '进阶：占有量词（Python 3.11+）', body: '在 <code>*</code>、<code>+</code> 后写 <code>+</code>（如 <code>*+</code>、<code>++</code>、<code>{m,n}+</code>）即为"占有量词"：一旦匹配就<strong>绝不回溯</strong>，可彻底避免 ReDoS，但代价是可能匹配失败。该特性自 Python 3.11 引入，属高阶用法，理解贪婪/非贪婪后再了解即可。' }
      ]
    },

    /* ============= 6. 本章小结 ============= */
    {
      id: 'summary',
      title: '5.6 本章小结',
      eyebrow: '第 5 章',
      lead: '回顾本章核心知识点。',
      blocks: [
        { type: 'cards', items: [
          { icon: '" "', title: '字符串', desc: '不可变；支持 +/*、len、索引切片、in；方法都不改原串。' },
          { icon: 'fmt', title: '常用方法', desc: 'find/count/replace/split/join、大小写、对齐、strip、is*、format。' },
          { icon: 're', title: '正则表达式', desc: '字符/次数/位置三类符号；re 模块六函数；贪婪与非贪婪。' }
        ]},
        { type: 'h2', text: '重点回顾' },
        { type: 'ul', items: [
          '字符串是<strong>不可变</strong>类型，修改只能用 <code>+</code> 生成新串或用 <code>str</code> 相关方法返回新串。',
          '<code>find</code> 找不到返回 <code>-1</code>，<code>index</code> 找不到会<strong>报错</strong>——二者别混用。',
          '<code>split()</code> 默认按任意空白分隔并合并多个空格；<code>join()</code> 是字符串的方法。',
          '<code>format()</code> 的格式化规则有严格顺序：对齐→符号→#0→宽度→千分位→精度→类型。',
          '正则几乎都用<strong>原始字符串 r"..."</strong>；<code>match</code> 只从开头匹配，<code>search</code> 扫描全文。',
          '<code>.*?</code> 是<strong>非贪婪</strong>匹配，爬虫提取中间内容时最常用。'
        ]},
      ]
    },

    /* ============= 7. 练习题 ============= */
    {
      id: 'exercises',
      title: '练习题',
      eyebrow: '巩固练习',
      lead: '选择题、填空题、编程题。编程题均配有流程图，可展开查看解题思路；提交后自动运行并评分。',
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
  const exerciseState = {};
  const STORAGE_KEY = 'py-ch5-exercises-v1';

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
