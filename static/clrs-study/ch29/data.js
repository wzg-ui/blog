window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch29",
  "chapterNum": "CLRS · 第 29 章",
  "title": "线性规划（标准型、松弛型与单纯形法 Simplex）",
  "prev": {
    "dir": "ch28",
    "label": "第 28 章 · 矩阵运算"
  },
  "next": {
    "dir": "ch30",
    "label": "第 30 章 · 多项式与快速傅里叶变换"
  },
  "sections": [
    {
      "id": "simplex-pivot",
      "title": "松弛型转动（PIVOT）与单纯形迭代骨架",
      "lead": "设最大化 c^T x 满足 Ax <= b 且 x >= 0（当 b >= 0 时原点 x=0 立即可行！）。每步挑选目标函数系数 c_e > 0 的替入变量 x_e，再沿着最紧约束比率 b_l / a_{le} 找到最先碰壁的替出基变量 x_l 执行 PIVOT 消元置换！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch29_simplex.cpp",
          "code": "#include <algorithm>\n#include <cmath>\n#include <iomanip>\n#include <iostream>\n#include <limits>\n#include <vector>\n\n// 求解 b >= 0 可行起点的标准单纯形法：最大化 z = c^T x，s.t. Ax <= b, x >= 0\n// 使用单纯形表 T[(m+1) x (n+1)]: 前 m 行为约束 (含右侧常数 b[i] 放最后一列)，末行为目标 (-c[j] 还是 +c[j]? 这里存 +c[j]，最终 -T[m][n] 即最大值)\ndouble simplex_basic(std::vector<std::vector<double>> A, std::vector<double> b, std::vector<double> c) {\n    int m = static_cast<int>(A.size()), n = static_cast<int>(c.size());\n    std::vector<std::vector<double>> T(m + 1, std::vector<double>(n + 1, 0.0));\n    for (int i = 0; i < m; ++i) {\n        for (int j = 0; j < n; ++j) T[i][j] = A[i][j];\n        T[i][n] = b[i];\n    }\n    for (int j = 0; j < n; ++j) T[m][j] = c[j];\n    // 加入松弛变量等价标准单纯形表或直接字典式转动：这里采用字典 T[i][j] 表示约束系数，直接对非基变量列 pivot\n    auto pivot = [&](int r, int s) {\n        double inv = 1.0 / T[r][s];\n        for (int i = 0; i <= m; ++i) if (i != r && std::fabs(T[i][s]) > 1e-12) {\n            double mul = T[i][s] * inv;\n            for (int j = 0; j <= n; ++j) if (j != s) T[i][j] -= mul * T[r][j];\n        }\n        for (int j = 0; j <= n; ++j) if (j != s) T[r][j] *= inv;\n        for (int i = 0; i <= m; ++i) if (i != r) T[i][s] *= -inv;\n        T[r][s] = inv;\n    };\n\n    while (true) {\n        int e = -1;\n        for (int j = 0; j < n; ++j) if (T[m][j] > 1e-9) { e = j; break; } // Bland 最小下标法\n        if (e == -1) break;\n        int l = -1;\n        double min_ratio = std::numeric_limits<double>::infinity();\n        for (int i = 0; i < m; ++i) if (T[i][e] > 1e-9) {\n            double ratio = T[i][n] / T[i][e];\n            if (ratio < min_ratio - 1e-12) { min_ratio = ratio; l = i; }\n        }\n        if (l == -1) return std::numeric_limits<double>::infinity(); // 无界\n        pivot(l, e);\n    }\n    return -T[m][n]; // 字典表式每次 z += c[e]*b[l]/a[l][e] 使 T[m][n] 累积减去所得收益\n}\n\nint main() {\n    // CLRS 29.3 例题: max 3x1 + x2 + 2x3 s.t. x1+x2+3x3<=30, 2x1+2x2+5x3<=24, 4x1+x2+2x3<=36 -> 28\n    double ans = simplex_basic({{1,1,3},{2,2,5},{4,1,2}}, {30,24,36}, {3,1,2});\n    std::cout << std::fixed << std::setprecision(1) << \"max_z=\" << ans << '\\n';\n    return 0;\n}",
          "expected": "max_z=28.0"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 29 章避坑总结",
      "lead": "单纯形法两个理论与数值陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "发生退化（b_i == 0）时可能产生旋转死循环（Cycling）",
          "body": "当存在多条约束同时归零（Δ = 0），如果随意挑选替入/替出变量，单纯形可能原地旋转绕圈永不退出！采用 <strong>Bland 规则</strong>（同时挑下标最小的满足正系数替入与替出变量）数学上保证绝不死循环。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "b 中含有负数时不能直接让原变量取 0 当初始基可行解",
          "body": "若某些约束 <code>b_i &lt; 0</code>，原点并不可行，必须先构造辅助线性规划（引入人工变量 x_0 并最小化 x_0）完成 Phase-I 初始化后再解原目标！"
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
      "id": "clrs-ch29-q1",
      "type": "chooser",
      "title": "在单纯形法出现「退化」（某个基变量取值恰好等于 0，转动步长 Δ = 0）时，CLRS 推荐用什么简明法则彻底防止算法在原地陷入死循环？",
      "options": [
        "重跑随机初始点",
        "Bland 法则：每步从所有合法候选中总是选取原始变量下标最小的那一个替入变量与替出变量",
        "把所有数乘以 2",
        "改用矩阵求逆"
      ],
      "answer": 1,
      "explanation": "CLRS 引理 29.7 证明：严格遵守 Bland 最小下标法则总会在有限步内跳出退化顶点并终止。"
    },
    {
      "id": "clrs-ch29-q2",
      "type": "chooser",
      "title": "如何把最长路、最大流、甚至任意全源最短路问题写进线性规划松弛模型时，为什么单纯形法一旦确定所有非基变量置 0 后依然能得到非整数解却仍用于求极大值？以及如果「原问题最大流」的对偶问题写出来恰好对应？",
      "options": [
        "最短路",
        "网络最小割（由线性规划强对偶定理直接导出了最大流 == 最小割！）",
        "最小生成树",
        "快速傅里叶变换"
      ],
      "answer": 1,
      "explanation": "最大流的 LP 对偶问题恰好就是松弛化最小割，且全幺模矩阵（Totally Unimodular）保证了整数最优解。"
    },
    {
      "id": "clrs-ch29-q3",
      "type": "chooser",
      "title": "在单纯形转动选择替入变量 e（c_e > 0）后，却发现约束方程里所有 a_{ie} <= 0（没有任何约束限制 x_e 向上增长），此时原线性规划处于什么状态？",
      "options": [
        "无解（Infeasible）",
        "目标函数无界（Unbounded，可趋近 +∞）",
        "已达到最优",
        "退化"
      ],
      "answer": 1,
      "explanation": "令 x_e 任意增大都不会触及任何边界，目标 z 随着趋于无穷。"
    },
    {
      "id": "clrs-ch29-q4",
      "type": "chooser",
      "title": "当原问题存在负数常数项 `b_i < 0`（导致全零解 x=0 不可行）时，CLRS 29.5「INITIALIZE-SIMPLEX」用什么手段检验原问题到底有没有可行解？",
      "options": [
        "把负数行全乘以 -1",
        "构造包含辅助变量 x_0 的辅助 LP（最大化 -x_0），跑一次单纯形法：若最优解时 x_0 == 0 则将辅助字典直接作为原规划可行起点，否则原问题无解！",
        "直接把 b_i 改写成 0",
        "报错退出"
      ],
      "answer": 1,
      "explanation": "第一阶段（Phase-I）通过辅助规划找合法基础可行解，是线性规划全通用求解器的核心基石。"
    },
    {
      "id": "clrs-ch29-f1",
      "type": "fill",
      "title": "线性规划弱对偶定理：任意最大化原问题可行解目标值 c^T x 与任意最小化对偶问题可行解目标值 b^T y 恒满足 c^T x ____ b^T y",
      "code": "// Weak Duality Theorem: c^T x ____ b^T y",
      "blanks": [
        {
          "answer": "<=",
          "accepts": [
            "<="
          ]
        }
      ],
      "explanation": "当两者取等号（强对偶）时，双方同时到达全局最优解！"
    },
    {
      "id": "clrs-ch29-f2",
      "type": "fill",
      "title": "从标准型 Ax <= b 引进非负 ____ 变量 s = b - Ax 转为等式集合就是「松弛型」（Slack Form）",
      "code": "// Introducing non-negative ____ variables converts Ax <= b to Ax + s = b",
      "blanks": [
        {
          "answer": "松弛",
          "accepts": [
            "松弛",
            "slack",
            "Slack"
          ]
        }
      ],
      "explanation": "每个不等式约束引入 1 个松弛变量作为初始基变量。"
    },
    {
      "id": "clrs-ch29-f3",
      "type": "fill",
      "title": "交换一个基本变量和一个非基本变量角色并做行消元更新全部方程的代数运算称为 ____（转动）",
      "code": "// Swapping entering and leaving variable is called ____",
      "blanks": [
        {
          "answer": "PIVOT",
          "accepts": [
            "PIVOT",
            "pivot",
            "转动"
          ]
        }
      ],
      "explanation": "每次 PIVOT 在几何上等价于沿凸多面体的一条棱从一个顶点跳向目标值严格不降的相邻顶点。"
    },
    {
      "id": "clrs-ch29-c1",
      "type": "code",
      "title": "将一般线性规划最大流问题转化为单纯形字典验证（或实现整数解检验/单纯形 Solver）",
      "desc": "补全基于完整字典索引的 <code>double lp_solve_feasible(std::vector&lt;std::vector&lt;double&gt;&gt; A, std::vector&lt;double&gt; b, std::vector&lt;double&gt; c, std::vector&lt;double&gt;&amp; out_x)</code>（保证 <code>b &gt;= 0</code> 可行起点）：用 Bland 法则执行单纯形法求解最大化 <code>c^T x</code>（约束 <code>Ax &lt;= b, x &gt;= 0</code>），恢复全部原始非松弛变量解向量 <code>out_x[0..n-1]</code> 并返回最优目标值。",
      "starterCode": "#include <vector>\n\ndouble lp_solve_feasible(const std::vector<std::vector<double>>& A,\n                         const std::vector<double>& b,\n                         const std::vector<double>& c,\n                         std::vector<double>& out_x) {\n    return 0.0;\n}",
      "solution": "#include <cmath>\n#include <limits>\n#include <vector>\n\ndouble lp_solve_feasible(const std::vector<std::vector<double>>& A,\n                         const std::vector<double>& b,\n                         const std::vector<double>& c,\n                         std::vector<double>& out_x) {\n    int m = static_cast<int>(A.size()), n = static_cast<int>(c.size());\n    std::vector<int> B(m), N(n);\n    for (int j = 0; j < n; ++j) N[j] = j;\n    for (int i = 0; i < m; ++i) B[i] = n + i;\n\n    std::vector<std::vector<double>> T(m + 1, std::vector<double>(n + 1, 0.0));\n    for (int i = 0; i < m; ++i) {\n        for (int j = 0; j < n; ++j) T[i][j] = A[i][j];\n        T[i][n] = b[i];\n    }\n    for (int j = 0; j < n; ++j) T[m][j] = c[j];\n\n    auto pivot = [&](int r, int s) {\n        double inv = 1.0 / T[r][s];\n        for (int i = 0; i <= m; ++i) if (i != r && std::fabs(T[i][s]) > 1e-12) {\n            double mul = T[i][s] * inv;\n            for (int j = 0; j <= n; ++j) if (j != s) T[i][j] -= mul * T[r][j];\n        }\n        for (int j = 0; j <= n; ++j) if (j != s) T[r][j] *= inv;\n        for (int i = 0; i <= m; ++i) if (i != r) T[i][s] *= -inv;\n        T[r][s] = inv;\n        std::swap(B[r], N[s]);\n    };\n\n    while (true) {\n        int e = -1;\n        for (int j = 0; j < n; ++j) if (T[m][j] > 1e-9 && (e == -1 || N[j] < N[e])) e = j;\n        if (e == -1) break;\n        int l = -1;\n        double min_r = std::numeric_limits<double>::infinity();\n        for (int i = 0; i < m; ++i) if (T[i][e] > 1e-9) {\n            double ratio = T[i][n] / T[i][e];\n            if (ratio < min_r - 1e-12 || (std::fabs(ratio - min_r) <= 1e-12 && B[i] < B[l])) {\n                min_r = ratio; l = i;\n            }\n        }\n        if (l == -1) return std::numeric_limits<double>::infinity();\n        pivot(l, e);\n    }\n\n    out_x.assign(n, 0.0);\n    for (int i = 0; i < m; ++i) if (B[i] < n) out_x[B[i]] = T[i][n];\n    return -T[m][n];\n}",
      "harness": "#include <cmath>\n#include <iostream>\nint main() {\n    std::vector<double> x;\n    double z = lp_solve_feasible({{1,1,3},{2,2,5},{4,1,2}}, {30,24,36}, {3,1,2}, x);\n    // CLRS 29.3 最优解: x = [8, 4, 0], z = 28\n    bool ok = std::fabs(z - 28.0) < 1e-6 && std::fabs(x[0] - 8.0) < 1e-6 &&\n              std::fabs(x[1] - 4.0) < 1e-6 && std::fabs(x[2]) < 1e-6;\n    std::cout << (ok ? \"@@CASE_PASS:0:z=28,[8,4,0]\" : \"@@CASE_FAIL:0:28|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 29.3 标准单纯形含完整 Bland 下标法与 x 解恢复"
      ],
      "explanation": "通过维护真实基本变量编号 B[i] 与非基本变量编号 N[j] 精确实现 Bland 防环以及最优赋值还原。"
    },
    {
      "id": "clrs-ch29-c2",
      "type": "code",
      "title": "验证线性和约束可行性与弱对偶边界检查",
      "desc": "实现 <code>int check_lp_duality(const std::vector&lt;std::vector&lt;double&gt;&gt;&amp; A, const std::vector&lt;double&gt;&amp; b, const std::vector&lt;double&gt;&amp; c, const std::vector&lt;double&gt;&amp; x, const std::vector&lt;double&gt;&amp; y)</code>：验证原可行性（<code>x &gt;= -1e-9</code> 且 <code>Ax &lt;= b + 1e-9</code>）与对偶可行性（<code>y &gt;= -1e-9</code> 且 <code>A^T y &gt;= c - 1e-9</code>），以及强/弱对偶状态：若任一不可行返回 <code>-1</code>；若都可行且 <code>|c^T x - b^T y| &lt; 1e-7</code> 返回 <code>2</code>（已达强对偶全局最优）；否则返回 <code>1</code>（仅弱对偶可行）。",
      "starterCode": "#include <vector>\n\nint check_lp_duality(const std::vector<std::vector<double>>& A,\n                     const std::vector<double>& b,\n                     const std::vector<double>& c,\n                     const std::vector<double>& x,\n                     const std::vector<double>& y) {\n    return -1;\n}",
      "solution": "#include <cmath>\n#include <vector>\n\nint check_lp_duality(const std::vector<std::vector<double>>& A,\n                     const std::vector<double>& b,\n                     const std::vector<double>& c,\n                     const std::vector<double>& x,\n                     const std::vector<double>& y) {\n    int m = static_cast<int>(A.size()), n = static_cast<int>(c.size());\n    for (double xi : x) if (xi < -1e-9) return -1;\n    for (double yi : y) if (yi < -1e-9) return -1;\n    for (int i = 0; i < m; ++i) {\n        double ax = 0;\n        for (int j = 0; j < n; ++j) ax += A[i][j] * x[j];\n        if (ax > b[i] + 1e-9) return -1;\n    }\n    for (int j = 0; j < n; ++j) {\n        double aty = 0;\n        for (int i = 0; i < m; ++i) aty += A[i][j] * y[i];\n        if (aty < c[j] - 1e-9) return -1;\n    }\n    double cx = 0, by = 0;\n    for (int j = 0; j < n; ++j) cx += c[j] * x[j];\n    for (int i = 0; i < m; ++i) by += b[i] * y[i];\n    if (cx > by + 1e-7) return -1;\n    return std::fabs(cx - by) < 1e-7 ? 2 : 1;\n}",
      "harness": "#include <iostream>\nint main() {\n    std::vector<std::vector<double>> A{{1,1,3},{2,2,5},{4,1,2}};\n    std::vector<double> b{30,24,36}, c{3,1,2};\n    int r0 = check_lp_duality(A, b, c, {8,4,0}, {0, 1.0/6.0, 2.0/3.0}); // 24/6 + 36*2/3 = 4+24 = 28! 强对偶最优!\n    int r1 = check_lp_duality(A, b, c, {0,0,0}, {0, 1.0, 1.0}); // 都可行但有间隙 -> 1\n    std::cout << (r0 == 2 ? \"@@CASE_PASS:0:optimal\" : \"@@CASE_FAIL:0:2|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 1 ? \"@@CASE_PASS:1:weak_feasible\" : \"@@CASE_FAIL:1:1|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 29.4 最优对偶证书校验 (cx==by==28) -> 2",
        "一般可行解满足弱对偶 -> 1"
      ],
      "explanation": "如果有人自称求出了 LP 最优解，仅需几行验证原/对偶可行性及对偶间隙是否为零即可充当 100% 不可伪造的「最优性证书」。"
    }
  ]
};
