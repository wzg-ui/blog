window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch3",
  "chapterNum": "第 3 章",
  "title": "指针、对象内存布局与生命周期",
  "prev": {
    "dir": "ch2",
    "label": "第 2 章 · 函数、引用与 Lambda"
  },
  "next": {
    "dir": "ch4",
    "label": "第 4 章 · 面向对象、多态与接口设计"
  },
  "sections": [
    {
      "id": "layout-align",
      "title": "结构体对齐、Padding 与字段排布优化",
      "lead": "成员声明顺序直接决定结构体占用的内存体积与 Cache 行利用率。",
      "blocks": [
        {
          "type": "p",
          "html": "每个基本类型都有其对齐要求（<code>alignof(T)</code>），结构体总大小必须是其最大成员对齐数的整数倍。按字段尺寸从大到小排列成员往往能白省 30%–50% 内存。"
        },
        {
          "type": "code",
          "name": "ch3_layout.cpp",
          "code": "#include <cstddef>\n#include <cstdint>\n#include <iostream>\n\nstruct BadPacket {\n    uint8_t flag;   // +0, 7B padding\n    uint64_t seq;   // +8\n    uint8_t kind;   // +16, 7B tail padding -> sizeof = 24\n};\n\nstruct GoodPacket {\n    uint64_t seq;   // +0\n    uint8_t flag;   // +8\n    uint8_t kind;   // +9, 6B tail padding -> sizeof = 16\n};\n\nint main() {\n    std::cout << \"Bad=\" << sizeof(BadPacket)\n              << \" Good=\" << sizeof(GoodPacket)\n              << \" seq_off=\" << offsetof(GoodPacket, seq) << '\\n';\n    return 0;\n}",
          "expected": "Bad=24 Good=16 seq_off=0"
        },
        {
          "type": "stepAnim",
          "id": "anim-cpp-align",
          "title": "结构体成员重排与 Padding 消除演示",
          "sub": "对比 BadPacket (24B) 与 GoodPacket (16B) 的内存填充差异",
          "scenarios": [
            {
              "label": "Bad vs Good 字段布局对比",
              "code": [
                "struct BadPacket {",
                "    uint8_t  flag; // 1B + 7B pad",
                "    uint64_t seq;  // 8B (8B align)",
                "    uint8_t  kind; // 1B + 7B pad -> 24B",
                "};",
                "struct GoodPacket {",
                "    uint64_t seq;  // 8B",
                "    uint8_t  flag; // 1B",
                "    uint8_t  kind; // 1B + 6B pad -> 16B",
                "};"
              ],
              "steps": [
                {
                  "hl": [
                    2
                  ],
                  "desc": "BadPacket: flag 放在偏移 0 占 1B；紧接着 seq 需要 8 字节对齐，因此 1..7 填满 7B padding。",
                  "slots": [
                    {
                      "name": "BadPacket [0..7]",
                      "state": "is-mut",
                      "badge": "1B + 7B pad",
                      "val": "flag | [pad x7]",
                      "note": "浪费 7 字节空闲孔洞"
                    }
                  ]
                },
                {
                  "hl": [
                    3,
                    4
                  ],
                  "desc": "BadPacket: seq 占 [8..15]，kind 占 [16]；总大小须是 max_align(8) 的倍数，末尾再填 7B -> 24 字节。",
                  "slots": [
                    {
                      "name": "BadPacket [0..23]",
                      "state": "is-error",
                      "badge": "sizeof = 24",
                      "val": "flag(1)+pad(7)+seq(8)+kind(1)+pad(7)",
                      "note": "一共浪费 14 字节"
                    }
                  ]
                },
                {
                  "hl": [
                    7,
                    8,
                    9
                  ],
                  "desc": "GoodPacket 按降序排列：seq 占 [0..7]，两个 1B 字段紧挨着放入 [8..9]，末尾仅补 6B 到 16 字节！",
                  "slots": [
                    {
                      "name": "GoodPacket [0..15]",
                      "state": "is-ok",
                      "badge": "sizeof = 16",
                      "val": "seq(8)+flag(1)+kind(1)+pad(6)",
                      "note": "百万级对象直接省下 8MB 内存"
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
      "id": "bitcast-ub",
      "title": "严格别名规则（Strict Aliasing）与 std::bit_cast",
      "lead": "禁止用 *(uint32_t*)&float_val 强转读二进制位！C++20 使用零开销且完全合法的 std::bit_cast。",
      "blocks": [
        {
          "type": "code",
          "name": "ch3_bitcast.cpp",
          "code": "#include <bit>\n#include <cstdint>\n#include <iomanip>\n#include <iostream>\n\nint main() {\n    float f = -2.5f;\n    // 安全合规的 C++20 位模式读取（编译期也可执行）\n    uint32_t bits = std::bit_cast<uint32_t>(f);\n    std::cout << \"0x\" << std::hex << bits << '\\n';\n    return 0;\n}",
          "expected": "0xc0200000"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 3 章内存安全与生命周期红线。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "reinterpret_cast 类型双关触发 Strict Aliasing UB",
          "body": "除 <code>char*</code> / <code>unsigned char*</code> / <code>std::byte*</code> 外，通过不相关类型的指针读写同一内存属于未定义行为，开启 <code>-O2</code> 后编译器会假设两指针不别名而直接删掉你的读取逻辑！请用 <code>std::bit_cast</code> 或 <code>std::memcpy</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "数组参数退化为指针丢掉长度信息",
          "body": "写 <code>void parse(int arr[10])</code> 时，<code>sizeof(arr)</code> 是 8（指针大小），不是 40！现代工程接口请一律改用 <code>std::span&lt;int&gt;</code>。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线编译判题编程题，全部通过即掌握本章工程要点。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "cpp-ch3-q1",
      "type": "chooser",
      "title": "以下哪种做法是 C++20 中合法且无 UB 的 float 到 uint32_t 位模式读取？",
      "options": [
        "*(uint32_t*)&f",
        "reinterpret_cast<uint32_t&>(f)",
        "std::bit_cast<uint32_t>(f)",
        "union { float f; uint32_t u; } 直接跨成员读取"
      ],
      "answer": 2,
      "explanation": "std::bit_cast 是 C++20 标准专门提供的零成本位解释原语；C++ 中通过 union 读非活跃成员同样是 UB。"
    },
    {
      "id": "cpp-ch3-q2",
      "type": "chooser",
      "title": "struct S { char a; int b; char c; }; 在常规 64 位平台上（alignof(int)==4），sizeof(S) 为？",
      "options": [
        "6",
        "8",
        "12",
        "16"
      ],
      "answer": 2,
      "explanation": "a(1)+pad(3)+b(4)+c(1)+pad(3) = 12 字节；把 a 和 c 挨一起可缩为 8 字节。"
    },
    {
      "id": "cpp-ch3-q3",
      "type": "chooser",
      "title": "严格别名规则下，允许别名指向任意类型对象底层字节的指针类型是？",
      "options": [
        "void* 与 int*",
        "std::byte* 与 unsigned char*",
        "uint32_t*",
        "float*"
      ],
      "answer": 1,
      "explanation": "标准特许 char*、unsigned char*、std::byte* 检查任意对象的原始字节表示。"
    },
    {
      "id": "cpp-ch3-q4",
      "type": "chooser",
      "title": "函数形参写成 void process(uint8_t buf[64]) 时，函数内部 sizeof(buf) 的值为（64 位平台）？",
      "options": [
        "64",
        "8",
        "1",
        "编译错误"
      ],
      "answer": 1,
      "explanation": "函数形参中的数组会退化为裸指针 uint8_t*，因此 sizeof(buf) == sizeof(void*) == 8。"
    },
    {
      "id": "cpp-ch3-f1",
      "type": "fill",
      "title": "获取结构体成员在对象起始处的字节偏移",
      "code": "size_t off = ____(Packet, payload_len);",
      "blanks": [
        {
          "answer": "offsetof",
          "accepts": [
            "offsetof"
          ]
        }
      ],
      "explanation": "offsetof 定义在 <cstddef>，用于标准布局类型的静态偏移检查。"
    },
    {
      "id": "cpp-ch3-f2",
      "type": "fill",
      "title": "显式指定结构体按 64 字节缓存行对齐",
      "code": "struct ____(64) Counter {\n    uint64_t value;\n};",
      "blanks": [
        {
          "answer": "alignas",
          "accepts": [
            "alignas"
          ]
        }
      ],
      "explanation": "alignas(64) 是消除多线程伪共享的关键字。"
    },
    {
      "id": "cpp-ch3-f3",
      "type": "fill",
      "title": "查询类型 T 的字节对齐要求",
      "code": "constexpr size_t a = ____(double);",
      "blanks": [
        {
          "answer": "alignof",
          "accepts": [
            "alignof"
          ]
        }
      ],
      "explanation": "alignof(T) 返回该类型对象在内存中要求的最小对齐字节数。"
    },
    {
      "id": "cpp-ch3-c1",
      "type": "code",
      "title": "使用 std::bit_cast 解码 IEEE 754 float 的符号、指数和尾数",
      "desc": "实现 <code>struct FloatParts { uint32_t sign, exp, frac; }; FloatParts unpack_f32(float x)</code>：用 <code>std::bit_cast&lt;uint32_t&gt;</code> 提取符号位（bit 31）、8 位指数（bit 30..23）和 23 位尾数（bit 22..0）。",
      "starterCode": "#include <bit>\n#include <cstdint>\n\nstruct FloatParts {\n    uint32_t sign, exp, frac;\n};\n\nFloatParts unpack_f32(float x) {\n    return {0, 0, 0};\n}",
      "solution": "#include <bit>\n#include <cstdint>\n\nstruct FloatParts {\n    uint32_t sign, exp, frac;\n};\n\nFloatParts unpack_f32(float x) {\n    uint32_t u = std::bit_cast<uint32_t>(x);\n    return {\n        (u >> 31) & 1u,\n        (u >> 23) & 0xFFu,\n        u & 0x7FFFFFu\n    };\n}",
      "harness": "#include <iostream>\nint main() {\n    auto p1 = unpack_f32(1.0f);\n    bool ok1 = (p1.sign == 0 && p1.exp == 127 && p1.frac == 0);\n    auto p2 = unpack_f32(-2.5f);\n    bool ok2 = (p2.sign == 1 && p2.exp == 128 && p2.frac == (1u << 21));\n    std::cout << (ok1 ? \"@@CASE_PASS:0:0,127,0\" : \"@@CASE_FAIL:0:0,127,0|err\") << \"\\n\";\n    std::cout << (ok2 ? \"@@CASE_PASS:1:1,128,2097152\" : \"@@CASE_FAIL:1:1,128,2097152|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "1.0f -> sign=0 exp=127 frac=0",
        "-2.5f -> sign=1 exp=128 frac=2^21"
      ],
      "explanation": "std::bit_cast 让位级拆解在不触发 strict aliasing UB 的前提下生成零冗余机器指令。"
    },
    {
      "id": "cpp-ch3-c2",
      "type": "code",
      "title": "计算结构体手动字节对齐步长",
      "desc": "编写函数 <code>constexpr size_t align_up(size_t size, size_t alignment)</code>（已知 alignment 为 2 的幂次）：返回向上对齐到 alignment 倍数的最小字节数。例如 align_up(13, 8) == 16，align_up(16, 8) == 16。",
      "starterCode": "#include <cstddef>\n\nconstexpr size_t align_up(size_t size, size_t alignment) {\n    return size;\n}",
      "solution": "#include <cstddef>\n\nconstexpr size_t align_up(size_t size, size_t alignment) {\n    return (size + alignment - 1) & ~(alignment - 1);\n}",
      "harness": "#include <iostream>\nint main() {\n    struct Case { size_t s, a, exp; } cases[] = {{13,8,16},{16,8,16},{0,16,0},{1,64,64}};\n    for (int i = 0; i < 4; ++i) {\n        size_t got = align_up(cases[i].s, cases[i].a);\n        if (got == cases[i].exp) std::cout << \"@@CASE_PASS:\" << i << \":\" << got << \"\\n\";\n        else std::cout << \"@@CASE_FAIL:\" << i << \":\" << cases[i].exp << \"|\" << got << \"\\n\";\n    }\n    return 0;\n}",
      "testLabels": [
        "13->16 (align 8)",
        "16->16 (align 8)",
        "0->0 (align 16)",
        "1->64 (align 64)"
      ],
      "explanation": "(size + alignment - 1) & ~(alignment - 1) 是内存分配器与内核最常用的零分支位运算对齐公式。"
    }
  ]
};
