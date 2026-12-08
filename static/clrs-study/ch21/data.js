window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch21",
  "chapterNum": "CLRS · 第 21 章",
  "title": "用于不相交集合的数据结构（并查集 O(α(n))）",
  "prev": {
    "dir": "ch20",
    "label": "第 20 章 · van Emde Boas 树"
  },
  "next": {
    "dir": "ch22",
    "label": "第 22 章 · 基本图算法（Part VI）"
  },
  "sections": [
    {
      "id": "dsu-rank-compress",
      "title": "按秩合并 + 路径压缩，以及带权并查集",
      "lead": "rank[x] 是节点高度的上界（只受按秩合并影响，路径压缩时一般保持 rank 不变）。当需要维护集合内元素相对关系（如食物链 / 差分约束），给父指针边加上偏移量 dist[x]。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch21_dsu_weighted.cpp",
          "code": "#include <iostream>\n#include <numeric>\n#include <vector>\n\nclass DSU {\n    std::vector<int> fa_, rank_;\npublic:\n    explicit DSU(int n) : fa_(n), rank_(n, 0) {\n        std::iota(fa_.begin(), fa_.end(), 0);\n    }\n    int find(int x) {\n        return fa_[x] == x ? x : (fa_[x] = find(fa_[x]));\n    }\n    bool unite(int x, int y) {\n        int rx = find(x), ry = find(y);\n        if (rx == ry) return false;\n        if (rank_[rx] < rank_[ry]) std::swap(rx, ry);\n        fa_[ry] = rx;\n        if (rank_[rx] == rank_[ry]) ++rank_[rx];\n        return true;\n    }\n};\n\nint main() {\n    DSU dsu(6);\n    dsu.unite(0, 1); dsu.unite(2, 3); dsu.unite(1, 3);\n    std::cout << \"same(0,2)=\" << (dsu.find(0) == dsu.find(2))\n              << \" same(0,5)=\" << (dsu.find(0) == dsu.find(5)) << '\\n';\n    return 0;\n}",
          "expected": "same(0,2)=1 same(0,5)=0"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 21 章避坑总结",
      "lead": "并查集工程常见疏漏。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "unite 里写了 fa[y] = find(x) 而不是把根节点连向根节点",
          "body": "<code>fa[y] = rx</code> 只拆掉了 y 一支而把 y 原来整棵子树和老祖宗断开了！等号左边必须是 <code>ry = find(y)</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "可持久化或可撤销并查集（Rollback DSU）不能做路径压缩！",
          "body": "路径压缩破坏了原始父指针历史快照，回滚时无法还原；可撤销并查集只用<strong>按秩（或按大小）合并</strong>，依然保证每次查询 <code>O(lg n)</code> 且用一个撤销栈轻松回退。"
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
      "id": "clrs-ch21-q1",
      "type": "chooser",
      "title": "CLRS 定理 21.14 证明，同时采用「按秩合并」和「路径压缩」后，m 次并查集操作在 n 个元素上的最坏总时间为？",
      "options": [
        "O(m lg n)",
        "O(m α(n))，其中 α(n) <= 4 对宇宙尺度的输入几乎视为常数",
        "O(m + n lg n)",
        "严格 O(m)"
      ],
      "answer": 1,
      "explanation": "Tarjan 经典分析导出极缓慢增长的反阿克曼函数 α(n)。"
    },
    {
      "id": "clrs-ch21-q2",
      "type": "chooser",
      "title": "如果在并查集中仅仅使用「路径压缩」而完全不做「按秩合并」（或者只做按秩合并），时间复杂度分别是？",
      "options": [
        "都是 O(m α(n))",
        "均退化为对数级（单次平摊或最坏 O(lg n)）",
        "退化为 O(n²)",
        "无法正确合并"
      ],
      "answer": 1,
      "explanation": "必须双启发式合璧才达到 O(α(n))，缺一即停留在对数阶（如均摊 O(lg n)）。"
    },
    {
      "id": "clrs-ch21-q3",
      "type": "chooser",
      "title": "需要支持「撤销上一次合并操作」（如线段树分治离线判二分图）时，并查集必须放弃哪项优化？",
      "options": [
        "按大小合并",
        "按秩合并",
        "路径压缩（路径压缩原地改写父指针导致状态破坏且均摊失效）",
        "初始自环"
      ],
      "answer": 2,
      "explanation": "按秩合并保证树高严格 <= lg n 而不修改路径结构，每次 unite 至多修改 fa 与 sz/rank 两个值，入栈即可 O(1) 撤销。"
    },
    {
      "id": "clrs-ch21-q4",
      "type": "chooser",
      "title": "带权并查集（维护节点到根路径权值和 `d[x]`）在 `find(x)` 执行路径压缩递归回溯时，更新 `d[x]` 的正确顺序是？",
      "options": [
        "先更新 fa[x] 再算 d[x]",
        "先递归保存老父亲 old_fa = fa[x] 并先调用 find(old_fa) 让它刷新好，再执行 d[x] += d[old_fa] 和 fa[x] = root",
        "不需要更新 d[x]",
        "在 unite 时顺便改所有后代"
      ],
      "answer": 1,
      "explanation": "必须先自顶向下把父亲的权值累加到根，回溯时才用最新的 d[old_fa] 更新自身 d[x]。"
    },
    {
      "id": "clrs-ch21-f1",
      "type": "fill",
      "title": "按秩合并时，仅当两棵待合并树根节点的 ____ 严格相等时，合并后的新根此值才加 1",
      "code": "if (rank_[rx] == rank_[ry]) ++____[rx];",
      "blanks": [
        {
          "answer": "rank_",
          "accepts": [
            "rank_",
            "rank"
          ]
        }
      ],
      "explanation": "矮树挂高树上面高树高度不变；仅两棵等高树相接才会增高 1。"
    },
    {
      "id": "clrs-ch21-f2",
      "type": "fill",
      "title": "在 Tarjan 离线 LCA（最近公共祖先）算法中，利用 ____ 并查集记录已回溯子树的祖先代表以实现 O((n+q)α(n))",
      "code": "// Tarjan offline LCA uses Disjoint-Set (____-Find)",
      "blanks": [
        {
          "answer": "Union",
          "accepts": [
            "Union",
            "并查集",
            "union"
          ]
        }
      ],
      "explanation": "CLRS 思考题 21-3：深度优先遍历回溯时把子树根并入父节点并指定 ancestor[find(u)] = u。"
    },
    {
      "id": "clrs-ch21-f3",
      "type": "fill",
      "title": "反阿克曼函数 α(n) 对任意可写出的输入 n <= 2^{2^{65536}} 都不超过常数 ____",
      "code": "// For all conceivable universe sizes, alpha(n) <= ____",
      "blanks": [
        {
          "answer": "4",
          "accepts": [
            "4"
          ]
        }
      ],
      "explanation": "CLRS 定理证毕后特别指出实际所有能放进地球存储器的数据 α(n) <= 4。"
    },
    {
      "id": "clrs-ch21-c1",
      "type": "code",
      "title": "实现带权并查集判定区间累加和约束是否自洽（ACM / 竞赛高频题）",
      "desc": "给定一系列形如「某两个节点前缀和之差 <code>val[u] - val[v] == w</code>」的等式，实现 <code>int count_contradictions(int n, const std::vector&lt;std::tuple&lt;int, int, int&gt;&gt;&amp; eqs)</code>（节点 0..n-1）：按顺序处理每条约束 <code>{u, v, w}</code>，若与先前已建立的约束集合存在数学矛盾（同集合但差值不等），跳过该条并计 1 次矛盾；否则合并。返回总矛盾条数。",
      "starterCode": "#include <tuple>\n#include <vector>\n\nint count_contradictions(int n, const std::vector<std::tuple<int, int, int>>& eqs) {\n    return 0;\n}",
      "solution": "#include <numeric>\n#include <tuple>\n#include <vector>\n\nint count_contradictions(int n, const std::vector<std::tuple<int, int, int>>& eqs) {\n    std::vector<int> fa(n), diff(n, 0); // diff[x] = val[x] - val[fa[x]]\n    std::iota(fa.begin(), fa.end(), 0);\n    auto find = [&](auto& self, int x) -> int {\n        if (fa[x] == x) return x;\n        int f = fa[x];\n        int r = self(self, f);\n        diff[x] += diff[f];\n        return fa[x] = r;\n    };\n    int bad = 0;\n    for (auto [u, v, w] : eqs) {\n        int ru = find(find, u), rv = find(find, v);\n        if (ru == rv) {\n            if (diff[u] - diff[v] != w) ++bad;\n        } else {\n            // 令 val[ru] - val[rv] 满足 (diff[u]+val[ru]) - (diff[v]+val[rv]) == w\n            fa[ru] = rv;\n            diff[ru] = w + diff[v] - diff[u];\n        }\n    }\n    return bad;\n}",
      "harness": "#include <iostream>\nint main() {\n    // 0-1=5, 1-2=3 => 0-2=8; 接着给 0-2=10(矛盾!), 再给 2-0=-8(相容)\n    int b0 = count_contradictions(4, {{0,1,5}, {1,2,3}, {0,2,10}, {2,0,-8}});\n    std::cout << (b0 == 1 ? \"@@CASE_PASS:0:1\" : \"@@CASE_FAIL:0:1|\" + std::to_string(b0)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "带权并查集校验 val[u]-val[v]==w 识别 1 条矛盾"
      ],
      "explanation": "diff[x] 表示 x 相对父节点的偏移，向量相加合并极其严谨，是解决「狡猾的商人 / 食物链」的通用模板。"
    },
    {
      "id": "clrs-ch21-c2",
      "type": "code",
      "title": "实现扩展域并查集（种类并查集）判定二分图（无奇环）",
      "desc": "给定 <code>n</code> 个节点（0..n-1）和无向边列表 <code>edges</code>，使用扩展域并查集（为每个节点 <code>u</code> 建同侧域 <code>u</code> 与异侧域 <code>u + n</code>）实现 <code>bool is_bipartite_dsu(int n, const std::vector&lt;std::pair&lt;int, int&gt;&gt;&amp; edges)</code>。",
      "starterCode": "#include <utility>\n#include <vector>\n\nbool is_bipartite_dsu(int n, const std::vector<std::pair<int, int>>& edges) {\n    return true;\n}",
      "solution": "#include <numeric>\n#include <utility>\n#include <vector>\n\nbool is_bipartite_dsu(int n, const std::vector<std::pair<int, int>>& edges) {\n    std::vector<int> fa(2 * n);\n    std::iota(fa.begin(), fa.end(), 0);\n    auto find = [&](auto& self, int x) -> int {\n        return fa[x] == x ? x : (fa[x] = self(self, fa[x]));\n    };\n    auto unite = [&](int x, int y) {\n        int rx = find(find, x), ry = find(find, y);\n        if (rx != ry) fa[rx] = ry;\n    };\n    for (auto [u, v] : edges) {\n        if (find(find, u) == find(find, v)) return false; // 同一边两端已同色 -> 奇环!\n        unite(u, v + n);\n        unite(v, u + n);\n    }\n    return true;\n}",
      "harness": "#include <iostream>\nint main() {\n    bool c0 = is_bipartite_dsu(4, {{0,1},{1,2},{2,3},{3,0}}); // 偶环 -> true\n    bool c1 = !is_bipartite_dsu(3, {{0,1},{1,2},{2,0}});      // 三角形奇环 -> false\n    std::cout << (c0 && c1 ? \"@@CASE_PASS:0:ok\" : \"@@CASE_FAIL:0:ok|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "扩展域并查集判定四元偶环与三元奇环"
      ],
      "explanation": "扩展域并查集天然支持离线或在线（一条边一条边喂入）随时判定二分图破坏时刻。"
    }
  ]
};
