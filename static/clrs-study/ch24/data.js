window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch24",
  "chapterNum": "CLRS · 第 24 章",
  "title": "单源最短路径（Bellman-Ford / DAG / Dijkstra / 差分约束）",
  "prev": {
    "dir": "ch23",
    "label": "第 23 章 · 最小生成树"
  },
  "next": {
    "dir": "ch25",
    "label": "第 25 章 · 所有结点对的最短路径"
  },
  "sections": [
    {
      "id": "bellman-dijkstra-diff",
      "title": "Bellman-Ford 负环探测、Dijkstra 与差分约束系统",
      "lead": "Bellman-Ford 执行 V-1 轮全边松弛后，若第 V 轮还能松弛任意一条可达边，即证明从源点出发可达负权重环！",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "算法",
            "适用图条件",
            "时间复杂度",
            "经典注意点"
          ],
          "rows": [
            [
              "DAG 最短路",
              "有向无环图（<strong>允许任意负边权</strong>）",
              "<code>Θ(V + E)</code>",
              "按拓扑序对出边各松弛 1 次即可！"
            ],
            [
              "Dijkstra（优先队列）",
              "所有边权 <strong>w >= 0</strong>",
              "<code>O((V + E) lg V)</code>",
              "绝不能用于带负权边图（否则已出队点可能被后来绕弯缩短）"
            ],
            [
              "Bellman-Ford",
              "一般有向图（允许负权与负环探测）",
              "<code>O(V · E)</code>",
              "做 V-1 轮松弛 + 第 V 轮检测"
            ]
          ]
        },
        {
          "type": "code",
          "name": "clrs_ch24_bellman_dijkstra.cpp",
          "code": "#include <iostream>\n#include <limits>\n#include <tuple>\n#include <vector>\n\nstruct BFRes { bool no_neg_cycle; std::vector<long long> dist; };\n\nBFRes bellman_ford(int n, int src, const std::vector<std::tuple<int, int, int>>& edges) {\n    const long long INF = std::numeric_limits<long long>::max() / 4;\n    std::vector<long long> d(n, INF);\n    d[src] = 0;\n    for (int i = 0; i < n - 1; ++i) {\n        bool changed = false;\n        for (auto [u, v, w] : edges) {\n            if (d[u] < INF && d[u] + w < d[v]) {\n                d[v] = d[u] + w;\n                changed = true;\n            }\n        }\n        if (!changed) break;\n    }\n    for (auto [u, v, w] : edges) {\n        if (d[u] < INF && d[u] + w < d[v]) return {false, {}};\n    }\n    return {true, d};\n}\n\nint main() {\n    auto r = bellman_ford(5, 0, {{0,1,6},{0,3,7},{1,2,5},{1,3,8},{1,4,-4},{2,1,-2},{3,2,-3},{3,4,9},{4,0,2},{4,2,7}});\n    std::cout << \"ok=\" << r.no_neg_cycle << \" d[2]=\" << r.dist[2] << \" d[4]=\" << r.dist[4] << '\\n';\n    return 0;\n}",
          "expected": "ok=1 d[2]=4 d[4]=-2"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 24 章避坑总结",
      "lead": "最短路编码与适用边界高发错误。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "有负边权图哪怕不含负环也直接套用 Dijkstra",
          "body": "例如 <code>0->2 (2)</code>、<code>0->1 (5)</code>、<code>1->2 (-10)</code>：Dijkstra 第一步就弹出 <code>dist[2]=2</code> 并永久锁定 <code>2</code>，后面才发现绕道 <code>1</code> 到 <code>2</code> 只需 <code>-5</code>，结果全错！"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "INF 加上负权后仍接近 INT_MAX 误判为不可达，或者 INF + w 发生有符号溢出",
          "body": "必须先判断 <code>if (d[u] &lt; INF)</code> 再松弛，绝不能放任 <code>INF + (-w)</code> 变成较小数并把不可达节点松弛传播出去。"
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
      "id": "clrs-ch24-q1",
      "type": "chooser",
      "title": "如果一张图虽然含有负权重边（w < 0），但它是一张有向无环图（DAG），求解从源点 s 出发的最短路径最优且完全正确的算法是？",
      "options": [
        "必须跑 O(VE) 的 Bellman-Ford",
        "先拓扑排序再按拓扑序单趟松弛出边，严格线性 O(V + E)！",
        "Dijkstra 也能对",
        "无法计算"
      ],
      "answer": 1,
      "explanation": "DAG 不存在环，更没有负环；按拓扑序松弛每条边仅一次即满足路径收敛性质（CLRS 24.2）。"
    },
    {
      "id": "clrs-ch24-q2",
      "type": "chooser",
      "title": "要把差分约束系统的一条不等式 `x_j - x_i <= b_k` 建模为最短路径约束图，应该连怎样的有向加权边？",
      "options": [
        "从 x_j 到 x_i 连权为 b_k 的边",
        "从 i 到 j 连一条权值为 b_k 的有向边（因为三角不等式恰好给出 d[j] <= d[i] + b_k！）",
        "连无向边",
        "权值取 -b_k"
      ],
      "answer": 1,
      "explanation": "三角不等式 d[v] <= d[u] + w(u, v) 移项即是 d[v] - d[u] <= w(u, v)！"
    },
    {
      "id": "clrs-ch24-q3",
      "type": "chooser",
      "title": "使用 `std::priority_queue` 懒删除版本跑 Dijkstra 时，从堆顶弹出 `(d, u)` 后为什么第一行就要写 `if (d > dist[u]) continue;`？",
      "options": [
        "防止数组越界",
        "因为队列里保留了 u 以前被松弛多次留下的陈旧更大距离副本，若不跳过不仅白算一轮甚至会在负环/长图把复杂度退化到 O(E²)",
        "否则会死循环",
        "为了从小到大输出"
      ],
      "answer": 1,
      "explanation": "跳过过期堆条目是不用手动 decrease_key 实现 O(E lg V) Dijkstra 的灵魂。"
    },
    {
      "id": "clrs-ch24-q4",
      "type": "chooser",
      "title": "当且仅当差分约束图添加虚拟超级源点 s 向所有点连 0 权边后运行 Bellman-Ford 发现什么情况时，原不等式组「无解」？",
      "options": [
        "存在正环",
        "存在总权重 < 0 的负环（意味着出现 x_a - x_a < 0 的自相矛盾）",
        "图不连通",
        "有重边"
      ],
      "answer": 1,
      "explanation": "绕负环一圈不等式相加得出 0 <= 负数，代数上证明不等式系统绝无可行解。"
    },
    {
      "id": "clrs-ch24-f1",
      "type": "fill",
      "title": "如果最短路径包含正数边，Dijkstra 每次从 Q 中贪心摘出的未定结点 u 都满足其估计值 d[u] 已等于真实 ____",
      "code": "// Greedy invariant in Dijkstra: d[u] == ____(s, u)",
      "blanks": [
        {
          "answer": "δ",
          "accepts": [
            "δ",
            "delta",
            "最短距离"
          ]
        }
      ],
      "explanation": "CLRS 定理 24.6 利用非负边权证明此时不可能有绕过其他未定点的更短路径。"
    },
    {
      "id": "clrs-ch24-f2",
      "type": "fill",
      "title": "Bellman-Ford 算法之所以最多跑 ____ 轮松弛，是因为无负环图中任意简单最短路径至多包含那么多条边",
      "code": "// Bellman-Ford runs ____ relaxation passes",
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
      "explanation": "简单路径最多 V 个点，即 V-1 条边，路径收敛引理保证每一轮至少多固定一条最短路前缀。"
    },
    {
      "id": "clrs-ch24-f3",
      "type": "fill",
      "title": "把线性不等式 x_j - x_i <= w 转为图论求解的问题在 CLRS 24.4 称为 ____ 系统",
      "code": "// System of ____ Constraints",
      "blanks": [
        {
          "answer": "差分约束",
          "accepts": [
            "差分约束",
            "Difference",
            "difference"
          ]
        }
      ],
      "explanation": "差分约束广泛用于芯片时序调度、任务截止期排程。"
    },
    {
      "id": "clrs-ch24-c1",
      "type": "code",
      "title": "实现堆优化 Dijkstra 单源最短路（含不可达与懒删除防重）",
      "desc": "实现 <code>std::vector&lt;long long&gt; dijkstra_sssp(int n, int src, const std::vector&lt;std::tuple&lt;int, int, int&gt;&gt;&amp; edges)</code>：输入有向非负权边，返回 src 到 0..n-1 的最短距离（不可达置为 <code>-1</code>）。",
      "starterCode": "#include <tuple>\n#include <vector>\n\nstd::vector<long long> dijkstra_sssp(int n, int src, const std::vector<std::tuple<int, int, int>>& edges) {\n    return {};\n}",
      "solution": "#include <functional>\n#include <limits>\n#include <queue>\n#include <tuple>\n#include <utility>\n#include <vector>\n\nstd::vector<long long> dijkstra_sssp(int n, int src, const std::vector<std::tuple<int, int, int>>& edges) {\n    std::vector<std::vector<std::pair<int, int>>> g(n);\n    for (auto [u, v, w] : edges) g[u].push_back({v, w});\n    const long long INF = std::numeric_limits<long long>::max() / 4;\n    std::vector<long long> d(n, INF);\n    using P = std::pair<long long, int>;\n    std::priority_queue<P, std::vector<P>, std::greater<P>> pq;\n    d[src] = 0;\n    pq.push({0, src});\n    while (!pq.empty()) {\n        auto [du, u] = pq.top(); pq.pop();\n        if (du != d[u]) continue;\n        for (auto [v, w] : g[u]) {\n            if (du + w < d[v]) {\n                d[v] = du + w;\n                pq.push({d[v], v});\n            }\n        }\n    }\n    for (auto& x : d) if (x == INF) x = -1;\n    return d;\n}",
      "harness": "#include <iostream>\nint main() {\n    auto d = dijkstra_sssp(5, 0, {{0,1,10},{0,3,5},{1,2,1},{1,3,2},{2,4,4},{3,1,3},{3,2,9},{3,4,2},{4,0,7},{4,2,6}});\n    std::vector<long long> exp{0, 8, 9, 5, 7};\n    std::cout << (d == exp ? \"@@CASE_PASS:0:CLRS_24_6\" : \"@@CASE_FAIL:0:err|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 图 24-6 标准 5 节点 Dijkstra 样例 -> {0,8,9,5,7}"
      ],
      "explanation": "严格验证 CLRS 图 24-6 经典用例输出结果。"
    },
    {
      "id": "clrs-ch24-c2",
      "type": "code",
      "title": "用 Bellman-Ford 求解全图可达的差分约束可行解",
      "desc": "给定 <code>n</code> 个未知数 <code>x_0 .. x_{n-1}</code> 与约束集合 <code>{i, j, b}</code> 表示 <code>x_j - x_i &lt;= b</code>，实现 <code>bool solve_diff_constraints(int n, const std::vector&lt;std::tuple&lt;int, int, int&gt;&gt;&amp; cons, std::vector&lt;long long&gt;&amp; out_x)</code>：构造超级源点（等效初始把全部节点 <code>d[0..n-1]</code> 全部初始化为 <code>0</code> 运行 Bellman-Ford！），有解返回 <code>true</code> 并把任意满足全约束的一组解填入 <code>out_x</code>；无解（有负环）返回 <code>false</code>。",
      "starterCode": "#include <tuple>\n#include <vector>\n\nbool solve_diff_constraints(int n, const std::vector<std::tuple<int, int, int>>& cons,\n                            std::vector<long long>& out_x) {\n    return false;\n}",
      "solution": "#include <tuple>\n#include <vector>\n\nbool solve_diff_constraints(int n, const std::vector<std::tuple<int, int, int>>& cons,\n                            std::vector<long long>& out_x) {\n    out_x.assign(n, 0); // 等价于引入超级源点 0 权连向全部点并先跑完第1轮\n    for (int iter = 0; iter < n - 1; ++iter) {\n        bool chg = false;\n        for (auto [u, v, b] : cons) {\n            if (out_x[u] + b < out_x[v]) {\n                out_x[v] = out_x[u] + b;\n                chg = true;\n            }\n        }\n        if (!chg) return true;\n    }\n    for (auto [u, v, b] : cons) {\n        if (out_x[u] + b < out_x[v]) return false;\n    }\n    return true;\n}",
      "harness": "#include <iostream>\nint main() {\n    std::vector<std::tuple<int,int,int>> c1{{0,1,0},{0,4,-1},{1,4,1},{2,0,5},{3,0,4},{3,2,-1},{4,2,-3},{4,3,-3}};\n    std::vector<long long> sol;\n    bool ok1 = solve_diff_constraints(5, c1, sol);\n    bool sat = ok1;\n    if (sat) for (auto [u, v, b] : c1) if (sol[v] - sol[u] > b) sat = false;\n\n    std::vector<long long> bad;\n    bool ok2 = solve_diff_constraints(3, {{0,1,2},{1,2,-5},{2,0,1}}, bad); // 2-5+1 = -2 < 0 负环无解\n    std::cout << (sat ? \"@@CASE_PASS:0:feasible\" : \"@@CASE_FAIL:0:feasible|err\") << \"\\n\";\n    std::cout << (!ok2 ? \"@@CASE_PASS:1:infeasible\" : \"@@CASE_FAIL:1:infeasible|sat\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 24.4 可行差分约束自动求解校验",
        "负环矛盾无解判定"
      ],
      "explanation": "全 d[i]=0 启动无需真正构造 n+1 号超级源点，代码极短且完美等价！"
    }
  ]
};
