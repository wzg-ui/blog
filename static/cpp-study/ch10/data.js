window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch10",
  "chapterNum": "第 10 章",
  "title": "模块化组织、PIMPL 与编译期编程",
  "prev": {
    "dir": "ch9",
    "label": "第 9 章 · 多线程并发与异步工程语法"
  },
  "next": {
    "dir": "ch11",
    "label": "第 11 章 · 产品级架构模式与 C 生态互操作"
  },
  "sections": [
    {
      "id": "pimpl-abi",
      "title": "PIMPL 惯用法（Pointer to Implementation）",
      "lead": "把私有成员和第三方重头文件藏到 .cpp 的 Impl 结构体里，对外只暴露一个 unique_ptr<Impl>。",
      "blocks": [
        {
          "type": "p",
          "html": "使用 <code>std::unique_ptr&lt;Impl&gt;</code> 实现 PIMPL 时，<strong>析构函数和移动操作必须在 <code>Impl</code> 完整定义之后（即 <code>.cpp</code> 中）再 <code>= default;</code></strong>，否则编译器在头文件实例化 <code>default_delete&lt;Impl&gt;</code> 时会因不完整类型报错！"
        },
        {
          "type": "code",
          "name": "ch10_pimpl.cpp",
          "code": "#include <iostream>\n#include <memory>\n#include <string>\n\nclass HttpClient {\n    struct Impl;\n    std::unique_ptr<Impl> impl_;\npublic:\n    explicit HttpClient(std::string base_url);\n    ~HttpClient();\n    HttpClient(HttpClient&&) noexcept;\n    HttpClient& operator=(HttpClient&&) noexcept;\n    std::string get(std::string_view path) const;\n};\n\nstruct HttpClient::Impl {\n    std::string base_url;\n    int retries{3};\n};\n\nHttpClient::HttpClient(std::string base_url)\n    : impl_(std::make_unique<Impl>(Impl{std::move(base_url), 3})) {}\nHttpClient::~HttpClient() = default;\nHttpClient::HttpClient(HttpClient&&) noexcept = default;\nHttpClient& HttpClient::operator=(HttpClient&&) noexcept = default;\n\nstd::string HttpClient::get(std::string_view path) const {\n    return impl_->base_url + std::string(path);\n}\n\nint main() {\n    HttpClient cli(\"https://api.example.com\");\n    std::cout << cli.get(\"/v1/ping\") << '\\n';\n    return 0;\n}",
          "expected": "https://api.example.com/v1/ping"
        }
      ]
    },
    {
      "id": "consteval-table",
      "title": "编译期查表（consteval）与头文件 inline 变量",
      "lead": "把不变的查找表在编译期直接算死进只读段，运行期 O(1) 零初始化成本。",
      "blocks": [
        {
          "type": "code",
          "name": "ch10_consteval.cpp",
          "code": "#include <array>\n#include <cstdint>\n#include <iostream>\n\nconsteval std::array<uint8_t, 128> make_hex_table() {\n    std::array<uint8_t, 128> t{};\n    for (auto& v : t) v = 255;\n    for (uint8_t c = '0'; c <= '9'; ++c) t[c] = c - '0';\n    for (uint8_t c = 'a'; c <= 'f'; ++c) t[c] = 10 + (c - 'a');\n    for (uint8_t c = 'A'; c <= 'F'; ++c) t[c] = 10 + (c - 'A');\n    return t;\n}\n\ninline constexpr auto kHexTable = make_hex_table();\nstatic_assert(kHexTable['f'] == 15 && kHexTable['A'] == 10);\n\nint main() {\n    std::cout << int(kHexTable['9']) << ',' << int(kHexTable['F']) << ',' << int(kHexTable['z']) << '\\n';\n    return 0;\n}",
          "expected": "9,15,255"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 10 章多文件编译与链接红线。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "头文件里写 using namespace std; 或非 inline 全局变量定义",
          "body": "前者污染每一个 include 它的翻译单元导致命名冲突；后者在多 .cpp 链接时直接触发 ODR 重复定义错误。头文件全局常量应写 <code>inline constexpr</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": ".cpp 私有辅助函数忘记放进匿名命名空间",
          "body": "放在 <code>namespace { ... }</code> 中的辅助函数具备内部链接，既不污染全局符号表、防止跨文件重名冲突，也利于编译器做激进内联。"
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
      "id": "cpp-ch10-q1",
      "type": "chooser",
      "title": "使用 `std::unique_ptr<Impl>` 实现 PIMPL 时，为什么析构函数必须在 .cpp 中定义？",
      "options": [
        "unique_ptr 不允许在类内析构",
        "默认析构会实例化 default_delete<Impl>，需要看到 Impl 的完整定义（sizeof(Impl)）",
        "为了避免虚函数表",
        "为了禁止移动语义"
      ],
      "answer": 1,
      "explanation": "头文件中 Impl 只是前向声明（不完整类型），在头文件生成默认析构会触发 delete 不完整类型的编译错误。"
    },
    {
      "id": "cpp-ch10-q2",
      "type": "chooser",
      "title": "C++20 `consteval` 与 `constexpr` 函数的根本区别是？",
      "options": [
        "consteval 函数只能在运行期执行",
        "consteval 是立即函数，每次调用都必须在编译期产生常量，否则报错",
        "constexpr 不能用于数组",
        "两者完全等价"
      ],
      "answer": 1,
      "explanation": "consteval 确保绝不会意外退化到运行期计算，适合编译期格式校验与静态表生成。"
    },
    {
      "id": "cpp-ch10-q3",
      "type": "chooser",
      "title": "在头文件中定义一个供多个 .cpp 共享的全局常量（避免 ODR 链接冲突），C++17+ 标准写法是？",
      "options": [
        "int kMaxConn = 1024;",
        "inline constexpr int kMaxConn = 1024;",
        "extern int kMaxConn = 1024;",
        "volatile int kMaxConn = 1024;"
      ],
      "answer": 1,
      "explanation": "inline 变量允许在多个翻译单元中重复出现并由链接器合并为同一实体。"
    },
    {
      "id": "cpp-ch10-q4",
      "type": "chooser",
      "title": "在 .cpp 文件中把仅限本文件使用的工具函数放进 `namespace { ... }` 的作用是？",
      "options": [
        "让外部 .cpp 更容易访问",
        "赋予内部链接属性，避免符号冲突并便于编译器删除死代码",
        "变成模板函数",
        "自动加锁"
      ],
      "answer": 1,
      "explanation": "匿名命名空间是 C++ 替代 C 语言文件级 static 的推荐写法，且可作用于自定义类型。"
    },
    {
      "id": "cpp-ch10-f1",
      "type": "fill",
      "title": "编译期强制断言结构体满足协议尺寸契约",
      "code": "____(sizeof(Header) == 16, \"Header ABI mismatch\");",
      "blanks": [
        {
          "answer": "static_assert",
          "accepts": [
            "static_assert"
          ]
        }
      ],
      "explanation": "static_assert 在编译阶段验证 ABI 大小、对齐与类型特性。"
    },
    {
      "id": "cpp-ch10-f2",
      "type": "fill",
      "title": "将头文件中的类静态常量标记为内联免去 .cpp 类外定义",
      "code": "struct Limits {\n    static ____ constexpr int kMaxRetry = 5;\n};",
      "blanks": [
        {
          "answer": "inline",
          "accepts": [
            "inline"
          ]
        }
      ],
      "explanation": "C++17 起 static constexpr 数据成员默认隐式 inline，显式写出也很清晰。"
    },
    {
      "id": "cpp-ch10-f3",
      "type": "fill",
      "title": "声明强制编译期求值的立即函数",
      "code": "____ uint32_t fnv1a_hash(std::string_view s);",
      "blanks": [
        {
          "answer": "consteval",
          "accepts": [
            "consteval"
          ]
        }
      ],
      "explanation": "consteval 保证字符串哈希在编译期完成，运行期直接变为整型字面量。"
    },
    {
      "id": "cpp-ch10-c1",
      "type": "code",
      "title": "实现 consteval 编译期 FNV-1a 32 位字符串哈希",
      "desc": "编写立即函数 <code>consteval uint32_t ct_fnv1a(std::string_view s)</code>：初值 <code>2166136261u</code>，对每个字符 <code>c</code> 先异或 <code>static_cast&lt;uint8_t&gt;(c)</code> 再乘 <code>16777619u</code>。",
      "starterCode": "#include <cstdint>\n#include <string_view>\n\nconsteval uint32_t ct_fnv1a(std::string_view s) {\n    return 0;\n}",
      "solution": "#include <cstdint>\n#include <string_view>\n\nconsteval uint32_t ct_fnv1a(std::string_view s) {\n    uint32_t h = 2166136261u;\n    for (char c : s) {\n        h ^= static_cast<uint8_t>(c);\n        h *= 16777619u;\n    }\n    return h;\n}",
      "harness": "#include <iostream>\nstatic_assert(ct_fnv1a(\"\") == 2166136261u);\nstatic_assert(ct_fnv1a(\"abc\") == 0x1a47e90bu);\nint main() {\n    constexpr uint32_t h0 = ct_fnv1a(\"\");\n    constexpr uint32_t h1 = ct_fnv1a(\"abc\");\n    std::cout << (h0 == 2166136261u ? \"@@CASE_PASS:0:2166136261\" : \"@@CASE_FAIL:0:2166136261|err\") << \"\\n\";\n    std::cout << (h1 == 0x1a47e90bu ? \"@@CASE_PASS:1:0x1a47e90b\" : \"@@CASE_FAIL:1:0x1a47e90b|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "空串 FNV-1a 初值",
        "\"abc\" -> 0x1a47e90b"
      ],
      "explanation": "consteval 字符串哈希让 C++ 可以在 switch 语句里以 O(1) 整数比较派发字符串命令。"
    },
    {
      "id": "cpp-ch10-c2",
      "type": "code",
      "title": "补全基于 unique_ptr 的 PIMPL 引擎类",
      "desc": "补全 <code>KvEngine</code> 类的实现：内部 <code>struct Impl</code> 保存 <code>std::unordered_map&lt;std::string, int&gt;</code>，实现 <code>put(std::string k, int v)</code>、<code>get(const std::string&amp; k, int def) const</code> 以及正确的构造、析构和移动操作。",
      "starterCode": "#include <memory>\n#include <string>\n#include <unordered_map>\n\nclass KvEngine {\n    struct Impl;\n    std::unique_ptr<Impl> impl_;\npublic:\n    KvEngine();\n    ~KvEngine();\n    KvEngine(KvEngine&&) noexcept;\n    KvEngine& operator=(KvEngine&&) noexcept;\n    void put(std::string k, int v);\n    int get(const std::string& k, int def) const;\n};",
      "solution": "#include <memory>\n#include <string>\n#include <unordered_map>\n#include <utility>\n\nclass KvEngine {\n    struct Impl;\n    std::unique_ptr<Impl> impl_;\npublic:\n    KvEngine();\n    ~KvEngine();\n    KvEngine(KvEngine&&) noexcept;\n    KvEngine& operator=(KvEngine&&) noexcept;\n    void put(std::string k, int v);\n    int get(const std::string& k, int def) const;\n};\n\nstruct KvEngine::Impl {\n    std::unordered_map<std::string, int> store;\n};\n\nKvEngine::KvEngine() : impl_(std::make_unique<Impl>()) {}\nKvEngine::~KvEngine() = default;\nKvEngine::KvEngine(KvEngine&&) noexcept = default;\nKvEngine& KvEngine::operator=(KvEngine&&) noexcept = default;\n\nvoid KvEngine::put(std::string k, int v) {\n    impl_->store[std::move(k)] = v;\n}\nint KvEngine::get(const std::string& k, int def) const {\n    if (auto it = impl_->store.find(k); it != impl_->store.end()) return it->second;\n    return def;\n}",
      "harness": "#include <iostream>\nint main() {\n    KvEngine e1;\n    e1.put(\"port\", 8080);\n    KvEngine e2 = std::move(e1);\n    int r0 = e2.get(\"port\", -1);\n    int r1 = e2.get(\"none\", -1);\n    std::cout << (r0 == 8080 ? \"@@CASE_PASS:0:8080\" : \"@@CASE_FAIL:0:8080|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == -1 ? \"@@CASE_PASS:1:-1\" : \"@@CASE_FAIL:1:-1|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "移动后读取 port -> 8080",
        "缺失键返回默认值 -1"
      ],
      "explanation": "Impl 完整定义之后再 = default 析构与移动操作，既稳固了 ABI 又保持移动语义可用。"
    }
  ]
};
