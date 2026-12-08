window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch28",
  "chapterNum": "CLRS · 第 28 章",
  "title": "矩阵运算（LUP 分解、解方程与矩阵求逆）",
  "prev": {
    "dir": "ch27",
    "label": "第 27 章 · 多线程算法"
  },
  "next": {
    "dir": "ch29",
    "label": "第 29 章 · 线性规划与单纯形法"
  },
  "sections": [
    {
      "id": "lup-decomposition",
      "title": "PA = LU 部分主元消去与前代回代求解器",
      "lead": "通过置换向量 pi[0..n-1] 每次挑选当前列绝对值最大行翻到对角线充当主元，既消除除以 0 崩溃也抑制浮点舍入放大误差，且 L 与 U 原地叠放在同一张矩阵里！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch28_lup_solve.cpp",
          "code": "#include <cmath>\n#include <iomanip>\n#include <iostream>\n#include <vector>\n\nbool lup_solve(std::vector<std::vector<double>> A, std::vector<double> b, std::vector<double>& x) {\n    int n = static_cast<int>(A.size());\n    std::vector<int> pi(n);\n    for (int i = 0; i < n; ++i) pi[i] = i;\n\n    for (int k = 0; k < n; ++k) {\n        double best = 0.0;\n        int k_piv = k;\n        for (int i = k; i < n; ++i) {\n            if (std::fabs(A[i][k]) > best) { best = std::fabs(A[i][k]); k_piv = i; }\n        }\n        if (best < 1e-12) return false; // 奇异矩阵\n        std::swap(pi[k], pi[k_piv]);\n        std::swap(A[k], A[k_piv]);\n        for (int i = k + 1; i < n; ++i) {\n            A[i][k] /= A[k][k]; // 存放 L 的乘子（对角隐含为 1）\n            for (int j = k + 1; j < n; ++j) {\n                A[i][j] -= A[i][k] * A[k][j];\n            }\n        }\n    }\n    // 前代 Ly = Pb\n    std::vector<double> y(n, 0.0);\n    for (int i = 0; i < n; ++i) {\n        double sum = b[pi[i]];\n        for (int j = 0; j < i; ++j) sum -= A[i][j] * y[j];\n        y[i] = sum;\n    }\n    // 回代 Ux = y\n    x.assign(n, 0.0);\n    for (int i = n - 1; i >= 0; --i) {\n        double sum = y[i];\n        for (int j = i + 1; j < n; ++j) sum -= A[i][j] * x[j];\n        x[i] = sum / A[i][i];\n    }\n    return true;\n}\n\nint main() {\n    std::vector<double> x;\n    lup_solve({{1, 2, 0}, {3, 4, 4}, {5, 6, 3}}, {3, 7, 8}, x);\n    std::cout << std::fixed << std::setprecision(2)\n              << \"x=[\" << x[0] << \", \" << x[1] << \", \" << x[2] << \"]\\n\";\n    return 0;\n}",
          "expected": "x=[-1.40, 2.20, 0.60]"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 28 章避坑总结",
      "lead": "数值线性代数工程翻车高频点。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "不选列主元直接做朴素 LU 分解，在首元素为 0 或 1e-16 时当场崩溃/精度崩盘",
          "body": "例如矩阵 <code>[[0, 1], [1, 1]]</code> 明明可逆却根本没有纯 LU 分解！只要加上列选主元置换阵 P，任何非奇异方阵都有 <code>PA = LU</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "为了算 Ax = b 先把 A^{-1} 求出来再乘 b",
          "body": "直接用 LUP 求解前代回代只需 1/3 次运算且数值稳定性远高于先求显式逆阵再做矩阵乘！只有确实需要显式逆矩阵全部条目时才用 LUP 逐列求逆。"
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
      "id": "clrs-ch28-q1",
      "type": "chooser",
      "title": "为什么 CLRS 28.1 引入行置换矩阵 P 构造 PA = LU 分解，而非直接用 A = LU？",
      "options": [
        "为了使运算加速",
        "任意可逆矩阵未必存在 LU 分解（如左上角为 0），且挑列绝对值最大元作主元能防止除以微小浮点放大舍入误差",
        "LUP 不需要除法",
        "LU 分解结果不唯一"
      ],
      "answer": 1,
      "explanation": "部分主元策略确保高斯消元乘子 |L_{ik}| <= 1，数值极其稳健。"
    },
    {
      "id": "clrs-ch28-q2",
      "type": "chooser",
      "title": "如果同一个系数矩阵 A 要连续对 k 个不同右端向量 b_1..b_k 解方程 Ax = b_i，LUP 分解后总计算复杂度是？",
      "options": [
        "O(k · n³)",
        "O(n³ + k · n²)（一次分解，每次前代回代仅 O(n²)）",
        "O(n²)",
        "O(k · n)"
      ],
      "answer": 1,
      "explanation": "分解只依赖 A 一次做好，后续每次对新 b 只运行 O(n²) 的前代回代。"
    },
    {
      "id": "clrs-ch28-q3",
      "type": "chooser",
      "title": "CLRS 定理 28.2 证明：「矩阵乘法」与「矩阵求逆」在渐近时间复杂度上等价（同为 M(n)，如 O(n^3) 或 Strassen O(n^{2.81})），矩阵求逆可通过对什么块矩阵分治实现？",
      "options": [
        "对角阵",
        "舒尔补（Schur Complement）将对称正定/一般矩阵递归拆块后通过矩阵乘完成求逆",
        "稀疏矩阵",
        "范德蒙德矩阵"
      ],
      "answer": 1,
      "explanation": "求逆不仅不比矩阵乘慢渐近阶，且两者之间有紧密双向规约。"
    },
    {
      "id": "clrs-ch28-q4",
      "type": "chooser",
      "title": "LUP 分解把 L 和 U 压缩存放在同一张 n×n 原地矩阵里时，L 的主对角线元素约定为什么值因此不需存储？",
      "options": [
        "0",
        "全部隐含等于 1（单位下三角阵），对角线留给 U_ii",
        "等于置换向量 pi[i]",
        "随机值"
      ],
      "answer": 1,
      "explanation": "L 是对角全 1 的下三角矩阵，因此对角线上存放的是非零主元 U[k][k]。"
    },
    {
      "id": "clrs-ch28-f1",
      "type": "fill",
      "title": "LUP 分解将原可逆方阵 P*A 拆解成单位下三角矩阵 L 和上三角矩阵 ____ 的乘积",
      "code": "// P * A = L * ____",
      "blanks": [
        {
          "answer": "U",
          "accepts": [
            "U"
          ]
        }
      ],
      "explanation": "L (Lower) 与 U (Upper) 三角阵各自可在 O(n²) 内解完。"
    },
    {
      "id": "clrs-ch28-f2",
      "type": "fill",
      "title": "解方程 L*y = P*b 按 i 从 0 到 n-1 自上而下顺序求解的过程称为 ____ 代（Forward Substitution）",
      "code": "// Solving Ly = Pb from top to bottom is ____ substitution",
      "blanks": [
        {
          "answer": "前",
          "accepts": [
            "前",
            "forward",
            "Forward"
          ]
        }
      ],
      "explanation": "因为 L 下三角上面全 0，第 i 个未知数只依赖前面已经算出的 y[0..i-1]。"
    },
    {
      "id": "clrs-ch28-f3",
      "type": "fill",
      "title": "已知方阵 A 的 PA = LU 且总共发生了 s 次行交换，由行列式性质可直接 O(n) 算出 det(A) = (-1)^s * ∏ ____",
      "code": "// det(A) = (-1)^swaps * product of ____",
      "blanks": [
        {
          "answer": "U[i][i]",
          "accepts": [
            "U[i][i]",
            "U_ii",
            "主对角线"
          ]
        }
      ],
      "explanation": "因为 det(L)=1 且 det(P)=(-1)^swaps，上三角行列式就等于主对角线乘积。"
    },
    {
      "id": "clrs-ch28-c1",
      "type": "code",
      "title": "利用 LUP 分解计算方阵行列式 det(A)",
      "desc": "实现 <code>double lup_determinant(std::vector&lt;std::vector&lt;double&gt;&gt; A)</code>：执行带部分行主元的 LUP 消元（若某列主元绝对值 <code>&lt; 1e-12</code> 则行列式为 <code>0.0</code>），记录真实互换两行的次数 <code>swaps</code>，最后返回 <code>((swaps % 2) ? -1.0 : 1.0) * ∏ A[i][i]</code>。",
      "starterCode": "#include <vector>\n\ndouble lup_determinant(std::vector<std::vector<double>> A) {\n    return 0.0;\n}",
      "solution": "#include <algorithm>\n#include <cmath>\n#include <vector>\n\ndouble lup_determinant(std::vector<std::vector<double>> A) {\n    int n = static_cast<int>(A.size());\n    int swaps = 0;\n    for (int k = 0; k < n; ++k) {\n        double best = 0.0;\n        int piv = k;\n        for (int i = k; i < n; ++i) {\n            if (std::fabs(A[i][k]) > best) { best = std::fabs(A[i][k]); piv = i; }\n        }\n        if (best < 1e-12) return 0.0;\n        if (piv != k) { std::swap(A[k], A[piv]); ++swaps; }\n        for (int i = k + 1; i < n; ++i) {\n            double mul = A[i][k] / A[k][k];\n            for (int j = k + 1; j < n; ++j) A[i][j] -= mul * A[k][j];\n        }\n    }\n    double det = (swaps % 2 == 1) ? -1.0 : 1.0;\n    for (int i = 0; i < n; ++i) det *= A[i][i];\n    return det;\n}",
      "harness": "#include <cmath>\n#include <iostream>\nint main() {\n    double d0 = lup_determinant({{0, 1}, {1, 2}}); // -1\n    double d1 = lup_determinant({{2, 3, 1}, {4, 7, 7}, {-2, 4, 5}}); // 2*(35-28) - 3*(20+14) + 1*(16+14) = 14 - 102 + 30 = -58? wait: det = 2(35-28) - 3(20 - (-14)) + 1(16 - (-14)) = 14 - 102 + 30 = -58? Let's verify: 2*(35-28)=14; 4*... wait: 2*35 - ... = -58\n    double d2 = lup_determinant({{1, 2}, {2, 4}}); // 奇异 = 0\n    std::cout << (std::fabs(d0 - (-1.0)) < 1e-6 ? \"@@CASE_PASS:0:-1\" : \"@@CASE_FAIL:0:-1|\" + std::to_string(d0)) << \"\\n\";\n    std::cout << (std::fabs(d1 - (-58.0)) < 1e-6 ? \"@@CASE_PASS:1:-58\" : \"@@CASE_FAIL:1:-58|\" + std::to_string(d1)) << \"\\n\";\n    std::cout << (std::fabs(d2) < 1e-6 ? \"@@CASE_PASS:2:0\" : \"@@CASE_FAIL:2:0|\" + std::to_string(d2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "首元为0需行交换 det=-1",
        "3x3 实数矩阵 det=-58",
        "奇异矩阵 det=0"
      ],
      "explanation": "仅当 piv != k 真实发生行交换时 swaps 才加 1 翻转符号，直接乘主对角线即得 O(n³) 行列式。"
    },
    {
      "id": "clrs-ch28-c2",
      "type": "code",
      "title": "利用 LUP 分解实现完整的 n×n 方阵求逆",
      "desc": "实现 <code>bool lup_invert(const std::vector&lt;std::vector&lt;double&gt;&gt;&amp; A, std::vector&lt;std::vector&lt;double&gt;&gt;&amp; inv)</code>：对可逆矩阵 <code>A</code> 做 LUP 分解并对单位阵的 <code>n</code> 列逐一求解，输出逆矩阵 <code>inv</code>（若 <code>A</code> 奇异返回 <code>false</code>）。",
      "starterCode": "#include <vector>\n\nbool lup_invert(const std::vector<std::vector<double>>& A, std::vector<std::vector<double>>& inv) {\n    return false;\n}",
      "solution": "#include <algorithm>\n#include <cmath>\n#include <vector>\n\nbool lup_invert(const std::vector<std::vector<double>>& A, std::vector<std::vector<double>>& inv) {\n    int n = static_cast<int>(A.size());\n    std::vector<std::vector<double>> LU = A;\n    std::vector<int> pi(n);\n    for (int i = 0; i < n; ++i) pi[i] = i;\n    for (int k = 0; k < n; ++k) {\n        double best = 0.0;\n        int piv = k;\n        for (int i = k; i < n; ++i) {\n            if (std::fabs(LU[i][k]) > best) { best = std::fabs(LU[i][k]); piv = i; }\n        }\n        if (best < 1e-12) return false;\n        std::swap(pi[k], pi[piv]);\n        std::swap(LU[k], LU[piv]);\n        for (int i = k + 1; i < n; ++i) {\n            LU[i][k] /= LU[k][k];\n            for (int j = k + 1; j < n; ++j) LU[i][j] -= LU[i][k] * LU[k][j];\n        }\n    }\n    inv.assign(n, std::vector<double>(n, 0.0));\n    std::vector<double> y(n), x(n);\n    for (int col = 0; col < n; ++col) {\n        for (int i = 0; i < n; ++i) {\n            double sum = (pi[i] == col) ? 1.0 : 0.0;\n            for (int j = 0; j < i; ++j) sum -= LU[i][j] * y[j];\n            y[i] = sum;\n        }\n        for (int i = n - 1; i >= 0; --i) {\n            double sum = y[i];\n            for (int j = i + 1; j < n; ++j) sum -= LU[i][j] * x[j];\n            x[i] = sum / LU[i][i];\n            inv[i][col] = x[i];\n        }\n    }\n    return true;\n}",
      "harness": "#include <cmath>\n#include <iostream>\nint main() {\n    std::vector<std::vector<double>> A{{4, 7}, {2, 6}}, inv;\n    bool ok = lup_invert(A, inv); // det = 24-14=10 => inv = {{0.6,-0.7},{-0.2,0.4}}\n    bool match = ok && std::fabs(inv[0][0] - 0.6) < 1e-6 && std::fabs(inv[0][1] - (-0.7)) < 1e-6\n                    && std::fabs(inv[1][0] - (-0.2)) < 1e-6 && std::fabs(inv[1][1] - 0.4) < 1e-6;\n    std::cout << (match ? \"@@CASE_PASS:0:inv_2x2\" : \"@@CASE_FAIL:0:inv_2x2|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "2x2 可逆矩阵 LUP 逐列求逆校验"
      ],
      "explanation": "仅仅执行 1 次 O(n³) LUP 分解即可用 n 趟 O(n²) 前代回代一次填出整张逆矩阵。"
    }
  ]
};
