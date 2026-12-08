window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch19",
  "chapterNum": "CLRS · 第 19 章",
  "title": "斐波那契堆（惰性合并、CONSOLIDATE 与级联切断）",
  "prev": {
    "dir": "ch18",
    "label": "第 18 章 · B 树"
  },
  "next": {
    "dir": "ch20",
    "label": "第 20 章 · van Emde Boas 树（O(lg lg u)）"
  },
  "sections": [
    {
      "id": "fibheap-consolidate",
      "title": "惰性插入 + CONSOLIDATE 合并与 mark 级联切断",
      "lead": "平时 insert 和 decrease_key 的切断只把树简单丢进根链表（O(1)）；直到 extract_min 时才顺手用数组 A[degree] 把相同度数的根两两合并（CONSOLIDATE），维护最高度数 <= D(n) = O(lg n)。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch19_fib_heap.cpp",
          "code": "#include <algorithm>\n#include <cmath>\n#include <iostream>\n#include <limits>\n#include <vector>\n\n// 演示核心操作：Fibonacci Heap 支持 insert, min, extract_min (含 CONSOLIDATE)\nstruct FibNode {\n    int key;\n    int degree{0};\n    bool mark{false};\n    FibNode *p{nullptr}, *child{nullptr}, *left{this}, *right{this};\n    explicit FibNode(int k) : key(k) {}\n};\n\nvoid link_roots(FibNode* a, FibNode* b) { // 把 b 所在单节点插进 a 根环左侧\n    b->left = a->left; b->right = a;\n    a->left->right = b; a->left = b;\n}\n\nint main() {\n    // 模拟 4 个独立根节点 [10(d=0), 3(d=0), 7(d=0), 5(d=0)] 执行 CONSOLIDATE 合并成度互异的两棵树\n    FibNode n1(10), n2(3), n3(7), n4(5);\n    std::vector<FibNode*> roots{&n1, &n2, &n3, &n4};\n    std::vector<FibNode*> A(5, nullptr);\n\n    for (FibNode* x : roots) {\n        int d = x->degree;\n        while (A[d]) {\n            FibNode* y = A[d];\n            if (x->key > y->key) std::swap(x, y); // 让更小者 x 当父亲\n            y->p = x;\n            ++x->degree;\n            A[d] = nullptr;\n            ++d;\n        }\n        A[d] = x;\n    }\n    FibNode* mn = nullptr;\n    int distinct = 0;\n    for (FibNode* u : A) {\n        if (u) { ++distinct; if (!mn || u->key < mn->key) mn = u; }\n    }\n    std::cout << \"distinct_roots=\" << distinct << \" min=\" << mn->key << \" max_deg=\" << mn->degree << '\\n';\n    return 0;\n}",
          "expected": "distinct_roots=1 min=3 max_deg=2"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 19 章避坑总结",
      "lead": "理论神级复杂度背后的工程现实与级联切断坑点。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "decrease_key 忘记做级联切断（Cascading Cut），会让单棵子树度数爆炸破坏 O(lg n) 上界！",
          "body": "如果任意节点可以无限制丢失孩子而仍留在原地，很快就会形成高度扁平却扇出无界的树；<code>mark</code> 位保证「失掉第一个孩子时标 <code>mark=true</code>，再失第二个孩子时直接把它自己也 cut 到根链表并清零 mark」，从而锁死最小子树规模按斐波那契数列指数增长 F_{k+2} >= φ^k！"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "竞赛与产品实践中几乎从不用斐波那契堆跑 Dijkstra",
          "body": "斐波那契堆指针太多（每节点 4 个指针 + degree + mark）、内存不连续、Cache 命中极差，在真实硬件上远慢于 4-ary 堆或标准 <code>std::priority_queue</code>，主要是理论复杂度巅峰和势能分析的绝佳范例。"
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
      "id": "clrs-ch19-q1",
      "type": "chooser",
      "title": "在支持 `EXTRACT-MIN` 与 `DECREASE-KEY` 的斐波那契堆上，各操作的摊还时间复杂度分别是？",
      "options": [
        "全部 O(lg n)",
        "INSERT/MERGE/DECREASE-KEY 为 O(1)，EXTRACT-MIN 与 DELETE 为 O(lg n)",
        "全部 O(1)",
        "DECREASE-KEY 为 O(lg n)"
      ],
      "answer": 1,
      "explanation": "凭 O(1) 摊还的 decrease_key，斐波那契堆可将 Dijkstra 理论复杂度降到 O(V lg V + E)。"
    },
    {
      "id": "clrs-ch19-q2",
      "type": "chooser",
      "title": "斐波那契堆得名的真正数学原因是？",
      "options": [
        "发明者姓 Fibonacci",
        "度数至少为 k 的节点所含子树总结点数至少为斐波那契数 F_{k+2} >= φ^k，从而保证最大度数 D(n) <= floor(log_φ n) = O(lg n)",
        "节点数必须是斐波那契数",
        "树高等于 F_k"
      ],
      "answer": 1,
      "explanation": "由于每个节点至多失去一个孩子（再失第2个立刻被级联切走），按入队顺序留存的子节点最低度数至少依次为 0, 0, 1, 2, ..., k-2，累加正好导出斐波那契递推下界！"
    },
    {
      "id": "clrs-ch19-q3",
      "type": "chooser",
      "title": "执行 `DECREASE-KEY(H, x, k)` 导致 `x` 小于父节点 `y` 需剪枝时，如果 `y` 之前已经有 `y.mark == false`，则级联切断过程对 `y` 做什么？",
      "options": [
        "立刻把 y 也切到根链表",
        "把 y.mark 设为 true 后直接结束（容忍它失去这第 1 个孩子）",
        "删掉 y",
        "重新合并整棵堆"
      ],
      "answer": 1,
      "explanation": "仅当 y.mark 已经为 true（本次是失去第 2 个孩子）时才递归向上切断 y 及其标记祖先。"
    },
    {
      "id": "clrs-ch19-q4",
      "type": "chooser",
      "title": "在无向稀疏图百万节点求单源最短路竞赛中，为什么工业与 ACM 依然常用二进制 `std::priority_queue` (配合懒删除) 而不用斐波那契堆？",
      "options": [
        "二进制堆理论复杂度更低",
        "二进制堆存进连续数组，指针跳跃极少、Cache 友好且常数远小于斐波那契堆",
        "斐波那契堆不支持非负权",
        "std::priority_queue 也支持 O(1) decrease_key"
      ],
      "answer": 1,
      "explanation": "多出 log V 系数约十几倍，而指针追逐导致的 L3 Cache Miss 代价往往是几十上百倍。"
    },
    {
      "id": "clrs-ch19-f1",
      "type": "fill",
      "title": "CLRS 19 章用势能函数 Φ(H) = t(H) + 2 * m(H) 分析，其中 t(H) 是根链表树数，m(H) 是带 ____ 标记的节点数",
      "code": "// Potential: Phi(H) = t(H) + 2 * m(H), m(H) = number of ____ nodes",
      "blanks": [
        {
          "answer": "mark",
          "accepts": [
            "mark",
            "被标记",
            "marked"
          ]
        }
      ],
      "explanation": "每次把一个 marked 节点级联切到根链表时 t+1 而 m-1，所以 Φ 净减 1，恰好抵消该步递归 CUT 的真实 O(1) 花费！"
    },
    {
      "id": "clrs-ch19-f2",
      "type": "fill",
      "title": "在 EXTRACT-MIN 中确保根链表里不存在两棵度数相等的树的整理合并步骤称为 ____",
      "code": "// Pairwise degree merging step inside EXTRACT-MIN: ____",
      "blanks": [
        {
          "answer": "CONSOLIDATE",
          "accepts": [
            "CONSOLIDATE",
            "consolidate"
          ]
        }
      ],
      "explanation": "CONSOLIDATE 把任意数量的根节点合并到至多 D(n)+1 棵不同度数的二项形树。"
    },
    {
      "id": "clrs-ch19-f3",
      "type": "fill",
      "title": "斐波那契堆在节点刚作为一个新根通过 CONSOLIDATE 成为别人的孩子时，其 mark 位总是被重置为 ____",
      "code": "// In FIB-HEAP-LINK(H, y, x): y->mark = ____;",
      "blanks": [
        {
          "answer": "false",
          "accepts": [
            "false",
            "FALSE",
            "0"
          ]
        }
      ],
      "explanation": "成为新孩子时它的损失账重新清零。"
    },
    {
      "id": "clrs-ch19-c1",
      "type": "code",
      "title": "模拟斐波那契堆级联切断（Cascading Cut）链条并统计根表新增节点数",
      "desc": "给定有根森林的父指针数组 <code>parent[0..n-1]</code>（根的 parent 为 -1，且假定被切点不是根）和 <code>mark[0..n-1]</code>（0/1），当对节点 <code>x</code> 执行一次切断 + 级联切断时：先把 <code>x</code> 变成根（<code>parent[x] = -1, mark[x] = 0</code>），然后沿原父节点 <code>y</code> 向上：若 <code>y</code> 不是根，如果 <code>mark[y] == 0</code> 则置 <code>mark[y] = 1</code> 并停止；否则把 <code>y</code> 也变成根（<code>parent[y] = -1, mark[y] = 0</code>）并继续对原父向上检查。实现 <code>int simulate_cascading_cut(std::vector&lt;int&gt;&amp; parent, std::vector&lt;int&gt;&amp; mark, int x)</code> 返回本次共切出了多少个新根节点（包括 x 本身）。",
      "starterCode": "#include <vector>\n\nint simulate_cascading_cut(std::vector<int>& parent, std::vector<int>& mark, int x) {\n    return 0;\n}",
      "solution": "#include <vector>\n\nint simulate_cascading_cut(std::vector<int>& parent, std::vector<int>& mark, int x) {\n    int y = parent[x];\n    if (y == -1) return 0;\n    parent[x] = -1;\n    mark[x] = 0;\n    int cuts = 1;\n    while (y != -1 && parent[y] != -1) {\n        if (mark[y] == 0) {\n            mark[y] = 1;\n            break;\n        }\n        int next_y = parent[y];\n        parent[y] = -1;\n        mark[y] = 0;\n        ++cuts;\n        y = next_y;\n    }\n    return cuts;\n}",
      "harness": "#include <iostream>\nint main() {\n    // 链: 0(根) <- 1(mark=1) <- 2(mark=1) <- 3(要切的x)\n    std::vector<int> p{-1, 0, 1, 2}, m{0, 1, 1, 0};\n    int c0 = simulate_cascading_cut(p, m, 3); // 切掉 3，递归切掉 2、1，到达根 0 停 -> 3 个新根\n    // 另一分支未标记: 0 <- 1(mark=0) <- 2\n    std::vector<int> p2{-1, 0, 1}, m2{0, 0, 0};\n    int c1 = simulate_cascading_cut(p2, m2, 2); // 只切掉 2，并把 1 标为 mark=1 -> 1 个新根\n    std::cout << (c0 == 3 ? \"@@CASE_PASS:0:3\" : \"@@CASE_FAIL:0:3|\" + std::to_string(c0)) << \"\\n\";\n    std::cout << (c1 == 1 && m2[1] == 1 ? \"@@CASE_PASS:1:1,m=1\" : \"@@CASE_FAIL:1:1|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "连续两级 marked 祖先触发级联 3 切断",
        "未标记祖先仅设 mark=1 停止"
      ],
      "explanation": "精准还原 CLRS 19.3 CUT + CASCADING-CUT 状态流转。"
    },
    {
      "id": "clrs-ch19-c2",
      "type": "code",
      "title": "模拟 CONSOLIDATE 度数合并且返回合并后剩余根节点数",
      "desc": "给定当前根链表中各根节点的度数列表 <code>degrees</code>，执行合并（若数组 A 中已有同度数 d 的根，则合并两者生成度数 d+1 继续尝试放到 d+1 位置），实现 <code>int consolidate_root_count(const std::vector&lt;int&gt;&amp; degrees)</code> 返回合并完成后还剩多少个根节点（且各自度数全互异）。",
      "starterCode": "#include <vector>\n\nint consolidate_root_count(const std::vector<int>& degrees) {\n    return 0;\n}",
      "solution": "#include <vector>\n\nint consolidate_root_count(const std::vector<int>& degrees) {\n    std::vector<bool> has(64, false);\n    for (int d : degrees) {\n        int cur = d;\n        while (cur < 64 && has[cur]) {\n            has[cur] = false;\n            ++cur;\n        }\n        if (cur < 64) has[cur] = true;\n    }\n    int cnt = 0;\n    for (bool b : has) if (b) ++cnt;\n    return cnt;\n}",
      "harness": "#include <iostream>\nint main() {\n    int r0 = consolidate_root_count({0, 0, 0, 0}); // 0+0->1, 0+0->1, 1+1->2 -> 1个(度2)\n    int r1 = consolidate_root_count({0, 1, 0});    // 0+0->1, 1+1->2 -> 1个(度2)\n    int r2 = consolidate_root_count({0, 1, 2});    // 全互异 -> 3个\n    std::cout << (r0 == 1 && r1 == 1 && r2 == 3 ? \"@@CASE_PASS:0:1,1,3\" : \"@@CASE_FAIL:0:err|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "本质等价于二进制加法 popcount 统计"
      ],
      "explanation": "CONSOLIDATE 的度数进位合并规律和二进制加法进位完全同构！"
    }
  ]
};
