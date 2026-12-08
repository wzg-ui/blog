window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "csapp-ch5",
  "chapterNum": "CSAPP · 第 5 章",
  "title": "优化程序性能",
  "prev": {
    "dir": "ch4",
    "label": "第 4 章 · 处理器体系结构与五级流水线"
  },
  "next": {
    "dir": "ch6",
    "label": "第 6 章 · 存储器层次结构与高速缓存"
  },
  "sections": [
    {
      "id": "cpe-alias-ilp",
      "title": "消除内存别名与 k×k 多路累加释放 ILP",
      "lead": "多路独立累加器打破单条长依赖链，把浮点延迟界限压缩为吞吐量界限。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "优化阶段（CSAPP combine 系列）",
            "核心瓶颈",
            "典型 CPE (double *)"
          ],
          "rows": [
            [
              "循环头反复调用 <code>strlen / vec_length</code>",
              "循环不变量重算 + 虚边界",
              "~10–20 CPE"
            ],
            [
              "消除内存别名：引入局部累加器 <code>acc</code>",
              "不再反复加载/写回 <code>*dest</code>",
              "~5.0 CPE"
            ],
            [
              "<code>4×4</code> 循环展开 + 多路独立累加",
              "打破单一数据依赖链，喂满执行端口",
              "<strong>~1.0–1.5 CPE</strong>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch5_combine_ilp.c",
          "code": "#include <stddef.h>\n#include <stdio.h>\n\nstatic double sum_unroll4(const double * restrict v, size_t n) {\n    size_t limit = n >= 3 ? n - 3 : 0;\n    double acc0 = 0, acc1 = 0, acc2 = 0, acc3 = 0;\n    size_t i = 0;\n    for (; i < limit; i += 4) {\n        acc0 += v[i];\n        acc1 += v[i + 1];\n        acc2 += v[i + 2];\n        acc3 += v[i + 3];\n    }\n    for (; i < n; i++) acc0 += v[i];\n    return (acc0 + acc1) + (acc2 + acc3);\n}\n\nint main(void) {\n    double a[10] = {1,2,3,4,5,6,7,8,9,10};\n    printf(\"sum=%.0f\\n\", sum_unroll4(a, 10));\n    return 0;\n}",
          "expected": "sum=55"
        }
      ]
    },
    {
      "id": "branch-pred-swar",
      "title": "2-bit 饱和分支预测器模拟与 SWAR 位并行 popcount",
      "lead": "2-bit 滞回状态机提供单次循环退出容错，而 SWAR 字内位并行直接消灭分支跳转。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch5_bpred_swar.c",
          "code": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n#include <stdio.h>\n\nstatic int sim_2bit_predictor(const uint8_t *taken, size_t n) {\n    int state = 1; // 0:SN 1:WN 2:WT 3:ST\n    int hits = 0;\n    for (size_t i = 0; i < n; i++) {\n        bool t = taken[i] != 0;\n        bool pred = (state >= 2);\n        if (pred == t) hits++;\n        if (t && state < 3) state++;\n        else if (!t && state > 0) state--;\n    }\n    return hits;\n}\n\nstatic uint32_t swar_popcount(uint32_t x) {\n    x = x - ((x >> 1) & 0x55555555u);\n    x = (x & 0x33333333u) + ((x >> 2) & 0x33333333u);\n    x = (x + (x >> 4)) & 0x0F0F0F0Fu;\n    return (x * 0x01010101u) >> 24;\n}\n\nint main(void) {\n    uint8_t seq[12] = {1,1,1,0, 1,1,1,0, 1,1,1,0};\n    printf(\"hits=%d/12 pop(0xF0F0A5)=%u\\n\",\n           sim_2bit_predictor(seq, 12), swar_popcount(0xF0F0A5u));\n    return 0;\n}",
          "expected": "hits=8/12 pop(0xF0F0A5)=12"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 5 章避坑总结",
      "lead": "编译器无法越过的优化盲区。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "strlen(s) 放在 for 循环条件中把 O(N) 拖垮成 O(N²)",
          "body": "只要循环体内可能修改任意字符指针内存，编译器不敢外提 <code>strlen(s)</code>，每次迭代都重新扫描到 <code>'\\0'</code>！"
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
      "id": "csapp-ch5-q1",
      "type": "chooser",
      "title": "多路累加突破延迟界限",
      "desc": "为什么 4 路局部独立变量 <code>acc0..acc3</code> 能打破延迟界限（Latency Bound）？",
      "options": [
        "减少了总加法次数",
        "把单一数据依赖长链拆成 4 条互不依赖的短链，填满多个算术执行单元",
        "把加法改成了乘法",
        "关闭了缓存一致性"
      ],
      "answer": 1,
      "explanation": "超标量处理器有多条执行流水线，多路累加才能喂满它们的吞吐量端口。"
    },
    {
      "id": "csapp-ch5-q2",
      "type": "chooser",
      "title": "内存别名（Memory Aliasing）",
      "desc": "C 代码里「内存别名」如何阻止编译器将累加值放进寄存器？",
      "options": [
        "结构体过大",
        "两个指针可能指向同一内存，迫使编译器每次迭代都回存并重读 *dest",
        "缺少 inline",
        "堆空间太小"
      ],
      "answer": 1,
      "explanation": "用局部累加器或 restrict 关键字解除别名顾虑。"
    },
    {
      "id": "csapp-ch5-q3",
      "type": "chooser",
      "title": "2-bit 滞回预测优势",
      "desc": "在循环退出模式「TTTN, TTTN」上，2-bit 预测器优于 1-bit 预测器的核心原因？",
      "options": [
        "支持随机分支",
        "稳定处于强跳转 ST 时，偶尔一次 N 只退回弱跳转 WT，下一轮仍预测跳转",
        "占用空间更小",
        "无需历史表"
      ],
      "answer": 1,
      "explanation": "单次例外不立刻推翻长期预测倾向。"
    },
    {
      "id": "csapp-ch5-q4",
      "type": "chooser",
      "title": "CPE 指标定义",
      "desc": "CPE (Cycles Per Element) 度量的物理含义是？",
      "options": [
        "每秒内存带宽",
        "随元素规模线性增长时，每个数据元素平均消耗的时钟周期斜率",
        "编译耗时",
        "Cache 路数"
      ],
      "answer": 1,
      "explanation": "CPE 直接反映内循环的微架构指令执行效率。"
    },
    {
      "id": "csapp-ch5-f1",
      "type": "fill",
      "title": "C17 消除内存别名关键字",
      "desc": "使用 C17 标准关键字向编译器承诺 dst 与 src 互不重叠。",
      "question": "void scale(int * ___ dst, const int * ___ src, size_t n);",
      "blanks": [
        "restrict",
        "restrict"
      ],
      "explanation": "restrict 是 C 标准原生关键字。"
    },
    {
      "id": "csapp-ch5-f2",
      "type": "fill",
      "title": "2-bit 预测器跳转判定阈值",
      "desc": "4 个饱和状态 0..3 中，预测「跳转 Taken」的条件是？",
      "question": "bool pred_taken = (state ___ 2);",
      "blanks": [
        ">="
      ],
      "explanation": "2(WT) 和 3(ST) 预测跳转。"
    },
    {
      "id": "csapp-ch5-f3",
      "type": "fill",
      "title": "GCC 内建硬件 popcount",
      "desc": "写出 GCC/Clang 编译期映射单指令 POPCNT 的常用内建函数名。",
      "question": "int bits = ___(mask);",
      "blanks": [
        "__builtin_popcount",
        "__builtin_popcountl",
        "__builtin_popcountll"
      ],
      "explanation": "也可搭配 SWAR 无分支手写实现跨编译器 100% 标准兼容。"
    },
    {
      "id": "csapp-ch5-c1",
      "type": "code",
      "title": "2 路独立累加实现快速点积 fast_dot",
      "desc": "实现 <code>double fast_dot(const double * restrict a, const double * restrict b, size_t n)</code>：使用 2 路累加器 <code>s0, s1</code> 展开主循环并收尾剩余奇数项。",
      "starterCode": "#include <stddef.h>\n\ndouble fast_dot(const double * restrict a, const double * restrict b, size_t n) {\n    (void)a; (void)b; (void)n;\n    return 0.0;\n}",
      "solution": "#include <stddef.h>\n\ndouble fast_dot(const double * restrict a, const double * restrict b, size_t n) {\n    double s0 = 0.0, s1 = 0.0;\n    size_t i = 0;\n    for (; i + 1 < n; i += 2) {\n        s0 += a[i] * b[i];\n        s1 += a[i + 1] * b[i + 1];\n    }\n    for (; i < n; i++) s0 += a[i] * b[i];\n    return s0 + s1;\n}",
      "harness": "#include <math.h>\n#include <stdio.h>\nint main(void) {\n    double a[5]={1,2,3,4,5}, b[5]={10,20,30,40,50};\n    double r0 = fast_dot(a, b, 5);\n    double r1 = fast_dot(a, b, 0);\n    printf(\"%s:0:%.1f\\n\", fabs(r0 - 550.0) < 1e-9 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    printf(\"%s:1:%.1f\\n\", fabs(r1) < 1e-9 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    return 0;\n}",
      "testLabels": [
        "5 维点积 -> 550",
        "n=0 空向量 -> 0"
      ],
      "explanation": "restrict 保证不重叠，双累加器把乘加依赖链一分为二。"
    },
    {
      "id": "csapp-ch5-c2",
      "type": "code",
      "title": "无分支全值域 branchless_max",
      "desc": "不使用 <code>if</code> 或 <code>?:</code>，用 64 位差值掩码实现 <code>int32_t branchless_max(int32_t a, int32_t b)</code>（支持 INT32_MIN 到 INT32_MAX 全值域）。",
      "starterCode": "#include <stdint.h>\n\nint32_t branchless_max(int32_t a, int32_t b) {\n    (void)b;\n    return a;\n}",
      "solution": "#include <stdint.h>\n\nint32_t branchless_max(int32_t a, int32_t b) {\n    int64_t diff = (int64_t)a - (int64_t)b;\n    uint64_t is_neg = (uint64_t)diff >> 63; // 0 或 1，完全无符号右移零 UB\n    uint64_t mask = 0ULL - is_neg;          // 0 或 ~0ULL\n    return (int32_t)(((uint64_t)(int64_t)a & ~mask) | ((uint64_t)(int64_t)b & mask));\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int32_t r0 = branchless_max(12, 99);\n    int32_t r1 = branchless_max(-5, -20);\n    int32_t r2 = branchless_max(INT32_MIN, INT32_MAX);\n    printf(\"%s:0:%d\\n\", r0 == 99 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    printf(\"%s:1:%d\\n\", r1 == -5 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    printf(\"%s:2:%d\\n\", r2 == INT32_MAX ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r2);\n    return 0;\n}",
      "testLabels": [
        "(12,99) -> 99",
        "(-5,-20) -> -5",
        "(TMin,TMax) -> TMax"
      ],
      "explanation": "升至 int64_t 避免差值溢出，再通过无符号右移 63 位取负构造掩码，100% 避开有符号右移实现细节差异。"
    }
  ]
};
