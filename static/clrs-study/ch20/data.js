window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch20",
  "chapterNum": "CLRS · 第 20 章",
  "title": "van Emde Boas 树（O(lg lg u) 整数前驱后继）",
  "prev": {
    "dir": "ch19",
    "label": "第 19 章 · 斐波那契堆"
  },
  "next": {
    "dir": "ch21",
    "label": "第 21 章 · 用于不相交集合的数据结构"
  },
  "sections": [
    {
      "id": "veb-structure",
      "title": "√u 分簇架构与「min 不存进 cluster」的递归基精髓",
      "lead": "为什么每次插入或删除只触发<strong>至多 1 次</strong>递归而不是 2 次（从而拿到 T(u) = T(√u) + O(1) = O(lg lg u)）？奥秘在于 V.min 只单独存留在表头而不写进下层 cluster！因此向空簇插入只需 O(1) 直接设为 min/max 即可返回。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch20_veb_tree.cpp",
          "code": "#include <cmath>\n#include <algorithm>\n#include <iostream>\n#include <memory>\n#include <vector>\n\nclass VebTree {\n    int u_, lo_bits_, lo_mask_;\n    int mn_{-1}, mx_{-1};\n    std::unique_ptr<VebTree> summary_;\n    std::vector<std::unique_ptr<VebTree>> cluster_;\n\n    int high(int x) const { return x >> lo_bits_; }\n    int low(int x) const { return x & lo_mask_; }\n    int index(int x, int y) const { return (x << lo_bits_) | y; }\n\n    void empty_insert(int x) { mn_ = mx_ = x; }\npublic:\n    explicit VebTree(int bits) : u_(1 << bits) {\n        if (u_ > 2) {\n            lo_bits_ = bits / 2;\n            int hi_bits = bits - lo_bits_;\n            lo_mask_ = (1 << lo_bits_) - 1;\n            summary_ = std::make_unique<VebTree>(hi_bits);\n            cluster_.resize(1u << hi_bits);\n            for (auto& c : cluster_) c = std::make_unique<VebTree>(lo_bits_);\n        } else {\n            lo_bits_ = 0; lo_mask_ = 0;\n        }\n    }\n\n    void insert(int x) {\n        if (mn_ == -1) { empty_insert(x); return; }\n        if (x < mn_) std::swap(x, mn_);\n        if (u_ > 2) {\n            int c = high(x), pos = low(x);\n            if (cluster_[c]->mn_ == -1) {\n                summary_->insert(c);\n                cluster_[c]->empty_insert(pos); // O(1)! 不递归\n            } else {\n                cluster_[c]->insert(pos);       // 仅这一次递归\n            }\n        }\n        if (x > mx_) mx_ = x;\n    }\n\n    int successor(int x) const {\n        if (u_ == 2) return (x == 0 && mx_ == 1) ? 1 : -1;\n        if (mn_ != -1 && x < mn_) return mn_;\n        int c = high(x), pos = low(x);\n        int max_low = cluster_[c]->mx_;\n        if (max_low != -1 && pos < max_low) {\n            int offset = cluster_[c]->successor(pos);\n            return index(c, offset);\n        }\n        int succ_cluster = summary_->successor(c);\n        if (succ_cluster == -1) return -1;\n        return index(succ_cluster, cluster_[succ_cluster]->mn_);\n    }\n};\n\nint main() {\n    VebTree veb(8); // u = 256 (0..255)\n    for (int k : {2, 3, 4, 5, 7, 14, 15, 200}) veb.insert(k);\n    std::cout << \"succ(5)=\" << veb.successor(5)\n              << \" succ(15)=\" << veb.successor(15)\n              << \" succ(200)=\" << veb.successor(200) << '\\n';\n    return 0;\n}",
          "expected": "succ(5)=7 succ(15)=200 succ(200)=-1"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 20 章避坑总结",
      "lead": "实现与评估 vEB 树常见盲区。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "试图对 u = 2^64 直接建完整 vEB 树导致天文数字内存占用",
          "body": "标准 vEB 树空间复杂度为 <code>Θ(u)</code>，不是 <code>O(n)</code>！在值域较大（如 32/64 位整数）时只能只用哈希替代空闲 cluster（即 y-fast trie），或在较小的 <code>u &lt;= 10^7</code> 时退化为固定 64 叉压位 Trie 树。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "insert 当 x == min 时如果不小心多插入了一次进 cluster 导致重复计数混乱",
          "body": "CLRS 假设存储的是不重复集合；如果新值恰好等于 <code>min</code> 或已存在，应直接提前 return 防止把自身又放进下层 cluster。"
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
      "id": "clrs-ch20-q1",
      "type": "chooser",
      "title": "vEB 树中 `min` 元素故意不被存放到任何下层 `cluster[high(min)]` 中的决定性原因是什么？",
      "options": [
        "为了节省 1 个整数空间",
        "当往一个空簇插入新元素时直接 O(1) 设成该簇的 min/max 即可，确保 insert 至多只产生 1 次递归（而非 2 次），从而满足 T(u) = T(√u) + O(1) = O(lg lg u)",
        "因为 min 可能为负数",
        "为了方便遍历"
      ],
      "answer": 1,
      "explanation": "如果递归 2 次（1 次进 summary + 1 次进 cluster），递推式变成 T(u)=2T(√u)+O(1)=Θ(lg u)，双对数优势直接清零！"
    },
    {
      "id": "clrs-ch20-q2",
      "type": "chooser",
      "title": "对全域 u = 2^32（约 40 亿）进行 1 次整数前驱查找，log2(log2(u)) 的精确值是？",
      "options": [
        "32",
        "5（lg 32 = 5 次递归跳步！）",
        "16",
        "2"
      ],
      "answer": 1,
      "explanation": "每次把比特位数直接砍半：32 -> 16 -> 8 -> 4 -> 2 -> 1，最多 5 步完成！"
    },
    {
      "id": "clrs-ch20-q3",
      "type": "chooser",
      "title": "标准 vEB 树的成员查找 `MEMBER(V, x)` 与后继查找 `SUCCESSOR(V, x)` 所需时间，以及构建空白 vEB 树的空间分别为？",
      "options": [
        "O(lg u) 与 O(n)",
        "查询均 O(lg lg u)，整棵树空间复杂度 Θ(u)",
        "O(1) 与 O(n)",
        "O(lg lg u) 与 O(lg n)"
      ],
      "answer": 1,
      "explanation": "空间 Θ(u) 是原版 vEB 树的最大制约，工程中常换用 64 叉位图压位 Trie 或哈希缩减版 x-fast/y-fast trie。"
    },
    {
      "id": "clrs-ch20-q4",
      "type": "chooser",
      "title": "查询 `SUCCESSOR(V, x)` 时，发现 `x` 所在的簇 `c = high(x)` 里 `low(x) >= cluster[c].max`（即同簇里没比 x 大的数），下一步应当在 `O(1)` 加 1 次递归中查谁？",
      "options": [
        "扫描右边所有 cluster[c+1..]",
        "调用 `summary->successor(c)` 找到下一个非空簇 `c'`，然后直接取该簇保存的 `cluster[c'].min`（无须再往下递归！）",
        "返回 -1",
        "把 x 插入后再看"
      ],
      "answer": 1,
      "explanation": "注意每层簇头部缓存的 min 就是整个簇的最小值，O(1) 直接可读出，因此总递归次数绝不超过 1 次！"
    },
    {
      "id": "clrs-ch20-f1",
      "type": "fill",
      "title": "在 vEB 树递推式 T(u) = T(____) + O(1) 中，做令 u = 2^m 换元即可直接变为 T'(m) = T'(m/2) + O(1) = O(lg m) = O(lg lg u)",
      "code": "// vEB recurrence: T(u) = T(____) + O(1)",
      "blanks": [
        {
          "answer": "sqrt(u)",
          "accepts": [
            "sqrt(u)",
            "√u",
            "u^(1/2)"
          ]
        }
      ],
      "explanation": "每次把值域比特长度对半劈开就是对值域大小开平方根。"
    },
    {
      "id": "clrs-ch20-f2",
      "type": "fill",
      "title": "vEB 树中专门用来记录哪些子簇非空的 √u 大小辅助树成员命名为 ____",
      "code": "// Auxiliary tree tracking non-empty clusters: V.____",
      "blanks": [
        {
          "answer": "summary",
          "accepts": [
            "summary"
          ]
        }
      ],
      "explanation": "V.summary 保存当前存在的簇编号 0..√u-1。"
    },
    {
      "id": "clrs-ch20-f3",
      "type": "fill",
      "title": "工程上使用 64 位整数 `__builtin_ctzll / std::countr_zero` 实现分叉为 64 的压位 Trie 树，32 位值域只需几层固定数组",
      "code": "// 64-ary bitset trie covers 2^30 in ____ levels (64^5 > 10^9)",
      "blanks": [
        {
          "answer": "5",
          "accepts": [
            "5"
          ]
        }
      ],
      "explanation": "64^5 = 2^30 ≈ 10^9，几乎 3 次缓存命中即可查完任意前驱后继，完美替代复杂指针版 vEB。"
    },
    {
      "id": "clrs-ch20-c1",
      "type": "code",
      "title": "实现工程实战替代品：2 层 64 叉位图压位前驱后继结构（覆盖 u=4096）",
      "desc": "在工程中用两层 <code>uint64_t</code> 掩码实现 <code>0..4095</code> 范围内的集合：底层 64 个 <code>uint64_t leaf[64]</code>，顶层 1 个 <code>uint64_t top_mask</code> 对应每个底层块是否非空。实现 <code>insert(int x)</code>（0 <= x < 4096）与 <code>int next_ge(int x)</code>（使用 C++20 <code>&lt;bit&gt; std::countr_zero</code> 在 O(1) CPU 指令内求出最小的大于等于 x 的元素，不存在返回 -1）。",
      "starterCode": "#include <array>\n#include <bit>\n#include <cstdint>\n\nclass BitTrie4096 {\n    uint64_t top_{0};\n    std::array<uint64_t, 64> leaf_{};\npublic:\n    void insert(int x) {}\n    int next_ge(int x) const { return -1; }\n};",
      "solution": "#include <array>\n#include <bit>\n#include <cstdint>\n\nclass BitTrie4096 {\n    uint64_t top_{0};\n    std::array<uint64_t, 64> leaf_{};\npublic:\n    void insert(int x) {\n        if (x < 0 || x >= 4096) return;\n        int blk = x >> 6, bit = x & 63;\n        top_ |= (uint64_t{1} << blk);\n        leaf_[blk] |= (uint64_t{1} << bit);\n    }\n    int next_ge(int x) const {\n        if (x < 0) x = 0;\n        if (x >= 4096) return -1;\n        int blk = x >> 6, bit = x & 63;\n        uint64_t m = leaf_[blk] & (~uint64_t{0} << bit);\n        if (m) return (blk << 6) | std::countr_zero(m);\n        if (blk == 63) return -1;\n        uint64_t tm = top_ & (~uint64_t{0} << (blk + 1));\n        if (!tm) return -1;\n        int nb = std::countr_zero(tm);\n        return (nb << 6) | std::countr_zero(leaf_[nb]);\n    }\n};",
      "harness": "#include <iostream>\nint main() {\n    BitTrie4096 bt;\n    for (int v : {3, 63, 64, 2000, 4095}) bt.insert(v);\n    bool ok = (bt.next_ge(0) == 3 && bt.next_ge(63) == 63 && bt.next_ge(64) == 64 &&\n               bt.next_ge(65) == 2000 && bt.next_ge(4095) == 4095 && bt.next_ge(4096) == -1);\n    std::cout << (ok ? \"@@CASE_PASS:0:O1_bit_trie\" : \"@@CASE_FAIL:0:O1_bit_trie|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "全边界硬件指令级前驱后继查询"
      ],
      "explanation": "这就是 Linux 内核调度器 bitmap 与竞赛级 64-ary trie 的真实工程写法：没有一个分支递归，全靠 TZCNT/BSF 指令 O(1) 出结果。"
    },
    {
      "id": "clrs-ch20-c2",
      "type": "code",
      "title": "补充实现 vEB 树的严格前驱查询（PREDECESSOR）",
      "desc": "在已给出基础结构上，实现支持 `[0..63]` 值域（6 bits）整数的有序集合前驱查询：编写 <code>int bit_predecessor(const BitTrie4096&amp; /* 或自行维护 */ ...)</code>？为了让题目自包含且聚焦 vEB 原书核心，请直接实现带有 <code>insert(int x)</code> 与 <code>int predecessor(int x) const</code>（严格小于 x 的最大元素，不存在返回 -1）的 <code>class SmallVeb64</code>（支持 <code>0..63</code>，使用 <code>mn_, mx_, summary_, cluster_[8]</code> 或等效分簇实现）。",
      "starterCode": "#include <vector>\n\nclass SmallVeb64 {\npublic:\n    void insert(int x) {}\n    int predecessor(int x) const { return -1; }\n};",
      "solution": "#include <algorithm>\n#include <array>\n\nclass SmallVeb64 {\n    int mn_{-1}, mx_{-1};\n    int summary_{0}; // 8 个簇的位掩码\n    std::array<int, 8> cluster_{}; // 每个簇 8 bit\npublic:\n    void insert(int x) {\n        if (x < 0 || x >= 64) return;\n        if (mn_ == -1) { mn_ = mx_ = x; return; }\n        if (x == mn_ || x == mx_) return;\n        if (x < mn_) std::swap(x, mn_);\n        int c = x >> 3, pos = x & 7;\n        summary_ |= (1 << c);\n        cluster_[c] |= (1 << pos);\n        if (x > mx_) mx_ = x;\n    }\n    int predecessor(int x) const {\n        if (mn_ == -1 || x <= mn_) return -1;\n        if (x > mx_) return mx_;\n        int c = x >> 3, pos = x & 7;\n        int lo_mask = cluster_[c] & ((1 << pos) - 1);\n        if (lo_mask) {\n            int p = 7;\n            while (!((lo_mask >> p) & 1)) --p;\n            return (c << 3) | p;\n        }\n        int prev_c_mask = summary_ & ((1 << c) - 1);\n        if (!prev_c_mask) return mn_; // 前驱回落到全局 mn_！（vEB 核心细节）\n        int pc = 7;\n        while (!((prev_c_mask >> pc) & 1)) --pc;\n        int p = 7;\n        while (!((cluster_[pc] >> p) & 1)) --p;\n        return (pc << 3) | p;\n    }\n};",
      "harness": "#include <iostream>\nint main() {\n    SmallVeb64 v;\n    for (int k : {2, 10, 15, 60}) v.insert(k);\n    // 注意 pred(10) 必须回落到仅存表头没进簇的 min=2！\n    bool ok = (v.predecessor(2) == -1 && v.predecessor(10) == 2 &&\n               v.predecessor(15) == 10 && v.predecessor(61) == 60);\n    std::cout << (ok ? \"@@CASE_PASS:0:pred_with_min_fallback\" : \"@@CASE_FAIL:0:pred|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "pred(10) 跨越空簇回落全局 mn=2"
      ],
      "explanation": "PREDECESSOR 与 SUCCESSOR 最大的不对称坑点就在于：因为 min 不存进簇，找不到前驱簇时一定要检查是否应当返回全局 V.min（而 SUCCESSOR 不需要看 max，因为 max 也在簇里）。"
    }
  ]
};
