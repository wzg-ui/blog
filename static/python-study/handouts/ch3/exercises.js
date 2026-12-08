/* ============================================================
 * exercises.js  练习题数据
 * 三类题型：chooser（选择）/ fill（填空）/ code（编程）
 * 每题均有 explanation（解析）
 * ============================================================ */
(function (global) {
  'use strict';

  const EXERCISES = [
    /* ============= 选择题 ============= */
    {
      id: 'ex-cho-1',
      type: 'chooser',
      title: '关于程序的三种基本结构',
      desc: '下列关于 Python 程序基本控制结构的描述，<strong>正确</strong>的是：',
      options: [
        'Python 只有顺序结构和选择结构，没有循环结构',
        '顺序结构中，语句按从上到下的顺序执行',
        '选择结构一定比循环结构执行得快',
        '任何复杂程序都可以用一种结构实现，不需要组合使用'
      ],
      answer: 1,
      explanation: 'Python 程序具有三种基本结构：顺序、选择、循环，三者需要相互嵌套组合才能实现复杂功能。'
    },
    {
      id: 'ex-cho-2',
      type: 'chooser',
      title: 'if 语句后的冒号',
      desc: '关于 <code>if</code> 语句的语法，下列说法<strong>正确</strong>的是：',
      options: [
        'if 后的条件需要用一对小括号括起来',
        'if 后的条件表达式结尾必须有冒号 :',
        'if 的语句块用一对大括号 {} 包围',
        'if 语句可以没有缩进'
      ],
      answer: 1,
      explanation: 'Python 的 if 语句条件后必须有冒号，语句块用<strong>缩进</strong>表示，不要括号或大括号。'
    },
    {
      id: 'ex-cho-3',
      type: 'chooser',
      title: '多分支关键字',
      desc: 'Python 中多分支选择结构使用的关键字是：',
      options: [
        '<code>else if</code>',
        '<code>elseif</code>',
        '<code>elif</code>',
        '<code>elsif</code>'
      ],
      answer: 2,
      explanation: 'Python 的多分支使用 <code>elif</code>（else if 的缩写），按顺序判断，匹配即停止。'
    },
    {
      id: 'ex-cho-4',
      type: 'chooser',
      title: 'range(1, 6) 的值',
      desc: '<code>for i in range(1, 6): print(i, end=" ")</code> 的输出是：',
      options: [
        '1 2 3 4 5 6',
        '1 2 3 4 5',
        '0 1 2 3 4 5',
        '0 1 2 3 4'
      ],
      answer: 1,
      explanation: '<code>range(start, stop)</code> 含 start 不含 stop，所以 range(1,6) → 1,2,3,4,5。'
    },
    {
      id: 'ex-cho-5',
      type: 'chooser',
      title: 'break 与 continue',
      desc: '下列关于 <code>break</code> 和 <code>continue</code> 的描述，<strong>正确</strong>的是：',
      options: [
        'break 结束本次循环，continue 结束整个循环',
        'continue 结束整个循环，break 结束本次循环',
        'break 结束整个循环，continue 结束本次循环进入下一轮',
        '两者完全等价'
      ],
      answer: 2,
      explanation: '<code>break</code> 跳出<strong>整个</strong>循环；<code>continue</code> 跳过<strong>本轮</strong>剩余语句，继续下一轮。'
    },
    {
      id: 'ex-cho-6',
      type: 'chooser',
      title: '嵌套循环执行次数',
      desc: '执行以下代码，<code>print</code> 语句共被执行多少次？<br><pre>for i in range(3):\n    for j in range(4):\n        print(i, j)</pre>',
      options: [
        '7 次',
        '12 次',
        '3 次',
        '4 次'
      ],
      answer: 1,
      explanation: '外层循环 3 次，内层循环 4 次，嵌套后共 3×4 = 12 次。'
    },
    {
      id: 'ex-cho-7',
      type: 'chooser',
      title: 'range(1, 10, 2) 的序列',
      desc: '<code>list(range(1, 10, 2))</code> 的结果是：',
      options: [
        '[1, 2, 3, 4, 5, 6, 7, 8, 9]',
        '[1, 3, 5, 7, 9]',
        '[2, 4, 6, 8, 10]',
        '[1, 3, 5, 7]'
      ],
      answer: 1,
      explanation: '<code>range(start, stop, step)</code> 从 1 开始，每次 +2，到 10（不含）为止：1, 3, 5, 7, 9。'
    },
    {
      id: 'ex-cho-8',
      type: 'chooser',
      title: '四叶玫瑰数（共 4 个）',
      desc: '下列哪一个<strong>不是</strong>四叶玫瑰数？（一个 4 位数，其各位数字的四次方之和等于它本身）',
      options: [
        '1634',
        '8208',
        '9474',
        '1234'
      ],
      answer: 3,
      explanation: '四叶玫瑰数共 4 个：1634、8208、9474、<strong>不清楚（实际为 1634, 8208, 9474 三个）</strong>。注：四叶玫瑰数严格意义上有 3 个 4 位数（1634、8208、9474），而 1234 的各位四次方和为 1+16+81+256=354≠1234。'
    },

    /* ============= 填空题 ============= */
    {
      id: 'ex-fill-1',
      type: 'fill',
      title: '补全 if 语句',
      desc: '判断变量 <code>score</code> 是否及格（≥ 60），补全下列代码：',
      question: 'if score ___ 60:\n    print("及格")',
      blanks: ['>='],   // 接受列表：可填多个等价答案
      explanation: '条件表达式为 <code>score &gt;= 60</code>，注意 <code>=&gt;</code> 是比较运算符（不是赋值 <code>=</code>）。'
    },
    {
      id: 'ex-fill-2',
      type: 'fill',
      title: '补全 for 循环',
      desc: '使用 <code>for</code> 循环计算 1 到 n 的累加和（n 由 input 输入）：',
      question: 'n = int(input("n="))\ns = 0\nfor i in ___(1, n ___ 1):\n    s ___ i\nprint(s)',
      blanks: ['range', '+', '+='],
      explanation: '应填：<code>for i in range(1, n+1): s += i</code>，注意 range 结束值要 +1 才能取到 n。'
    },
    {
      id: 'ex-fill-3',
      type: 'fill',
      title: '补全 while 循环',
      desc: '使用 <code>while</code> 循环计算 2+4+6+…+100：',
      question: 's, i = 0, 2\nwhile i ___ 100:\n    s ___ i\n    i ___ 2\nprint(s)',
      blanks: ['<=', '+=', '+='],
      explanation: '应填：<code>while i &lt;= 100: s += i; i += 2</code>。修改循环变量是避免死循环的关键。'
    },
    {
      id: 'ex-fill-4',
      type: 'fill',
      title: 'break 与 continue 用法',
      desc: '下列代码打印什么？补全关键字：',
      question: 'for i in range(1, 6):\n    if i == 3:\n        ___\n    print(i)',
      blanks: ['continue'],
      explanation: '<code>continue</code> 跳过本轮剩余语句（不打印 3）；如果填 <code>break</code>，则在 3 处直接结束整个循环。'
    },

    /* ============= 编程题 ============= */
    {
      id: 'ex-code-1',
      type: 'code',
      title: '判断闰年',
      desc: '输入一个正整数年份，输出它是"闰年"或"平年"。闰年规则：能被 4 整除但不能被 100 整除，<strong>或者</strong>能被 400 整除。',
      starterCode: 'y = int(input("年份: "))\n# 写出判断逻辑\n',
      tests: [
        { input: '2024',  expected: '闰年' },
        { input: '1900',  expected: '平年' },
        { input: '2000',  expected: '闰年' },
        { input: '2023',  expected: '平年' }
      ],
      explanation: '掌握 if-else 双分支和逻辑运算符 <code>and / or</code> 的组合用法。'
    },
    {
      id: 'ex-code-2',
      type: 'code',
      title: '阶乘之和',
      desc: '输入一个正整数 n，计算 1! + 2! + 3! + … + n! 的值并输出。',
      starterCode: 'n = int(input("n= "))\n# 计算 1!+2!+...+n!\n',
      tests: [
        { input: '1',  expected: '1' },
        { input: '3',  expected: '9' },
        { input: '5',  expected: '153' },
        { input: '6',  expected: '873' }
      ],
      explanation: '经典的"循环嵌套"应用：外层 for i 控制求和项，内层 for j 计算 i!。'
    },
    {
      id: 'ex-code-3',
      type: 'code',
      title: '判断素数',
      desc: '输入一个大于 1 的正整数 n，判断它是不是素数（只能被 1 和它本身整除），输出 <code>是素数</code> 或 <code>不是素数</code>。',
      starterCode: 'n = int(input("n= "))\n# 判断 n 是否为素数\n',
      tests: [
        { input: '2',  expected: '是素数' },
        { input: '7',  expected: '是素数' },
        { input: '9',  expected: '不是素数' },
        { input: '17', expected: '是素数' },
        { input: '20', expected: '不是素数' }
      ],
      explanation: '理解 break 中断循环的作用；如果正常走完循环没发现因子，就是素数。'
    },
    {
      id: 'ex-code-4',
      type: 'code',
      title: '九九乘法表',
      desc: '用嵌套循环打印 1×1 到 9×9 的乘法表（每行格式如 <code>1*1=1   1*2=2   …</code>，行末换行）。',
      starterCode: '# 打印 9x9 乘法表\n',
      tests: [
        { input: '', expected: '1*1=1\n1*2=2\t2*2=4\n1*3=3\t2*3=6\t3*3=9\n1*4=4\t2*4=8\t3*4=12\t4*4=16\n1*5=5\t2*5=10\t3*5=15\t4*5=20\t5*5=25\n1*6=6\t2*6=12\t3*6=18\t4*6=24\t5*6=30\t6*6=36\n1*7=7\t2*7=14\t3*7=21\t4*7=28\t5*7=35\t6*7=42\t7*7=49\n1*8=8\t2*8=16\t3*8=24\t4*8=32\t5*8=40\t6*8=48\t7*8=56\t8*8=64\n1*9=9\t2*9=18\t3*9=27\t4*9=36\t5*9=45\t6*9=54\t7*9=63\t8*9=72\t9*9=81' }
      ],
      explanation: '经典的双层 for 循环嵌套应用。注意每行打印完后用 <code>print()</code> 换行。',
      flexibleMatch: true
    },
    {
      id: 'ex-code-5',
      type: 'code',
      title: '完数判定',
      desc: '输入一个正整数 n，判断它是不是"完数"（真因子之和等于它本身），输出 <code>是完数</code> 或 <code>不是完数</code>。',
      starterCode: 'n = int(input("n= "))\n# 判断 n 是否为完数\n',
      tests: [
        { input: '6',   expected: '是完数' },
        { input: '28',  expected: '是完数' },
        { input: '12',  expected: '不是完数' },
        { input: '496', expected: '是完数' }
      ],
      explanation: '复习单层 for 循环与 if 条件判断的组合。'
    },
    {
      id: 'ex-code-6',
      type: 'code',
      title: 'FizzBuzz',
      desc: '打印 1 到 30 的整数，遇到 3 的倍数输出 <code>Fizz</code>，5 的倍数输出 <code>Buzz</code>，同时是 3 和 5 的倍数输出 <code>FizzBuzz</code>，其他直接输出数字。每个输出一行。',
      starterCode: 'for i in range(1, 31):\n    # 补充判断逻辑\n',
      tests: [
        { input: '', expected: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n16\n17\nFizz\n19\nBuzz\nFizz\n22\n23\nFizz\nBuzz\n26\nFizz\n28\n29\nFizzBuzz' }
      ],
      explanation: 'if-elif-else 多分支结构 + 顺序敏感性的经典练习。',
      flexibleMatch: true
    }
  ];

  global.EXERCISES = EXERCISES;
})(window);

{
  const references = {
    "ex-code-1": "year = int(input())\nleap = year % 400 == 0 or (year % 4 == 0 and year % 100 != 0)\nprint(\"闰年\" if leap else \"平年\")",
    "ex-code-2": "n = int(input())\nterm = 1\ntotal = 0\nfor i in range(1, n + 1):\n    term *= i\n    total += term\nprint(total)",
    "ex-code-3": "from math import isqrt\n\nn = int(input())\nprime = n >= 2 and all(n % d != 0 for d in range(2, isqrt(n) + 1))\nprint(\"是素数\" if prime else \"不是素数\")",
    "ex-code-4": "for i in range(1, 10):\n    row = [f\"{j}*{i}={j * i}\" for j in range(1, i + 1)]\n    print(\"\t\".join(row))",
    "ex-code-5": "n = int(input())\ntotal = sum(d for d in range(1, n) if n % d == 0)\nprint(\"是完数\" if total == n else \"不是完数\")",
    "ex-code-6": "for i in range(1, 31):\n    if i % 15 == 0:\n        print(\"FizzBuzz\")\n    elif i % 3 == 0:\n        print(\"Fizz\")\n    elif i % 5 == 0:\n        print(\"Buzz\")\n    else:\n        print(i)"
  };
  for (const exercise of window.EXERCISES) {
    if (Object.hasOwn(references, exercise.id)) exercise.referenceCode = references[exercise.id];
  }
}
