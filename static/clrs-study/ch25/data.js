window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch25",
  "chapterNum": "CLRS · 第 25 章",
  "title": "所有结点对的最短路径（Floyd-Warshall 与 Johnson）",
  "prev": {
    "dir": "ch24",
    "label": "第 24 章 · 单源最短路径"
  },
  "next": {
    "dir": "ch26",
    "label": "第 26 章 · 最大流与最小割"
  },
  "sections": [
    {
      "id": "floyd-johnson",
      "title": "Floyd-Warshall 与 Johnson 势能重赋权算法",
      "lead": "Johnson 算法巧妙结合前两章：先设虚源 s 跑 1 次 Bellman-Ford 算出势能 h[u] = δ(s, u)，然后把每条边改写为非负权 w'(u, v) = w(u, v) + h[u] - h[v] >= 0（三角不等式！），同时所有简单路径绕圈改写后仅差常数 h[start] - h[end]，于是放心跑 V 遍 Dijkstra！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch25_floyd_johnson.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <limits>\n#include <tuple>\n#include <vector>\n\nstd::vector<std::vector<long long>> floyd_warshall(int n, const std::vector<std::tuple<int, int, int>>& edges) {\n    const long long INF = std::numeric_limits<long long>::max() / 4;\n    std::vector<std::vector<long long>> d(n, std::vector<long long>(n, INF));\n    for (int i = 0; i < n; ++i) d[i][i] = 0;\n    for (auto [u, v, w] : edges) d[u][v] = std::min(d[u][v], static_cast<long long>(w));\n\n    // k 必须在最外层！表示只允许经过编号 <= k 的中间顶点\n    for (int k = 0; k < n; ++k) {\n        for (int i = 0; i < n; ++i) {\n            if (d[i][k] == INF) continue;\n            for (int j = 0; j < n; ++j) {\n                if (d[k][j] < INF && d[i][k] + d[k][j] < d[i][j]) {\n                    d[i][j] = d[i][k] + d[k][j];\n                }\n            }\n        }\n    }\n    return d;\n}\n\nint main() {\n    auto d = floyd_warshall(4, {{0,1,3},{0,3,7},{1,0,8},{1,2,2},{2,0,5},{2,3,1},{3,0,2}});\n    std::cout << \"d(0->2)=\" << d[0][2] << \" d(1->3)=\" << d[1][3] << \" d(3->2)=\" << d[3][2] << '\\n';\n    return 0;\n}",
          "expected": "d(0->2)=5 d(1->3)=3 d(3->2)=7"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 25 章避坑总结",
      "lead": "多源最短路最常犯的循环顺序与溢出错。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "Floyd-Warshall 把中间点 k 放进了最内层 i, j, k",
          "body": "<code>k</code> 代表「DP 阶段维度（允许借用的中转集合 {0..k}）」，必须位于<strong>最外层</strong>；放到最内层会导致利用尚未算好的更远多跳路径发生错误更新。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "用 Floyd 检测负环只需看对角线 d[i][i] 是否出现负数！",
          "body": "算法完成后，若任意 <code>d[i][i] &lt; 0</code> 则表示节点 <code>i</code> 处于负权重环中（或必可经过负环回到自己）。"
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
      "id": "clrs-ch25-q1",
      "type": "chooser",
      "title": "Floyd-Warshall 三重循环里，中间节点变量 k 为什么必须放在最外层循环？",
      "options": [
        "提高缓存命中率而已",
        "k 是动态规划状态转移的阶段维度（递推 d^(k) 严格依赖上一阶段 d^(k-1)）",
        "编译器规定",
        "防止数组下标为负"
      ],
      "answer": 1,
      "explanation": "CLRS 25.2 用三维状态 d_{ij}^(k) 并论证因为 d_{ik}^(k) == d_{ik}^(k-1) 才能就地降为二维滚动更新。"
    },
    {
      "id": "clrs-ch25-q2",
      "type": "chooser",
      "title": "Johnson 算法能够把含负权边的稀疏图放心地交给 V 轮 Dijkstra，凭什么数学性质保证了「改写后的边全部 >= 0」且「最短路径选出来的依然是同一条路」？",
      "options": [
        "只是把所有边权加同一个大常数",
        "取 h[u] = δ(s, u)，由三角不等式保证 w'(u,v) = w + h[u] - h[v] >= 0；且任意路径 u~>v 沿途相邻势能项望远镜相消，新权总和严格等于原权总和 + h[u] - h[v]（与中间走哪条路无关！）",
        "Dijkstra 自己改成了支持负权",
        "删除了所有负权边"
      ],
      "answer": 1,
      "explanation": "望远镜相消（Telescoping sum）保证了任何固定起点终点的路径变化量相同，所以最优路线集完全不变！"
    },
    {
      "id": "clrs-ch25-q3",
      "type": "chooser",
      "title": "在稀疏带负权图（例如 V=2000, E=5000）上计算所有点对最短路径，Johnson 算法比 Floyd-Warshall？",
      "options": [
        "慢得多",
        "快得多：Johnson 为 O(V·E lg V) 仅约 10^8 级，而 Floyd 为 Θ(V³) = 8×10^9 级",
        "相同复杂度",
        "Johnson 不支持稀疏图"
      ],
      "answer": 1,
      "explanation": "在稀疏图 E = O(V) 下，Johnson 是 O(V² lg V)，比 Floyd 的 Θ(V³) 省下一个 V / lg V 数量级！"
    },
    {
      "id": "clrs-ch25-q4",
      "type": "chooser",
      "title": "Floyd-Warshall 结束后如何判断图内是否存在任意负权重环？",
      "options": [
        "看是否有某条边小于 0",
        "检查主对角线元素：只要存在某个 i 满足 dist[i][i] < 0，即存在负权环",
        "看平均值",
        "Floyd 无法发现负环"
      ],
      "answer": 1,
      "explanation": "从 i 绕环一圈回到 i 若总长为负，必有 d[i][i] < 0。"
    },
    {
      "id": "clrs-ch25-f1",
      "type": "fill",
      "title": "Johnson 重赋权边公式：w'(u, v) = w(u, v) + h[u] - ____",
      "code": "// Reweighting: w_hat(u, v) = w(u, v) + h[u] - ____",
      "blanks": [
        {
          "answer": "h[v]",
          "accepts": [
            "h[v]",
            "h(v)"
          ]
        }
      ],
      "explanation": "起点的势能加，终点的势能减，沿路径依次抵消只剩首尾差。"
    },
    {
      "id": "clrs-ch25-f2",
      "type": "fill",
      "title": "把图的传递闭包（判断任意两点是否可达，即矩阵布尔乘 OR/AND）看作特化版 Floyd-Warshall，时间复杂度为 Θ(____)",
      "code": "// Transitive closure runtime: Θ(____)",
      "blanks": [
        {
          "answer": "V^3",
          "accepts": [
            "V^3",
            "V³",
            "n^3",
            "n³"
          ]
        }
      ],
      "explanation": "（工程上若用 std::bitset 压位每 64 个终点并行 OR，可再快 64 倍变成 O(V³/64)！）"
    },
    {
      "id": "clrs-ch25-f3",
      "type": "fill",
      "title": "矩阵乘法重复平方法求解全部点对最短路时，若定义新乘法为 min-plus 热带半环 `(min, +)`，则算完 A^k 需要执行 lg(V-1) 次矩阵乘，总时间 Θ(____)",
      "code": "// Repeated squaring all-pairs shortest paths: Θ(____)",
      "blanks": [
        {
          "answer": "V^3 lg V",
          "accepts": [
            "V^3 lg V",
            "V^3 log V",
            "n^3 log n",
            "n^3 lg n"
          ]
        }
      ],
      "explanation": "多了一个 lg V 因子，因此同域里通常还是用 Floyd-Warshall Θ(V³)。"
    },
    {
      "id": "clrs-ch25-c1",
      "type": "code",
      "title": "完整实现 Johnson 稀疏图全源最短路径算法",
      "desc": "实现 <code>bool johnson_apsp(int n, const std::vector&lt;std::tuple&lt;int, int, int&gt;&gt;&amp; edges, std::vector&lt;std::vector&lt;long long&gt;&gt;&amp; out_dist)</code>：包含步骤 (1) Bellman-Ford 势能 <code>h[0..n-1]</code>（发现负环直接返回 false）；(2) 重赋权非负边；(3) 跑 <code>n</code> 轮堆优化 Dijkstra 并还原真实距离 <code>d'[u][v] - h[u] + h[v]</code>（不可达记为 <code>1e18</code> 或大于 1e15，本题约定不可达返回 <code>-999999999999LL</code>? 更好用常见 <code>std::numeric_limits&lt;long long&gt;::max() / 4</code> 的通用占位：约定不可达统一填 <code>1000000000000000000LL</code> (1e18)）。",
      "starterCode": "#include <tuple>\n#include <vector>\n\nbool johnson_apsp(int n, const std::vector<std::tuple<int, int, int>>& edges,\n                  std::vector<std::vector<long long>>& out_dist) {\n    return false;\n}",
      "solution": "#include <functional>\n#include <queue>\n#include <tuple>\n#include <utility>\n#include <vector>\n\nbool johnson_apsp(int n, const std::vector<std::tuple<int, int, int>>& edges,\n                  std::vector<std::vector<long long>>& out_dist) {\n    constexpr long long INF = 1'000'000'000'000'000'000LL;\n    std::vector<long long> h(n, 0); // 超级源点连 0 权边即初始 h = 0\n    for (int it = 0; it < n - 1; ++it) {\n        bool chg = false;\n        for (auto [u, v, w] : edges) {\n            if (h[u] + w < h[v]) { h[v] = h[u] + w; chg = true; }\n        }\n        if (!chg) break;\n    }\n    for (auto [u, v, w] : edges) {\n        if (h[u] + w < h[v]) return false;\n    }\n\n    std::vector<std::vector<std::pair<int, long long>>> g(n);\n    for (auto [u, v, w] : edges) {\n        g[u].push_back({v, static_cast<long long>(w) + h[u] - h[v]});\n    }\n\n    out_dist.assign(n, std::vector<long long>(n, INF));\n    using P = std::pair<long long, int>;\n    for (int s = 0; s < n; ++s) {\n        std::vector<long long> d(n, INF);\n        d[s] = 0;\n        std::priority_queue<P, std::vector<P>, std::greater<P>> pq;\n        pq.push({0, s});\n        while (!pq.empty()) {\n            auto [du, u] = pq.top(); pq.pop();\n            if (du != d[u]) continue;\n            for (auto [v, rw] : g[u]) {\n                if (du + rw < d[v]) {\n                    d[v] = du + rw;\n                    pq.push({d[v], v});\n                }\n            }\n        }\n        for (int v = 0; v < n; ++v) {\n            if (d[v] < INF) out_dist[s][v] = d[v] - h[s] + h[v];\n        }\n    }\n    return true;\n}",
      "harness": "#include <iostream>\nint main() {\n    std::vector<std::vector<long long>> d;\n    bool ok = johnson_apsp(5, {{0,1,3},{0,2,8},{0,4,-4},{1,3,1},{1,4,7},{2,1,4},{3,0,2},{3,2,-5},{4,3,6}}, d);\n    // CLRS 图 25-2: 0->2 经 0->4->3->2 = -4 + 6 + (-5) = -3; 2->4 经 2->1->3->0->4 = 4+1+2-4 = 3\n    bool match = ok && d[0][2] == -3 && d[2][4] == 3 && d[3][1] == -1;\n    std::vector<std::vector<long long>> bad;\n    bool neg = !johnson_apsp(3, {{0,1,1},{1,2,-5},{2,0,1}}, bad);\n    std::cout << (match ? \"@@CASE_PASS:0:CLRS_25_2\" : \"@@CASE_FAIL:0:CLRS_25_2|err\") << \"\\n\";\n    std::cout << (neg ? \"@@CASE_PASS:1:neg_cycle\" : \"@@CASE_FAIL:1:neg_cycle|ok\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 图 25-2 完整 Johnson 负权非负化校验",
        "含负环正确返回 false"
      ],
      "explanation": "完美还原 CLRS 图 25-2 的 5 顶点负权图样例。"
    },
    {
      "id": "clrs-ch25-c2",
      "type": "code",
      "title": "用 Floyd-Warshall 查找最小权重环（最小环问题）",
      "desc": "给定无向正权简单图（<code>n</code> 点，边列表 <code>edges</code>），利用 Floyd 阶段思想：在更新允许经过前 <code>k-1</code> 个点的最短路状态 <code>d[i][j]</code> 之前，枚举 <code>i &lt; j &lt; k</code> 并用 <code>d[i][j] + w(j, k) + w(k, i)</code> 刷新全图最小简单环总权重！实现 <code>long long min_weighted_cycle(int n, const std::vector&lt;std::tuple&lt;int, int, int&gt;&gt;&amp; edges)</code>（若图无环返回 <code>-1</code>）。",
      "starterCode": "#include <tuple>\n#include <vector>\n\nlong long min_weighted_cycle(int n, const std::vector<std::tuple<int, int, int>>& edges) {\n    return -1;\n}",
      "solution": "#include <algorithm>\n#include <tuple>\n#include <vector>\n\nlong long min_weighted_cycle(int n, const std::vector<std::tuple<int, int, int>>& edges) {\n    constexpr long long INF = 1'000'000'000'000'000LL;\n    std::vector<std::vector<long long>> w(n, std::vector<long long>(n, INF));\n    for (int i = 0; i < n; ++i) w[i][i] = 0;\n    for (auto [u, v, c] : edges) {\n        if (u != v) {\n            w[u][v] = std::min(w[u][v], static_cast<long long>(c));\n            w[v][u] = std::min(w[v][u], static_cast<long long>(c));\n        }\n    }\n    auto d = w;\n    long long ans = INF;\n    for (int k = 0; k < n; ++k) {\n        for (int i = 0; i < k; ++i) {\n            for (int j = i + 1; j < k; ++j) {\n                if (d[i][j] < INF && w[i][k] < INF && w[k][j] < INF) {\n                    ans = std::min(ans, d[i][j] + w[i][k] + w[k][j]);\n                }\n            }\n        }\n        for (int i = 0; i < n; ++i) {\n            if (d[i][k] == INF) continue;\n            for (int j = 0; j < n; ++j) {\n                if (d[k][j] < INF && d[i][k] + d[k][j] < d[i][j]) {\n                    d[i][j] = d[i][k] + d[k][j];\n                }\n            }\n        }\n    }\n    return ans >= INF ? -1 : ans;\n}",
      "harness": "#include <iostream>\nint main() {\n    long long c0 = min_weighted_cycle(4, {{0,1,2},{1,2,3},{2,0,4},{2,3,1},{3,1,1}}); // 1-2-3 环=5 < 0-1-2=9 -> 5\n    long long c1 = min_weighted_cycle(4, {{0,1,5},{1,2,6},{2,3,7}}); // 树无环 -> -1\n    std::cout << (c0 == 5 ? \"@@CASE_PASS:0:5\" : \"@@CASE_FAIL:0:5|\" + std::to_string(c0)) << \"\\n\";\n    std::cout << (c1 == -1 ? \"@@CASE_PASS:1:-1\" : \"@@CASE_FAIL:1:-1|\" + std::to_string(c1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "识别较小局部三元环 -> 5",
        "无环树 -> -1"
      ],
      "explanation": "利用 k 为环上编号最大顶点的性质，把环拆成两邻接直接边 (i,k),(k,j) 与严格只经 < k 中转点的最短路 d[i][j]，极其优雅！"
    }
  ]
};
