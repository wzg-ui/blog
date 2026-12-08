window.COURSE_CHAPTER = {
  "lang": "cpp",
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
      "title": "消除内存别名与 k×k 多路累加释放指令级并行（ILP）",
      "lead": "若循环体不断读写 *dest，编译器必须假定 dest 可能别名数组元素本身而放弃寄存器累加；多路独立累加器可把延迟界限压成吞吐量界限！",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "优化阶段（CSAPP combine 系列）",
            "核心瓶颈",
            "实测典型 CPE (double *)"
          ],
          "rows": [
            [
              "直接反复调用 `vec.size()` + 边界检查",
              "循环头不变量反复求值 + 虚边界",
              "~10–20 CPE"
            ],
            [
              "消除内存别名：引入局部累加器 `acc`",
              "每次迭代不再加载/回存 `*dest`",
              "~5.0 CPE（受浮点乘延迟 5 拍卡死）"
            ],
            [
              "`2×2` 或 `4×4` 循环展开 + 多路独立累加",
              "打破单一数据依赖链，喂满多条执行单元",
              "<strong>~1.0–1.5 CPE</strong>（逼近吞吐极限）"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch5_combine_ilp.cpp",
          "code": "#include <cstddef>\n#include <iostream>\n#include <vector>\n\n// CSAPP combine5/6: 4路循环展开 + 4路独立累加器释放 ILP\ndouble sum_unroll4(const std::vector<double>& v) {\n    size_t n = v.size();\n    size_t limit = n >= 3 ? n - 3 : 0;\n    double acc0 = 0, acc1 = 0, acc2 = 0, acc3 = 0;\n    size_t i = 0;\n    for (; i < limit; i += 4) {\n        acc0 += v[i];\n        acc1 += v[i + 1];\n        acc2 += v[i + 2];\n        acc3 += v[i + 3];\n    }\n    for (; i < n; ++i) acc0 += v[i];\n    return (acc0 + acc1) + (acc2 + acc3);\n}\n\nint main() {\n    std::vector<double> a{1, 2, 3, 4, 5, 6, 7, 8, 9, 10};\n    std::cout << \"sum=\" << sum_unroll4(a) << '\\n';\n    return 0;\n}",
          "expected": "sum=55"
        }
      ]
    },
    {
      "id": "branch-pred-swar",
      "title": "2-bit 饱和分支预测器模拟与 SWAR 位并行 popcount",
      "lead": "1-bit 预测器遇到交替分支或循环边界一次就翻车；2-bit 滞回状态机提供容错，而无分支位并行直接消灭跳转。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch5_bpred_swar.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n#include <vector>\n\nint sim_2bit_predictor(const std::vector<bool>& taken) {\n    int state = 1; // 0:SN 1:WN 2:WT 3:ST\n    int hits = 0;\n    for (bool t : taken) {\n        bool pred = (state >= 2);\n        if (pred == t) ++hits;\n        if (t && state < 3) ++state;\n        else if (!t && state > 0) --state;\n    }\n    return hits;\n}\n\n// SWAR 无分支 32 位 popcount（每 2/4/8 位字内并行规约）\nuint32_t swar_popcount(uint32_t x) {\n    x = x - ((x >> 1) & 0x55555555u);\n    x = (x & 0x33333333u) + ((x >> 2) & 0x33333333u);\n    x = (x + (x >> 4)) & 0x0F0F0F0Fu;\n    return (x * 0x01010101u) >> 24;\n}\n\nint main() {\n    // 典型嵌套内循环模式 T,T,T,N, T,T,T,N\n    std::vector<bool> seq{1,1,1,0, 1,1,1,0, 1,1,1,0};\n    std::cout << \"hits=\" << sim_2bit_predictor(seq) << \"/12\"\n              << \" pop(0xF0F0A5)=\" << swar_popcount(0xF0F0A5u) << '\\n';\n    return 0;\n}",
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
          "title": "strlen(s) 放在 for 循环条件中把 O(N) 算法变成 O(N²)",
          "body": "<code>for (size_t i = 0; i &lt; strlen(s); ++i)</code> 中如果循环体内改了任意 char 指针内存，编译器无法证明不修改 <code>s</code>，因此每次迭代都重算 <code>strlen(s)</code>，百万字符直接卡死！"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "浮点累加器做多路展开会轻微改变舍入顺序",
          "body": "由于浮点加法不满足结合律，编译器默认（不加 <code>-ffast-math</code> 时）不敢擅自把单路累加展开成多路累加，必须由程序员显式重构。"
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
      "id": "csapp-ch5-q1",
      "type": "chooser",
      "title": "为什么把累加器改为 4 路局部独立变量 `acc0..acc3` 能显著突破延迟界限（Latency Bound）？",
      "options": [
        "减少了总共的加法次数",
        "把一条长依赖链拆成 4 条互不依赖的短链，并行喂满现代 CPU 的多个算术执行单元",
        "把所有加法变成了位运算",
        "关闭了 Cache 一致性协议"
      ],
      "answer": 1,
      "explanation": "现代超标量核心拥有多个流水化的加法/乘法器，多路独立累加才能打满它们的吞吐量极限。"
    },
    {
      "id": "csapp-ch5-q2",
      "type": "chooser",
      "title": "什么叫做「内存别名使用」（Memory Aliasing）妨碍了编译器优化？",
      "options": [
        "结构体太大",
        "两个指针可能指向同一地址（如 *dest 在数组内），迫使编译器每次迭代都真读写内存",
        "堆栈溢出",
        "缺少头文件"
      ],
      "answer": 1,
      "explanation": "只要无法排除写入 *dest 改变源数组元素，编译器就无法把累加放进寄存器里。"
    },
    {
      "id": "csapp-ch5-q3",
      "type": "chooser",
      "title": "在「TTTN, TTTN」的循环退出模式上，2-bit 饱和计数器比 1-bit 预测器更优是因为？",
      "options": [
        "2-bit 能预测所有随机分支",
        "当稳定处于强跳转(ST=3)时，偶尔一次跳出(N)只退回到弱跳转(WT=2)，下一轮仍预测跳转，减少一次误预测",
        "2-bit 不占分支历史表",
        "2-bit 可以提前执行分支两侧"
      ],
      "answer": 1,
      "explanation": "滞回设计避免单次循环退出翻转整个预测倾向。"
    },
    {
      "id": "csapp-ch5-q4",
      "type": "chooser",
      "title": "CPE (Cycles Per Element) 度量程序性能的含义是？",
      "options": [
        "每秒钟能处理的 MB 数",
        "当输入规模增长时，每个数据元素平均消耗的 CPU 时钟周期数（斜率）",
        "程序编译耗时",
        "Cache 的路数"
      ],
      "answer": 1,
      "explanation": "CPE 剥离了主频与固定启动开销，精准衡量内循环架构效率。"
    },
    {
      "id": "csapp-ch5-f1",
      "type": "fill",
      "title": "C++ 非标准但工程常用的修饰符，向编译器承诺指针之间绝不内存别名",
      "code": "void scale(int* ____ dst, const int* ____ src, size_t n);",
      "blanks": [
        {
          "answer": "__restrict__",
          "accepts": [
            "__restrict__",
            "__restrict",
            "restrict"
          ]
        },
        {
          "answer": "__restrict__",
          "accepts": [
            "__restrict__",
            "__restrict",
            "restrict"
          ]
        }
      ],
      "explanation": "GCC/Clang 支持 __restrict__，告知编译器指针互不重叠从而放心向量化。"
    },
    {
      "id": "csapp-ch5-f2",
      "type": "fill",
      "title": "2-bit 饱和分支预测器 4 个状态中（0..3），预测「跳转 Taken」的条件是",
      "code": "bool predict_taken = (state ____ 2);",
      "blanks": [
        {
          "answer": ">=",
          "accepts": [
            ">="
          ]
        }
      ],
      "explanation": "状态 0(SN)/1(WN) 预测不跳转，状态 2(WT)/3(ST) 预测跳转。"
    },
    {
      "id": "csapp-ch5-f3",
      "type": "fill",
      "title": "C++20 标准库内置单指令字级 popcount 函数",
      "code": "int bits = std::____(mask);",
      "blanks": [
        {
          "answer": "popcount",
          "accepts": [
            "popcount"
          ]
        }
      ],
      "explanation": "<bit> 头文件提供的 std::popcount 在支持 POPCNT 指令的 CPU 上直接编译为单条指令。"
    },
    {
      "id": "csapp-ch5-c1",
      "type": "code",
      "title": "消除内存别名并用 2x1a 多路展开实现向量点积",
      "desc": "实现 <code>double fast_dot(const std::vector&lt;double&gt;&amp; a, const std::vector&lt;double&gt;&amp; b)</code>：假设两向量等长，使用 2 路独立累加器（<code>s0, s1</code>）展开主循环并处理尾部剩余元素。",
      "starterCode": "#include <vector>\n\ndouble fast_dot(const std::vector<double>& a, const std::vector<double>& b) {\n    return 0.0;\n}",
      "solution": "#include <cstddef>\n#include <vector>\n\ndouble fast_dot(const std::vector<double>& a, const std::vector<double>& b) {\n    size_t n = a.size();\n    double s0 = 0.0, s1 = 0.0;\n    size_t i = 0;\n    for (; i + 1 < n; i += 2) {\n        s0 += a[i] * b[i];\n        s1 += a[i + 1] * b[i + 1];\n    }\n    for (; i < n; ++i) s0 += a[i] * b[i];\n    return s0 + s1;\n}",
      "harness": "#include <cmath>\n#include <iostream>\nint main() {\n    double r0 = fast_dot({1,2,3,4,5}, {10,20,30,40,50}); // 10+40+90+160+250 = 550\n    double r1 = fast_dot({}, {});\n    std::cout << (std::fabs(r0 - 550.0) < 1e-9 ? \"@@CASE_PASS:0:550\" : \"@@CASE_FAIL:0:550|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (std::fabs(r1) < 1e-9 ? \"@@CASE_PASS:1:0\" : \"@@CASE_FAIL:1:0|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "5 维点积（含奇数尾处理）-> 550",
        "空向量 -> 0"
      ],
      "explanation": "2 路累加把单链乘加延迟拆半，且 i+1 < n 需注意当 n==0 时无符号下溢陷阱（i+1 < n 对 size_t 安全）。"
    },
    {
      "id": "csapp-ch5-c2",
      "type": "code",
      "title": "实现无分支 min/max 与区间限幅",
      "desc": "不用任何 <code>if</code>、<code>?:</code>、<code>std::min</code>/<code>std::max</code>，仅使用位运算实现 <code>int32_t branchless_max(int32_t a, int32_t b)</code>（输入保证差值不溢出 32 位，即 |a - b| <= INT32_MAX；或者使用 64 位差值 <code>int64_t diff = int64_t(a) - b;</code> 处理全值域！）。",
      "starterCode": "#include <cstdint>\n\nint32_t branchless_max(int32_t a, int32_t b) {\n    // 提示：用 int64_t diff = int64_t(a) - int64_t(b); 提取符号掩码\n    return a;\n}",
      "solution": "#include <cstdint>\n\nint32_t branchless_max(int32_t a, int32_t b) {\n    int64_t diff = static_cast<int64_t>(a) - static_cast<int64_t>(b);\n    int64_t mask = diff >> 63; // a >= b 时为 0，a < b 时为全 1 (-1)\n    return static_cast<int32_t>((static_cast<int64_t>(a) & ~mask) | (static_cast<int64_t>(b) & mask));\n}",
      "harness": "#include <iostream>\n#include <limits>\nint main() {\n    int32_t r0 = branchless_max(12, 99);\n    int32_t r1 = branchless_max(-5, -20);\n    int32_t tmax = std::numeric_limits<int32_t>::max();\n    int32_t tmin = std::numeric_limits<int32_t>::min();\n    int32_t r2 = branchless_max(tmin, tmax);\n    std::cout << (r0 == 99 ? \"@@CASE_PASS:0:99\" : \"@@CASE_FAIL:0:99|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == -5 ? \"@@CASE_PASS:1:-5\" : \"@@CASE_FAIL:1:-5|\" + std::to_string(r1)) << \"\\n\";\n    std::cout << (r2 == tmax ? \"@@CASE_PASS:2:TMax\" : \"@@CASE_FAIL:2:TMax|\" + std::to_string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "(12, 99) -> 99",
        "(-5, -20) -> -5",
        "(TMin, TMax) 全值域无溢出 -> TMax"
      ],
      "explanation": "升到 64 位后 diff 永不溢出，算术右移 63 位生成全 0 或全 1 掩码，实现完全无分支极值选择。"
    }
  ]
};
