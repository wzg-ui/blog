window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch34",
  "chapterNum": "CLRS · 第 34 章",
  "title": "NP-完全性（多项式验证器与经典 NPC 归约链）",
  "prev": {
    "dir": "ch33",
    "label": "第 33 章 · 计算几何学"
  },
  "next": {
    "dir": "ch35",
    "label": "第 35 章 · 近似算法（收官第 35 章）"
  },
  "sections": [
    {
      "id": "np-reduction-chain",
      "title": "多项式证书验证与 3-SAT -> Clique 归约实例构建",
      "lead": "归约方向极其关键：要证明 X 是 NP-难，必须把<strong>已知 NPC 问题 A 归约到 X（A <=_P X）</strong>！因为这意味着如果 X 能多项式解，那么 A 也能随之多项式解。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch34_sat_to_clique.cpp",
          "code": "#include <iostream>\n#include <vector>\n\n// 3-SAT (C_0 AND C_1 ... AND C_{k-1}) 归约为 k-团（CLRS 定理 34.11）：\n// 每个子句的 3 个文字各建 1 个顶点 (共 3k 点)；两顶点连边当且仅当：\n// 1) 来自不同子句；2) 不是互相矛盾的文字（如 x_1 与 !x_1）\nstruct Lit { int var; bool neg; };\n\nint main() {\n    // 2 个子句: (x1 OR !x2 OR x3) AND (!x1 OR x2 OR x3)\n    // 每个子句 3 个点，共 6 点\n    std::vector<std::vector<Lit>> clauses{\n        {{1, false}, {2, true}, {3, false}},\n        {{1, true},  {2, false}, {3, false}}\n    };\n    int edges = 0;\n    for (int i = 0; i < 3; ++i) {\n        for (int j = 0; j < 3; ++j) {\n            Lit a = clauses[0][i], b = clauses[1][j];\n            bool conflict = (a.var == b.var && a.neg != b.neg);\n            if (!conflict) ++edges;\n        }\n    }\n    // 9对跨子句对中仅 (x1,!x1) 与 (!x2,x2) 这 2 对矛盾，故有 7 条边；任意选1个兼容对即可凑 2-团满足原式\n    std::cout << \"clique_edges=\" << edges << '\\n';\n    return 0;\n}",
          "expected": "clique_edges=7"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 34 章避坑总结",
      "lead": "NP-完全性证明最易弄反的方向与复杂度伪多项式坑。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "把归约方向写反（把待证问题 X 归约到 SAT！）",
          "body": "证明 <code>X &lt;=_P SAT</code> 只能说明 X 不比 SAT 更难（也就是 X 在 NP 里），完全无法证明 X 是 NP-难！要证 X 是 NP-难，必须拿已知的 NPC（如 <code>3-SAT</code>）造一个多对一映射 <code>3-SAT &lt;=_P X</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "0-1 背包 DP 复杂度 O(n · W) 是伪多项式时间，并不违背它是 NPC！",
          "body": "输入规模比特数是 <code>lg W</code>，而 <code>W = 2^{lg W}</code> 是关于输入长度的<strong>指数级</strong>，并非多项式时间。"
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
      "id": "clrs-ch34-q1",
      "type": "chooser",
      "title": "要证明一个已经确定属于 NP 的新判定问题 X 是「NP-完全」（NPC），接下来需要完成的关键归约方向是？",
      "options": [
        "把 X 多项式归约到 3-SAT（X <=_P 3-SAT）",
        "选一个已知的 NP-完全问题 L（如 3-SAT 或 Vertex-Cover），给出把 L 多项式归约到 X 的变换（L <=_P X）",
        "把 X 归约到 Dijkstra",
        "直接写一个指数级暴力算法证明自己想不出来"
      ],
      "answer": 1,
      "explanation": "L <=_P X 意味着 X 至少和已知 NPC 问题 L 一样难（NP-hard），结合 X ∈ NP 即得 X ∈ NPC。"
    },
    {
      "id": "clrs-ch34-q2",
      "type": "chooser",
      "title": "为什么说子集和 / 0-1 背包的动态规划解 `O(n · W)` 并没有证明 P = NP？",
      "options": [
        "因为 DP 偶尔算出错误答案",
        "因为背包容量 W 在二进制输入中仅占 O(lg W) 比特，所以运行时间 W = 2^{lg W} 实际上是指数级（称为伪多项式时间）",
        "因为背包问题是不可判定的",
        "因为只有浮点数才算 P"
      ],
      "answer": 1,
      "explanation": "输入长度衡量为编码该数字所需的比特位数，因此数值依赖复杂度属于伪多项式。"
    },
    {
      "id": "clrs-ch34-q3",
      "type": "chooser",
      "title": "CLRS 34.5 将「团问题」（CLIQUE）多项式归约到「顶点覆盖问题」（VERTEX-COVER）的极简构造利用了什么图论变换？",
      "options": [
        "把所有边权取反",
        "构建原图 G 的补图 G_bar：G 中存在大小为 k 的团（全连），当且仅当补图 G_bar 中存在大小为 |V| - k 的顶点覆盖（覆盖全图每条缺失边至少一端）！",
        "把无向图转成 DAG",
        "删去所有奇度数点"
      ],
      "answer": 1,
      "explanation": "团（任意两点间有边）在补图里即独立集（任意两点间无边），而顶点集减去独立集恰好就是顶点覆盖！"
    },
    {
      "id": "clrs-ch34-q4",
      "type": "chooser",
      "title": "类 NP 问题的本质等价定义是？",
      "options": [
        "Non-Polynomial（绝对不是多项式时间）",
        "存在一个确定性的「多项式时间验证算法」（给定一个猜测的证书 certificate y，能在多项式时间内检验真假！）",
        "必须运行在量子计算机上",
        "只能有布尔变量"
      ],
      "answer": 1,
      "explanation": "NP = Nondeterministic Polynomial time（非确定型多项式，等价于多项式时间可验证）。"
    },
    {
      "id": "clrs-ch34-f1",
      "type": "fill",
      "title": "第一个被 Cook-Levin 定理直接从图灵机计算历史证明为 NP-完全的问题是 ____ 问题（或 SAT）",
      "code": "// Cook-Levin theorem proved ____ is NP-complete",
      "blanks": [
        {
          "answer": "CIRCUIT-SAT",
          "accepts": [
            "CIRCUIT-SAT",
            "SAT",
            "布尔可满足性"
          ]
        }
      ],
      "explanation": "从电路/布尔可满足性出发经归约树分支衍生了 3-SAT、团、顶点覆盖、哈密顿回路、TSP、子集和等海量 NPC 问题。"
    },
    {
      "id": "clrs-ch34-f2",
      "type": "fill",
      "title": "团问题（CLIQUE）归约至独立集问题（IS）再归约至顶点覆盖（VC），若 V 个点图拥有大小为 k 的最大独立集 I，则 V - I 必是一个大小为 ____ 的最小顶点覆盖",
      "code": "// Complement of an independent set of size k is a vertex cover of size ____",
      "blanks": [
        {
          "answer": "V - k",
          "accepts": [
            "V - k",
            "V-k",
            "n - k",
            "n-k"
          ]
        }
      ],
      "explanation": "V-I 与 I 之间构成完美对偶：任意边不可能两端都在独立集 I 里，故必至少有一端在 V-I 中。"
    },
    {
      "id": "clrs-ch34-f3",
      "type": "fill",
      "title": "虽然求解 3-SAT 需要指数探索，但求解 ____（只有 2 个文字的子句：2-SAT）却能用强连通分量 Tarjan/Kosaraju 在严格线性 O(V + E) 时间内判解！",
      "code": "// ____-SAT is solvable in linear time via Strongly Connected Components!",
      "blanks": [
        {
          "answer": "2",
          "accepts": [
            "2",
            "2-SAT"
          ]
        }
      ],
      "explanation": "2-SAT 可转成蕴含图 (!a -> b, !b -> a)，当且仅当无任意变量与其否定落在同一个 SCC 内即有解！"
    },
    {
      "id": "clrs-ch34-c1",
      "type": "code",
      "title": "实现多项式时间 Vertex-Cover & 3-SAT 证书验证器（Polynomial Verifier）",
      "desc": "实现 <code>bool verify_vertex_cover(int n, const std::vector&lt;std::pair&lt;int, int&gt;&gt;&amp; edges, const std::vector&lt;int&gt;&amp; cert, int k)</code>：验证给定证书 <code>cert</code>（顶点集合）满足大小 <code>&lt;= k</code>、内部全部顶点在 <code>[0, n-1]</code> 互异有效，且图中每一条边至少有一个端点出现在 <code>cert</code> 中。运行时间 <code>O(V + E)</code>。",
      "starterCode": "#include <utility>\n#include <vector>\n\nbool verify_vertex_cover(int n, const std::vector<std::pair<int, int>>& edges,\n                         const std::vector<int>& cert, int k) {\n    return false;\n}",
      "solution": "#include <utility>\n#include <vector>\n\nbool verify_vertex_cover(int n, const std::vector<std::pair<int, int>>& edges,\n                         const std::vector<int>& cert, int k) {\n    if (static_cast<int>(cert.size()) > k) return false;\n    std::vector<bool> in_cover(n, false);\n    for (int v : cert) {\n        if (v < 0 || v >= n || in_cover[v]) return false;\n        in_cover[v] = true;\n    }\n    for (auto [u, v] : edges) {\n        if (!in_cover[u] && !in_cover[v]) return false;\n    }\n    return true;\n}",
      "harness": "#include <iostream>\nint main() {\n    std::vector<std::pair<int,int>> es{{0,1},{1,2},{2,3},{3,0}};\n    bool ok0 = verify_vertex_cover(4, es, {0, 2}, 2);\n    bool ok1 = !verify_vertex_cover(4, es, {0, 1}, 2); // 漏覆盖边 (2,3)!\n    bool ok2 = !verify_vertex_cover(4, es, {0, 1, 2}, 2); // 超出上限 k=2!\n    std::cout << (ok0 && ok1 && ok2 ? \"@@CASE_PASS:0:verifier_ok\" : \"@@CASE_FAIL:0:verifier|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "合法证书 {0,2} / 漏覆盖 {0,1} / 超额 {0,1,2}"
      ],
      "explanation": "这就是形式化 NP 定义中多项式验证器 V(x, y) 的真实代码写照。"
    },
    {
      "id": "clrs-ch34-c2",
      "type": "code",
      "title": "实现线性时间 2-SAT 求解器（展示 2-SAT ∈ P vs 3-SAT ∈ NPC 的边界悬崖）",
      "desc": "给定 <code>n</code> 个布尔变量（0..n-1）及若干 2-SAT 子句 <code>{a, neg_a, b, neg_b}</code>（表示 <code>(a 或 !a) OR (b 或 !b)</code> 必须为真）。构建 2n 个节点的蕴含图（<code>2*i</code> 代表 true，<code>2*i+1</code> 代表 false）跑 Kosaraju/Tarjan 求 SCC：存在同一变量与否定同在 SCC 返回 <code>false</code>，否则返回 <code>true</code>。",
      "starterCode": "#include <vector>\n\nstruct Clause2 { int v1; bool neg1; int v2; bool neg2; };\n\nbool solve_2sat(int n, const std::vector<Clause2>& clauses) {\n    return false;\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nstruct Clause2 { int v1; bool neg1; int v2; bool neg2; };\n\nbool solve_2sat(int n, const std::vector<Clause2>& clauses) {\n    int N = 2 * n;\n    std::vector<std::vector<int>> g(N), rg(N);\n    auto add_imp = [&](int u, int v) { g[u].push_back(v); rg[v].push_back(u); };\n    for (const auto& c : clauses) {\n        int a = 2 * c.v1 + (c.neg1 ? 1 : 0);\n        int b = 2 * c.v2 + (c.neg2 ? 1 : 0);\n        add_imp(a ^ 1, b);\n        add_imp(b ^ 1, a);\n    }\n    std::vector<bool> vis(N, false);\n    std::vector<int> ord;\n    auto dfs1 = [&](auto& self, int u) -> void {\n        vis[u] = true;\n        for (int v : g[u]) if (!vis[v]) self(self, v);\n        ord.push_back(u);\n    };\n    for (int i = 0; i < N; ++i) if (!vis[i]) dfs1(dfs1, i);\n    std::vector<int> comp(N, -1);\n    int cid = 0;\n    auto dfs2 = [&](auto& self, int u, int id) -> void {\n        comp[u] = id;\n        for (int v : rg[u]) if (comp[v] == -1) self(self, v, id);\n    };\n    for (int i = N - 1; i >= 0; --i) {\n        int u = ord[i];\n        if (comp[u] == -1) dfs2(dfs2, u, cid++);\n    }\n    for (int i = 0; i < n; ++i) {\n        if (comp[2 * i] == comp[2 * i + 1]) return false;\n    }\n    return true;\n}",
      "harness": "#include <iostream>\nint main() {\n    // (x0 OR x1) AND (!x0 OR x1) AND (x0 OR !x1) => x0=T, x1=T 可满足\n    bool s0 = solve_2sat(2, {{0,false,1,false},{0,true,1,false},{0,false,1,true}});\n    // 再加 (!x0 OR !x1) => 全部 4 种组合被锁死无解!\n    bool s1 = !solve_2sat(2, {{0,false,1,false},{0,true,1,false},{0,false,1,true},{0,true,1,true}});\n    std::cout << (s0 ? \"@@CASE_PASS:0:sat\" : \"@@CASE_FAIL:0:sat|unsat\") << \"\\n\";\n    std::cout << (s1 ? \"@@CASE_PASS:1:unsat\" : \"@@CASE_FAIL:1:unsat|sat\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "3 条可满足 2-SAT 子句 -> true",
        "4 条封死 2-SAT 子句 -> false"
      ],
      "explanation": "2-SAT 是从第 22 章 SCC 强连通分量直接跨越到第 34 章判定可满足性的惊艳应用！"
    }
  ]
};
