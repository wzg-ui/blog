window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch18",
  "chapterNum": "CLRS · 第 18 章",
  "title": "B 树（最小度数 t、单趟分裂与磁盘页索引）",
  "prev": {
    "dir": "ch17",
    "label": "第 17 章 · 摊还分析与动态表"
  },
  "next": {
    "dir": "ch19",
    "label": "第 19 章 · 斐波那契堆（摊还 O(1) 降键）"
  },
  "sections": [
    {
      "id": "btree-split-insert",
      "title": "最小度数 t 与主动预防式单趟分裂",
      "lead": "若等到插入到叶节点发现已满（2t-1 个键）再分裂，可能引发连锁向上分裂回溯。CLRS 采用「从上往下沿途只要遇到满子节点 (n == 2t-1) 就预先把它劈成两个 (t-1) 节点并把中位数键抬进父节点」，保证单趟下潜一次搞定！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch18_btree.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <memory>\n#include <vector>\n\ntemplate <int T> // 最小度数 T >= 2，每个节点最多 2T - 1 个键\nclass BTree {\n    struct Node {\n        bool leaf{true};\n        std::vector<int> keys;\n        std::vector<std::unique_ptr<Node>> ch;\n    };\n    std::unique_ptr<Node> root_;\n\n    void split_child(Node* parent, size_t idx) {\n        Node* full = parent->ch[idx].get();\n        auto right = std::make_unique<Node>();\n        right->leaf = full->leaf;\n        int mid_key = full->keys[T - 1];\n\n        right->keys.assign(full->keys.begin() + T, full->keys.end());\n        full->keys.resize(T - 1);\n        if (!full->leaf) {\n            for (int j = 0; j < T; ++j) right->ch.push_back(std::move(full->ch[T + j]));\n            full->ch.resize(T);\n        }\n        parent->keys.insert(parent->keys.begin() + static_cast<ptrdiff_t>(idx), mid_key);\n        parent->ch.insert(parent->ch.begin() + static_cast<ptrdiff_t>(idx + 1), std::move(right));\n    }\n\n    void insert_nonfull(Node* x, int k) {\n        if (x->leaf) {\n            auto it = std::lower_bound(x->keys.begin(), x->keys.end(), k);\n            x->keys.insert(it, k);\n            return;\n        }\n        size_t i = static_cast<size_t>(std::upper_bound(x->keys.begin(), x->keys.end(), k) - x->keys.begin());\n        if (x->ch[i]->keys.size() == 2 * T - 1) {\n            split_child(x, i);\n            if (k > x->keys[i]) ++i;\n        }\n        insert_nonfull(x->ch[i].get(), k);\n    }\npublic:\n    BTree() : root_(std::make_unique<Node>()) {}\n    void insert(int k) {\n        if (root_->keys.size() == 2 * T - 1) {\n            auto s = std::make_unique<Node>();\n            s->leaf = false;\n            s->ch.push_back(std::move(root_));\n            root_ = std::move(s);\n            split_child(root_.get(), 0);\n        }\n        insert_nonfull(root_.get(), k);\n    }\n    bool contains(int k) const {\n        const Node* x = root_.get();\n        while (x) {\n            size_t i = static_cast<size_t>(std::lower_bound(x->keys.begin(), x->keys.end(), k) - x->keys.begin());\n            if (i < x->keys.size() && x->keys[i] == k) return true;\n            if (x->leaf) return false;\n            x = x->ch[i].get();\n        }\n        return false;\n    }\n    int root_first_key() const { return root_->keys.front(); }\n};\n\nint main() {\n    BTree<2> bt; // 2-3-4 树 (t=2, 节点 1..3 键)\n    for (int k : {10, 20, 5, 6, 12, 30, 7, 17}) bt.insert(k);\n    std::cout << \"root0=\" << bt.root_first_key() << \" has12=\" << bt.contains(12) << \" has99=\" << bt.contains(99) << '\\n';\n    return 0;\n}",
          "expected": "root0=10 has12=1 has99=0"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 18 章避坑总结",
      "lead": "实现 B 树分裂与查找的常见错位。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "split_child 之后忘记再次比较 k > parent->keys[i] 更新下行分支索引",
          "body": "当子节点分裂把中位数提升到 <code>parent->keys[i]</code> 后，原本要去的那个孩子已经裂成左半和右半两部分，如果不重判 <code>k &gt; parent->keys[i]</code>，半数键值会下错分支破坏有序性！"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "混淆最小度数 t（CLRS 定义）与阶数 M（部分教材定义）",
          "body": "CLRS 统一用最小度数 <code>t &gt;= 2</code>：非根节点键数在 <code>[t-1, 2t-1]</code>，子树数在 <code>[t, 2t]</code>。例如 <code>t=2</code> 就是经典的 2-3-4 树。"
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
      "id": "clrs-ch18-q1",
      "type": "chooser",
      "title": "最小度数为 t（t >= 2）的 B 树中，除根节点外的任意内部节点至少和至多分别包含多少个关键字（keys）？",
      "options": [
        "[1, t]",
        "[t - 1, 2t - 1]",
        "[t, 2t]",
        "[t/2, t]"
      ],
      "answer": 1,
      "explanation": "对应子女数目为 [t, 2t] 个；节点达到 2t-1 键时一分为二刚好各剩 t-1 键并提出 1 键给父亲。"
    },
    {
      "id": "clrs-ch18-q2",
      "type": "chooser",
      "title": "CLRS B-TREE-INSERT 沿着根向下寻找叶子时一旦遇到满节点（2t-1 键）就提前分裂的原因是？",
      "options": [
        "省内存",
        "单趟下行完成（Two-pass 变 One-pass），不用回溯向上传递分裂信号或锁住整条路径磁盘页",
        "为了平衡颜色",
        "减少关键字总数"
      ],
      "answer": 1,
      "explanation": "预防式提前分裂保证了分裂满孩子时它的父亲必定仍有空位接纳上升的中位数键。"
    },
    {
      "id": "clrs-ch18-q3",
      "type": "chooser",
      "title": "若 B 树的最小度数 t = 1001（每页可存约 2000 键，一次磁盘 I/O 读 1 页），高度仅仅为 h = 3（根 + 第 1 层 + 第 2 层）的 B 树至少已经能索引多少把钥匙（下界）？",
      "options": [
        "10^3",
        "约 2×10^9（超十亿条记录仅需 2~3 次磁盘寻道！）",
        "10^6",
        "10^5"
      ],
      "answer": 1,
      "explanation": "最小容量约 2 * t^h，t=1000 时仅 3 层就有 20 亿量级索引能力，故数据库高度几乎总 <= 4。"
    },
    {
      "id": "clrs-ch18-q4",
      "type": "chooser",
      "title": "在商用数据库 B+ 树与 CLRS 原版 B 树的差异中，最核心的工程演进是？",
      "options": [
        "B+ 树不用分裂",
        "B+ 树把所有实际记录/载荷全下沉到叶节点，并把叶节点用双向链表串联起来，提高内部节点扇出与范围扫描速度",
        "B+ 树只允许 2 个分支",
        "B+ 树在内存中不有序"
      ],
      "answer": 1,
      "explanation": "内部节点不背负数据体后可塞入更多路由键降低树高，且 BETWEEN 范围扫只需沿叶链表顺滑走完。"
    },
    {
      "id": "clrs-ch18-f1",
      "type": "fill",
      "title": "n 个关键字、最小度数 t >= 2 的 B 树高度上界 h <= log_t((n + 1) / ____)",
      "code": "// B-tree worst-case height bound: log_t((n + 1) / ____)",
      "blanks": [
        {
          "answer": "2",
          "accepts": [
            "2"
          ]
        }
      ],
      "explanation": "CLRS 定理 18.1：除了根至少 1 个键，其余每层按至少 t 分叉，n >= 1 + 2(t^h - 1)/(t-1)? 即 2*t^h - 1 <= n。"
    },
    {
      "id": "clrs-ch18-f2",
      "type": "fill",
      "title": "CLRS 中最小度数 t = 2（每个节点 2/3/4 个子节点）对应的 B 树又称作 ____ 树",
      "code": "// B-tree with t = 2 is isomorphic to a ____ tree",
      "blanks": [
        {
          "answer": "2-3-4",
          "accepts": [
            "2-3-4",
            "234"
          ]
        }
      ],
      "explanation": "2-3-4 树与第 13 章的红黑树在结构上存在精确的一一对应关系！"
    },
    {
      "id": "clrs-ch18-f3",
      "type": "fill",
      "title": "整棵 B 树的高度唯一可能增加 1 层的操作发生在把满的 ____ 节点分裂并生成新父时",
      "code": "// Tree height grows only when the ____ node splits",
      "blanks": [
        {
          "answer": "根",
          "accepts": [
            "根",
            "root",
            "Root"
          ]
        }
      ],
      "explanation": "与普通搜索树在叶子长高不同，B 树是自底向上在根处整体「长高」一层，所有叶子永远维持同一深度。"
    },
    {
      "id": "clrs-ch18-c1",
      "type": "code",
      "title": "计算给定最小度数 t 与树高 h 时 B 树最多与最少能容纳的键数",
      "desc": "实现 <code>std::pair&lt;long long, long long&gt; btree_key_bounds(int t, int h)</code>（树高 <code>h &gt;= 1</code> 定义：只有根节点算 <code>h=0</code>? 注意 CLRS 定义根为深度 0，有一层孩子算 <code>h=1</code>。严格按 CLRS 定义：高度 <code>h &gt;= 0</code> 时最小键数为 <code>h==0 ? 1 : 2*pow(t, h) - 1</code>，最大键数为 <code>pow(2*t, h+1) - 1</code>，返回 <code>{min_keys, max_keys}</code>；保证输入在 64 位整数不溢出）。",
      "starterCode": "#include <utility>\n\nstd::pair<long long, long long> btree_key_bounds(int t, int h) {\n    return {0, 0};\n}",
      "solution": "#include <utility>\n\nstd::pair<long long, long long> btree_key_bounds(int t, int h) {\n    long long th = 1;\n    for (int i = 0; i < h; ++i) th *= t;\n    long long min_keys = (h == 0) ? 1 : (2 * th - 1);\n\n    long long max_pow = 1;\n    long long base = 2LL * t;\n    for (int i = 0; i < h + 1; ++i) max_pow *= base;\n    return {min_keys, max_pow - 1};\n}",
      "harness": "#include <iostream>\nint main() {\n    auto [mn0, mx0] = btree_key_bounds(2, 0); // h=0(单根): min=1, max=3\n    auto [mn1, mx1] = btree_key_bounds(3, 2); // h=2,t=3: min=2*9-1=17, max=6^3-1=215\n    std::cout << (mn0 == 1 && mx0 == 3 ? \"@@CASE_PASS:0:1,3\" : \"@@CASE_FAIL:0:1,3|err\") << \"\\n\";\n    std::cout << (mn1 == 17 && mx1 == 215 ? \"@@CASE_PASS:1:17,215\" : \"@@CASE_FAIL:1:17,215|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "h=0 t=2 (2-3-4 根) -> {1, 3}",
        "h=2 t=3 -> {17, 215}"
      ],
      "explanation": "精确量化高扇出 B 树的存储上下界容量。"
    },
    {
      "id": "clrs-ch18-c2",
      "type": "code",
      "title": "实现单趟 B 树中序有序提取与合法度数验证",
      "desc": "给定最小度数 <code>t = 2</code> 的 BTree，完成 <code>BTree234::insert(int k)</code> 并在 <code>inorder_keys()</code> 中按升序收集全部键；保证支持批量乱序插入并输出完全正确的升序列表。",
      "starterCode": "#include <vector>\n\nclass BTree234 {\npublic:\n    void insert(int k) {}\n    std::vector<int> inorder_keys() const { return {}; }\n};",
      "solution": "#include <algorithm>\n#include <memory>\n#include <vector>\n\nclass BTree234 {\n    static constexpr int T = 2;\n    struct Node {\n        bool leaf{true};\n        std::vector<int> keys;\n        std::vector<std::unique_ptr<Node>> ch;\n    };\n    std::unique_ptr<Node> root_{std::make_unique<Node>()};\n\n    void split_child(Node* p, size_t idx) {\n        Node* y = p->ch[idx].get();\n        auto z = std::make_unique<Node>();\n        z->leaf = y->leaf;\n        int mid = y->keys[T - 1];\n        z->keys.assign(y->keys.begin() + T, y->keys.end());\n        y->keys.resize(T - 1);\n        if (!y->leaf) {\n            for (int j = 0; j < T; ++j) z->ch.push_back(std::move(y->ch[T + j]));\n            y->ch.resize(T);\n        }\n        p->keys.insert(p->keys.begin() + static_cast<ptrdiff_t>(idx), mid);\n        p->ch.insert(p->ch.begin() + static_cast<ptrdiff_t>(idx + 1), std::move(z));\n    }\n    void ins_nf(Node* x, int k) {\n        if (x->leaf) {\n            x->keys.insert(std::lower_bound(x->keys.begin(), x->keys.end(), k), k);\n            return;\n        }\n        size_t i = static_cast<size_t>(std::upper_bound(x->keys.begin(), x->keys.end(), k) - x->keys.begin());\n        if (x->ch[i]->keys.size() == 2 * T - 1) {\n            split_child(x, i);\n            if (k > x->keys[i]) ++i;\n        }\n        ins_nf(x->ch[i].get(), k);\n    }\n    void collect(const Node* u, std::vector<int>& out) const {\n        for (size_t i = 0; i < u->keys.size(); ++i) {\n            if (!u->leaf) collect(u->ch[i].get(), out);\n            out.push_back(u->keys[i]);\n        }\n        if (!u->leaf) collect(u->ch[u->keys.size()].get(), out);\n    }\npublic:\n    void insert(int k) {\n        if (root_->keys.size() == 2 * T - 1) {\n            auto s = std::make_unique<Node>();\n            s->leaf = false;\n            s->ch.push_back(std::move(root_));\n            root_ = std::move(s);\n            split_child(root_.get(), 0);\n        }\n        ins_nf(root_.get(), k);\n    }\n    std::vector<int> inorder_keys() const {\n        std::vector<int> out;\n        collect(root_.get(), out);\n        return out;\n    }\n};",
      "harness": "#include <algorithm>\n#include <iostream>\nint main() {\n    BTree234 bt;\n    std::vector<int> vals{50, 10, 90, 20, 70, 30, 80, 40, 60, 15, 25, 35, 45};\n    for (int v : vals) bt.insert(v);\n    std::sort(vals.begin(), vals.end());\n    auto got = bt.inorder_keys();\n    std::cout << (got == vals ? \"@@CASE_PASS:0:all_13_sorted\" : \"@@CASE_FAIL:0:sorted|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "连续插入 13 个数触发多层分裂后中序严格有序"
      ],
      "explanation": "BTree 遍历把 n 个键与 n+1 棵子树按交替序展开，必然吐出全有序序列。"
    }
  ]
};
