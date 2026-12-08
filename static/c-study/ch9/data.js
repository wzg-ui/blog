window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch9",
  "chapterNum": "第 9 章",
  "title": "Opaque Pointer、函数指针表与回调模式",
  "prev": {
    "dir": "ch8",
    "label": "第 8 章 · 宏与 _Generic"
  },
  "next": {
    "dir": "ch10",
    "label": "第 10 章 · C11 原子、线程与 Sanitizers"
  },
  "sections": [
    {
      "id": "opaque-vtable",
      "title": "不完整类型（Opaque Pointer）与函数指针虚表",
      "lead": "头文件中只前向声明 struct Logger; 而不写结构定义，彻底锁死二进制接口。",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "c-vtable-anim",
          "title": "C 多态驱动：Reader 接口与虚表分发",
          "sub": "观察包含 const ReaderOps *vptr 的抽象句柄如何转发读请求到不同实现",
          "scenarios": [
            {
              "label": "虚表派发流程",
              "codeLines": [
                "typedef struct { int (*read)(void *self, char *out, int max); } ReaderVTable;",
                "typedef struct { const ReaderVTable *vt; void *impl; } Reader;",
                "static int mem_read(void *self, char *out, int max) { ... }",
                "static const ReaderVTable MEM_VT = { .read = mem_read };",
                "r.vt->read(r.impl, buf, 4);"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "虚表结构只存函数指针，通常设为全静态只读常量（位于只读数据段 .rodata），整个进程共享同一份。",
                  "states": [
                    {
                      "name": "MEM_VT (.rodata)",
                      "badge": "只读",
                      "value": ".read -> mem_read",
                      "status": "active"
                    },
                    {
                      "name": "实例开销",
                      "badge": "指针大小",
                      "value": "仅 1 个 vptr + 1 个 impl*",
                      "status": "ok"
                    }
                  ]
                },
                {
                  "hl": 5,
                  "desc": "调用 <code>r.vt->read(r.impl, ...)</code> 时把实例自身指针显式传作第一参数 <code>self</code>，完全等价于其它语言的方法分发。",
                  "states": [
                    {
                      "name": "动态分发",
                      "badge": "CALL",
                      "value": "mem_read(impl, buf, 4)",
                      "status": "ok"
                    },
                    {
                      "name": "耦合度",
                      "badge": "零耦合",
                      "value": "调用方不依赖具体结构体定义",
                      "status": "ok"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "code",
          "name": "ch9_vtable.c",
          "code": "#include <stddef.h>\n#include <stdio.h>\n\ntypedef struct {\n    int (*compute)(void *ctx, int x);\n} StrategyVT;\n\ntypedef struct {\n    const StrategyVT *vt;\n    void *ctx;\n} Strategy;\n\ntypedef struct { int mul; } MulCtx;\nstatic int apply_mul(void *ctx, int x) {\n    const MulCtx *m = ctx;\n    return x * m->mul;\n}\n\nstatic const StrategyVT MUL_VT = { .compute = apply_mul };\n\nint main(void) {\n    MulCtx ctx = { .mul = 5 };\n    Strategy s = { .vt = &MUL_VT, .ctx = &ctx };\n    printf(\"res=%d\\n\", s.vt->compute(s.ctx, 7));\n    return 0;\n}",
          "expected": "res=35"
        }
      ]
    },
    {
      "id": "callback-ctx",
      "title": "回调函数的 void *ctx 黄金模式",
      "lead": "永远不要给 C 回调设计只收纯参数的原型；必须附带 void *userdata。",
      "blocks": [
        {
          "type": "p",
          "html": "没有 <code>void *ctx</code> 的回调会逼着用户去定义全局变量，这在多线程与可重入场景是绝对死穴。把 <code>ctx</code> 原样透传给回调，调用者就可以零全局变量地携带任意上下文状态。"
        },
        {
          "type": "code",
          "name": "ch9_callback_ctx.c",
          "code": "#include <stddef.h>\n#include <stdio.h>\n\ntypedef void (*VisitFn)(int item, void *ctx);\n\nstatic void for_each(const int *a, size_t n, VisitFn fn, void *ctx) {\n    for (size_t i = 0; i < n; i++) fn(a[i], ctx);\n}\n\nstatic void sum_cb(int item, void *ctx) {\n    int *acc = ctx;\n    *acc += item;\n}\n\nint main(void) {\n    int vals[] = {3, 5, 8};\n    int total = 0;\n    for_each(vals, 3, sum_cb, &total);\n    printf(\"total=%d\\n\", total);\n    return 0;\n}",
          "expected": "total=16"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "函数指针与 void * 互相强转不是标准保证的（仅 POSIX 额外保障，Windows 虽同址但标准不保证）。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "不透明指针的栈分配限制",
          "body": "由于外部翻译单元看不到不完整结构 <code>struct Handle</code> 的大小，调用者只能持有 <code>struct Handle *</code> 并通过 <code>create/destroy</code> 工厂配对，而无法直接写 <code>struct Handle h;</code> 或 <code>sizeof(h)</code>。"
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
      "id": "c-ch9-e1",
      "type": "chooser",
      "title": "使用不透明指针（Opaque Pointer）的最大工程收益",
      "desc": "在库头文件中只写 <code>typedef struct Client Client;</code> 并将字段定义藏进 .c 文件，最核心目的是？",
      "options": [
        "省去所有 free 调用",
        "隐藏内部字段防止误改，并在增删私有字段时保持外部二进制 ABI 稳定",
        "加快栈变量分配",
        "自动变成线程安全"
      ],
      "answer": 1,
      "explanation": "只要内部结构不暴露给外部编译器计算 sizeof 或偏移，动态库内部增删字段就无需重编调用者。"
    },
    {
      "id": "c-ch9-e2",
      "type": "chooser",
      "title": "回调带上 void *ctx 的原因",
      "desc": "C 库 API 设计回调参数 <code>void (*cb)(int event, void *ctx)</code> 主要是为了什么？",
      "options": [
        "规避类型系统",
        "让调用方免于使用全局变量即可携带自己的实例状态且保持可重入/线程安全",
        "减少函数栈帧",
        "兼容 C89 变量"
      ],
      "answer": 1,
      "explanation": "void *ctx 让纯 C 函数具备相当于闭包的上下文捕获能力。"
    },
    {
      "id": "c-ch9-e3",
      "type": "chooser",
      "title": "C17 标准下函数指针的合法强转目标",
      "desc": "根据 C17 严格规范，一个函数指针可以无损强转并再转回调用的是？",
      "options": [
        "void *",
        "另一种类型的函数指针（但调用前必须转回原准确函数指针类型）",
        "intptr_t",
        "char *"
      ],
      "answer": 1,
      "explanation": "函数指针只能互相转换再转回原签名后调用；C 标准不保证对象指针 void * 与函数指针可以互转。"
    },
    {
      "id": "c-ch9-e4",
      "type": "chooser",
      "title": "为何把 vtable 声明为 static const",
      "desc": "用结构体存放多个函数指针构成虚表时，声明为 <code>static const OpsVT ...</code> 有何好处？",
      "options": [
        "每个实例都自动拷贝一份避免争抢",
        "所有同类实例共享只读表（放入 .rodata 防止运行期被意外篡改）",
        "运行更快一倍",
        "允许实例随时修改方法指针"
      ],
      "answer": 1,
      "explanation": "将 vtable 放入只读段既省内存又大幅提升对抗指针覆盖漏洞的安全性。"
    },
    {
      "id": "c-ch9-e5",
      "type": "fill",
      "title": "前向声明不透明类型",
      "desc": "在对外头文件中只前向声明结构体重命名别名。",
      "question": "typedef ___ Engine Engine;",
      "blanks": [
        "struct Engine"
      ],
      "explanation": "typedef struct Engine Engine; 声明了完整命名但隐藏体细节的不完整类型。"
    },
    {
      "id": "c-ch9-e6",
      "type": "fill",
      "title": "声明函数指针类型别名",
      "desc": "定义接收 (int, void*) 返回 int 的回调函数指针类型 HandlerFn。",
      "question": "typedef int (*___)(int, void *);",
      "blanks": [
        "HandlerFn"
      ],
      "explanation": "(*Alias) 括号不可省略，否则变成返回 int* 的函数声明。"
    },
    {
      "id": "c-ch9-e7",
      "type": "fill",
      "title": "虚表首参数上下文指针",
      "desc": "在 void* 回调中将上下文指针隐式转为具体类型的指针（C 中 void* 无需强转）。",
      "question": "struct Counter *c = ___;",
      "blanks": [
        "ctx",
        "userdata",
        "self"
      ],
      "explanation": "在纯 C（区别于 C++）中，void * 可隐式赋值给任意对象指针。"
    },
    {
      "id": "c-ch9-c1",
      "type": "code",
      "title": "用函数指针和 ctx 实现通用过滤回调",
      "desc": "实现 <code>size_t filter_count(const int *arr, size_t n, bool (*pred)(int v, void *ctx), void *ctx)</code>，返回满足 <code>pred(arr[i], ctx)</code> 的元素总数。",
      "starterCode": "#include <stdbool.h>\n#include <stddef.h>\n\nsize_t filter_count(const int *arr, size_t n, bool (*pred)(int v, void *ctx), void *ctx) {\n    (void)arr; (void)n; (void)pred; (void)ctx;\n    return 0;\n}",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n\nsize_t filter_count(const int *arr, size_t n, bool (*pred)(int v, void *ctx), void *ctx) {\n    if (!arr || !pred) return 0;\n    size_t cnt = 0;\n    for (size_t i = 0; i < n; i++) {\n        if (pred(arr[i], ctx)) cnt++;\n    }\n    return cnt;\n}",
      "harness": "#include <stdio.h>\nstruct Range { int lo, hi; };\nstatic bool in_range(int v, void *ctx) {\n    const struct Range *r = ctx;\n    return v >= r->lo && v <= r->hi;\n}\nint main(void) {\n    int xs[5] = {1, 5, 8, 12, 3};\n    struct Range r = { 3, 10 };\n    size_t c0 = filter_count(xs, 5, in_range, &r);\n    printf(\"%s:0:%zu\\n\", c0 == 3 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c0);\n    size_t c1 = filter_count(xs, 0, in_range, &r);\n    printf(\"%s:1:%zu\\n\", c1 == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c1);\n    return 0;\n}",
      "testLabels": [
        "范围过滤命中 3 项",
        "空输入返回 0"
      ],
      "explanation": "通过 ctx 传入阈值上下界结构体，使谓词函数完全无状态可重入。"
    },
    {
      "id": "c-ch9-c2",
      "type": "code",
      "title": "构造简易接口 vtable 实现可切换算子",
      "desc": "已定义 <code>typedef struct { int (*op)(int a, int b); } CalcVT;</code> 与 <code>int run_calc(const CalcVT *vt, int a, int b)</code> 签名。请实现 <code>run_calc</code> 以及两个静态算子函数与全局常量表 <code>ADD_VT</code>、<code>MUL_VT</code>（直接暴露给测试用例）。",
      "starterCode": "typedef struct {\n    int (*op)(int a, int b);\n} CalcVT;\n\nint run_calc(const CalcVT *vt, int a, int b) {\n    (void)vt; (void)a; (void)b;\n    return 0;\n}",
      "solution": "typedef struct {\n    int (*op)(int a, int b);\n} CalcVT;\n\nstatic int add_fn(int a, int b) { return a + b; }\nstatic int mul_fn(int a, int b) { return a * b; }\n\nconst CalcVT ADD_VT = { .op = add_fn };\nconst CalcVT MUL_VT = { .op = mul_fn };\n\nint run_calc(const CalcVT *vt, int a, int b) {\n    if (!vt || !vt->op) return 0;\n    return vt->op(a, b);\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int r0 = run_calc(&ADD_VT, 6, 7);\n    int r1 = run_calc(&MUL_VT, 6, 7);\n    printf(\"%s:0:%d,%d\\n\", (r0 == 13 && r1 == 42) ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0, r1);\n    int r2 = run_calc(NULL, 1, 2);\n    printf(\"%s:1:%d\\n\", r2 == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r2);\n    return 0;\n}",
      "testLabels": [
        "ADD_VT 与 MUL_VT 分发正确",
        "NULL 安全防护"
      ],
      "explanation": "表驱动虚表把逻辑分支与调度函数彻底正交分离。"
    }
  ]
};
