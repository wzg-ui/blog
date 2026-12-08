window.COURSE_CHAPTER = {
  "lang": "c",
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
      "lead": "物理地址切分为 [Tag | Set Index (s 位) | Block Offset (b 位)]。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch6_cache_sim.c",
          "code": "#include <stdbool.h>\n#include <stdint.h>\n#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct { bool valid; uint64_t tag; uint64_t stamp; } Line;\n\ntypedef struct {\n    int s_bits, b_bits, E;\n    uint64_t clock;\n    int hits, misses, evictions;\n    Line *lines; // S * E 扁平数组\n} CacheSim;\n\nstatic void cache_init(CacheSim *c, int s, int e, int b) {\n    c->s_bits = s; c->b_bits = b; c->E = e;\n    c->clock = 0; c->hits = c->misses = c->evictions = 0;\n    c->lines = calloc((size_t)(1u << s) * (size_t)e, sizeof(Line));\n}\n\nstatic void cache_access(CacheSim *c, uint64_t addr) {\n    c->clock++;\n    uint64_t set_idx = (addr >> c->b_bits) & ((1ULL << c->s_bits) - 1ULL);\n    uint64_t tag = addr >> (c->s_bits + c->b_bits);\n    Line *set = c->lines + set_idx * (size_t)c->E;\n    for (int i = 0; i < c->E; i++) {\n        if (set[i].valid && set[i].tag == tag) {\n            set[i].stamp = c->clock;\n            c->hits++;\n            return;\n        }\n    }\n    c->misses++;\n    for (int i = 0; i < c->E; i++) {\n        if (!set[i].valid) {\n            set[i] = (Line){true, tag, c->clock};\n            return;\n        }\n    }\n    c->evictions++;\n    int victim = 0;\n    for (int i = 1; i < c->E; i++) {\n        if (set[i].stamp < set[victim].stamp) victim = i;\n    }\n    set[victim] = (Line){true, tag, c->clock};\n}\n\nint main(void) {\n    CacheSim direct, assoc2;\n    cache_init(&direct, 2, 1, 4);\n    cache_init(&assoc2, 2, 2, 4);\n    for (int k = 0; k < 4; k++) {\n        cache_access(&direct, 0x00); cache_access(&direct, 0x40);\n        cache_access(&assoc2, 0x00); cache_access(&assoc2, 0x40);\n    }\n    printf(\"direct(hits/miss/evict)=%d/%d/%d 2way=%d/%d/%d\\n\",\n           direct.hits, direct.misses, direct.evictions,\n           assoc2.hits, assoc2.misses, assoc2.evictions);\n    free(direct.lines);\n    free(assoc2.lines);\n    return 0;\n}",
          "expected": "direct(hits/miss/evict)=0/8/7 2way=6/2/0"
        },
        {
          "type": "stepAnim",
          "id": "anim-csapp-cache",
          "title": "直接映射 Conflict Miss 抖动 vs 2 路组相联演示",
          "sub": "为什么仅访问 2 个地址（0x00 与 0x40）在直接映射 Cache 中会 0% 命中",
          "scenarios": [
            {
              "label": "步长 64B Set 0 抖动",
              "codeLines": [
                "// S=4 (s=2), B=16 (b=4) -> Set=(addr>>4)&3, Tag=addr>>6",
                "cache_access(&c, 0x00); // Set=0, Tag=0",
                "cache_access(&c, 0x40); // Set=0, Tag=1 -> 撞在 Set 0!",
                "cache_access(&c, 0x00); // Set=0, Tag=0 -> 已被踢走!"
              ],
              "steps": [
                {
                  "hl": 2,
                  "desc": "访问 0x00 (Set=0, Tag=0)：冷未命中，填入 Set 0。",
                  "states": [
                    {
                      "name": "Direct Set[0]",
                      "status": "warn",
                      "badge": "Miss #1",
                      "value": "Way0: Tag=0 (0x00)",
                      "note": "Set 1..3 全部空着"
                    }
                  ]
                },
                {
                  "hl": 3,
                  "desc": "访问 0x40 (Set=0, Tag=1)：尽管有 3 组空着，依然撞进 Set 0 踢走 0x00！",
                  "states": [
                    {
                      "name": "Direct Set[0]",
                      "status": "err",
                      "badge": "Conflict Miss + Evict",
                      "value": "Way0: Tag=1 (0x40)",
                      "note": "0x00 被驱逐"
                    }
                  ]
                },
                {
                  "hl": 4,
                  "desc": "换用 2 路组相联后，Set 0 可并存 Tag=0 与 Tag=1，后续全部命中。",
                  "states": [
                    {
                      "name": "2-Way Set[0]",
                      "status": "ok",
                      "badge": "Hits = 100%",
                      "value": "Way0:Tag=0 | Way1:Tag=1",
                      "note": "消除步长冲突抖动"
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
      "title": "Eytzinger 缓存友好堆序二分布局",
      "lead": "把有序数组按 BFS 堆序排列，让二分前几层节点全部聚在头部同一条 64B 缓存行里。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch6_eytzinger.c",
          "code": "#include <stddef.h>\n#include <stdio.h>\n\nstatic void build_eytz(const int *sorted, int *tree, size_t n_tree, size_t *src_idx, size_t k) {\n    if (k >= n_tree) return;\n    build_eytz(sorted, tree, n_tree, src_idx, 2 * k);\n    tree[k] = sorted[(*src_idx)++];\n    build_eytz(sorted, tree, n_tree, src_idx, 2 * k + 1);\n}\n\nstatic int eytz_lower_bound(const int *tree, size_t n_tree, int x) {\n    size_t k = 1, ans = 0;\n    while (k < n_tree) {\n        if (tree[k] >= x) { ans = k; k = 2 * k; }\n        else { k = 2 * k + 1; }\n    }\n    return ans ? tree[ans] : -1;\n}\n\nint main(void) {\n    int a[7] = {10,20,30,40,50,60,70};\n    int tree[8] = {0};\n    size_t idx = 0;\n    build_eytz(a, tree, 8, &idx, 1);\n    printf(\"root=%d lb(35)=%d lb(75)=%d\\n\",\n           tree[1], eytz_lower_bound(tree, 8, 35), eytz_lower_bound(tree, 8, 75));\n    return 0;\n}",
          "expected": "root=40 lb(35)=40 lb(75)=-1"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 6 章避坑总结",
      "lead": "高速缓存性能暗坑。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "按列遍历 C 二维数组引发海量 Cache Miss",
          "body": "C 二维数组行主序存储，最内层循环应保证最右维下标连续步进 1，而矩阵分块尺寸需使工作集放得进 L1 Data Cache。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线 C17 编译判题编程题，全部通过即掌握本章底层原理与 C 仿真实现。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "csapp-ch6-q1",
      "type": "chooser",
      "title": "(S=64, E=4, B=64) 参数解析",
      "desc": "一个 S=64 组、E=4 路、B=64 字节块的 Cache，总容量与 32 位地址切分分别是？",
      "options": [
        "16 KB；Offset 6 位，Set Index 6 位，Tag 20 位",
        "4 KB；Offset 6 位，Set Index 4 位，Tag 22 位",
        "16 KB；Tag 6 位，Set Index 6 位，Offset 20 位",
        "64 KB；Offset 8 位，Set Index 6 位，Tag 18 位"
      ],
      "answer": 0,
      "explanation": "C = 64 * 4 * 64 = 16KB；b = 6, s = 6, t = 32 - 12 = 20。"
    },
    {
      "id": "csapp-ch6-q2",
      "type": "chooser",
      "title": "ikj 矩阵乘法为什么更快",
      "desc": "<code>for(i) for(k) for(j) c[i][j] += a[i][k] * b[k][j];</code> 远快于朴素 ijk 的原因是？",
      "options": [
        "减少了乘法总次数",
        "最内层 j 循环中 b[k][j] 与 c[i][j] 都是步长 1 顺序访问，a[i][k] 不变驻留寄存器",
        "自动调用 GPU",
        "减少一半迭代"
      ],
      "answer": 1,
      "explanation": "ikj 消除最内层按列跨 N 步长跳读造成的大量 Cache Miss。"
    },
    {
      "id": "csapp-ch6-q3",
      "type": "chooser",
      "title": "组相联缓解哪种 Miss",
      "desc": "3C 未命中模型中，把直接映射升级为 4 路组相联主要缓解的是？",
      "options": [
        "冷不命中",
        "冲突不命中（Conflict Miss）",
        "容量不命中",
        "全都能彻底消除"
      ],
      "answer": 1,
      "explanation": "同组有多路可用，消除步长 2^k 碰撞抖动。"
    },
    {
      "id": "csapp-ch6-q4",
      "type": "chooser",
      "title": "Write-Back 额外维护位",
      "desc": "写回法（Write-Back）相比直写法需要给每条 Cache 行额外维护什么状态位？",
      "options": [
        "Age bit",
        "Dirty bit（修改位）",
        "Execute bit",
        "Parity bit"
      ],
      "answer": 1,
      "explanation": "Dirty=1 的缓存行只有在被驱逐时才写回主存，显著降低总线写流量。"
    },
    {
      "id": "csapp-ch6-f1",
      "type": "fill",
      "title": "物理地址提取组索引 Set Index",
      "desc": "右移跳过 b 位后，用掩码提取 s 位组索引。",
      "question": "uint64_t set_idx = (addr >> b) ___ ((1ULL << s) - 1);",
      "blanks": [
        "&"
      ],
      "explanation": "先右移 b 位，再按位与 (2^s - 1)。"
    },
    {
      "id": "csapp-ch6-f2",
      "type": "fill",
      "title": "最近最少使用替换策略缩写",
      "desc": "Cache 驱逐最长时间未被访问的行的算法缩写是？",
      "question": "// Replacement policy: ___",
      "blanks": [
        "LRU",
        "lru"
      ],
      "explanation": "LRU = Least Recently Used。"
    },
    {
      "id": "csapp-ch6-f3",
      "type": "fill",
      "title": "步长 1 连续遍历利用的局部性",
      "desc": "顺序遍历连续数组所利用的是时间局部性还是空间局部性？",
      "question": "// Spatial Locality: ___局部性",
      "blanks": [
        "空间",
        "spatial",
        "Spatial"
      ],
      "explanation": "拉回整条 64B 缓存行后邻近元素命中，利用空间局部性。"
    },
    {
      "id": "csapp-ch6-c1",
      "type": "code",
      "title": "实现 Write-Back + LRU Cache 模拟统计（C17）",
      "desc": "给定操作序列（<code>ops_type[i]</code> 为 <code>'R'</code> 或 <code>'W'</code>，<code>ops_addr[i]</code> 为 64 位地址，共 <code>n</code> 次），实现 <code>void sim_writeback(int s_bits, int E, int b_bits, const char *ops_type, const uint64_t *ops_addr, size_t n, int *out_misses, int *out_writebacks)</code>（采用写分配 + 写回 + LRU，被驱逐的 dirty 行记 1 次 writeback）。",
      "starterCode": "#include <stddef.h>\n#include <stdint.h>\n\nvoid sim_writeback(int s_bits, int E, int b_bits,\n                   const char *ops_type, const uint64_t *ops_addr, size_t n,\n                   int *out_misses, int *out_writebacks) {\n    (void)s_bits; (void)E; (void)b_bits; (void)ops_type; (void)ops_addr; (void)n;\n    *out_misses = 0; *out_writebacks = 0;\n}",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n#include <stdlib.h>\n\nvoid sim_writeback(int s_bits, int E, int b_bits,\n                   const char *ops_type, const uint64_t *ops_addr, size_t n,\n                   int *out_misses, int *out_writebacks) {\n    struct WLine { bool valid, dirty; uint64_t tag, stamp; };\n    size_t S = (size_t)1 << s_bits;\n    struct WLine *lines = calloc(S * (size_t)E, sizeof(*lines));\n    uint64_t clk = 0;\n    int misses = 0, wb = 0;\n    for (size_t i = 0; i < n; i++) {\n        clk++;\n        char op = ops_type[i];\n        uint64_t addr = ops_addr[i];\n        uint64_t set_idx = (addr >> b_bits) & ((1ULL << s_bits) - 1ULL);\n        uint64_t tag = addr >> (s_bits + b_bits);\n        struct WLine *set = lines + set_idx * (size_t)E;\n        bool hit = false;\n        for (int w = 0; w < E; w++) {\n            if (set[w].valid && set[w].tag == tag) {\n                set[w].stamp = clk;\n                if (op == 'W') set[w].dirty = true;\n                hit = true;\n                break;\n            }\n        }\n        if (hit) continue;\n        misses++;\n        int target = -1;\n        for (int w = 0; w < E; w++) if (!set[w].valid) { target = w; break; }\n        if (target == -1) {\n            target = 0;\n            for (int w = 1; w < E; w++) if (set[w].stamp < set[target].stamp) target = w;\n            if (set[target].dirty) wb++;\n        }\n        set[target] = (struct WLine){true, op == 'W', tag, clk};\n    }\n    free(lines);\n    *out_misses = misses;\n    *out_writebacks = wb;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    char ops[3] = {'W', 'W', 'R'};\n    uint64_t addrs[3] = {0x00, 0x04, 0x10};\n    int m0 = 0, w0 = 0, m1 = 0, w1 = 0;\n    sim_writeback(0, 1, 4, ops, addrs, 3, &m0, &w0);\n    sim_writeback(0, 2, 4, ops, addrs, 3, &m1, &w1);\n    printf(\"%s:0:%d,%d\\n\", (m0 == 2 && w0 == 1) ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", m0, w0);\n    printf(\"%s:1:%d,%d\\n\", (m1 == 2 && w1 == 0) ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", m1, w1);\n    return 0;\n}",
      "testLabels": [
        "1路写脏被驱逐 -> miss=2, wb=1",
        "2路无驱逐 -> miss=2, wb=0"
      ],
      "explanation": "写分配 + 写回下只有 dirty 缓存行被逐出才产生回写事务。"
    },
    {
      "id": "csapp-ch6-c2",
      "type": "code",
      "title": "实现 Cache 分块矩阵转置（C17）",
      "desc": "给定行主序 <code>N×N</code> 整型矩阵 <code>src</code>，实现 <code>void tiled_transpose(const int * restrict src, int * restrict dst, int N, int B)</code>，按 <code>B×B</code> 分块完成 <code>dst[j * N + i] = src[i * N + j]</code>。",
      "starterCode": "void tiled_transpose(const int * restrict src, int * restrict dst, int N, int B) {\n    (void)src; (void)dst; (void)N; (void)B;\n}",
      "solution": "void tiled_transpose(const int * restrict src, int * restrict dst, int N, int B) {\n    for (int ii = 0; ii < N; ii += B) {\n        int i_end = ii + B < N ? ii + B : N;\n        for (int jj = 0; jj < N; jj += B) {\n            int j_end = jj + B < N ? jj + B : N;\n            for (int i = ii; i < i_end; i++) {\n                for (int j = jj; j < j_end; j++) {\n                    dst[j * N + i] = src[i * N + j];\n                }\n            }\n        }\n    }\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int a[9] = {1,2,3,4,5,6,7,8,9}, b[9] = {0};\n    tiled_transpose(a, b, 3, 2);\n    int ok = b[0]==1 && b[1]==4 && b[2]==7 && b[3]==2 && b[4]==5 && b[8]==9;\n    printf(\"%s:0:%d,%d,%d\\n\", ok ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b[0], b[1], b[2]);\n    return 0;\n}",
      "testLabels": [
        "3x3 矩分块 B=2 转置正确"
      ],
      "explanation": "分块保证目标列写回所触及的缓存行在被替换前复用完毕。"
    }
  ]
};
