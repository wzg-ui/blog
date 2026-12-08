window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch11",
  "chapterNum": "CLRS · 第 11 章",
  "title": "散列表（开放寻址双重散列、全域与完全散列）",
  "prev": {
    "dir": "ch10",
    "label": "第 10 章 · 基本数据结构"
  },
  "next": {
    "dir": "ch12",
    "label": "第 12 章 · 二叉搜索树"
  },
  "sections": [
    {
      "id": "open-address-universal",
      "title": "开放寻址双重散列（Double Hashing）与墓碑标记",
      "lead": "h(k, i) = (h1(k) + i * h2(k)) mod m，要求 h2(k) 与表长 m 互素（如 m 为 2 的幂次且 h2 恒为奇数）才能遍历全部 m 个槽！删除不能直接清空，必须放 TOMBSTONE（DELETED）。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch11_double_hash.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n#include <vector>\n\nclass DoubleHashSet {\n    enum class State : uint8_t { EMPTY, OCCUPIED, DELETED };\n    struct Slot { int key; State st{State::EMPTY}; };\n    size_t m_; // 取 2 的幂次\n    std::vector<Slot> tbl_;\n\n    static uint64_t splitmix64(uint64_t x) {\n        x += 0x9e3779b97f4a7c15ULL;\n        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;\n        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;\n        return x ^ (x >> 31);\n    }\n    size_t h1(int k) const { return splitmix64(static_cast<uint64_t>(k)) & (m_ - 1); }\n    size_t h2(int k) const { return (splitmix64(static_cast<uint64_t>(k) ^ 0x55555555ULL) & (m_ - 1)) | 1u; } // 恒为奇数，必与 2^r 互素！\npublic:\n    explicit DoubleHashSet(size_t pow2_size = 16) : m_(pow2_size), tbl_(pow2_size) {}\n\n    bool insert(int k) {\n        size_t first_del = m_;\n        size_t start = h1(k), step = h2(k);\n        for (size_t i = 0; i < m_; ++i) {\n            size_t idx = (start + i * step) & (m_ - 1);\n            if (tbl_[idx].st == State::OCCUPIED && tbl_[idx].key == k) return false;\n            if (tbl_[idx].st == State::DELETED && first_del == m_) first_del = idx;\n            if (tbl_[idx].st == State::EMPTY) {\n                size_t put = (first_del != m_) ? first_del : idx;\n                tbl_[put] = {k, State::OCCUPIED};\n                return true;\n            }\n        }\n        if (first_del != m_) { tbl_[first_del] = {k, State::OCCUPIED}; return true; }\n        return false;\n    }\n    bool contains(int k) const {\n        size_t start = h1(k), step = h2(k);\n        for (size_t i = 0; i < m_; ++i) {\n            size_t idx = (start + i * step) & (m_ - 1);\n            if (tbl_[idx].st == State::EMPTY) return false;\n            if (tbl_[idx].st == State::OCCUPIED && tbl_[idx].key == k) return true;\n        }\n        return false;\n    }\n    bool erase(int k) {\n        size_t start = h1(k), step = h2(k);\n        for (size_t i = 0; i < m_; ++i) {\n            size_t idx = (start + i * step) & (m_ - 1);\n            if (tbl_[idx].st == State::EMPTY) return false;\n            if (tbl_[idx].st == State::OCCUPIED && tbl_[idx].key == k) {\n                tbl_[idx].st = State::DELETED; // 放墓碑，绝不能直接设成 EMPTY！\n                return true;\n            }\n        }\n        return false;\n    }\n};\n\nint main() {\n    DoubleHashSet hs(16);\n    hs.insert(10); hs.insert(26); hs.erase(10);\n    std::cout << \"has_10=\" << hs.contains(10) << \" has_26=\" << hs.contains(26) << '\\n';\n    return 0;\n}",
          "expected": "has_10=0 has_26=1"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 11 章避坑总结",
      "lead": "哈希表实战常见被 Hack 与查找断裂 Bug。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "开放寻址删除元素时直接设 EMPTY 破坏探测链",
          "body": "如果先插 A、再碰撞插到 B 后面，删除 A 若把槽直接设为 EMPTY，之后查 B 会提前停在 A 处误报不存在！必须写入 <code>DELETED</code>（墓碑）标记。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "直接用 std::unordered_map<int, int> 被质数步长序列卡成 O(n²)",
          "body": "GNU libstdc++ 的桶数是固定已知质数，构造它的倍数即可制造全链碰撞。必须搭配加随机种子的自定义 <code>splitmix64</code> 哈希器。"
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
      "id": "clrs-ch11-q1",
      "type": "chooser",
      "title": "为什么开放寻址哈希表在删除槽位元素时不能简单标为 EMPTY，而必须标为 DELETED（墓碑）？",
      "options": [
        "为了省内存",
        "标成 EMPTY 会截断曾经跳过该槽位的后续键的探测序列，导致还存在表中的元素再也查不到",
        "否则编译器报错",
        "为了加速下次插入"
      ],
      "answer": 1,
      "explanation": "查找遇到 DELETED 时继续往后探测，遇到 EMPTY 时才可安全断定不存在；插入则可覆盖复用的首个 DELETED。"
    },
    {
      "id": "clrs-ch11-q2",
      "type": "chooser",
      "title": "在两级完全散列（Perfect Hashing, CLRS 11.5）中，如果一级桶 j 落入了 n_j 个元素，二级无冲突哈希表的总空间只需开多大即可保证至少 50% 概率零碰撞？",
      "options": [
        "n_j",
        "n_j²（由 birthday 期望碰撞数 C(n_j, 2)/m_j < 1/2 得，且 ∑ E[n_j²] = O(n)！）",
        "n_j³",
        "2^n_j"
      ],
      "answer": 1,
      "explanation": "二级开 n_j² 空间让单个桶碰撞期望 < 1/2，而全域散列下的平方期望和总空间依然只是线性 O(n)！"
    },
    {
      "id": "clrs-ch11-q3",
      "type": "chooser",
      "title": "在装载因子为 α < 1 的开放寻址表中（均匀散列假设下），一次「不成功查找」的期望探测次数上界是？",
      "options": [
        "1 + α",
        "1 / (1 - α)",
        "lg(1 / α)",
        "α²"
      ],
      "answer": 1,
      "explanation": "CLRS 定理 11.6：当 α=0.5 时期望 <= 2 次探测；当 α 逼近 0.99 时会飙升至 100 次，故开放寻址表必须保持 α <= 0.7。"
    },
    {
      "id": "clrs-ch11-q4",
      "type": "chooser",
      "title": "为了避免全域散列族被同一组固定输入反复打爆，全域散列的函数选择时机必须是？",
      "options": [
        "写死在代码里不变",
        "程序运行开始时从全域散列族 H 中随机挑选一个散列函数 h",
        "每次查找换一个散列函数",
        "只按输入键奇偶分类"
      ],
      "answer": 1,
      "explanation": "随机挑选之后固定供该表整个生命周期使用，使攻击者在未知随机数前无法构造必碰样本。"
    },
    {
      "id": "clrs-ch11-f1",
      "type": "fill",
      "title": "当哈希表总槽位 m 为 2 的幂次时，双重散列的步长函数 h2(k) 与 m 互素的充分必要条件是 h2(k) 恒为 ____",
      "code": "// When m = 2^r, h2(k) must always be ____",
      "blanks": [
        {
          "answer": "奇数",
          "accepts": [
            "奇数",
            "odd",
            "Odd"
          ]
        }
      ],
      "explanation": "任何奇数与 2^r 的最大公约数都是 1，因此步长必能走遍整张表的每一个槽。"
    },
    {
      "id": "clrs-ch11-f2",
      "type": "fill",
      "title": "哈希表已存元素数 n 与总槽位数 m 的比值 α = n / m 称为 ____",
      "code": "// α = n / m is called the ____ factor",
      "blanks": [
        {
          "answer": "装载因子",
          "accepts": [
            "装载因子",
            "装填因子",
            "load",
            "Load"
          ]
        }
      ],
      "explanation": "Load factor 控制着碰撞链长度与重新散列（rehash）扩容时机。"
    },
    {
      "id": "clrs-ch11-f3",
      "type": "fill",
      "title": "在拉链法（Chaining）下，无论 α 多大，一次成功/不成功查找的期望代价均为 Θ(1 + ____)",
      "code": "// Expected search time with chaining: Θ(1 + ____)",
      "blanks": [
        {
          "answer": "α",
          "accepts": [
            "α",
            "alpha",
            "n/m"
          ]
        }
      ],
      "explanation": "每个链表期望长度为装载因子 α。"
    },
    {
      "id": "clrs-ch11-c1",
      "type": "code",
      "title": "实现线性探测哈希表并处理删除后的探测不断链",
      "desc": "在固定容量 <code>cap = 8</code> 上实现简单线性探测字典：实现 <code>class LinearMap</code> 支持 <code>put(int k, int v)</code>、<code>get(int k, int def)</code>、<code>erase(int k)</code>。确保在插入碰撞链中删除中间键后仍能准确查到后面被撞延后存放的键。",
      "starterCode": "#include <vector>\n\nclass LinearMap {\npublic:\n    explicit LinearMap(size_t cap = 16) {}\n    void put(int k, int v) {}\n    int get(int k, int def) const { return def; }\n    bool erase(int k) { return false; }\n};",
      "solution": "#include <cstdint>\n#include <vector>\n\nclass LinearMap {\n    enum class St : uint8_t { EMPTY, OCC, DEL };\n    struct Slot { int k{0}; int v{0}; St st{St::EMPTY}; };\n    size_t cap_;\n    std::vector<Slot> tbl_;\n    size_t idx(int k) const { return (static_cast<uint64_t>(static_cast<uint32_t>(k)) * 2654435761ULL) % cap_; }\npublic:\n    explicit LinearMap(size_t cap = 16) : cap_(cap), tbl_(cap) {}\n    void put(int k, int v) {\n        size_t s = idx(k), first_del = cap_;\n        for (size_t i = 0; i < cap_; ++i) {\n            size_t p = (s + i) % cap_;\n            if (tbl_[p].st == St::OCC && tbl_[p].k == k) { tbl_[p].v = v; return; }\n            if (tbl_[p].st == St::DEL && first_del == cap_) first_del = p;\n            if (tbl_[p].st == St::EMPTY) {\n                size_t dst = (first_del != cap_) ? first_del : p;\n                tbl_[dst] = {k, v, St::OCC};\n                return;\n            }\n        }\n        if (first_del != cap_) tbl_[first_del] = {k, v, St::OCC};\n    }\n    int get(int k, int def) const {\n        size_t s = idx(k);\n        for (size_t i = 0; i < cap_; ++i) {\n            size_t p = (s + i) % cap_;\n            if (tbl_[p].st == St::EMPTY) return def;\n            if (tbl_[p].st == St::OCC && tbl_[p].k == k) return tbl_[p].v;\n        }\n        return def;\n    }\n    bool erase(int k) {\n        size_t s = idx(k);\n        for (size_t i = 0; i < cap_; ++i) {\n            size_t p = (s + i) % cap_;\n            if (tbl_[p].st == St::EMPTY) return false;\n            if (tbl_[p].st == St::OCC && tbl_[p].k == k) { tbl_[p].st = St::DEL; return true; }\n        }\n        return false;\n    }\n};",
      "harness": "#include <iostream>\nint main() {\n    LinearMap mp(8);\n    // 塞入多个元素制造一定碰撞链后交替删查\n    for (int i = 0; i < 6; ++i) mp.put(i * 8, i * 100);\n    mp.erase(0); mp.erase(16);\n    mp.put(64, 999); // 复用到曾删除的槽位\n    bool ok = (mp.get(0, -1) == -1 && mp.get(16, -1) == -1 && mp.get(8, -1) == 100 && mp.get(40, -1) == 500 && mp.get(64, -1) == 999);\n    std::cout << (ok ? \"@@CASE_PASS:0:ok\" : \"@@CASE_FAIL:0:ok|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "碰撞链中部删除后继节点仍可达且槽位可复用"
      ],
      "explanation": "DEL 墓碑维持探测链连通，put 时遇到 DEL 先记下 first_del 继续向后查重，确认无相同 key 后再回填复用。"
    },
    {
      "id": "clrs-ch11-c2",
      "type": "code",
      "title": "为 unordered_map 实现防 Hack 的 splitmix64 自定义哈希器",
      "desc": "在 <code>struct SafeHash</code> 中使用 <code>splitmix64</code> 混合 <code>uint64_t</code> 键值并叠加固定随机盐 <code>0x517cc1b727220a95ULL</code>。实现 <code>uint64_t SafeHash::operator()(uint64_t x) const noexcept</code> 使得所有连续或等差倍数的输出在低位均高度雪崩分散。",
      "starterCode": "#include <cstdint>\n\nstruct SafeHash {\n    uint64_t operator()(uint64_t x) const noexcept {\n        return x;\n    }\n};",
      "solution": "#include <cstdint>\n\nstruct SafeHash {\n    uint64_t operator()(uint64_t x) const noexcept {\n        x += 0x9e3779b97f4a7c15ULL + 0x517cc1b727220a95ULL;\n        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;\n        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;\n        return x ^ (x >> 31);\n    }\n};",
      "harness": "#include <iostream>\n#include <unordered_set>\nint main() {\n    SafeHash h;\n    // 验证对某常见倍数序列（如 107897*i）低 10 位哈希冲突极低\n    std::unordered_set<uint64_t> buckets;\n    for (uint64_t i = 1; i <= 100; ++i) {\n        buckets.insert(h(i * 107897ULL) & 1023ULL);\n    }\n    bool spread = buckets.size() >= 85; // 100个投进1024桶理想期望约 95 个不同桶\n    std::cout << (spread ? \"@@CASE_PASS:0:well_spread\" : \"@@CASE_FAIL:0:well_spread|\" + std::to_string(buckets.size())) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "倍数步长序列防碰撞雪崩分散测试"
      ],
      "explanation": "这就是竞赛圈防 Codeforces Hack 标配的 splitmix64 强雪崩哈希器。"
    }
  ]
};
