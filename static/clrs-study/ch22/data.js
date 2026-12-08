window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch22",
  "chapterNum": "CLRS · 第 22 章",
  "title": "基本图算法（BFS/DFS 括号定理、拓扑与 SCC）",
  "prev": {
    "dir": "ch21",
    "label": "第 21 章 · 并查集（Part V）"
  },
  "next": {
    "dir": "ch23",
    "label": "第 23 章 · 最小生成树"
  },
  "sections": [
    {
      "id": "dfs-timestamps-scc",
      "title": "DFS 时间戳边分类与强连通分量缩点",
      "lead": "在 DFS 中遇到尚未变黑的「灰色」祖先即证明存在<strong>后向边（Back Edge）</strong>，当且仅当有向图有环！Korsaraju 按第一次 DFS 完成时间戳 f[u] 降序在反图上跑第二次 DFS，每次扫出 1 个强连通分量。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch22_kosaraju_scc.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint kosaraju_scc(int n, const std::vector<std::pair<int, int>>& edges) {\n    std::vector<std::vector<int>> g(n), rg(n);\n    for (auto [u, v] : edges) { g[u].push_back(v); rg[v].push_back(u); }\n    std::vector<bool> vis(n, false);\n    std::vector<int> order;\n    auto dfs1 = [&](auto& self, int u) -> void {\n        vis[u] = true;\n        for (int v : g[u]) if (!vis[v]) self(self, v);\n        order.push_back(u); // 完成时间戳顺序 f[u] 递增入栈\n    };\n    for (int i = 0; i < n; ++i) if (!vis[i]) dfs1(dfs1, i);\n\n    std::vector<int> comp(n, -1);\n    int scc_cnt = 0;\n    auto dfs2 = [&](auto& self, int u, int cid) -> void {\n        comp[u] = cid;\n        for (int v : rg[u]) if (comp[v] == -1) self(self, v, cid);\n    };\n    for (int i = n - 1; i >= 0; --i) {\n        int u = order[i];\n        if (comp[u] == -1) dfs2(dfs2, u, scc_cnt++);\n    }\n    return scc_cnt;\n}\n\nint main() {\n    // 环 {0,1,2} -> {3,4} -> {5} 共 3 个 SCC\n    int cnt = kosaraju_scc(6, {{0,1},{1,2},{2,0},{2,3},{3,4},{4,3},{4,5}});\n    std::cout << \"scc_count=\" << cnt << '\\n';\n    return 0;\n}",
          "expected": "scc_count=3"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 22 章避坑总结",
      "lead": "图遍历常见概念与颜色混淆坑点。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "有向图判环只记录 bool visited 而没有区分「当前递归栈中 (GRAY)」与「已完成 (BLACK)」",
          "body": "有向图里遇到已经变黑（<code>BLACK</code>）的节点只是前向边或交叉边（如菱形 DAG <code>0->1->3, 0->2->3</code>），<strong>不是环！</strong> 只有遇到当前仍在递归路径上的 <code>GRAY</code> 节点才是后向边成环。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "在无向图中不存在真正意义上的前向边或交叉边",
          "body": "CLRS 定理 22.10：无向图 DFS 的每条边要么是树边，要么是连向仍在递归栈里祖先的后向边。"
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
      "id": "clrs-ch22-q1",
      "type": "chooser",
      "title": "CLRS 定理 22.11：有向图 G 无环（DAG）的充要条件是 DFS 搜索过程中不产生任何？",
      "options": [
        "树边",
        "前向边",
        "后向边（指向尚未完成即 GRAY 祖先节点的边）",
        "交叉边"
      ],
      "answer": 2,
      "explanation": "有环则首次进入该环最高顶点 u 时，环上其余节点都必处于 u 的白路径树内并会形成一条回指 u 的后向边。"
    },
    {
      "id": "clrs-ch22-q2",
      "type": "chooser",
      "title": "Kosaraju 算法求有向图 G 强连通分量时，第二次在转置图 G^T 上必须按照什么顺序发起 DFS？",
      "options": [
        "按节点编号 0..n-1 升序",
        "按第一次在 G 上 DFS 完成时间 f[u] 从大到小（降序）遍历，确保从拓扑最下游分量反着剥离不越界",
        "按发现时间 d[u] 从小到大",
        "按度数降序"
      ],
      "answer": 1,
      "explanation": "在原图最上游（没有入度的源分量）f[u] 最大；放到转置图 G^T 上就变成了没有任何出度的「汇分量」，DFS 被死死锁在同一个 SCC 里！"
    },
    {
      "id": "clrs-ch22-q3",
      "type": "chooser",
      "title": "如果按节点完成时间 f[u] 从大到小排列有向无环图（DAG）的所有顶点，得到的顺序恰好就是该图的一条？",
      "options": [
        "BFS 序",
        "合法拓扑排序（所有边 u->v 满足 u 排在 v 之前）",
        "欧拉回路",
        "最小生成树序"
      ],
      "answer": 1,
      "explanation": "对 DAG 中任一条边 (u, v)，必定 f[u] > f[v]，所以按 f 降序正是合法拓扑序。"
    },
    {
      "id": "clrs-ch22-q4",
      "type": "chooser",
      "title": "在无向连通图或有向图中使用邻接表表示，BFS 与 DFS 遍历全图的总时间复杂度均为？",
      "options": [
        "O(V²)",
        "O(V + E)",
        "O(E lg V)",
        "O(V · E)"
      ],
      "answer": 1,
      "explanation": "每个顶点进出队列/栈一次，每条邻接边至多扫描 1~2 次，严格线性 O(V + E)。"
    },
    {
      "id": "clrs-ch22-f1",
      "type": "fill",
      "title": "CLRS DFS 括号定理指出：两节点 u, v 的时间区间 [d[u], f[u]] 与 [d[v], f[v]] 要么完全不相交，要么呈 ____ 关系",
      "code": "// Parenthesis Theorem: intervals are either disjoint or completely ____",
      "blanks": [
        {
          "answer": "嵌套",
          "accepts": [
            "嵌套",
            "包含",
            "nested",
            "contained"
          ]
        }
      ],
      "explanation": "因为 DFS 是严格 LIFO 递归栈模型，不可能出现部分交叉重叠。"
    },
    {
      "id": "clrs-ch22-f2",
      "type": "fill",
      "title": "若将图中的每个强连通分量（SCC）缩成单个超级节点，所得的图必然是一张有向 ____ 图（DAG）",
      "code": "// Component graph G^SCC is always a ____",
      "blanks": [
        {
          "answer": "无环",
          "accepts": [
            "无环",
            "acyclic",
            "DAG"
          ]
        }
      ],
      "explanation": "如果分量图里还有环，环上所有分量又能相互可达而合并成一个更大 SCC。"
    },
    {
      "id": "clrs-ch22-f3",
      "type": "fill",
      "title": "在无向无权图或有向无权图求源点 s 到所有顶点的最少边数（最短路径树）应选用 ____ 算法",
      "code": "// Shortest path in unweighted graph: ____",
      "blanks": [
        {
          "answer": "BFS",
          "accepts": [
            "BFS",
            "广度优先搜索"
          ]
        }
      ],
      "explanation": "BFS 按距离层层扩张波前，首次入队即锁定无权最短距离。"
    },
    {
      "id": "clrs-ch22-c1",
      "type": "code",
      "title": "利用三色标记实现有向图 DFS 拓扑排序与环检测",
      "desc": "给定 <code>n</code> 个节点（0..n-1）及有向边 <code>edges</code>，实现 <code>std::vector&lt;int&gt; topo_sort_or_empty(int n, const std::vector&lt;std::pair&lt;int, int&gt;&gt;&amp; edges)</code>：若图存在环（发现任何连向 GRAY 节点边）返回空 vector；否则返回任意合法拓扑序列（节点 <code>u -&gt; v</code> 保证 u 排在 v 之前）。",
      "starterCode": "#include <utility>\n#include <vector>\n\nstd::vector<int> topo_sort_or_empty(int n, const std::vector<std::pair<int, int>>& edges) {\n    return {};\n}",
      "solution": "#include <algorithm>\n#include <utility>\n#include <vector>\n\nstd::vector<int> topo_sort_or_empty(int n, const std::vector<std::pair<int, int>>& edges) {\n    std::vector<std::vector<int>> g(n);\n    for (auto [u, v] : edges) g[u].push_back(v);\n    std::vector<int> color(n, 0); // 0:WHITE, 1:GRAY, 2:BLACK\n    std::vector<int> order;\n    order.reserve(n);\n    bool has_cycle = false;\n    auto dfs = [&](auto& self, int u) -> void {\n        color[u] = 1;\n        for (int v : g[u]) {\n            if (color[v] == 1) { has_cycle = true; return; }\n            if (color[v] == 0) {\n                self(self, v);\n                if (has_cycle) return;\n            }\n        }\n        color[u] = 2;\n        order.push_back(u);\n    };\n    for (int i = 0; i < n; ++i) {\n        if (color[i] == 0) {\n            dfs(dfs, i);\n            if (has_cycle) return {};\n        }\n    }\n    std::reverse(order.begin(), order.end());\n    return order;\n}",
      "harness": "#include <iostream>\nint main() {\n    auto r0 = topo_sort_or_empty(4, {{0,1},{0,2},{1,3},{2,3}});\n    bool ok0 = r0.size() == 4;\n    if (ok0) {\n        int pos[4]{};\n        for (int i = 0; i < 4; ++i) pos[r0[i]] = i;\n        ok0 = (pos[0] < pos[1] && pos[0] < pos[2] && pos[1] < pos[3] && pos[2] < pos[3]);\n    }\n    auto r1 = topo_sort_or_empty(3, {{0,1},{1,2},{2,0}});\n    std::cout << (ok0 ? \"@@CASE_PASS:0:valid_topo\" : \"@@CASE_FAIL:0:topo|err\") << \"\\n\";\n    std::cout << (r1.empty() ? \"@@CASE_PASS:1:cycle_detected\" : \"@@CASE_FAIL:1:cycle|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "菱形 DAG 合法拓扑序（遇 BLACK 交叉边不误判环）",
        "三元环正确检测返回空"
      ],
      "explanation": "三色 DFS 一举同时验证无环性与完成逆序收集拓扑序列。"
    },
    {
      "id": "clrs-ch22-c2",
      "type": "code",
      "title": "实现 Tarjan 算法查找无向图全部桥（割边）数量（CLRS 思考题 22-2）",
      "desc": "给定 <code>n</code> 个节点无向简单图，实现 <code>int count_bridges(int n, const std::vector&lt;std::pair&lt;int, int&gt;&gt;&amp; edges)</code>：用 <code>dfn[u]</code> 和 <code>low[v] &gt; dfn[u]</code> 判定有多少条边是桥（删除它会导致连通分量数增加）。",
      "starterCode": "#include <utility>\n#include <vector>\n\nint count_bridges(int n, const std::vector<std::pair<int, int>>& edges) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <utility>\n#include <vector>\n\nint count_bridges(int n, const std::vector<std::pair<int, int>>& edges) {\n    std::vector<std::vector<int>> g(n);\n    for (auto [u, v] : edges) { g[u].push_back(v); g[v].push_back(u); }\n    std::vector<int> dfn(n, 0), low(n, 0);\n    int timer = 0, bridges = 0;\n    auto dfs = [&](auto& self, int u, int p) -> void {\n        dfn[u] = low[u] = ++timer;\n        for (int v : g[u]) {\n            if (v == p) continue;\n            if (!dfn[v]) {\n                self(self, v, u);\n                low[u] = std::min(low[u], low[v]);\n                if (low[v] > dfn[u]) ++bridges;\n            } else {\n                low[u] = std::min(low[u], dfn[v]);\n            }\n        }\n    };\n    for (int i = 0; i < n; ++i) if (!dfn[i]) dfs(dfs, i, -1);\n    return bridges;\n}",
      "harness": "#include <iostream>\nint main() {\n    // 0-1-2 环 + 桥 2-3 + 3-4-5 环 -> 唯一桥是 2-3 (1条)\n    int b0 = count_bridges(6, {{0,1},{1,2},{2,0},{2,3},{3,4},{4,5},{5,3}});\n    int b1 = count_bridges(4, {{0,1},{1,2},{2,3}}); // 树有3条桥\n    std::cout << (b0 == 1 ? \"@@CASE_PASS:0:1\" : \"@@CASE_FAIL:0:1|\" + std::to_string(b0)) << \"\\n\";\n    std::cout << (b1 == 3 ? \"@@CASE_PASS:1:3\" : \"@@CASE_FAIL:1:3|\" + std::to_string(b1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "双环连哑铃图识别唯一桥 1",
        "4节点链式树 -> 3条桥"
      ],
      "explanation": "这就是 CLRS 22-2（割点/桥/双连通分量）与竞赛 Tarjan 的核心模板。"
    }
  ]
};
