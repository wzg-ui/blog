window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch23",
  "chapterNum": "CLRS · 第 23 章",
  "title": "最小生成树（切割定理、Kruskal 与 Prim）",
  "prev": {
    "dir": "ch22",
    "label": "第 22 章 · 基本图算法"
  },
  "next": {
    "dir": "ch24",
    "label": "第 24 章 · 单源最短路径"
  },
  "sections": [
    {
      "id": "mst-cut-kruskal-prim",
      "title": "安全边切割定理与 Kruskal / Prim 复杂度对比",
      "lead": "稀疏图用 Kruskal O(E lg E)；稠密图（E ≈ V²）用不带堆的邻接矩阵 Prim O(V²) 甚至比堆优化更快！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch23_mst.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <numeric>\n#include <vector>\n\nstruct Edge { int u, v, w; };\n\nlong long kruskal_mst(int n, std::vector<Edge> edges) {\n    std::sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) { return a.w < b.w; });\n    std::vector<int> fa(n);\n    std::iota(fa.begin(), fa.end(), 0);\n    auto find = [&](auto& self, int x) -> int { return fa[x] == x ? x : (fa[x] = self(self, fa[x])); };\n    long long cost = 0;\n    int taken = 0;\n    for (const auto& e : edges) {\n        int ru = find(find, e.u), rv = find(find, e.v);\n        if (ru != rv) {\n            fa[ru] = rv;\n            cost += e.w;\n            if (++taken == n - 1) break;\n        }\n    }\n    return taken == n - 1 ? cost : -1;\n}\n\nint main() {\n    long long mst = kruskal_mst(4, {{0,1,1},{0,2,4},{1,2,2},{1,3,5},{2,3,3}});\n    std::cout << \"mst_weight=\" << mst << '\\n'; // 1+2+3=6\n    return 0;\n}",
          "expected": "mst_weight=6"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 23 章避坑总结",
      "lead": "最小生成树工程常见错误。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "图不连通时直接把部分累加边权当作完整 MST 返回",
          "body": "当整个无向图存在多个连通分量时，Kruskal / Prim 只会选出生成森林而边数 <code>taken &lt; n - 1</code>！工程上务必校验 <code>taken == n - 1</code> 判连通。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "把最小生成树与最短路径树混为一谈",
          "body": "Prim 和 Dijkstra 长得极像，但 Prim 堆里存的是「节点到<strong>当前生成树集合</strong>的单条边最小权 <code>w(u, v)</code>」，而 Dijkstra 存的是「到<strong>固定源点 s</strong> 的累计路径距离 <code>d[u] + w(u, v)</code>」！"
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
      "id": "clrs-ch23-q1",
      "type": "chooser",
      "title": "CLRS 定理 23.1：设 A 是某棵 MST 的子集，(S, V-S) 是尊重 A 的任意切割，则横跨该切割的所有边中具有最小权重的轻量级边一定是？",
      "options": [
        "必须从源点出发的边",
        "对 A 来说安全的边（将其加入 A 后仍是某棵最小生成树的子集）",
        "一定是全局最小边",
        "非树边"
      ],
      "answer": 1,
      "explanation": "即使同一权重有多条轻量级边，借助环路置换论证（若原 MST 用另一条横跨边 e'，换成本边权不增）可知任选其一都安全！"
    },
    {
      "id": "clrs-ch23-q2",
      "type": "chooser",
      "title": "当给定一张完全图（稠密图 E = Θ(V²)）且所有边权互异时，哪种 MST 算法实现能做到绝对最优的 O(V²)（无需 O(V² lg V)）？",
      "options": [
        "排序全部边的 Kruskal",
        "不用优先队列、每轮 O(V) 扫描 min_dist 数组找最小未入树顶点的朴素数组版 Prim",
        "Bellman-Ford",
        "Floyd"
      ],
      "answer": 1,
      "explanation": "V 轮扫描各 O(V) 更新总计 Θ(V²)，比对 E = V² 条边排序 O(V² lg V) 快了一个 log 因子！"
    },
    {
      "id": "clrs-ch23-q3",
      "type": "chooser",
      "title": "如果把无向连通图中的所有边权同时全部加上同一个正常数 C（如 +100），这会改变这幅图的最小生成树集合吗？",
      "options": [
        "会彻底改变MST（倾向于少边的路径）",
        "绝对不会改变！因为任何一棵生成树都恰好包含 (V - 1) 条边，所有生成树总权均严格同增 (V - 1)·C",
        "仅当所有边权为正才不变",
        "不一定"
      ],
      "answer": 1,
      "explanation": "这是 MST 区别于最短路径的关键性质（最短路径边数不等，全加 C 会倾向于跳数更少的路径；但所有生成树边数恒为 V-1）。"
    },
    {
      "id": "clrs-ch23-q4",
      "type": "chooser",
      "title": "若一副连通图的所有边权重两两互不相同，则它的最小生成树？",
      "options": [
        "仍有多种可能",
        "必定全局唯一（由切割性质每次轻量级边唯一推出）",
        "可能不存在",
        "跟节点编号有关"
      ],
      "answer": 1,
      "explanation": "反证或利用红/蓝染色及切割轻量级边唯一性，可立即证明边权全互异时 MST 唯一。"
    },
    {
      "id": "clrs-ch23-f1",
      "type": "fill",
      "title": "对于有 V 个顶点的连通图，任意一棵最小生成树必然恰好由 ____ 条边组成",
      "code": "// Every spanning tree on V vertices has exact ____ edges",
      "blanks": [
        {
          "answer": "V - 1",
          "accepts": [
            "V - 1",
            "V-1",
            "n - 1",
            "n-1"
          ]
        }
      ],
      "explanation": "无环连通图必为树，边数精确为点数减一。"
    },
    {
      "id": "clrs-ch23-f2",
      "type": "fill",
      "title": "Kruskal 算法判别一条候选边 (u, v) 是否与已选森林构成环时，使用的高效数据结构是 ____",
      "code": "// Kruskal cycle check uses ____ (Disjoint-Set)",
      "blanks": [
        {
          "answer": "并查集",
          "accepts": [
            "并查集",
            "DSU",
            "Union-Find"
          ]
        }
      ],
      "explanation": "若 find(u) == find(v) 则舍弃该边，否则合并。"
    },
    {
      "id": "clrs-ch23-f3",
      "type": "fill",
      "title": "在非负甚至包含负边权的无向图上，Kruskal 与 Prim 能否正确求出最小生成树？填 能 或 不能",
      "code": "// Do Kruskal and Prim work with negative edge weights? ____",
      "blanks": [
        {
          "answer": "能",
          "accepts": [
            "能",
            "可以",
            "yes",
            "Yes"
          ]
        }
      ],
      "explanation": "不同于 Dijkstra 惧怕负权边（负权会让后续扩展缩短距离），MST 的贪心切割定理只关心边之间的相对大小排序，正负权皆完美适用！"
    },
    {
      "id": "clrs-ch23-c1",
      "type": "code",
      "title": "实现 Prim 最小生成树（O(V²) 稠密版与 O(E lg V) 堆版皆可，需判不连通）",
      "desc": "实现 <code>long long prim_mst(int n, const std::vector&lt;std::tuple&lt;int, int, int&gt;&gt;&amp; edges)</code>（节点 0..n-1，无向边可能含负权、重边或自环）：从 0 号节点出发用 Prim 算法求最小生成树总权值；若原图不连通返回 <code>-1</code>（单点 n=1 返回 0）。",
      "starterCode": "#include <tuple>\n#include <vector>\n\nlong long prim_mst(int n, const std::vector<std::tuple<int, int, int>>& edges) {\n    return 0;\n}",
      "solution": "#include <functional>\n#include <queue>\n#include <tuple>\n#include <utility>\n#include <vector>\n\nlong long prim_mst(int n, const std::vector<std::tuple<int, int, int>>& edges) {\n    if (n <= 1) return 0;\n    std::vector<std::vector<std::pair<int, int>>> g(n);\n    for (auto [u, v, w] : edges) {\n        if (u != v) {\n            g[u].push_back({v, w});\n            g[v].push_back({u, w});\n        }\n    }\n    using P = std::pair<int, int>;\n    std::priority_queue<P, std::vector<P>, std::greater<P>> pq;\n    std::vector<bool> vis(n, false);\n    pq.push({0, 0});\n    long long total = 0;\n    int taken = 0;\n    while (!pq.empty() && taken < n) {\n        auto [w, u] = pq.top(); pq.pop();\n        if (vis[u]) continue;\n        vis[u] = true;\n        total += w;\n        ++taken;\n        for (auto [v, ew] : g[u]) {\n            if (!vis[v]) pq.push({ew, v});\n        }\n    }\n    return taken == n ? total : -1;\n}",
      "harness": "#include <iostream>\nint main() {\n    long long r0 = prim_mst(4, {{0,1,1},{0,2,4},{1,2,-2},{1,3,5},{2,3,3}}); // 1 + (-2) + 3 = 2\n    long long r1 = prim_mst(4, {{0,1,2},{2,3,5}}); // 不连通 -> -1\n    std::cout << (r0 == 2 ? \"@@CASE_PASS:0:2\" : \"@@CASE_FAIL:0:2|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == -1 ? \"@@CASE_PASS:1:-1\" : \"@@CASE_FAIL:1:-1|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "含负边权无向图 Prim MST -> 2",
        "不连通图 -> -1"
      ],
      "explanation": "注意 Prim 支持负权边且必须以 vis[u] 防懒删除过期条目重复累加，且总计 taken == n 才代表全连通。"
    },
    {
      "id": "clrs-ch23-c2",
      "type": "code",
      "title": "判断最小生成树是否唯一（CLRS 思考题 23-1 思想）",
      "desc": "给定无向连通图（<code>n</code> 点及带权边 <code>edges</code>），利用 Kruskal 思想：对边按权值排序后分组处理同一权值的边集合（统计当前可用但两端不在同连通块里的候选边数 vs 实际成功合并数，若有冲突但权值相同导致两条可替换？更直观等价且严格的算法：先求出一棵 MST 边集 <code>chosen</code> 及总权 <code>w0</code>，随后枚举删掉 <code>chosen</code> 中的每一条边并重新运行 Kruskal，若能找到另一棵总权仍等于 <code>w0</code> 的生成树即不唯一！）。实现 <code>bool is_mst_unique(int n, const std::vector&lt;std::tuple&lt;int, int, int&gt;&gt;&amp; edges)</code>（保证原图连通且 n >= 2）。",
      "starterCode": "#include <tuple>\n#include <vector>\n\nbool is_mst_unique(int n, const std::vector<std::tuple<int, int, int>>& edges) {\n    return true;\n}",
      "solution": "#include <algorithm>\n#include <numeric>\n#include <tuple>\n#include <vector>\n\nbool is_mst_unique(int n, const std::vector<std::tuple<int, int, int>>& edges) {\n    struct E { int u, v, w; size_t id; };\n    std::vector<E> es;\n    for (size_t i = 0; i < edges.size(); ++i) {\n        auto [u, v, w] = edges[i];\n        es.push_back({u, v, w, i});\n    }\n    std::sort(es.begin(), es.end(), [](const E& a, const E& b) { return a.w < b.w; });\n\n    auto run_kruskal = [&](int skip_idx, std::vector<size_t>* out_ids) -> long long {\n        std::vector<int> fa(n);\n        std::iota(fa.begin(), fa.end(), 0);\n        auto find = [&](auto& self, int x) -> int { return fa[x] == x ? x : (fa[x] = self(self, fa[x])); };\n        long long cost = 0;\n        int taken = 0;\n        for (int i = 0; i < static_cast<int>(es.size()); ++i) {\n            if (i == skip_idx) continue;\n            int ru = find(find, es[i].u), rv = find(find, es[i].v);\n            if (ru != rv) {\n                fa[ru] = rv;\n                cost += es[i].w;\n                ++taken;\n                if (out_ids) out_ids->push_back(static_cast<size_t>(i));\n            }\n        }\n        return taken == n - 1 ? cost : -1;\n    };\n\n    std::vector<size_t> chosen;\n    long long best = run_kruskal(-1, &chosen);\n    for (size_t idx : chosen) {\n        if (run_kruskal(static_cast<int>(idx), nullptr) == best) return false;\n    }\n    return true;\n}",
      "harness": "#include <iostream>\nint main() {\n    bool u0 = !is_mst_unique(3, {{0,1,2},{1,2,2},{0,2,2}}); // 等边三角形 -> 3棵MST，不唯一\n    bool u1 = is_mst_unique(3, {{0,1,1},{1,2,2},{0,2,5}});  // 1+2=3 唯一\n    std::cout << (u0 ? \"@@CASE_PASS:0:not_unique\" : \"@@CASE_FAIL:0:false|true\") << \"\\n\";\n    std::cout << (u1 ? \"@@CASE_PASS:1:unique\" : \"@@CASE_FAIL:1:true|false\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "等权三元环不唯一 -> false",
        "唯一最小生成树 -> true"
      ],
      "explanation": "任意一棵替代树（次小生成树）总权与第一棵相同，就等价于 MST 不唯一；通过逐一屏蔽原 MST 的 V-1 条边即可严格判定。"
    }
  ]
};
