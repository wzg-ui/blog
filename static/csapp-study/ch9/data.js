window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "csapp-ch9",
  "chapterNum": "CSAPP · 第 9 章",
  "title": "虚拟内存与动态内存分配器",
  "prev": {
    "dir": "ch8",
    "label": "第 8 章 · 异常控制流（ECF、进程与信号）"
  },
  "next": {
    "dir": "ch10",
    "label": "第 10 章 · 系统级 I/O（文件表与 RIO）"
  },
  "sections": [
    {
      "id": "vm-tlb-pagetable",
      "title": "x86-64 四级页表 (9-9-9-9-12) 与 TLB 翻译模拟",
      "lead": "48 位虚拟地址 = 9L1 + 9L2 + 9L3 + 9L4 + 12位页内偏移。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch9_vm_tlb.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n\nint main(void) {\n    uint64_t va = 0x00007fff12345678ULL;\n    uint64_t vpo = va & 0xFFFull;\n    uint64_t vpn4 = (va >> 12) & 0x1FFull;\n    uint64_t vpn3 = (va >> 21) & 0x1FFull;\n    uint64_t vpn2 = (va >> 30) & 0x1FFull;\n    uint64_t vpn1 = (va >> 39) & 0x1FFull;\n\n    uint64_t ppn = 0x1A2B3ULL; // TLB hit\n    uint64_t pa = (ppn << 12) | vpo;\n\n    printf(\"levels=%llu,%llu,%llu,%llu pa=0x%llx\\n\",\n           (unsigned long long)vpn1, (unsigned long long)vpn2,\n           (unsigned long long)vpn3, (unsigned long long)vpn4,\n           (unsigned long long)pa);\n    return 0;\n}",
          "expected": "levels=255,508,145,325 pa=0x1a2b3678"
        }
      ]
    },
    {
      "id": "boundary-tag-allocator",
      "title": "手写 Boundary-Tag 堆分配器（malloc lab 核心）",
      "lead": "首尾各放 pack(size, alloc) 标记，让 free() 能 O(1) 检查物理前后邻块并立即合并。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch9_malloc_sim.c",
          "code": "#include <stdbool.h>\n#include <stdint.h>\n#include <stdio.h>\n\ntypedef struct {\n    uint32_t words[32];\n    uint32_t total;\n} AllocSim;\n\nstatic uint32_t pack(uint32_t sz, bool a) { return sz | (a ? 1u : 0u); }\nstatic uint32_t get_sz(uint32_t hdr) { return hdr & ~1u; }\nstatic bool is_alloc(uint32_t hdr) { return (hdr & 1u) != 0u; }\n\nstatic void mm_init(AllocSim *m, uint32_t n) {\n    m->total = n;\n    m->words[0] = pack(n, false);\n    m->words[n - 1] = pack(n, false);\n}\n\nstatic int mm_alloc(AllocSim *m, uint32_t want) {\n    uint32_t asize = ((want + 2 + 1) / 2) * 2;\n    uint32_t p = 0;\n    while (p < m->total) {\n        uint32_t sz = get_sz(m->words[p]);\n        if (!is_alloc(m->words[p]) && sz >= asize) {\n            uint32_t rem = sz - asize;\n            if (rem >= 4) {\n                m->words[p] = pack(asize, true);\n                m->words[p + asize - 1] = pack(asize, true);\n                m->words[p + asize] = pack(rem, false);\n                m->words[p + sz - 1] = pack(rem, false);\n            } else {\n                m->words[p] = pack(sz, true);\n                m->words[p + sz - 1] = pack(sz, true);\n            }\n            return (int)p;\n        }\n        p += sz;\n    }\n    return -1;\n}\n\nstatic uint32_t mm_free_coalesce(AllocSim *m, uint32_t p) {\n    uint32_t sz = get_sz(m->words[p]);\n    bool prev_alloc = (p == 0) ? true : is_alloc(m->words[p - 1]);\n    bool next_alloc = (p + sz >= m->total) ? true : is_alloc(m->words[p + sz]);\n    uint32_t new_p = p, new_sz = sz;\n    if (!prev_alloc) {\n        uint32_t psz = get_sz(m->words[p - 1]);\n        new_p -= psz; new_sz += psz;\n    }\n    if (!next_alloc) {\n        new_sz += get_sz(m->words[p + sz]);\n    }\n    m->words[new_p] = pack(new_sz, false);\n    m->words[new_p + new_sz - 1] = pack(new_sz, false);\n    return new_sz;\n}\n\nint main(void) {\n    AllocSim mm;\n    mm_init(&mm, 32);\n    int p1 = mm_alloc(&mm, 4);\n    int p2 = mm_alloc(&mm, 4);\n    if (p1 < 0 || p2 < 0) return 1;\n    mm_free_coalesce(&mm, (uint32_t)p1);\n    uint32_t merged = mm_free_coalesce(&mm, (uint32_t)p2);\n    printf(\"p1=%d p2=%d coalesced_words=%u\\n\", p1, p2, merged);\n    return 0;\n}",
          "expected": "p1=0 p2=6 coalesced_words=32"
        },
        {
          "type": "stepAnim",
          "id": "anim-csapp-malloc",
          "title": "Boundary-Tag 释放与双向立即合并（Coalescing）演示",
          "sub": "为什么边界 Footer 让 free() 能以 O(1) 向左/右检查物理邻块并合并",
          "scenarios": [
            {
              "label": "情况 4：前后均空闲的双向合并",
              "codeLines": [
                "// [Prev Free: 8] [Cur Alloc: 6] [Next Free: 18]",
                "uint32_t prev_ftr = heap[cur - 1]; // sz=8, alloc=0",
                "uint32_t next_hdr = heap[cur + 6]; // sz=18, alloc=0",
                "heap[cur - 8] = heap[cur + 23] = pack(32, false);"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "堆上当前有三块：前空闲 8 字、待释放已分配 6 字、后空闲 18 字。",
                  "states": [
                    {
                      "name": "Prev [0..7]",
                      "status": "ok",
                      "badge": "Free(8)",
                      "value": "Hdr:8|0 ... Ftr:8|0"
                    },
                    {
                      "name": "Cur [8..13]",
                      "status": "active",
                      "badge": "Alloc(6)",
                      "value": "Hdr:6|1 ... Ftr:6|1",
                      "note": "即将释放"
                    },
                    {
                      "name": "Next [14..31]",
                      "status": "ok",
                      "badge": "Free(18)",
                      "value": "Hdr:18|0 ... Ftr:18|0"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "O(1) 探测左侧前块 Footer 与右侧后块 Header，发现两端均未分配。",
                  "states": [
                    {
                      "name": "O(1) 探测",
                      "status": "warn",
                      "badge": "Case 4",
                      "value": "prev_alloc=0, next_alloc=0",
                      "note": "无需遍历链表"
                    }
                  ]
                },
                {
                  "hl": 4,
                  "desc": "首尾边界合并写入 32|0，三块瞬间合并为完整 32 字空闲块。",
                  "states": [
                    {
                      "name": "Merged [0..31]",
                      "status": "ok",
                      "badge": "Free(32)",
                      "value": "Hdr:32|0 ... Ftr:32|0",
                      "note": "零假碎片"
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
      "title": "CSAPP 第 9 章避坑总结",
      "lead": "虚拟内存与动态分配器经典陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "忽略合并或序言/结尾哨兵块导致碎片与越界",
          "body": "CSAPP malloc lab 在堆最开头放序言块、末尾放 0/1 结尾哨兵块，消除一切合并边界特判。"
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
      "id": "csapp-ch9-q1",
      "type": "chooser",
      "title": "虚实地址翻译不变位",
      "desc": "在 4KB 分页系统中，虚地址翻译为物理地址时原样不变的是？",
      "options": [
        "VPN",
        "VPO（低 12 位页内偏移，PPO == VPO）",
        "整个地址",
        "L1 索引"
      ],
      "answer": 1,
      "explanation": "页表仅映射页号，页内低 12 位偏移原封不动保留。"
    },
    {
      "id": "csapp-ch9-q2",
      "type": "chooser",
      "title": "Footer 边界标记存在原因",
      "desc": "Boundary-Tag 在空闲块尾部放置 Footer 的目的是？",
      "options": [
        "防溢出",
        "使后一块释放时能 O(1) 查看前一块大小与空闲状态",
        "记录调用栈",
        "加快 TLB"
      ],
      "answer": 1,
      "explanation": "单向 Header 只能往右看，有了紧邻的 Footer 才能 O(1) 向左合并。"
    },
    {
      "id": "csapp-ch9-q3",
      "type": "chooser",
      "title": "x86-64 页表层级",
      "desc": "48 位虚拟地址、4KB 页、8B 页表项需要几级页表？",
      "options": [
        "1 级",
        "2 级",
        "4 级（9+9+9+9+12 = 48 位）",
        "8 级"
      ],
      "answer": 2,
      "explanation": "每页 512 项消耗 9 位，四级共 36 位 VPN + 12 位 VPO。"
    },
    {
      "id": "csapp-ch9-q4",
      "type": "chooser",
      "title": "已分配块省去 Footer 优化",
      "desc": "CSAPP 9.9.13 优化已分配块省去 Footer 后，前块是否分配由后块 Header 的哪一位告知？",
      "options": [
        "最高位",
        "对齐空余出的第 1 比特位（prev_alloc 位）",
        "全局哈希表",
        "无法省去"
      ],
      "answer": 1,
      "explanation": "已分配块最低 bit 存当前态，bit 1 存前块状态。"
    },
    {
      "id": "csapp-ch9-f1",
      "type": "fill",
      "title": "页表转换快表缩写",
      "desc": "缓存最近 VPN->PPN 映射结果的硬件缓存缩写是？",
      "question": "// Translation Lookaside Buffer: ___",
      "blanks": [
        "TLB",
        "tlb"
      ],
      "explanation": "TLB 命中可直接单周期取得物理页框号。"
    },
    {
      "id": "csapp-ch9-f2",
      "type": "fill",
      "title": "CR3 指向的顶级页表名",
      "desc": "x86-64 四级页表中 CR3 寄存器存放的顶级页目录基址名称（PML4 / L1）是？",
      "question": "// CR3 points to ___",
      "blanks": [
        "PML4",
        "L1",
        "PGD"
      ],
      "explanation": "上下文切换内核切换 CR3 即切换整个进程虚拟地址空间。"
    },
    {
      "id": "csapp-ch9-f3",
      "type": "fill",
      "title": "分配块内部对齐浪费",
      "desc": "因为对齐与 Header 开销造成已分配块内多余不可用空间称为（内部 / 外部）碎片？",
      "question": "// Padding inside allocated block is ___ fragmentation",
      "blanks": [
        "内部",
        "internal",
        "Internal"
      ],
      "explanation": "块内开销是内部碎片；总量够但不连续是外部碎片。"
    },
    {
      "id": "csapp-ch9-c1",
      "type": "code",
      "title": "分离适配大小类分桶索引",
      "desc": "实现 <code>int size_to_class(size_t sz, int max_class)</code>：<code>class 0: &lt;=16</code>，<code>class 1: 17..32</code>，<code>class 2: 33..64</code> ... 最大封顶 <code>max_class</code>。",
      "starterCode": "#include <stddef.h>\n\nint size_to_class(size_t sz, int max_class) {\n    (void)sz; (void)max_class;\n    return 0;\n}",
      "solution": "#include <stddef.h>\n\nint size_to_class(size_t sz, int max_class) {\n    int cls = 0;\n    size_t bound = 16;\n    while (cls < max_class && sz > bound) {\n        bound <<= 1;\n        cls++;\n    }\n    return cls;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int c0 = size_to_class(8, 10);\n    int c1 = size_to_class(17, 10);\n    int c2 = size_to_class(64, 10);\n    int c3 = size_to_class(999999, 5);\n    printf(\"%s:0:%d\\n\", c0 == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c0);\n    printf(\"%s:1:%d\\n\", c1 == 1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c1);\n    printf(\"%s:2:%d\\n\", c2 == 2 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c2);\n    printf(\"%s:3:%d\\n\", c3 == 5 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c3);\n    return 0;\n}",
      "testLabels": [
        "8B->0",
        "17B->1",
        "64B->2",
        "封顶5"
      ],
      "explanation": "分离空闲链表分桶使搜索复杂度逼近 O(1)。"
    },
    {
      "id": "csapp-ch9-c2",
      "type": "code",
      "title": "4KB 分页页表查表翻译（C17）",
      "desc": "给定 <code>struct Pte { uint32_t vpn; uint32_t ppn; };</code> 数组，实现 <code>int64_t translate_va(uint32_t va, const struct Pte *pt, size_t n)</code>：找到返回 <code>(ppn &lt;&lt; 12) | vpo</code>，缺页返回 <code>-1</code>。",
      "starterCode": "#include <stddef.h>\n#include <stdint.h>\n\nstruct Pte { uint32_t vpn; uint32_t ppn; };\n\nint64_t translate_va(uint32_t va, const struct Pte *pt, size_t n) {\n    (void)va; (void)pt; (void)n;\n    return -1;\n}",
      "solution": "#include <stddef.h>\n#include <stdint.h>\n\nstruct Pte { uint32_t vpn; uint32_t ppn; };\n\nint64_t translate_va(uint32_t va, const struct Pte *pt, size_t n) {\n    uint32_t vpn = va >> 12;\n    uint32_t vpo = va & 0xFFFu;\n    for (size_t i = 0; i < n; i++) {\n        if (pt[i].vpn == vpn) {\n            return ((int64_t)pt[i].ppn << 12) | (int64_t)vpo;\n        }\n    }\n    return -1;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    struct Pte pt[2] = {{0x12, 0xA0}, {0x34, 0xFF}};\n    int64_t p0 = translate_va(0x00012345u, pt, 2);\n    int64_t p1 = translate_va(0x00099010u, pt, 2);\n    printf(\"%s:0:0x%llx\\n\", p0 == 0xA0345 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", (unsigned long long)p0);\n    printf(\"%s:1:%lld\\n\", p1 == -1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", (long long)p1);\n    return 0;\n}",
      "testLabels": [
        "命中 0x12345 -> 0xA0345",
        "缺页 -> -1"
      ],
      "explanation": "MMU 把虚拟页号置换为物理页框号，同时原样拼接 12 位页内偏移。"
    }
  ]
};
