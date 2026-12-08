window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch11",
  "chapterNum": "第 11 章",
  "title": "产品级架构模式与 C 生态互操作",
  "prev": {
    "dir": "ch10",
    "label": "第 10 章 · 模块化工程、PIMPL 与编译期编程"
  },
  "next": null,
  "sections": [
    {
      "id": "crtp-di",
      "title": "依赖注入与 CRTP 零开销静态多态",
      "lead": "插件边界用虚接口依赖注入便于 Mock 单测；高频内核则用 CRTP 在编译期完成多态分派。",
      "blocks": [
        {
          "type": "code",
          "name": "ch11_crtp.cpp",
          "code": "#include <iostream>\n#include <string_view>\n\ntemplate <typename Derived>\nclass LoggerBase {\npublic:\n    void info(std::string_view msg) const {\n        static_cast<const Derived*>(this)->write_impl(\"[INFO] \", msg);\n    }\n};\n\nclass PrefixLogger : public LoggerBase<PrefixLogger> {\n    std::string_view tag_;\npublic:\n    explicit PrefixLogger(std::string_view tag) : tag_(tag) {}\n    void write_impl(std::string_view level, std::string_view msg) const {\n        std::cout << level << tag_ << \": \" << msg << '\\n';\n    }\n};\n\nint main() {\n    PrefixLogger log(\"AuthSvc\");\n    log.info(\"started\");\n    return 0;\n}",
          "expected": "[INFO] AuthSvc: started"
        }
      ]
    },
    {
      "id": "c-interop-sanitizers",
      "title": "extern \"C\" 互操作与工业级工程基线",
      "lead": "C ABI 是跨语言的通用桥梁；接入 C 库的第一件事就是给它套一层 RAII Wrapper。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "工程工具 / 编译项",
            "作用",
            "推荐配置"
          ],
          "rows": [
            [
              "<code>-Wall -Wextra -Werror</code>",
              "把未初始化、符号混比、漏 return 全拦在编译期",
              "CI 必开"
            ],
            [
              "<code>-fsanitize=address,undefined</code>",
              "ASan + UBSan 捕捉越界、Use-After-Free、有符号溢出",
              "Debug / 单测必开"
            ],
            [
              "<code>-fsanitize=thread</code>",
              "TSan 捕捉多线程 Data Race（与 ASan 分开跑）",
              "并发单测必开"
            ],
            [
              "<code>extern \"C\"</code>",
              "关闭 C++ Name Mangling，暴露稳定 C ABI 符号",
              "SDK / 动态库边界"
            ]
          ]
        },
        {
          "type": "code",
          "name": "ch11_c_wrapper.cpp",
          "code": "#include <iostream>\n#include <memory>\n\nextern \"C\" {\n    struct CConn { int id; };\n    CConn* c_open(int id) { return new CConn{id}; }\n    void c_close(CConn* p) {\n        if (p) {\n            std::cout << \"c_close(\" << p->id << \")\\n\";\n            delete p;\n        }\n    }\n}\n\nstruct CConnDeleter {\n    void operator()(CConn* p) const noexcept { c_close(p); }\n};\n\nclass SafeConn {\n    std::unique_ptr<CConn, CConnDeleter> handle_;\npublic:\n    explicit SafeConn(int id) : handle_(c_open(id)) {}\n    int id() const noexcept { return handle_ ? handle_->id : -1; }\n};\n\nint main() {\n    SafeConn conn(9);\n    std::cout << \"opened id=\" << conn.id() << '\\n';\n    return 0;\n}",
          "expected": "opened id=9\nc_close(9)"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 11 章跨语言 ABI 与架构常见雷区。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "C++ 异常绝对不能跨越 extern \"C\" 边界！",
          "body": "C 调用栈没有 C++ 异常展开表，异常穿出 <code>extern \"C\"</code> 函数是未定义行为。必须在导出函数最外层 <code>try { ... } catch (...) { return ERR_CODE; }</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "不要在动态库 ABI 边界直接传递 std::string / std::vector",
          "body": "不同编译器或标准库实现（libstdc++ vs libc++ vs MSVC STL）的容器内存布局完全不同。跨动态库稳定 ABI 边界应使用指针+长度或 C 结构体。"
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
      "id": "cpp-ch11-q1",
      "type": "chooser",
      "title": "在 C++ 动态库导出 `extern \"C\"` 函数时，最重要的异常规则是？",
      "options": [
        "直接把 std::runtime_error 抛给 Python/C 调用方",
        "在导出函数边界内捕获全部异常并转换为整型错误码返回",
        "只能抛出 int 类型异常",
        "自动被编译器转成 NULL"
      ],
      "answer": 1,
      "explanation": "C++ 异常跨越 C ABI 边界属于未定义行为，必须用 catch(...) 拦截并转错误码。"
    },
    {
      "id": "cpp-ch11-q2",
      "type": "chooser",
      "title": "CRTP（Curiously Recurring Template Pattern）相比虚函数多态的核心特点是？",
      "options": [
        "支持在运行期把不同子类放进同一个 vector",
        "编译期静态分派，无 vptr/vtable 开销，利于内联优化",
        "只能用于纯 C 代码",
        "编译速度一定比虚函数快"
      ],
      "answer": 1,
      "explanation": "CRTP 把派生类型作为基类模板参数，实现零运行期开销的静态接口复用。"
    },
    {
      "id": "cpp-ch11-q3",
      "type": "chooser",
      "title": "想在单测阶段自动抓出堆越界访问、释放后使用（UAF）与有符号整数溢出，应开启？",
      "options": [
        "-O3",
        "-fsanitize=address,undefined",
        "-fno-rtti",
        "-DNDEBUG"
      ],
      "answer": 1,
      "explanation": "ASan + UBSan 是现代 C++ 开发发现内存与未定义行为缺陷的黄金组合。"
    },
    {
      "id": "cpp-ch11-q4",
      "type": "chooser",
      "title": "接入第三方 C 库（提供 create_ctx / destroy_ctx）时，最符合现代 C++ 工程的做法是？",
      "options": [
        "每次用完手写 destroy_ctx",
        "用 std::unique_ptr<Ctx, CustomDeleter> 或 RAII 类立即封装",
        "把它存成全局裸指针永不释放",
        "用 shared_ptr<void*> 随便装"
      ],
      "answer": 1,
      "explanation": "通过自定义删除器的 unique_ptr 封装后，无论正常返回还是中途抛异常都能 100% 释放 C 句柄。"
    },
    {
      "id": "cpp-ch11-f1",
      "type": "fill",
      "title": "关闭 C++ 名字修饰以导出 C ABI 符号",
      "code": "____ \"C\" int sdk_version(void);",
      "blanks": [
        {
          "answer": "extern",
          "accepts": [
            "extern"
          ]
        }
      ],
      "explanation": "extern \"C\" 告知编译器按 C 链接约定生成符号名。"
    },
    {
      "id": "cpp-ch11-f2",
      "type": "fill",
      "title": "在 CRTP 基类中将 this 静态转型为派生类指针",
      "code": "____<Derived*>(this)->impl();",
      "blanks": [
        {
          "answer": "static_cast",
          "accepts": [
            "static_cast"
          ]
        }
      ],
      "explanation": "CRTP 在编译期已知精确派生类型，用 static_cast 即可零开销调用。"
    },
    {
      "id": "cpp-ch11-f3",
      "type": "fill",
      "title": "拦截一切 C++ 异常防止其逃逸出 C ABI 边界",
      "code": "try { return work(); } catch (____) { return -1; }",
      "blanks": [
        {
          "answer": "...",
          "accepts": [
            "..."
          ]
        }
      ],
      "explanation": "catch (...) 可兜底任何继承或非继承自 std::exception 的异常类型。"
    },
    {
      "id": "cpp-ch11-c1",
      "type": "code",
      "title": "实现异常安全的 C ABI 边界桥接函数",
      "desc": "给定可能抛出 <code>std::runtime_error</code> 的内部 C++ 函数 <code>int risky_compute(int x)</code>，编写 <code>extern \"C\" int c_api_compute(int x, int* out)</code>：若 out 为空返回 -2；捕获一切异常返回 -1；成功把结果写入 *out 并返回 0。",
      "starterCode": "#include <stdexcept>\n\nint risky_compute(int x) {\n    if (x < 0) throw std::runtime_error(\"neg\");\n    return x * 2;\n}\n\nextern \"C\" int c_api_compute(int x, int* out) {\n    return -1;\n}",
      "solution": "#include <stdexcept>\n\nint risky_compute(int x) {\n    if (x < 0) throw std::runtime_error(\"neg\");\n    return x * 2;\n}\n\nextern \"C\" int c_api_compute(int x, int* out) {\n    if (!out) return -2;\n    try {\n        *out = risky_compute(x);\n        return 0;\n    } catch (...) {\n        return -1;\n    }\n}",
      "harness": "#include <iostream>\nint main() {\n    int val = 0;\n    int rc0 = c_api_compute(21, &val);\n    int rc1 = c_api_compute(-3, &val);\n    int rc2 = c_api_compute(5, nullptr);\n    std::cout << (rc0 == 0 && val == 42 ? \"@@CASE_PASS:0:0,42\" : \"@@CASE_FAIL:0:0,42|err\") << \"\\n\";\n    std::cout << (rc1 == -1 ? \"@@CASE_PASS:1:-1\" : \"@@CASE_FAIL:1:-1|\" + std::to_string(rc1)) << \"\\n\";\n    std::cout << (rc2 == -2 ? \"@@CASE_PASS:2:-2\" : \"@@CASE_FAIL:2:-2|\" + std::to_string(rc2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "正常输入 21 -> rc=0, out=42",
        "异常输入 -3 -> rc=-1",
        "空指针 out -> rc=-2"
      ],
      "explanation": "判空 + try/catch(...) 转换错误码是编写工业级 C SDK 边界的标准防线。"
    },
    {
      "id": "cpp-ch11-c2",
      "type": "code",
      "title": "使用 CRTP 为不同指标类复用增量上报框架",
      "desc": "完成 CRTP 基类 <code>template &lt;typename Derived&gt; struct MetricBase</code>，提供 <code>int record_and_get(int delta)</code>：调用派生类的 <code>add_impl(delta)</code> 并返回派生类的 <code>value_impl()</code>；同时实现派生类 <code>PeakMetric</code>。",
      "starterCode": "#include <algorithm>\n\ntemplate <typename Derived>\nstruct MetricBase {\n    int record_and_get(int delta) {\n        return 0;\n    }\n};\n\nclass PeakMetric : public MetricBase<PeakMetric> {\n    int peak_{0};\npublic:\n    void add_impl(int d) { peak_ = std::max(peak_, d); }\n    int value_impl() const { return peak_; }\n};",
      "solution": "#include <algorithm>\n\ntemplate <typename Derived>\nstruct MetricBase {\n    int record_and_get(int delta) {\n        auto* self = static_cast<Derived*>(this);\n        self->add_impl(delta);\n        return self->value_impl();\n    }\n};\n\nclass PeakMetric : public MetricBase<PeakMetric> {\n    int peak_{0};\npublic:\n    void add_impl(int d) { peak_ = std::max(peak_, d); }\n    int value_impl() const { return peak_; }\n};",
      "harness": "#include <iostream>\nint main() {\n    PeakMetric m;\n    int r0 = m.record_and_get(12);\n    int r1 = m.record_and_get(5);\n    int r2 = m.record_and_get(30);\n    std::cout << (r0 == 12 ? \"@@CASE_PASS:0:12\" : \"@@CASE_FAIL:0:12|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 12 ? \"@@CASE_PASS:1:12\" : \"@@CASE_FAIL:1:12|\" + std::to_string(r1)) << \"\\n\";\n    std::cout << (r2 == 30 ? \"@@CASE_PASS:2:30\" : \"@@CASE_FAIL:2:30|\" + std::to_string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "record(12) -> 12",
        "record(5) 保持峰值 12",
        "record(30) -> 30"
      ],
      "explanation": "CRTP 在无虚表的情况下让公共模板流程直接静态绑定到派生类实现。"
    }
  ]
};
