window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch2",
  "chapterNum": "第 2 章",
  "title": "函数、引用、重载与 Lambda 闭包",
  "prev": {
    "dir": "ch1",
    "label": "第 1 章 · 基础类型与控制流"
  },
  "next": {
    "dir": "ch3",
    "label": "第 3 章 · 指针与对象内存布局"
  },
  "sections": [
    {
      "id": "param-passing",
      "title": "工程传参黄金法则",
      "lead": "标量按值传，只读大对象按 const T& 或轻量视图传，需要接管所有权时按值 + std::move。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "场景",
            "签名写法",
            "原因"
          ],
          "rows": [
            [
              "小标量 / 视图（int, double, string_view, span）",
              "<code>void f(std::string_view s)</code>",
              "直接进寄存器，比传引用少一次解引用"
            ],
            [
              "只读复杂对象（vector, struct）",
              "<code>void f(const Config&amp; c)</code>",
              "零拷贝且拒绝篡改"
            ],
            [
              "就地修改输出参数",
              "<code>void f(Buffer&amp; out)</code>",
              "清晰表达写意图；或直接返回新对象依靠 NRVO"
            ],
            [
              "需要存储 / 接管所有权（Sink）",
              "<code>void set(std::string s)</code> + move",
              "统一处理左值拷贝与右值零拷贝移动"
            ]
          ]
        },
        {
          "type": "code",
          "name": "ch2_params.cpp",
          "code": "#include <iostream>\n#include <string>\n#include <string_view>\n\nstruct Service {\n    std::string endpoint;\n    void set_endpoint(std::string s) {\n        endpoint = std::move(s);\n    }\n};\n\nstd::string_view trim_prefix(std::string_view s, std::string_view prefix) {\n    if (s.starts_with(prefix)) s.remove_prefix(prefix.size());\n    return s;\n}\n\nint main() {\n    Service svc;\n    std::string raw = \"https://api.piemm.net\";\n    svc.set_endpoint(std::move(raw));\n    std::cout << trim_prefix(svc.endpoint, \"https://\") << '\\n';\n    return 0;\n}",
          "expected": "api.piemm.net"
        }
      ]
    },
    {
      "id": "lambda-closure",
      "title": "Lambda 闭包本质与初始化捕获",
      "lead": "Lambda 只是编译器生成的匿名结构体（operator()），C++14 起支持在捕获列表直接移动资源。",
      "blocks": [
        {
          "type": "p",
          "html": "<strong>绝对不要在异步或长期存活回调中使用 <code>[&amp;]</code> 默认引用捕获！</strong> 栈帧一旦退出即成悬垂引用。"
        },
        {
          "type": "code",
          "name": "ch2_lambda.cpp",
          "code": "#include <functional>\n#include <iostream>\n#include <memory>\n#include <utility>\n\ntemplate <typename Fn>\nint apply_twice(int x, Fn&& fn) { // 零开销内联，不触发堆分配\n    return fn(fn(x));\n}\n\nint main() {\n    auto token = std::make_unique<int>(5);\n    // 初始化捕获（Init Capture）：把 unique_ptr 移入闭包成员\n    auto add_token = [delta = std::move(token)](int v) {\n        return v + *delta;\n    };\n\n    std::cout << \"inline=\" << apply_twice(10, add_token) << '\\n';\n\n    // 需要运行时多态存储不同回调时，才用 std::function（类型擦除，可能堆分配）\n    std::function<int(int)> cb = [](int v) { return v * 3; };\n    std::cout << \"erased=\" << cb(7) << '\\n';\n    return 0;\n}",
          "expected": "inline=20\nerased=21"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 2 章函数与回调常见生产故障。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "返回局部对象的 string_view / 引用导致 Use-After-Free",
          "body": "<code>std::string_view bad() { std::string s = \"abc\"; return s; }</code> 在返回瞬间 <code>s</code> 被析构，返回的视图指向已释放栈/堆内存。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "类成员函数写 [=] 实际上只捕获了 this 指针",
          "body": "在成员函数内写 <code>[=]</code> 看似值捕获，实则隐式按值捕获了裸 <code>this</code>。若对象析构后 Lambda 再执行，访问成员变量照样崩溃；应显式写成 <code>[self = *this]</code> 或 <code>[weak = weak_from_this()]</code>。"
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
      "id": "cpp-ch2-q1",
      "type": "chooser",
      "title": "函数只需要只读解析一段字符串且不保存所有权时，首选形参类型是？",
      "options": [
        "std::string",
        "const std::string*",
        "std::string_view",
        "char*&"
      ],
      "answer": 2,
      "explanation": "std::string_view 是 16 字节的非拥有视图，可零拷贝接收 string 字面量、std::string 或子串。"
    },
    {
      "id": "cpp-ch2-q2",
      "type": "chooser",
      "title": "要把一个 std::unique_ptr<Conn> 转移进 Lambda 内部供后续调用，捕获列表应写？",
      "options": [
        "[&conn]",
        "[=]",
        "[c = std::move(conn)]",
        "[conn]"
      ],
      "answer": 2,
      "explanation": "unique_ptr 不可拷贝，只能通过 C++14 广义初始化捕获 [c = std::move(conn)] 移动所有权。"
    },
    {
      "id": "cpp-ch2-q3",
      "type": "chooser",
      "title": "在成员函数中写 `[=](int x){ return x + member_; }`，实际捕获的是？",
      "options": [
        "member_ 的值拷贝",
        "this 指针（若对象提前销毁将悬垂）",
        "静态拷贝",
        "编译报错"
      ],
      "answer": 1,
      "explanation": "[=] 捕获的是 this 指针本身，并非当前对象快照。"
    },
    {
      "id": "cpp-ch2-q4",
      "type": "chooser",
      "title": "高频热路径传回调（每帧调用百万次）与容器存储异构回调，应分别用？",
      "options": [
        "都用 std::function",
        "热路径用模板 Fn，异构回调集合用 std::function",
        "都用裸函数指针",
        "热路径用 std::function，集合用模板"
      ],
      "answer": 1,
      "explanation": "模板参数让编译器直接内联回调，零虚调用与堆分配；std::function 适合存储不同类型回调但有类型擦除成本。"
    },
    {
      "id": "cpp-ch2-f1",
      "type": "fill",
      "title": "声明能接收只读整数数组片段的 C++20 视图参数",
      "code": "int sum_slice(std::____<const int> data);",
      "blanks": [
        {
          "answer": "span",
          "accepts": [
            "span"
          ]
        }
      ],
      "explanation": "std::span<const int> 可统一接收原生数组、std::array 和 std::vector。"
    },
    {
      "id": "cpp-ch2-f2",
      "type": "fill",
      "title": "按值捕获并允许修改 Lambda 内部副本状态",
      "code": "int seq = 0;\nauto next_id = [seq]() ____ { return ++seq; };",
      "blanks": [
        {
          "answer": "mutable",
          "accepts": [
            "mutable"
          ]
        }
      ],
      "explanation": "默认情况下 Lambda 的 operator() 为 const，加 mutable 后才可修改按值捕获的成员副本。"
    },
    {
      "id": "cpp-ch2-f3",
      "type": "fill",
      "title": "在模板参数中用移动语义完美转发 sink 参数",
      "code": "void set_name(std::string s) { name_ = std::____(s); }",
      "blanks": [
        {
          "answer": "move",
          "accepts": [
            "move"
          ]
        }
      ],
      "explanation": "值传递配合 std::move 兼顾调用方传左值与传右值场景。"
    },
    {
      "id": "cpp-ch2-c1",
      "type": "code",
      "title": "构建零分配日志过滤管道",
      "desc": "实现 <code>int count_matching(std::span<const std::string_view> logs, Fn pred)</code>：统计满足谓词 <code>pred(sv)</code> 的日志条数。要求使用模板接收任意可调用对象，且参数为零拷贝视图。",
      "starterCode": "#include <span>\n#include <string_view>\n\ntemplate <typename Fn>\nint count_matching(std::span<const std::string_view> logs, Fn&& pred) {\n    return 0;\n}",
      "solution": "#include <span>\n#include <string_view>\n\ntemplate <typename Fn>\nint count_matching(std::span<const std::string_view> logs, Fn&& pred) {\n    int cnt = 0;\n    for (std::string_view sv : logs) {\n        if (pred(sv)) ++cnt;\n    }\n    return cnt;\n}",
      "harness": "#include <array>\n#include <iostream>\nint main() {\n    std::array<std::string_view, 4> a{\"ERR:timeout\", \"INFO:ok\", \"ERR:oom\", \"WARN:slow\"};\n    int c1 = count_matching(a, [](std::string_view s) { return s.starts_with(\"ERR:\"); });\n    int c2 = count_matching(a, [](std::string_view s) { return s.size() <= 7; });\n    std::cout << (c1 == 2 ? \"@@CASE_PASS:0:2\" : \"@@CASE_FAIL:0:2|\" + std::to_string(c1)) << \"\\n\";\n    std::cout << (c2 == 2 ? \"@@CASE_PASS:1:2\" : \"@@CASE_FAIL:1:2|\" + std::to_string(c2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "统计 ERR 日志数 -> 2",
        "统计长度<=7日志数 -> 2"
      ],
      "explanation": "std::span<const std::string_view> 配合模板回调实现完全零拷贝且可内联的过滤统计。"
    },
    {
      "id": "cpp-ch2-c2",
      "type": "code",
      "title": "编写有状态的递增序列生成器 Lambda 工厂",
      "desc": "实现函数 <code>auto make_counter(int start, int step)</code>，返回一个可调用对象：第 1 次调用返回 start，第 2 次返回 start + step，以此类推（使用 C++14 返回类型推导与 mutable）。",
      "starterCode": "auto make_counter(int start, int step) {\n    // 返回值捕获且可变的 lambda\n    return [start]() { return start; };\n}",
      "solution": "auto make_counter(int start, int step) {\n    return [cur = start, step]() mutable {\n        int val = cur;\n        cur += step;\n        return val;\n    };\n}",
      "harness": "#include <iostream>\nint main() {\n    auto g1 = make_counter(10, 5);\n    int r0 = g1(), r1 = g1(), r2 = g1();\n    auto g2 = make_counter(1, -2);\n    int r3 = g2() * 10 + g2();\n    std::cout << (r0 == 10 && r1 == 15 && r2 == 20 ? \"@@CASE_PASS:0:10,15,20\" : \"@@CASE_FAIL:0:10,15,20|err\") << \"\\n\";\n    std::cout << (r3 == 9 ? \"@@CASE_PASS:1:9\" : \"@@CASE_FAIL:1:9|\" + std::to_string(r3)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "等差递增 10,15,20",
        "负步长 1,-1"
      ],
      "explanation": "mutable 允许闭包按值捕获的状态独立演进，且不同生成器实例互不干扰。"
    }
  ]
};
