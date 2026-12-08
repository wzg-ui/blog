window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "csapp-ch6",
  "chapterNum": "CSAPP · 第 6 章",
  "title": "存储器层次结构与高速缓存",
  "prev": {
    "dir": "ch5",
    "label": "第 5 章 · 优化程序性能"
  },
  "next": {
    "dir": "ch7",
    "label": "第 7 章 · 链接（ELF 符号解析与重定位）"
  },
  "sections": [
    {
      "id": "cache-sim",
      "title": "(S, E, B) 组相联 Cache 地址切分与 LRU 模拟器",
      "lead": "物理地址切分为 [Tag | Set Index (s 位) | Block Offset (b 位)]：组相联用 E 路缓解 2 的幂次步长 Conflict Miss 抖动。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch6_cache_sim.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n#include <vector>\n\nstruct Line { bool valid{false}; uint64_t tag{0}; uint64_t stamp{0}; };\n\nstruct CacheSim {\n    int s_bits, b_bits, E;\n    uint64_t clock{0};\n    int hits{0}, misses{0}, evictions{0};\n    std::vector<std::vector<Line>> sets;\n\n    CacheSim(int s, int e, int b)\n        : s_bits(s), b_bits(b), E(e), sets(1u << s, std::vector<Line>(e)) {}\n\n    void access(uint64_t addr) {\n        ++clock;\n        uint64_t set_idx = (addr >> b_bits) & ((1ULL << s_bits) - 1);\n        uint64_t tag = addr >> (s_bits + b_bits);\n        auto& lines = sets[set_idx];\n        for (auto& ln : lines) {\n            if (ln.valid && ln.tag == tag) {\n                ln.stamp = clock;\n                ++hits;\n                return;\n            }\n        }\n        ++misses;\n        for (auto& ln : lines) {\n            if (!ln.valid) {\n                ln.valid = true; ln.tag = tag; ln.stamp = clock;\n                return;\n            }\n        }\n        // 全满则按 LRU 驱逐 stamp 最小的一路\n        ++evictions;\n        size_t victim = 0;\n        for (size_t i = 1; i < lines.size(); ++i) {\n            if (lines[i].stamp < lines[victim].stamp) victim = i;\n        }\n        lines[victim] = {true, tag, clock};\n    }\n};\n\nint main() {\n    // 对比 1 路直接映射 vs 2 路组相联在交替访问同 Set 不同 Tag 地址时的抖动\n    CacheSim direct(2, 1, 4); // 4 组, 1 路, 16B 行\n    CacheSim assoc2(2, 2, 4); // 4 组, 2 路, 16B 行\n    for (int k = 0; k < 4; ++k) {\n        direct.access(0x00); direct.access(0x40); // 同落入 set 0!\n        assoc2.access(0x00); assoc2.access(0x40);\n    }\n    std::cout << \"direct(hits/miss/evict)=\" << direct.hits << '/' << direct.misses << '/' << direct.evictions\n              << \" 2way=\" << assoc2.hits << '/' << assoc2.misses << '/' << assoc2.evictions << '\\n';\n    return 0;\n}",
          "expected": "direct(hits/miss/evict)=0/8/7 2way=6/2/0"
        },
        {
          "type": "stepAnim",
          "id": "anim-csapp-cache",
          "title": "直接映射 Conflict Miss 抖动 vs 2 路组相联演示",
          "sub": "为什么仅仅访问 2 个总大小 32B 的地址，在 64B 直接映射 Cache 里也会 100% 全部未命中",
          "scenarios": [
            {
              "label": "步长 64B 冲突抖动 (Set 0 Thrashing)",
              "code": [
                "// S=4 (s=2), B=16 (b=4) -> Set=(addr>>4)&3, Tag=addr>>6",
                "access(0x00); // Set=0, Tag=0",
                "access(0x40); // Set=0, Tag=1 -> 与 0x00 撞在 Set 0!",
                "access(0x00); // Set=0, Tag=0 -> 已被 0x40 踢走!"
              ],
              "steps": [
                {
                  "hl": [
                    2
                  ],
                  "desc": "访问 0x00 (Set=0, Tag=0)：冷未命中 (Compulsory Miss)，填入 Set 0。",
                  "slots": [
                    {
                      "name": "Direct Set[0]",
                      "state": "is-mut",
                      "badge": "Miss #1",
                      "val": "Way0: Tag=0 (0x00)",
                      "note": "Set 1..3 全部空着！"
                    }
                  ]
                },
                {
                  "hl": [
                    3
                  ],
                  "desc": "访问 0x40 (Set=0, Tag=1)：尽管 Cache 还有 3/4 空着，但 0x40 也映射到 Set 0，直接把 0x00 驱逐！",
                  "slots": [
                    {
                      "name": "Direct Set[0]",
                      "state": "is-error",
                      "badge": "Conflict Miss + Evict",
                      "val": "Way0: Tag=1 (0x40)",
                      "note": "0x00 被无情踢出"
                    }
                  ]
                },
                {
                  "hl": [
                    4
                  ],
                  "desc": "再访问 0x00 又把 0x40 踢出，形成 Ping-Pong 抖动 (0% 命中)；改用 2 路组相联则 Set 0 可同时容纳两个 Tag，后续全部命中！",
                  "slots": [
                    {
                      "name": "2-Way Set[0]",
                      "state": "is-ok",
                      "badge": "Hits = 100%",
                      "val": "Way0: Tag=0 | Way1: Tag=1",
                      "note": "彻底消除步长 2^k 冲突抖动"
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
      "id": "tiling-eytzinger",
      "title": "Cache 分块（Blocking）与 Eytzinger 缓存友好二分",
      "lead": "ikj 循环交换与分块把复用数据死死锁在 L1 Cache 内；Eytzinger 把有序数组按 BFS 堆序排列，把二分前几层挤进同一个 64B 缓存行。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch6_tiling_eytzinger.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\n// 1-indexed Eytzinger 布局：前几层节点全部紧凑聚在数组头部连续内存！\nvoid build_eytzinger(const std::vector<int>& sorted, std::vector<int>& tree, size_t& src_idx, size_t k) {\n    if (k >= tree.size()) return;\n    build_eytzinger(sorted, tree, src_idx, 2 * k);\n    tree[k] = sorted[src_idx++];\n    build_eytzinger(sorted, tree, src_idx, 2 * k + 1);\n}\n\nint eytzinger_lower_bound(const std::vector<int>& tree, int x) {\n    size_t k = 1, ans = 0;\n    while (k < tree.size()) {\n        if (tree[k] >= x) {\n            ans = k;\n            k = 2 * k;\n        } else {\n            k = 2 * k + 1;\n        }\n    }\n    return ans ? tree[ans] : -1;\n}\n\nint main() {\n    std::vector<int> a{10, 20, 30, 40, 50, 60, 70};\n    std::vector<int> tree(a.size() + 1);\n    size_t idx = 0;\n    build_eytzinger(a, tree, idx, 1);\n    std::cout << \"root=\" << tree[1]\n              << \" lb(35)=\" << eytzinger_lower_bound(tree, 35)\n              << \" lb(75)=\" << eytzinger_lower_bound(tree, 75) << '\\n';\n    return 0;\n}",
          "expected": "root=40 lb(35)=40 lb(75)=-1"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 6 章避坑总结",
      "lead": "高速缓存性能最隐蔽的破坏者。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "按列遍历二维数组或 2 的幂次跨度数组引发海量 Cache Miss",
          "body": "例如 <code>int a[1024][1024]</code> 写 <code>for(j) for(i) sum += a[i][j]</code>，每次步长 4KB，几乎次次 Miss 且触发组相联冲突！C/C++ 必须保持最内层循环沿行主序步长为 1。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "分块尺寸不是越大越好",
          "body": "分块乘法中的 <code>B×B</code> 子块须满足 <code>3 × B² × sizeof(T) &lt;= L1_Data_Cache_Size</code>（留出空间给指令流和其他变量），通常 32 或 64 为最佳。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线编译判题编程题，全部通过即掌握本章底层原理与 C++ 仿真实现。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "csapp-ch6-q1",
      "type": "chooser",
      "title": "一个参数为 S = 64 组、E = 4 路、B = 64 字节块的高速缓存，总数据容量 C 为？地址低几位的切分（32 位地址）分别是？",
      "options": [
        "16 KB；Offset 6 位，Set Index 6 位，Tag 20 位",
        "4 KB；Offset 6 位，Set Index 4 位，Tag 22 位",
        "16 KB；Tag 6 位，Set Index 6 位，Offset 20 位",
        "64 KB；Offset 8 位，Set Index 6 位，Tag 18 位"
      ],
      "answer": 0,
      "explanation": "C = S * E * B = 64 * 4 * 64 = 16384B = 16KB；b = log2(64)=6, s = log2(64)=6, t = 32 - 6 - 6 = 20。"
    },
    {
      "id": "csapp-ch6-q2",
      "type": "chooser",
      "title": "为什么矩阵乘法 `for(i) for(k) for(j) c[i][j] += a[i][k] * b[k][j];` 远快于朴素的 `i-j-k` 顺序？",
      "options": [
        "减少了乘法总次数",
        "在最内层 j 循环中，b[k][j] 和 c[i][j] 均为步长 1 的顺序访问，a[i][k] 被提升进寄存器不变！",
        "因为编译器把它并行成了 GPU 代码",
        "减少了一半循环次数"
      ],
      "answer": 1,
      "explanation": "ikj 消除了朴素 ijk 内层循环对 B 矩阵按列跳跃（stride=N）的灾难性缓存未命中。"
    },
    {
      "id": "csapp-ch6-q3",
      "type": "chooser",
      "title": "CSAPP 将高速缓存未命中分为 3C：冷不命中（Compulsory）、冲突不命中（Conflict）、容量不命中（Capacity）。其中把直接映射换成 4 路组相联能大幅缓解的是？",
      "options": [
        "冷不命中",
        "冲突不命中（Conflict Miss）",
        "容量不命中",
        "全都能完全消灭"
      ],
      "answer": 1,
      "explanation": "同组有多路可用，不再因 2 的幂次步长地址撞在同一 Set 而互相 Ping-Pong 踢出。"
    },
    {
      "id": "csapp-ch6-q4",
      "type": "chooser",
      "title": "写回法（Write-Back）Cache 相比直写法（Write-Through）需要给每个 Cache 行额外维护什么状态位？",
      "options": [
        "Age bit",
        "Dirty bit（修改位），被驱逐时若为 1 才回写主存",
        "Execute bit",
        "Parity bit"
      ],
      "answer": 1,
      "explanation": "Write-Back 先只改 Cache 行并置 Dirty=1，大大降低对总线带宽和主存的写压力。"
    },
    {
      "id": "csapp-ch6-f1",
      "type": "fill",
      "title": "已知地址 bit 切分中，从物理地址提取组索引 Set Index（s 位）与块偏移（b 位）",
      "code": "uint64_t set_idx = (addr >> b) ____ ((1ULL << s) - 1);",
      "blanks": [
        {
          "answer": "&",
          "accepts": [
            "&"
          ]
        }
      ],
      "explanation": "先右移跳过 b 个偏移位，再按位与 (2^s - 1) 掩码取 s 位。"
    },
    {
      "id": "csapp-ch6-f2",
      "type": "fill",
      "title": "Cache 驱逐最长时间未被访问行（Least Recently Used）的替换策略缩写",
      "code": "// Replacement policy: ____",
      "blanks": [
        {
          "answer": "LRU",
          "accepts": [
            "LRU",
            "lru"
          ]
        }
      ],
      "explanation": "LRU 利用时间局部性保留最近刚命中过的热点缓存行。"
    },
    {
      "id": "csapp-ch6-f3",
      "type": "fill",
      "title": "局部性分为时间局部性与（数组连续顺序访问所利用的）____局部性",
      "code": "// Spatial Locality: ____局部性",
      "blanks": [
        {
          "answer": "空间",
          "accepts": [
            "空间",
            "spatial",
            "Spatial"
          ]
        }
      ],
      "explanation": "空间局部性指访问某地址后其附近字节也会很快被访问，因此一次取回整条 64B Cache Line 收益巨大。"
    },
    {
      "id": "csapp-ch6-c1",
      "type": "code",
      "title": "实现带 Write-Back 脏块回写统计的 Cache 模拟器",
      "desc": "实现函数 <code>std::pair&lt;int, int&gt; sim_writeback(int s_bits, int E, int b_bits, const std::vector&lt;std::pair&lt;char, uint64_t&gt;&gt;&amp; ops)</code>：每个操作 <code>{type, addr}</code> 中 type 为 <code>'R'</code>（读）或 <code>'W'</code>（写）。采用 LRU 替换，写命中或写分配均将行标为 dirty；返回 <code>{misses, writebacks}</code>（每次被驱逐的 dirty 行记 1 次 writeback；模拟结束不统计尚未驱逐的脏行）。",
      "starterCode": "#include <cstdint>\n#include <utility>\n#include <vector>\n\nstd::pair<int, int> sim_writeback(int s_bits, int E, int b_bits,\n                                  const std::vector<std::pair<char, uint64_t>>& ops) {\n    return {0, 0};\n}",
      "solution": "#include <cstdint>\n#include <utility>\n#include <vector>\n\nstd::pair<int, int> sim_writeback(int s_bits, int E, int b_bits,\n                                  const std::vector<std::pair<char, uint64_t>>& ops) {\n    struct Line { bool valid{false}; bool dirty{false}; uint64_t tag{0}; uint64_t stamp{0}; };\n    size_t S = size_t{1} << s_bits;\n    std::vector<std::vector<Line>> sets(S, std::vector<Line>(E));\n    uint64_t clk = 0;\n    int misses = 0, writebacks = 0;\n    for (auto [op, addr] : ops) {\n        ++clk;\n        uint64_t set_idx = (addr >> b_bits) & ((uint64_t{1} << s_bits) - 1);\n        uint64_t tag = addr >> (s_bits + b_bits);\n        auto& lines = sets[set_idx];\n        bool hit = false;\n        for (auto& ln : lines) {\n            if (ln.valid && ln.tag == tag) {\n                ln.stamp = clk;\n                if (op == 'W') ln.dirty = true;\n                hit = true;\n                break;\n            }\n        }\n        if (hit) continue;\n        ++misses;\n        int target = -1;\n        for (int i = 0; i < E; ++i) {\n            if (!lines[i].valid) { target = i; break; }\n        }\n        if (target == -1) {\n            target = 0;\n            for (int i = 1; i < E; ++i) {\n                if (lines[i].stamp < lines[target].stamp) target = i;\n            }\n            if (lines[target].dirty) ++writebacks;\n        }\n        lines[target] = {true, op == 'W', tag, clk};\n    }\n    return {misses, writebacks};\n}",
      "harness": "#include <iostream>\nint main() {\n    // 1组1路(全直接映射1行), B=16:\n    // W 0x00 (miss, dirty=1) -> W 0x04 (hit, 同16B块) -> R 0x10 (miss, 驱逐0x00触发1次writeback)\n    auto [m0, w0] = sim_writeback(0, 1, 4, {{'W', 0x00}, {'W', 0x04}, {'R', 0x10}});\n    // 2路组相联, 同上序列不会驱逐 -> miss=2, wb=0\n    auto [m1, w1] = sim_writeback(0, 2, 4, {{'W', 0x00}, {'W', 0x04}, {'R', 0x10}});\n    std::cout << (m0 == 2 && w0 == 1 ? \"@@CASE_PASS:0:2,1\" : \"@@CASE_FAIL:0:2,1|err\") << \"\\n\";\n    std::cout << (m1 == 2 && w1 == 0 ? \"@@CASE_PASS:1:2,0\" : \"@@CASE_FAIL:1:2,0|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "1路写脏后被驱逐 -> miss=2, wb=1",
        "2路无驱逐 -> miss=2, wb=0"
      ],
      "explanation": "写分配 + 写回策略下，只有脏行被逐出时才产生一次主存写回总线事务。"
    },
    {
      "id": "csapp-ch6-c2",
      "type": "code",
      "title": "实现 Cache 分块矩阵转置优化",
      "desc": "给定按行主序展平的 <code>N×N</code> 矩阵 <code>src</code>，实现分块转置函数 <code>std::vector&lt;int&gt; tiled_transpose(const std::vector&lt;int&gt;&amp; src, int N, int B)</code>：外两层按 <code>B×B</code> 分块步进，内两层完成块内转置写入 <code>dst[j * N + i] = src[i * N + j]</code>。",
      "starterCode": "#include <algorithm>\n#include <vector>\n\nstd::vector<int> tiled_transpose(const std::vector<int>& src, int N, int B) {\n    std::vector<int> dst(N * N);\n    return dst;\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nstd::vector<int> tiled_transpose(const std::vector<int>& src, int N, int B) {\n    std::vector<int> dst(N * N);\n    for (int ii = 0; ii < N; ii += B) {\n        for (int jj = 0; jj < N; jj += B) {\n            int i_end = std::min(ii + B, N);\n            int j_end = std::min(jj + B, N);\n            for (int i = ii; i < i_end; ++i) {\n                for (int j = jj; j < j_end; ++j) {\n                    dst[j * N + i] = src[i * N + j];\n                }\n            }\n        }\n    }\n    return dst;\n}",
      "harness": "#include <iostream>\nint main() {\n    std::vector<int> a{1,2,3, 4,5,6, 7,8,9};\n    auto t0 = tiled_transpose(a, 3, 2); // 不能整除3的边界分块 B=2\n    std::vector<int> exp{1,4,7, 2,5,8, 3,6,9};\n    std::cout << (t0 == exp ? \"@@CASE_PASS:0:ok\" : \"@@CASE_FAIL:0:ok|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "3x3 非整除分块 B=2 矩阵转置"
      ],
      "explanation": "这就是 CSAPP Cache Lab Part B（矩阵转置分块消灭冲突抖动）的核心分块模板。"
    }
  ]
};
