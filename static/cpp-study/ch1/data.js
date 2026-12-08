window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch1",
  "chapterNum": "第 1 章",
  "title": "基础类型、值语义与现代控制流",
  "prev": null,
  "next": {
    "dir": "ch2",
    "label": "第 2 章 · 函数、引用与 Lambda"
  },
  "sections": [
    {
      "id": "types-brace",
      "title": "定宽整数、{} 防窄化与 enum class",
      "lead": "生产代码禁止依赖裸 long 的平台位宽；统一使用 <cstdint>、花括号初始化与强类型枚举。",
      "blocks": [
        {
          "type": "p",
          "html": "传统 C++ 中 <code>long</code> 在 Windows x64 下是 32 位，在 Linux x64 下却是 64 位。跨平台产品代码必须显式使用 <code>int32_t</code>、<code>uint64_t</code>、<code>size_t</code>。"
        },
        {
          "type": "table",
          "headers": [
            "写法",
            "行为差异",
            "工程规范"
          ],
          "rows": [
            [
              "<code>int x = 3.9;</code>",
              "静默截断为 3，极易埋雷",
              "禁止；开 -Wconversion"
            ],
            [
              "<code>int x{3.9};</code>",
              "编译期直接报错（窄化禁止）",
              "推荐统一使用 {} 初始化"
            ],
            [
              "<code>enum Color { Red };</code>",
              "污染外层作用域且可隐式转 int",
              "禁止；改用 enum class"
            ],
            [
              "<code>enum class Status : uint8_t</code>",
              "作用域隔离 + 底层存储确定（1B）",
              "协议字段 / 状态机标配"
            ]
          ]
        },
        {
          "type": "code",
          "name": "ch1_types.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n\nenum class HttpStatus : uint16_t { Ok = 200, BadRequest = 400, NotFound = 404 };\n\nint main() {\n    int32_t latency_ms{42};\n    uint64_t req_id{1'000'000'007ULL};\n    HttpStatus code{HttpStatus::Ok};\n\n    // std::to_underlying (C++23) 之前使用 static_cast 显式取底层值\n    std::cout << \"id=\" << req_id\n              << \" ms=\" << latency_ms\n              << \" status=\" << static_cast<uint16_t>(code) << '\\n';\n    return 0;\n}",
          "expected": "id=1000000007 ms=42 status=200"
        }
      ]
    },
    {
      "id": "const-auto",
      "title": "constexpr / constinit 与 auto 类型推导",
      "lead": "区分只读承诺（const）、编译期求值能力（constexpr）与强制静态期初始化（constinit）。",
      "blocks": [
        {
          "type": "cards",
          "items": [
            {
              "icon": "C",
              "title": "const",
              "desc": "运行期只读承诺：值可在运行期决定，之后不可通过该名字修改。"
            },
            {
              "icon": "E",
              "title": "constexpr",
              "desc": "可在编译期求值，也可作用于函数；常量上下文强制编译期算出。"
            },
            {
              "icon": "I",
              "title": "constinit",
              "desc": "C++20：保证静态变量在编译期完成初始化，彻底消灭 Static Initialization Order Fiasco，且允许后续修改。"
            }
          ]
        },
        {
          "type": "p",
          "html": "使用 <code>auto</code> 时切记它<strong>默认丢弃顶层 const 与引用</strong>！想原样保留引用应写 <code>const auto&amp;</code> 或 <code>decltype(auto)</code>。"
        },
        {
          "type": "code",
          "name": "ch1_constexpr.cpp",
          "code": "#include <array>\n#include <cstdint>\n#include <iostream>\n\nconstexpr uint64_t pow2(uint32_t exp) {\n    return uint64_t{1} << exp;\n}\n\nconstinit int g_boot_counter = 100; // 编译期完成静态初始化，运行期仍可变\n\nint main() {\n    constexpr std::array<uint64_t, 4> buckets{pow2(4), pow2(8), pow2(10), pow2(12)};\n    const auto& ref = buckets;\n    static_assert(buckets[2] == 1024, \"编译期已算出 2^10\");\n    g_boot_counter += 5;\n    std::cout << ref[0] << \",\" << ref[2] << \",\" << g_boot_counter << '\\n';\n    return 0;\n}",
          "expected": "16,1024,105"
        }
      ]
    },
    {
      "id": "modern-flow",
      "title": "结构化绑定与带初始化器的控制流",
      "lead": "把临时状态与锁/查找结果的作用域精确收紧在 if / switch 语句内部。",
      "blocks": [
        {
          "type": "code",
          "name": "ch1_flow.cpp",
          "code": "#include <iostream>\n#include <string>\n#include <unordered_map>\n\nint main() {\n    std::unordered_map<std::string, int> limits{{\"free\", 100}, {\"pro\", 5000}};\n\n    // 结构化绑定遍历键值\n    for (const auto& [tier, qps] : limits) {\n        if (tier == \"pro\") {\n            std::cout << tier << \":\" << qps << '\\n';\n        }\n    }\n\n    // C++17 带初始化器的 if：it 作用域严格限于 if/else\n    if (auto it = limits.find(\"free\"); it != limits.end()) {\n        std::cout << \"found free=\" << it->second << '\\n';\n    }\n    return 0;\n}",
          "expected": "pro:5000\nfound free=100"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 1 章最常见的 4 个生产级隐蔽 Bug。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "Most Vexing Parse（最令人烦恼的解析）",
          "body": "<code>Timer t();</code> 在 C++ 中会被解析为函数声明，而非默认构造对象！统一用 <code>Timer t{};</code> 可 100% 避免。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "有符号与无符号混比陷阱",
          "body": "<code>-1 < vec.size()</code> 中 <code>-1</code> 会隐式提升为极大的 <code>size_t</code>，结果恒为 <code>false</code>。用 <code>std::cmp_less</code>（C++20）或统一有符号差值比较。"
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
      "id": "cpp-ch1-q1",
      "type": "chooser",
      "title": "下列哪种写法会在编译期直接阻止 double 到 int 的隐式精度丢失？",
      "options": [
        "int n = 3.14;",
        "int n(3.14);",
        "int n{3.14};",
        "auto n = (int)3.14;"
      ],
      "answer": 2,
      "explanation": "列表初始化（花括号 {}）禁止窄化转换（narrowing conversion），编译器必须给出诊断错误。"
    },
    {
      "id": "cpp-ch1-q2",
      "type": "chooser",
      "title": "关于 constexpr 与 constinit 的区别，正确的是？",
      "options": [
        "constinit 变量在运行期不可修改",
        "constexpr 只能修饰内置整数",
        "constinit 保证变量在编译期完成静态初始化，且运行期允许修改",
        "两者不能用于全局静态存储期对象"
      ],
      "answer": 2,
      "explanation": "constinit 只约束初始化时机必须是编译期常量初始化，本身并不隐含 const 只读属性。"
    },
    {
      "id": "cpp-ch1-q3",
      "type": "chooser",
      "title": "已知 int x = 10; int& r = x; auto y = r;，则 y 的类型是？",
      "options": [
        "int&",
        "int",
        "const int&",
        "int&&"
      ],
      "answer": 1,
      "explanation": "auto 按值推导会剥离顶层 const 与引用，若要保留引用须写 auto& 或 decltype(auto)。"
    },
    {
      "id": "cpp-ch1-q4",
      "type": "chooser",
      "title": "比较带符号整数 int offset = -1 与 std::vector<int>::size_type len = 3 时，最安全的是？",
      "options": [
        "offset < len",
        "std::cmp_less(offset, len)",
        "static_cast<size_t>(offset) < len",
        "len > offset"
      ],
      "answer": 1,
      "explanation": "C++20 <utility> 提供的 std::cmp_less 会按照真实数学大小安全比较有符号与无符号整数。"
    },
    {
      "id": "cpp-ch1-f1",
      "type": "fill",
      "title": "定义底层为 uint8_t 的强类型状态枚举",
      "code": "____ class ConnState : ____ {\n    Idle = 0,\n    Active = 1\n};",
      "blanks": [
        {
          "answer": "enum",
          "accepts": [
            "enum"
          ]
        },
        {
          "answer": "uint8_t",
          "accepts": [
            "uint8_t",
            "std::uint8_t"
          ]
        }
      ],
      "explanation": "enum class 指定底层类型可精确控制 ABI 大小与枚举值范围。"
    },
    {
      "id": "cpp-ch1-f2",
      "type": "fill",
      "title": "使用结构化绑定拆解 pair 并以只读引用接收",
      "code": "std::pair<std::string, int> item{\"quota\", 60};\nconst auto& ____ = item;",
      "blanks": [
        {
          "answer": "[key, val]",
          "accepts": [
            "[key, val]",
            "[key,val]",
            "[k, v]",
            "[k,v]"
          ]
        }
      ],
      "explanation": "const auto& [a, b] 直接绑定到 pair 成员，避免字符串拷贝。"
    },
    {
      "id": "cpp-ch1-f3",
      "type": "fill",
      "title": "使用 C++17 带初始化器的 if 语句收紧迭代器作用域",
      "code": "____ (auto it = cfg.find(\"port\"); it != cfg.end()) {\n    return it->second;\n}",
      "blanks": [
        {
          "answer": "if",
          "accepts": [
            "if"
          ]
        }
      ],
      "explanation": "if (init; cond) 让查找句柄 it 在离开 if/else 后立即销毁。"
    },
    {
      "id": "cpp-ch1-c1",
      "type": "code",
      "title": "实现安全版本配置解析器（C++20 cmp_less 与结构化绑定）",
      "desc": "编写函数 <code>int32_t clamp_quota(int64_t requested, uint32_t max_cap)</code>：若 requested < 0 返回 0；若数学上 requested 大于 max_cap 返回 static_cast<int32_t>(max_cap)；否则返回 static_cast<int32_t>(requested)。禁止因有符号/无符号隐式转换导致负数变大！",
      "starterCode": "#include <cstdint>\n#include <utility>\n\nint32_t clamp_quota(int64_t requested, uint32_t max_cap) {\n    // 提示：注意 requested < 0 的边界以及 std::cmp_greater\n    return 0;\n}",
      "solution": "#include <cstdint>\n#include <utility>\n\nint32_t clamp_quota(int64_t requested, uint32_t max_cap) {\n    if (requested < 0) return 0;\n    if (std::cmp_greater(requested, max_cap)) return static_cast<int32_t>(max_cap);\n    return static_cast<int32_t>(requested);\n}",
      "harness": "#include <iostream>\nint main() {\n    struct Case { int64_t req; uint32_t cap; int32_t exp; } cases[] = {\n        {-5, 100, 0},\n        {42, 100, 42},\n        {500, 100, 100},\n        {0, 50, 0}\n    };\n    for (int i = 0; i < 4; ++i) {\n        int32_t got = clamp_quota(cases[i].req, cases[i].cap);\n        if (got == cases[i].exp) std::cout << \"@@CASE_PASS:\" << i << \":\" << got << \"\\n\";\n        else std::cout << \"@@CASE_FAIL:\" << i << \":\" << cases[i].exp << \"|\" << got << \"\\n\";\n    }\n    return 0;\n}",
      "testLabels": [
        "负数请求 -5 -> 0",
        "正常范围内 42 -> 42",
        "超出上限 500 -> 100",
        "零边界 0 -> 0"
      ],
      "explanation": "利用 std::cmp_greater 与显式下界判断彻底避免有符号负数提升为无符号超大正数的经典工程 bug。"
    },
    {
      "id": "cpp-ch1-c2",
      "type": "code",
      "title": "编译期校验配额枚举转换",
      "desc": "实现 <code>constexpr uint16_t tier_qps(int tier_code)</code>：1 对应 100，2 对应 1000，3 对应 10000，其余返回 0。必须能在 <code>static_assert</code> 中调用。",
      "starterCode": "#include <cstdint>\n\nconstexpr uint16_t tier_qps(int tier_code) {\n    return 0;\n}",
      "solution": "#include <cstdint>\n\nconstexpr uint16_t tier_qps(int tier_code) {\n    switch (tier_code) {\n        case 1: return 100;\n        case 2: return 1000;\n        case 3: return 10000;\n        default: return 0;\n    }\n}",
      "harness": "#include <iostream>\nstatic_assert(tier_qps(1) == 100);\nstatic_assert(tier_qps(3) == 10000);\nstatic_assert(tier_qps(9) == 0);\nint main() {\n    struct Case { int code; uint16_t exp; } cases[] = {{1,100},{2,1000},{3,10000},{99,0}};\n    for (int i = 0; i < 4; ++i) {\n        uint16_t got = tier_qps(cases[i].code);\n        if (got == cases[i].exp) std::cout << \"@@CASE_PASS:\" << i << \":\" << got << \"\\n\";\n        else std::cout << \"@@CASE_FAIL:\" << i << \":\" << cases[i].exp << \"|\" << got << \"\\n\";\n    }\n    return 0;\n}",
      "testLabels": [
        "tier 1 -> 100",
        "tier 2 -> 1000",
        "tier 3 -> 10000",
        "unknown -> 0"
      ],
      "explanation": "constexpr 函数既支持 static_assert 编译期契约检查，也能处理运行期动态输入。"
    }
  ]
};
