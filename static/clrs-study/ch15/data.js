window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch15",
  "chapterNum": "CLRS · 第 15 章",
  "title": "动态规划（最优子结构、矩阵链乘、LCS 与 OBST）",
  "prev": {
    "dir": "ch14",
    "label": "第 14 章 · 数据结构的扩张"
  },
  "next": {
    "dir": "ch16",
    "label": "第 16 章 · 贪心算法与哈夫曼编码"
  },
  "sections": [
    {
      "id": "dp-matrix-lcs",
      "title": "矩阵链乘法括号化与 LCS 最长公共子序列",
      "lead": "区间 DP 按区间长度 len = 2..n 递增填表，确保计算 dp[i][j] 时所有更短的子区间 dp[i][k] 与 dp[k+1][j] 已就绪；LCS 则用二维表与回溯还原真实公共子序列。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch15_matrix_chain.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <limits>\n#include <string>\n#include <vector>\n\n// dims 长度为 n+1，第 i 个矩阵维度为 dims[i] x dims[i+1] (0-based)\nstd::pair<int, std::string> matrix_chain_order(const std::vector<int>& dims) {\n    int n = static_cast<int>(dims.size()) - 1;\n    std::vector<std::vector<int>> dp(n, std::vector<int>(n, 0));\n    std::vector<std::vector<int>> split(n, std::vector<int>(n, 0));\n\n    for (int len = 2; len <= n; ++len) {\n        for (int i = 0; i <= n - len; ++i) {\n            int j = i + len - 1;\n            dp[i][j] = std::numeric_limits<int>::max();\n            for (int k = i; k < j; ++k) {\n                int q = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];\n                if (q < dp[i][j]) { dp[i][j] = q; split[i][j] = k; }\n            }\n        }\n    }\n    auto build_parens = [&](auto& self, int i, int j) -> std::string {\n        if (i == j) return \"A\" + std::to_string(i + 1);\n        return \"(\" + self(self, i, split[i][j]) + self(self, split[i][j] + 1, j) + \")\";\n    };\n    return {dp[0][n - 1], build_parens(build_parens, 0, n - 1)};\n}\n\nint main() {\n    auto [cost, parens] = matrix_chain_order({30, 35, 15, 5, 10, 20, 25});\n    std::cout << \"cost=\" << cost << \" order=\" << parens << '\\n';\n    return 0;\n}",
          "expected": "cost=15125 order=((A1(A2A3))((A4A5)A6))"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 15 章避坑总结",
      "lead": "动态规划三大经典陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "直接套 DP 解「最长简单路径」却忽略了子问题并不独立",
          "body": "CLRS 15.3 专门用反例证明：最短简单路径有最优子结构，但<strong>无权有环图上的最长简单路径不具有独立最优子结构</strong>（子路径用掉的顶点会互相排斥冲突），因此它是 NP-难而非多项式 DP。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "区间 DP 直接把 i, j 从小到大写两层循环导致依赖未就绪",
          "body": "必须外层枚举区间长度 <code>len</code>（或 <code>i</code> 倒序、<code>j</code> 正序），保证计算 <code>[i, j]</code> 前所有子区间 <code>[i, k]</code> 和 <code>[k+1, j]</code> 都已算好。"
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
      "id": "clrs-ch15-q1",
      "type": "chooser",
      "title": "CLRS 15.3 通过哪个反例说明并非所有最优值问题都具备可用的独立「最优子结构」？",
      "options": [
        "钢条切割",
        "无权有环图上的「最长简单路径」问题（两个子问题的顶点集合必须互斥不共享，无法独立拼合）",
        "矩阵链乘",
        "最长公共子序列"
      ],
      "answer": 1,
      "explanation": "如果某子问题在左侧用掉了顶点 v，右侧最长路就不能再走 v，子问题之间存在资源互斥耦合。"
    },
    {
      "id": "clrs-ch15-q2",
      "type": "chooser",
      "title": "长度分别为 m 和 n 的两个字符串求最长公共子序列（LCS）长度，滚动一维数组优化后的时间与空间复杂度是？",
      "options": [
        "时间 O(mn)，空间 O(min(m, n))",
        "时间 O(m+n)，空间 O(1)",
        "时间 O(mn)，空间 O(mn)",
        "时间 O(2^n)"
      ],
      "answer": 0,
      "explanation": "仅需算长度时 dp 仅依赖上一行与左侧前驱，可用 O(min(m,n)) 滚动数组；若需回溯具体 LCS 字符串则通常保留 O(mn) 表或 Hirschberg 分治。"
    },
    {
      "id": "clrs-ch15-q3",
      "type": "chooser",
      "title": "给定长度为 6 的矩阵链乘法，区间 DP `dp[i][j]` 的外层循环必须按什么顺序推进？",
      "options": [
        "i 从 0 到 n-1",
        "区间长度 len = j - i + 1 从 2 递增到 n",
        "j 从 n-1 递减",
        "任意顺序都可以"
      ],
      "answer": 1,
      "explanation": "先算短区间，再由短区间拼接长区间，符合 DAG 拓扑求值序。"
    },
    {
      "id": "clrs-ch15-q4",
      "type": "chooser",
      "title": "CLRS 15.5 最优二叉搜索树（OBST）若不加 Knuth 单调性优化，常规区间 DP 复杂度是？",
      "options": [
        "O(n²)",
        "O(n³)",
        "O(n lg n)",
        "O(2^n)"
      ],
      "answer": 1,
      "explanation": "O(n²) 个状态各枚举 O(n) 个根候选共 O(n³)；利用最优根单调性 root[i][j-1] <= root[i][j] <= root[i+1][j]（Knuth 优化）可压到 O(n²)。"
    },
    {
      "id": "clrs-ch15-f1",
      "type": "fill",
      "title": "能应用动态规划的典型问题同时具备两大性质：最优子结构与子问题 ____",
      "code": "// Two hallmarks of DP: optimal substructure and ____ subproblems",
      "blanks": [
        {
          "answer": "重叠",
          "accepts": [
            "重叠",
            "overlapping",
            "Overlapping"
          ]
        }
      ],
      "explanation": "子问题重叠（Overlapping Subproblems）配合记忆化/填表避免指数级重复求解。"
    },
    {
      "id": "clrs-ch15-f2",
      "type": "fill",
      "title": "钢条切割问题长度为 n 的一段若可切任意正整数段，自底向上 DP 时间复杂度为 Θ(____)",
      "code": "// Bottom-up CUT-ROD runtime: Θ(____)",
      "blanks": [
        {
          "answer": "n^2",
          "accepts": [
            "n^2",
            "n²",
            "n*n"
          ]
        }
      ],
      "explanation": "对每个 j=1..n 尝试所有第一刀切点 i=1..j，总计 n(n+1)/2 次比较。"
    },
    {
      "id": "clrs-ch15-f3",
      "type": "fill",
      "title": "自顶向下带备忘录的递归 DP 实现手法被称为 ____（Memoization）",
      "code": "// Top-down DP with table lookup is called ____",
      "blanks": [
        {
          "answer": "记忆化",
          "accepts": [
            "记忆化",
            "备忘录",
            "Memoization",
            "memoization"
          ]
        }
      ],
      "explanation": "只求解真实会被递归触及的子问题，适合稀疏状态空间。"
    },
    {
      "id": "clrs-ch15-c1",
      "type": "code",
      "title": "实现 LCS 最长公共子序列长度计算与具体字符串重构",
      "desc": "实现 <code>std::string lcs_string(std::string_view a, std::string_view b)</code>：使用 <code>O(mn)</code> DP 表计算并回溯输出任意一条真实的最长公共子序列字符串。",
      "starterCode": "#include <string>\n#include <string_view>\n\nstd::string lcs_string(std::string_view a, std::string_view b) {\n    return \"\";\n}",
      "solution": "#include <algorithm>\n#include <string>\n#include <string_view>\n#include <vector>\n\nstd::string lcs_string(std::string_view a, std::string_view b) {\n    size_t m = a.size(), n = b.size();\n    std::vector<std::vector<int>> dp(m + 1, std::vector<int>(n + 1, 0));\n    for (size_t i = 1; i <= m; ++i) {\n        for (size_t j = 1; j <= n; ++j) {\n            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;\n            else dp[i][j] = std::max(dp[i - 1][j], dp[i][j - 1]);\n        }\n    }\n    std::string out;\n    size_t i = m, j = n;\n    while (i > 0 && j > 0) {\n        if (a[i - 1] == b[j - 1]) {\n            out.push_back(a[i - 1]);\n            --i; --j;\n        } else if (dp[i - 1][j] >= dp[i][j - 1]) {\n            --i;\n        } else {\n            --j;\n        }\n    }\n    std::reverse(out.begin(), out.end());\n    return out;\n}",
      "harness": "#include <iostream>\nint main() {\n    std::string r0 = lcs_string(\"ABCBDAB\", \"BDCABA\"); // 长度为4，如 BCBA / BDAB\n    bool is_subseq = [](std::string_view sub, std::string_view s) {\n        size_t k = 0;\n        for (char c : s) if (k < sub.size() && c == sub[k]) ++k;\n        return k == sub.size();\n    }(r0, \"ABCBDAB\") && [](std::string_view sub, std::string_view s) {\n        size_t k = 0;\n        for (char c : s) if (k < sub.size() && c == sub[k]) ++k;\n        return k == sub.size();\n    }(r0, \"BDCABA\");\n    std::string r1 = lcs_string(\"ABC\", \"DEF\");\n    std::cout << (r0.size() == 4 && is_subseq ? \"@@CASE_PASS:0:len=4\" : \"@@CASE_FAIL:0:len=4|\" + r0) << \"\\n\";\n    std::cout << (r1.empty() ? \"@@CASE_PASS:1:empty\" : \"@@CASE_FAIL:1:empty|\" + r1) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 15.4 经典串验证长度=4且为真公共子序列",
        "完全无公共字符 -> 空串"
      ],
      "explanation": "逆向回溯只需沿相等角线收集字符并最终 reverse，无需单独分配方向矩阵 b[i][j]。"
    },
    {
      "id": "clrs-ch15-c2",
      "type": "code",
      "title": "实现带单点最值验证的最优二分查找（钢条切割带固定切割手续费）",
      "desc": "实现 <code>int cut_rod_with_fee(const std::vector&lt;int&gt;&amp; price, int n, int fee)</code>：给定长度 <code>1..n</code> 的价格数组 <code>price</code>（注意 <code>price[i-1]</code> 对应长度 <code>i</code> 的售价，每产生一刀切割要额外扣除手续费 <code>fee</code>，整根不切手续费 0），求长度为 <code>n</code> 的最大净收益。",
      "starterCode": "#include <vector>\n\nint cut_rod_with_fee(const std::vector<int>& price, int n, int fee) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nint cut_rod_with_fee(const std::vector<int>& price, int n, int fee) {\n    std::vector<int> r(n + 1, 0);\n    for (int j = 1; j <= n; ++j) {\n        int best = price[j - 1]; // 一刀都不切：免手续费\n        for (int i = 1; i < j; ++i) {\n            best = std::max(best, price[i - 1] + r[j - i] - fee);\n        }\n        r[j] = best;\n    }\n    return r[n];\n}",
      "harness": "#include <iostream>\nint main() {\n    std::vector<int> p{1, 5, 8, 9, 10, 17, 17, 20};\n    int r0 = cut_rod_with_fee(p, 4, 0); // 无手续费: 2+2 = 10\n    int r1 = cut_rod_with_fee(p, 4, 2); // 切一刀扣2: 5+5-2=8 < 不切9 -> 9\n    std::cout << (r0 == 10 ? \"@@CASE_PASS:0:10\" : \"@@CASE_FAIL:0:10|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 9 ? \"@@CASE_PASS:1:9\" : \"@@CASE_FAIL:1:9|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 15.1-1 无手续费 n=4 -> 10",
        "带切刀费 fee=2 -> 不切最优(9)"
      ],
      "explanation": "通过枚举第一刀 i ∈ [1, j-1] 显式分离“切”与“整根不切”两条路径，避免多扣一次手续费。"
    }
  ]
};
