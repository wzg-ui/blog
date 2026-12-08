window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "csapp-ch3",
  "chapterNum": "CSAPP · 第 3 章",
  "title": "程序的机器级表示",
  "prev": {
    "dir": "ch2",
    "label": "第 2 章 · 信息的表示和处理"
  },
  "next": {
    "dir": "ch4",
    "label": "第 4 章 · 处理器体系结构"
  },
  "sections": [
    {
      "id": "stack-frame-calling",
      "title": "调用约定、栈帧布局与控制流条件传送",
      "lead": "x86-64 System V ABI 前 6 个整型参数走 %rdi,%rsi,%rdx,%rcx,%r8,%r9；简单 if-else 优先用 cmov 条件传送指令代替 jcc 跳转。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "机制",
            "机器级本质",
            "性能 / 安全意义"
          ],
          "rows": [
            [
              "Caller-saved (%rax,%rcx,%rdx,%rsi,%rdi,%r8-%r11)",
              "被调函数可自由覆盖，调用方若还需用到须自行保存",
              "短叶函数无需压栈即可运行"
            ],
            [
              "Callee-saved (%rbx,%rbp,%r12-%r15)",
              "被调函数使用前必须先压栈、返回前恢复",
              "跨函数调用保留局部变量"
            ],
            [
              "<code>call</code> / <code>ret</code>",
              "call 把下一条指令 RIP 压栈并跳转；ret 弹栈恢复 RIP",
              "栈缓冲区越界写可劫持返回地址"
            ],
            [
              "<code>cmov</code> 条件传送",
              "同时算完两个分支再依据 EFLAGS 选值，无条件跳转",
              "消除不可预测数据上的分支误预测 15~20 周期惩罚"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch3_cmov_stack.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n\n// 经典不可预测分支 vs 条件传送（无分支版）\nint32_t absdiff_cmov(int32_t x, int32_t y) {\n    // 编译器通常生成 cmovg / cmovle，不产生条件跳转指令\n    int32_t r1 = x - y;\n    int32_t r2 = y - x;\n    return (x >= y) ? r1 : r2;\n}\n\nint main() {\n    std::cout << absdiff_cmov(15, 42) << ',' << absdiff_cmov(42, 15) << '\\n';\n    return 0;\n}",
          "expected": "27,27"
        }
      ]
    },
    {
      "id": "struct-union-abi",
      "title": "结构体与联合体的内存布局仿真",
      "lead": "union 让多个互斥成员共享起始偏移 0，大小取最大成员且满足最大对齐；struct 则按对齐约束依次步进。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch3_abi_calc.cpp",
          "code": "#include <cstddef>\n#include <cstdint>\n#include <iostream>\n\nstruct Mixed {\n    char c;\n    double d;\n    int32_t i;\n};\n\nint main() {\n    std::cout << \"c=\" << offsetof(Mixed, c)\n              << \" d=\" << offsetof(Mixed, d)\n              << \" i=\" << offsetof(Mixed, i)\n              << \" total=\" << sizeof(Mixed) << '\\n';\n    return 0;\n}",
          "expected": "c=0 d=8 i=16 total=24"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 3 章避坑总结",
      "lead": "机器级表示与 ABI 常见盲区。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "千万不能无条件用 cmov 替换带副作用或可能解引用空指针的分支",
          "body": "<code>int val = p ? *p : 0;</code> 如果强行把两侧都提前求值就会在 <code>p == nullptr</code> 时空指针解引用崩溃！因此编译器只能对纯无副作用表达式生成 <code>cmov</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "x86-64 栈帧未按 16 字节对齐",
          "body": "ABI 要求 <code>call</code> 之前的 <code>%rsp</code> 必须 16 字节对齐，否则被调函数执行 SSE/AVX 的 <code>movaps</code> 指令时会直接触发段错误（SIGSEGV）。"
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
      "id": "csapp-ch3-q1",
      "type": "chooser",
      "title": "x86-64 callq 指令压入栈中的是？",
      "options": [
        "被调函数的第一个参数",
        "调用方下一条指令的地址（返回地址）",
        "全部 Callee-saved 寄存器",
        "栈底指针 %rbp"
      ],
      "answer": 1,
      "explanation": "call 把紧随其后的返回地址压入栈顶并跳转到目标函数入口，ret 时弹出该地址回到 RIP。"
    },
    {
      "id": "csapp-ch3-q2",
      "type": "chooser",
      "title": "对于形如 `v = p ? *p : 0;` 的表达式，编译器不能用一条 cmov 替代分支的根本原因是？",
      "options": [
        "cmov 不支持指针长度",
        "cmov 要求先把两侧结果都求出来，若 p 为空提前计算 *p 会直接崩溃",
        "cmov 更慢",
        "编译器不认识三目运算符"
      ],
      "answer": 1,
      "explanation": "条件传送必须急切求值两个分支结果，绝不能用于保护空指针解引用或除零检查。"
    },
    {
      "id": "csapp-ch3-q3",
      "type": "chooser",
      "title": "x86-64 System V 调用约定下，前几个整型/指针参数优先通过什么传递？",
      "options": [
        "全部压栈",
        "6 个通用寄存器（%rdi, %rsi, %rdx, %rcx, %r8, %r9）",
        "浮点寄存器",
        "堆内存"
      ],
      "answer": 1,
      "explanation": "超出 6 个参数的部分才按照从右到左的顺序压栈传递。"
    },
    {
      "id": "csapp-ch3-q4",
      "type": "chooser",
      "title": "struct P { short a; char b[3]; int c; } 在 32 位 int 对齐（align=4）时的 sizeof(P) 为？",
      "options": [
        "8",
        "9",
        "12",
        "16"
      ],
      "answer": 2,
      "explanation": "a 占 [0..1]，b 占 [2..4]，c 需要 4 对齐跳过 [5..7] 放 [8..11]，总大小 12。"
    },
    {
      "id": "csapp-ch3-f1",
      "type": "fill",
      "title": "x86-64 中通常用来存放函数整型返回值的寄存器",
      "code": "movl $42, %____",
      "blanks": [
        {
          "answer": "eax",
          "accepts": [
            "eax",
            "rax"
          ]
        }
      ],
      "explanation": "%rax（低 32 位 %eax）约定存放函数返回值。"
    },
    {
      "id": "csapp-ch3-f2",
      "type": "fill",
      "title": "x86-64 运行时栈指针寄存器（向低地址增长）",
      "code": "subq $32, %____",
      "blanks": [
        {
          "answer": "rsp",
          "accepts": [
            "rsp"
          ]
        }
      ],
      "explanation": "分配栈帧时将 %rsp 减去帧大小。"
    },
    {
      "id": "csapp-ch3-f3",
      "type": "fill",
      "title": "计算结构体成员相对于基址的编译期字节偏移",
      "code": "size_t o = ____(Node, next);",
      "blanks": [
        {
          "answer": "offsetof",
          "accepts": [
            "offsetof"
          ]
        }
      ],
      "explanation": "offsetof 是检查结构体内存布局与 ABI 偏移的工具宏。"
    },
    {
      "id": "csapp-ch3-c1",
      "type": "code",
      "title": "实现结构体内存布局与总大小计算器（模拟编译器对齐算法）",
      "desc": "给定一系列字段的 <code>{size, align}</code> 描述 <code>struct Field { size_t size, align; };</code>，实现 <code>size_t compute_struct_size(const std::vector&lt;Field&gt;&amp; fields)</code>：按 C/C++ 标准顺序排布字段并在尾部按最大 align 填充，返回最终 <code>sizeof</code>（空字段列表返回 1）。",
      "starterCode": "#include <algorithm>\n#include <cstddef>\n#include <vector>\n\nstruct Field { size_t size, align; };\n\nsize_t compute_struct_size(const std::vector<Field>& fields) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <cstddef>\n#include <vector>\n\nstruct Field { size_t size, align; };\n\nsize_t compute_struct_size(const std::vector<Field>& fields) {\n    if (fields.empty()) return 1;\n    size_t offset = 0;\n    size_t max_align = 1;\n    for (const auto& f : fields) {\n        size_t a = f.align ? f.align : 1;\n        max_align = std::max(max_align, a);\n        offset = (offset + a - 1) & ~(a - 1);\n        offset += f.size;\n    }\n    return (offset + max_align - 1) & ~(max_align - 1);\n}",
      "harness": "#include <iostream>\nint main() {\n    size_t r0 = compute_struct_size({{1,1}, {8,8}, {4,4}}); // char, double, int -> 24\n    size_t r1 = compute_struct_size({{8,8}, {4,4}, {1,1}}); // 8 + 4 + 1 -> 13 -> align 8 -> 16\n    size_t r2 = compute_struct_size({{2,2}, {3,1}, {4,4}}); // 2+3=5 -> 8..12 -> 12\n    std::cout << (r0 == 24 ? \"@@CASE_PASS:0:24\" : \"@@CASE_FAIL:0:24|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 16 ? \"@@CASE_PASS:1:16\" : \"@@CASE_FAIL:1:16|\" + std::to_string(r1)) << \"\\n\";\n    std::cout << (r2 == 12 ? \"@@CASE_PASS:2:12\" : \"@@CASE_FAIL:2:12|\" + std::to_string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "{1,8,4} -> 24",
        "{8,4,1} 降序优化 -> 16",
        "{2,3,4} -> 12"
      ],
      "explanation": "这就是 C/C++ ABI 布局算法本身：每放一个成员先对 offset 向上对齐 align，末尾整体再按 max_align 对齐。"
    },
    {
      "id": "csapp-ch3-c2",
      "type": "code",
      "title": "模拟条件码 SF/ZF/OF 并判定有符号小于 (jl)",
      "desc": "当 CPU 执行 <code>a - b</code>（32 位有符号补码）后产生标志位：零标志 <code>zf</code>（结果==0）、符号标志 <code>sf</code>（结果最高位为 1）、溢出标志 <code>of</code>（有符号减法溢出，即 a 与 b 异号且结果与 a 异号）。实现 <code>bool cond_jl(int32_t a, int32_t b)</code> 用位运算模拟计算 zf/sf/of 并按 x86 规则 <code>sf != of</code> 返回 a < b 的布尔结果。",
      "starterCode": "#include <cstdint>\n\nbool cond_jl(int32_t a, int32_t b) {\n    return false;\n}",
      "solution": "#include <cstdint>\n\nbool cond_jl(int32_t a, int32_t b) {\n    uint32_t ua = static_cast<uint32_t>(a);\n    uint32_t ub = static_cast<uint32_t>(b);\n    uint32_t diff = ua - ub;\n    bool sf = (diff >> 31) != 0;\n    bool sa = (ua >> 31) != 0;\n    bool sb = (ub >> 31) != 0;\n    bool of = (sa != sb) && (sf != sa);\n    return sf != of;\n}",
      "harness": "#include <iostream>\n#include <limits>\nint main() {\n    int32_t tmax = std::numeric_limits<int32_t>::max();\n    int32_t tmin = std::numeric_limits<int32_t>::min();\n    bool c0 = cond_jl(tmin, tmax);   // -2^31 - (2^31-1) 会正溢出，SF=0, OF=1 -> SF^OF = 1\n    bool c1 = !cond_jl(tmax, tmin);\n    bool c2 = !cond_jl(5, 5) && cond_jl(-10, -3);\n    std::cout << (c0 ? \"@@CASE_PASS:0:tmin<tmax\" : \"@@CASE_FAIL:0:true|false\") << \"\\n\";\n    std::cout << (c1 ? \"@@CASE_PASS:1:tmax!<tmin\" : \"@@CASE_FAIL:1:false|true\") << \"\\n\";\n    std::cout << (c2 ? \"@@CASE_PASS:2:eq_and_neg\" : \"@@CASE_FAIL:2:ok|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "TMin < TMax（即使 diff 溢出 SF=0 仍靠 OF=1 判对）",
        "TMax < TMin -> false",
        "相等与双负比较"
      ],
      "explanation": "x86 用 SF ^ OF 判定有符号小于正是为了在差值溢出翻转符号位时仍能给出正确数学顺序！"
    }
  ]
};
