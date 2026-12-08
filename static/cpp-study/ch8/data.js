window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch8",
  "chapterNum": "第 8 章",
  "title": "现代错误处理与类型安全建模",
  "prev": {
    "dir": "ch7",
    "label": "第 7 章 · 标准库容器、视图与 Ranges"
  },
  "next": {
    "dir": "ch9",
    "label": "第 9 章 · 多线程并发与异步工程语法"
  },
  "sections": [
    {
      "id": "optional-variant",
      "title": "std::optional 与 std::variant + overloaded 状态机",
      "lead": "用类型系统把「可能缺失」与「多态互斥状态」显式写进返回值，编译器强制处理每个分支。",
      "blocks": [
        {
          "type": "code",
          "name": "ch8_variant_fsm.cpp",
          "code": "#include <iostream>\n#include <optional>\n#include <string>\n#include <variant>\n\ntemplate <class... Ts> struct overloaded : Ts... { using Ts::operator()...; };\ntemplate <class... Ts> overloaded(Ts...) -> overloaded<Ts...>;\n\nstruct Idle {};\nstruct Connecting { int attempt; };\nstruct Ready { std::string host; };\nusing ConnState = std::variant<Idle, Connecting, Ready>;\n\nstd::optional<int> parse_port(std::string_view s) {\n    if (s.empty()) return std::nullopt;\n    int v = 0;\n    for (char c : s) {\n        if (c < '0' || c > '9') return std::nullopt;\n        v = v * 10 + (c - '0');\n    }\n    return (v >= 1 && v <= 65535) ? std::optional<int>{v} : std::nullopt;\n}\n\nint main() {\n    ConnState st = Connecting{2};\n    std::visit(overloaded{\n        [](Idle) { std::cout << \"idle\\n\"; },\n        [](const Connecting& c) { std::cout << \"connecting#\" << c.attempt << '\\n'; },\n        [](const Ready& r) { std::cout << \"ready:\" << r.host << '\\n'; }\n    }, st);\n\n    std::cout << \"port=\" << parse_port(\"8080\").value_or(-1)\n              << \" bad=\" << parse_port(\"99999\").value_or(-1) << '\\n';\n    return 0;\n}",
          "expected": "connecting#2\nport=8080 bad=-1"
        }
      ]
    },
    {
      "id": "expected-pattern",
      "title": "无异常 Result / Expected<T, E> 与异常安全等级",
      "lead": "当业务错误属于常态或项目禁用 -fno-exceptions 时，Expected<T,E> 是最干净的值语义错误处理。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "异常安全等级",
            "承诺内容",
            "典型手段"
          ],
          "rows": [
            [
              "基本保证 (Basic)",
              "抛异常后无资源泄漏、对象仍处于有效状态",
              "全面 RAII"
            ],
            [
              "强保证 (Strong)",
              "操作要么完全成功，要么状态回滚如初",
              "Copy-and-Swap 惯用法"
            ],
            [
              "不抛保证 (No-throw)",
              "绝不抛异常（析构/移动/swap 必须满足）",
              "标注 <code>noexcept</code>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "ch8_expected.cpp",
          "code": "#include <iostream>\n#include <string>\n#include <variant>\n\ntemplate <typename T, typename E>\nclass Expected {\n    std::variant<T, E> data_;\npublic:\n    Expected(T val) : data_(std::move(val)) {}\n    Expected(E err) : data_(std::move(err)) {}\n    bool has_value() const noexcept { return std::holds_alternative<T>(data_); }\n    const T& value() const { return std::get<T>(data_); }\n    const E& error() const { return std::get<E>(data_); }\n};\n\nExpected<int, std::string> safe_div(int a, int b) {\n    if (b == 0) return std::string{\"div_by_zero\"};\n    return a / b;\n}\n\nint main() {\n    auto ok = safe_div(20, 4);\n    auto bad = safe_div(20, 0);\n    std::cout << (ok.has_value() ? std::to_string(ok.value()) : ok.error()) << ','\n              << (bad.has_value() ? std::to_string(bad.value()) : bad.error()) << '\\n';\n    return 0;\n}",
          "expected": "5,div_by_zero"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 8 章错误建模与析构红线。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "析构函数永远不要抛出未捕获异常",
          "body": "C++11 起析构函数默认隐式 <code>noexcept(true)</code>；若在栈展开过程中析构函数再抛异常，程序会直接调用 <code>std::terminate()</code> 强杀。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "std::optional<T> 取值优先用 value_or 或先判 has_value",
          "body": "对空 optional 解引用 <code>*opt</code> 是未定义行为（比 <code>opt.value()</code> 抛异常更隐蔽危险）。"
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
      "id": "cpp-ch8-q1",
      "type": "chooser",
      "title": "析构函数在执行期间抛出异常且未被内部捕获时，C++ 标准的默认行为是？",
      "options": [
        "忽略该异常",
        "直接调用 std::terminate() 终止整个进程",
        "自动吞掉并打印警告",
        "把异常传给 main 之后继续运行"
      ],
      "answer": 1,
      "explanation": "析构函数默认 noexcept(true)，异常逃逸出 noexcept 函数会立即触发 std::terminate()。"
    },
    {
      "id": "cpp-ch8-q2",
      "type": "chooser",
      "title": "与传统继承层次相比，std::variant + std::visit 建模封闭状态机的优势是？",
      "options": [
        "不需要知道所有状态类型",
        "值语义栈上分配、零虚表堆分配，且漏写分支在编译期直接报错",
        "可无限动态加载外部插件状态",
        "只支持最多 2 种状态"
      ],
      "answer": 1,
      "explanation": "std::variant 将状态平铺在栈上最大成员大小的联合体内，std::visit 强制穷举所有备选类型。"
    },
    {
      "id": "cpp-ch8-q3",
      "type": "chooser",
      "title": "对一个为空的 std::optional<int> opt 执行 `*opt` 会发生什么？",
      "options": [
        "返回 0",
        "抛出 std::bad_optional_access",
        "未定义行为 (UB)",
        "编译错误"
      ],
      "answer": 2,
      "explanation": "operator* 不做判空检查，直接解引用空 optional 是 UB；需带检查应调用 opt.value() 或 opt.value_or(def)。"
    },
    {
      "id": "cpp-ch8-q4",
      "type": "chooser",
      "title": "Copy-and-Swap 惯用法主要用来实现哪种异常安全保证？",
      "options": [
        "无保证",
        "强异常安全保证（Strong Guarantee）",
        "编译期求值",
        "多态分发"
      ],
      "answer": 1,
      "explanation": "先在临时副本上完成所有可能抛异常的分配与构造，成功后再用 noexcept swap 提交，失败时原对象毫发无损。"
    },
    {
      "id": "cpp-ch8-f1",
      "type": "fill",
      "title": "返回空的 std::optional 值",
      "code": "if (!found) return std::____;",
      "blanks": [
        {
          "answer": "nullopt",
          "accepts": [
            "nullopt"
          ]
        }
      ],
      "explanation": "std::nullopt 显式构造空 optional。"
    },
    {
      "id": "cpp-ch8-f2",
      "type": "fill",
      "title": "检查 std::variant 当前是否持有类型 Ready",
      "code": "bool is_ready = std::____<Ready>(state);",
      "blanks": [
        {
          "answer": "holds_alternative",
          "accepts": [
            "holds_alternative"
          ]
        }
      ],
      "explanation": "std::holds_alternative<T>(v) 安全判断当前活跃类型。"
    },
    {
      "id": "cpp-ch8-f3",
      "type": "fill",
      "title": "在空 optional 时提供默认回退值",
      "code": "int port = opt_port.____(80);",
      "blanks": [
        {
          "answer": "value_or",
          "accepts": [
            "value_or"
          ]
        }
      ],
      "explanation": "value_or(default_val) 安全读取 optional 且不会抛异常或触发 UB。"
    },
    {
      "id": "cpp-ch8-c1",
      "type": "code",
      "title": "实现严格整数解析返回 std::optional<int>",
      "desc": "实现 <code>std::optional&lt;int&gt; parse_positive_int(std::string_view s)</code>：仅当 s 非空、全为数字字符 '0'..'9'、且解析出的值 > 0 且 <= 1000000 时返回该整数，否则返回 <code>std::nullopt</code>。",
      "starterCode": "#include <optional>\n#include <string_view>\n\nstd::optional<int> parse_positive_int(std::string_view s) {\n    return std::nullopt;\n}",
      "solution": "#include <optional>\n#include <string_view>\n\nstd::optional<int> parse_positive_int(std::string_view s) {\n    if (s.empty()) return std::nullopt;\n    long long v = 0;\n    for (char c : s) {\n        if (c < '0' || c > '9') return std::nullopt;\n        v = v * 10 + (c - '0');\n        if (v > 1000000) return std::nullopt;\n    }\n    if (v <= 0) return std::nullopt;\n    return static_cast<int>(v);\n}",
      "harness": "#include <iostream>\nint main() {\n    auto r0 = parse_positive_int(\"4096\");\n    auto r1 = parse_positive_int(\"0\");\n    auto r2 = parse_positive_int(\"12a\");\n    auto r3 = parse_positive_int(\"9999999\");\n    std::cout << (r0 && *r0 == 4096 ? \"@@CASE_PASS:0:4096\" : \"@@CASE_FAIL:0:4096|err\") << \"\\n\";\n    std::cout << (!r1 ? \"@@CASE_PASS:1:nullopt\" : \"@@CASE_FAIL:1:nullopt|has\") << \"\\n\";\n    std::cout << (!r2 ? \"@@CASE_PASS:2:nullopt\" : \"@@CASE_FAIL:2:nullopt|has\") << \"\\n\";\n    std::cout << (!r3 ? \"@@CASE_PASS:3:nullopt\" : \"@@CASE_FAIL:3:nullopt|has\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "\"4096\" -> 4096",
        "\"0\" -> nullopt",
        "\"12a\" -> nullopt",
        "\"9999999\" 越界 -> nullopt"
      ],
      "explanation": "循环内及时检查上界可顺便防止超长字符串导致 long long 溢出。"
    },
    {
      "id": "cpp-ch8-c2",
      "type": "code",
      "title": "用 std::variant 与 std::visit 实现配置值格式化",
      "desc": "给定 <code>using ConfigVal = std::variant&lt;int, bool, std::string&gt;;</code>，实现 <code>std::string format_cfg(const ConfigVal&amp; v)</code>：int 转十进制串，bool 转 <code>\"true\"</code> / <code>\"false\"</code>，string 原样加双引号 <code>\"...\"</code> 返回。",
      "starterCode": "#include <string>\n#include <variant>\n\nusing ConfigVal = std::variant<int, bool, std::string>;\n\nstd::string format_cfg(const ConfigVal& v) {\n    return \"\";\n}",
      "solution": "#include <string>\n#include <type_traits>\n#include <variant>\n\nusing ConfigVal = std::variant<int, bool, std::string>;\n\nstd::string format_cfg(const ConfigVal& v) {\n    return std::visit([](const auto& val) -> std::string {\n        using T = std::decay_t<decltype(val)>;\n        if constexpr (std::is_same_v<T, int>) return std::to_string(val);\n        else if constexpr (std::is_same_v<T, bool>) return val ? \"true\" : \"false\";\n        else return \"\\\"\" + val + \"\\\"\";\n    }, v);\n}",
      "harness": "#include <iostream>\nint main() {\n    std::string r0 = format_cfg(ConfigVal{42});\n    std::string r1 = format_cfg(ConfigVal{true});\n    std::string r2 = format_cfg(ConfigVal{std::string{\"ok\"}});\n    std::cout << (r0 == \"42\" ? \"@@CASE_PASS:0:42\" : \"@@CASE_FAIL:0:42|\" + r0) << \"\\n\";\n    std::cout << (r1 == \"true\" ? \"@@CASE_PASS:1:true\" : \"@@CASE_FAIL:1:true|\" + r1) << \"\\n\";\n    std::cout << (r2 == \"\\\"ok\\\"\" ? \"@@CASE_PASS:2:\\\"ok\\\"\" : \"@@CASE_FAIL:2:\\\"ok\\\"|\" + r2) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "int 42 -> \"42\"",
        "bool true -> \"true\"",
        "string ok -> \"\\\"ok\\\"\""
      ],
      "explanation": "泛型 Lambda 配合 if constexpr + std::decay_t 是消费 std::variant 最简洁零开销的方式。"
    }
  ]
};
