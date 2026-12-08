window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch8",
  "chapterNum": "第 8 章",
  "title": "预处理器工程规范、do-while(0) 与 _Generic",
  "prev": {
    "dir": "ch7",
    "label": "第 7 章 · 编解码与错误契约"
  },
  "next": {
    "dir": "ch9",
    "label": "第 9 章 · Opaque 指针、vtable 与回调"
  },
  "sections": [
    {
      "id": "macro-hygiene",
      "title": "宏封装三原则与 do { ... } while (0)",
      "lead": "所有宏形参必须加括号，整个表达式必须加外括号，多语句宏必须套进 do-while(0)。",
      "blocks": [
        {
          "type": "p",
          "html": "为什么不用普通大括号 <code>{ a; b; }</code> 包多语句宏？因为一旦调用者写出 <code>if (cond) LOG(); else ...;</code>，宏末尾附带的分号会导致 <code>else</code> 变成语法错误！<code>do { ... } while (0)</code> 完美吃掉尾部分号且保证只执行一次。"
        },
        {
          "type": "code",
          "name": "ch8_macro_safe.c",
          "code": "#include <stdio.h>\n\n#define ARRAY_LEN(arr) (sizeof(arr) / sizeof((arr)[0]))\n#define SWAP_INT(a, b) do { int _tmp = (a); (a) = (b); (b) = _tmp; } while (0)\n\nint main(void) {\n    int xs[] = {10, 20, 30};\n    if (ARRAY_LEN(xs) == 3)\n        SWAP_INT(xs[0], xs[2]);\n    else\n        xs[1] = 0;\n    printf(\"len=%zu vals=%d,%d,%d\\n\", ARRAY_LEN(xs), xs[0], xs[1], xs[2]);\n    return 0;\n}",
          "expected": "len=3 vals=30,20,10"
        }
      ]
    },
    {
      "id": "c11-generic",
      "title": "C11 _Generic 编译期类型泛型分发",
      "lead": "不引入函数重载，靠标准 _Generic 也能按实参类型路由到不同实现。",
      "blocks": [
        {
          "type": "code",
          "name": "ch8_generic.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n\nstatic const char *type_tag_i32(int32_t x) { (void)x; return \"i32\"; }\nstatic const char *type_tag_u64(uint64_t x) { (void)x; return \"u64\"; }\nstatic const char *type_tag_f64(double x) { (void)x; return \"f64\"; }\n\n#define TYPE_TAG(v) _Generic((v), \\\n    int32_t: type_tag_i32, \\\n    uint64_t: type_tag_u64, \\\n    double: type_tag_f64 \\\n)(v)\n\nint main(void) {\n    int32_t a = 1;\n    uint64_t b = 2;\n    double c = 3.0;\n    printf(\"%s %s %s\\n\", TYPE_TAG(a), TYPE_TAG(b), TYPE_TAG(c));\n    return 0;\n}",
          "expected": "i32 u64 f64"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "函数式宏最大毒瘤：MAX(i++, j++) 导致的两次自增！",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "能用 static inline 就别写类函数宏",
          "body": "除非必须配合 <code>_Generic</code>、<code>__FILE__/__LINE__</code> 或编译期数组长度，所有求值工具都优先用 <code>static inline</code> 函数，享受完整类型检查且参数只求值一次。"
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
      "id": "c-ch8-e1",
      "type": "chooser",
      "title": "do { ... } while (0) 宏包装意义",
      "desc": "多语句宏使用 <code>do { ... } while (0)</code> 包裹而不是直接用 <code>{ ... }</code>，主要解决什么问题？",
      "options": [
        "提高循环优化效率",
        "让宏在 if (...) MACRO(); else ... 等语句中安全吞掉分号而不产生语法断裂",
        "支持变量重载",
        "允许声明全局函数"
      ],
      "answer": 1,
      "explanation": "{ ... }; 会在 if-else 之间变成空语句，导致 else 悬空报语法错误。"
    },
    {
      "id": "c-ch8-e2",
      "type": "chooser",
      "title": "宏形参不加括号的灾难",
      "desc": "若定义 <code>#define SQ(x) x * x</code>，那么 <code>SQ(1 + 2)</code> 展开结果等于多少？",
      "options": [
        "9",
        "5",
        "7",
        "3"
      ],
      "answer": 1,
      "explanation": "展开成 1 + 2 * 1 + 2 = 5，必须写 ((x) * (x))。"
    },
    {
      "id": "c-ch8-e3",
      "type": "chooser",
      "title": "宏内多次求值 Bug",
      "desc": "在 <code>#define MAX(a, b) ((a) > (b) ? (a) : (b))</code> 中，调用 <code>MAX(i++, 5)</code> 当 <code>i=10</code> 时，<code>i</code> 会自增几次？",
      "options": [
        "0 次",
        "1 次",
        "2 次",
        "3 次"
      ],
      "answer": 2,
      "explanation": "(i++) > (5) ? (i++) : (5) 让条件分支中的实参被求值了两次！"
    },
    {
      "id": "c-ch8-e4",
      "type": "chooser",
      "title": "_Generic 选择表达式求值特性",
      "desc": "C11 <code>_Generic((expr), ...)</code> 中的控制表达式 <code>expr</code> 在选型阶段会被实际求值吗？",
      "options": [
        "会被运行期求值一次",
        "不会被求值，编译器仅在编译期检查其类型（类似 sizeof）",
        "会按匹配项数求值多次",
        "取决于是否传参"
      ],
      "answer": 1,
      "explanation": "_Generic 的第一个表达式只用于推导静态类型，不会执行其副作用；然后整体变成选中的函数名或表达式。"
    },
    {
      "id": "c-ch8-e5",
      "type": "fill",
      "title": "传统头文件 Include Guard 宏",
      "desc": "填写标准 C 头文件中防止重复包含的预处理条件指令。",
      "question": "#___ APP_CONFIG_H\n#define APP_CONFIG_H\n/* ... */\n#endif",
      "blanks": [
        "ifndef"
      ],
      "explanation": "#ifndef ... #define ... #endif 是 100% 符合 C 标准的防重方案。"
    },
    {
      "id": "c-ch8-e6",
      "type": "fill",
      "title": "打印调用位置的源码行号",
      "desc": "填写标准预定义宏以获取当前代码所在行号。",
      "question": "fprintf(stderr, \"%s:%d error\\n\", __FILE__, ___);",
      "blanks": [
        "__LINE__"
      ],
      "explanation": "__FILE__ 与 __LINE__ 是日志/断言宏最常配合的预定义宏。"
    },
    {
      "id": "c-ch8-e7",
      "type": "fill",
      "title": "_Generic 默认兜底分支标签",
      "desc": "当没有任何显式类型匹配时，_Generic 用的兜底关键字是？",
      "question": "_Generic((x), int: fn_i, ___: fn_other)(x)",
      "blanks": [
        "default"
      ],
      "explanation": "_Generic 使用 default: 分支兜底未知类型。"
    },
    {
      "id": "c-ch8-c1",
      "type": "code",
      "title": "实现带类型分发的 ABS_VAL _Generic 宏",
      "desc": "利用标准库函数或自定义内联函数实现宏 <code>ABS_VAL(x)</code>，通过 <code>_Generic</code> 支持 <code>int</code>、<code>long long</code> 和 <code>double</code> 三种类型（求绝对值且实参仅求值一次）。",
      "starterCode": "#include <math.h>\n#include <stdlib.h>\n\n// 定义辅助函数（如需要）与 #define ABS_VAL(x) ...\n#define ABS_VAL(x) (x)",
      "solution": "#include <math.h>\n#include <stdlib.h>\n\nstatic inline int abs_i(int x) { return x < 0 ? -x : x; }\nstatic inline long long abs_ll(long long x) { return x < 0 ? -x : x; }\nstatic inline double abs_d(double x) { return fabs(x); }\n\n#define ABS_VAL(x) _Generic((x), \\\n    int: abs_i, \\\n    long long: abs_ll, \\\n    double: abs_d \\\n)(x)",
      "harness": "#include <stdio.h>\nint main(void) {\n    int n = -7;\n    int r0 = ABS_VAL(n++);\n    printf(\"%s:0:%d,%d\\n\", (r0 == 7 && n == -6) ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0, n);\n    long long r1 = ABS_VAL(-10000000000LL);\n    double r2 = ABS_VAL(-3.5);\n    int ok1 = (r1 == 10000000000LL && r2 == 3.5);\n    printf(\"%s:1:%lld,%.1f\\n\", ok1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1, r2);\n    return 0;\n}",
      "testLabels": [
        "int 仅求值一次",
        "long long 与 double 精度正确"
      ],
      "explanation": "_Generic 选出具体内联函数后再传入 (x)，既类型安全又避免多次求值副作用。"
    },
    {
      "id": "c-ch8-c2",
      "type": "code",
      "title": "实现安全 ASSERT_CHECK 宏",
      "desc": "用 <code>do { ... } while (0)</code> 编写宏 <code>CHECK_ZERO(expr, fail_cnt)</code>：当 <code>(expr) != 0</code> 时使 <code>(fail_cnt)++</code>；且必须确保传入的 <code>expr</code> 最多求值一次、可放在无大括号的 <code>if-else</code> 间编译通过。",
      "starterCode": "#define CHECK_ZERO(expr, fail_cnt) ((void)0)",
      "solution": "#define CHECK_ZERO(expr, fail_cnt) do { if ((expr) != 0) (fail_cnt)++; } while (0)",
      "harness": "#include <stdio.h>\nstatic int side_cnt = 0;\nstatic int probe(int v) { side_cnt++; return v; }\nint main(void) {\n    int fails = 0;\n    if (1)\n        CHECK_ZERO(probe(1), fails);\n    else\n        fails = 99;\n    CHECK_ZERO(probe(0), fails);\n    int ok0 = (fails == 1 && side_cnt == 2);\n    printf(\"%s:0:%d,%d\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", fails, side_cnt);\n    return 0;\n}",
      "testLabels": [
        "if-else 语法安全且只求值一次"
      ],
      "explanation": "do-while(0) 内条件求值 (expr) 只在 if 括号内出现一次。"
    }
  ]
};
