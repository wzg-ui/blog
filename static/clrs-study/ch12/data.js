window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch12",
  "chapterNum": "CLRS · 第 12 章",
  "title": "二叉搜索树（查询、前驱后继与 TRANSPLANT 删除）",
  "prev": {
    "dir": "ch11",
    "label": "第 11 章 · 散列表"
  },
  "next": {
    "dir": "ch13",
    "label": "第 13 章 · 红黑树（旋转与 3 种修复）"
  },
  "sections": [
    {
      "id": "bst-transplant",
      "title": "前驱/后继与 TREE-DELETE 三情形",
      "lead": "当待删节点 z 同时拥有左右子树时，找出其右子树最小节点 y（必无左孩子！）：若 y 不是 z 的直接右子，先用 y->right 移植替代 y，再用 y 移植替代 z。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch12_bst.cpp",
          "code": "#include <iostream>\n#include <vector>\n\nstruct BstNode {\n    int key;\n    BstNode *p{nullptr}, *left{nullptr}, *right{nullptr};\n};\n\nclass BST {\npublic:\n    BstNode* root{nullptr};\n\n    void transplant(BstNode* u, BstNode* v) {\n        if (!u->p) root = v;\n        else if (u == u->p->left) u->p->left = v;\n        else u->p->right = v;\n        if (v) v->p = u->p;\n    }\n\n    BstNode* minimum(BstNode* x) const {\n        while (x && x->left) x = x->left;\n        return x;\n    }\n\n    void insert(BstNode* z) {\n        BstNode *y = nullptr, *x = root;\n        while (x) { y = x; x = (z->key < x->key) ? x->left : x->right; }\n        z->p = y;\n        if (!y) root = z;\n        else if (z->key < y->key) y->left = z;\n        else y->right = z;\n    }\n\n    void erase(BstNode* z) {\n        if (!z->left) transplant(z, z->right);\n        else if (!z->right) transplant(z, z->left);\n        else {\n            BstNode* y = minimum(z->right);\n            if (y->p != z) {\n                transplant(y, y->right);\n                y->right = z->right;\n                y->right->p = y;\n            }\n            transplant(z, y);\n            y->left = z->left;\n            y->left->p = y;\n        }\n    }\n};\n\nvoid inorder(BstNode* u) {\n    if (!u) return;\n    inorder(u->left);\n    std::cout << u->key << ' ';\n    inorder(u->right);\n}\n\nint main() {\n    BST t;\n    BstNode a{15}, b{6}, c{18}, d{3}, e{7}, f{17}, g{20};\n    for (auto* p : {&a, &b, &c, &d, &e, &f, &g}) t.insert(p);\n    t.erase(&a); // 删除双子根节点 15，应被后继 17 优雅替代\n    inorder(t.root);\n    std::cout << \"(root=\" << t.root->key << \")\\n\";\n    return 0;\n}",
          "expected": "3 6 7 17 18 20 (root=17)"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 12 章避坑总结",
      "lead": "BST 最坏退化与删除操作经典漏洞。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "有序插入不平衡 BST 退化成 O(n) 链表",
          "body": "随机序列插入期望高度 <code>O(lg n)</code>，但按升序逐个插入立即退化成树高 <code>n</code> 的单链，查删全成 <code>O(n)</code>——这正是下一章红黑树必须出场的理由。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "删除双子节点直接拷贝 y->key = z->key 的陷阱",
          "body": "在带有外部指针或扩张指针引用节点地址时，只换 key 会使持有原节点指针的对象数据错乱。CLRS 采用 <code>TRANSPLANT</code> 真正挪动节点指针，保持节点对象身份与携带数据完全一致。"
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
      "id": "clrs-ch12-q1",
      "type": "chooser",
      "title": "在 BST 中，如果某个节点 x 的右子树非空，则 x 的中序「后继」（Successor）必定位于？",
      "options": [
        "x 的父亲节点",
        "x 右子树中的最左节点（MINIMUM(x->right)），且它必无左孩子",
        "x 左子树中的最右节点",
        "整棵树的根"
      ],
      "answer": 1,
      "explanation": "右子树中所有关键字都 >= x，其中最小的就是最左边那一个。"
    },
    {
      "id": "clrs-ch12-q2",
      "type": "chooser",
      "title": "如果节点 x 没有右子树，那么沿着父指针一路向上寻找 x 的后继，会在什么时候停下？",
      "options": [
        "遇到一个其父节点为空的节点",
        "遇到第一个「自己作为其父节点左孩子」的祖先，该父节点即为后继",
        "找不到直接报错",
        "走到左子树"
      ],
      "answer": 1,
      "explanation": "只要 x 一直位于祖先的右分支，该祖先都小于 x；第一次出现祖先把它当成左分支时，该祖先就是第一个比 x 大的节点。"
    },
    {
      "id": "clrs-ch12-q3",
      "type": "chooser",
      "title": "对一棵初始为空的 BST 连续顺序插入 `1, 2, 3, ..., n` 时，所有操作的总耗时为？",
      "options": [
        "Θ(n lg n)",
        "Θ(n²)",
        "Θ(n)",
        "Θ(lg n)"
      ],
      "answer": 1,
      "explanation": "第 i 次插入需要顺着右链走过 i-1 个节点，∑(i-1) = Θ(n²)。"
    },
    {
      "id": "clrs-ch12-q4",
      "type": "chooser",
      "title": "CLRS 定理 12.4 证明在「n 个互异关键字以均匀随机顺序插入」的随机构建 BST 中，期望树高是？",
      "options": [
        "Θ(sqrt(n))",
        "O(lg n)",
        "Θ(n)",
        "O(lg lg n)"
      ],
      "answer": 1,
      "explanation": "平均高约 2.99 lg n，常数依然略逊于严格平衡的红黑树，且无法抵御最坏有序输入。"
    },
    {
      "id": "clrs-ch12-f1",
      "type": "fill",
      "title": "要在 BST 中按升序依次输出全部元素，使用的遍历顺序是 ____ 遍历",
      "code": "// Sorted output order in BST: ____ traversal",
      "blanks": [
        {
          "answer": "中序",
          "accepts": [
            "中序",
            "inorder",
            "Inorder"
          ]
        }
      ],
      "explanation": "先左、再根、再右天然契合 left <= key <= right 不变式。"
    },
    {
      "id": "clrs-ch12-f2",
      "type": "fill",
      "title": "对有 n 个节点的非平衡 BST 从最小元出发反复调 TREE-SUCCESSOR 直到走完最大元，虽然单次最坏 O(h)，但全局总时间仅为 Θ(____)",
      "code": "// Visiting all n nodes via successive SUCCESSOR calls takes Θ(____)",
      "blanks": [
        {
          "answer": "n",
          "accepts": [
            "n"
          ]
        }
      ],
      "explanation": "CLRS 练习 12.2-7：树的每条边最多被向上和向下各经过 2 次，总计 O(n)。"
    },
    {
      "id": "clrs-ch12-f3",
      "type": "fill",
      "title": "当 BST 删除有两个孩子的节点 z 时，替补 y 为 z 右子树最小元，y 的左指针必定为 ____",
      "code": "// For y = MINIMUM(z->right), y->left is always ____",
      "blanks": [
        {
          "answer": "nullptr",
          "accepts": [
            "nullptr",
            "NULL",
            "NIL",
            "null",
            "空"
          ]
        }
      ],
      "explanation": "如果 y 还有左孩子，那 y 就不是最小的那个了，因此移植 y 时只需拿 y->right 填补即可。"
    },
    {
      "id": "clrs-ch12-c1",
      "type": "code",
      "title": "实现不借助全局遍历的 BST 前驱与后继查询",
      "desc": "给定带父指针的 BST 节点 <code>struct Node { int key; Node *p{nullptr}, *left{nullptr}, *right{nullptr}; };</code>，实现 <code>Node* bst_successor(Node* x)</code> 返回中序后继（若 x 是最大值则返回 <code>nullptr</code>）。",
      "starterCode": "struct Node { int key; Node *p{nullptr}, *left{nullptr}, *right{nullptr}; };\n\nNode* bst_successor(Node* x) {\n    return nullptr;\n}",
      "solution": "struct Node { int key; Node *p{nullptr}, *left{nullptr}, *right{nullptr}; };\n\nNode* bst_successor(Node* x) {\n    if (!x) return nullptr;\n    if (x->right) {\n        Node* cur = x->right;\n        while (cur->left) cur = cur->left;\n        return cur;\n    }\n    Node* y = x->p;\n    while (y && x == y->right) {\n        x = y;\n        y = y->p;\n    }\n    return y;\n}",
      "harness": "#include <iostream>\nint main() {\n    Node n15{15}, n6{6}, n18{18}, n3{3}, n7{7}, n13{13};\n    n15.left=&n6; n6.p=&n15; n15.right=&n18; n18.p=&n15;\n    n6.left=&n3; n3.p=&n6; n6.right=&n7; n7.p=&n6;\n    n7.right=&n13; n13.p=&n7;\n    bool c0 = (bst_successor(&n13) == &n15); // 沿父指针爬出右侧直达 15\n    bool c1 = (bst_successor(&n6) == &n7);\n    bool c2 = (bst_successor(&n18) == nullptr);\n    std::cout << (c0 && c1 && c2 ? \"@@CASE_PASS:0:ok\" : \"@@CASE_FAIL:0:ok|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "13 的后继跨越回根 15，6->7，18->nullptr"
      ],
      "explanation": "CLRS 12.2 TREE-SUCCESSOR 标准实现。"
    },
    {
      "id": "clrs-ch12-c2",
      "type": "code",
      "title": "验证一棵二叉树是否满足严格 BST 不变式（区间传递边界）",
      "desc": "实现 <code>bool is_valid_bst(const TNode* root)</code>：检查所有左子树键值 <code>&lt; node-&gt;val</code> 且所有右子树键值 <code>&gt; node-&gt;val</code>（不能只比直接左右孩子！需传递下界/上界，且支持 INT_MIN / INT_MAX 极值）。",
      "starterCode": "#include <limits>\n\nstruct TNode { int val; TNode *left{nullptr}, *right{nullptr}; };\n\nbool is_valid_bst(const TNode* root) {\n    return false;\n}",
      "solution": "#include <cstdint>\n#include <limits>\n\nstruct TNode { int val; TNode *left{nullptr}, *right{nullptr}; };\n\nnamespace {\nbool check(const TNode* u, int64_t lo, int64_t hi) {\n    if (!u) return true;\n    if (u->val <= lo || u->val >= hi) return false;\n    return check(u->left, lo, u->val) && check(u->right, u->val, hi);\n}\n}\n\nbool is_valid_bst(const TNode* root) {\n    return check(root, std::numeric_limits<int64_t>::min(), std::numeric_limits<int64_t>::max());\n}",
      "harness": "#include <iostream>\nint main() {\n    TNode r{10}, a{5}, b{15}, bad{6}; // bad=6 挂在 15 的左边 -> 比 10 小是非法的！\n    r.left = &a; r.right = &b; b.left = &bad;\n    bool c0 = !is_valid_bst(&r);\n    bad.val = 12;\n    bool c1 = is_valid_bst(&r);\n    std::cout << (c0 && c1 ? \"@@CASE_PASS:0:ok\" : \"@@CASE_FAIL:0:ok|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "识别右子树中藏着小于根的非法孙子节点"
      ],
      "explanation": "传递 int64_t 区间 (lo, hi) 既捕获深层子树违规，又免除 int 极值边界被当哨兵误伤。"
    }
  ]
};
