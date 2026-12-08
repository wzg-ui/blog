window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch3",
  "chapterNum": "CLRS · 第 3 章",
  "title": "函数的增长（渐近记号与界）",
  "prev": {
    "dir": "ch2",
    "label": "第 2 章 · 算法基础"
  },
  "next": {
    "dir": "ch4",
    "label": "第 4 章 · 分治策略与主定理"
  },
  "sections": [
    {
      "id": "asymptotic-notations",
      "title": "五大渐近记号严格定义与常见级数界",
      "lead": "O 是 <= 的渐近版，Ω 是 >=，Θ 是 ==；小写 o 和 ω 则是严格 < 和 >。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "记号",
            "直觉类比",
            "形式化核心条件（存在正常量、足够大 n）"
          ],
          "rows": [
            [
              "<code>f(n) = Θ(g(n))</code>",
              "<code>a ≈ b</code>（紧确界）",
              "<code>0 &lt;= c1·g(n) &lt;= f(n) &lt;= c2·g(n)</code>"
            ],
            [
              "<code>f(n) = O(g(n))</code>",
              "<code>a &lt;= b</code>（渐近上界）",
              "<code>0 &lt;= f(n) &lt;= c·g(n)</code>"
            ],
            [
              "<code>f(n) = Ω(g(n))</code>",
              "<code>a &gt;= b</code>（渐近下界）",
              "<code>0 &lt;= c·g(n) &lt;= f(n)</code>"
            ],
            [
              "<code>f(n) = o(g(n))</code>",
              "<code>a &lt; b</code>（严格小）",
              "对任意 c > 0 均成立，即 <code>lim f(n)/g(n) = 0</code>"
            ],
            [
              "<code>f(n) = ω(g(n))</code>",
              "<code>a &gt; b</code>（严格大）",
              "对任意 c > 0 均成立，即 <code>lim f(n)/g(n) = ∞</code>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "clrs_ch3_series.cpp",
          "code": "#include <cmath>\n#include <iomanip>\n#include <iostream>\n#include <numbers>\n\nint main() {\n    // 验证调和级数 H_n ≈ ln(n) + gamma，以及斯特林近似 ln(n!) ≈ n ln n - n + 0.5 ln(2*pi*n)\n    int n = 1000;\n    double H = 0.0;\n    for (int k = 1; k <= n; ++k) H += 1.0 / k;\n\n    double log_fact = std::lgamma(n + 1.0); // exact ln(n!)\n    double stirling = n * std::log(n) - n + 0.5 * std::log(2.0 * std::numbers::pi * n);\n\n    std::cout << std::fixed << std::setprecision(4)\n              << \"H1000=\" << H << \" ln(1000)+0.5772=\" << (std::log(n) + 0.5772)\n              << \" diff_stirling=\" << std::fabs(log_fact - stirling) << '\\n';\n    return 0;\n}",
          "expected": "H1000=7.4855 ln(1000)+0.5772=7.4850 diff_stirling=0.0001"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 3 章避坑总结",
      "lead": "渐近分析常见概念误用。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "不能对指数上的常数系数做渐近省略",
          "body": "<code>2^(n+1) = O(2^n)</code> 是对的，因为 <code>2·2^n</code> 只差常数 2；但 <code>2^(2n) = 4^n != O(2^n)</code>！指数里面的倍数绝对不能当常数丢掉。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "分清「最坏情况上界 O(n²)」和「所有输入永远 Θ(n²)」",
          "body": "插入排序最坏是 <code>Θ(n²)</code>、最好是 <code>Θ(n)</code>，因此说它总体运行时间是 <code>O(n²)</code> 且 <code>Ω(n)</code> 才严谨，而不能说它是 <code>Θ(n²)</code>。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线编译判题编程题，全部通过即掌握本章 CLRS 核心算法与证明。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "clrs-ch3-q1",
      "type": "chooser",
      "title": "下列渐近关系式错误的是？",
      "options": [
        "2^(n+1) = O(2^n)",
        "2^(2n) = O(2^n)",
        "lg(n!) = Θ(n lg n)",
        "∑_{k=1..n} (1/k) = Θ(ln n)"
      ],
      "answer": 1,
      "explanation": "2^(2n) = 4^n，比 2^n 大 2^n 倍，不可能被常数倍的 2^n 压住，故 2^(2n) = ω(2^n)。"
    },
    {
      "id": "clrs-ch3-q2",
      "type": "chooser",
      "title": "关于 f(n) = 2n + 5，下列最能同时成立的描述是？",
      "options": [
        "仅 f(n) = o(n)",
        "f(n) = Θ(n)（故同时属于 O(n) 与 Ω(n)）",
        "f(n) = ω(n)",
        "f(n) = O(1)"
      ],
      "answer": 1,
      "explanation": "Θ(g(n)) 相当于同时拥有上界 O(g(n)) 和下界 Ω(g(n))。"
    },
    {
      "id": "clrs-ch3-q3",
      "type": "chooser",
      "title": "埃拉托斯特尼筛法求 1..n 素数的总内层操作数是 n * (1/2 + 1/3 + 1/5 + ...)，由素数倒数和界知其复杂度为？",
      "options": [
        "O(n²)",
        "O(n log log n)",
        "O(n)",
        "O(n log² n)"
      ],
      "answer": 1,
      "explanation": "素数倒数和 ∑_{p<=n} 1/p = Θ(ln ln n)，调和级数是 Θ(ln n)。"
    },
    {
      "id": "clrs-ch3-q4",
      "type": "chooser",
      "title": "n^{log_b a} 当底数不同（比如 ln n 与 lg n）时，在渐近符号 O / Θ 下？",
      "options": [
        "完全不同阶",
        "只差一个常数换底因子 log_2(e)，因此 Θ(ln n) == Θ(lg n)",
        "ln n 是 o(lg n)",
        "仅当 n 为素数时相等"
      ],
      "answer": 1,
      "explanation": "对数换底只引入常数因子，因此在 Θ/O/Ω 下对数底数可以忽略。"
    },
    {
      "id": "clrs-ch3-f1",
      "type": "fill",
      "title": "若 lim_{n->∞} f(n)/g(n) = 0，则 f(n) = ____(g(n))",
      "code": "// Strict asymptotic upper bound: f(n) = ____(g(n))",
      "blanks": [
        {
          "answer": "o",
          "accepts": [
            "o"
          ]
        }
      ],
      "explanation": "小 o 要求任意常数 c 最终都被超越，等价于比值极限趋于 0。"
    },
    {
      "id": "clrs-ch3-f2",
      "type": "fill",
      "title": "n 次调和级数 H_n = 1 + 1/2 + ... + 1/n 的紧确渐近阶为",
      "code": "// H_n = Θ(____)",
      "blanks": [
        {
          "answer": "ln n",
          "accepts": [
            "ln n",
            "lg n",
            "log n",
            "ln(n)",
            "log(n)"
          ]
        }
      ],
      "explanation": "H_n = ln n + γ + O(1/n) = Θ(ln n)。"
    },
    {
      "id": "clrs-ch3-f3",
      "type": "fill",
      "title": "对数函数中 lg*(n)（迭代对数）增长极为缓慢，对宇宙原子总数级输入 lg*(2^65536) 仅等于",
      "code": "// lg*(2^65536) = ____",
      "blanks": [
        {
          "answer": "5",
          "accepts": [
            "5"
          ]
        }
      ],
      "explanation": "65536 -> 16 -> 4 -> 2 -> 1 -> 0（经 5 次对数迭代）。"
    },
    {
      "id": "clrs-ch3-c1",
      "type": "code",
      "title": "计算递归迭代对数 lg*(n)",
      "desc": "实现 <code>int iter_log2(double n)</code>：按 CLRS 第 3 章定义 <code>lg*(n) = 0 (当 n &lt;= 1)</code>，否则 <code>1 + lg*(std::log2(n))</code>。",
      "starterCode": "#include <cmath>\n\nint iter_log2(double n) {\n    return 0;\n}",
      "solution": "#include <cmath>\n\nint iter_log2(double n) {\n    int cnt = 0;\n    while (n > 1.0) {\n        n = std::log2(n);\n        ++cnt;\n    }\n    return cnt;\n}",
      "harness": "#include <iostream>\nint main() {\n    int r0 = iter_log2(2.0);     // log2(2)=1 -> 1\n    int r1 = iter_log2(16.0);    // 16->4->2->1 -> 3\n    int r2 = iter_log2(65536.0); // 65536->16->4->2->1 -> 4\n    std::cout << (r0 == 1 ? \"@@CASE_PASS:0:1\" : \"@@CASE_FAIL:0:1|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 3 ? \"@@CASE_PASS:1:3\" : \"@@CASE_FAIL:1:3|\" + std::to_string(r1)) << \"\\n\";\n    std::cout << (r2 == 4 ? \"@@CASE_PASS:2:4\" : \"@@CASE_FAIL:2:4|\" + std::to_string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "lg*(2) = 1",
        "lg*(16) = 3",
        "lg*(65536) = 4"
      ],
      "explanation": "迭代对数衡量要取多少次 log2 才会降到 <= 1。"
    },
    {
      "id": "clrs-ch3-c2",
      "type": "code",
      "title": "用等差调和分块求整数调和前缀和 ∑_{i=1..n} ⌊n/i⌋（数论分块思想）",
      "desc": "调和级数对应大量算法中的 <code>∑_{i=1..n} (n / i)</code> 整数求和（如约数个数前缀和）。在 <code>O(sqrt(n))</code> 时间内实现 <code>long long divisor_prefix_sum(long long n)</code>：按相等商块跳跃计算 <code>∑_{i=1..n} (n / i)</code>。",
      "starterCode": "long long divisor_prefix_sum(long long n) {\n    return 0;\n}",
      "solution": "long long divisor_prefix_sum(long long n) {\n    long long ans = 0;\n    for (long long l = 1, r; l <= n; l = r + 1) {\n        long long q = n / l;\n        r = n / q;\n        ans += (r - l + 1) * q;\n    }\n    return ans;\n}",
      "harness": "#include <iostream>\nint main() {\n    // n=5: 5/1 + 5/2 + 5/3 + 5/4 + 5/5 = 5+2+1+1+1 = 10\n    long long r0 = divisor_prefix_sum(5);\n    long long r1 = divisor_prefix_sum(100); // exact sum_{i=1..100} floor(100/i) = 482\n    std::cout << (r0 == 10 ? \"@@CASE_PASS:0:10\" : \"@@CASE_FAIL:0:10|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 482 ? \"@@CASE_PASS:1:482\" : \"@@CASE_FAIL:1:482|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "n=5 约数和 -> 10",
        "n=100 整除分块 -> 482"
      ],
      "explanation": "n/i 至多有 2*sqrt(n) 种不同商值，整除分块把 O(n) 调和求和加速到 O(sqrt(n))。"
    }
  ]
};
