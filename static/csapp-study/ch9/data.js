window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "csapp-ch9",
  "chapterNum": "CSAPP · 第 9 章",
  "title": "虚拟内存与动态内存分配器",
  "prev": {
    "dir": "ch8",
    "label": "第 8 章 · 异常控制流（ECF 与信号屏蔽）"
  },
  "next": {
    "dir": "ch10",
    "label": "第 10 章 · 系统级 I/O（三级文件表与 RIO）"
  },
  "sections": [
    {
      "id": "vm-tlb-pagetable",
      "title": "x86-64 四级页表 (9-9-9-9-12) 与 TLB 翻译模拟",
      "lead": "48 位虚拟地址 = 9位L1 + 9位L2 + 9位L3 + 9位L4 + 12位页内偏移(4KB页)。TLB 命中可直接 O(1) 跳过四次内存页表访问。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch9_vm_tlb.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n#include <unordered_map>\n\nint main() {\n    uint64_t va = 0x00007fff12345678ULL; // 48-bit 典型用户态栈虚拟地址\n    uint64_t vpo = va & 0xFFFull;        // 低12位: 页内偏移 (4KB)\n    uint64_t vpn4 = (va >> 12) & 0x1FFull;\n    uint64_t vpn3 = (va >> 21) & 0x1FFull;\n    uint64_t vpn2 = (va >> 30) & 0x1FFull;\n    uint64_t vpn1 = (va >> 39) & 0x1FFull;\n\n    uint64_t vpn = va >> 12;\n    std::unordered_map<uint64_t, uint64_t> tlb{{vpn, 0x1A2B3ULL}}; // PPN\n    uint64_t pa = (tlb[vpn] << 12) | vpo;\n\n    std::cout << \"levels=\" << vpn1 << ',' << vpn2 << ',' << vpn3 << ',' << vpn4\n              << \" pa=0x\" << std::hex << pa << '\\n';\n    return 0;\n}",
          "expected": "levels=255,508,145,325 pa=0x1a2b3678"
        }
      ]
    },
    {
      "id": "boundary-tag-allocator",
      "title": "手写 Boundary-Tag 堆分配器（malloc lab 核心）",
      "lead": "在每块首尾各放 4/8 字节标记 [size | allocated]，使得 free() 能在 O(1) 时间内查看前后物理邻块并立即合并（Coalescing）解决假碎片。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch9_malloc_sim.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n#include <vector>\n\nstruct AllocSim {\n    // 简化模型：以字（8B）为单位模拟 Boundary-Tag 隐式链表，header+footer 合并占 2 字，payload 对齐到 2 字\n    std::vector<uint32_t> heap; // 存 pack(size, alloc): size 最低位放 alloc(1/0)\n    static uint32_t pack(uint32_t sz, bool a) { return sz | (a ? 1u : 0u); }\n    static uint32_t get_sz(uint32_t hdr) { return hdr & ~1u; }\n    static bool is_alloc(uint32_t hdr) { return (hdr & 1u) != 0; }\n\n    explicit AllocSim(uint32_t words) : heap(words, 0) {\n        // 整个堆初始化为一块空闲块，首尾各写 pack(words, false)\n        heap[0] = pack(words, false);\n        heap[words - 1] = pack(words, false);\n    }\n\n    int alloc(uint32_t want_words) {\n        uint32_t asize = ((want_words + 2 + 1) / 2) * 2; // +2 开销并偶对齐\n        uint32_t p = 0;\n        while (p < heap.size()) {\n            uint32_t sz = get_sz(heap[p]);\n            if (!is_alloc(heap[p]) && sz >= asize) {\n                uint32_t rem = sz - asize;\n                if (rem >= 4) { // 分割剩余块\n                    heap[p] = pack(asize, true);\n                    heap[p + asize - 1] = pack(asize, true);\n                    heap[p + asize] = pack(rem, false);\n                    heap[p + sz - 1] = pack(rem, false);\n                } else {\n                    heap[p] = pack(sz, true);\n                    heap[p + sz - 1] = pack(sz, true);\n                }\n                return static_cast<int>(p);\n            }\n            p += sz;\n        }\n        return -1;\n    }\n\n    uint32_t free_and_coalesce(size_t p) {\n        if (p >= heap.size()) return 0;\n        uint32_t sz = get_sz(heap[p]);\n        bool prev_alloc = (p == 0) ? true : is_alloc(heap[p - 1]);\n        bool next_alloc = (p + sz >= heap.size()) ? true : is_alloc(heap[p + sz]);\n        size_t new_p = p;\n        uint32_t new_sz = sz;\n        if (!prev_alloc) {\n            uint32_t psz = get_sz(heap[p - 1]);\n            new_p -= psz;\n            new_sz += psz;\n        }\n        if (!next_alloc) {\n            new_sz += get_sz(heap[p + sz]);\n        }\n        heap[new_p] = pack(new_sz, false);\n        heap[new_p + new_sz - 1] = pack(new_sz, false);\n        return new_sz;\n    }\n};\n\nint main() {\n    AllocSim mm(32);\n    int p1 = mm.alloc(4);\n    int p2 = mm.alloc(4);\n    if (p1 < 0 || p2 < 0) return 1;\n    mm.free_and_coalesce(static_cast<size_t>(p1));\n    uint32_t merged = mm.free_and_coalesce(static_cast<size_t>(p2));\n    std::cout << \"p1=\" << p1 << \" p2=\" << p2 << \" coalesced_words=\" << merged << '\\n';\n    return 0;\n}",
          "expected": "p1=0 p2=6 coalesced_words=32"
        },
        {
          "type": "stepAnim",
          "id": "anim-csapp-malloc",
          "title": "Boundary-Tag 释放与 4 种情形立即合并（Coalescing）演示",
          "sub": "观察为什么必须给已分配和空闲块都在尾部放 Footer（直到优化前），才能 O(1) 向左合并相邻空闲块",
          "scenarios": [
            {
              "label": "情况4：前后块均为空闲的双向合并",
              "code": [
                "[Prev Free: 8] [Cur Alloc: 6] [Next Free: 18]",
                "free(cur): 读 heap[cur-1] -> Prev_Free(8)",
                "           读 heap[cur+6] -> Next_Free(18)",
                "合并 -> new_start = cur - 8, new_sz = 8+6+18 = 32"
              ],
              "steps": [
                {
                  "hl": [
                    1
                  ],
                  "desc": "堆上当前有三块：前块空闲(8字)、待释放块已分配(6字)、后块空闲(18字)。",
                  "slots": [
                    {
                      "name": "Prev [0..7]",
                      "state": "is-ok",
                      "badge": "Free (sz=8)",
                      "val": "Hdr:8|0 ... Ftr:8|0",
                      "note": "Footer 可直接被右侧读到"
                    },
                    {
                      "name": "Cur [8..13]",
                      "state": "is-active",
                      "badge": "Alloc (sz=6)",
                      "val": "Hdr:6|1 ... Ftr:6|1",
                      "note": "即将 free(8)"
                    },
                    {
                      "name": "Next [14..31]",
                      "state": "is-ok",
                      "badge": "Free (sz=18)",
                      "val": "Hdr:18|0 ... Ftr:18|0",
                      "note": ""
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "向左看 1 格读前块 Footer，发现 is_alloc==0 且 sz=8；向右越过当前块读后块 Header，发现 is_alloc==0 且 sz=18！",
                  "slots": [
                    {
                      "name": "O(1) 探测",
                      "state": "is-borrowed",
                      "badge": "Case 4",
                      "val": "prev_alloc=0, next_alloc=0",
                      "note": "无需从头遍历整条空闲链表"
                    }
                  ]
                },
                {
                  "hl": [
                    4
                  ],
                  "desc": "把首指针回退到 Prev 首部，新 Header/Footer 写入 32|0，三块瞬间合并为整块 32 字，零碎片！",
                  "slots": [
                    {
                      "name": "Merged [0..31]",
                      "state": "is-ok",
                      "badge": "Free (sz=32)",
                      "val": "Hdr:32|0 ... Ftr:32|0",
                      "note": "满足更大分配请求"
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
          "title": "不合并相邻空闲块产生「假碎片」导致 OOM",
          "body": "明明总空闲字节足够大，却因为被切成了两个相邻小块没有 coalescing 而 <code>malloc</code> 失败。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "忽略 8/16 字节对齐或序言/结尾哨兵块边界",
          "body": "CSAPP malloc lab 在堆最开头放 8B 序言块（allocated=1）和末尾放 0/1 结尾块（allocated=1），这样合并逻辑永远不用写特判越界检查。"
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
      "id": "csapp-ch9-q1",
      "type": "chooser",
      "title": "在 4KB（2^12 字节）分页的虚拟内存系统中，虚地址到物理地址转换时保持绝对不变的部分是？",
      "options": [
        "VPN（虚拟页号）",
        "VPO（低 12 位页内偏移，即 PPO == VPO）",
        "整个 64 位地址",
        "L1 页表索引"
      ],
      "answer": 1,
      "explanation": "页面大小同时决定虚页与物理页框边界，因此低 p 位偏移原封不动复制过去（PPO == VPO）。"
    },
    {
      "id": "csapp-ch9-q2",
      "type": "chooser",
      "title": "Boundary-Tag（边界标记）技术要求在空闲块的尾部也放一个 Footer，其核心目的是？",
      "options": [
        "记录是谁分配的",
        "让后续块在释放时能以 O(1) 常数时间找到前一个物理相邻块的 Header 与状态以完成向后合并",
        "防止缓冲区溢出",
        "加速 TLB 查询"
      ],
      "answer": 1,
      "explanation": "单向 Header 只能往右看下一块；有了相邻前块末尾紧挨着的 Footer，向左合并也能 O(1) 完成。"
    },
    {
      "id": "csapp-ch9-q3",
      "type": "chooser",
      "title": "现代 x86-64（48 位虚拟地址，4KB 页，每条页表项 8B，每页可放 512 项=2^9）需要几级页表？",
      "options": [
        "1 级",
        "2 级",
        "4 级（9 + 9 + 9 + 9 + 12 = 48 位）",
        "8 级"
      ],
      "answer": 2,
      "explanation": "4096 / 8 = 512 = 2^9，每级消耗 9 位 VPN，4×9 + 12 = 48 位，稀疏进程只需分配极少数活跃页表页。"
    },
    {
      "id": "csapp-ch9-q4",
      "type": "chooser",
      "title": "CSAPP 9.9.13 优化中发现已分配块其实可以省掉 Footer，只需借用后一块 Header 的哪一位来告知它前一块是否空闲？",
      "options": [
        "最高位",
        "Header 对齐空余出的第 1 比特位（prev_alloc 位，bit 1）",
        "单独开一张全局哈希表",
        "无法省去"
      ],
      "answer": 1,
      "explanation": "8/16 字节对齐后块大小低 3/4 位恒为 0：bit 0 存 cur_alloc，bit 1 存 prev_alloc，已分配块即可腾出 Footer 给 payload！"
    },
    {
      "id": "csapp-ch9-f1",
      "type": "fill",
      "title": "CPU 用来缓存近期 VPN -> PPN 翻译结果的硬件高速缓存缩写",
      "code": "// Translation Lookaside Buffer: ____",
      "blanks": [
        {
          "answer": "TLB",
          "accepts": [
            "TLB",
            "tlb"
          ]
        }
      ],
      "explanation": "TLB 与 L1/L2/L3 协同：大多数访存甚至不需走四级页表即可在单周期完成地址翻译。"
    },
    {
      "id": "csapp-ch9-f2",
      "type": "fill",
      "title": "x86-64 下由 CR3 寄存器存放的顶级页表物理起始地址所在级别",
      "code": "// CR3 points to base of ____ (L1/PML4) page table",
      "blanks": [
        {
          "answer": "PML4",
          "accepts": [
            "PML4",
            "L1",
            "PGD"
          ]
        }
      ],
      "explanation": "CR3 指向顶级页目录基址，每次进程上下文切换时内核重载 CR3。"
    },
    {
      "id": "csapp-ch9-f3",
      "type": "fill",
      "title": "由于对齐约束导致已分配块内部多出来的那几个无法使用的字节属于（内部 / 外部）碎片",
      "code": "// Alignment padding inside allocated block is ____ fragmentation",
      "blanks": [
        {
          "answer": "内部",
          "accepts": [
            "内部",
            "internal",
            "Internal"
          ]
        }
      ],
      "explanation": "已分配出去但调用方没用到的开销（Header/padding）叫内部碎片；空闲总量够但分散不连续叫外部碎片。"
    },
    {
      "id": "csapp-ch9-c1",
      "type": "code",
      "title": "模拟分离适配（Segregated Free Lists）大小类分桶定位",
      "desc": "在 CSAPP 9.9.14 分离空闲链表中，把空闲块大小 <code>sz</code> 映射到以 2 的幂划分的大小类桶索引（<code>class 0</code>: <code>1..1</code>? 约定这里：<code>class 0: &lt;= 16</code>，<code>class 1: 17..32</code>，<code>class 2: 33..64</code> ... 最大封顶 <code>max_class</code>，比如 10）。实现 <code>int size_to_class(size_t sz, int max_class)</code>：返回对应桶下标。",
      "starterCode": "#include <cstddef>\n\nint size_to_class(size_t sz, int max_class) {\n    return 0;\n}",
      "solution": "#include <cstddef>\n\nint size_to_class(size_t sz, int max_class) {\n    int cls = 0;\n    size_t bound = 16;\n    while (cls < max_class && sz > bound) {\n        bound <<= 1;\n        ++cls;\n    }\n    return cls;\n}",
      "harness": "#include <iostream>\nint main() {\n    int c0 = size_to_class(8, 10);   // <=16 -> 0\n    int c1 = size_to_class(17, 10);  // 17..32 -> 1\n    int c2 = size_to_class(64, 10);  // 33..64 -> 2\n    int c3 = size_to_class(999999, 5); // capped at 5\n    std::cout << (c0 == 0 ? \"@@CASE_PASS:0:0\" : \"@@CASE_FAIL:0:0|\" + std::to_string(c0)) << \"\\n\";\n    std::cout << (c1 == 1 ? \"@@CASE_PASS:1:1\" : \"@@CASE_FAIL:1:1|\" + std::to_string(c1)) << \"\\n\";\n    std::cout << (c2 == 2 ? \"@@CASE_PASS:2:2\" : \"@@CASE_FAIL:2:2|\" + std::to_string(c2)) << \"\\n\";\n    std::cout << (c3 == 5 ? \"@@CASE_PASS:3:5\" : \"@@CASE_FAIL:3:5|\" + std::to_string(c3)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "8B -> class 0",
        "17B -> class 1",
        "64B -> class 2",
        "超大封顶 max_class=5"
      ],
      "explanation": "分离空闲链表把搜索复杂度从全局链表 O(N) 降到逼近 O(1) 且天然近似最佳适配（Best-Fit）。"
    },
    {
      "id": "csapp-ch9-c2",
      "type": "code",
      "title": "模拟 4KB 分页下的两级页表 + TLB 查表翻译",
      "desc": "实现函数 <code>int64_t translate_va(uint32_t va, const std::vector&lt;std::pair&lt;uint32_t, uint32_t&gt;&gt;&amp; page_table)</code>：在 32 位地址、4KB 页（低 12 位偏移）下，<code>page_table</code> 存储已知 <code>{vpn, ppn}</code> 有效映射条目；若找到返回物理地址 <code>(ppn &lt;&lt; 12) | vpo</code>，若缺页（未找到）返回 <code>-1</code>。",
      "starterCode": "#include <cstdint>\n#include <utility>\n#include <vector>\n\nint64_t translate_va(uint32_t va, const std::vector<std::pair<uint32_t, uint32_t>>& page_table) {\n    return -1;\n}",
      "solution": "#include <cstdint>\n#include <utility>\n#include <vector>\n\nint64_t translate_va(uint32_t va, const std::vector<std::pair<uint32_t, uint32_t>>& page_table) {\n    uint32_t vpn = va >> 12;\n    uint32_t vpo = va & 0xFFFu;\n    for (auto [k_vpn, ppn] : page_table) {\n        if (k_vpn == vpn) {\n            return (static_cast<int64_t>(ppn) << 12) | vpo;\n        }\n    }\n    return -1;\n}",
      "harness": "#include <iostream>\nint main() {\n    std::vector<std::pair<uint32_t, uint32_t>> pt{{0x12, 0xA0}, {0x34, 0xFF}};\n    int64_t p0 = translate_va(0x00012345u, pt); // vpn=0x12, vpo=0x345 -> 0xA0345\n    int64_t p1 = translate_va(0x00099010u, pt); // page fault -> -1\n    std::cout << (p0 == 0xA0345 ? \"@@CASE_PASS:0:0xA0345\" : \"@@CASE_FAIL:0:0xA0345|\" + std::to_string(p0)) << \"\\n\";\n    std::cout << (p1 == -1 ? \"@@CASE_PASS:1:page_fault\" : \"@@CASE_FAIL:1:-1|\" + std::to_string(p1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "命中页表 0x12345 -> 0xA0345",
        "缺页异常 0x99010 -> -1"
      ],
      "explanation": "把虚拟页号与物理页框号替换而原样保留低 12 位页内偏移，是分页 MMU 最核心的映射机制。"
    }
  ]
};
