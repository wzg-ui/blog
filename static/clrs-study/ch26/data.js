window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch26",
  "chapterNum": "CLRS · 第 26 章",
  "title": "最大流（最大流最小割定理、Edmonds-Karp 与 Dinic）",
  "prev": {
    "dir": "ch25",
    "label": "第 25 章 · 所有结点对的最短路径"
  },
  "next": {
    "dir": "ch27",
    "label": "第 27 章 · 多线程算法（Part VII）"
  },
  "sections": [
    {
      "id": "maxflow-mincut",
      "title": "残存网络反向边、Edmonds-Karp 与 Dinic",
      "lead": "加一条正向边 c(u, v) 时同步在相邻序号插入一条初值容量为 0 的反向边 c_rev(v, u)（边索引互为 e^1）：流走 delta，则正向减 delta、反向加 delta，供后续增广路退流重分配！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch26_edmonds_karp_dinic.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <limits>\n#include <queue>\n#include <vector>\n\nclass MaxFlowDinic {\n    struct Edge { int to, rev; long long cap; };\n    std::vector<std::vector<Edge>> g_;\n    std::vector<int> level_, ptr_;\n\n    bool bfs(int s, int t) {\n        std::fill(level_.begin(), level_.end(), -1);\n        level_[s] = 0;\n        std::queue<int> q;\n        q.push(s);\n        while (!q.empty()) {\n            int u = q.front(); q.pop();\n            for (const auto& e : g_[u]) {\n                if (e.cap > 0 && level_[e.to] == -1) {\n                    level_[e.to] = level_[u] + 1;\n                    q.push(e.to);\n                }\n            }\n        }\n        return level_[t] != -1;\n    }\n\n    long long dfs(int u, int t, long long pushed) {\n        if (pushed == 0 || u == t) return pushed;\n        for (int& cid = ptr_[u]; cid < static_cast<int>(g_[u].size()); ++cid) {\n            auto& e = g_[u][cid];\n            if (e.cap == 0 || level_[e.to] != level_[u] + 1) continue;\n            long long tr = dfs(e.to, t, std::min(pushed, e.cap));\n            if (tr == 0) continue;\n            e.cap -= tr;\n            g_[e.to][e.rev].cap += tr;\n            return tr;\n        }\n        return 0;\n    }\npublic:\n    explicit MaxFlowDinic(int n) : g_(n), level_(n), ptr_(n) {}\n    void add_edge(int u, int v, long long cap) {\n        g_[u].push_back({v, static_cast<int>(g_[v].size()), cap});\n        g_[v].push_back({u, static_cast<int>(g_[u].size()) - 1, 0});\n    }\n    long long max_flow(int s, int t) {\n        long long flow = 0;\n        while (bfs(s, t)) {\n            std::fill(ptr_.begin(), ptr_.end(), 0);\n            while (long long pushed = dfs(s, t, std::numeric_limits<long long>::max())) {\n                flow += pushed;\n            }\n        }\n        return flow;\n    }\n};\n\nint main() {\n    // CLRS 图 26-1 经典 6 节点网络 (s=0, t=5) -> 最大流 23\n    MaxFlowDinic mf(6);\n    mf.add_edge(0,1,16); mf.add_edge(0,2,13);\n    mf.add_edge(1,2,10); mf.add_edge(2,1,4);\n    mf.add_edge(1,3,12); mf.add_edge(3,2,9);\n    mf.add_edge(2,4,14); mf.add_edge(4,3,7);\n    mf.add_edge(3,5,20); mf.add_edge(4,5,4);\n    std::cout << \"CLRS_max_flow=\" << mf.max_flow(0, 5) << '\\n';\n    return 0;\n}",
          "expected": "CLRS_max_flow=23"
        },
        {
          "type": "stepAnim",
          "id": "anim-clrs-maxflow",
          "title": "残存网络反向「反悔边」突破贪心局部死胡同演示",
          "sub": "观察为什么 s->1->2->t 跑完 10 流量堵死中间边后，必须靠反向边 2->1 才能把总流拉满到 20",
          "scenarios": [
            {
              "label": "经典 4 节点钻石反悔图",
              "code": [
                "边: s->1(10), s->2(10), 1->2(1), 1->t(10), 2->t(10)",
                "但若错先走 s->1->2->t 推送了 1(假定中间容量为10):",
                "第1步误选路径: s->1(10)->2(10)->t(10) 送出 10 流量",
                "残存网络现反向边: 2->1 出现容量 10!",
                "第2步走 s->2 -> [反向边 2->1] -> 1->t 再送 10 -> 总流 20!"
              ],
              "steps": [
                {
                  "hl": [
                    3
                  ],
                  "desc": "假设第一步不幸先走了跨桥边 1->2：s->1->2->t 推送 10，表面看 s->1 和 2->t 都满载了，似乎没路了。",
                  "slots": [
                    {
                      "name": "Path 1",
                      "state": "is-mut",
                      "badge": "Flow = 10",
                      "val": "s->1->2->t (+10)",
                      "note": "s->1 残余0, 2->t 残余0"
                    }
                  ]
                },
                {
                  "hl": [
                    4
                  ],
                  "desc": "因为推送正向 1->2 (+10)，残存网络自动生成了对称反向反悔边 2->1（残存容量 +10）！",
                  "slots": [
                    {
                      "name": "残存反悔边 2->1",
                      "state": "is-borrowed",
                      "badge": "rev cap = 10",
                      "val": "允许撤回原 1->2 的流",
                      "note": "不增减任何边真实流入总量"
                    }
                  ]
                },
                {
                  "hl": [
                    5
                  ],
                  "desc": "第 2 条增广路沿着 s -> 2 -> 1 -> t 推送 10：实质上把 1->2 的流量完全抵消归零，等效拆分成两条直路 s->1->t(10) 和 s->2->t(10)，总流到达极限 20！",
                  "slots": [
                    {
                      "name": "最终最小割 (S={s})",
                      "state": "is-ok",
                      "badge": "MaxFlow = MinCut = 20",
                      "val": "10 + 10 = 20",
                      "note": "彻底消除人工选路依赖"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 26 章避坑总结",
      "lead": "写网络流最致命的 2 个 bug。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "Dinic 算法忘记加「当前弧优化」（ptr_[u]++），退化成指数/极慢复杂度",
          "body": "每次 DFS 若从 <code>g[u][0]</code> 从头扫描已经榨干的废边，在大图上会卡死超时！使用引用迭代 <code>for (int&amp; cid = ptr_[u]; cid &lt; size; ++cid)</code> 保证本轮分层内废弃边不再重复看第二眼。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "建无向流图时错把反向边容量当 0，或有向边反向初始容量设成正数",
          "body": "有向边 <code>u -> v</code> 容量为 <code>c</code> 时反向残存 <code>v -> u</code> 初值必为 <code>0</code>；无向双通边才是双向各初值 <code>c</code>。"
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
      "id": "clrs-ch26-q1",
      "type": "chooser",
      "title": "在网络流算法的残存网络中，每当沿着边 `(u, v)` 成功增广推送了 `delta` 流量后，对称反向边 `(v, u)` 的残存容量应该？",
      "options": [
        "减去 delta",
        "加上 delta（表示最多允许将来退回那么多已发出的流量重新走别的岔路）",
        "保持为 0",
        "设为无穷大"
      ],
      "answer": 1,
      "explanation": "反向边增量使算法具备可撤销/改道能力，进而保证无论起初怎么找增广路都不会陷入局部次优解。"
    },
    {
      "id": "clrs-ch26-q2",
      "type": "chooser",
      "title": "CLRS 定理 26.6（最大流最小割定理）指出以下三个陈述互为充要条件，不包含哪一项？",
      "options": [
        "流 f 是网络中的全局最大流",
        "当前残存网络 G_f 中不存在任何从 s 到 t 的增广路径",
        "网络中所有边全部满载（剩余容量为 0）",
        "存在某个割 (S, T) 使得该割的正向容量恰好等于流的值 |f|"
      ],
      "answer": 2,
      "explanation": "达到最大流时只要求「最小割」上的正向跨越边满载、反向跨越边流量为 0，网络里其余非瓶颈边完全可以有富余！"
    },
    {
      "id": "clrs-ch26-q3",
      "type": "chooser",
      "title": "Edmonds-Karp 算法如何避免普通 Ford-Fulkerson 在某些整数甚至无理数容量网络上的慢增广/死循环缺陷？",
      "options": [
        "随机选路",
        "强制每次都用 BFS 寻找包含最少边数（最短跳数）的增广路径，将复杂度严格封顶为 O(V · E²)",
        "按容量从大到小选",
        "用 Dijkstra 找最长路"
      ],
      "answer": 1,
      "explanation": "最短路长度 d(s, v) 在残存网络演变下严格单调不减，每条边最多成为瓶颈边 V/2 次，共至多 O(VE) 轮增广。"
    },
    {
      "id": "clrs-ch26-q4",
      "type": "chooser",
      "title": "求二分图（左集合 L，右集合 R）的最大基数匹配时，利用最大流建图的经典方法下，所有中间边及源汇连边的容量应设为多少？",
      "options": [
        "左到右无穷大，源汇为 1",
        "全部单位容量 1，Dinic 跑二分图匹配可达到 O(E * sqrt(V)) 极速！",
        "设为度数",
        "设为 2"
      ],
      "answer": 1,
      "explanation": "每条边容量为 1 且由整数流定理保证必定产生 0/1 离散匹配方案，Dinic 解决单位容量网络有理论 √V 加速界！"
    },
    {
      "id": "clrs-ch26-f1",
      "type": "fill",
      "title": "最大流结束（残存网络无增广路）时，令 S = 残存网络中仍可从源点 s 到达的顶点集合，则 (S, V - S) 即是一个全局 ____ 割",
      "code": "// Reachable set S in final G_f forms a global ____ cut",
      "blanks": [
        {
          "answer": "最小",
          "accepts": [
            "最小",
            "minimum",
            "min"
          ]
        }
      ],
      "explanation": "该构造法可直接线性 O(V+E) 恢复出真实最小割边集。"
    },
    {
      "id": "clrs-ch26-f2",
      "type": "fill",
      "title": "Dinic 算法每轮分层图内一次同时推进多条增广路并靠 ____ 优化跳过已榨干的边指针",
      "code": "// Dinic critical optimization: ____ arc optimization (ptr_[u])",
      "blanks": [
        {
          "answer": "当前弧",
          "accepts": [
            "当前弧",
            "current",
            "Current"
          ]
        }
      ],
      "explanation": "当前弧优化把每轮阻塞流阶段总复杂度压在 O(VE) 内。"
    },
    {
      "id": "clrs-ch26-f3",
      "type": "fill",
      "title": "除了增广路径派（Ford-Fulkerson / EK / Dinic），CLRS 26.4–26.5 还介绍了把流像水往低处推的预流 ____ 重贴标签算法",
      "code": "// Push-____ (预流推进/重贴标签) algorithm",
      "blanks": [
        {
          "answer": "Relabel",
          "accepts": [
            "Relabel",
            "relabel",
            "推送",
            "推拉"
          ]
        }
      ],
      "explanation": "Push-Relabel / HLPP 在稠密大图和工程实际中经常击败 Dinic。"
    },
    {
      "id": "clrs-ch26-c1",
      "type": "code",
      "title": "利用最大流求解二分图最大匹配（CLRS 26.3）",
      "desc": "给定左部 <code>L</code> 个点（0..L-1）与右部 <code>R</code> 个点（0..R-1）及跨部候选边列表 <code>pairs</code>，实现 <code>int max_bipartite_match(int L, int R, const std::vector&lt;std::pair&lt;int, int&gt;&gt;&amp; pairs)</code>（内部构建超级源 <code>s</code>、超级汇 <code>t</code> 跑 Dinic/EK 求最大匹配数）。",
      "starterCode": "#include <utility>\n#include <vector>\n\nint max_bipartite_match(int L, int R, const std::vector<std::pair<int, int>>& pairs) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <queue>\n#include <utility>\n#include <vector>\n\nint max_bipartite_match(int L, int R, const std::vector<std::pair<int, int>>& pairs) {\n    int S = L + R, T = L + R + 1, N = T + 1;\n    struct Edge { int to, rev, cap; };\n    std::vector<std::vector<Edge>> g(N);\n    auto add = [&](int u, int v, int c) {\n        g[u].push_back({v, static_cast<int>(g[v].size()), c});\n        g[v].push_back({u, static_cast<int>(g[u].size()) - 1, 0});\n    };\n    for (int i = 0; i < L; ++i) add(S, i, 1);\n    for (int j = 0; j < R; ++j) add(L + j, T, 1);\n    for (auto [u, v] : pairs) add(u, L + v, 1);\n\n    std::vector<int> lvl(N), ptr(N);\n    auto bfs = [&]() {\n        std::fill(lvl.begin(), lvl.end(), -1);\n        lvl[S] = 0;\n        std::queue<int> q; q.push(S);\n        while (!q.empty()) {\n            int u = q.front(); q.pop();\n            for (const auto& e : g[u]) if (e.cap > 0 && lvl[e.to] == -1) {\n                lvl[e.to] = lvl[u] + 1; q.push(e.to);\n            }\n        }\n        return lvl[T] != -1;\n    };\n    auto dfs = [&](auto& self, int u, int pushed) -> int {\n        if (u == T || pushed == 0) return pushed;\n        for (int& cid = ptr[u]; cid < static_cast<int>(g[u].size()); ++cid) {\n            auto& e = g[u][cid];\n            if (e.cap == 0 || lvl[e.to] != lvl[u] + 1) continue;\n            int tr = self(self, e.to, std::min(pushed, e.cap));\n            if (tr > 0) {\n                e.cap -= tr; g[e.to][e.rev].cap += tr; return tr;\n            }\n        }\n        return 0;\n    };\n    int flow = 0;\n    while (bfs()) {\n        std::fill(ptr.begin(), ptr.end(), 0);\n        while (int f = dfs(dfs, S, 1)) flow += f;\n    }\n    return flow;\n}",
      "harness": "#include <iostream>\nint main() {\n    // 经典匹配需要反悔边改配: (0,0),(0,1),(1,0),(2,1),(2,2) -> 3\n    int m0 = max_bipartite_match(3, 3, {{0,0},{0,1},{1,0},{2,1},{2,2}});\n    // 全指向同一右侧点 0 -> 最多 1\n    int m1 = max_bipartite_match(3, 2, {{0,0},{1,0},{2,0}});\n    std::cout << (m0 == 3 ? \"@@CASE_PASS:0:3\" : \"@@CASE_FAIL:0:3|\" + std::to_string(m0)) << \"\\n\";\n    std::cout << (m1 == 1 ? \"@@CASE_PASS:1:1\" : \"@@CASE_FAIL:1:1|\" + std::to_string(m1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "需交叉改配的 3x3 二分图最大匹配 -> 3",
        "瓶颈单点 -> 1"
      ],
      "explanation": "Dinic 跑单位容量二分图匹配比匈牙利算法理论复杂度 O(E√V) 更快且可扩展至多重匹配与带上下界匹配。"
    },
    {
      "id": "clrs-ch26-c2",
      "type": "code",
      "title": "恢复最小割容量与最小割源侧顶点集合大小（MaxFlow = MinCut 验证）",
      "desc": "给定有向容量网络（0..n-1），求 <code>s</code> 到 <code>t</code> 的最大流之后，从 <code>s</code> 在最终残存网络上做 BFS/DFS 可达顶点组成最小割的 <code>S</code> 侧。实现 <code>std::pair&lt;long long, int&gt; min_cut_flow_and_S_size(int n, int s, int t, const std::vector&lt;std::tuple&lt;int, int, int&gt;&gt;&amp; edges)</code>：返回 <code>{min_cut_cap, |S|}</code>。",
      "starterCode": "#include <tuple>\n#include <utility>\n#include <vector>\n\nstd::pair<long long, int> min_cut_flow_and_S_size(int n, int s, int t,\n    const std::vector<std::tuple<int, int, int>>& edges) {\n    return {0, 0};\n}",
      "solution": "#include <algorithm>\n#include <limits>\n#include <queue>\n#include <tuple>\n#include <utility>\n#include <vector>\n\nstd::pair<long long, int> min_cut_flow_and_S_size(int n, int s, int t,\n    const std::vector<std::tuple<int, int, int>>& edges) {\n    struct Edge { int to, rev; long long cap; };\n    std::vector<std::vector<Edge>> g(n);\n    for (auto [u, v, c] : edges) {\n        g[u].push_back({v, static_cast<int>(g[v].size()), c});\n        g[v].push_back({u, static_cast<int>(g[u].size()) - 1, 0});\n    }\n    std::vector<int> lvl(n), ptr(n);\n    auto bfs = [&]() {\n        std::fill(lvl.begin(), lvl.end(), -1);\n        lvl[s] = 0;\n        std::queue<int> q; q.push(s);\n        while (!q.empty()) {\n            int u = q.front(); q.pop();\n            for (const auto& e : g[u]) if (e.cap > 0 && lvl[e.to] == -1) {\n                lvl[e.to] = lvl[u] + 1; q.push(e.to);\n            }\n        }\n        return lvl[t] != -1;\n    };\n    auto dfs = [&](auto& self, int u, long long pushed) -> long long {\n        if (u == t || pushed == 0) return pushed;\n        for (int& cid = ptr[u]; cid < static_cast<int>(g[u].size()); ++cid) {\n            auto& e = g[u][cid];\n            if (e.cap == 0 || lvl[e.to] != lvl[u] + 1) continue;\n            long long tr = self(self, e.to, std::min(pushed, e.cap));\n            if (tr > 0) { e.cap -= tr; g[e.to][e.rev].cap += tr; return tr; }\n        }\n        return 0;\n    };\n    long long flow = 0;\n    while (bfs()) {\n        std::fill(ptr.begin(), ptr.end(), 0);\n        while (long long f = dfs(dfs, s, std::numeric_limits<long long>::max())) flow += f;\n    }\n    // 此时最后一次 bfs() 刚好把最终残存网络从 s 可达的点标记出 lvl[u] != -1！\n    int s_cnt = 0;\n    for (int i = 0; i < n; ++i) if (lvl[i] != -1) ++s_cnt;\n    return {flow, s_cnt};\n}",
      "harness": "#include <iostream>\nint main() {\n    // 0->1(100), 1->2(3), 2->3(100) => 最大流=3, 瓶颈是1->2，所以残存网络从0可达 {0,1} (大小=2)\n    auto [cap, sz] = min_cut_flow_and_S_size(4, 0, 3, {{0,1,100},{1,2,3},{2,3,100}});\n    std::cout << (cap == 3 && sz == 2 ? \"@@CASE_PASS:0:3,2\" : \"@@CASE_FAIL:0:3,2|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "最小割容量 3 与源侧割集 S={0,1} 大小=2"
      ],
      "explanation": "最后一次失败的 bfs() 顺手就已经标记出 S = {u | lvl[u] != -1}，直接零额外搜索拿到最小割方案！"
    }
  ]
};
