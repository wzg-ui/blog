window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "csapp-ch3",
  "chapterNum": "CSAPP · 第 3 章",
  "title": "程序的机器级表示",
  "prev": {
    "dir": "ch2",
    "label": "第 2 章 · 信息的表示和处理"
  },
  "next": {
    "dir": "ch4",
    "label": "第 4 章 · 处理器体系结构与五级流水线"
  },
  "sections": [
    {
      "id": "stack-frame-calling",
      "title": "调用约定、栈帧布局与控制流条件传送",
      "lead": "x86-64 System V ABI 前 6 个整型参数走寄存器；简单 if-else 优先用 cmov 条件传送指令代替 jcc 跳转。",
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
          "name": "csapp_ch3_cmov_stack.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n\nstatic int32_t absdiff_cmov(int32_t x, int32_t y) {\n    int32_t r1 = x - y;\n    int32_t r2 = y - x;\n    return (x >= y) ? r1 : r2;\n}\n\nint main(void) {\n    printf(\"%d,%d\\n\", absdiff_cmov(15, 42), absdiff_cmov(42, 15));\n    return 0;\n}",
          "expected": "27,27"
        }
      ]
    },
    {
      "id": "struct-union-abi",
      "title": "结构体与联合体的内存布局",
      "lead": "union 共享起始偏移 0；struct 则按对齐约束依次步进并做尾部填充。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch3_abi_calc.c",
          "code": "#include <stddef.h>\n#include <stdint.h>\n#include <stdio.h>\n\nstruct Mixed {\n    char c;\n    double d;\n    int32_t i;\n};\n\nint main(void) {\n    printf(\"c=%zu d=%zu i=%zu total=%zu\\n\",\n           offsetof(struct Mixed, c),\n           offsetof(struct Mixed, d),\n           offsetof(struct Mixed, i),\n           sizeof(struct Mixed));\n    return 0;\n}",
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
          "title": "不能无条件用 cmov 替换带指针解引用保护的分支",
          "body": "<code>int val = p ? *p : 0;</code> 若强行把两侧都提前求值就会在 <code>p == NULL</code> 时触发崩溃！"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "x86-64 栈帧 16 字节对齐要求",
          "body": "ABI 要求 <code>call</code> 之前的栈指针保持 16 字节对齐，否则执行对齐 SIMD 指令时会段错误。"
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
      "id": "csapp-ch3-q1",
      "type": "chooser",
      "title": "callq 指令压栈内容",
      "desc": "x86-64 的 <code>callq</code> 指令执行时压入栈顶的值是？",
      "options": [
        "第一个函数参数",
        "调用方下一条指令的地址（返回地址）",
        "全部 Callee-saved 寄存器",
        "栈底指针 %rbp"
      ],
      "answer": 1,
      "explanation": "call 把紧随其后的返回地址压栈并跳转，ret 时弹出返回。"
    },
    {
      "id": "csapp-ch3-q2",
      "type": "chooser",
      "title": "cmov 使用限制",
      "desc": "对于形如 <code>v = p ? *p : 0;</code> 的表达式，编译器不能用一条 <code>cmov</code> 替代分支的原因是？",
      "options": [
        "cmov 不支持指针长度",
        "cmov 要求先求出两侧值，若 p 为空提前计算 *p 会崩溃",
        "cmov 永远更慢",
        "编译器不认识三目运算符"
      ],
      "answer": 1,
      "explanation": "条件传送必须急切求值两个分支，绝不能用于空指针保护或除零保护。"
    },
    {
      "id": "csapp-ch3-q3",
      "type": "chooser",
      "title": "System V x86-64 参数寄存器数量",
      "desc": "x86-64 System V ABI 下，前几个整型/指针参数优先通过通用寄存器传递？",
      "options": [
        "全部压栈",
        "6 个（%rdi, %rsi, %rdx, %rcx, %r8, %r9）",
        "4 个",
        "2 个"
      ],
      "answer": 1,
      "explanation": "前 6 个走寄存器，超出部分再按照从右到左的顺序压栈。"
    },
    {
      "id": "csapp-ch3-q4",
      "type": "chooser",
      "title": "对齐结构体总大小计算",
      "desc": "<code>struct P { short a; char b[3]; int c; };</code>（short 2B/align 2，int 4B/align 4）的 <code>sizeof(struct P)</code> 为？",
      "options": [
        "8",
        "9",
        "12",
        "16"
      ],
      "answer": 2,
      "explanation": "a占[0..1]，b占[2..4]，c需4对齐跳到[8..11]，总大小12。"
    },
    {
      "id": "csapp-ch3-f1",
      "type": "fill",
      "title": "整型返回值约定寄存器",
      "desc": "x86-64 中通常存放函数 32/64 位整型返回值的寄存器名（eax/rax）？",
      "question": "movl $42, %___",
      "blanks": [
        "eax",
        "rax"
      ],
      "explanation": "%rax（低 32 位 %eax）约定存放函数返回值。"
    },
    {
      "id": "csapp-ch3-f2",
      "type": "fill",
      "title": "栈指针寄存器名称",
      "desc": "x86-64 运行时栈指针寄存器名（向低地址增长）？",
      "question": "subq $32, %___",
      "blanks": [
        "rsp"
      ],
      "explanation": "分配栈帧时将 %rsp 减去帧大小。"
    },
    {
      "id": "csapp-ch3-f3",
      "type": "fill",
      "title": "查看结构体成员编译期偏移",
      "desc": "填写 &lt;stddef.h&gt; 中获取字段字节偏移的标准宏。",
      "question": "size_t o = ___(struct Node, next);",
      "blanks": [
        "offsetof"
      ],
      "explanation": "offsetof 检查结构体字段在内存中的精确字节偏移。"
    },
    {
      "id": "csapp-ch3-c1",
      "type": "code",
      "title": "实现 C 结构体布局与总大小计算器",
      "desc": "给定结构体字段数组 <code>const struct Field fields[]</code>（每项含 <code>size, align</code>），实现 <code>size_t compute_struct_size(const struct Field *fields, size_t n)</code>：按 C 标准顺序布局并在尾部按最大 align 对齐（<code>n == 0</code> 返回 1）。",
      "starterCode": "#include <stddef.h>\n\nstruct Field { size_t size; size_t align; };\n\nsize_t compute_struct_size(const struct Field *fields, size_t n) {\n    (void)fields; (void)n;\n    return 0;\n}",
      "solution": "#include <stddef.h>\n\nstruct Field { size_t size; size_t align; };\n\nsize_t compute_struct_size(const struct Field *fields, size_t n) {\n    if (n == 0 || !fields) return 1;\n    size_t offset = 0;\n    size_t max_align = 1;\n    for (size_t i = 0; i < n; i++) {\n        size_t a = fields[i].align ? fields[i].align : 1;\n        if (a > max_align) max_align = a;\n        offset = (offset + a - 1) & ~(a - 1);\n        offset += fields[i].size;\n    }\n    return (offset + max_align - 1) & ~(max_align - 1);\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    struct Field f0[] = {{1,1}, {8,8}, {4,4}};\n    struct Field f1[] = {{8,8}, {4,4}, {1,1}};\n    struct Field f2[] = {{2,2}, {3,1}, {4,4}};\n    size_t r0 = compute_struct_size(f0, 3);\n    size_t r1 = compute_struct_size(f1, 3);\n    size_t r2 = compute_struct_size(f2, 3);\n    printf(\"%s:0:%zu\\n\", r0 == 24 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    printf(\"%s:1:%zu\\n\", r1 == 16 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    printf(\"%s:2:%zu\\n\", r2 == 12 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r2);\n    return 0;\n}",
      "testLabels": [
        "{1,8,4} -> 24",
        "{8,4,1} 降序优化 -> 16",
        "{2,3,4} -> 12"
      ],
      "explanation": "每个成员先对当前偏移向上对齐到自身 align，最终整体再向上对齐到 max_align。"
    },
    {
      "id": "csapp-ch3-c2",
      "type": "code",
      "title": "模拟条件码 SF/OF 并判定有符号小于 (jl)",
      "desc": "实现 <code>bool cond_jl(int32_t a, int32_t b)</code>：通过 <code>uint32_t</code> 无符号减法模拟求取 <code>SF</code> 与 <code>OF</code> 标志位，并按 x86 规则 <code>SF != OF</code> 返回 <code>a &lt; b</code>。",
      "starterCode": "#include <stdbool.h>\n#include <stdint.h>\n\nbool cond_jl(int32_t a, int32_t b) {\n    (void)a; (void)b;\n    return false;\n}",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nbool cond_jl(int32_t a, int32_t b) {\n    uint32_t ua = (uint32_t)a;\n    uint32_t ub = (uint32_t)b;\n    uint32_t diff = ua - ub;\n    bool sf = (diff >> 31) != 0;\n    bool sa = (ua >> 31) != 0;\n    bool sb = (ub >> 31) != 0;\n    bool of = (sa != sb) && (sf != sa);\n    return sf != of;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int c0 = cond_jl(INT32_MIN, INT32_MAX);\n    int c1 = !cond_jl(INT32_MAX, INT32_MIN);\n    int c2 = !cond_jl(5, 5) && cond_jl(-10, -3);\n    printf(\"%s:0:%s\\n\", c0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c0 ? \"tmin<tmax\" : \"err|true\");\n    printf(\"%s:1:%s\\n\", c1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c1 ? \"tmax!<tmin\" : \"err|false\");\n    printf(\"%s:2:%s\\n\", c2 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c2 ? \"eq_and_neg\" : \"err|ok\");\n    return 0;\n}",
      "testLabels": [
        "TMin < TMax（即使 diff 溢出 SF=0 仍由 OF=1 判对）",
        "TMax < TMin -> false",
        "相等与双负比较"
      ],
      "explanation": "SF ^ OF 能在两数差值溢出翻转符号位时依然精确给出有符号大小序。"
    }
  ]
};
