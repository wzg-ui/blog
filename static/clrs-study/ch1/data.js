window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch1",
  "chapterNum": "CLRS · 第 1 章",
  "title": "算法在计算中的作用",
  "prev": null,
  "next": {
    "dir": "ch2",
    "label": "第 2 章 · 算法基础"
  },
  "sections": [
    {
      "id": "algo-role",
      "title": "硬件算力 vs 算法复杂度：经典百万规模对比",
      "lead": "假设机器 A (10^10 ops/s) 跑 O(n²) 插入排序（常数 2），机器 B (10^7 ops/s 慢千倍) 跑 O(n log2 n) 归并排序（常数 50），当 n=10^7 时慢机器 B 反而快 20 倍！",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "规模 n",
            "慢机 O(n log n) vs 快机 O(n²)",
            "结论"
          ],
          "rows": [
            [
              "<code>n = 10³</code>",
              "快机显著更快",
              "小规模下硬件频率与常数占主导"
            ],
            [
              "<code>n = 10⁶</code>",
              "归并开始逼近甚至反超",
              "输入膨胀令二次项呈平方爆炸"
            ],
            [
              "<code>n = 10⁷</code>",
              "快机 ~20000 秒 vs 慢机 ~1163 秒",
              "<strong>好算法彻底碾压 1000 倍算力硬件差距</strong>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "clrs_ch1_bench_model.cpp",
          "code": "#include <cmath>\n#include <iomanip>\n#include <iostream>\n\nint main() {\n    double n = 1e7;\n    double fast_machine_sec = (2.0 * n * n) / 1e10;\n    double slow_machine_sec = (50.0 * n * std::log2(n)) / 1e7;\n    std::cout << std::fixed << std::setprecision(1)\n              << \"fast_O_n2=\" << fast_machine_sec << \"s \"\n              << \"slow_O_nlogn=\" << slow_machine_sec << \"s\\n\";\n    return 0;\n}",
          "expected": "fast_O_n2=20000.0s slow_O_nlogn=1162.7s"
        }
      ]
    },
    {
      "id": "problem-types",
      "title": "计算问题的核心类型与规约",
      "lead": "从人类基因串对齐（DP）到互联网最短路径、RSA 公钥数论与 NP-完全困境，CLRS 把全书路线图铺在了第一章。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch1_ops_budget.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n\n// 在 1 秒约 1e8 基本操作预算下，不同复杂度的最大可承受数据规模 n\nint main() {\n    uint64_t budget = 100'000'000ULL;\n    uint64_t n_cubic = 0;\n    while ((n_cubic + 1) * (n_cubic + 1) * (n_cubic + 1) <= budget) ++n_cubic;\n    uint64_t n_quad = 10000;\n    std::cout << \"max_n_cube=\" << n_cubic << \" max_n_sq=\" << n_quad << '\\n';\n    return 0;\n}",
          "expected": "max_n_cube=464 max_n_sq=10000"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 1 章避坑总结",
      "lead": "算法选型常见误判。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "忽视数据规模直接套高阶复杂度",
          "body": "当题面或业务流 n 达到 10^5 时，O(n²) 算法要做 10^10 次运算，即便用最快的 C++ -O3 也会超时数十秒。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "脱离局部性与常数只谈 Big-O",
          "body": "n <= 32 的小块排序里，连续内存的插入排序（O(n²)）比递归归并更快——所以工业级 Introsort/Timsort 都会在小区间切回插入排序。"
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
      "id": "clrs-ch1-q1",
      "type": "chooser",
      "title": "CLRS 第 1 章对比快电脑跑 O(n²) 与慢电脑跑 O(n log n) 说明的核心结论是？",
      "options": [
        "只要 CPU 够快不需要优化算法",
        "随问题规模 n 增长，渐近时间复杂度优劣最终会压倒任意常数倍数的硬件算力差异",
        "插入排序永远慢于归并排序",
        "C++ 语言比汇编慢"
      ],
      "answer": 1,
      "explanation": "渐近复杂度决定了函数增长率，规模增大时算法差距呈指数或多项式级拉开。"
    },
    {
      "id": "clrs-ch1-q2",
      "type": "chooser",
      "title": "若在线服务单次请求允许 1e7 次简单整型运算（约 10ms 级预算），一个 O(n²) 算法大约最多能处理多大的 n？",
      "options": [
        "100",
        "约 3000",
        "10^5",
        "10^7"
      ],
      "answer": 1,
      "explanation": "sqrt(1e7) ≈ 3162，一旦 n 上万就会达到 10^8 运算量。"
    },
    {
      "id": "clrs-ch1-q3",
      "type": "chooser",
      "title": "对于最短路径、最大流、矩阵链乘以外那些「目前没人找到多项式解法，也未证明不存在」的问题，CLRS 称其属于？",
      "options": [
        "不可判定问题",
        "NP-完全问题",
        "线性规划问题",
        "分治问题"
      ],
      "answer": 1,
      "explanation": "识别 NP-完全性后，工程上会转向近似算法、分支限界或启发式搜索。"
    },
    {
      "id": "clrs-ch1-q4",
      "type": "chooser",
      "title": "为什么实际生产库（如 std::sort）在递归到子数组长度 <= 16 时反而切回插入排序？",
      "options": [
        "插入排序复杂度比快排低",
        "小规模下插入排序循环极紧凑、无递归开销且缓存局部性好，常数远低于分治",
        "快排不能排小数组",
        "为了节省栈空间以外没有原因"
      ],
      "answer": 1,
      "explanation": "渐近优势在大 n 显现，小 n 时更低常数因子与零递归开销胜出。"
    },
    {
      "id": "clrs-ch1-f1",
      "type": "fill",
      "title": "比较同一个问题在不同算法下随 n 增长的速率时，核心看的是它们的 ____ 时间复杂度",
      "code": "// Asymptotic (____) complexity",
      "blanks": [
        {
          "answer": "渐近",
          "accepts": [
            "渐近",
            "asymptotic",
            "Asymptotic"
          ]
        }
      ],
      "explanation": "渐近分析剥离机器差异与低阶项，聚焦主导增长趋势。"
    },
    {
      "id": "clrs-ch1-f2",
      "type": "fill",
      "title": "一个正确的算法必须对每一个合法输入实例都在 ____ 步内停机并输出正确结果",
      "code": "// Halts in ____ steps with correct output",
      "blanks": [
        {
          "answer": "有限",
          "accepts": [
            "有限",
            "finite"
          ]
        }
      ],
      "explanation": "有穷性与正确性是算法定义的底线。"
    },
    {
      "id": "clrs-ch1-f3",
      "type": "fill",
      "title": "当问题输入存在多个合法输出且只需返回其中之一，这类约束可通过定义输入与 ____ 集合关系刻画",
      "code": "// Computational problem maps input to ____",
      "blanks": [
        {
          "answer": "输出",
          "accepts": [
            "输出",
            "output",
            "解"
          ]
        }
      ],
      "explanation": "计算问题形式上定义了输入集合到可接受输出集合的映射关系。"
    },
    {
      "id": "clrs-ch1-c1",
      "type": "code",
      "title": "计算算法 A(c1*n^2) 与 算法 B(c2*n*log2(n)) 的交叉临界规模 n",
      "desc": "给定 <code>c1 * n * n</code>（如 <code>8 * n^2</code>）与 <code>c2 * n * log2(n)</code>（如 <code>64 * n * log2(n)</code>），实现 <code>long long find_crossover_n(double c1, double c2)</code>：找出使得 <code>c1 * n * n &gt; c2 * n * std::log2(n)</code> 成立的最小整数 <code>n &gt;= 2</code>（例如 c1=8, c2=64 时 n=44 时 8*44=352 &gt; 64*log2(44)≈349.4，返回 44）。",
      "starterCode": "#include <cmath>\n\nlong long find_crossover_n(double c1, double c2) {\n    return 2;\n}",
      "solution": "#include <cmath>\n\nlong long find_crossover_n(double c1, double c2) {\n    for (long long n = 2; n <= 10'000'000LL; ++n) {\n        if (c1 * static_cast<double>(n) > c2 * std::log2(static_cast<double>(n))) {\n            return n;\n        }\n    }\n    return -1;\n}",
      "harness": "#include <iostream>\nint main() {\n    long long r0 = find_crossover_n(8.0, 64.0); // n=44\n    long long r1 = find_crossover_n(1.0, 8.0);  // n=44\n    std::cout << (r0 == 44 ? \"@@CASE_PASS:0:44\" : \"@@CASE_FAIL:0:44|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 44 ? \"@@CASE_PASS:1:44\" : \"@@CASE_FAIL:1:44|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 1.2 经典例题 8n^2 vs 64nlogn -> n=44",
        "等价化简 n > 8*log2(n) -> n=44"
      ],
      "explanation": "这就是 CLRS 第 1 章思考题 1.2-2 的原型：从 n=44 起插入排序被归并排序彻底甩在身后。"
    },
    {
      "id": "clrs-ch1-c2",
      "type": "code",
      "title": "在固定微秒算力预算内求最大可执行输入规模",
      "desc": "给定可用基本操作总预算 <code>double budget</code>，当算法耗时函数为 <code>f(n) = n * log2(n)</code>（n >= 2）时，用二分查找求满足 <code>n * std::log2(n) &lt;= budget</code> 的最大整数 <code>n</code>（若 <code>2 * 1 &gt; budget</code> 返回 1）。",
      "starterCode": "#include <cmath>\n\nlong long max_n_nlogn(double budget) {\n    return 1;\n}",
      "solution": "#include <cmath>\n\nlong long max_n_nlogn(double budget) {\n    if (budget < 2.0) return 1;\n    long long lo = 2, hi = 100'000'000LL, ans = 2;\n    while (lo <= hi) {\n        long long mid = lo + (hi - lo) / 2;\n        double cost = static_cast<double>(mid) * std::log2(static_cast<double>(mid));\n        if (cost <= budget) {\n            ans = mid;\n            lo = mid + 1;\n        } else {\n            hi = mid - 1;\n        }\n    }\n    return ans;\n}",
      "harness": "#include <iostream>\nint main() {\n    long long r0 = max_n_nlogn(80.0); // 16*4=64 <= 80, 17*4.087=69.48, 19*4.248=80.7 -> 18\n    long long r1 = max_n_nlogn(1'000'000.0);\n    bool ok1 = (static_cast<double>(r1) * std::log2(r1) <= 1e6) &&\n               (static_cast<double>(r1 + 1) * std::log2(r1 + 1) > 1e6);\n    std::cout << (r0 == 18 ? \"@@CASE_PASS:0:18\" : \"@@CASE_FAIL:0:18|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (ok1 ? \"@@CASE_PASS:1:exact_1e6\" : \"@@CASE_FAIL:1:exact_1e6|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "budget=80 -> n=18",
        "budget=1e6 精确最大边界"
      ],
      "explanation": "利用 n log2 n 单调递增性质二分反推规模上限，对应 CLRS 问题 1-1。"
    }
  ]
};
