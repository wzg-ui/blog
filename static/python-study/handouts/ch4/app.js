/* ============================================================
 * app.js  第4章 序列类型：内容渲染 + 代码运行 + 流程图 + 练习评分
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
   *    覆盖原 PPT 第 4 章 103 页：列表 / 元组 / 字典 / 集合 /
   *    序列封包解包 / zip·map·filter·reduce
   * ========================================================= */
  const SECTIONS = [
    /* ============= 0. 本章导览 ============= */
    {
      id: 'intro',
      title: '本章导览',
      eyebrow: '第 4 章',
      lead: '本章学习 Python 的四种序列类型：列表、元组、字典、集合，以及序列封包解包和常用高阶函数。',
      blocks: [
        { type: 'h2', text: '四种序列类型' },
        { type: 'cards', items: [
          { icon: '[ ]', title: '列表 list', desc: '有序、可变、可重复。用方括号 [ ]，最常用的序列。' },
          { icon: '( )', title: '元组 tuple', desc: '有序、不可变、可重复。用圆括号 ( )，访问比列表快。' },
          { icon: '{ }', title: '字典 dict', desc: '键值对映射、无序、可变。用大括号 { }，通过"键"访问"值"。' },
          { icon: '{}', title: '集合 set', desc: '无序、不重复、元素必须不可变。擅长去重和集合运算。' }
        ]},
        { type: 'h2', text: '本页包含的内容' },
        { type: 'ol', items: [
          '<strong>4.1 列表</strong>：创建删除、索引切片、增删改、统计排序、推导式',
          '<strong>4.2 元组</strong>：创建删除、访问切片、与列表的区别、生成器表达式',
          '<strong>4.3 字典</strong>：创建访问、增删改、浅复制与深复制、字典推导式',
          '<strong>4.4 集合</strong>：创建、增删、并集交集差集运算',
          '<strong>4.5 序列封包与解包</strong>',
          '<strong>4.6 zip / map / filter / reduce 函数</strong>',
          '<strong>4.7 常见错误与避坑</strong>',
          '<strong>4.8 本章小结</strong>',
          '<strong>练习题</strong>：选择 / 填空 / 编程题（编程题配流程图）'
        ]}
      ]
    },

    /* ============= 1. 列表 ============= */
    {
      id: 'list',
      title: '4.1 列表 list',
      eyebrow: '第 4 章',
      lead: '最常用、最灵活的 Python 序列类型：有序、可变、元素可重复。',
      blocks: [
        { type: 'h2', text: '4.1.1 创建与删除列表' },
        { type: 'p', html: '把逗号分隔的数据项用<strong>方括号 [ ]</strong> 括起来就构成列表。列表元素类型可以相同，也可以不同。' },
        { type: 'h3', text: '三种创建方式 + 删除' },
        { type: 'code', name: 'list_create.py', stdCode:
`# 1) 赋值运算符直接创建
num = [3, 5, 7, 9, 11]
print("num =", num)

# 2) 创建空列表（两种等价写法）
emptylst1 = []
emptylst2 = list()
print("空列表:", emptylst1, emptylst2)

# 3) 用 list() 把其他可迭代对象转成列表
print("元组→列表:", list((2, 4, 6, 8, 10)))
print("range→列表:", list(range(1, 10, 3)))
print("字典→列表:", list({1: 'A', 2: 'B', 3: 'C'}))   # 只取"键"
print("字符串→列表:", list('Python'))
print("zip→列表:", list(zip('ABC', [1, 2, 3])))`,
          expected: 'num = [3, 5, 7, 9, 11]\n空列表: [] []\n元组→列表: [2, 4, 6, 8, 10]\nrange→列表: [1, 4, 7]\n字典→列表: [1, 2, 3]\n字符串→列表: [\'P\', \'y\', \'t\', \'h\', \'o\', \'n\']\nzip→列表: [(\'A\', 1), (\'B\', 2), (\'C\', 3)]' },
        { type: 'tip', kind: 'warn', title: 'del 删除列表对象', body:
          '<code>del 列表名</code> 删除的是<strong>整个列表对象</strong>，删除后再访问会抛 <code>NameError</code>。<br>' +
          '这与 <code>del 列表名[:]</code> 不同——后者只清空元素，列表还在（变成空列表）。' },

        { type: 'h2', text: '4.1.2 元素访问与切片' },
        { type: 'p', html: '列表支持<strong>正向索引</strong>（从 0 开始，从左往右）和<strong>反向索引</strong>（从 -1 开始，从右往左）。' },
        { type: 'code', name: 'list_index.py', stdCode:
`num = [3, 5, 7, 9, 11, 13, 15]
#   正向索引  0  1  2  3   4   5   6
#   反向索引 -7 -6 -5 -4  -3  -2  -1
print("num[2]  =", num[2])     # 正向第 3 个
print("num[-2] =", num[-2])    # 倒数第 2 个
print("num[6]  =", num[6])     # 最后一个
print("num[-7] =", num[-7])    # 第一个`,
          expected: 'num[2]  = 7\nnum[-2] = 13\nnum[6]  = 15\nnum[-7] = 3' },
        { type: 'h3', text: '切片操作' },
        { type: 'syntax', html:
`<span class="var">listname</span>[<span class="var">start</span> : <span class="var">end</span> : <span class="var">step</span>]   <span class="cmt"># 左闭右开，结果不含 end</span>` },
        { type: 'p', html: '<code>start</code> 默认 0，<code>end</code> 默认到末尾，<code>step</code> 默认 1（步长为 1 时可省略）。' },
        { type: 'code', name: 'list_slice.py', stdCode:
`num = [3, 5, 7, 9, 11, 13, 15]
print("num[:3]    =", num[:3])     # 取索引 0,1,2
print("num[1:3]   =", num[1:3])    # 取索引 1,2
print("num[1:7:2] =", num[1:7:2])  # 从索引1开始,步长2
print("num[1:-2]  =", num[1:-2])   # 取到索引 -3
print("num[-6:-2] =", num[-6:-2])  # 取到索引 -3
print("num[:]     =", num[:])      # 整个列表
print("num[::]    =", num[::])     # 整个列表
print("num[::-1]  =", num[::-1])   # 逆置`,
          expected: 'num[:3]    = [3, 5, 7]\nnum[1:3]   = [5, 7]\nnum[1:7:2] = [5, 9, 13]\nnum[1:-2]  = [5, 7, 9, 11]\nnum[-6:-2] = [5, 7, 9, 11]\nnum[:]     = [3, 5, 7, 9, 11, 13, 15]\nnum[::]    = [3, 5, 7, 9, 11, 13, 15]\nnum[::-1]  = [15, 13, 11, 9, 7, 5, 3]' },

        { type: 'h2', text: '4.1.3 元素的添加' },
        { type: 'table', head: ['方法', '作用', '一次可加几个', '是否改原列表'], rows: [
          ['<code>append(obj)</code>', '追加到<strong>末尾</strong>', '1 个', '✅ 改'],
          ['<code>insert(i, obj)</code>', '插入到<strong>指定索引 i</strong>', '1 个', '✅ 改'],
          ['<code>extend(obj)</code>', '把可迭代对象的元素<strong>逐个</strong>加到末尾', '多个', '✅ 改'],
          ['<code>+</code> 运算符', '合并两个列表', '生成一个新列表', '❌ 不改'],
          ['<code>*</code> 运算符', '元素重复 n 次', '生成一个新列表', '❌ 不改']
        ]},
        { type: 'code', name: 'list_add.py', stdCode:
`num = [3, 5, 7, 9, 11, 13, 15]
num.append(17)              # 末尾追加 1 个
print("append 后 :", num)

num.insert(3, 0)            # 在索引 3 处插入 0
print("insert 后 :", num)

num.extend((3, 4))          # 把元组元素逐个加入
print("extend 后 :", num)

num.extend([7, 8, 9])       # 把列表元素逐个加入
print("extend 后 :", num)`,
          expected: 'append 后 : [3, 5, 7, 9, 11, 13, 15, 17]\ninsert 后 : [3, 5, 7, 0, 9, 11, 13, 15, 17]\nextend 后 : [3, 5, 7, 0, 9, 11, 13, 15, 17, 3, 4]\nextend 后 : [3, 5, 7, 0, 9, 11, 13, 15, 17, 3, 4, 7, 8, 9]' },
        { type: 'code', name: 'list_op.py', stdCode:
`num1 = [3, 5, 7, 9]
num2 = [2, 4, 6]
print("num1 + num2 =", num1 + num2)   # 生成新列表
print("num1 =", num1, "  ← 原列表不变")
print("num2 =", num2, "  ← 原列表不变")

num = [2, 4, 6]
print("num * 3 =", num * 3)           # 元素重复 3 遍
print("num =", num, "  ← 原列表不变")`,
          expected: 'num1 + num2 = [3, 5, 7, 9, 2, 4, 6]\nnum1 = [3, 5, 7, 9]   ← 原列表不变\nnum2 = [2, 4, 6]   ← 原列表不变\nnum * 3 = [2, 4, 6, 2, 4, 6, 2, 4, 6]\nnum = [2, 4, 6]   ← 原列表不变' },

        { type: 'h2', text: '4.1.4 元素的删除与修改' },
        { type: 'table', head: ['方式', '说明', '返回值', '元素不存在时'], rows: [
          ['<code>del 列表[i]</code>', '按下标删除（可配合切片批量删）', '无', 'IndexError'],
          ['<code>pop([i])</code>', '删除并返回，默认删末尾', '<strong>有</strong>（被删元素）', 'IndexError'],
          ['<code>remove(obj)</code>', '按<strong>值</strong>删除首次出现的元素', '无', '<strong>ValueError</strong>'],
          ['<code>clear()</code>', '清空所有元素', '无', '—']
        ]},
        { type: 'code', name: 'list_del.py', stdCode:
`# del 按下标删除
num = [3, 5, 7, 9, 11, 13, 15]
del num[2]
print("del num[2] 后 :", num)

num = [3, 5, 7, 9, 11, 13, 15]
del num[1:4]          # 切片批量删除索引 1,2,3
print("del num[1:4] 后:", num)

# pop 删除并返回
num = [3, 5, 7, 9, 11, 13, 15]
print("pop() 返回 :", num.pop(),   " 剩余:", num)
print("pop(2) 返回:", num.pop(2),  " 剩余:", num)

# remove 按值删除（只删第一次出现的）
num2 = [3, 5, 7, 9, 11, 13, 9, 15]
num2.remove(9)
print("remove(9) 后 :", num2)

# 修改：直接按索引赋值
num2[0] = 100
print("修改 num2[0] :", num2)`,
          expected: 'del num[2] 后 : [3, 5, 9, 11, 13, 15]\ndel num[1:4] 后: [3, 11, 13, 15]\npop() 返回 : 15  剩余: [3, 5, 7, 9, 11, 13]\npop(2) 返回: 7  剩余: [3, 5, 9, 11, 13]\nremove(9) 后 : [3, 5, 7, 11, 13, 9, 15]\n修改 num2[0] : [100, 5, 7, 11, 13, 9, 15]' },

        { type: 'h2', text: '4.1.5 统计与排序' },
        { type: 'code', name: 'list_count.py', stdCode:
`bname = ['Sql', 'java', 'PHP', 'java']
print("count('PHP')  =", bname.count('PHP'))
print("count('java') =", bname.count('java'))
print("count('C++')  =", bname.count('C++'))   # 不存在返回 0，不报错`,
          expected: 'count(\'PHP\')  = 1\ncount(\'java\') = 2\ncount(\'C++\')  = 0' },
        { type: 'table', head: ['方式', '是否改原列表', '返回值', '说明'], rows: [
          ['<code>sort()</code>（方法）', '✅ 改', '<code>None</code>', '原地排序，只适用于列表'],
          ['<code>sorted()</code>（内置函数）', '❌ 不改', '<strong>新列表</strong>', '可用于任意可迭代对象'],
          ['<code>reverse()</code>（方法）', '✅ 改', '<code>None</code>', '原地逆置'],
          ['<code>reversed()</code>（内置函数）', '❌ 不改', '<strong>reversed 对象</strong>', '需遍历或转换后查看']
        ]},
        { type: 'code', name: 'list_sort.py', stdCode:
`num = [7, 2, 9, 1, 5]
num.sort()                      # 升序（默认）
print("升序 :", num)
num.sort(reverse=True)          # 降序
print("降序 :", num)

bname = ['Sql', 'java', 'PHP']
bname.sort(key=str.lower)       # 不区分大小写
print("忽略大小写 :", bname)

bname2 = ['MySql', 'java', 'PHP']
bname3 = sorted(bname2, key=len)   # 按字符串长度，生成新列表
print("sorted 新列表 :", bname3)
print("原列表不变  :", bname2)
bname2.sort(key=len)               # 原地按长度排
print("sort 后原列表:", bname2)`,
          expected: '升序 : [1, 2, 5, 7, 9]\n降序 : [9, 7, 5, 2, 1]\n忽略大小写 : [\'java\', \'PHP\', \'Sql\']\nsorted 新列表 : [\'PHP\', \'java\', \'MySql\']\n原列表不变  : [\'MySql\', \'java\', \'PHP\']\nsort 后原列表: [\'PHP\', \'java\', \'MySql\']' },
        { type: 'tip', kind: 'danger', title: '最常见的坑：sort() 返回 None', body:
          '<code>sort()</code> 是<strong>原地修改</strong>，返回 <code>None</code>。<br>' +
          '❌ <code>b = bname.sort()</code> → b 变成 <code>None</code>！<br>' +
          '✅ 想要新列表就用 <code>b = sorted(bname)</code>' },
        { type: 'code', name: 'list_reverse.py', stdCode:
`bname = ['MySql', 'java', 'PHP']
bname.reverse()                    # 原地逆置
print("reverse() 后 :", bname)

bname = ['MySql', 'java', 'PHP']
bname1 = reversed(bname)           # 得到 reversed 对象
print("reversed 类型:", type(bname1).__name__)
print("原列表不变   :", bname)
print("遍历 :", end=" ")
for i in reversed(bname):
    print(i, end="  ")
print()`,
          expected: 'reverse() 后 : [\'PHP\', \'java\', \'MySql\']\nreversed 类型: list_reverseiterator\n原列表不变   : [\'MySql\', \'java\', \'PHP\']\n遍历 : PHP  java  MySql' },

        { type: 'h2', text: '4.1.6 成员资格判断' },
        { type: 'code', name: 'list_member.py', stdCode:
`bname = ['MySql', 'java', 'PHP']
print("'java' in bname      =", 'java' in bname)
print("'java' not in bname  =", 'java' not in bname)
print("'Python' in bname    =", 'Python' in bname)
print("'Python' not in bname=", 'Python' not in bname)

# index() 获取首次出现的索引
bname2 = ['Sql', 'java', 'PHP', 'java']
print("index('java')        =", bname2.index('java'))
print("index('java', 2, 4)  =", bname2.index('java', 2, 4))  # 指定范围`,
          expected: '\'java\' in bname      = True\n\'java\' not in bname  = False\n\'Python\' in bname    = False\n\'Python\' not in bname= True\nindex(\'java\')        = 1\nindex(\'java\', 2, 4)  = 3' },
        { type: 'tip', kind: 'warn', title: 'index() 找不到会抛异常', body:
          '<code>index()</code> 元素不存在时抛 <code>ValueError</code>；<code>count()</code> 则返回 0。<br>' +
          '安全写法：<code>if x in lst: print(lst.index(x))</code>' },

        { type: 'h2', text: '4.1.7 列表推导式' },
        { type: 'syntax', html:
`[<span class="var">表达式</span> <span class="kw">for</span> <span class="var">迭代变量</span> <span class="kw">in</span> <span class="var">可迭代对象</span> [<span class="kw">if</span> <span class="var">条件表达式</span>]]` },
        { type: 'code', name: 'list_comp.py', stdCode:
`# 例1：0~4 的立方
data = [i**3 for i in range(5)]
print("0~4 的立方 :", data)
# 等价于：
data = []
for i in range(5):
    data.append(i**3)
print("等价写法   :", data)

# 例2：0~9 中的偶数
data2 = [i for i in range(10) if i % 2 == 0]
print("0~9 的偶数 :", data2)

# 例3：带运算的条件筛选
data3 = [x.upper() for x in ['java', 'php', 'c#'] if len(x) <= 3]
print("长度≤3 转大写:", data3)`,
          expected: '0~4 的立方 : [0, 1, 8, 27, 64]\n等价写法   : [0, 1, 8, 27, 64]\n0~9 的偶数 : [0, 2, 4, 6, 8]\n长度≤3 转大写: [\'PHP\', \'C#\']' }
      ]
    },

    /* ============= 2. 元组 ============= */
    {
      id: 'tuple',
      title: '4.2 元组 tuple',
      eyebrow: '第 4 章',
      lead: '有序但不可变的序列：用圆括号 ( )，元素不能修改，访问速度比列表快。',
      blocks: [
        { type: 'h2', text: '4.2.1 创建与删除元组' },
        { type: 'code', name: 'tuple_create.py', stdCode:
`num = (2, 4, 6, 8, 10)
print("num =", num)

# ⚠️ 单元素元组必须加逗号！
tp1 = (10)      # 这不是元组，就是整数 10
tp2 = (10,)     # 这才是元组
print("tp1 =", tp1, "  类型:", type(tp1).__name__)
print("tp2 =", tp2, "  类型:", type(tp2).__name__)

# 创建空元组
emptytp1 = ()
emptytp2 = tuple()
print("空元组:", emptytp1, emptytp2)`,
          expected: 'num = (2, 4, 6, 8, 10)\ntp1 = 10   类型: int\ntp2 = (10,)   类型: tuple\n空元组: () ()' },
        { type: 'tip', kind: 'danger', title: '单元素元组的逗号不能省', body:
          '<code>(10)</code> 只是加了括号的整数；<code>(10,)</code> 才是元组。<br>' +
          '这是初学元组最高频的错误之一。' },
        { type: 'code', name: 'tuple_func.py', stdCode:
`# 用 tuple() 把其他可迭代对象转成元组
print("列表→元组  :", tuple([2, 4, 6, 8, 10]))
print("range→元组 :", tuple(range(1, 10, 2)))
print("字典→元组  :", tuple({1: 'A', 2: 'B', 3: 'C'}))   # 只取键
print("字符串→元组:", tuple('今天的天气真好啊！'))
print("map→元组   :", tuple(map(str, [1, 2, 3])))`,
          expected: '列表→元组  : (2, 4, 6, 8, 10)\nrange→元组 : (1, 3, 5, 7, 9)\n字典→元组  : (1, 2, 3)\n字符串→元组: (\'今\', \'天\', \'的\', \'天\', \'气\', \'真\', \'好\', \'啊\', \'！\')\nmap→元组   : (\'1\', \'2\', \'3\')' },

        { type: 'h2', text: '4.2.2 元组元素访问与切片' },
        { type: 'code', name: 'tuple_access.py', stdCode:
`bname = ('MySql', 'java', 'PHP')
print("bname[2]   =", bname[2])       # 正向索引
print("bname[-2]  =", bname[-2])      # 反向索引
print("bname[2][1]=", bname[2][1])    # 访问 'PHP' 的第 2 个字符

# 用循环遍历元组
tp = tuple('风景优美')
for i in tp:
    print(i, end=" ")
print()

# 切片（和列表一样，左闭右开）
tp2 = (2, 4, 6, 8, 10, 12, 14)
print("tp2[:5]    =", tp2[:5])
print("tp2[5:]    =", tp2[5:])
print("tp2[2:-2]  =", tp2[2:-2])
print("tp2[2:-1:2]=", tp2[2:-1:2])
print("tp2[::-1]  =", tp2[::-1])`,
          expected: 'bname[2]   = PHP\nbname[-2]  = java\nbname[2][1]= H\n风 景 优 美\ntp2[:5]    = (2, 4, 6, 8, 10)\ntp2[5:]    = (12, 14)\ntp2[2:-2]  = (6, 8, 10)\ntp2[2:-1:2]= (6, 10)\ntp2[::-1]  = (14, 12, 10, 8, 6, 4, 2)' },

        { type: 'h2', text: '4.2.3 元组的连接与扩展' },
        { type: 'p', html: '元组<strong>不可变</strong>，所以不能用 append/insert。想"加元素"只能<strong>连接生成新元组</strong>。' },
        { type: 'code', name: 'tuple_concat.py', stdCode:
`bname1 = ('MySql', 'java', 'PHP')
bname2 = ('Python', 'C#')
print("bname1 + bname2 =", bname1 + bname2)   # 连接成新元组
print("bname2 * 2      =", bname2 * 2)        # 重复扩展
print("原 bname1       =", bname1, "  ← 不变")`,
          expected: 'bname1 + bname2 = (\'MySql\', \'java\', \'PHP\', \'Python\', \'C#\')\nbname2 * 2      = (\'Python\', \'C#\', \'Python\', \'C#\')\n原 bname1       = (\'MySql\', \'java\', \'PHP\')   ← 不变' },

        { type: 'h2', text: '4.2.4 元组的统计与排序' },
        { type: 'p', html: '元组<strong>没有 sort()</strong>（不可变），只能用内置函数 <code>sorted()</code> / <code>reversed()</code>，结果分别是<strong>新列表</strong>和 <strong>reversed 对象</strong>。' },
        { type: 'code', name: 'tuple_stat.py', stdCode:
`bname = ('Sql', 'java', 'PHP', 'java')
print("count('java') =", bname.count('java'))

tp = (5, 44, 3, 2)
a = sorted(tp, key=str)      # 按字符串比较大小
print("sorted(key=str):", a, " 类型:", type(a).__name__)
print("原元组        :", tp, "  ← 不变")
print("普通 sorted   :", sorted(tp))`,
          expected: 'count(\'java\') = 2\nsorted(key=str): [2, 3, 44, 5]  类型: list\n原元组        : (5, 44, 3, 2)   ← 不变\n普通 sorted   : [2, 3, 5, 44]' },

        { type: 'h2', text: '4.2.5 列表与元组的区别' },
        { type: 'table', head: ['对比项', '列表 list', '元组 tuple'], rows: [
          ['可变性', '<strong>可变</strong>（可增删改）', '<strong>不可变</strong>'],
          ['定界符', '<code>[ ]</code>', '<code>( )</code>'],
          ['切片修改', '✅ 支持', '❌ 不支持'],
          ['访问速度', '较慢', '<strong>更快</strong>'],
          ['能否作字典键', '❌ 不可以', '✅ 可以'],
          ['互相转换', '<code>tuple(列表)</code>', '<code>list(元组)</code>']
        ]},
        { type: 'code', name: 'list_vs_tuple.py', stdCode:
`tp = (5, 44, 3, 2)
listnum = list(tp)          # 元组 → 列表
print("元组→列表 :", listnum)
tp2 = tuple(listnum)        # 列表 → 元组
print("列表→元组 :", tp2)

# 元组可以作字典的键（列表不行）
d = {(1, 2): "坐标(1,2)"}
print("元组作键  :", d[(1, 2)])

# 元组本身不可变，但其中若含列表，列表内容可改
t = (1, [2, 3], 4)
t[1][0] = 20
print("元组内列表可改:", t)`,
          expected: '元组→列表 : [5, 44, 3, 2]\n列表→元组 : (5, 44, 3, 2)\n元组作键  : 坐标(1,2)\n元组内列表可改: (1, [20, 3], 4)' },

        { type: 'h2', text: '4.2.6 生成器表达式' },
        { type: 'syntax', html:
`(<span class="var">表达式</span> <span class="kw">for</span> <span class="var">迭代变量</span> <span class="kw">in</span> <span class="var">可迭代对象</span> [<span class="kw">if</span> <span class="var">条件表达式</span>])   <span class="cmt"># 圆括号</span>` },
        { type: 'tip', kind: 'warn', title: '生成器是"一次性的"', body:
          '生成器对象具有<strong>惰性求值</strong>特点，每个元素<strong>只能访问一次</strong>，访问过就消失。<br>' +
          '可以用 <code>list()</code> / <code>tuple()</code> 转换，或用 <code>next()</code> 逐个取，或用 <code>for</code> 遍历。<br>' +
          '相比列表推导式，生成器<strong>更省内存、效率更高</strong>。' },
        { type: 'code', name: 'generator.py', stdCode:
`gr = (x for x in range(1, 10, 2))    # 10 以内奇数
print("next 1 :", next(gr))
print("next 2 :", next(gr))
print("for 遍历剩余:", end=" ")
for i in gr:
    print(i, end=" ")      # 注意：只输出剩余的元素
print()

# 元素访问一次后就没了
gr2 = (x for x in range(1, 10, 2))
print("转元组    :", tuple(gr2))
print("再转列表  :", list(gr2), "  ← 已耗尽，空了")`,
          expected: 'next 1 : 1\nnext 2 : 3\nfor 遍历剩余: 5 7 9\n转元组    : (1, 3, 5, 7, 9)\n再转列表  : []   ← 已耗尽，空了' }
      ]
    },

    /* ============= 3. 字典 ============= */
    {
      id: 'dict',
      title: '4.3 字典 dict',
      eyebrow: '第 4 章',
      lead: 'Python 中唯一存放"映射关系"的数据类型：通过"键"访问"值"。',
      blocks: [
        { type: 'h2', text: '4.3.1 创建与删除字典' },
        { type: 'p', html: '字典的每个元素是<strong>"键:值"对</strong>，放在 <code>{ }</code> 中。<br>键<strong>不允许重复</strong>且<strong>必须不可变</strong>（字符串/数字/元组）；字典<strong>无序</strong>，不支持索引和切片。' },
        { type: 'code', name: 'dict_create.py', stdCode:
`# 1) 赋值运算符直接创建
dct1 = {"选择": 20, "填空": 18, "计算": 35, "证明": 15}
dct2 = {1: 'A', 2: 'B', 3: 'C', 4: 'D'}          # 键是数字
dct3 = {('选择', '填空'): 20, ('计算', '证明'): 30} # 键是元组
dct4 = {1: {'A': 65}, 2: {'B': 66}}              # 值是字典（嵌套）
print("dct1 =", dct1)
print("dct2 =", dct2)
print("dct3 =", dct3)
print("dct4 =", dct4)

# 2) 创建空字典
emptydct1 = {}
emptydct2 = dict()
print("空字典:", emptydct1, emptydct2)

# 3) 用 dict() 创建
print("dict(a=1,b=2)  :", dict(a=1, b=2, c=3))
print("二维列表转字典 :", dict([['a', 1], ['b', 2], ['c', 3]]))
print("zip 转字典     :", dict(zip(['a', 'b', 'c'], [1, 2, 3])))
print("fromkeys       :", dict.fromkeys(['a', 'b', 'c']))       # 值为 None
print("fromkeys 带默认值:", dict.fromkeys(['a', 'b', 'c'], 0))`,
          expected: 'dct1 = {\'选择\': 20, \'填空\': 18, \'计算\': 35, \'证明\': 15}\ndct2 = {1: \'A\', 2: \'B\', 3: \'C\', 4: \'D\'}\ndct3 = {(\'选择\', \'填空\'): 20, (\'计算\', \'证明\'): 30}\ndct4 = {1: {\'A\': 65}, 2: {\'B\': 66}}\n空字典: {} {}\ndict(a=1,b=2)  : {\'a\': 1, \'b\': 2, \'c\': 3}\n二维列表转字典 : {\'a\': 1, \'b\': 2, \'c\': 3}\nzip 转字典     : {\'a\': 1, \'b\': 2, \'c\': 3}\nfromkeys       : {\'a\': None, \'b\': None, \'c\': None}\nfromkeys 带默认值: {\'a\': 0, \'b\': 0, \'c\': 0}' },

        { type: 'h2', text: '4.3.2 访问字典' },
        { type: 'table', head: ['方式', '语法', '键不存在时', '说明'], rows: [
          ['下标访问', '<code>dct[key]</code>', '<strong>KeyError 报错</strong>', '最直接'],
          ['get()', '<code>dct.get(key[, 默认])</code>', '返回 <code>None</code> 或默认值', '<strong>推荐</strong>，安全'],
          ['keys()', '<code>dct.keys()</code>', '—', '所有键'],
          ['values()', '<code>dct.values()</code>', '—', '所有值'],
          ['items()', '<code>dct.items()</code>', '—', '所有键值对']
        ]},
        { type: 'code', name: 'dict_access.py', stdCode:
`dct = {"选择": 20, "填空": 18, "计算": 35, "证明": 15}

# 1) 以键为下标
print("dct['填空']  =", dct["填空"])
# print(dct["简答"])        # ← 键不存在，会报 KeyError

# 2) get() 更安全
print("get('填空')  =", dct.get("填空"))
print("get('简答',默认值) =", dct.get("简答", '卷面无简答题'))
print("get('简答')  =", dct.get("简答"))

# 3) keys / values / items
print("keys   :", list(dct.keys()))
print("values :", list(dct.values()))
print("items  :", list(dct.items()))

# 4) 遍历键值对
for key, value in dct.items():
    print(key, value, end="; ")
print()`,
          expected: 'dct[\'填空\']  = 18\nget(\'填空\')  = 18\nget(\'简答\',默认值) = 卷面无简答题\nget(\'简答\')  = None\nkeys   : [\'选择\', \'填空\', \'计算\', \'证明\']\nvalues : [20, 18, 35, 15]\nitems  : [(\'选择\', 20), (\'填空\', 18), (\'计算\', 35), (\'证明\', 15)]\n选择 20; 填空 18; 计算 35; 证明 15;' },

        { type: 'h2', text: '4.3.3 字典元素的添加、修改与删除' },
        { type: 'p', html: '<code>dct[key] = value</code> 有<strong>双重含义</strong>：键<strong>存在</strong>则修改，键<strong>不存在</strong>则新增。' },
        { type: 'code', name: 'dict_modify.py', stdCode:
`dct = {"选择": 20, "填空": 18, "计算": 35}

dct["证明"] = 15        # 键不存在 → 新增
print("新增后 :", dct)
dct["计算"] = 10        # 键已存在 → 修改
print("修改后 :", dct)

dct.update({'计算': 5, '简答': 12})   # 批量更新
print("update :", dct)

print("pop('填空') 返回:", dct.pop("填空"), " 剩余:", dct)
print("popitem()  返回:", dct.popitem(), " 剩余:", dct)
del dct["选择"]
print("del 后  :", dct)
dct.clear()
print("clear 后:", dct)`,
          expected: '新增后 : {\'选择\': 20, \'填空\': 18, \'计算\': 35, \'证明\': 15}\n修改后 : {\'选择\': 20, \'填空\': 18, \'计算\': 10, \'证明\': 15}\nupdate : {\'选择\': 20, \'填空\': 18, \'计算\': 5, \'证明\': 15, \'简答\': 12}\npop(\'填空\') 返回: 18  剩余: {\'选择\': 20, \'计算\': 5, \'证明\': 15, \'简答\': 12}\npopitem()  返回: (\'简答\', 12)  剩余: {\'选择\': 20, \'计算\': 5, \'证明\': 15}\ndel 后  : {\'计算\': 5, \'证明\': 15}\nclear 后: {}' },

        { type: 'h2', text: '4.3.4 字典的复制：浅复制 vs 深复制' },
        { type: 'tip', kind: 'danger', title: '浅复制只复制"父对象"', body:
          '<code>copy()</code> 只复制最外层，<strong>内层的子对象（如列表）仍是同一个引用</strong>。<br>' +
          '• 修改父对象（如 <code>dct["选择"]=15</code>）→ 新字典<strong>不受影响</strong><br>' +
          '• 修改子对象（如 <code>dct["计算"].remove(8)</code>）→ 新字典<strong>会被影响</strong>！<br>' +
          '• 想完全独立，用 <code>copy.deepcopy()</code>' },
        { type: 'p', html: '在深入代码之前，先建立一个<strong>底层心智模型</strong>：Python 里<strong>变量不是“盒子”，而是贴在对象上的“标签”</strong>。赋值 <code>dct = {...}</code> 是把标签 dct 贴到一个字典对象上；当字典里某个值是列表时，那个列表是<strong>另一个独立的对象</strong>，字典只是保存了指向它的<strong>引用（内存地址）</strong>。理解了这一点，“浅复制 / 深复制”的区别就一目了然。下面用动画把这个过程从内存层面画出来。' },
        { type: 'copyanim', title: '动画演示 · 浅复制与深复制的内存真相', sub:
          '用“内存引用图”从最底层讲清楚：为什么浅复制改子对象会互相影响、深复制却能完全独立。点击「播放」自动演示，或用「下一步」单步执行。' },
        { type: 'code', name: 'dict_copy.py', stdCode:
`import copy

# ---- 浅复制 ----
dct = {"选择": 20, "填空": 18, "计算": [8, 6]}
dct1 = dct.copy()          # 浅复制

dct["选择"] = 15           # 改父对象
print("改父对象 → 新字典:", dct1, "  ← 不受影响 ✅")

dct["计算"].remove(8)      # 改子对象（列表）
print("改子对象 → 新字典:", dct1, "  ← 被影响了 ❌")

# ---- 深复制 ----
dct2 = {"选择": 20, "填空": 18, "计算": [8, 6]}
newdct = copy.deepcopy(dct2)

dct2["选择"] = 15
dct2["计算"].remove(8)
print("深复制的新字典  :", newdct, "  ← 完全独立 ✅")`,
          expected: '改父对象 → 新字典: {\'选择\': 20, \'填空\': 18, \'计算\': [8, 6]}   ← 不受影响 ✅\n改子对象 → 新字典: {\'选择\': 20, \'填空\': 18, \'计算\': [6]}   ← 被影响了 ❌\n深复制的新字典  : {\'选择\': 20, \'填空\': 18, \'计算\': [8, 6]}   ← 完全独立 ✅' },

        { type: 'h2', text: '4.3.5 字典推导式' },
        { type: 'syntax', html:
`{<span class="var">键表达式</span>: <span class="var">值表达式</span> <span class="kw">for</span> <span class="var">迭代变量</span> <span class="kw">in</span> <span class="var">可迭代对象</span> [<span class="kw">if</span> <span class="var">条件</span>]}` },
        { type: 'code', name: 'dict_comp.py', stdCode:
`# 字符 → ASCII 码
dct1 = {ch: ord(ch) for ch in 'ABCD'}
print("字符→ASCII :", dct1)

# 字符串 → 长度
bname = ['PHP', 'C#', 'Java']
dct2 = {key: len(key) for key in bname}
print("字符串→长度:", dct2)

# 用 zip 把两个序列合成字典
title = ("选择", "填空", "计算", "证明")
score = [20, 18, 35, 15]
dct3 = {t: s for t, s in zip(title, score)}
print("zip 合成   :", dct3)

# 加 if 筛选
dct4 = {t: s for t, s in zip(title, score) if s > 15}
print("分值>15    :", dct4)`,
          expected: '字符→ASCII : {\'A\': 65, \'B\': 66, \'C\': 67, \'D\': 68}\n字符串→长度: {\'PHP\': 3, \'C#\': 2, \'Java\': 4}\nzip 合成   : {\'选择\': 20, \'填空\': 18, \'计算\': 35, \'证明\': 15}\n分值>15    : {\'选择\': 20, \'填空\': 18, \'计算\': 35}' }
      ]
    },

    /* ============= 4. 集合 ============= */
    {
      id: 'set',
      title: '4.4 集合 set',
      eyebrow: '第 4 章',
      lead: '无序、不重复的元素集合：元素必须不可变，擅长去重与集合运算。',
      blocks: [
        { type: 'h2', text: '4.4.1 创建与删除集合' },
        { type: 'tip', kind: 'warn', title: '空集合必须用 set()', body:
          '<code>{}</code> 创建的是<strong>空字典</strong>，不是空集合！<br>' +
          '创建空集合必须写 <code>set()</code>。' },
        { type: 'code', name: 'set_create.py', stdCode:
`# 1) 赋值运算符创建（重复元素自动保留一个）
seasonset = {'spring', 'summer', 'autumn', 'winter'}
print("季节集合 :", sorted(seasonset))
numset = {4, 2, 6, 8, 4}       # 重复的 4 只留一个
print("自动去重 :", sorted(numset))

# 2) 空集合
emptyset = set()
print("空集合   :", emptyset, " 类型:", type(emptyset).__name__)

# 3) set() 转换
print("列表→集合  :", sorted(set([1, 2, 3, 2])))
print("元组→集合  :", sorted(set((5, 8, 3, 2))))
print("range→集合 :", sorted(set(range(1, 10, 2))))
print("字典→集合  :", sorted(set({'A': 65, 'B': 66, 'C': 67})))  # 只取键
print("字符串→集合:", sorted(set('ice-cream')))

# 4) 集合推导式
st1 = {x**2 for x in range(1, 5)}
st2 = {x**2 for x in range(1, 10) if x % 2 != 0}
print("集合推导式 :", sorted(st1))
print("带条件     :", sorted(st2))
# 注：集合无序，上面用 sorted() 只是为了输出稳定可读`,
          expected: '季节集合 : [\'autumn\', \'spring\', \'summer\', \'winter\']\n自动去重 : [2, 4, 6, 8]\n空集合   : set()  类型: set\n列表→集合  : [1, 2, 3]\n元组→集合  : [2, 3, 5, 8]\nrange→集合 : [1, 3, 5, 7, 9]\n字典→集合  : [\'A\', \'B\', \'C\']\n字符串→集合: [\'-\', \'a\', \'c\', \'e\', \'i\', \'m\', \'r\']\n集合推导式 : [1, 4, 9, 16]\n带条件     : [1, 9, 25, 49, 81]' },

        { type: 'h2', text: '4.4.2 集合元素的添加与删除' },
        { type: 'table', head: ['操作', '方法', '一次几个', '元素不存在时'], rows: [
          ['添加', '<code>add(obj)</code>', '1 个（必须不可变）', '新增'],
          ['添加', '<code>update(obj)</code>', '多个', '新增'],
          ['删除', '<code>pop()</code>', '1 个（随机）', 'KeyError'],
          ['删除', '<code>remove(obj)</code>', '1 个', '<strong>KeyError 报错</strong>'],
          ['删除', '<code>discard(obj)</code>', '1 个', '<strong>静默忽略</strong>'],
          ['清空', '<code>clear()</code>', '全部', '—']
        ]},
        { type: 'code', name: 'set_modify.py', stdCode:
`st = {1, 2, 3}
st.add((4, 5))          # 元组是不可变类型，可加入
print("add 元组后 :", sorted(st, key=str))

st2 = {0, 2, 3}
st2.add(False)          # False == 0，视为重复，不加入
print("add False  :", sorted(st2), "  ← 0 已存在，False 未加入")

st3 = {1, 2, 3}
st3.update({3, 4, 5})   # 一次加多个
print("update 集合:", sorted(st3))
st3.update([7, 8])
print("update 列表:", sorted(st3))
# 注：集合无序，用 sorted() 只为输出稳定`,
          expected: 'add 元组后 : [(4, 5), 1, 2, 3]\nadd False  : [0, 2, 3]   ← 0 已存在，False 未加入\nupdate 集合: [1, 2, 3, 4, 5]\nupdate 列表: [1, 2, 3, 4, 5, 7, 8]' },
        { type: 'code', name: 'set_del.py', stdCode:
`st = {1, 2, 3, 4, 5}
print("pop()  删除:", st.pop(), " 剩余:", sorted(st))

st2 = {1, 2, 3, 4, 5}
st2.remove(3)
print("remove(3) 后 :", sorted(st2))
st2.discard(2)
print("discard(2) 后:", sorted(st2))
st2.discard(99)         # 不存在也不报错（remove 会报 KeyError）
print("discard(99)  :", sorted(st2), "  ← 不报错")
st2.clear()
print("clear 后     :", st2)
# 注：pop() 删哪个由内部哈希决定，不一定是最小的`,
          expected: 'pop()  删除: 1  剩余: [2, 3, 4, 5]\nremove(3) 后 : [1, 2, 4, 5]\ndiscard(2) 后: [1, 4, 5]\ndiscard(99)  : [1, 4, 5]   ← 不报错\nclear 后     : set()' },

        { type: 'h2', text: '4.4.3 集合运算' },
        { type: 'table', head: ['运算', '运算符', '方法', '含义'], rows: [
          ['并集', '<code>A | B</code>', '<code>A.union(B)</code>', '属于 A <strong>或</strong> B'],
          ['交集', '<code>A & B</code>', '<code>A.intersection(B)</code>', '同时属于 A <strong>和</strong> B'],
          ['差集', '<code>A - B</code>', '<code>A.difference(B)</code>', '属于 A <strong>不属于</strong> B'],
          ['对称差', '<code>A ^ B</code>', '<code>A.symmetric_difference(B)</code>', '只属于其中一个']
        ]},
        { type: 'code', name: 'set_op.py', stdCode:
`A = {1, 2, 3}
B = {2, 3, 4}
print("A =", sorted(A), " B =", sorted(B))
print("A|B 并集   :", sorted(A | B))
print("A&B 交集   :", sorted(A & B))
print("A-B 差集   :", sorted(A - B))
print("B-A 差集   :", sorted(B - A))
print("A^B 对称差 :", sorted(A ^ B))

# 实用：列表去重
lst = [1, 2, 2, 3, 3, 3, 4]
print("列表去重   :", sorted(set(lst)))`,
          expected: 'A = [1, 2, 3]  B = [2, 3, 4]\nA|B 并集   : [1, 2, 3, 4]\nA&B 交集   : [2, 3]\nA-B 差集   : [1]\nB-A 差集   : [4]\nA^B 对称差 : [1, 4]\n列表去重   : [1, 2, 3, 4]' }
      ]
    },

    /* ============= 5. 序列封包与解包 ============= */
    {
      id: 'pack',
      title: '4.5 序列封包与解包',
      eyebrow: '第 4 章',
      lead: '多个值赋给一个变量 → 自动封包成元组；把一个序列拆给多个变量 → 解包。',
      blocks: [
        { type: 'h2', text: '4.5.1 序列封包' },
        { type: 'p', html: '在赋值语句中将<strong>多个值赋给一个变量</strong>时，Python 会自动把这些值封装成<strong>元组</strong>。' },
        { type: 'code', name: 'pack.py', stdCode:
`s = "one", "two", "three"      # 多个值 → 自动封包成元组
print("s =", s)
print("类型:", type(s).__name__)`,
          expected: 's = (\'one\', \'two\', \'three\')\n类型: tuple' },

        { type: 'h2', text: '4.5.2 序列解包' },
        { type: 'p', html: '把一个序列（或可迭代对象）解开，把值依次存到一系列变量中。<strong>要求元素个数与变量个数相等</strong>。' },
        { type: 'code', name: 'unpack.py', stdCode:
`x, y, z = [1, 2, 3]           # 列表解包
print('列表解包  : x=%d, y=%d, z=%d' % (x, y, z))

x, y, z = (1, 2, 3)           # 元组解包
print('元组解包  : x=%d, y=%d, z=%d' % (x, y, z))

x, y, z = range(1, 4)         # range 对象解包
print('range解包 : x=%d, y=%d, z=%d' % (x, y, z))

x, y, z = map(int, '123')     # map 对象解包
print('map解包   : x=%d, y=%d, z=%d' % (x, y, z))

dct = {'A': 65, 'B': 66, 'C': 67}
x, y, z = dct.values()        # 字典的值解包
print('字典值解包: x=%d, y=%d, z=%d' % (x, y, z))

# 经典应用：一行交换两个变量
a, b = 10, 20
a, b = b, a
print("交换后    : a=%d, b=%d" % (a, b))`,
          expected: '列表解包  : x=1, y=2, z=3\n元组解包  : x=1, y=2, z=3\nrange解包 : x=1, y=2, z=3\nmap解包   : x=1, y=2, z=3\n字典值解包: x=65, y=66, z=67\n交换后    : a=20, b=10' },
        { type: 'tip', kind: 'info', title: '解包的实用技巧', body:
          '• 交换变量：<code>a, b = b, a</code>（不用临时变量）<br>' +
          '• 遍历键值对：<code>for k, v in dct.items():</code><br>' +
          '• 用 <code>*</code> 收集多余元素（Python 3）：<code>a, *rest = [1,2,3,4]</code> → a=1, rest=[2,3,4]' }
      ]
    },

    /* ============= 6. zip / map / filter / reduce ============= */
    {
      id: 'funcs',
      title: '4.6 zip / map / filter / reduce',
      eyebrow: '第 4 章',
      lead: '四个常用的高阶函数，返回的对象都具有"惰性求值"特点：元素只能访问一次。',
      blocks: [
        { type: 'tip', kind: 'warn', title: '共同特点：惰性求值、一次性', body:
          '这四个函数返回的都是<strong>迭代器对象</strong>，不能直接 print 出内容。<br>' +
          '① 转成 <code>list()</code> / <code>tuple()</code> / <code>set()</code> 查看<br>' +
          '② 或用 <code>for</code> 循环遍历<br>' +
          '③ <strong>元素访问一次后就没了</strong>，再转就是空的' },

        { type: 'h2', text: '4.6.1 zip() —— 打包' },
        { type: 'p', html: '把多个可迭代对象<strong>对应位置</strong>的元素打包成元组。长度不等时，<strong>以最短的为准</strong>。' },
        { type: 'code', name: 'func_zip.py', stdCode:
`zipdata = zip(['A', 'B', 'C'], [65, 66, 67])
print("zip 类型 :", type(zipdata).__name__)   # 直接打印看不到内容
print("转列表   :", list(zipdata))
print("再转元组 :", tuple(zipdata), "  ← 已耗尽！")

zipdata2 = zip(['A', 'B', 'C'], [65, 66, 67])
print("转字典   :", dict(zipdata2))

# 长度不等 → 取最短
print("长度不等 :", list(zip([1, 2, 3], ['a', 'b'])))

# 三个序列也可以
print("三个序列 :", list(zip([1, 2], ['a', 'b'], [True, False])))`,
          expected: 'zip 类型 : zip\n转列表   : [(\'A\', 65), (\'B\', 66), (\'C\', 67)]\n再转元组 : ()   ← 已耗尽！\n转字典   : {\'A\': 65, \'B\': 66, \'C\': 67}\n长度不等 : [(1, \'a\'), (2, \'b\')]\n三个序列 : [(1, \'a\', True), (2, \'b\', False)]' },

        { type: 'h2', text: '4.6.2 map() —— 映射' },
        { type: 'syntax', html:
`<span class="var">map</span>(<span class="var">func</span>, <span class="var">iterable</span>)   <span class="cmt"># func 依次作用在每个元素上</span>` },
        { type: 'code', name: 'func_map.py', stdCode:
`mapdata = map(str, range(4))
print("map 类型 :", type(mapdata).__name__)
print("转元组   :", tuple(mapdata))
print("再转列表 :", list(mapdata), "  ← 已耗尽！")

# 自定义函数
def ad(x):
    return x + 1
print("自定义函数:", list(map(ad, [1, 2, 3, 4])))

# lambda
print("lambda   :", list(map(lambda x: x * x, [1, 2, 3, 4])))

# 两个序列（函数要接收 2 个参数）
from operator import add
print("两序列相加:", list(map(add, range(4), range(1, 5))))`,
          expected: 'map 类型 : map\n转元组   : (\'0\', \'1\', \'2\', \'3\')\n再转列表 : []   ← 已耗尽！\n自定义函数: [2, 3, 4, 5]\nlambda   : [1, 4, 9, 16]\n两序列相加: [1, 3, 5, 7]' },

        { type: 'h2', text: '4.6.3 filter() —— 过滤' },
        { type: 'p', html: '把序列中<strong>函数返回 True</strong> 的元素保留下来，返回 filter 对象。' },
        { type: 'code', name: 'func_filter.py', stdCode:
`lst = ['java', '35', '#20#', '106']
filterdata = filter(str.isdigit, lst)   # 筛出"纯数字字符串"
print("filter 类型:", type(filterdata).__name__)
print("转列表     :", list(filterdata))

# 用 lambda 筛奇数
print("筛奇数     :", list(filter(lambda n: n % 2 == 1, range(1, 6))))

# 筛出非空字符串
print("筛非空     :", list(filter(None, ['a', '', 'b', None, 'c'])))`,
          expected: 'filter 类型: filter\n转列表     : [\'35\', \'106\']\n筛奇数     : [1, 3, 5]\n筛非空     : [\'a\', \'b\', \'c\']' },

        { type: 'h2', text: '4.6.4 reduce() —— 累积' },
        { type: 'tip', kind: 'warn', title: 'reduce 不是内置函数', body:
          '<code>reduce()</code> 在标准库 <code>functools</code> 中，使用前必须 <code>from functools import reduce</code>。<br>' +
          '它接收<strong>两个参数</strong>的函数，对序列做累积运算（累加、累乘、拼接等）。' },
        { type: 'code', name: 'func_reduce.py', stdCode:
`from functools import reduce
from operator import add, mul

print("累加 range(4)  :", reduce(add, range(4)))          # 0+1+2+3
print("累乘 range(1,5):", reduce(mul, range(1, 5)))       # 1*2*3*4
print("连接字符串     :", reduce(add, ['学', '习', 'Python']))
print("求最大值       :", reduce(lambda a, b: a if a > b else b, [3, 9, 2, 7]))`,
          expected: '累加 range(4)  : 6\n累乘 range(1,5): 24\n连接字符串     : 学习Python\n求最大值       : 9' },

        { type: 'h2', text: '4.6.5 综合实例' },
        { type: 'code', name: 'func_example.py', stdCode:
`from functools import reduce
from operator import add

# 【例4.1】输入一个正整数，输出各位数字上最大的数字
num = "5293"
print("例4.1 各位最大数字 :", max(map(int, num)))

# 【例4.2】把若干数据中所有"字母字符串"连接成一个字符串
tp = ("123", "ad", "58", "hj")
print("例4.2 字母拼接     :", reduce(add, filter(str.isalpha, tp)))

# 【例4.3】两个列表合成字典
lst1 = ['选择', '计算', '证明']
lst2 = [20, 40, 35]
dct = dict(zip(lst1, lst2))
print("例4.3 合成字典     :", dct)`,
          expected: '例4.1 各位最大数字 : 9\n例4.2 字母拼接     : adhj\n例4.3 合成字典     : {\'选择\': 20, \'计算\': 40, \'证明\': 35}' }
      ]
    },

    /* ============= 7. 常见错误（网络补充） ============= */
    {
      id: 'pitfalls',
      title: '4.7 常见错误与避坑',
      eyebrow: '第 4 章',
      lead: '汇总初学者在使用序列类型时最容易犯的错误。',
      blocks: [
        { type: 'tip', kind: 'danger', title: '坑 1：sort() 返回 None', body:
          '<code>sort()</code> 是原地排序，返回 <code>None</code>。<br>' +
          '❌ <code>b = bname.sort()</code> → b 是 <code>None</code><br>' +
          '✅ 要新列表用 <code>b = sorted(bname)</code>；要原地排序就<strong>单独一行调用</strong>' },
        { type: 'tip', kind: 'danger', title: '坑 2：浅复制的"连环改动"', body:
          '<code>copy()</code> 只复制外层，嵌套的子对象仍共享。<br>' +
          '<pre>import copy\nlst = [[1,2],[3,4]]\nshallow = lst.copy()\nshallow[0][0] = 99\nprint(lst)   # [[99,2],[3,4]] ← 原列表被改了！\n\n# ✅ 嵌套结构用深复制\ndeep = copy.deepcopy(lst)</pre>' },
        { type: 'tip', kind: 'danger', title: '坑 3：单元素元组漏写逗号', body:
          '<code>(10)</code> 是整数，<code>(10,)</code> 才是元组。<br>' +
          '验证：<code>type((10))</code> → <code>int</code>；<code>type((10,))</code> → <code>tuple</code>' },
        { type: 'tip', kind: 'danger', title: '坑 4：用列表作字典的键 / 集合的元素', body:
          '键和集合元素必须<strong>可哈希（不可变）</strong>。<br>' +
          '❌ <code>{[1,2]: "值"}</code> → TypeError: unhashable type<br>' +
          '✅ 用元组：<code>{(1,2): "值"}</code>' },
        { type: 'tip', kind: 'danger', title: '坑 5：遍历列表时删除元素', body:
          '边遍历边删会"跳过"元素，因为删完后列表左移了。<br>' +
          '<pre>lst = [1,2,2,3,2]\nfor x in lst:\n    if x == 2: lst.remove(2)\nprint(lst)   # [1,3,2] ← 还剩一个 2！\n\n# ✅ 用列表推导式生成新列表\nlst = [x for x in lst if x != 2]</pre>' },
        { type: 'tip', kind: 'danger', title: '坑 6：生成器/map/zip/filter 只能遍历一次', body:
          '这些对象<strong>惰性求值</strong>，元素访问一次就消失。<br>' +
          '❌ 先 <code>list(gr)</code> 再 <code>tuple(gr)</code> → 第二次是空的<br>' +
          '✅ 需要多次使用，<strong>第一次就转成列表保存</strong>' },
        { type: 'tip', kind: 'warn', title: '坑 7：可变对象作函数默认参数', body:
          '默认参数只在函数定义时求值一次，之后所有调用共享同一个列表。<br>' +
          '<pre># ❌ 错误\ndef add_item(x, items=[]):\n    items.append(x); return items\n\n# ✅ 正确\ndef add_item(x, items=None):\n    if items is None: items = []\n    items.append(x); return items</pre>' },
        { type: 'tip', kind: 'info', title: '性能提示：查存在用集合，不用列表', body:
          '<code>x in 列表</code> 是 O(n) 逐个扫描；<code>x in 集合/字典</code> 是 O(1) 哈希查找。<br>' +
          '数据量大、频繁判断存在性时，<strong>先把列表转成集合</strong>，速度可差上百倍。' }
      ]
    },

    /* ============= 8. 本章小结 ============= */
    {
      id: 'summary',
      title: '4.8 本章小结',
      eyebrow: '第 4 章',
      lead: '回顾本章要点，建立整体知识框架。',
      blocks: [
        { type: 'h3', text: '四种序列类型对比' },
        { type: 'table', head: ['类型', '定界符', '有序', '可变', '可重复', '典型用途'], rows: [
          ['<strong>list</strong>', '<code>[ ]</code>', '✅', '✅', '✅', '通用容器，需频繁增删改'],
          ['<strong>tuple</strong>', '<code>( )</code>', '✅', '❌', '✅', '固定数据、字典的键'],
          ['<strong>dict</strong>', '<code>{k:v}</code>', '❌', '✅', '键不可重复', '键值映射、快速查找'],
          ['<strong>set</strong>', '<code>{ }</code>', '❌', '✅', '❌', '去重、集合运算']
        ]},
        { type: 'h3', text: '易错点速查' },
        { type: 'ul', items: [
          '<code>sort()</code> 原地排序返回 <code>None</code>，要新列表用 <code>sorted()</code>',
          '<code>copy()</code> 是浅复制，嵌套结构要用 <code>copy.deepcopy()</code>',
          '单元素元组必须写 <code>(10,)</code>，不能写 <code>(10)</code>',
          '空集合是 <code>set()</code>，<code>{}</code> 是空字典',
          '字典/集合的键（元素）必须<strong>不可变</strong>',
          '生成器、map、zip、filter 对象<strong>只能遍历一次</strong>',
          '别在遍历列表的同时删除元素，改用列表推导式',
          '<code>remove()</code> 按值删且只删第一个，不存在会报错'
        ]},
      ]
    },

    /* ============= 9. 练习题 ============= */
    {
      id: 'exercises',
      title: '练习题',
      eyebrow: '巩固练习',
      lead: '选择题、填空题、编程题。编程题均配有流程图，可展开查看解题思路。',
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
    copyanim: (b) => renderCopyAnim(b),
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
   * 4c. 浅复制 / 深复制 内存引用动画演示（.copy-anim）
   *     用“变量(标签) → 对象 → 引用”的内存图，从最底层
   *     讲清楚浅复制与深复制的区别。
   * ========================================================= */
  let caSeq = 0;
  const caStates = new Map();   // caId -> { i, timer, playing }

  // ---- 画布几何常量 ----
  const CA_VAR  = { y: 22, w: 130, h: 46 };
  const CA_DICT = { w: 190, h: 128, y: 118 };
  const CA_LIST = { w: 120, h: 58, y: 362 };
  const CA_SLOT = {
    L: { varX: 50,  dictX: 30,  listX: 150 },
    M: { varX: 292, dictX: 272, listX: 0   },
    R: { varX: 522, dictX: 500, listX: 540 }
  };

  function caFmt(s) {
    return String(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function renderCopyAnim(b) {
    const id = `copyanim-${++caSeq}`;
    return `
      <div class="copy-anim" data-ca-id="${id}">
        <div class="ca-head">
          <div class="ca-title">${esc(b.title || '拷贝动画演示')}</div>
          <div class="ca-sub">${esc(b.sub || '')}</div>
        </div>
        <div class="ca-legend">
          <span><i class="lg lg-var"></i>变量(标签)</span>
          <span><i class="lg lg-dict"></i>字典对象</span>
          <span><i class="lg lg-list"></i>列表对象</span>
          <span><i class="lg lg-share"></i>共享引用</span>
          <span><i class="lg lg-indep"></i>独立引用</span>
          <span><i class="lg lg-change"></i>本次变化</span>
        </div>
        <div class="ca-stage">
          <svg class="ca-svg" viewBox="0 0 700 470" width="100%" style="max-width:760px;height:auto;display:block;margin:0 auto;"></svg>
        </div>
        <div class="ca-step-title"></div>
        <div class="ca-controls">
          <button class="btn btn-primary ca-play">▶ 播放</button>
          <button class="btn btn-ghost ca-prev">⏮ 上一步</button>
          <button class="btn btn-ghost ca-next">⏭ 下一步</button>
          <button class="btn btn-ghost ca-reset">↺ 重置</button>
          <label class="ca-speed">速度
            <input type="range" class="ca-speed-input" min="1" max="10" value="6">
          </label>
        </div>
        <div class="ca-progress"><i class="ca-progress-bar"></i></div>
        <div class="ca-desc">点击「播放」自动演示，或用「下一步」手动单步执行。</div>
        <div class="ca-step-count">步骤 <b class="ca-idx">1</b> / <b class="ca-total">6</b></div>
      </div>`;
  }

  function caDictRefAnchor(slot) {
    return { x: CA_SLOT[slot].dictX + CA_DICT.w - 16, y: CA_DICT.y + 26 + 2 * 30 + 10 };
  }

  function caVar(name, slot, change) {
    const x = CA_SLOT[slot].varX, y = CA_VAR.y;
    return `<g>
      <rect x="${x}" y="${y}" width="${CA_VAR.w}" height="${CA_VAR.h}" rx="9" class="ca-var-box${change ? ' is-change' : ''}"/>
      <text x="${x + CA_VAR.w / 2}" y="${y + 29}" class="ca-var-name">${esc(name)}</text>
    </g>`;
  }

  function caDict(slot, label, rows) {
    const x = CA_SLOT[slot].dictX, y = CA_DICT.y, w = CA_DICT.w, h = CA_DICT.h;
    let s = `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" class="ca-dict-box"/>
      <path d="M${x} ${y + 11} a11 11 0 0 1 11 -11 h${w - 22} a11 11 0 0 1 11 11 v15 h-${w} z" class="ca-dict-head"/>
      <text x="${x + w / 2}" y="${y + 18}" class="ca-dict-label">${esc(label)}</text>`;
    rows.forEach((r, i) => {
      const ry = y + 26 + i * 30;
      s += `<line x1="${x + 10}" y1="${ry}" x2="${x + w - 10}" y2="${ry}" class="ca-row-line"/>`;
      s += `<text x="${x + 16}" y="${ry + 20}" class="ca-key${r.change ? ' is-change' : ''}">${esc(r.key)}</text>`;
      if (r.ref) {
        s += `<text x="${x + w - 16}" y="${ry + 20}" class="ca-val ca-ref" text-anchor="end">→ 列表</text>`;
      } else {
        s += `<text x="${x + w - 16}" y="${ry + 20}" class="ca-val" text-anchor="end">${esc(r.val)}</text>`;
      }
    });
    s += `</g>`;
    return s;
  }

  function caList(slot, cells, o) {
    o = o || {};
    const x = CA_SLOT[slot].listX, y = CA_LIST.y, w = CA_LIST.w, h = CA_LIST.h;
    const n = cells.length;
    const cw = (w - 2) / n;
    let cls = 'ca-list-box';
    if (o.shared) cls += ' is-shared';
    if (o.indep) cls += ' is-indep';
    if (o.change) cls += ' is-change';
    let s = `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" class="${cls}"/>
      <text x="${x + w / 2}" y="${y - 8}" class="ca-list-tag">${o.indep ? '独立对象' : o.shared ? '共享对象' : '列表对象'}</text>`;
    cells.forEach((c, i) => {
      const cx = x + 1 + i * cw;
      s += `<rect x="${cx}" y="${y + 8}" width="${cw - 2}" height="${h - 18}" rx="5" class="ca-cell"/>`;
      s += `<text x="${cx + cw / 2}" y="${y + 8 + (h - 18) / 2 + 5}" class="ca-cell-val">${esc(c)}</text>`;
    });
    s += `</g>`;
    return s;
  }

  function caArrow(x1, y1, x2, y2, cls) {
    const mk = cls === 'shared' ? 'share' : cls === 'indep' ? 'indep' : cls === 'change' ? 'change' : 'def';
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ca-arrow ${cls || ''}" marker-end="url(#ca-mk-${mk})"/>`;
  }

  function caArrowPath(a) {
    let x1, y1, x2, y2;
    const [ft, fs] = a.from.split(':');
    const [tt, ts] = a.to.split(':');
    if (ft === 'var')  { x1 = CA_SLOT[fs].varX + CA_VAR.w / 2; y1 = CA_VAR.y + CA_VAR.h; }
    if (ft === 'dict') { const p = caDictRefAnchor(fs); x1 = p.x; y1 = p.y; }
    if (tt === 'dict') { x2 = CA_SLOT[ts].dictX + CA_DICT.w / 2; y2 = CA_DICT.y; }
    if (tt === 'list') { x2 = CA_SLOT[ts].listX + CA_LIST.w / 2; y2 = CA_LIST.y; }
    return caArrow(x1, y1, x2, y2, a.cls);
  }

  function caDrawScene(scene) {
    const defs = `<defs>
      <marker id="ca-mk-def" markerWidth="10" markerHeight="10" refX="7.5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L8,3 L0,6 Z" class="ca-mk-def"/></marker>
      <marker id="ca-mk-share" markerWidth="10" markerHeight="10" refX="7.5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L8,3 L0,6 Z" class="ca-mk-share"/></marker>
      <marker id="ca-mk-indep" markerWidth="10" markerHeight="10" refX="7.5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L8,3 L0,6 Z" class="ca-mk-indep"/></marker>
      <marker id="ca-mk-change" markerWidth="10" markerHeight="10" refX="7.5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L8,3 L0,6 Z" class="ca-mk-change"/></marker>
    </defs>`;
    const arrows = (scene.arrows || []).map(caArrowPath).join('');
    let boxes = '';
    (scene.vars  || []).forEach(v => boxes += caVar(v.name, v.slot, v.change));
    (scene.dicts || []).forEach(d => boxes += caDict(d.slot, d.label, d.rows));
    (scene.lists || []).forEach(l => boxes += caList(l.slot, l.cells, l));
    return defs + arrows + boxes;
  }

  // 六个步骤的剧情：① 原始对象 → ② 浅复制 → ③ 改父对象 → ④ 改子对象 → ⑤ 深复制 → ⑥ 深复制后改子对象
  const CA_STEPS = [
    {
      title: '① 原始对象：变量只是贴在对象上的标签',
      desc: 'Python 中**变量不是盒子，而是贴在对象上的标签**。dct 这个标签指向一个字典对象；其中“计算”的值本身又是一个**独立的列表对象 [8, 6]**（放在内存另一处）。',
      scene: {
        vars: [{ name: 'dct', slot: 'L' }],
        dicts: [{ slot: 'L', label: 'dict 对象', rows: [{ key: '选择', val: '20' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] }],
        lists: [{ slot: 'L', cells: ['8', '6'] }],
        arrows: [{ from: 'var:L', to: 'dict:L' }, { from: 'dict:L', to: 'list:L' }]
      }
    },
    {
      title: '② 浅复制：外壳是新的，但内层列表是共享的',
      desc: '执行 `dct1 = dct.copy()`：Python 新建了一个**字典外壳**（dict 对象(新)），但里面的**值还是原来的引用**。“计算”指向的，和 dct 是**同一个列表对象 [8,6]**（红色箭头 = 共享引用）。',
      scene: {
        vars: [{ name: 'dct', slot: 'L' }, { name: 'dct1', slot: 'M' }],
        dicts: [
          { slot: 'L', label: 'dict 对象', rows: [{ key: '选择', val: '20' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] },
          { slot: 'M', label: 'dict 对象(新)', rows: [{ key: '选择', val: '20' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] }
        ],
        lists: [{ slot: 'L', cells: ['8', '6'], shared: true }],
        arrows: [
          { from: 'var:L', to: 'dict:L' },
          { from: 'var:M', to: 'dict:M' },
          { from: 'dict:L', to: 'list:L', cls: 'shared' },
          { from: 'dict:M', to: 'list:L', cls: 'shared' }
        ]
      }
    },
    {
      title: '③ 改“父对象”：只动了自己的外壳，互不影响 ✅',
      desc: '执行 `dct["选择"] = 15`：这只是把自己字典里的“选择”改成了 15，**没有碰那个共享的列表**。所以 dct1["选择"] 依然是 20 —— 父对象各自独立，安全。',
      scene: {
        vars: [{ name: 'dct', slot: 'L' }, { name: 'dct1', slot: 'M' }],
        dicts: [
          { slot: 'L', label: 'dict 对象', rows: [{ key: '选择', val: '15', change: true }, { key: '填空', val: '18' }, { key: '计算', ref: true }] },
          { slot: 'M', label: 'dict 对象(新)', rows: [{ key: '选择', val: '20' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] }
        ],
        lists: [{ slot: 'L', cells: ['8', '6'], shared: true }],
        arrows: [
          { from: 'var:L', to: 'dict:L' },
          { from: 'var:M', to: 'dict:M' },
          { from: 'dict:L', to: 'list:L', cls: 'shared' },
          { from: 'dict:M', to: 'list:L', cls: 'shared' }
        ]
      }
    },
    {
      title: '④ 改“子对象”：共享列表一变，两个字典都变 ❌',
      desc: '执行 `dct["计算"].remove(8)`：这次改的是**共享列表对象本身**！因为 dct 和 dct1 的“计算”指向**同一个对象**，所以 dct1["计算"] 也跟着变成 [6]。这就是浅复制最隐蔽的坑。',
      scene: {
        vars: [{ name: 'dct', slot: 'L' }, { name: 'dct1', slot: 'M' }],
        dicts: [
          { slot: 'L', label: 'dict 对象', rows: [{ key: '选择', val: '15' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] },
          { slot: 'M', label: 'dict 对象(新)', rows: [{ key: '选择', val: '20' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] }
        ],
        lists: [{ slot: 'L', cells: ['6'], change: true, shared: true }],
        arrows: [
          { from: 'var:L', to: 'dict:L' },
          { from: 'var:M', to: 'dict:M' },
          { from: 'dict:L', to: 'list:L', cls: 'shared' },
          { from: 'dict:M', to: 'list:L', cls: 'shared' }
        ]
      }
    },
    {
      title: '⑤ 深复制：递归复制每一层，列表也新建了一份',
      desc: '执行 `newdct = copy.deepcopy(dct2)`：deepcopy 会**递归地复制所有层**。不仅新建字典，连内部的列表也**复制出一份独立的 listB**。此时两个字典的“计算”指向**不同的对象**（绿色箭头 = 独立引用）。',
      scene: {
        vars: [{ name: 'dct2', slot: 'L' }, { name: 'newdct', slot: 'R' }],
        dicts: [
          { slot: 'L', label: 'dict 对象', rows: [{ key: '选择', val: '20' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] },
          { slot: 'R', label: 'dict 对象(全新)', rows: [{ key: '选择', val: '20' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] }
        ],
        lists: [
          { slot: 'L', cells: ['8', '6'] },
          { slot: 'R', cells: ['8', '6'], indep: true }
        ],
        arrows: [
          { from: 'var:L', to: 'dict:L' },
          { from: 'var:R', to: 'dict:R' },
          { from: 'dict:L', to: 'list:L' },
          { from: 'dict:R', to: 'list:R', cls: 'indep' }
        ]
      }
    },
    {
      title: '⑥ 再改子对象：只有原列表变，深复制那份稳如泰山 ✅',
      desc: '再执行 `dct2["计算"].remove(8)`：只有 listA 变成 [6]；newdct 的 listB 仍是 [8,6]。**完全独立**，互不影响。需要嵌套结构真正隔离时，就用 `copy.deepcopy()`。',
      scene: {
        vars: [{ name: 'dct2', slot: 'L' }, { name: 'newdct', slot: 'R' }],
        dicts: [
          { slot: 'L', label: 'dict 对象', rows: [{ key: '选择', val: '20' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] },
          { slot: 'R', label: 'dict 对象(全新)', rows: [{ key: '选择', val: '20' }, { key: '填空', val: '18' }, { key: '计算', ref: true }] }
        ],
        lists: [
          { slot: 'L', cells: ['6'], change: true },
          { slot: 'R', cells: ['8', '6'], indep: true }
        ],
        arrows: [
          { from: 'var:L', to: 'dict:L' },
          { from: 'var:R', to: 'dict:R' },
          { from: 'dict:L', to: 'list:L', cls: 'change' },
          { from: 'dict:R', to: 'list:R', cls: 'indep' }
        ]
      }
    }
  ];

  function caRender(el) {
    const st = caStates.get(el.dataset.caId);
    const step = CA_STEPS[st.i];
    el.querySelector('.ca-svg').innerHTML = caDrawScene(step.scene);
    el.querySelector('.ca-step-title').innerHTML = step.title;
    el.querySelector('.ca-desc').innerHTML = caFmt(step.desc);
    el.querySelector('.ca-idx').textContent = st.i + 1;
    el.querySelector('.ca-total').textContent = CA_STEPS.length;
    const pct = CA_STEPS.length > 1 ? (st.i / (CA_STEPS.length - 1) * 100) : 100;
    el.querySelector('.ca-progress-bar').style.width = pct.toFixed(2) + '%';
  }

  function caGoto(el, i) {
    const st = caStates.get(el.dataset.caId);
    st.i = Math.max(0, Math.min(CA_STEPS.length - 1, i));
    caRender(el);
  }

  function caPause(el) {
    const st = caStates.get(el.dataset.caId);
    if (st && st.timer) { clearInterval(st.timer); st.timer = null; }
    if (st) st.playing = false;
    const btn = $('.ca-play', el); if (btn) btn.innerHTML = '▶ 播放';
  }

  function caStopAll() {
    caStates.forEach((st) => {
      if (st.timer) { clearInterval(st.timer); st.timer = null; }
      st.playing = false;
    });
    $$('.copy-anim .ca-play').forEach(b => b.innerHTML = '▶ 播放');
  }

  function attachCopyAnimEvents(root) {
    $$('.copy-anim', root).forEach(el => {
      const id = el.dataset.caId;
      const st = { i: 0, timer: null, playing: false };
      caStates.set(id, st);
      caRender(el);
      const speed = () => Math.round(1500 / Number($('.ca-speed-input', el).value || 6));
      const startTimer = () => {
        if (st.timer) clearInterval(st.timer);
        st.timer = setInterval(() => {
          if (st.i >= CA_STEPS.length - 1) { caPause(el); return; }
          caGoto(el, st.i + 1);
        }, speed());
      };
      $('.ca-play', el).addEventListener('click', () => {
        if (st.playing) { caPause(el); return; }
        if (st.i >= CA_STEPS.length - 1) caGoto(el, 0);
        st.playing = true; $('.ca-play', el).innerHTML = '⏸ 暂停';
        startTimer();
        caGoto(el, st.i + 1 > CA_STEPS.length - 1 ? st.i : st.i + 1);
      });
      $('.ca-prev', el).addEventListener('click', () => { caPause(el); caGoto(el, st.i - 1); });
      $('.ca-next', el).addEventListener('click', () => { caPause(el); caGoto(el, st.i + 1); });
      $('.ca-reset', el).addEventListener('click', () => { caPause(el); caGoto(el, 0); });
      $('.ca-speed-input', el).addEventListener('input', () => { if (st.playing) startTimer(); });
    });
  }

  /* =========================================================
   * 5. 练习题渲染（含编程题流程图）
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
        // 编程题：先给流程图（默认展开，方便对照思路），再给代码编辑区
        const flowHtml = e.flow ? renderFlow({
          title: e.flow.title || '解题思路流程图',
          svg: e.flow.svg,
          viewBox: e.flow.viewBox,
          maxWidth: e.flow.maxWidth,
          collapsed: e.flow.collapsed === true   // 默认展开，可点击收起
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
  const STORAGE_KEY = 'py-ch4-exercises-v1';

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

    // 绑定流程图折叠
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
    const progress = Math.round((Object.keys(exerciseState).length / ex.length) * 100);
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
    caStopAll();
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
      attachCopyAnimEvents(main);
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
