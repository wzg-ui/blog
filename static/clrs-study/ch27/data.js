window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch27",
  "chapterNum": "CLRS · 第 27 章",
  "title": "多线程算法（Work / Span 与并行归并）",
  "prev": {
    "dir": "ch26",
    "label": "第 26 章 · 最大流与最小割"
  },
  "next": {
    "dir": "ch28",
    "label": "第 28 章 · 矩阵运算（LUP 分解与求逆）"
  },
  "sections": [
    {
      "id": "work-span-laws",
      "title": "Work / Span 两定律与并行度",
      "lead": "任何并行算法在 P 个核心下的理想耗时满足下界 T_P >= max(T_1 / P, T_∞)，完美线性加速最多跑到 P <= T_1 / T_∞（即算法的「并行度」Parallelism）。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "度量指标",
            "定义",
            "归并排序 (常规 merge vs 并行 merge)"
          ],
          "rows": [
            [
              "工作量 T_1",
              "全部任务在单核串行跑完总时间",
              "<code>Θ(n lg n)</code>"
            ],
            [
              "跨度 T_∞",
              "无限核下 DAG 最长关键路径耗时",
              "常规串行合并为 <code>Θ(n)</code>（并行度仅 <code>Θ(lg n)</code>！）；改为二分并行合并降至 <code>Θ(lg³ n)</code>"
            ],
            [
              "并行度 T_1 / T_∞",
              "能喂满的最大有效核心数 / 理论极速加速比",
              "并行 merge 把并行度推上 <code>Θ(n / lg² n)</code>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "clrs_ch27_parallel_dc.cpp",
          "code": "#include <future>\n#include <iostream>\n#include <numeric>\n#include <vector>\n\n// 带粒度阈值的分治并行求和：仅区间足够大才 spawn 异步任务，防止线程调度反超计算耗时\nlong long parallel_sum(const std::vector<int>& a, size_t l, size_t r) {\n    if (r - l <= 4) {\n        return std::accumulate(a.begin() + static_cast<ptrdiff_t>(l),\n                               a.begin() + static_cast<ptrdiff_t>(r), 0LL);\n    }\n    size_t mid = l + (r - l) / 2;\n    auto fut = std::async(std::launch::async, [&] { return parallel_sum(a, l, mid); });\n    long long right_res = parallel_sum(a, mid, r);\n    return fut.get() + right_res;\n}\n\nint main() {\n    std::vector<int> v(16);\n    std::iota(v.begin(), v.end(), 1); // 1..16 -> sum = 136\n    std::cout << \"psum=\" << parallel_sum(v, 0, v.size()) << '\\n';\n    return 0;\n}",
          "expected": "psum=136"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 27 章避坑总结",
      "lead": "并行分治实战中最常踩的性能陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "直到叶子元素 n==1 还无休止地创建线程 / async",
          "body": "操作系统新建一次线程耗费数万个时钟周期，而加两个整数只要 1 周期！必须设置粗粒度切换阈值（如几千到数万元素）截断，让小规模直接串行计算。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "光把快排/归并递归本身并行化，却保留单线程 O(n) PARTITION / MERGE",
          "body": "如果合并阶段依然用单核 <code>O(n)</code> 扫，那整张 DAG 的关键路径跨度 <code>T_∞</code> 就卡死在 <code>Θ(n)</code>，哪怕给你 1000 核 CPU 总加速比也不超过 <code>O(lg n)</code>！"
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
      "id": "clrs-ch27-q1",
      "type": "chooser",
      "title": "根据 CLRS 工作量定律与跨度定律，一个总工作量 T_1 = 100、跨度 T_∞ = 20 的并行任务，即使配备无限台（例如 1000 台）CPU 核心，极限最优执行时间也不可能低于？",
      "options": [
        "0.1",
        "20（受限于关键路径跨度 T_∞）",
        "5",
        "10"
      ],
      "answer": 1,
      "explanation": "跨度定律 T_P >= T_∞ 刻画了问题本质串行依赖链的硬性时间底线。"
    },
    {
      "id": "clrs-ch27-q2",
      "type": "chooser",
      "title": "在分治并行归并排序中，如果只是用 spawn 并行排左右半边，但 MERGE 过程依然采用传统单线程扫描，那么算法跨度 T_∞ 与最大并行度分别为？",
      "options": [
        "T_∞ = O(lg n), 并行度 O(n)",
        "T_∞ = Θ(n)（由最后根层合并主导）, 并行度仅仅 Θ(lg n)",
        "T_∞ = O(1)",
        "并行度 Θ(n²)"
      ],
      "answer": 1,
      "explanation": "这就是 Amdahl 定律在 DAG 调度上的直接体现：最后一次 O(n) 合并把成百上千核心闲置在路边！"
    },
    {
      "id": "clrs-ch27-q3",
      "type": "chooser",
      "title": "并行二分归并（P-MERGE）怎么打破单线程 merge 的 O(n) 跨度瓶颈？",
      "options": [
        "用冒泡代替归并",
        "取较长数组 A 的中点 x = A[mid]，在另一有序数组 B 中二分找到 x 应落的位置 q，直接把原 merge 问题异步并行劈成两个互不重叠的更小规模子合并！",
        "把两个数组转成链表",
        "用哈希表拼接"
      ],
      "answer": 1,
      "explanation": "每次砍半并花费 O(lg n) 二分找裂口，使得 P-MERGE 自身跨度仅 O(lg² n)！"
    },
    {
      "id": "clrs-ch27-q4",
      "type": "chooser",
      "title": "CLRS 定理 27.2 证明：采用工作窃取（Work-Stealing）或贪心调度器在 P 核上运行任何 DAG，其真实耗时 T_P 的著名 Graham-Brent 上界公式是？",
      "options": [
        "T_P <= T_1 * T_∞",
        "T_P <= T_1 / P + T_∞",
        "T_P <= P * T_∞",
        "T_P = T_1"
      ],
      "answer": 1,
      "explanation": "贪心调度器至多落后完美下界不到一个 T_∞ 累加和，并且离理想速度差至多 2 倍。"
    },
    {
      "id": "clrs-ch27-f1",
      "type": "fill",
      "title": "并行算法潜在能利用到的最大有效核心数上界（Work / Span）称为 ____ 度",
      "code": "// Parallelism = T_1 / T_inf = ____",
      "blanks": [
        {
          "answer": "并行",
          "accepts": [
            "并行",
            "parallelism",
            "Parallelism"
          ]
        }
      ],
      "explanation": "T_1 / T_∞ 给出了平均每步在关键路径上能同时展开的并发度。"
    },
    {
      "id": "clrs-ch27-f2",
      "type": "fill",
      "title": "贪心并行调度上界不等式（Brent/Graham 定理）：T_P <= ____ + T_∞",
      "code": "// Greedy scheduler bound: T_P <= ____ + T_inf",
      "blanks": [
        {
          "answer": "T_1 / P",
          "accepts": [
            "T_1 / P",
            "T_1/P",
            "T1/P"
          ]
        }
      ],
      "explanation": "总加速比同时接近线性与最优跨度界。"
    },
    {
      "id": "clrs-ch27-f3",
      "type": "fill",
      "title": "在标准串行循环之间加锁引发冲突时，无锁计算各线程局部值最后 tree-reduce 规约，避免的是数据 ____",
      "code": "// Thread-local accumulation + tree reduction prevents data ____",
      "blanks": [
        {
          "answer": "竞争",
          "accepts": [
            "竞争",
            "race",
            "races"
          ]
        }
      ],
      "explanation": "并行分治天然满足无共享写冲突，只在汇合点合并结果。"
    },
    {
      "id": "clrs-ch27-c1",
      "type": "code",
      "title": "实现 CLRS 27.3 P-MERGE 并行二分分裂归并逻辑（验证拆分正确性）",
      "desc": "实现 <code>void p_merge(const std::vector&lt;int&gt;&amp; A, int al, int ar, const std::vector&lt;int&gt;&amp; B, int bl, int br, std::vector&lt;int&gt;&amp; out, int out_l)</code>：若 <code>A</code> 的长度小于 <code>B</code> 则交换参数角色确保 A 更长；取 A 中点下标 <code>mid</code> 及值 <code>x = A[mid]</code>，用 <code>std::lower_bound</code> 在 <code>B[bl..br]</code> 找插入点 <code>q</code>，把 <code>x</code> 放到精确最终输出槽位 <code>out_l + (mid - al) + (q - bl)</code>，并对左右半区递归归并！",
      "starterCode": "#include <vector>\n\nvoid p_merge(const std::vector<int>& A, int al, int ar,\n             const std::vector<int>& B, int bl, int br,\n             std::vector<int>& out, int out_l) {\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nvoid p_merge(const std::vector<int>& A, int al, int ar,\n             const std::vector<int>& B, int bl, int br,\n             std::vector<int>& out, int out_l) {\n    int n1 = ar - al, n2 = br - bl;\n    if (n1 < n2) {\n        p_merge(B, bl, br, A, al, ar, out, out_l);\n        return;\n    }\n    if (n1 <= 0) return;\n    int mid = al + n1 / 2;\n    int x = A[mid];\n    int q = static_cast<int>(std::lower_bound(B.begin() + bl, B.begin() + br, x) - B.begin());\n    int pos = out_l + (mid - al) + (q - bl);\n    out[pos] = x;\n    p_merge(A, al, mid, B, bl, q, out, out_l);\n    p_merge(A, mid + 1, ar, B, q, br, out, pos + 1);\n}",
      "harness": "#include <iostream>\nint main() {\n    std::vector<int> A{1, 4, 9, 12, 18}, B{2, 4, 7, 15};\n    std::vector<int> out(A.size() + B.size());\n    p_merge(A, 0, static_cast<int>(A.size()), B, 0, static_cast<int>(B.size()), out, 0);\n    std::vector<int> exp{1, 2, 4, 4, 7, 9, 12, 15, 18};\n    std::cout << (out == exp ? \"@@CASE_PASS:0:p_merge_ok\" : \"@@CASE_FAIL:0:p_merge|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 27.3 P-MERGE 并行拆分合并验证"
      ],
      "explanation": "每个分支独立写到不交输出区间 out[out_l..pos-1] 与 out[pos+1..]，可以真正在多核上零锁同时并发写入！"
    },
    {
      "id": "clrs-ch27-c2",
      "type": "code",
      "title": "多线程并发归约计算任意并行度任务图 (Work, Span) 参数",
      "desc": "给定 DAG 节点耗时列表 <code>cost[0..n-1]</code> 与依赖有向无环边 <code>u -&gt; v</code>（必须 u 完成后才能开始 v），实现 <code>std::pair&lt;long long, long long&gt; compute_work_span(const std::vector&lt;long long&gt;&amp; cost, const std::vector&lt;std::pair&lt;int, int&gt;&gt;&amp; deps)</code>：算出该 DAG 的总工作量 <code>T1</code> 与最长关键路径跨度 <code>T_inf</code> 返回 <code>{T1, T_inf}</code>。",
      "starterCode": "#include <utility>\n#include <vector>\n\nstd::pair<long long, long long> compute_work_span(\n    const std::vector<long long>& cost,\n    const std::vector<std::pair<int, int>>& deps) {\n    return {0, 0};\n}",
      "solution": "#include <algorithm>\n#include <queue>\n#include <utility>\n#include <vector>\n\nstd::pair<long long, long long> compute_work_span(\n    const std::vector<long long>& cost,\n    const std::vector<std::pair<int, int>>& deps) {\n    int n = static_cast<int>(cost.size());\n    long long T1 = 0;\n    for (long long c : cost) T1 += c;\n    std::vector<std::vector<int>> g(n);\n    std::vector<int> indeg(n, 0);\n    for (auto [u, v] : deps) { g[u].push_back(v); ++indeg[v]; }\n    std::vector<long long> fin(cost);\n    std::queue<int> q;\n    for (int i = 0; i < n; ++i) if (indeg[i] == 0) q.push(i);\n    long long Tinf = 0;\n    while (!q.empty()) {\n        int u = q.front(); q.pop();\n        Tinf = std::max(Tinf, fin[u]);\n        for (int v : g[u]) {\n            fin[v] = std::max(fin[v], fin[u] + cost[v]);\n            if (--indeg[v] == 0) q.push(v);\n        }\n    }\n    return {T1, Tinf};\n}",
      "harness": "#include <iostream>\nint main() {\n    // 菱形 DAG: 0(3)->{1(5), 2(2)}->3(4) -> T1=14, 关键路径 0->1->3 = 3+5+4 = 12\n    auto [t1, tinf] = compute_work_span({3, 5, 2, 4}, {{0,1},{0,2},{1,3},{2,3}});\n    std::cout << (t1 == 14 && tinf == 12 ? \"@@CASE_PASS:0:14,12\" : \"@@CASE_FAIL:0:14,12|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "DAG 计算 Work=14, Span=12"
      ],
      "explanation": "关键路径法求 DAG 最长路即给出并行计算的 Span 跨度精确值。"
    }
  ]
};
