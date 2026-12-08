window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch4",
  "chapterNum": "第 4 章",
  "title": "结构体对齐、联合体与灵活数组成员",
  "prev": {
    "dir": "ch3",
    "label": "第 3 章 · 指针、const 与 restrict"
  },
  "next": {
    "dir": "ch5",
    "label": "第 5 章 · 动态内存、goto cleanup 与 Arena"
  },
  "sections": [
    {
      "id": "struct-align",
      "title": "字段顺序决定 padding 大小：offsetof 与 _Alignof",
      "lead": "仅仅重排结构体字段顺序，常常能白赚 30%–50% 内存缩减。",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "c-struct-anim",
          "title": "对齐填充（Padding）对比：24B vs 16B",
          "sub": "对比同样 3 个字段 {uint8_t, uint64_t, uint8_t} 按乱序 vs 降序排列的字节布局",
          "scenarios": [
            {
              "label": "乱序 vs 优化",
              "codeLines": [
                "struct Bad  { uint8_t a; uint64_t b; uint8_t c; };",
                "struct Good { uint64_t b; uint8_t a; uint8_t c; };"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "Bad：a 占 offset 0（1B），为让 8B 对齐的 b 落在 8 的倍数，offset 1..7 被填入 7 字节空洞；c 在 16，尾部再补 7 字节对齐到 8 的倍数，总计 <strong>24 字节</strong>。",
                  "states": [
                    {
                      "name": "Bad.a / pad",
                      "badge": "0..7",
                      "value": "1B + 7B padding",
                      "status": "warn"
                    },
                    {
                      "name": "Bad.b",
                      "badge": "8..15",
                      "value": "8B (align 8)",
                      "status": "active"
                    },
                    {
                      "name": "Bad.c / tail",
                      "badge": "16..23",
                      "value": "1B + 7B tail pad = 24B",
                      "status": "err"
                    }
                  ]
                },
                {
                  "hl": 2,
                  "desc": "Good：把大对齐字段放最前，b 在 0..7，a 与 c 紧邻占 8..9，仅尾部补 6B 到 16，总计 <strong>16 字节</strong>。",
                  "states": [
                    {
                      "name": "Good.b",
                      "badge": "0..7",
                      "value": "8B",
                      "status": "active"
                    },
                    {
                      "name": "Good.a + c",
                      "badge": "8..9",
                      "value": "2B 无内洞",
                      "status": "ok"
                    },
                    {
                      "name": "tail pad",
                      "badge": "10..15",
                      "value": "6B tail = 16B (省 33%)",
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
          "name": "ch4_align.c",
          "code": "#include <stdalign.h>\n#include <stddef.h>\n#include <stdint.h>\n#include <stdio.h>\n\nstruct Bad  { uint8_t a; uint64_t b; uint8_t c; };\nstruct Good { uint64_t b; uint8_t a; uint8_t c; };\n\nint main(void) {\n    printf(\"Bad=%zu (off_b=%zu) Good=%zu (off_a=%zu, align=%zu)\\n\",\n           sizeof(struct Bad), offsetof(struct Bad, b),\n           sizeof(struct Good), offsetof(struct Good, a),\n           alignof(struct Good));\n    return 0;\n}",
          "expected": "Bad=24 (off_b=8) Good=16 (off_a=8, align=8)"
        }
      ]
    },
    {
      "id": "fam-union",
      "title": "标签联合体（Tagged Union）与灵活数组成员（FAM）",
      "lead": "这是 C 实现多态数据包与零额外指针变长缓冲区的两大核心手法。",
      "blocks": [
        {
          "type": "p",
          "html": "C99/C17 规定结构体最后一个成员允许写为不指定长度的 <code>uint8_t data[];</code>（Flexible Array Member）。分配 <code>malloc(sizeof(struct Frame) + len)</code> 只需<strong>一次堆分配</strong>即可同时容纳头部与变长载荷，且释放也只需一次 <code>free</code>。"
        },
        {
          "type": "code",
          "name": "ch4_fam_union.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nenum MsgKind { MSG_INT = 1, MSG_TEXT = 2 };\n\nstruct Msg {\n    enum MsgKind kind;\n    union {\n        int64_t num;\n        char text[16];\n    } as;\n};\n\nstruct Blob {\n    size_t len;\n    uint8_t bytes[]; // Flexible Array Member\n};\n\nint main(void) {\n    struct Msg m = { .kind = MSG_INT, .as.num = 404 };\n    printf(\"kind=%d num=%lld\\n\", m.kind, (long long)m.as.num);\n\n    struct Blob *b = malloc(sizeof(*b) + 4);\n    if (!b) return 1;\n    b->len = 4;\n    memcpy(b->bytes, \"CAFE\", 4);\n    printf(\"blob_len=%zu first=%c last=%c\\n\", b->len, b->bytes[0], b->bytes[3]);\n    free(b);\n    return 0;\n}",
          "expected": "kind=1 num=404\nblob_len=4 first=C last=E"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "严禁直接 memcmp 两个含 padding 的结构体，也不要用 union 做未保证公共前缀的强转。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "memcmp 比较结构体坑",
          "body": "局部初始化如 <code>struct Bad x = {1, 2, 3};</code> 后，即使字段相等，padding 字节里的垃圾内容在逐字段赋值时可能不同！需要逐字段比较或先 <code>memset(&x, 0, sizeof(x))</code>。"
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
      "id": "c-ch4-e1",
      "type": "chooser",
      "title": "查看字段字节偏移",
      "desc": "C17 标准提供的在编译期获取结构体成员 byte offset 的宏位于哪个头文件、叫什么名字？",
      "options": [
        "&lt;stdlib.h&gt; / byteof()",
        "&lt;stddef.h&gt; / offsetof(type, member)",
        "&lt;stdint.h&gt; / alignof()",
        "&lt;string.h&gt; / memoff()"
      ],
      "answer": 1,
      "explanation": "offsetof 定义在 &lt;stddef.h&gt; 中，返回一个 size_t 编译期常量。"
    },
    {
      "id": "c-ch4-e2",
      "type": "chooser",
      "title": "灵活数组成员（FAM）的位置规定",
      "desc": "在 C17 结构体中声明 <code>uint8_t data[];</code>，以下哪项规定正确？",
      "options": [
        "可以放在结构体中间任意字段后",
        "可以是结构体唯一的成员",
        "必须放在含至少一个其它命名成员的结构体最后一位",
        "sizeof(struct) 会按 1 字节额外计入 data"
      ],
      "answer": 2,
      "explanation": "FAM 必须是至少拥有一个其它成员的结构体的最后一个成员，且 sizeof(struct) 不计入它。"
    },
    {
      "id": "c-ch4-e3",
      "type": "chooser",
      "title": "为什么不直接用 memcmp 判结构体相等",
      "desc": "对包含不同大小字段的 <code>struct</code> 直接 <code>memcmp(&a, &b, sizeof(a))</code> 可能失败的根本原因是？",
      "options": [
        "memcmp 只能比较字符串",
        "结构体内的 padding 字节可能包含未初始化残留值",
        "uint64_t 不能按字节比较",
        "会触发段错误"
      ],
      "answer": 1,
      "explanation": "对齐产生的填充空洞字节值是不确定的，哪怕所有公开字段完全一致。"
    },
    {
      "id": "c-ch4-e4",
      "type": "chooser",
      "title": "指定初始化器（Designated Initializer）",
      "desc": "C17 初始化 <code>struct Point { int x, y; } p = { .y = 9 };</code> 后，<code>p.x</code> 的值是？",
      "options": [
        "未定义垃圾值",
        "9",
        "0",
        "编译报错"
      ],
      "answer": 2,
      "explanation": "一旦使用聚合初始化器（包括指定初始化器），未列出的成员全被值初始化为 0。"
    },
    {
      "id": "c-ch4-e5",
      "type": "fill",
      "title": "计算 struct Packet 总对齐后最小字节",
      "desc": "结构体含 <code>uint16_t a; uint32_t b; uint16_t c;</code>，共占多少字节？（填入优化前总大小）",
      "question": "// sizeof(struct { uint16_t a; uint32_t b; uint16_t c; }) == ___",
      "blanks": [
        "12"
      ],
      "explanation": "a(0..1) + 2B pad + b(4..7) + c(8..9) + 2B tail pad = 12B。"
    },
    {
      "id": "c-ch4-e6",
      "type": "fill",
      "title": "为 FAM 结构体分配完整空间",
      "desc": "为含 <code>size_t n; int vals[];</code> 的 <code>struct Vec</code> 分配能装 k 个 int 的单次内存。",
      "question": "struct Vec *v = malloc(sizeof(*v) + k * ___);",
      "blanks": [
        "sizeof(int)",
        "sizeof(v->vals[0])"
      ],
      "explanation": "sizeof(*v) 仅含头部（不含 FAM），需加上载荷字节数 k * sizeof(int)。"
    },
    {
      "id": "c-ch4-e7",
      "type": "fill",
      "title": "查询类型的对齐要求",
      "desc": "使用 &lt;stdalign.h&gt; 宏获取 struct Good 的对齐字节数。",
      "question": "size_t al = ___(struct Good);",
      "blanks": [
        "alignof",
        "_Alignof"
      ],
      "explanation": "<stdalign.h> 将 _Alignof 定义为可读的 alignof 宏。"
    },
    {
      "id": "c-ch4-c1",
      "type": "code",
      "title": "紧凑化重排结构并实现构造",
      "desc": "给出 <code>struct CompactCfg { uint64_t trace_id; uint16_t port; uint8_t flags; uint8_t version; };</code>（已定义）。实现 <code>struct CompactCfg make_cfg(uint64_t id, uint16_t port, uint8_t flags)</code>，把 version 设为 1；并返回 <code>sizeof(struct CompactCfg)</code> 应为 16。",
      "starterCode": "#include <stdint.h>\n\nstruct CompactCfg {\n    uint64_t trace_id;\n    uint16_t port;\n    uint8_t flags;\n    uint8_t version;\n};\n\nstruct CompactCfg make_cfg(uint64_t id, uint16_t port, uint8_t flags) {\n    struct CompactCfg cfg = {0};\n    (void)id; (void)port; (void)flags;\n    return cfg;\n}",
      "solution": "#include <stdint.h>\n\nstruct CompactCfg {\n    uint64_t trace_id;\n    uint16_t port;\n    uint8_t flags;\n    uint8_t version;\n};\n\nstruct CompactCfg make_cfg(uint64_t id, uint16_t port, uint8_t flags) {\n    return (struct CompactCfg){\n        .trace_id = id,\n        .port = port,\n        .flags = flags,\n        .version = 1,\n    };\n}",
      "harness": "#include <stdio.h>\n_Static_assert(sizeof(struct CompactCfg) == 16, \"must be 16B\");\nint main(void) {\n    struct CompactCfg c = make_cfg(99ULL, 8080, 0x05);\n    int ok0 = (c.trace_id == 99ULL && c.port == 8080 && c.flags == 5 && c.version == 1);\n    printf(\"%s:0:%llu,%u,%u\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\",\n           (unsigned long long)c.trace_id, c.port, c.version);\n    printf(\"%s:1:%zu\\n\", sizeof(c) == 16 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", sizeof(c));\n    return 0;\n}",
      "testLabels": [
        "指定初始化构造字段正确",
        "结构体紧凑布局 == 16 字节"
      ],
      "explanation": "复合字面量 + 指定初始化器让结构体构造既清晰又可确保零残余垃圾。"
    },
    {
      "id": "c-ch4-c2",
      "type": "code",
      "title": "标签联合体求值器",
      "desc": "下面已定义带标签联合体 <code>struct Val</code>，请实现 <code>int64_t eval_as_i64(const struct Val *v)</code>：若为 <code>VAL_I64</code> 直接返回 <code>v->u.i</code>；若为 <code>VAL_BOOL</code> 返回 <code>v->u.b ? 1 : 0</code>；其余返回 0。",
      "starterCode": "#include <stdbool.h>\n#include <stdint.h>\n\nenum ValKind { VAL_NONE = 0, VAL_I64 = 1, VAL_BOOL = 2 };\n\nstruct Val {\n    enum ValKind kind;\n    union {\n        int64_t i;\n        bool b;\n    } u;\n};\n\nint64_t eval_as_i64(const struct Val *v) {\n    (void)v;\n    return 0;\n}",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nenum ValKind { VAL_NONE = 0, VAL_I64 = 1, VAL_BOOL = 2 };\n\nstruct Val {\n    enum ValKind kind;\n    union {\n        int64_t i;\n        bool b;\n    } u;\n};\n\nint64_t eval_as_i64(const struct Val *v) {\n    if (!v) return 0;\n    switch (v->kind) {\n        case VAL_I64:  return v->u.i;\n        case VAL_BOOL: return v->u.b ? 1 : 0;\n        default:       return 0;\n    }\n}",
      "harness": "#include <stdbool.h>\n#include <stdio.h>\nint main(void) {\n    struct Val v1 = { .kind = VAL_I64, .u.i = -123 };\n    int64_t r0 = eval_as_i64(&v1);\n    printf(\"%s:0:%lld\\n\", r0 == -123 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", (long long)r0);\n    struct Val v2 = { .kind = VAL_BOOL, .u.b = true };\n    int64_t r1 = eval_as_i64(&v2);\n    printf(\"%s:1:%lld\\n\", r1 == 1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", (long long)r1);\n    int64_t r2 = eval_as_i64(NULL);\n    printf(\"%s:2:%lld\\n\", r2 == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", (long long)r2);\n    return 0;\n}",
      "testLabels": [
        "VAL_I64 读取",
        "VAL_BOOL 读取",
        "NULL 防御返回 0"
      ],
      "explanation": "读取 union 必须由外部枚举 tag 门控，严禁读取非当前激活的成员。"
    }
  ]
};
