window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch1",
  "chapterNum": "第 1 章",
  "title": "编译模型、定宽整数与未定义行为防线",
  "prev": null,
  "next": {
    "dir": "ch2",
    "label": "第 2 章 · 函数、作用域与可变参数"
  },
  "sections": [
    {
      "id": "types-widths",
      "title": "定宽整数与跨平台格式符",
      "lead": "永远不要假设 long 是 64 位或 char 默认带符号；协议和存储代码统一使用 <stdint.h> 与 <inttypes.h>。",
      "blocks": [
        {
          "type": "p",
          "html": "Windows LLP64 下 <code>long</code> 为 32 位，Linux LP64 下却为 64 位；同样 <code>char</code> 在 x86 GCC 上默认有符号，而在 ARM64 Linux 上默认无符号。工程代码用 <code>int32_t</code>、<code>uint64_t</code>、<code>size_t</code> 锁死宽度，配合 <code>PRIu64</code> / <code>%zu</code> 实现零警告跨平台打印。"
        },
        {
          "type": "table",
          "headers": [
            "类型",
            "头文件",
            "正确 printf 格式符",
            "典型用途"
          ],
          "rows": [
            [
              "<code>uint32_t / int64_t</code>",
              "<code>&lt;stdint.h&gt;</code>",
              "<code>PRIu32 / PRId64</code>（<code>&lt;inttypes.h&gt;</code>）",
              "协议包头、持久化格式"
            ],
            [
              "<code>size_t</code>",
              "<code>&lt;stddef.h&gt;</code>",
              "<code>%zu</code>",
              "对象字节大小、数组下标"
            ],
            [
              "<code>ptrdiff_t</code>",
              "<code>&lt;stddef.h&gt;</code>",
              "<code>%td</code>",
              "同数组两指针差值"
            ],
            [
              "<code>bool</code>",
              "<code>&lt;stdbool.h&gt;</code>",
              "<code>%d</code> 或三元转字符",
              "逻辑状态标记（C17 必需头文件）"
            ]
          ]
        },
        {
          "type": "code",
          "name": "ch1_fixed_types.c",
          "code": "#include <inttypes.h>\n#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n#include <stdio.h>\n\nint main(void) {\n    uint64_t pkt_id = 1000000007ULL;\n    int32_t delta = -42;\n    size_t payload_bytes = 256;\n    bool ok = true;\n\n    printf(\"id=%\" PRIu64 \" delta=%\" PRId32 \" len=%zu ok=%s\\n\",\n           pkt_id, delta, payload_bytes, ok ? \"true\" : \"false\");\n    return 0;\n}",
          "expected": "id=1000000007 delta=-42 len=256 ok=true"
        }
      ]
    },
    {
      "id": "promotion-ub",
      "title": "整数提升、Usual Arithmetic Conversions 与 UB 防线",
      "lead": "C 最隐蔽的 Bug 往往出自“小整数提升 + 有符号/无符号混算”和有符号溢出 UB。",
      "blocks": [
        {
          "type": "cards",
          "items": [
            {
              "icon": "1",
              "title": "Integer Promotion",
              "desc": "小于 int 的整数（uint8_t/int16_t）参与算术前都会先提升为 int。"
            },
            {
              "icon": "2",
              "title": "Usual Conversions",
              "desc": "int 与 unsigned int（同秩）混算时，int 被静默转成极大的 unsigned。"
            },
            {
              "icon": "3",
              "title": "Signed Overflow = UB",
              "desc": "有符号整数溢出属于未定义行为，开启 -O2 后编译器可直接删掉溢出检查！"
            }
          ]
        },
        {
          "type": "code",
          "name": "ch1_promotion_ub.c",
          "code": "#include <limits.h>\n#include <stdbool.h>\n#include <stdint.h>\n#include <stdio.h>\n\nstatic bool safe_add_i32(int32_t a, int32_t b, int32_t *out) {\n    if ((b > 0 && a > INT32_MAX - b) || (b < 0 && a < INT32_MIN - b)) {\n        return false;\n    }\n    *out = a + b;\n    return true;\n}\n\nint main(void) {\n    int32_t a = -1;\n    uint32_t b = 10u;\n    // a < b 若直接写，a 会被隐式转为 UINT32_MAX，结果令人意外\n    printf(\"naive=%s fixed=%s\\n\",\n           (a < (int32_t)b) ? \"lt\" : \"ge\",\n           ((uint32_t)a < b) ? \"lt\" : \"ge\");\n\n    int32_t res = 0;\n    bool ok1 = safe_add_i32(INT32_MAX, 1, &res);\n    bool ok2 = safe_add_i32(100, 23, &res);\n    printf(\"ovf=%d ok=%d sum=%d\\n\", ok1 ? 1 : 0, ok2 ? 1 : 0, res);\n    return 0;\n}",
          "expected": "naive=lt fixed=ge\novf=0 ok=1 sum=123"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "所有未定义行为在调试模式看似正常，在 -O2 下随时翻转。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "四大高危 UB",
          "body": "① 有符号整数溢出与左移负数；② 移位位数 >= 类型位宽（如 <code>1u << 32</code>）；③ 未初始化局部变量读取；④ 非 <code>char/unsigned char</code> 指针违反 Strict Aliasing。"
        },
        {
          "type": "code",
          "name": "ch1_safe_shift.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n\nstatic uint32_t safe_shl32(uint32_t v, unsigned s) {\n    if (s >= 32u) return 0u;\n    return v << s;\n}\n\nint main(void) {\n    printf(\"shl3=%u shl32=%u\\n\", safe_shl32(3u, 4u), safe_shl32(3u, 32u));\n    return 0;\n}",
          "expected": "shl3=48 shl32=0"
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
      "id": "c-ch1-e1",
      "type": "chooser",
      "title": "跨平台打印 uint64_t",
      "desc": "在 C17 工程代码中，以下哪种方式可确保 Windows 与 Linux 均零警告打印 <code>uint64_t x</code>？",
      "options": [
        "printf(\"%lu\", x);",
        "printf(\"%llu\", x);",
        "printf(\"%\" PRIu64, x);",
        "printf(\"%zd\", x);"
      ],
      "answer": 2,
      "explanation": "PRIu64 定义在 &lt;inttypes.h&gt; 中，会根据目标平台自动展开为合适的格式字符串。"
    },
    {
      "id": "c-ch1-e2",
      "type": "chooser",
      "title": "有符号溢出与编译器优化",
      "desc": "若写出 <code>if (x + 1 &lt; x)</code> 检查 <code>int x</code> 溢出，开启 <code>-O2</code> 后最可能发生什么？",
      "options": [
        "保证准确返回 true",
        "触发硬件异常中止",
        "编译器假定有符号溢出不会发生，直接将该条件折叠为永假（false）",
        "自动转成无符号计算"
      ],
      "answer": 2,
      "explanation": "有符号整数溢出属于未定义行为（UB），优化器有合法权利假设它绝不发生并删除溢出检测分支。"
    },
    {
      "id": "c-ch1-e3",
      "type": "chooser",
      "title": "无符号与有符号比较",
      "desc": "在 32 位平台上，<code>int a = -1; unsigned b = 1u;</code>，表达式 <code>a &lt; b</code> 的求值结果是？",
      "options": [
        "1（真）",
        "0（假）",
        "编译错误",
        "取决于大小端"
      ],
      "answer": 1,
      "explanation": "int 会先被通常算术转换变为 unsigned（UINT_MAX），UINT_MAX &lt; 1u 为假（0）。"
    },
    {
      "id": "c-ch1-e4",
      "type": "chooser",
      "title": "Strict Aliasing 例外指针",
      "desc": "C17 允许通过哪种指针访问任意对象的底层字节表示而不违反严格别名规则？",
      "options": [
        "float *",
        "unsigned char * / uint8_t *",
        "int32_t *",
        "long *"
      ],
      "answer": 1,
      "explanation": "字符类型（char / unsigned char）指针是标准允许用来按字节检查任何对象表示的通道。"
    },
    {
      "id": "c-ch1-e5",
      "type": "fill",
      "title": "补全安全移位判断",
      "desc": "避免 32 位移位越界 UB，填写判断边界值。",
      "question": "uint32_t shl32(uint32_t v, unsigned s) {\n    return (s >= ___) ? 0u : (v << s);\n}",
      "blanks": [
        "32",
        "32u"
      ],
      "explanation": "移位位数大于或等于类型位宽（32）属于未定义行为。"
    },
    {
      "id": "c-ch1-e6",
      "type": "fill",
      "title": "size_t 格式占位符",
      "desc": "使用标准格式符打印 <code>size_t n</code>。",
      "question": "printf(\"bytes=___\\n\", n);",
      "blanks": [
        "%zu"
      ],
      "explanation": "C99/C17 规定 size_t 必须使用长度修饰符 z 搭配 u，即 %zu。"
    },
    {
      "id": "c-ch1-e7",
      "type": "fill",
      "title": "C17 编译期断言关键字",
      "desc": "填写 C11/C17 原生编译期静态断言关键字（无需宏头）。",
      "question": "___(sizeof(uint64_t) == 8, \"require 64-bit\");",
      "blanks": [
        "_Static_assert"
      ],
      "explanation": "_Static_assert 是 C11/C17 核心关键字，可在编译期检查不变量。"
    },
    {
      "id": "c-ch1-c1",
      "type": "code",
      "title": "无 UB 有符号 32 位加法检测",
      "desc": "实现 <code>bool checked_add_i32(int32_t a, int32_t b, int32_t *out)</code>：若发生溢出返回 <code>false</code> 且不修改 <code>*out</code>，未溢出则写入 <code>*out</code> 并返回 <code>true</code>。",
      "starterCode": "#include <stdbool.h>\n#include <stdint.h>\n\nbool checked_add_i32(int32_t a, int32_t b, int32_t *out) {\n    // 禁止先算 a + b 再判断！\n    (void)a; (void)b; (void)out;\n    return false;\n}",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nbool checked_add_i32(int32_t a, int32_t b, int32_t *out) {\n    if ((b > 0 && a > INT32_MAX - b) || (b < 0 && a < INT32_MIN - b)) {\n        return false;\n    }\n    *out = a + b;\n    return true;\n}",
      "harness": "#include <stdbool.h>\n#include <stdio.h>\nint main(void) {\n    int32_t r = 77;\n    bool ok0 = !checked_add_i32(INT32_MAX, 1, &r) && r == 77;\n    printf(\"%s:0:%s\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", ok0 ? \"overflow blocked\" : \"bad|overflow\");\n    bool ok1 = !checked_add_i32(INT32_MIN, -1, &r) && r == 77;\n    printf(\"%s:1:%s\\n\", ok1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", ok1 ? \"underflow blocked\" : \"bad|underflow\");\n    bool ok2 = checked_add_i32(120, -45, &r) && r == 75;\n    printf(\"%s:2:%s\\n\", ok2 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", ok2 ? \"75\" : \"bad|75\");\n    return 0;\n}",
      "testLabels": [
        "上溢拦截",
        "下溢拦截",
        "正常计算 120 + (-45)"
      ],
      "explanation": "必须先在不溢出的条件下比较 a 与 INT32_MAX - b / INT32_MIN - b，绝不能在加法后才判断。"
    },
    {
      "id": "c-ch1-c2",
      "type": "code",
      "title": "饱和转换 uint64_t → uint16_t",
      "desc": "实现 <code>uint16_t clamp_u16(uint64_t x)</code>：若 <code>x &gt; UINT16_MAX</code> 返回 <code>UINT16_MAX</code>，否则精确返回 <code>(uint16_t)x</code>（避免静默高位截断）。",
      "starterCode": "#include <stdint.h>\n\nuint16_t clamp_u16(uint64_t x) {\n    (void)x;\n    return 0;\n}",
      "solution": "#include <stdint.h>\n\nuint16_t clamp_u16(uint64_t x) {\n    if (x > UINT16_MAX) return UINT16_MAX;\n    return (uint16_t)x;\n}",
      "harness": "#include <stdbool.h>\n#include <stdio.h>\nint main(void) {\n    uint16_t a = clamp_u16(0);\n    printf(\"%s:0:%u\\n\", a == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", a);\n    uint16_t b = clamp_u16(70000ULL);\n    printf(\"%s:1:%u\\n\", b == 65535 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b);\n    uint16_t c = clamp_u16(42000ULL);\n    printf(\"%s:2:%u\\n\", c == 42000 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c);\n    return 0;\n}",
      "testLabels": [
        "边界 0",
        "超限饱和 70000",
        "范围内原样返回 42000"
      ],
      "explanation": "在收窄强转前做上界检查并饱和截断，能彻底消除网络包长度字段或端口号回绕漏洞。"
    }
  ]
};
