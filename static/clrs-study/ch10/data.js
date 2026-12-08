window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch10",
  "chapterNum": "CLRS · 第 10 章",
  "title": "基本数据结构（栈、队列、哨兵链表与 LCRS 树）",
  "prev": {
    "dir": "ch9",
    "label": "第 9 章 · 中位数和顺序统计量"
  },
  "next": {
    "dir": "ch11",
    "label": "第 11 章 · 散列表"
  },
  "sections": [
    {
      "id": "sentinel-ring",
      "title": "哨兵双向循环链表 nil 与左孩子右兄弟有根树",
      "lead": "引入唯一的哑节点 nil 连接表头与表尾，LIST-INSERT 与 LIST-DELETE 简化为 4 行直觉指针赋值，彻底消灭 head/tail 判空分支！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch10_sentinel_lcrs.cpp",
          "code": "#include <iostream>\n#include <vector>\n\nstruct Node {\n    int key;\n    Node *prev, *next;\n};\n\nstruct SentinelList {\n    Node nil;\n    SentinelList() { nil.key = 0; nil.prev = &nil; nil.next = &nil; }\n    void push_front(Node* x) {\n        x->next = nil.next;\n        nil.next->prev = x;\n        nil.next = x;\n        x->prev = &nil;\n    }\n    void remove(Node* x) {\n        x->prev->next = x->next;\n        x->next->prev = x->prev;\n    }\n};\n\n// 左孩子-右兄弟（LCRS）用 O(N) 静态结构表示任意度数多叉树\nstruct LcrsNode { int val; int left_child{-1}; int right_sibling{-1}; };\n\nvoid traverse_lcrs(const std::vector<LcrsNode>& tree, int u) {\n    if (u == -1) return;\n    std::cout << tree[u].val << ' ';\n    traverse_lcrs(tree, tree[u].left_child);\n    traverse_lcrs(tree, tree[u].right_sibling);\n}\n\nint main() {\n    SentinelList lst;\n    Node a{10, nullptr, nullptr}, b{20, nullptr, nullptr};\n    lst.push_front(&a);\n    lst.push_front(&b);\n    lst.remove(&a);\n    std::cout << \"head=\" << lst.nil.next->key << \" tree=\";\n\n    std::vector<LcrsNode> t{{1, 1, -1}, {2, -1, 2}, {3, -1, -1}};\n    traverse_lcrs(t, 0);\n    std::cout << '\\n';\n    return 0;\n}",
          "expected": "head=20 tree=1 2 3 "
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 10 章避坑总结",
      "lead": "基础线性结构经典数组越界错误。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "循环队列 head == tail 同时代表空与满导致二义性",
          "body": "留空一个槽位判满 <code>(tail + 1) % cap == head</code>，或者额外维护独立元素计数器 <code>count</code>，否则无法区分满队列与空队列。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "在数组游标实现多个并行链表时不维护自由链表（Free List）造成内存泄露",
          "body": "CLRS 10.3 强调：在无指针/静态内存池下删掉节点时必须把它挂回栈式的 <code>free_head</code> 单链表中复用下标。"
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
      "id": "clrs-ch10-q1",
      "type": "chooser",
      "title": "CLRS 在双向循环链表中引入哨兵对象 `L.nil` 后，最大的工程收益是？",
      "options": [
        "节省内存",
        "把表头、表尾与中间节点的插入/删除边界条件统一为完全一致的无分支代码",
        "能支持 O(1) 随机下标访问",
        "允许按值排序"
      ],
      "answer": 1,
      "explanation": "无论删除首元还是末元，x->prev 和 x->next 必定是非空有效节点（至多指向 L.nil）。"
    },
    {
      "id": "clrs-ch10-q2",
      "type": "chooser",
      "title": "对于任意多叉有根树（每个节点孩子数目完全未知甚至成千上万），CLRS 10.4 推荐的固定每节点 3 指针（O(n) 总空间）表示法是？",
      "options": [
        "邻接矩阵",
        "左孩子右兄弟表示法（left-child, right-sibling）",
        "二叉堆数组",
        "哈希桶"
      ],
      "answer": 1,
      "explanation": "每个节点无论有多少儿子，始终只存 p, left_child, right_sibling 三个指针，总空间严格 O(n)。"
    },
    {
      "id": "clrs-ch10-q3",
      "type": "chooser",
      "title": "使用固定大小 N 的数组实现循环队列且预留一个空位区分空满时，该队列最多能容纳几个有效元素？",
      "options": [
        "N 个",
        "N - 1 个",
        "N + 1 个",
        "N / 2 个"
      ],
      "answer": 1,
      "explanation": "(tail + 1) % N == head 即视为队满，刚好空出 1 个位置。"
    },
    {
      "id": "clrs-ch10-q4",
      "type": "chooser",
      "title": "CLRS 练习 10.1-6：用两个栈 `in_st` 和 `out_st` 实现一个队列时，每次入队/出队的平摊时间复杂度是？",
      "options": [
        "O(n)",
        "O(lg n)",
        "O(1) 平摊（每个元素至多进出两栈各一次）",
        "O(n²)"
      ],
      "answer": 2,
      "explanation": "只有当 out_st 为空时才把 in_st 全部倒过来，每个元素总搬运次数有常数上界。"
    },
    {
      "id": "clrs-ch10-f1",
      "type": "fill",
      "title": "当循环队列容量为 cap 且保留 1 个空位判满时，队列已满条件为 (tail + 1) % cap == ____",
      "code": "bool full() const { return (tail + 1) % cap == ____; }",
      "blanks": [
        {
          "answer": "head",
          "accepts": [
            "head"
          ]
        }
      ],
      "explanation": "tail 紧追在 head 后面一步时不能再写入。"
    },
    {
      "id": "clrs-ch10-f2",
      "type": "fill",
      "title": "仅使用两个指针实现任意有根树表示法时，这两个指针分别是 left_child 与 ____",
      "code": "// Node stores: left_child and ____",
      "blanks": [
        {
          "answer": "right_sibling",
          "accepts": [
            "right_sibling",
            "right-sibling"
          ]
        }
      ],
      "explanation": "长子指第一个孩子，右兄弟把同一层所有兄弟穿成链表。"
    },
    {
      "id": "clrs-ch10-f3",
      "type": "fill",
      "title": "把数组静默池中删除后的空槽串接起来以便 O(1) 回收分配的辅助单链表叫 ____",
      "code": "// Array-based allocator recycles indices via a ____ list",
      "blanks": [
        {
          "answer": "free",
          "accepts": [
            "free",
            "空闲",
            "Free"
          ]
        }
      ],
      "explanation": "CLRS 10.3 Allocate-Object / Free-Object 栈式自由链表。"
    },
    {
      "id": "clrs-ch10-c1",
      "type": "code",
      "title": "用两个栈实现均摊 O(1) 队列（CLRS 10.1-6）",
      "desc": "补全 <code>StackQueue</code> 类：内部只允许使用两个 <code>std::vector&lt;int&gt;</code> 当作栈（<code>in_, out_</code>），实现 <code>push(int x)</code>、<code>pop()</code>（返回队首并弹出，空返回 -1）与 <code>empty()</code>。",
      "starterCode": "#include <vector>\n\nclass StackQueue {\n    std::vector<int> in_, out_;\npublic:\n    void push(int x) {}\n    int pop() { return -1; }\n    bool empty() const { return true; }\n};",
      "solution": "#include <vector>\n\nclass StackQueue {\n    std::vector<int> in_, out_;\n    void pour() {\n        while (!in_.empty()) {\n            out_.push_back(in_.back());\n            in_.pop_back();\n        }\n    }\npublic:\n    void push(int x) { in_.push_back(x); }\n    int pop() {\n        if (out_.empty()) pour();\n        if (out_.empty()) return -1;\n        int v = out_.back();\n        out_.pop_back();\n        return v;\n    }\n    bool empty() const { return in_.empty() && out_.empty(); }\n};",
      "harness": "#include <iostream>\nint main() {\n    StackQueue q;\n    q.push(10); q.push(20);\n    int r0 = q.pop();\n    q.push(30);\n    int r1 = q.pop();\n    int r2 = q.pop();\n    int r3 = q.pop();\n    std::cout << (r0 == 10 && r1 == 20 && r2 == 30 && r3 == -1 ? \"@@CASE_PASS:0:10,20,30,-1\" : \"@@CASE_FAIL:0:err|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "双栈队列 FIFO 交替入出队测试"
      ],
      "explanation": "每个元素最多进 in_ 1 次、倒进 out_ 1 次、出 out_ 1 次，均摊严格 O(1)。"
    },
    {
      "id": "clrs-ch10-c2",
      "type": "code",
      "title": "非递归 O(n) 时间 O(1) 额外空间遍历三指针二叉树（CLRS 10.4-5）",
      "desc": "给定带父亲指针的二叉树节点 <code>struct PNode { int val; PNode *p, *left, *right; };</code>，不使用递归栈和辅助栈/数组，仅靠记录上一个刚访问的节点指针 <code>prev</code> 实现 <code>std::vector&lt;int&gt; morris_parent_preorder(PNode* root)</code> 返回前序遍历序列。",
      "starterCode": "#include <vector>\n\nstruct PNode { int val; PNode *p{nullptr}, *left{nullptr}, *right{nullptr}; };\n\nstd::vector<int> parent_preorder(PNode* root) {\n    return {};\n}",
      "solution": "#include <vector>\n\nstruct PNode { int val; PNode *p{nullptr}, *left{nullptr}, *right{nullptr}; };\n\nstd::vector<int> parent_preorder(PNode* root) {\n    std::vector<int> res;\n    PNode* cur = root;\n    PNode* prev = nullptr;\n    while (cur) {\n        PNode* next = nullptr;\n        if (prev == cur->p) {\n            res.push_back(cur->val);\n            next = cur->left ? cur->left : (cur->right ? cur->right : cur->p);\n        } else if (prev == cur->left) {\n            next = cur->right ? cur->right : cur->p;\n        } else {\n            next = cur->p;\n        }\n        prev = cur;\n        cur = next;\n    }\n    return res;\n}",
      "harness": "#include <iostream>\nint main() {\n    PNode n1{1}, n2{2}, n3{3}, n4{4};\n    n1.left = &n2; n2.p = &n1;\n    n1.right = &n3; n3.p = &n1;\n    n2.right = &n4; n4.p = &n2;\n    auto got = parent_preorder(&n1);\n    std::vector<int> exp{1, 2, 4, 3};\n    std::cout << (got == exp ? \"@@CASE_PASS:0:1,2,4,3\" : \"@@CASE_FAIL:0:1,2,4,3|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "O(1) 额外空间前序遍历 -> {1,2,4,3}"
      ],
      "explanation": "利用 prev 与 cur->p / left / right 的比较即可确切判断当前是从父下来、从左回来还是从右回来。"
    }
  ]
};
