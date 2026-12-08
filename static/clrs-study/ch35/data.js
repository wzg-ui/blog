window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch35",
  "chapterNum": "CLRS · 第 35 章",
  "title": "近似算法（2-近似顶点覆盖、TSP 与子集和 FPTAS）",
  "prev": {
    "dir": "ch34",
    "label": "第 34 章 · NP-完全性"
  },
  "next": null,
  "sections": [
    {
      "id": "approx-vc-fptas",
      "title": "2-近似顶点覆盖与子集和修剪 FPTAS",
      "lead": "顶点覆盖贪心每次随便挑一条还没覆盖的边 (u, v) 并把两端 u 和 v 一起放进覆盖集 C！由于挑出的这些边构成一个两两不交的匹配 M，而任意最优覆盖 C* 每条匹配边至少占 1 点（|C*| >= |M|），我们选的点数 |C| = 2|M| <= 2|C*|，严格保障 2-近似！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch35_approx_vc_fptas.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <utility>\n#include <vector>\n\n// 1. CLRS 35.1 2-近似顶点覆盖\nstd::vector<int> approx_vertex_cover(int n, const std::vector<std::pair<int, int>>& edges) {\n    std::vector<bool> covered(n, false);\n    std::vector<int> cover;\n    for (auto [u, v] : edges) {\n        if (!covered[u] && !covered[v]) {\n            covered[u] = covered[v] = true;\n            cover.push_back(u);\n            cover.push_back(v);\n        }\n    }\n    return cover;\n}\n\n// 2. CLRS 35.5 子集和 FPTAS 核心 TRIM 操作：删去距离 <= delta 倍的密集近邻，将列表压成多项式长\nstd::vector<long long> trim_list(const std::vector<long long>& L, double delta) {\n    if (L.empty()) return {};\n    std::vector<long long> out{L[0]};\n    long long last = L[0];\n    for (size_t i = 1; i < L.size(); ++i) {\n        if (static_cast<double>(L[i]) > static_cast<double>(last) * (1.0 + delta)) {\n            out.push_back(L[i]);\n            last = L[i];\n        }\n    }\n    return out;\n}\n\nint main() {\n    auto vc = approx_vertex_cover(4, {{0,1},{1,2},{2,3},{3,0}}); // 挑 (0,1),(2,3) -> 4点 <= 2 * 2\n    auto trimmed = trim_list({10, 11, 12, 15, 20, 21, 25, 30}, 0.2);\n    std::cout << \"vc_sz=\" << vc.size() << \" trimmed_sz=\" << trimmed.size() << '\\n';\n    return 0;\n}",
          "expected": "vc_sz=4 trimmed_sz=4"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 35 章避坑总结",
      "lead": "设计近似算法两个经典陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "APPROX-VERTEX-COVER 中错写「贪心每次选度数最大的点」以为也能 2-近似",
          "body": "只挑最大度数顶点看着聪明，实际上在精心构造的二分星形图上它的近似比会恶化到 <code>Θ(lg n)</code>，远远不如随便选匹配边两端的 <code>2-近似</code> 稳定！"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "不满足三角不等式的一般权图 TSP 不存在任何常数近似算法（除非 P = NP）！",
          "body": "CLRS 定理 35.3 证明：若没有三角不等式约束（比如允许放极大惩罚边模拟无边），任意常数倍 TSP 近似器都能用来判定哈密顿回路，因此只有满足三角不等式的 Metric TSP 才能用 MST+前序走 2-近似（或 Christofides 1.5-近似）。"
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
      "id": "clrs-ch35-q1",
      "type": "chooser",
      "title": "CLRS 35.1 `APPROX-VERTEX-COVER` 能严格保证 2-近似比，是因为所挑出来的边集合本身构成了图中的一个什么结构？",
      "options": [
        "一棵生成树",
        "极大匹配（两两无公共顶点的独立边集 M，任何合法覆盖 C* 必须至少包含每条匹配边的 1 个端点，即 |C*| >= |M|）",
        "最大流",
        "欧拉回路"
      ],
      "answer": 1,
      "explanation": "由于选中各边互相不交，最优覆盖集无法用同一个顶点去白嫖两条选中边，从而铁定立住下界 |C*| >= |C| / 2。"
    },
    {
      "id": "clrs-ch35-q2",
      "type": "chooser",
      "title": "反而直觉上「每步贪心挑当前度数最大的顶点加入覆盖并删掉关联边」这个看似更聪明的策略，最坏近似比是多少？",
      "options": [
        "仍然是 2",
        "Θ(lg V)（与集合覆盖的贪心同阶，在特定图上远差于 2）",
        "1.5",
        "O(1)"
      ],
      "answer": 1,
      "explanation": "这是近似算法史上最著名的反直觉现象之一（CLRS 35.1-3）。"
    },
    {
      "id": "clrs-ch35-q3",
      "type": "chooser",
      "title": "满足三角不等式的 Metric TSP（旅行商问题），CLRS 35.2 给出的 2-近似算法先把原完全图求什么结构，再做前序遍历（跳过重复点）？",
      "options": [
        "最短路树",
        "最小生成树 MST（因为最优哈密顿回路删去一条边就是生成树，故 cost(MST) <= cost(TSP*)，而全树前序走一圈加绕行总长 <= 2·cost(MST) <= 2·cost(TSP*)！）",
        "强连通分量",
        "最大匹配"
      ],
      "answer": 1,
      "explanation": "由三角不等式保证跳过已访问节点走弦边时路径只会更短不会变长。"
    },
    {
      "id": "clrs-ch35-q4",
      "type": "chooser",
      "title": "「完全多项式时间近似方案」（FPTAS）如子集和问题修剪算法，相比普通 PTAS（多项式时间近似方案）在时间复杂度上更严格地要求对 `1 / ε` 也是？",
      "options": [
        "指数级",
        "多项式级（例如 O(n^3 / ε) 而非 O(n^{1/ε})）",
        "常数",
        "只要求对 n 多项式"
      ],
      "answer": 1,
      "explanation": "当 ε=0.01 时，n^{100}（普通 PTAS）依然跑不动，而多项式依赖 1/ε 的 FPTAS 在实用精度下也能飞速跑完！"
    },
    {
      "id": "clrs-ch35-f1",
      "type": "fill",
      "title": "贪心算法解一般集合覆盖（Set Cover）问题的理论近似比是 H(max|S|) = ____(ln n) 量级，且被证明难以进一步缩减",
      "code": "// Greedy Set-Cover approximation ratio: H_d <= ln n + ____",
      "blanks": [
        {
          "answer": "O",
          "accepts": [
            "O",
            "1",
            "ln n"
          ]
        }
      ],
      "explanation": "每次挑选覆盖最多尚未被覆盖元素的子集，是能达到的理论紧确近似阶 ln n。"
    },
    {
      "id": "clrs-ch35-f2",
      "type": "fill",
      "title": "把 Metric TSP 从 2-近似进一步改进到 1.5-近似的著名算法（MST 奇度点最小权完美匹配 + 欧拉回路）叫 ____ 算法",
      "code": "// 1.5-approximation for Metric TSP: ____ algorithm",
      "blanks": [
        {
          "answer": "Christofides",
          "accepts": [
            "Christofides",
            "christofides"
          ]
        }
      ],
      "explanation": "Christofides (1976) 用奇度顶点匹配代替整棵树双倍边，将上界降到 1.5·OPT。"
    },
    {
      "id": "clrs-ch35-f3",
      "type": "fill",
      "title": "如果不允许前提假设满足 ____ 不等式，一般图上的 TSP 问题在 P!=NP 下不存在任何常数因子多项式近似算法",
      "code": "// Without the ____ inequality, no constant-factor approximation exists for TSP",
      "blanks": [
        {
          "answer": "三角",
          "accepts": [
            "三角",
            "triangle",
            "Triangle"
          ]
        }
      ],
      "explanation": "三角不等式保证了绕近路捷径代价不高于两步之和。"
    },
    {
      "id": "clrs-ch35-c1",
      "type": "code",
      "title": "实现满足三角不等式的 2-近似 Metric TSP（MST + 前序绕行）",
      "desc": "给定完全无向图的对称非负距离矩阵 <code>dist[n][n]</code>（n >= 2，满足三角不等式），实现 <code>long long approx_tsp_2(const std::vector&lt;std::vector&lt;long long&gt;&gt;&amp; dist)</code>：从顶点 0 出发构建 Prim MST，按 MST 前序遍历序列（从 0 出发依次记录各首次到达顶点，末尾回到 0）计算总巡回路径长度并返回。",
      "starterCode": "#include <vector>\n\nlong long approx_tsp_2(const std::vector<std::vector<long long>>& dist) {\n    return 0;\n}",
      "solution": "#include <limits>\n#include <vector>\n\nlong long approx_tsp_2(const std::vector<std::vector<long long>>& dist) {\n    int n = static_cast<int>(dist.size());\n    std::vector<long long> key(n, std::numeric_limits<long long>::max());\n    std::vector<int> parent(n, -1);\n    std::vector<bool> used(n, false);\n    key[0] = 0;\n    for (int step = 0; step < n; ++step) {\n        int u = -1;\n        for (int i = 0; i < n; ++i) {\n            if (!used[i] && (u == -1 || key[i] < key[u])) u = i;\n        }\n        used[u] = true;\n        for (int v = 0; v < n; ++v) {\n            if (!used[v] && dist[u][v] < key[v]) {\n                key[v] = dist[u][v];\n                parent[v] = u;\n            }\n        }\n    }\n    std::vector<std::vector<int>> tree(n);\n    for (int v = 1; v < n; ++v) if (parent[v] != -1) tree[parent[v]].push_back(v);\n    std::vector<int> tour;\n    tour.reserve(n);\n    auto dfs = [&](auto& self, int u) -> void {\n        tour.push_back(u);\n        for (int v : tree[u]) self(self, v);\n    };\n    dfs(dfs, 0);\n    long long total = 0;\n    for (int i = 0; i < n; ++i) total += dist[tour[i]][tour[(i + 1) % n]];\n    return total;\n}",
      "harness": "#include <iostream>\nint main() {\n    // 4个点组成的正方形(边长10，对角线14，满足三角不等式)，最优TSP=40，2-近似必 <= 80\n    std::vector<std::vector<long long>> d{\n        {0, 10, 14, 10},\n        {10, 0, 10, 14},\n        {14, 10, 0, 10},\n        {10, 14, 10, 0}\n    };\n    long long len = approx_tsp_2(d);\n    std::cout << (len >= 40 && len <= 80 ? \"@@CASE_PASS:0:2approx_bound\" : \"@@CASE_FAIL:0:40..80|\" + std::to_string(len)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "正方形 4 点 Metric TSP 输出严格落在 [OPT, 2*OPT] = [40, 80] 区间"
      ],
      "explanation": "Prim O(V²) 建树 + DFS 前序收集走环，严格保证 <= 2 * OPT。"
    },
    {
      "id": "clrs-ch35-c2",
      "type": "code",
      "title": "实现 CLRS 35.5 子集和问题 FPTAS (1 - ε) 近似求解器",
      "desc": "实现 <code>long long approx_subset_sum(const std::vector&lt;long long&gt;&amp; nums, long long target, double eps)</code>：使用 CLRS 35.5 的合并有序表 + <code>TRIM(delta = eps / (2.0 * n))</code> + 剔除大于 <code>target</code> 元素，返回不超过 <code>target</code> 的最大近似子集和（确保落在 <code>[(1 - eps) * OPT, OPT]</code> 内）。",
      "starterCode": "#include <vector>\n\nlong long approx_subset_sum(const std::vector<long long>& nums, long long target, double eps) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nlong long approx_subset_sum(const std::vector<long long>& nums, long long target, double eps) {\n    if (nums.empty()) return 0;\n    double delta = eps / (2.0 * static_cast<double>(nums.size()));\n    std::vector<long long> L{0};\n    for (long long x : nums) {\n        if (x > target) continue;\n        std::vector<long long> merged;\n        merged.reserve(L.size() * 2);\n        size_t i = 0, j = 0;\n        while (i < L.size() || j < L.size()) {\n            long long val;\n            if (j >= L.size() || (i < L.size() && L[i] <= L[j] + x)) val = L[i++];\n            else val = L[j++] + x;\n            if (val > target) continue;\n            if (merged.empty() || val != merged.back()) merged.push_back(val);\n        }\n        std::vector<long long> trimmed;\n        trimmed.reserve(merged.size());\n        trimmed.push_back(merged[0]);\n        long long last = merged[0];\n        for (size_t k = 1; k < merged.size(); ++k) {\n            if (static_cast<double>(merged[k]) > static_cast<double>(last) * (1.0 + delta)) {\n                trimmed.push_back(merged[k]);\n                last = merged[k];\n            }\n        }\n        L.swap(trimmed);\n    }\n    return L.back();\n}",
      "harness": "#include <iostream>\nint main() {\n    // CLRS 35.5 示例风格: {104, 102, 201, 101}, target=308 -> 精确最优 307 (104+102+101)\n    long long r0 = approx_subset_sum({104, 102, 201, 101}, 308, 0.40);\n    bool ok0 = (r0 <= 308 && static_cast<double>(r0) >= 307.0 * 0.60);\n    // 较紧精度 eps = 0.05 -> 必得 >= 0.95*1000 = 950\n    long long r1 = approx_subset_sum({200, 310, 490, 505, 195}, 1000, 0.05); // 505+490=995 或 310+490+200=1000\n    bool ok1 = (r1 >= 950 && r1 <= 1000);\n    std::cout << (ok0 && ok1 ? \"@@CASE_PASS:0:fptas_ok\" : \"@@CASE_FAIL:0:fptas|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 35.5 修剪 FPTAS 在不同 ε 精度界内精确输出"
      ],
      "explanation": "修剪把可能呈指数增长的 2^n 子集和总数压成了 O(n ln(target) / eps) 级多项式表长，收官整部《算法导论》！"
    }
  ]
};
