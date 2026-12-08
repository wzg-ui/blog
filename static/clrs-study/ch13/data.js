window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch13",
  "chapterNum": "CLRS · 第 13 章",
  "title": "红黑树（旋转、3 种插入修复与黑高不变式）",
  "prev": {
    "dir": "ch12",
    "label": "第 12 章 · 二叉搜索树"
  },
  "next": {
    "dir": "ch14",
    "label": "第 14 章 · 数据结构的扩张"
  },
  "sections": [
    {
      "id": "rb-properties-fixup",
      "title": "五条红黑性质与插入修复 3 种 Case",
      "lead": "新插入节点 z 默认涂成红色（不破坏任何黑高），只在违背「红不相邻」（z 与父节点均为红）时触发修复：看叔叔节点 y 的颜色！",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "Case（设父 p 为祖父 gp 的左子）",
            "条件",
            "修复动作",
            "是否终止循环"
          ],
          "rows": [
            [
              "Case 1（叔 y 为红）",
              "<code>y-&gt;color == RED</code>",
              "父 p 和叔 y 染黑，祖父 gp 染红，<code>z = gp</code> 上移两层继续",
              "否（最多 log n 次上移）"
            ],
            [
              "Case 2（叔 y 为黑，之字内侧）",
              "<code>y-&gt;color == BLACK</code> 且 <code>z == p-&gt;right</code>",
              "<code>z = p</code> 后执行 <code>LEFT-ROTATE(z)</code> 掰直为外侧直链",
              "直接落入 Case 3"
            ],
            [
              "Case 3（叔 y 为黑，同侧外侧）",
              "<code>y-&gt;color == BLACK</code> 且 <code>z == p-&gt;left</code>",
              "父 p 染黑、祖父 gp 染红，<code>RIGHT-ROTATE(gp)</code>",
              "<strong>立即合法终止！</strong>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "clrs_ch13_rbtree_insert.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <memory>\n#include <vector>\n\nenum Color { RED, BLACK };\nstruct RBNode {\n    int key{0};\n    Color color{BLACK};\n    RBNode *p{nullptr}, *left{nullptr}, *right{nullptr};\n};\n\nclass RBTree {\n    std::vector<std::unique_ptr<RBNode>> arena_;\npublic:\n    RBNode* nil;\n    RBNode* root;\n\n    RBTree() {\n        arena_.push_back(std::make_unique<RBNode>());\n        nil = arena_.back().get();\n        nil->color = BLACK;\n        nil->p = nil->left = nil->right = nil;\n        root = nil;\n    }\n\n    void left_rotate(RBNode* x) {\n        RBNode* y = x->right;\n        x->right = y->left;\n        if (y->left != nil) y->left->p = x;\n        y->p = x->p;\n        if (x->p == nil) root = y;\n        else if (x == x->p->left) x->p->left = y;\n        else x->p->right = y;\n        y->left = x;\n        x->p = y;\n    }\n\n    void right_rotate(RBNode* y) {\n        RBNode* x = y->left;\n        y->left = x->right;\n        if (x->right != nil) x->right->p = y;\n        x->p = y->p;\n        if (y->p == nil) root = x;\n        else if (y == y->p->right) y->p->right = x;\n        else y->p->left = x;\n        x->right = y;\n        y->p = x;\n    }\n\n    void insert(int key) {\n        arena_.push_back(std::make_unique<RBNode>());\n        RBNode* z = arena_.back().get();\n        z->key = key; z->color = RED; z->left = z->right = nil;\n\n        RBNode *y = nil, *x = root;\n        while (x != nil) { y = x; x = (z->key < x->key) ? x->left : x->right; }\n        z->p = y;\n        if (y == nil) root = z;\n        else if (z->key < y->key) y->left = z;\n        else y->right = z;\n\n        while (z->p->color == RED) {\n            if (z->p == z->p->p->left) {\n                RBNode* uncle = z->p->p->right;\n                if (uncle->color == RED) { // Case 1\n                    z->p->color = BLACK; uncle->color = BLACK; z->p->p->color = RED; z = z->p->p;\n                } else {\n                    if (z == z->p->right) { z = z->p; left_rotate(z); } // Case 2\n                    z->p->color = BLACK; z->p->p->color = RED; right_rotate(z->p->p); // Case 3\n                }\n            } else {\n                RBNode* uncle = z->p->p->left;\n                if (uncle->color == RED) { // Case 1 symmetric\n                    z->p->color = BLACK; uncle->color = BLACK; z->p->p->color = RED; z = z->p->p;\n                } else {\n                    if (z == z->p->left) { z = z->p; right_rotate(z); } // Case 2\n                    z->p->color = BLACK; z->p->p->color = RED; left_rotate(z->p->p); // Case 3\n                }\n            }\n        }\n        root->color = BLACK;\n    }\n\n    int verify_bh(RBNode* u) const {\n        if (u == nil) return 1;\n        if (u->color == RED && (u->left->color == RED || u->right->color == RED)) return -1;\n        int l = verify_bh(u->left), r = verify_bh(u->right);\n        if (l == -1 || r == -1 || l != r) return -1;\n        return l + (u->color == BLACK ? 1 : 0);\n    }\n};\n\nint main() {\n    RBTree rbt;\n    for (int i = 1; i <= 15; ++i) rbt.insert(i); // 故意顺序插入最坏序列！\n    std::cout << \"root=\" << rbt.root->key << \" valid_bh=\" << rbt.verify_bh(rbt.root) << '\\n';\n    return 0;\n}",
          "expected": "root=4 valid_bh=4"
        },
        {
          "type": "stepAnim",
          "id": "anim-clrs-rbtree",
          "title": "红黑树 Case 1 (染色上移) 与 Case 2+3 (左旋+右旋) 修复步进演示",
          "sub": "观察插入节点触发「双红冲突」后，如何先由 Case 1 向上传播再经 Case 2+3 旋转一次收尾",
          "scenarios": [
            {
              "label": "双红冲突：Case 2 内折 -> Case 3 旋转染色",
              "code": [
                "初始：gp(11,黑) -> p(2,红) & uncle(14,黑)",
                "插入 z(7,红) 挂在 p(2) 的右子 -> 双红!",
                "Case 2: z=p, LEFT-ROTATE(2) 掰直为 7(红)->2(红)",
                "Case 3: 7染黑, 11染红, RIGHT-ROTATE(11) -> 修复完成!"
              ],
              "steps": [
                {
                  "hl": [
                    1,
                    2
                  ],
                  "desc": "新红节点 z=7 挂在红父节点 p=2 的右侧，而叔叔节点 14 为黑色（黑高不允变）。呈「左右之字内折」，命中 Case 2！",
                  "slots": [
                    {
                      "name": "冲突节点 p(2) <-> z(7)",
                      "state": "is-error",
                      "badge": "双红违法",
                      "val": "叔节点 14 = BLACK",
                      "note": "需要掰直成同侧链"
                    }
                  ]
                },
                {
                  "hl": [
                    3
                  ],
                  "desc": "以 2 为支点左旋（LEFT-ROTATE）：现在 7 成了 11 的左子、2 成了 7 的左子，黑高依旧平衡，转化成 Case 3！",
                  "slots": [
                    {
                      "name": "Case 2 左旋后",
                      "state": "is-mut",
                      "badge": "同侧外链",
                      "val": "11(B) -> 7(R) -> 2(R)",
                      "note": "叔节点 14 仍为 B"
                    }
                  ]
                },
                {
                  "hl": [
                    4
                  ],
                  "desc": "Case 3 把新父 7 染黑、祖父 11 染红后 RIGHT-ROTATE(11)：7 成为合法黑色新子根，左右两支黑高严格相等，循环立刻结束！",
                  "slots": [
                    {
                      "name": "Case 3 修复完毕",
                      "state": "is-ok",
                      "badge": "合法红黑树",
                      "val": "7(B) -> [2(R), 11(R)->14(B)]",
                      "note": "全程仅做 2 次旋转即结束"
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
      "title": "CLRS 第 13 章避坑总结",
      "lead": "红黑树工程实现两个最容易写错的细节。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "忘记使用统一的哨兵节点 T.nil 而用 nullptr 判叔节点颜色",
          "body": "如果叶子不指向带 <code>color = BLACK</code> 的 <code>T.nil</code>，每一步都要写十几次冗长的 <code>if (uncle && uncle->color == RED)</code> 空指针判断，极易漏掉某一个分支引发 Segfault。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "插入修复末尾忘记把 root->color 强制重置为 BLACK",
          "body": "Case 1 会把红色一直往上传到根节点。跳出 while 循环后必须强制 <code>root->color = BLACK</code>（这也是整棵树黑高唯一增高 1 的时刻）。"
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
      "id": "clrs-ch13-q1",
      "type": "chooser",
      "title": "红黑树插入修复循环（RB-INSERT-FIXUP）中，单次插入在最坏情况下最多执行几次旋转？",
      "options": [
        "O(lg n) 次",
        "2 次（只在退出循环前的 Case 2 + Case 3 发生，Case 1 只染色不旋转）",
        "n 次",
        "6 次"
      ],
      "answer": 1,
      "explanation": "红黑树极优异的工程特性：插入最多 2 次旋转，删除也最多 3 次旋转，远少于 AVL 树的回溯多次旋转！"
    },
    {
      "id": "clrs-ch13-q2",
      "type": "chooser",
      "title": "下列哪条不属于 CLRS 定义的红黑树五条性质？",
      "options": [
        "根节点必须是黑色",
        "红节点的两个子节点都必须是黑色（不能有连续红节点）",
        "任意节点左右子树的实际树高差不超过 1",
        "对每个节点，从它到所有后代叶节点 T.nil 的简单路径上包含相同数目的黑色节点"
      ],
      "answer": 2,
      "explanation": "左右高度差不超过 1 是 AVL 树的约束；红黑树允许一边全是黑、另一边红黑相间（高度差至多 2 倍）。"
    },
    {
      "id": "clrs-ch13-q3",
      "type": "chooser",
      "title": "有 n 个内部节点的红黑树，其最大高度 h 的紧确上界是（证明根基）？",
      "options": [
        "lg n",
        "2 lg(n + 1)",
        "sqrt(n)",
        "n / 2"
      ],
      "answer": 1,
      "explanation": "CLRS 引理 13.1：bh >= h/2 且 n >= 2^{bh} - 1 >= 2^{h/2} - 1，两边取对数即得 h <= 2 lg(n + 1)。"
    },
    {
      "id": "clrs-ch13-q4",
      "type": "chooser",
      "title": "新插入节点 z 最初总是涂成 RED 的原因是？",
      "options": [
        "为了漂亮",
        "避免改变任何路径上的黑高（性质 5 最难恢复），若只产生「红红冲突」修复局部性好得多",
        "涂黑更慢",
        "因为叶子是红的"
      ],
      "answer": 1,
      "explanation": "插黑点会立刻把某条路径黑高 +1，影响全局；插红点只影响相邻两层且父节点黑高率超过一半直接免修复。"
    },
    {
      "id": "clrs-ch13-f1",
      "type": "fill",
      "title": "红黑树全部 NULL 叶节点统一指向同一个颜色为 BLACK 的全局共享 ____ 对象",
      "code": "// Unified sentinel leaf node: T.____ (color = BLACK)",
      "blanks": [
        {
          "answer": "nil",
          "accepts": [
            "nil",
            "NIL"
          ]
        }
      ],
      "explanation": "使用 T.nil 哨兵让所有指针边界检查和颜色读取保持完全统一。"
    },
    {
      "id": "clrs-ch13-f2",
      "type": "fill",
      "title": "插入修复中 Case 1（叔节点为红）通过将父与叔染黑、祖父染 ____ 来维持局部黑高不变",
      "code": "z->p->p->color = ____;",
      "blanks": [
        {
          "answer": "RED",
          "accepts": [
            "RED"
          ]
        }
      ],
      "explanation": "祖父及双子原本是「黑(红,红)」，翻转为「红(黑,黑)」后穿过该子树的每条路黑节点数依然恰好为 1！"
    },
    {
      "id": "clrs-ch13-f3",
      "type": "fill",
      "title": "在 C++ 标准库中，std::map、std::set、std::multimap 底层几乎全部采用 ____ 实现",
      "code": "// std::map / std::set underlying DS: ____ Tree",
      "blanks": [
        {
          "answer": "红黑树",
          "accepts": [
            "红黑树",
            "Red-Black",
            "RB",
            "red-black"
          ]
        }
      ],
      "explanation": "红黑树以仅 2 倍 log n 的高与超低插入旋转次数，保证迭代器稳定性与最坏 O(lg n) 性能。"
    },
    {
      "id": "clrs-ch13-c1",
      "type": "code",
      "title": "实现红黑树性质 1~5 自动全树不变量校验器",
      "desc": "给定带哨兵 <code>nil</code> 的节点结构 <code>struct RNode { int key; bool is_red; RNode *left, *right; };</code>，编写 <code>int check_rbtree_invariant(const RNode* root, const RNode* nil)</code>：验证 (1) 根为黑 (2) 哨兵 nil 为黑 (3) 不存在红父连红子 (4) 满足 BST 大小有序 (5) 所有到 nil 路径黑高相等。全部合法返回根节点的黑高（含根自身不含哨兵或含哨兵皆一致，这里规定返回：<strong>从 root 出发到 nil 的路径黑节点数，且定义 nil 返回 0，仅在普通黑节点 +1</strong>）；任意违反返回 <code>-1</code>。",
      "starterCode": "#include <cstdint>\n#include <limits>\n\nstruct RNode {\n    int key{0};\n    bool is_red{false};\n    RNode *left{nullptr}, *right{nullptr};\n};\n\nint check_rbtree_invariant(const RNode* root, const RNode* nil) {\n    return -1;\n}",
      "solution": "#include <cstdint>\n#include <limits>\n\nstruct RNode {\n    int key{0};\n    bool is_red{false};\n    RNode *left{nullptr}, *right{nullptr};\n};\n\nnamespace {\nint dfs_rb(const RNode* u, const RNode* nil, int64_t lo, int64_t hi) {\n    if (u == nil) return 0;\n    if (u->key <= lo || u->key >= hi) return -1;\n    if (u->is_red && (u->left->is_red || u->right->is_red)) return -1;\n    int lbh = dfs_rb(u->left, nil, lo, u->key);\n    int rbh = dfs_rb(u->right, nil, u->key, hi);\n    if (lbh == -1 || rbh == -1 || lbh != rbh) return -1;\n    return lbh + (u->is_red ? 0 : 1);\n}\n}\n\nint check_rbtree_invariant(const RNode* root, const RNode* nil) {\n    if (!nil || nil->is_red) return -1;\n    if (root == nil) return 0;\n    if (root->is_red) return -1;\n    return dfs_rb(root, nil, std::numeric_limits<int64_t>::min(), std::numeric_limits<int64_t>::max());\n}",
      "harness": "#include <iostream>\nint main() {\n    RNode nil{0, false, nullptr, nullptr};\n    nil.left = nil.right = &nil;\n    RNode a{10, false, &nil, &nil}, b{5, true, &nil, &nil}, c{15, true, &nil, &nil};\n    a.left = &b; a.right = &c;\n    int h0 = check_rbtree_invariant(&a, &nil); // 根10(黑) + 红5/红15 -> 黑高1\n    RNode d{3, true, &nil, &nil};\n    b.left = &d; // 双红违例！\n    int h1 = check_rbtree_invariant(&a, &nil);\n    std::cout << (h0 == 1 ? \"@@CASE_PASS:0:bh=1\" : \"@@CASE_FAIL:0:bh=1|\" + std::to_string(h0)) << \"\\n\";\n    std::cout << (h1 == -1 ? \"@@CASE_PASS:1:invalid=-1\" : \"@@CASE_FAIL:1:-1|\" + std::to_string(h1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "合法 3 节点红黑树 -> 黑高 1",
        "连续双红节点 -> 返回 -1"
      ],
      "explanation": "手写红黑树必须配有自动黑高校验器作为单元测试压舱石，否则旋转遗漏父指针极难肉眼发现。"
    },
    {
      "id": "clrs-ch13-c2",
      "type": "code",
      "title": "实现 BST/红黑树通用左旋操作（含父指针与子树重挂）",
      "desc": "补全 <code>void rb_left_rotate(RotNode*&amp; root, RotNode* x, RotNode* nil)</code>：绕支点 <code>x</code> 执行 CLRS 标准左旋（保证 <code>x-&gt;right != nil</code>），正确维护涉及节点的全部 <code>p</code>、<code>left</code>、<code>right</code> 及可能的 <code>root</code> 变更。",
      "starterCode": "struct RotNode {\n    int key;\n    RotNode *p, *left, *right;\n};\n\nvoid rb_left_rotate(RotNode*& root, RotNode* x, RotNode* nil) {\n}",
      "solution": "struct RotNode {\n    int key;\n    RotNode *p, *left, *right;\n};\n\nvoid rb_left_rotate(RotNode*& root, RotNode* x, RotNode* nil) {\n    RotNode* y = x->right;\n    x->right = y->left;\n    if (y->left != nil) y->left->p = x;\n    y->p = x->p;\n    if (x->p == nil) root = y;\n    else if (x == x->p->left) x->p->left = y;\n    else x->p->right = y;\n    y->left = x;\n    x->p = y;\n}",
      "harness": "#include <iostream>\nint main() {\n    RotNode nil{0, nullptr, nullptr, nullptr};\n    nil.p = nil.left = nil.right = &nil;\n    RotNode x{10, &nil, &nil, &nil}, y{20, &x, &nil, &nil}, b{15, &y, &nil, &nil};\n    x.right = &y; y.left = &b;\n    RotNode* root = &x;\n    rb_left_rotate(root, &x, &nil);\n    bool ok = (root == &y && y.p == &nil && y.left == &x && x.p == &y && x.right == &b && b.p == &x);\n    std::cout << (ok ? \"@@CASE_PASS:0:rotated\" : \"@@CASE_FAIL:0:rotated|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "绕根左旋后 6 条指针双向一致"
      ],
      "explanation": "左旋本质就是把 x-y-beta 这三条相邻链接原位做局部重连，中序遍历顺序严格不变！"
    }
  ]
};
