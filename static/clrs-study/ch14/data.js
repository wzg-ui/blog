window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch14",
  "chapterNum": "CLRS · 第 14 章",
  "title": "数据结构的扩张（顺序统计树与区间树）",
  "prev": {
    "dir": "ch13",
    "label": "第 13 章 · 红黑树"
  },
  "next": {
    "dir": "ch15",
    "label": "第 15 章 · 动态规划（Part IV）"
  },
  "sections": [
    {
      "id": "augmenting-theorem",
      "title": "扩张四步法与区间重叠判定树",
      "lead": "定理 14.1：若扩张属性 f(x) 仅由 x 本身及 x.left、x.right 的属性决定，则红黑树旋转与插删全部只增加常数次更新，维持 O(lg n) 不变！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch14_order_interval.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n\n// 扩张节点示例：同时维护 size（用于第 k 小）与 interval/max_hi（用于区间重叠查询）\nstruct AugNode {\n    int lo, hi;\n    int max_hi;\n    int sz{1};\n    AugNode *left{nullptr}, *right{nullptr};\n};\n\nvoid pull(AugNode* u) {\n    u->sz = 1 + (u->left ? u->left->sz : 0) + (u->right ? u->right->sz : 0);\n    u->max_hi = u->hi;\n    if (u->left) u->max_hi = std::max(u->max_hi, u->left->max_hi);\n    if (u->right) u->max_hi = std::max(u->max_hi, u->right->max_hi);\n}\n\n// OS-SELECT: 1-based 第 k 小节点\nconst AugNode* os_select(const AugNode* x, int k) {\n    int r = (x->left ? x->left->sz : 0) + 1;\n    if (k == r) return x;\n    if (k < r) return os_select(x->left, k);\n    return os_select(x->right, k - r);\n}\n\n// INTERVAL-SEARCH: 查找任意与 [qlo, qhi] 重叠的节点\nconst AugNode* interval_search(const AugNode* x, int qlo, int qhi) {\n    while (x && (qhi < x->lo || x->hi < qlo)) {\n        if (x->left && x->left->max_hi >= qlo) x = x->left;\n        else x = x->right;\n    }\n    return x;\n}\n\nint main() {\n    AugNode n1{5, 8, 8}, n2{16, 21, 21}, n3{25, 30, 30};\n    n2.left = &n1; n2.right = &n3;\n    pull(&n2);\n    auto* kth = os_select(&n2, 3);\n    auto* hit = interval_search(&n2, 6, 7);\n    std::cout << \"3rd_lo=\" << kth->lo << \" hit=\" << (hit ? hit->lo : -1) << '\\n';\n    return 0;\n}",
          "expected": "3rd_lo=25 hit=5"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 14 章避坑总结",
      "lead": "扩张子树数据时最易踩中的旋转漏维护问题。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "旋转 left_rotate(x) / right_rotate(y) 后忘记按先子后父顺序刷新属性",
          "body": "旋转把 <code>x</code> 降为 <code>y</code> 的子节点！因此<strong>必须先更新 <code>x->sz / max_hi</code>，再更新 <code>y->sz / max_hi</code></strong>；写反顺序会算出过期脏数据。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "试图把全局下标（rank）直接存进节点造成维护成本变 O(n)",
          "body": "如果存节点自己的绝对排名 rank，插删最小元素时后续 n 个节点都要改一遍！只有存「子树大小 size」这样局部可聚合的值才能在 O(lg n) 路径上修完。"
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
      "id": "clrs-ch14-q1",
      "type": "chooser",
      "title": "为什么顺序统计树在节点中存的是子树节点数 `size`，而不是直接存它在全树中的绝对排名 `rank`？",
      "options": [
        "存 rank 占用更多位",
        "插入一个新最小值会令所有 n 个现有节点的绝对排名全部失效，导致维护从 O(lg n) 退化为 O(n)",
        "rank 无法用中序计算",
        "size 只能算偶数"
      ],
      "answer": 1,
      "explanation": "定理 14.1：扩张字段必须只依赖节点自身及其直接子节点（可自底向上局部合并），这样插删只修改从根到叶路径上的 O(lg n) 个节点。"
    },
    {
      "id": "clrs-ch14-q2",
      "type": "chooser",
      "title": "对支点 x 执行 `LEFT-ROTATE(x)` 后（y 为原右子成为新父），应当以什么顺序重算扩张属性 `sz / max_hi`？",
      "options": [
        "先更新 y 再更新 x",
        "先更新 x（此时它是 y 的左孩子），再更新 y",
        "只需更新 x",
        "不用更新"
      ],
      "answer": 1,
      "explanation": "旋转后 x 在 y 下面，y 的新属性依赖刚变更过右孩子后的 x。"
    },
    {
      "id": "clrs-ch14-q3",
      "type": "chooser",
      "title": "区间树执行 `INTERVAL-SEARCH(T, i)` 当且仅当什么条件成立时选择进入左子树而不去右子树？",
      "options": [
        "x->left != nil 且 x->left->max >= i.low（即使左侧没命中，右子树也绝对不可能存在命中区间了吗？是的，因为左子树最大值已>=i.low 且不重叠意味着 left 里存在右端足够大但左端大于 i.high？不——若左没命中，定理证明右边也必定没有重叠区间！）",
        "永远先走右子树",
        "x->left->low <= i.high",
        "随机选择"
      ],
      "answer": 0,
      "explanation": "CLRS 定理 14.2 极其精妙：如果 x->left != nil 且 x->left->max >= i.low，若最终在左子树竟没找到重叠区间，那么整个右子树（low >= x->left 最大 low）全都会 > i.high，也一定找不到！"
    },
    {
      "id": "clrs-ch14-q4",
      "type": "chooser",
      "title": "在静态或离散化值域上的前缀和查询中，哪种结构本质上与顺序统计树解决相同问题但写起来更短？",
      "options": [
        "链式前向星",
        "权值线段树或树状数组上的 Kth 倍增二分",
        "单调栈",
        "邻接矩阵"
      ],
      "answer": 1,
      "explanation": "动态未知值域用顺序统计树/平衡树（如 GNU pb_ds tree_order_statistics_node_update），离散化/静态值域用树状数组更轻快。"
    },
    {
      "id": "clrs-ch14-f1",
      "type": "fill",
      "title": "区间 [a, b] 与 [c, d] 发生重叠（Overlap）的充要条件是 a <= d 且 ____ <= b",
      "code": "bool overlap(int a, int b, int c, int d) { return a <= d && ____ <= b; }",
      "blanks": [
        {
          "answer": "c",
          "accepts": [
            "c"
          ]
        }
      ],
      "explanation": "互不相交只有 b < c 或 d < a，取反即得 a <= d && c <= b。"
    },
    {
      "id": "clrs-ch14-f2",
      "type": "fill",
      "title": "在顺序统计树中计算节点 x 排名（OS-RANK）时，沿着父亲指针向上爬，每当 x 是父亲的 ____ 孩子时把父亲及左兄子树大小累加进排名",
      "code": "if (y == y->p->____) r += y->p->left->sz + 1;",
      "blanks": [
        {
          "answer": "right",
          "accepts": [
            "right"
          ]
        }
      ],
      "explanation": "走到父亲左子上面不需要加，只有来自右边才意味着刚刚越过了父亲及其整个左子树。"
    },
    {
      "id": "clrs-ch14-f3",
      "type": "fill",
      "title": "区间树节点额外维护的核心聚合属性：以该节点为根的子树中所有区间的最大 ____ 端点",
      "code": "// Interval tree node stores: max(high) of its subtree",
      "blanks": [
        {
          "answer": "右",
          "accepts": [
            "右",
            "high",
            "hi"
          ]
        }
      ],
      "explanation": "子树键以 low 排 BST，扩张字段维护 max_high。"
    },
    {
      "id": "clrs-ch14-c1",
      "type": "code",
      "title": "实现带父指针顺序统计树的 OS-RANK(x) 计算",
      "desc": "给定已经维护好正确 <code>sz</code> 的带父指针树节点 <code>struct OSNode { int key, sz; OSNode *p, *left, *right; };</code>，实现 <code>int os_rank(const OSNode* root, const OSNode* x)</code> 返回节点 <code>x</code> 在中序中的 1-based 排名。",
      "starterCode": "struct OSNode {\n    int key{0}, sz{1};\n    OSNode *p{nullptr}, *left{nullptr}, *right{nullptr};\n};\n\nint os_rank(const OSNode* root, const OSNode* x) {\n    return 0;\n}",
      "solution": "struct OSNode {\n    int key{0}, sz{1};\n    OSNode *p{nullptr}, *left{nullptr}, *right{nullptr};\n};\n\nint os_rank(const OSNode* root, const OSNode* x) {\n    int r = (x->left ? x->left->sz : 0) + 1;\n    const OSNode* y = x;\n    while (y != root) {\n        if (y == y->p->right) {\n            r += (y->p->left ? y->p->left->sz : 0) + 1;\n        }\n        y = y->p;\n    }\n    return r;\n}",
      "harness": "#include <iostream>\nint main() {\n    // Tree: 20(sz=5) -> left 10(sz=3) [5(1), 15(1)], right 30(sz=1)\n    OSNode n5{5,1}, n15{15,1}, n10{10,3}, n30{30,1}, n20{20,5};\n    n20.left=&n10; n10.p=&n20; n20.right=&n30; n30.p=&n20;\n    n10.left=&n5; n5.p=&n10; n10.right=&n15; n15.p=&n10;\n    bool ok = (os_rank(&n20,&n5)==1 && os_rank(&n20,&n10)==2 &&\n               os_rank(&n20,&n15)==3 && os_rank(&n20,&n20)==4 && os_rank(&n20,&n30)==5);\n    std::cout << (ok ? \"@@CASE_PASS:0:1..5\" : \"@@CASE_FAIL:0:1..5|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "全树 5 个节点 os_rank 严格返回 1..5"
      ],
      "explanation": "仅沿当前节点到根路径爬行 O(lg n) 步即可精确算得任意元素全局排名。"
    },
    {
      "id": "clrs-ch14-c2",
      "type": "code",
      "title": "实现时间区间最大并发覆盖点查询（扫描线思维 / 区间扩张思考题 14.1）",
      "desc": "给定一串会议时间闭区间 <code>[start, end]</code>（若存在某一时刻 <code>t</code> 被最多会议同时覆盖，即若开区间则在端点一致时注意闭区间要求 <code>t ∈ [start, end]</code> 算重叠），实现 <code>int max_overlapping_point(const std::vector&lt;std::pair&lt;int, int&gt;&gt;&amp; intervals)</code>：返回任一时刻最多同时重叠的区间总数（如 [1,5] 和 [5,8] 在点 5 算重叠=2）。提示：所有 start 视作 +1（排序优先于 end），所有 end 视作 -1 排序扫过一遍，O(n lg n) 完成！",
      "starterCode": "#include <utility>\n#include <vector>\n\nint max_overlapping_point(const std::vector<std::pair<int, int>>& intervals) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <utility>\n#include <vector>\n\nint max_overlapping_point(const std::vector<std::pair<int, int>>& intervals) {\n    // 闭区间同一时刻：+1(delta=-1 在排序中放前面) 还是用 (pos, type) 其中 start type=0, end type=1\n    struct Ev { int pos; int is_end; int delta; };\n    std::vector<Ev> evs;\n    evs.reserve(intervals.size() * 2);\n    for (auto [l, r] : intervals) {\n        evs.push_back({l, 0, +1});\n        evs.push_back({r, 1, -1});\n    }\n    std::sort(evs.begin(), evs.end(), [](const Ev& a, const Ev& b) {\n        if (a.pos != b.pos) return a.pos < b.pos;\n        return a.is_end < b.is_end; // 同一时刻先加起点再减终点\n    });\n    int cur = 0, best = 0;\n    for (const auto& e : evs) {\n        cur += e.delta;\n        best = std::max(best, cur);\n    }\n    return best;\n}",
      "harness": "#include <iostream>\nint main() {\n    int r0 = max_overlapping_point({{1,5}, {5,8}, {2,6}}); // 点5被三个区间同时覆盖 -> 3\n    int r1 = max_overlapping_point({{1,2}, {3,4}, {5,6}}); // 不重叠 -> 1\n    std::cout << (r0 == 3 ? \"@@CASE_PASS:0:3\" : \"@@CASE_FAIL:0:3|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 1 ? \"@@CASE_PASS:1:1\" : \"@@CASE_FAIL:1:1|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "闭区间交点最大重叠 -> 3",
        "两两分离 -> 1"
      ],
      "explanation": "同一时刻先处理进入(+1)再处理离开(-1)精确实现闭区间重叠语义；在动态插入/删除区间下，CLRS 14-1 展示了如何用扩张红黑树（维护前缀和与最大前缀和子树属性）在线维持该最值。"
    }
  ]
};
