window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch2",
  "chapterNum": "第 2 章",
  "title": "控制流、作用域/链接性与可变参数",
  "prev": {
    "dir": "ch1",
    "label": "第 1 章 · 编译模型、定宽整数与 UB 防线"
  },
  "next": {
    "dir": "ch3",
    "label": "第 3 章 · 指针、数组退化与 const/restrict"
  },
  "sections": [
    {
      "id": "linkage-duration",
      "title": "存储期（Storage Duration）与链接性（Linkage）",
      "lead": "不要返回局部变量指针，不要让文件内部辅助函数暴露到全局符号表。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "位置与关键字",
            "存储期",
            "链接性",
            "工程语义"
          ],
          "rows": [
            [
              "函数内普通变量",
              "自动存储期（栈/寄存器）",
              "无链接",
              "函数返回立即失效"
            ],
            [
              "函数内 <code>static</code>",
              "静态存储期（全程存在）",
              "无链接",
              "仅该函数可见的持久状态（线程不安全，需谨慎）"
            ],
            [
              "文件级 <code>static</code>",
              "静态存储期",
              "内部链接",
              "本 .c 文件私有函数/全局状态，防止命名冲突"
            ],
            [
              "文件级非 static / <code>extern</code>",
              "静态存储期",
              "外部链接",
              "跨 .c 导出符号，必须只在头文件声明、唯一 .c 定义"
            ]
          ]
        },
        {
          "type": "code",
          "name": "ch2_linkage.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n\nstatic uint32_t s_internal_seq = 100; // 内部链接：仅本文件可见\n\nstatic uint32_t next_id(void) {\n    static uint32_t call_cnt = 0; // 函数级静态存储期：跨调用保持\n    call_cnt++;\n    s_internal_seq += call_cnt;\n    return s_internal_seq;\n}\n\nint main(void) {\n    uint32_t a = next_id();\n    uint32_t b = next_id();\n    uint32_t c = next_id();\n    printf(\"%u %u %u\\n\", a, b, c);\n    return 0;\n}",
          "expected": "101 103 106"
        }
      ]
    },
    {
      "id": "stdarg-and-switch",
      "title": "switch 穿透控制与 <stdarg.h> 变参契约",
      "lead": "记住 void 参数清单在 C 中与空括号 () 的区别，以及 va_list 的成对清理。",
      "blocks": [
        {
          "type": "p",
          "html": "在 C17 中，<code>int f()</code> 表示「参数数量与类型未知」（已过时风格），而 <code>int f(void)</code> 才表示「明确零参数」！写公有函数声明与定义时，无参必须写 <code>(void)</code>。"
        },
        {
          "type": "code",
          "name": "ch2_varargs.c",
          "code": "#include <stdarg.h>\n#include <stdio.h>\n\nstatic int sum_ints(int count, ...) {\n    va_list ap;\n    va_start(ap, count);\n    int total = 0;\n    for (int i = 0; i < count; i++) {\n        total += va_arg(ap, int);\n    }\n    va_end(ap);\n    return total;\n}\n\nint main(void) {\n    printf(\"sum3=%d sum4=%d\\n\", sum_ints(3, 10, 20, 30), sum_ints(4, 1, 2, 3, 4));\n    return 0;\n}",
          "expected": "sum3=60 sum4=10"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "头文件放定义、返回栈指针、va_arg 传错默认提升类型，是最常见的三类链接与运行期事故。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "va_arg 默认参数提升坑",
          "body": "调用变参函数时，<code>char/short</code> 会提升为 <code>int</code>，<code>float</code> 会提升为 <code>double</code>。因此写 <code>va_arg(ap, float)</code> 会触发 UB，必须用 <code>(float)va_arg(ap, double)</code>！"
        },
        {
          "type": "code",
          "name": "ch2_fallthrough.c",
          "code": "#include <stdio.h>\n\nstatic int status_weight(int code) {\n    switch (code) {\n        case 200:\n        case 201:\n            return 1;\n        case 404:\n            return -1;\n        default:\n            return 0;\n    }\n}\n\nint main(void) {\n    printf(\"%d %d %d\\n\", status_weight(200), status_weight(404), status_weight(500));\n    return 0;\n}",
          "expected": "1 -1 0"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线 C17 编译判题编程题，全部通过即掌握本章系统工程实践。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "c-ch2-e1",
      "type": "chooser",
      "title": "无参函数声明差异",
      "desc": "在 C17 中，<code>void init(void);</code> 与 <code>void init();</code> 的区别是什么？",
      "options": [
        "完全相同，都强制零参数",
        "前者严格规定零参数，后者仅表示参数表未指定（传参也不会被声明阶段拒绝）",
        "前者只能在头文件使用",
        "后者是 C++ 专用"
      ],
      "answer": 1,
      "explanation": "C17 中空括号 () 是 K&R 遗留的未指定参数声明，写 (void) 才会在调用误传实参时立刻报编译错误。"
    },
    {
      "id": "c-ch2-e2",
      "type": "chooser",
      "title": "私有辅助函数规范",
      "desc": "仅在单个 .c 文件内部调用的工具函数，最应该加什么修饰符以避免链接符号冲突？",
      "options": [
        "extern",
        "auto",
        "static",
        "register"
      ],
      "answer": 2,
      "explanation": "文件作用域的 static 会将符号设为内部链接，链接器不会在其它翻译单元看到它。"
    },
    {
      "id": "c-ch2-e3",
      "type": "chooser",
      "title": "可变参数中的 float",
      "desc": "使用 <code>&lt;stdarg.h&gt;</code> 读取通过 <code>...</code> 传入的 <code>float</code> 实参时，<code>va_arg</code> 第二参数必须写什么？",
      "options": [
        "float",
        "double",
        "long double",
        "void *"
      ],
      "answer": 1,
      "explanation": "默认实参提升规则会把所有可变参数位置的 float 提升为 double。"
    },
    {
      "id": "c-ch2-e4",
      "type": "chooser",
      "title": "禁止返回的对象",
      "desc": "以下哪种返回值在函数结束后立即成为悬垂指针（UB）？",
      "options": [
        "字符串字面量 \"ok\" 的指针",
        "static char buf[16] 的指针",
        "局部变量 char buf[16] 的地址",
        "malloc 分配出的堆指针"
      ],
      "answer": 2,
      "explanation": "局部非 static 数组位于自动存储期，函数返回后栈帧即销毁。"
    },
    {
      "id": "c-ch2-e5",
      "type": "fill",
      "title": "结束可变参数遍历",
      "desc": "与 va_start 配对释放可变参数状态的宏调用是？",
      "question": "va_list ap;\nva_start(ap, n);\n/* ... */\n___(ap);",
      "blanks": [
        "va_end"
      ],
      "explanation": "每次 va_start 都必须配对一次 va_end。"
    },
    {
      "id": "c-ch2-e6",
      "type": "fill",
      "title": "跨文件全局变量声明",
      "desc": "在头文件中声明定义在其它 .c 文件中的全局计数器 g_tick，应写什么关键字？",
      "question": "___ uint64_t g_tick;",
      "blanks": [
        "extern"
      ],
      "explanation": "extern 声明变量存在但不分配存储空间，避免多重定义链接错误。"
    },
    {
      "id": "c-ch2-e7",
      "type": "fill",
      "title": "阻止函数内局部状态在返回后销毁",
      "desc": "让函数内计数器在多次调用之间保持累积值。",
      "question": "uint32_t seq(void) { ___ uint32_t v = 0; return ++v; }",
      "blanks": [
        "static"
      ],
      "explanation": "局部 static 变量具有静态存储期。"
    },
    {
      "id": "c-ch2-c1",
      "type": "code",
      "title": "带权重开关的整数聚合（可变参数）",
      "desc": "实现 <code>int weighted_sum(int pair_count, ...)</code>：后面跟 <code>pair_count</code> 对参数 <code>(int weight, int val)</code>，返回所有 <code>weight * val</code> 之和（pair_count <= 0 返回 0）。",
      "starterCode": "#include <stdarg.h>\n\nint weighted_sum(int pair_count, ...) {\n    (void)pair_count;\n    return 0;\n}",
      "solution": "#include <stdarg.h>\n\nint weighted_sum(int pair_count, ...) {\n    if (pair_count <= 0) return 0;\n    va_list ap;\n    va_start(ap, pair_count);\n    int total = 0;\n    for (int i = 0; i < pair_count; i++) {\n        int w = va_arg(ap, int);\n        int v = va_arg(ap, int);\n        total += w * v;\n    }\n    va_end(ap);\n    return total;\n}",
      "harness": "#include <stdbool.h>\n#include <stdio.h>\nint main(void) {\n    int r0 = weighted_sum(0);\n    printf(\"%s:0:%d\\n\", r0 == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    int r1 = weighted_sum(3, 2, 5, -1, 4, 3, 10);\n    printf(\"%s:1:%d\\n\", r1 == 36 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    return 0;\n}",
      "testLabels": [
        "0 对返回 0",
        "3 对加权和 = 36"
      ],
      "explanation": "注意每对读取两次 va_arg(ap, int)，最后必须调用 va_end。"
    },
    {
      "id": "c-ch2-c2",
      "type": "code",
      "title": "带步长与上限的生成器函数",
      "desc": "实现 <code>int bounded_next(bool reset)</code>：使用内部 <code>static</code> 状态从 0 开始每次加 3，若达到或超过 10 则停在 10；传入 <code>reset == true</code> 时重置为 0 并返回 0。",
      "starterCode": "#include <stdbool.h>\n\nint bounded_next(bool reset) {\n    (void)reset;\n    return 0;\n}",
      "solution": "#include <stdbool.h>\n\nint bounded_next(bool reset) {\n    static int cur = 0;\n    if (reset) {\n        cur = 0;\n        return cur;\n    }\n    cur += 3;\n    if (cur > 10) cur = 10;\n    return cur;\n}",
      "harness": "#include <stdbool.h>\n#include <stdio.h>\nint main(void) {\n    int a = bounded_next(true);\n    int b = bounded_next(false);\n    int c = bounded_next(false);\n    printf(\"%s:0:%d,%d,%d\\n\", (a == 0 && b == 3 && c == 6) ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", a, b, c);\n    bounded_next(false);\n    int d = bounded_next(false);\n    printf(\"%s:1:%d\\n\", d == 10 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", d);\n    return 0;\n}",
      "testLabels": [
        "重置后 0,3,6",
        "上限封顶 10"
      ],
      "explanation": "静态局部变量跨越函数调用保持状态，非常适合轻量的序列发生器，但在多线程环境下应改用显式状态结构体或原子变量。"
    }
  ]
};
