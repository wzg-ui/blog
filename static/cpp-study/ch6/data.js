window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch6",
  "chapterNum": "第 6 章",
  "title": "模板、完美转发与 C++20 Concepts",
  "prev": {
    "dir": "ch5",
    "label": "第 5 章 · RAII、移动语义与智能指针"
  },
  "next": {
    "dir": "ch7",
    "label": "第 7 章 · 标准库容器、视图与 Ranges"
  },
  "sections": [
    {
      "id": "concepts-requires",
      "title": "C++20 Concepts 与 requires 约束",
      "lead": "用 concept 在函数签名处直接约束类型能力，编译器报错精准指向调用点。",
      "blocks": [
        {
          "type": "code",
          "name": "ch6_concepts.cpp",
          "code": "#include <concepts>\n#include <iostream>\n#include <string>\n\ntemplate <typename T>\nconcept Printable = requires(const T& x, std::ostream& os) {\n    { os << x } -> std::same_as<std::ostream&>;\n};\n\ntemplate <typename T>\nconcept Arithmetic = std::integral<T> || std::floating_point<T>;\n\ntemplate <Arithmetic T>\nT clamp_val(T x, T lo, T hi) {\n    return x < lo ? lo : (x > hi ? hi : x);\n}\n\nvoid log_all(const Printable auto&... args) {\n    ((std::cout << args << ' '), ...);\n    std::cout << '\\n';\n}\n\nint main() {\n    log_all(\"clamp=\", clamp_val(15, 0, 10), clamp_val(2.5, 0.0, 1.0));\n    return 0;\n}",
          "expected": "clamp= 10 1 "
        }
      ]
    },
    {
      "id": "perfect-forwarding",
      "title": "万能引用 T&& 与 std::forward 完美转发",
      "lead": "工厂函数 make_xxx 和 emplace_back 的核心：原封不动保留参数的值类别（左值仍左值，右值仍右值）。",
      "blocks": [
        {
          "type": "p",
          "html": "只有在<strong>发生类型推导</strong>的 <code>template&lt;typename T&gt; void f(T&amp;&amp; x)</code> 中，<code>T&amp;&amp;</code> 才是转发引用（万能引用）；而在具体类方法 <code>void push(T&amp;&amp; x)</code> 中它只是普通右值引用。"
        },
        {
          "type": "code",
          "name": "ch6_forward.cpp",
          "code": "#include <iostream>\n#include <memory>\n#include <string>\n#include <utility>\n\nstruct User {\n    std::string name;\n    int age;\n    User(std::string n, int a) : name(std::move(n)), age(a) {}\n};\n\ntemplate <typename T, typename... Args>\nstd::unique_ptr<T> create_obj(Args&&... args) {\n    return std::make_unique<T>(std::forward<Args>(args)...);\n}\n\nint main() {\n    std::string s = \"Alice\";\n    auto u = create_obj<User>(s, 28);\n    std::cout << u->name << \":\" << u->age << \" orig=\" << s << '\\n';\n    return 0;\n}",
          "expected": "Alice:28 orig=Alice"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 6 章模板与泛型常见错误。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "对同一转发引用连续 forward 两次",
          "body": "如果调用方传进来的是右值，第一次 <code>std::forward&lt;T&gt;(arg)</code> 后该对象就已被移空！只在最后一次使用点转发，或者前置拷贝。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "模板声明放在 .h 但定义放在 .cpp 导致链接报错",
          "body": "编译器在实例化模板点必须看到完整定义。模板实现应写在头文件（或 `.inl`），除非明确做显式实例化。"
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
      "id": "cpp-ch6-q1",
      "type": "chooser",
      "title": "在 `template <typename T> void f(T&& x);` 中，`T&&` 被称为？",
      "options": [
        "纯右值引用",
        "转发引用 / 万能引用（既可绑定左值也可绑定右值）",
        "指针的指针",
        "只读引用"
      ],
      "answer": 1,
      "explanation": "存在模板参数推导的 T&& 遵循引用折叠规则，传左值时 T 推导为 U&，传右值时 T 推导为 U。"
    },
    {
      "id": "cpp-ch6-q2",
      "type": "chooser",
      "title": "C++17 折叠表达式 `(args + ...)` 对空参数包求值的结果是？",
      "options": [
        "返回 0",
        "编译错误（一元折叠对 + 不允许空包，须用二元折叠 (0 + ... + args)）",
        "返回 nullptr",
        "运行期抛异常"
      ],
      "answer": 1,
      "explanation": "仅 &&、||、, 三种运算符支持空包一元折叠，+ 必须写成带初值的二元折叠 (0 + ... + args)。"
    },
    {
      "id": "cpp-ch6-q3",
      "type": "chooser",
      "title": "C++20 中用 concept 约束模板参数相比传统 enable_if 的最大工程优势是？",
      "options": [
        "运行期更快",
        "约束可读性强、支持重载偏序消歧，且编译报错直接定位到不满足的约束条款",
        "能把模板放到 .cpp 里自动链接",
        "不再需要实例化代码"
      ],
      "answer": 1,
      "explanation": "Concepts 不仅大幅改善诊断体验，还允许基于更特化约束（subsumption）直接写多个同名模板重载。"
    },
    {
      "id": "cpp-ch6-q4",
      "type": "chooser",
      "title": "在 `template <typename T> struct Box { void put(T&& x); };` 中，put 的参数 `T&&` 是？",
      "options": [
        "万能引用",
        "普通右值引用（因为 T 在类实例化时已确定，调用 put 时不推导 T）",
        "左值引用",
        "语法错误"
      ],
      "answer": 1,
      "explanation": "只有函数模板自身的推导类型参数才构成转发引用。"
    },
    {
      "id": "cpp-ch6-f1",
      "type": "fill",
      "title": "在工厂函数中完美转发变参包",
      "code": "template <typename T, typename... Args>\nT make(Args&&... args) {\n    return T(std::____<Args>(args)...);\n}",
      "blanks": [
        {
          "answer": "forward",
          "accepts": [
            "forward"
          ]
        }
      ],
      "explanation": "std::forward<Args>(args)... 展开并保留每个参数原始的左值/右值属性。"
    },
    {
      "id": "cpp-ch6-f2",
      "type": "fill",
      "title": "定义要求类型提供 size() 成员的 C++20 concept",
      "code": "template <typename T>\n____ Sized = ____(const T& x) { x.size(); };",
      "blanks": [
        {
          "answer": "concept",
          "accepts": [
            "concept"
          ]
        },
        {
          "answer": "requires",
          "accepts": [
            "requires"
          ]
        }
      ],
      "explanation": "concept Name = requires(...) { ... }; 是 C++20 标准约束写法。"
    },
    {
      "id": "cpp-ch6-f3",
      "type": "fill",
      "title": "编译期分支：只编译条件成立的那一支",
      "code": "if ____ (std::is_integral_v<T>) {\n    return x % 2;\n}",
      "blanks": [
        {
          "answer": "constexpr",
          "accepts": [
            "constexpr"
          ]
        }
      ],
      "explanation": "if constexpr 丢弃未选中的分支实例化，非常适合写泛型分发代码。"
    },
    {
      "id": "cpp-ch6-c1",
      "type": "code",
      "title": "用折叠表达式实现安全多参数求和",
      "desc": "实现变参模板函数 <code>template &lt;typename... Ts&gt; constexpr auto sum_all(Ts... vals)</code>：使用二元折叠表达式支持 0 个或多个数值参数求和（空参数包返回 0）。",
      "starterCode": "template <typename... Ts>\nconstexpr auto sum_all(Ts... vals) {\n    return 0;\n}",
      "solution": "template <typename... Ts>\nconstexpr auto sum_all(Ts... vals) {\n    return (0 + ... + vals);\n}",
      "harness": "#include <iostream>\nstatic_assert(sum_all() == 0);\nstatic_assert(sum_all(1, 2, 3, 4) == 10);\nint main() {\n    auto r0 = sum_all();\n    auto r1 = sum_all(1, 2, 3, 4);\n    auto r2 = sum_all(1.5, 2.5, 3);\n    std::cout << (r0 == 0 ? \"@@CASE_PASS:0:0\" : \"@@CASE_FAIL:0:0|err\") << \"\\n\";\n    std::cout << (r1 == 10 ? \"@@CASE_PASS:1:10\" : \"@@CASE_FAIL:1:10|err\") << \"\\n\";\n    std::cout << (r2 == 7.0 ? \"@@CASE_PASS:2:7\" : \"@@CASE_FAIL:2:7|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "空包 sum_all() -> 0",
        "整数包 1+2+3+4 -> 10",
        "混合浮点 1.5+2.5+3 -> 7"
      ],
      "explanation": "二元左折叠 (0 + ... + vals) 优雅兼容空参数包与混合算术类型提升。"
    },
    {
      "id": "cpp-ch6-c2",
      "type": "code",
      "title": "使用 Concept 约束实现序列化长度探测",
      "desc": "定义一个 concept <code>HasSize</code>（要求 <code>x.size()</code> 可转换为 <code>std::size_t</code>），编写重载函数 <code>size_t byte_hint(const T&amp; x)</code>：若满足 <code>HasSize</code> 返回 <code>x.size()</code>，否则返回 <code>sizeof(T)</code>。",
      "starterCode": "#include <concepts>\n#include <cstddef>\n\ntemplate <typename T>\nconcept HasSize = requires(const T& x) {\n    { x.size() } -> std::convertible_to<std::size_t>;\n};\n\ntemplate <typename T>\nstd::size_t byte_hint(const T& x) {\n    return sizeof(x);\n}",
      "solution": "#include <concepts>\n#include <cstddef>\n\ntemplate <typename T>\nconcept HasSize = requires(const T& x) {\n    { x.size() } -> std::convertible_to<std::size_t>;\n};\n\ntemplate <HasSize T>\nstd::size_t byte_hint(const T& x) {\n    return x.size();\n}\n\ntemplate <typename T>\nstd::size_t byte_hint(const T& x) {\n    return sizeof(x);\n}",
      "harness": "#include <iostream>\n#include <string>\n#include <vector>\nint main() {\n    std::string s = \"hello\";\n    std::vector<int> v{1, 2, 3};\n    int k = 42;\n    size_t r0 = byte_hint(s);\n    size_t r1 = byte_hint(v);\n    size_t r2 = byte_hint(k);\n    std::cout << (r0 == 5 ? \"@@CASE_PASS:0:5\" : \"@@CASE_FAIL:0:5|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 3 ? \"@@CASE_PASS:1:3\" : \"@@CASE_FAIL:1:3|\" + std::to_string(r1)) << \"\\n\";\n    std::cout << (r2 == sizeof(int) ? \"@@CASE_PASS:2:4\" : \"@@CASE_FAIL:2:4|\" + std::to_string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "string -> size 5",
        "vector -> size 3",
        "int -> sizeof(int)"
      ],
      "explanation": "受约束的 template<HasSize T> 比无约束版本更特化，C++20 会自动优先选中它而无须写 !HasSize。"
    }
  ]
};
