window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch4",
  "chapterNum": "第 4 章",
  "title": "面向对象、多态与接口设计",
  "prev": {
    "dir": "ch3",
    "label": "第 3 章 · 指针与对象内存布局"
  },
  "next": {
    "dir": "ch5",
    "label": "第 5 章 · RAII、移动语义与智能指针"
  },
  "sections": [
    {
      "id": "ctor-explicit",
      "title": "explicit 构造与初始化列表",
      "lead": "单参数构造函数一律加 explicit 防止静默隐式转换；成员按声明顺序初始化。",
      "blocks": [
        {
          "type": "code",
          "name": "ch4_ctor.cpp",
          "code": "#include <iostream>\n#include <string>\n\nclass TimeoutMs {\n    int ms_;\npublic:\n    explicit constexpr TimeoutMs(int ms) : ms_(ms < 0 ? 0 : ms) {}\n    constexpr int value() const { return ms_; }\n};\n\nvoid connect(TimeoutMs t) {\n    std::cout << \"timeout=\" << t.value() << \"ms\\n\";\n}\n\nint main() {\n    // connect(500); // 编译拒绝！explicit 阻止隐式 int->TimeoutMs\n    connect(TimeoutMs{500});\n    return 0;\n}",
          "expected": "timeout=500ms"
        }
      ]
    },
    {
      "id": "vtable-interface",
      "title": "纯虚接口、override / final 与虚析构函数",
      "lead": "多态基类通过 vptr + vtable 实现运行期动态分派；通过基类指针 delete 时必须声明 virtual ~Interface()。",
      "blocks": [
        {
          "type": "p",
          "html": "产品中推荐「<strong>纯虚接口 + 组合实现</strong>」而非深层继承树。接口类中若允许通过 <code>std::unique_ptr&lt;Base&gt;</code> 删除子类，基类析构函数必须为 <code>virtual ~Base() = default;</code>。"
        },
        {
          "type": "code",
          "name": "ch4_interface.cpp",
          "code": "#include <iostream>\n#include <memory>\n#include <string>\n#include <vector>\n\nstruct Serializer {\n    virtual ~Serializer() = default;\n    virtual std::string encode(int v) const = 0;\n};\n\nclass JsonSerializer final : public Serializer {\npublic:\n    std::string encode(int v) const override {\n        return \"{\\\"v\\\":\" + std::to_string(v) + \"}\";\n    }\n};\n\nclass CsvSerializer final : public Serializer {\npublic:\n    std::string encode(int v) const override {\n        return \"v=\" + std::to_string(v);\n    }\n};\n\nint main() {\n    std::vector<std::unique_ptr<Serializer>> sinks;\n    sinks.push_back(std::make_unique<JsonSerializer>());\n    sinks.push_back(std::make_unique<CsvSerializer>());\n    for (const auto& s : sinks) {\n        std::cout << s->encode(42) << '\\n';\n    }\n    return 0;\n}",
          "expected": "{\"v\":42}\nv=42"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 4 章面向对象设计高发事故。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "缺少虚析构函数导致子类资源泄漏",
          "body": "当基类析构非 virtual 时，<code>delete basePtr</code> 只调用基类析构（未定义行为，且子类成员如 vector/文件句柄完全不会释放）。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "值传递派生类引发 Object Slicing（对象切片）",
          "body": "写 <code>void log(Base b)</code> 接收 <code>Derived</code> 会静默切掉派生类部分并将 vptr 退化为 Base！多态接口传参必须使用指针、引用或智能指针。"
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
      "id": "cpp-ch4-q1",
      "type": "chooser",
      "title": "通过 std::unique_ptr<Base> 销毁派生类对象时，Base 类必须具备？",
      "options": [
        "explicit 构造函数",
        "virtual ~Base() = default;",
        "final 关键字",
        "默认拷贝构造函数"
      ],
      "answer": 1,
      "explanation": "多态基类若通过基类指针销毁，析构函数必须是 virtual，否则触发 UB 且派生类析构不执行。"
    },
    {
      "id": "cpp-ch4-q2",
      "type": "chooser",
      "title": "派生类重写虚函数时总是加上 override 的工程意义是？",
      "options": [
        "减少虚表指针体积",
        "禁止编译器内联优化",
        "当基类签名微调时在编译期立即报错，防止悄悄变成隐藏函数",
        "把静态绑定变成动态绑定"
      ],
      "answer": 2,
      "explanation": "没有 override 时，参数/const 稍微写错就会变成全新函数而不是重写基类虚函数。"
    },
    {
      "id": "cpp-ch4-q3",
      "type": "chooser",
      "title": "函数形参声明为 void render(Widget w) 且传入 DerivedWidget 时会发生？",
      "options": [
        "正常多态调用 DerivedWidget 方法",
        "Object Slicing（对象切片），只拷贝基类子对象",
        "编译错误",
        "触发运行时 bad_cast"
      ],
      "answer": 1,
      "explanation": "按值接收基类会构造一个新的 Base 对象，派生类拓展成员与派生类虚表都会被切掉。"
    },
    {
      "id": "cpp-ch4-q4",
      "type": "chooser",
      "title": "给派生类或其方法加上 final 后，主要好处之一是？",
      "options": [
        "禁用构造函数",
        "允许编译器在可知具体类型时去虚化（Devirtualization）内联调用",
        "自动生成拷贝构造函数",
        "使类变成 POD 类型"
      ],
      "answer": 1,
      "explanation": "final 告诉编译器该类型/方法不会再被重写，优化器可直接生成直接调用甚至内联。"
    },
    {
      "id": "cpp-ch4-f1",
      "type": "fill",
      "title": "阻止单参数构造函数参与隐式转换",
      "code": "struct UserId {\n    ____ UserId(uint64_t raw) : id_(raw) {}\n};",
      "blanks": [
        {
          "answer": "explicit",
          "accepts": [
            "explicit"
          ]
        }
      ],
      "explanation": "explicit 要求调用方必须显式写出 UserId{42}。"
    },
    {
      "id": "cpp-ch4-f2",
      "type": "fill",
      "title": "声明纯虚接口函数与虚析构函数",
      "code": "struct Plugin {\n    ____ ~Plugin() = default;\n    virtual int run() = ____;\n};",
      "blanks": [
        {
          "answer": "virtual",
          "accepts": [
            "virtual"
          ]
        },
        {
          "answer": "0",
          "accepts": [
            "0"
          ]
        }
      ],
      "explanation": "纯虚函数以 = 0 结尾，使 Plugin 成为抽象接口。"
    },
    {
      "id": "cpp-ch4-f3",
      "type": "fill",
      "title": "禁用多态基类的默认拷贝以防止对象切片",
      "code": "struct Base {\n    Base(const Base&) = ____;\n    Base& operator=(const Base&) = delete;\n};",
      "blanks": [
        {
          "answer": "delete",
          "accepts": [
            "delete"
          ]
        }
      ],
      "explanation": "显式 = delete 拷贝控制可彻底封杀意外切片拷贝。"
    },
    {
      "id": "cpp-ch4-c1",
      "type": "code",
      "title": "实现插件化定价策略接口与组合器",
      "desc": "定义抽象基类 <code>IPricingRule</code>（包含虚析构与纯虚方法 <code>virtual int apply(int cents) const = 0;</code>），并实现两个 <code>final</code> 子类：<code>PercentOffRule(int pct)</code>（打 (100-pct) 折，整数截断 `cents * (100 - pct) / 100`）与 <code>FlatCapRule(int cap)</code>（不超过 cap 封顶 `std::min(cents, cap)`）。",
      "starterCode": "#include <algorithm>\n\nstruct IPricingRule {\n    virtual ~IPricingRule() = default;\n    virtual int apply(int cents) const = 0;\n};\n\n// 实现 PercentOffRule 与 FlatCapRule\n",
      "solution": "#include <algorithm>\n\nstruct IPricingRule {\n    virtual ~IPricingRule() = default;\n    virtual int apply(int cents) const = 0;\n};\n\nclass PercentOffRule final : public IPricingRule {\n    int pct_;\npublic:\n    explicit PercentOffRule(int pct) : pct_(pct) {}\n    int apply(int cents) const override {\n        return cents * (100 - pct_) / 100;\n    }\n};\n\nclass FlatCapRule final : public IPricingRule {\n    int cap_;\npublic:\n    explicit FlatCapRule(int cap) : cap_(cap) {}\n    int apply(int cents) const override {\n        return std::min(cents, cap_);\n    }\n};",
      "harness": "#include <iostream>\n#include <memory>\nint main() {\n    std::unique_ptr<IPricingRule> r1 = std::make_unique<PercentOffRule>(20);\n    std::unique_ptr<IPricingRule> r2 = std::make_unique<FlatCapRule>(500);\n    int g1 = r1->apply(1000);\n    int g2 = r2->apply(g1);\n    std::cout << (g1 == 800 ? \"@@CASE_PASS:0:800\" : \"@@CASE_FAIL:0:800|\" + std::to_string(g1)) << \"\\n\";\n    std::cout << (g2 == 500 ? \"@@CASE_PASS:1:500\" : \"@@CASE_FAIL:1:500|\" + std::to_string(g2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "PercentOffRule(20)(1000) -> 800",
        "FlatCapRule(500)(800) -> 500"
      ],
      "explanation": "通过 IPricingRule 接口与 unique_ptr 多态组合业务规则，易于单测与扩展。"
    },
    {
      "id": "cpp-ch4-c2",
      "type": "code",
      "title": "实现组合式请求拦截器管道",
      "desc": "在已有抽象类 <code>struct Handler { virtual ~Handler() = default; virtual int handle(int x) const = 0; };</code> 下，实现 <code>Pipeline</code> 类（内部通过 <code>std::vector&lt;std::unique_ptr&lt;Handler&gt;&gt;</code> 组合多个 Handler，禁止继承），提供 <code>void add(std::unique_ptr&lt;Handler&gt; h)</code> 和 <code>int run(int init) const</code> 依次串行处理。",
      "starterCode": "#include <memory>\n#include <vector>\n\nstruct Handler {\n    virtual ~Handler() = default;\n    virtual int handle(int x) const = 0;\n};\n\nclass Pipeline {\npublic:\n    void add(std::unique_ptr<Handler> h) {}\n    int run(int init) const { return init; }\n};",
      "solution": "#include <memory>\n#include <utility>\n#include <vector>\n\nstruct Handler {\n    virtual ~Handler() = default;\n    virtual int handle(int x) const = 0;\n};\n\nclass Pipeline {\n    std::vector<std::unique_ptr<Handler>> steps_;\npublic:\n    void add(std::unique_ptr<Handler> h) {\n        if (h) steps_.push_back(std::move(h));\n    }\n    int run(int init) const {\n        int cur = init;\n        for (const auto& h : steps_) {\n            cur = h->handle(cur);\n        }\n        return cur;\n    }\n};",
      "harness": "#include <iostream>\nstruct Add3 final : Handler { int handle(int x) const override { return x + 3; } };\nstruct Mul2 final : Handler { int handle(int x) const override { return x * 2; } };\nint main() {\n    Pipeline p;\n    p.add(std::make_unique<Add3>());\n    p.add(std::make_unique<Mul2>());\n    int r0 = p.run(5);\n    int r1 = p.run(-1);\n    std::cout << (r0 == 16 ? \"@@CASE_PASS:0:16\" : \"@@CASE_FAIL:0:16|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 4 ? \"@@CASE_PASS:1:4\" : \"@@CASE_FAIL:1:4|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "(5+3)*2 -> 16",
        "(-1+3)*2 -> 4"
      ],
      "explanation": "组合模式将多个 Handler 所有权收拢在 Pipeline 内，按序调用且析构时自动释放。"
    }
  ]
};
