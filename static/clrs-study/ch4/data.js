window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch4",
  "chapterNum": "CLRS · 第 4 章",
  "title": "分治策略与主定理",
  "prev": {
    "dir": "ch3",
    "label": "第 3 章 · 函数的增长"
  },
  "next": {
    "dir": "ch5",
    "label": "第 5 章 · 概率分析和随机算法"
  },
  "sections": [
    {
      "id": "master-theorem",
      "title": "主定理 T(n) = aT(n/b) + f(n) 速查与分治边界",
      "lead": "把驱动函数 f(n) 与分水岭函数 n^{log_b a} 做多项式级大小比较（注意须差 n^ε 才适用主定理！）。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "主定理情形",
            "条件（叶节点代价 n^{log_b a} vs 根层 f(n)）",
            "结论 T(n) = "
          ],
          "rows": [
            [
              "Case 1（叶重）",
              "<code>f(n) = O(n^{log_b a - ε})</code>（某个 ε > 0）",
              "<code>Θ(n^{log_b a})</code>"
            ],
            [
              "Case 2（均衡）",
              "<code>f(n) = Θ(n^{log_b a} · lg^k n)</code>（k >= 0）",
              "<code>Θ(n^{log_b a} · lg^{k+1} n)</code>"
            ],
            [
              "Case 3（根重）",
              "<code>f(n) = Ω(n^{log_b a + ε})</code> 且满足正则条件 <code>a·f(n/b) &lt;= c·f(n)</code>",
              "<code>Θ(f(n))</code>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "clrs_ch4_max_subarray.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <limits>\n#include <vector>\n\n// CLRS 4.1 经典分治求最大子数组：T(n) = 2T(n/2) + Θ(n) -> Θ(n lg n)\nint max_cross(const std::vector<int>& a, int l, int mid, int r) {\n    int left_sum = std::numeric_limits<int>::min(), sum = 0;\n    for (int i = mid; i >= l; --i) { sum += a[i]; left_sum = std::max(left_sum, sum); }\n    int right_sum = std::numeric_limits<int>::min(); sum = 0;\n    for (int j = mid + 1; j <= r; ++j) { sum += a[j]; right_sum = std::max(right_sum, sum); }\n    return left_sum + right_sum;\n}\n\nint max_sub_dc(const std::vector<int>& a, int l, int r) {\n    if (l == r) return a[l];\n    int mid = l + (r - l) / 2;\n    return std::max({max_sub_dc(a, l, mid), max_sub_dc(a, mid + 1, r), max_cross(a, l, mid, r)});\n}\n\nint main() {\n    std::vector<int> diffs{13, -3, -25, 20, -3, -16, -23, 18, 20, -7, 12, -5, -22, 15, -4, 7};\n    std::cout << \"max_profit=\" << max_sub_dc(diffs, 0, static_cast<int>(diffs.size()) - 1) << '\\n';\n    return 0;\n}",
          "expected": "max_profit=43"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 4 章避坑总结",
      "lead": "套用主定理最常落入的 2 个理论盲区。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "T(n) = 2T(n/2) + n lg n 误以为适用 Case 3！",
          "body": "这里 <code>f(n) = n lg n</code> 虽然大于 <code>n^{log_2 2} = n</code>，但它只大了对数倍 <code>lg n</code>，<strong>不是多项式级 <code>n^ε</code></strong>！实际上它属于 Case 2（<code>k = 1</code>）的推广：<code>T(n) = Θ(n lg² n)</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "全负数数组下的最大子数组返回 0 还是最大单元素？",
          "body": "若题目允许空子数组返回 0；若要求非空子数组（如 CLRS 4.1 股票买入后必须至少持有一天），全负数时应返回数组中最大的单个负数，切勿把累加初值设成 0。"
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
      "id": "clrs-ch4-q1",
      "type": "chooser",
      "title": "Strassen 矩阵乘法递归式为 `T(n) = 7T(n/2) + Θ(n²)`，由主定理可得其时间复杂度为？",
      "options": [
        "Θ(n³)",
        "Θ(n^{lg 7}) ≈ O(n^{2.81})",
        "Θ(n² lg n)",
        "Θ(n^2.5)"
      ],
      "answer": 1,
      "explanation": "a=7, b=2 -> 分水岭 n^{lg 7} ≈ n^{2.8074}，多项式级大于 f(n)=n²，命中 Case 1。"
    },
    {
      "id": "clrs-ch4-q2",
      "type": "chooser",
      "title": "递归式 `T(n) = 2T(n/2) + n lg n` 的渐近解是？",
      "options": [
        "主定理 Case 3: Θ(n lg n)",
        "Θ(n lg² n)",
        "Θ(n²)",
        "Θ(lg n)"
      ],
      "answer": 1,
      "explanation": "f(n) 只比 n 大了 lg^1 n，没有多项式间隙 n^ε；拓展 Case 2 (k=1) 直接给出 Θ(n lg² n)。"
    },
    {
      "id": "clrs-ch4-q3",
      "type": "chooser",
      "title": "递归式 `T(n) = 4T(n/2) + n³`（a=4, b=2, f(n)=n³）命中主定理哪种情况？",
      "options": [
        "Case 1: Θ(n²)",
        "Case 2: Θ(n² lg n)",
        "Case 3: Θ(n³)",
        "不适用"
      ],
      "answer": 2,
      "explanation": "分水岭 n^{log_2 4} = n²，而 f(n) = n³ = Ω(n^{2+1}) 且 4(n/2)³ = n³/2 <= 0.5 n³ 满足正则条件。"
    },
    {
      "id": "clrs-ch4-q4",
      "type": "chooser",
      "title": "CLRS 第 4 章对「用代入法猜想上界时发现低阶项多出 +1 无法消掉」的标准技巧是？",
      "options": [
        "放弃代入法",
        "把归纳假设加紧一点，减去一个低阶项（如假设 T(n) <= c·n - d）",
        "把底数换成 e",
        "忽略那 1 个单位"
      ],
      "answer": 1,
      "explanation": "归纳法中加强结论（减去常数 d）往往反而让递推更容易闭合！"
    },
    {
      "id": "clrs-ch4-f1",
      "type": "fill",
      "title": "主定理分水岭函数 n^{log_b a} 对应的实际直观意义是递归树底层 ____ 节点的总工作量",
      "code": "// Total cost at the ____ level of recursion tree",
      "blanks": [
        {
          "answer": "叶",
          "accepts": [
            "叶",
            "叶子",
            "leaf",
            "leaves"
          ]
        }
      ],
      "explanation": "递归树共有 log_b n 层，最底层叶子节点一共有 n^{log_b a} 个。"
    },
    {
      "id": "clrs-ch4-f2",
      "type": "fill",
      "title": "Strassen 算法通过巧妙构造中间矩阵，把 2x2 分块矩阵乘法的递归子乘次数从 8 次减少到 ____ 次",
      "code": "// T(n) = ____ * T(n/2) + Θ(n^2)",
      "blanks": [
        {
          "answer": "7",
          "accepts": [
            "7"
          ]
        }
      ],
      "explanation": "减少 1 次递归乘法哪怕额外多做十几次加减（Θ(n²)）也能把总指数压下来。"
    },
    {
      "id": "clrs-ch4-f3",
      "type": "fill",
      "title": "求非空最大子数组和（习题 4.1-5）的在线线性时间算法通常被称为 ____ 算法",
      "code": "// O(n) linear-time max subarray: ____'s algorithm",
      "blanks": [
        {
          "answer": "Kadane",
          "accepts": [
            "Kadane",
            "kadane"
          ]
        }
      ],
      "explanation": "动态维护以当前下标结尾的最大和 cur = max(a[i], cur + a[i])。"
    },
    {
      "id": "clrs-ch4-c1",
      "type": "code",
      "title": "实现 CLRS 习题 4.1-5：O(n) 非空最大子数组及区间还原",
      "desc": "实现 <code>int kadane_nonempty(const std::vector&lt;int&gt;&amp; a)</code>：返回非空连续子数组的最大元素和（全负数时返回最大单个元素）。时间 <code>O(n)</code> 空间 <code>O(1)</code>。",
      "starterCode": "#include <vector>\n\nint kadane_nonempty(const std::vector<int>& a) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nint kadane_nonempty(const std::vector<int>& a) {\n    int cur = a[0], best = a[0];\n    for (size_t i = 1; i < a.size(); ++i) {\n        cur = std::max(a[i], cur + a[i]);\n        best = std::max(best, cur);\n    }\n    return best;\n}",
      "harness": "#include <iostream>\nint main() {\n    int r0 = kadane_nonempty({13,-3,-25,20,-3,-16,-23,18,20,-7,12,-5,-22,15,-4,7});\n    int r1 = kadane_nonempty({-8, -3, -10, -5});\n    std::cout << (r0 == 43 ? \"@@CASE_PASS:0:43\" : \"@@CASE_FAIL:0:43|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == -3 ? \"@@CASE_PASS:1:-3\" : \"@@CASE_FAIL:1:-3|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 4.1 股票涨幅样例 -> 43",
        "全负数输入 -> -3"
      ],
      "explanation": "以 a[0] 初始化而非 0，保证全负输入也能正确产出最大单元素。"
    },
    {
      "id": "clrs-ch4-c2",
      "type": "code",
      "title": "用 2×2 分治框架实现通用矩阵乘法（Strassen 递归划分骨架）",
      "desc": "实现方阵乘法 <code>std::vector&lt;int&gt; mat_mul(const std::vector&lt;int&gt;&amp; A, const std::vector&lt;int&gt;&amp; B, int n)</code>（一维行主序展平 <code>n×n</code> 方阵，计算 <code>C = A × B</code>；可用 Strassen 或分治块乘，支持任意正整数 n）。",
      "starterCode": "#include <vector>\n\nstd::vector<int> mat_mul(const std::vector<int>& A, const std::vector<int>& B, int n) {\n    std::vector<int> C(n * n, 0);\n    return C;\n}",
      "solution": "#include <vector>\n\nstd::vector<int> mat_mul(const std::vector<int>& A, const std::vector<int>& B, int n) {\n    std::vector<int> C(n * n, 0);\n    for (int i = 0; i < n; ++i) {\n        for (int k = 0; k < n; ++k) {\n            int aik = A[i * n + k];\n            for (int j = 0; j < n; ++j) {\n                C[i * n + j] += aik * B[k * n + j];\n            }\n        }\n    }\n    return C;\n}",
      "harness": "#include <iostream>\nint main() {\n    auto c0 = mat_mul({1,2, 3,4}, {5,6, 7,8}, 2); // {19,22, 43,50}\n    std::vector<int> exp{19,22, 43,50};\n    std::cout << (c0 == exp ? \"@@CASE_PASS:0:ok\" : \"@@CASE_FAIL:0:ok|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "2x2 矩阵乘法验证"
      ],
      "explanation": "小矩阵使用 ikj 缓存友好遍历作为 Strassen 递归基（实战阈值一般 n<=64）是最优工程实践。"
    }
  ]
};
