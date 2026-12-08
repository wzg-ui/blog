/* ============================================================
 * app.js  第9章 Python 异常处理
 *   内容渲染 + 代码运行 + 交互演示 + 流程图 + 练习评分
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
   *    覆盖原 PPT 第 8 章 35 页：面向对象概述 / 类与对象 /
   *    类的组成 / 继承与多态 / 综合应用
   * ========================================================= */
  const SECTIONS = [
  /* ============= 0. 本章导览 ============= */
  {
    id: 'intro',
    title: '本章导览',
    eyebrow: '第 9 章',
    lead: '写程序时难免出错：除零、读了一个不存在的文件、把字符串当数字算……这些「运行时错误」在 Python 里叫<strong>异常（Exception）</strong>。如果不处理，程序会立刻崩溃。本章教你用 try/except 把异常「接住」，让程序优雅地继续运行；还会讲如何主动 raise 抛出异常，以及自定义专属异常类。',
    blocks: [
      { type: 'h2', text: '本章知识地图' },
      { type: 'cards', items: [
        { icon: '🚨', title: '异常处理概述', desc: '什么是异常、为什么会产生、常见的内置异常长什么样。' },
        { icon: '🧬', title: 'Python 的异常类', desc: '所有异常都继承自 Exception；了解继承关系有助于精准捕获。' },
        { icon: '🛡', title: '异常处理机制', desc: 'try / except / else / finally 四种子句，以及它们的执行顺序。' },
        { icon: '🚀', title: '抛出异常', desc: '用 raise 主动抛出错误，把问题提前暴露出来。' },
        { icon: '🏷', title: '用户自定义异常', desc: '继承 Exception 定义自己的异常类，让报错信息更有业务含义。' }
      ]},
      { type: 'h2', text: '本页包含的内容' },
      { type: 'ol', items: [
        '<strong>9.1 异常处理概述</strong>：异常概念 + 常见内置异常',
        '<strong>9.2 Python 的异常类</strong>：异常类的继承层次',
        '<strong>9.3 异常处理机制</strong>：try / except / else / finally',
        '<strong>9.4 抛出异常</strong>：raise 语句',
        '<strong>9.5 用户自定义异常</strong>：继承 Exception',
        '<strong>9.6 本章小结</strong> + <strong>练习题</strong>'
      ]}
    ]
  },

  /* ============= 1. 异常处理概述 ============= */
  {
    id: 'overview',
    title: '9.1 异常处理概述',
    eyebrow: '第 9 章',
    lead: '异常（Exception）是程序在运行过程中出现的错误。Python 提供了专门的机制来处理异常，避免程序直接崩溃。',
    blocks: [
      { type: 'h2', text: '9.1.1 什么是异常' },
      { type: 'p', html: '<strong>异常</strong>是程序<em>运行时</em>出现的错误。比如除数为 0、下标越界、文件不存在等。一旦发生异常且<strong>没有处理</strong>，Python 会打印一段<strong>回溯（Traceback）</strong>信息并终止程序。' },
      { type: 'syntax', html:
        '&gt;&gt;&gt; n = 5 / 0<br>' +
        '<span class="cm">Traceback (most recent call last):</span><br>' +
        '&nbsp;&nbsp;File "&lt;stdin&gt;", line 1, in &lt;module&gt;<br>' +
        '<span class="err">ZeroDivisionError</span>: division by zero' },
      { type: 'tip', kind: 'warn', title: '回溯信息怎么看', body: 'Traceback 的<strong>最后一行</strong>是出错的类型（如 <code>ZeroDivisionError</code>），<strong>倒数第二行</strong>大致指出出错的位置。熟练后看这两行就能定位问题。' },
      { type: 'p', html: '如果能在异常发生的瞬间<strong>捕获并处理</strong>它，就能控制程序走向、纠正错误，保证程序顺利执行——这正是下一节要讲的 <code>try/except</code>。' },
      { type: 'h2', text: '9.1.2 常见内置异常' },
      { type: 'table', head: ['异常类', '触发场景', '例子'], rows: [
        ['ZeroDivisionError', '除数为 0', '5 / 0'],
        ['ValueError', '类型正确但值不合适', 'int("abc")'],
        ['TypeError', '操作或函数用于错误类型', '"a" + 1'],
        ['IndexError', '序列下标越界', 'a[10]（列表只有 3 个）'],
        ['KeyError', '字典中不存在该键', 'd["x"]'],
        ['FileNotFoundError', '文件不存在', 'open("nofile.txt")'],
        ['NameError', '使用了未定义的变量', 'print(xxx)'],
        ['SyntaxError', '语法错误（解析阶段就报错）', 'print(  # 缺右括号']
      ]},
      { type: 'tip', kind: 'success', title: '语法错误不算「异常」', body: '<code>SyntaxError</code> 在<strong>代码还没运行</strong>时就被解释器发现，不属于运行时异常，try/except <strong>捕获不到</strong>它。写代码时编辑器/IDE 通常会提前标红。' }
    ]
  },

  /* ============= 2. Python 的异常类 ============= */
  {
    id: 'exception_class',
    title: '9.2 Python 的异常类',
    eyebrow: '第 9 章',
    lead: 'Python 自带了很多标准异常类，它们彼此之间有清晰的继承关系。理解层次，才能既精准又安全地捕获异常。',
    blocks: [
      { type: 'h2', text: '9.2.1 异常的继承层次' },
      { type: 'p', html: '所有异常都继承自 <code>BaseException</code>。我们平时要捕获的常规异常，几乎都继承自 <code>Exception</code>。少数「系统级」异常（如 <code>SystemExit</code>、<code>KeyboardInterrupt</code>）直接继承自 <code>BaseException</code>，<strong>不是</strong> <code>Exception</code> 的子类，通常不应当去捕获它们。' },
      { type: 'code', name: 'ex9_hier.py', stdCode:
`# 验证异常的继承关系
print(isinstance(ZeroDivisionError(), Exception))
print(ZeroDivisionError.__bases__)
print(issubclass(IndexError, LookupError))`,
        expected: `True
(<class 'ArithmeticError'>,)
True` },
      { type: 'h2', text: '9.2.2 常用异常类的层次' },
      { type: 'table', head: ['异常类 / 路径', '含义'], rows: [
        ['Exception', '大多数常规异常的基类（推荐捕获它或其子类）'],
        ['ArithmeticError → ZeroDivisionError', '数学运算错误（除零等）'],
        ['ValueError', '参数类型对，但值不合适'],
        ['TypeError', '操作数类型不支持该操作'],
        ['LookupError → IndexError / KeyError', '下标 / 键查找失败'],
        ['OSError → FileNotFoundError', '系统或文件相关错误'],
        ['BaseException → SystemExit / KeyboardInterrupt', '解释器退出 / 用户中断（非 Exception 子类）']
      ]},
      { type: 'tip', kind: 'info', title: '捕获要“具体优先”', body: '尽量捕获<strong>具体的异常</strong>（如 <code>ZeroDivisionError</code>），而不是一股脑捕获所有。这样才不会把真正的 Bug 也悄悄“吞掉”。' }
    ]
  },

  /* ============= 3. 异常处理机制 ============= */
  {
    id: 'try_except',
    title: '9.3 异常处理机制',
    eyebrow: '第 9 章',
    lead: 'Python 用 try 子句检测可能出错的代码，用 except 子句处理捕获到的异常；还可以用 else 和 finally 进一步控制流程。',
    blocks: [
      { type: 'h2', text: '9.3.1 基本过程' },
      { type: 'p', html: '首先执行 <code>try</code> 中的代码；如果执行中出现异常，系统自动生成一个<strong>异常对象</strong>并提交给解释器（这叫<strong>捕获</strong>）；解释器寻找能处理它的 <code>except</code> 块并执行（这叫<strong>处理</strong>）。如果找不到对应的 except，程序才会终止。' },
      { type: 'syntax', html:
        '<span class="kw">try</span>:<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;可能产生异常的代码块<br>' +
        '<span class="kw">except</span> (Error1, Error2, ...):<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;处理异常的代码块1<br>' +
        '<span class="kw">except</span> Exception:<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;处理其它异常' },
      { type: 'h2', text: '【例 9.1】try / except 捕获异常' },
      { type: 'p', html: '下面用 <code>try/except</code> 把“除零 / 输入非数字”包起来：出错时不崩溃，而是打印一句友好提示，并让程序继续运行。点「运行」后，把第 1 行的 <code>n</code> 改成 <code>5</code> 看正常分支，改成 <code>\'a\'</code> 看 ValueError 分支。' },
      { type: 'code', name: 'ex9_1.py', stdCode:
`n = 0   # 改成 5 看正常分支；改成 'a' 看看 ValueError
try:
    c = 5 / n
    print("相除的结果是：", c)
except (ValueError, ZeroDivisionError):
    print("数字格式异常、算术异常之一")
print("程序继续运行")`,
        expected: `数字格式异常、算术异常之一
程序继续运行` },
      { type: 'tip', kind: 'warn', title: 'except 的摆放顺序', body: '多个 <code>except</code> 时，Python 会<strong>从上到下</strong>匹配第一个能处理的块。所以要把<strong>具体的异常写在前面</strong>，通用的 <code>Exception</code> 写在最后。那个只有 <code>except:</code>（不带类型）的写法可以捕获一切，但应尽量作为最后一个块，避免掩盖 Bug。' },
      { type: 'h2', text: '9.3.2 else 子句' },
      { type: 'p', html: '<code>else</code> 紧跟在所有 <code>except</code> 之后：<strong>只有当 try 块没有发生任何异常时</strong>才执行。它把“正常逻辑”和“异常处理”分得更清楚。' },
      { type: 'syntax', html:
        '<span class="kw">try</span>:<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;可能产生异常的代码块<br>' +
        '<span class="kw">except</span> ...:<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;处理异常<br>' +
        '<span class="kw">else</span>:<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;没有发生异常时执行的代码块' },
      { type: 'h2', text: '【例 9.2】加上 else 结构' },
      { type: 'p', html: '把上例改进：只有没出错时才提示“没有出现异常”。把 <code>n</code> 改成 <code>0</code> 观察走 except 分支、else 不再执行。' },
      { type: 'code', name: 'ex9_2.py', stdCode:
`n = 5
try:
    c = 5 / n
    print("相除的结果是：", c)
except ValueError:
    print('必须输入整数')
except ZeroDivisionError:
    print('除数不能为 0')
else:
    print('没有出现异常')
print("继续执行")`,
        expected: `相除的结果是： 1.0
没有出现异常
继续执行` },
      { type: 'h2', text: '9.3.3 finally 子句' },
      { type: 'p', html: '<code>finally</code> 无论 try 是否发生异常、是否进入 except/else，<strong>都一定会被执行</strong>。常用来“收尾”：关闭文件、释放资源等。' },
      { type: 'syntax', html:
        '<span class="kw">try</span>:<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;可能产生异常的代码块<br>' +
        '<span class="kw">except</span> ...:<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;处理异常<br>' +
        '<span class="kw">else</span>:<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;没有异常时执行<br>' +
        '<span class="kw">finally</span>:<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;无论是否异常都执行' },
      { type: 'h2', text: '【例 9.3】finally 语句' },
      { type: 'p', html: '即便发生异常，<code>finally</code> 也会执行。把 <code>n</code> 改成 <code>5</code> 可看到 else 与 finally 都执行。' },
      { type: 'code', name: 'ex9_3.py', stdCode:
`n = 0
try:
    c = 5 / n
    print("相除的结果是：", c)
except ValueError:
    print('必须输入整数')
except ZeroDivisionError:
    print('除数不能为 0')
else:
    print("执行 else 块中的代码")
finally:
    print("执行 finally 块中的代码")`,
        expected: `除数不能为 0
执行 finally 块中的代码` },
      { type: 'tip', kind: 'success', title: '一句话记执行顺序', body: '正常：<strong>try → else → finally</strong>；出错被捕获：<strong>try → except → finally</strong>；出错没捕获：<strong>try → finally → 程序终止</strong>。finally 永远“压轴”。' }
    ]
  },

  /* ============= 4. 抛出异常 ============= */
  {
    id: 'raise_exc',
    title: '9.4 抛出异常',
    eyebrow: '第 9 章',
    lead: '除了被动等待异常发生，我们也可以用 raise 语句主动“抛出”一个异常，把不符合预期的情况提前暴露。',
    blocks: [
      { type: 'h2', text: '9.4.1 raise 语句' },
      { type: 'p', html: '语法：<code>raise 异常类("错误信息")</code> 或 <code>raise 异常对象</code>。第一个参数指定要抛出的异常类型，必须是异常类的对象或异常类本身。' },
      { type: 'syntax', html:
        '<span class="kw">raise</span> Exception("错误信息")    # 抛出标准异常<br>' +
        '<span class="kw">raise</span> ValueError("值不合法")   # 抛出内置异常<br>' +
        '<span class="kw">raise</span>                         # 不接参数：在 except 中重新抛出当前异常' },
      { type: 'h2', text: '【例 9.4】用 raise 校验年龄' },
      { type: 'p', html: '函数里发现年龄是负数，就主动 raise 一个 ValueError；外层用 try/except 接住并提示。把 <code>-5</code> 改成 <code>20</code> 看正常返回。' },
      { type: 'code', name: 'ex9_raise.py', stdCode:
`def check_age(age):
    if age < 0:
        raise ValueError("年龄不能为负数")
    return age

try:
    check_age(-5)
except ValueError as e:
    print("捕获到异常：", e)`,
        expected: `捕获到异常： 年龄不能为负数` },
      { type: 'tip', kind: 'info', title: 'raise 不带参数', body: '在 <code>except</code> 块里单独写 <code>raise</code>（不带任何参数），会<strong>原样重新抛出</strong>当前正在处理的异常，常用于“先记日志、再上交”的场景。' }
    ]
  },

  /* ============= 5. 用户自定义异常 ============= */
  {
    id: 'custom_exc',
    title: '9.5 用户自定义异常',
    eyebrow: '第 9 章',
    lead: '当内置异常不足以表达业务含义时，可以定义自己的异常类——只要继承 Exception 基类即可。',
    blocks: [
      { type: 'h2', text: '9.5.1 自定义异常类' },
      { type: 'p', html: '<code>Exception</code> 是所有常规异常类型的父类。自定义异常必须<strong>继承 Exception</strong>，并通常在 <code>__init__</code> 里自定义错误信息。' },
      { type: 'syntax', html:
        '<span class="kw">class</span> 异常类名(Exception):<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;<span class="kw">def</span> __init__(self, message):<br>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;self.message = message' },
      { type: 'h2', text: '【例 9.5】检查 name 传参的自定义异常' },
      { type: 'p', html: '定义一个 <code>CheckNameError</code>，当传入的名字是 <code>\'abc\'</code> 时就抛出它；最后用 try/except 处理。把 <code>\'abc\'</code> 改成 <code>\'Neo\'</code> 看正常返回。' },
      { type: 'code', name: 'ex9_custom.py', stdCode:
`class CheckNameError(Exception):
    def __init__(self, message):
        self.message = message

def check_name(name):
    if name == 'abc':
        raise CheckNameError("'abc' 的名字不可以作为传参参数")
    return name

try:
    check_name('abc')
except CheckNameError as e:
    print(e)`,
        expected: `'abc' 的名字不可以作为传参参数` },
      { type: 'tip', kind: 'success', title: '什么时候要自定义异常', body: '当同一个内置异常（如 <code>ValueError</code>）在不同业务里有<strong>不同含义</strong>时，自定义更清晰：捕获方可以按“异常类型”精确区分，而不是去解析错误信息字符串。' }
    ]
  },

  /* ============= 6. 本章小结 ============= */
  {
    id: 'summary',
    title: '9.6 本章小结',
    eyebrow: '第 9 章',
    lead: '异常处理的本质是“把不可预期的错误，变成可预期的程序走向”。',
    blocks: [
      { type: 'h2', text: '本章要点' },
      { type: 'cards', items: [
        { icon: '🚨', title: '异常是什么', desc: '运行时错误；不处理会崩溃并打印 Traceback。常见如 ZeroDivisionError、ValueError、FileNotFoundError。' },
        { icon: '🛡', title: 'try / except', desc: 'try 检测风险代码，except 捕获并处理；可写多个 except，具体异常在前、Exception 在后。' },
        { icon: '🔀', title: 'else / finally', desc: 'else 在无异常时执行；finally 无论如何都执行（收尾、释放资源）。' },
        { icon: '🚀', title: 'raise', desc: '主动抛出异常，提前暴露非法情况；except 内单独 raise 可原样重抛。' },
        { icon: '🏷', title: '自定义异常', desc: '继承 Exception，在 __init__ 里自定义信息，让报错更具业务含义。' }
      ]},
      { type: 'tip', kind: 'danger', title: '易错速记', body:
        '① <strong>捕获顺序</strong>：具体异常写在前面，通用 <code>Exception</code> 写在后面，<code>except:</code> 兜底放最后；<br>' +
        '② <strong>不要裸吞异常</strong>：<code>except:</code> 或 <code>except Exception:</code> 里什么也不做，会把真正的 Bug 藏起来；<br>' +
        '③ <strong>SyntaxError 捕不到</strong>：语法错误在运行前就报错，不属于运行时异常；<br>' +
        '④ <strong>finally 里的 return</strong>：如果 finally 中有 return，会<em>覆盖</em> try/except 中的返回值；<br>' +
        '⑤ <strong>SystemExit / KeyboardInterrupt</strong> 不是 Exception 子类，普通 <code>except Exception</code> 捕获不到它们（通常也不需要捕）。' },
      { type: 'divider' }
    ]
  },

  /* ============= 7. 练习题 ============= */
  {
    id: 'exercises',
    isExercise: true,
    title: '练习题',
    eyebrow: '第 9 章',
    lead: '巩固本章知识：选择题考查概念，填空题考查语法，编程题在浏览器里真实运行 Python 并自动评分（每题配有解题流程图）。'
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
    widget: (b) => renderWidget(b),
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
    const rows = (b.stdCode.split('\n').length + 1);
    return `
      <div class="code-block" data-code-id="${id}"${stdinAttr}>
        <div class="code-head">
          <span class="code-name">${b.name || 'untitled.py'}</span>
          <div class="code-actions">
            <button class="btn btn-ghost btn-reset" title="恢复原始代码">↺ 重置</button>
            <button class="btn btn-primary btn-run" title="运行这段代码">▶ 运行</button>
          </div>
        </div>
        <textarea class="code-textarea" spellcheck="false" rows="${rows}">${esc(b.stdCode)}</textarea>
        <div class="code-output"></div>
        ${b.expected ? `<div class="expected"><strong>预期输出：</strong>${esc(b.expected)}</div>` : ''}
      </div>`;
  }

  /* =========================================================
   * 4b. 流程图组件（可折叠）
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

  function attachFlowEvents(root) {
    $$('.flow-wrap', root).forEach(wrap => {
      const head = $('.flow-head', wrap);
      const toggle = $('.flow-toggle', wrap);
      if (!head || head.dataset.bound) return;
      head.dataset.bound = '1';
      head.addEventListener('click', () => {
        const collapsed = wrap.classList.toggle('is-collapsed');
        if (toggle) {
          toggle.innerHTML = `<span class="flow-arrow">▼</span> 点击${collapsed ? '展开' : '收起'}`;
        }
      });
    });
  }

  /* =========================================================
   * 5. 交互演示组件（WIDGETS）
   * ========================================================= */
  function renderWidget(b) {
    const w = WIDGETS[b.widget];
    if (!w) return '';
    return `
      <div class="widget" data-widget="${b.widget}">
        <div class="widget-head">
          <span class="widget-badge">交互演示</span>
          <span class="widget-title">${b.title || ''}</span>
          ${b.sub ? `<span class="widget-sub">${b.sub}</span>` : ''}
        </div>
        <div class="widget-body">${w.html(b)}</div>
      </div>`;
  }

  const WIDGETS = {
    /* --- 类与对象实例化 --- */
    instantiate: {
      html: () => `
        <div class="oop-inst">
          <div class="oop-blueprint">
            <div class="oop-col-title">类（模板 / 图纸）</div>
            <div class="oop-cls-box">
              <div class="oop-cls-name">Student</div>
              <div class="oop-cls-body">
                <span class="k">def</span> __init__(self, name, age):<br>
                &nbsp;&nbsp;&nbsp;&nbsp;self.name = name<br>
                &nbsp;&nbsp;&nbsp;&nbsp;self.age = age<br>
                <span class="k">def</span> speak(self): ...
              </div>
            </div>
          </div>
          <div class="oop-instances">
            <div class="oop-col-title">对象（实例）</div>
            <div class="oop-inst-list" data-inst-list>
              <div class="oop-inst-empty">还没有对象，点下面的按钮创建 →</div>
            </div>
          </div>
        </div>
        <div class="widget-ctrl">
          <button class="btn btn-primary" data-inst-add>＋ 创建对象 Student(...)</button>
          <button class="btn btn-ghost" data-inst-clear>清空</button>
        </div>
        <div class="widget-note">每点一次就按「图纸」造出一个新对象，它们<strong>各自独立</strong>地保存自己的属性。点某张卡片上的「改名」按钮，只会改那一个对象，其它对象不受影响。</div>`,
      init: (root) => {
        const list = root.querySelector('[data-inst-list]');
        const addBtn = root.querySelector('[data-inst-add]');
        const clearBtn = root.querySelector('[data-inst-clear]');
        const pool = ['Alice', 'Bob', 'Cindy', 'David', 'Eve', 'Frank', 'Grace', 'Henry'];
        let insts = [];
        let seq = 0;
        function draw() {
          if (!insts.length) {
            list.innerHTML = '<div class="oop-inst-empty">还没有对象，点下面的按钮创建 →</div>';
            return;
          }
          list.innerHTML = insts.map((o, i) => `
            <div class="oop-inst-card">
              <span class="id">${o.var}</span> = Student(name=<b>'${o.name}'</b>, age=<b>${o.age}</b>)<br>
              <span class="attr">${o.var}.name = '${o.name}' &nbsp; ${o.var}.age = ${o.age}</span><br>
              <button class="btn btn-ghost" style="margin-top:6px;padding:2px 9px;font-size:11.5px;" data-rename="${i}">改 ${o.var}.name</button>
            </div>`).join('');
        }
        addBtn.addEventListener('click', () => {
          seq += 1;
          insts.push({
            var: 's' + seq,
            name: pool[(seq - 1) % pool.length],
            age: 17 + (seq % 5)
          });
          draw();
        });
        clearBtn.addEventListener('click', () => { insts = []; seq = 0; draw(); });
        list.addEventListener('click', (ev) => {
          const btn = ev.target.closest('[data-rename]');
          if (!btn) return;
          const i = parseInt(btn.dataset.rename);
          const o = insts[i];
          const next = pool[(pool.indexOf(o.name) + 1) % pool.length];
          o.name = next;
          draw();
        });
        draw();
      }
    },

    /* --- 三种方法对比 --- */
    methods: {
      html: () => {
        const panels = [
          {
            label: '实例方法',
            body: `
              <table><thead><tr><th>项目</th><th>说明</th></tr></thead><tbody>
                <tr><td>装饰器</td><td>无</td></tr>
                <tr><td>第一个参数</td><td><code>self</code>（实例本身）</td></tr>
                <tr><td>调用方式</td><td><strong>必须</strong>通过实例对象：<code>obj.method()</code></td></tr>
                <tr><td>能访问</td><td>实例属性 + 类属性</td></tr>
              </tbody></table>
              <pre class="syntax">class Student:
    def __init__(self, name):
        self.name = name
    def say(self):               <span class="cmt"># 实例方法</span>
        print(self.name + " 在说话")

s = Student("小明")
s.say()</pre>`
          },
          {
            label: '类方法 @classmethod',
            body: `
              <table><thead><tr><th>项目</th><th>说明</th></tr></thead><tbody>
                <tr><td>装饰器</td><td><code>@classmethod</code></td></tr>
                <tr><td>第一个参数</td><td><code>cls</code>（类本身）</td></tr>
                <tr><td>调用方式</td><td>类名或实例都行：<code>类.method()</code></td></tr>
                <tr><td>能访问</td><td>类属性（不能访问实例属性）</td></tr>
              </tbody></table>
              <pre class="syntax">class Student:
    num = 0
    @classmethod
    def count(cls):              <span class="cmt"># 类方法</span>
        cls.num += 1
        print(cls.num)

Student.count()   <span class="cmt"># 类名调用</span></pre>`
          },
          {
            label: '静态方法 @staticmethod',
            body: `
              <table><thead><tr><th>项目</th><th>说明</th></tr></thead><tbody>
                <tr><td>装饰器</td><td><code>@staticmethod</code></td></tr>
                <tr><td>第一个参数</td><td>无（没有 self / cls）</td></tr>
                <tr><td>调用方式</td><td>类名或实例都行：<code>类.method()</code></td></tr>
                <tr><td>能访问</td><td>两者都不自动访问，只能靠参数传入</td></tr>
              </tbody></table>
              <pre class="syntax">class MathOps:
    @staticmethod
    def add(a, b):               <span class="cmt"># 静态方法</span>
        return a + b

print(MathOps.add(4, 5))</pre>`
          }
        ];
        return `
          <div class="oop-tabs">
            ${panels.map((p, i) => `<button class="oop-tab${i === 0 ? ' is-active' : ''}" data-tab="${i}">${p.label}</button>`).join('')}
          </div>
          ${panels.map((p, i) => `<div class="oop-tab-panel${i === 0 ? ' is-active' : ''}" data-panel="${i}">${p.body}</div>`).join('')}
          <div class="widget-note">一句话记：<strong>要实例用实例方法，要类用类方法，都不要用静态方法</strong>。三者在「能访问什么」上差别最大。</div>`;
      },
      init: (root) => {
        const tabs = root.querySelectorAll('.oop-tab');
        const panels = root.querySelectorAll('.oop-tab-panel');
        tabs.forEach(t => t.addEventListener('click', () => {
          const i = t.dataset.tab;
          tabs.forEach(x => x.classList.toggle('is-active', x === t));
          panels.forEach(p => p.classList.toggle('is-active', p.dataset.panel === i));
        }));
      }
    },

    /* --- 继承关系可视化 --- */
    inherit: {
      html: () => `
        <div class="oop-chain">
          <div class="oop-node is-hi" data-node="Animal">Animal（父类）</div>
          <div class="oop-arrow-down">↓ 继承</div>
          <div style="display:flex;gap:40px;align-items:center;">
            <div class="oop-node is-child" data-node="Dog">Dog（子类）</div>
            <div class="oop-node is-child" data-node="Cat">Cat（子类）</div>
          </div>
        </div>
        <div class="oop-mro" data-inherit-desc></div>
        <div class="widget-note">Dog 和 Cat 都继承自 Animal，于是<strong>自动拥有</strong>父类的 <code>__init__</code>、<code>eat</code> 和 <code>name</code>；它们又各自<strong>新增</strong>或<strong>重写</strong>了自己的方法。点击类名看详情。</div>`,
      init: (root) => {
        const desc = root.querySelector('[data-inherit-desc]');
        const info = {
          Animal: {
            hi: 'Animal（父类 / 基类）',
            text: '定义：<br>&nbsp;&nbsp;<b>def __init__(self, name)</b> → 保存 name<br>&nbsp;&nbsp;<b>def eat(self)</b> → 打印「吃东西」<br>它是整个继承体系的根，被 Dog、Cat 复用。'
          },
          Dog: {
            hi: 'Dog（子类，继承 Animal）',
            text: '继承自：<b>Animal</b>，自动拥有 __init__ / eat / name。<br>自己新增：<b>def dark(self)</b> → 打印「汪汪叫」。<br>MRO：<b>Dog → Animal → object</b>'
          },
          Cat: {
            hi: 'Cat（子类，继承 Animal）',
            text: '继承自：<b>Animal</b>。<br>自己新增：<b>def dark(self)</b> → 打印「喵喵叫」。<br>还可<strong>重写</strong> eat() 变成「猫吃鱼」，这就是多态的基础。<br>MRO：<b>Cat → Animal → object</b>'
          }
        };
        function show(key) {
          const d = info[key];
          desc.innerHTML = `<b>${d.hi}</b><br>${d.text}`;
        }
        root.querySelectorAll('.oop-node').forEach(n => {
          n.addEventListener('click', () => {
            root.querySelectorAll('.oop-node').forEach(x => x.classList.remove('is-hi'));
            n.classList.add('is-hi');
            show(n.dataset.node);
          });
        });
        show('Animal');
      }
    },

    /* --- 多态演示 --- */
    poly: {
      html: () => `
        <div class="oop-poly-objs">
          <button class="oop-obj-btn is-active" data-obj="0">
            <span class="em">🐶</span><span class="nm">Dog 对象 d</span><span class="pa">Dog()</span>
          </button>
          <button class="oop-obj-btn" data-obj="1">
            <span class="em">🐱</span><span class="nm">Cat 对象 c</span><span class="pa">Cat()</span>
          </button>
        </div>
        <pre class="syntax" style="margin-top:0;">def func(temp):      <span class="cmt"># 同一个函数</span>
    temp.eat()       <span class="cmt"># 调用同一个方法名</span></pre>
        <div class="oop-poly-out" data-poly-out></div>
        <div class="widget-note">选一个对象，就相当于把它传进 <code>func(temp)</code>。<strong>同一个函数、同一行 <code>temp.eat()</code></strong>，因为传入的对象不同，输出也不同——这就是多态。</div>`,
      init: (root) => {
        const out = root.querySelector('[data-poly-out]');
        const objs = [
          { name: 'd', cls: 'Dog', res: '啃骨头' },
          { name: 'c', cls: 'Cat', res: '吃小鱼' }
        ];
        function run(i) {
          const o = objs[i];
          out.innerHTML =
            `<span class="prompt">>>> </span>func(${o.name})   <span class="prompt"># ${o.name} 是 ${o.cls} 的对象</span>\n` +
            `<span class="prompt"># 实际执行 ${o.name}.eat()</span>\n` +
            `<span class="res">${o.res}</span>`;
        }
        root.querySelectorAll('.oop-obj-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            root.querySelectorAll('.oop-obj-btn').forEach(b => b.classList.remove('is-active'));
            btn.classList.add('is-active');
            run(parseInt(btn.dataset.obj));
          });
        });
        run(0);
      }
    },

    /* --- 私有属性与名称改写 --- */
    encapsulation: {
      html: () => `
        <div class="oop-enc-cards">
          <div class="oop-enc-card ok">
            <h4>✅ 推荐：通过方法访问</h4>
            <code>c.showcar()</code> 内部使用 <code>self.__seats</code>，正常输出座位数。
          </div>
          <div class="oop-enc-card no">
            <h4>❌ 外部直接访问会报错</h4>
            <code>c.__seats</code> → <code>AttributeError: 'Car' object has no attribute '__seats'</code>
          </div>
        </div>
        <div class="widget-ctrl" style="margin-top:14px;">
          <span style="font-size:13px;color:var(--text-soft);">名称改写演示：类名</span>
          <input class="fill-input" data-enc-cls value="Car" style="min-width:90px;">
          <span style="font-size:13px;color:var(--text-soft);">属性名</span>
          <input class="fill-input" data-enc-attr value="__seats" style="min-width:110px;">
          <span style="font-size:13px;color:var(--text-soft);">→</span>
          <code data-enc-out style="font-family:var(--font-mono);font-size:13.5px;background:var(--py-yellow-soft);padding:4px 10px;border-radius:6px;color:#6b4e00;"></code>
        </div>
        <div class="widget-note">双下划线属性 <code>__seats</code> 会被改写成 <code>_Car__seats</code>（<strong>_类名 + 原属性名</strong>）。所以它<strong>不是真正锁死</strong>，只是让人不容易误碰，也能避免子类同名冲突。</div>`,
      init: (root) => {
        const clsIn = root.querySelector('[data-enc-cls]');
        const attrIn = root.querySelector('[data-enc-attr]');
        const out = root.querySelector('[data-enc-out]');
        function update() {
          let cls = (clsIn.value || 'Car').trim();
          let attr = (attrIn.value || '__seats').trim();
          if (!attr.startsWith('__')) {
            out.textContent = attr + '（不是双下划线，不会改写）';
            return;
          }
          const stripped = attr.replace(/^_+/, '');
          out.textContent = '_' + cls + '__' + stripped;
        }
        clsIn.addEventListener('input', update);
        attrIn.addEventListener('input', update);
        update();
      }
    }
  };

  function attachWidgetEvents(root) {
    $$('.widget', root).forEach(w => {
      const key = w.dataset.widget;
      const def = WIDGETS[key];
      if (!def || !def.init) return;
      if (w.dataset.bound) return;
      w.dataset.bound = '1';
      def.init(w.querySelector('.widget-body') || w);
    });
  }

  /* =========================================================
   * 6. 练习题渲染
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
      并且<b>每题都配有解题流程图</b>，点击标题栏可展开/收起。</div>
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
            <textarea class="code-textarea" data-code-input="${e.id}" spellcheck="false" rows="10">${esc(e.starterCode)}</textarea>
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
   * 7. Pyodide 集成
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
   * 8. 代码块交互
   * ========================================================= */
  function attachCodeBlockEvents(root) {
    $$('.code-block', root).forEach(block => {
      if (block.dataset.bound) return;
      block.dataset.bound = '1';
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
   * 9. 练习题交互
   * ========================================================= */
  const exerciseState = {};
  const STORAGE_KEY = 'py-ch8-exercises-v1';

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
    if (!fb) return;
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
    let allOk = true;
    for (let i = 0; i < ex.tests.length; i++) {
      const t = ex.tests[i];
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
    const answered = Object.keys(exerciseState).length;
    const pill = $('#progress-pill');
    if (pill) {
      pill.textContent = `进度 ${answered}/${ex.length}`;
      pill.style.background = answered === ex.length ? 'var(--success)' : 'var(--py-yellow)';
      pill.style.color = answered === ex.length ? '#fff' : 'var(--py-blue-dark)';
    }
    const nav = document.querySelector('.nav-link[data-sec="exercises"]');
    if (nav) nav.classList.toggle('is-done', answered === ex.length && ex.length > 0);
  }

  /* =========================================================
   * 10. 章节导航与渲染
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
      attachWidgetEvents(main);
    }
    window.scrollTo({ top: 0 });
    history.replaceState(null, '', '#' + id);
  }

  /* =========================================================
   * 11. 启动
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
