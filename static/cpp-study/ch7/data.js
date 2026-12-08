window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch7",
  "chapterNum": "第 7 章",
  "title": "标准库容器、视图与 Ranges 管道",
  "prev": {
    "dir": "ch6",
    "label": "第 6 章 · 模板、完美转发与 Concepts"
  },
  "next": {
    "dir": "ch8",
    "label": "第 8 章 · 现代错误处理与类型安全建模"
  },
  "sections": [
    {
      "id": "vector-invalidation",
      "title": "vector 扩容、reserve 与迭代器失效规则",
      "lead": "vector 内存连续是默认首选容器；已知大致规模时务必 reserve，绝不在边 push_back 边持有指向元素的引用。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "容器操作",
            "迭代器/引用是否失效",
            "工程对策"
          ],
          "rows": [
            [
              "<code>vector::push_back</code> 触发扩容",
              "<strong>全部失效</strong>（指针/引用/迭代器全悬垂）",
              "先 <code>reserve(n)</code> 或存下标"
            ],
            [
              "<code>vector::erase(it)</code>",
              "被删位置及之后失效",
              "C++20 直接用 <code>std::erase_if</code>"
            ],
            [
              "<code>unordered_map::emplace</code> 触发 rehash",
              "迭代器全部失效，<strong>元素引用不失效</strong>",
              "预估量级提前 <code>reserve</code>"
            ],
            [
              "<code>deque::push_back</code>",
              "迭代器失效，元素引用仍有效",
              "适合稳定地址的分段队列"
            ]
          ]
        },
        {
          "type": "code",
          "name": "ch7_stl_views.cpp",
          "code": "#include <iostream>\n#include <ranges>\n#include <string>\n#include <string_view>\n#include <vector>\n\nint main() {\n    std::vector<int> nums{1, 2, 3, 4, 5, 6};\n    auto pipeline = nums\n        | std::views::filter([](int x) { return x % 2 == 0; })\n        | std::views::transform([](int x) { return x * 10; });\n\n    for (int v : pipeline) std::cout << v << ' ';\n    std::cout << '\\n';\n\n    std::erase_if(nums, [](int x) { return x < 4; });\n    std::cout << \"left=\" << nums.size() << '\\n';\n    return 0;\n}",
          "expected": "20 40 60 \nleft=3"
        }
      ]
    },
    {
      "id": "string-view-split",
      "title": "string_view 零拷贝切片与解析",
      "lead": "配置文件、HTTP 头、CSV 行解析中，用 string_view 切片完全避免反复堆分配 std::string。",
      "blocks": [
        {
          "type": "code",
          "name": "ch7_sv_parse.cpp",
          "code": "#include <iostream>\n#include <string_view>\n\nint main() {\n    std::string_view line = \"host=localhost;port=8080;tls=1\";\n    while (!line.empty()) {\n        size_t sep = line.find(';');\n        std::string_view kv = (sep == std::string_view::npos) ? line : line.substr(0, sep);\n        size_t eq = kv.find('=');\n        if (eq != std::string_view::npos) {\n            std::cout << kv.substr(0, eq) << \"=>\" << kv.substr(eq + 1) << '\\n';\n        }\n        if (sep == std::string_view::npos) break;\n        line.remove_prefix(sep + 1);\n    }\n    return 0;\n}",
          "expected": "host=>localhost\nport=>8080\ntls=>1"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 7 章 STL 容器与视图常见陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "std::string_view 不保证以 '\\0' 结尾！",
          "body": "切忌把 <code>sv.data()</code> 直接传给 C 函数如 <code>printf(\"%s\", sv.data())</code>——子串视图后面紧挨着原串的其它字符，会越界打印甚至崩溃。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "unordered_map<std::string, int>::find(\"key\") 的隐式堆分配",
          "body": "默认查找会把 <code>const char*</code> 构造成临时 <code>std::string</code>。在 C++20 中传入带 <code>using is_transparent = void;</code> 的自定义哈希与 <code>std::equal_to&lt;&gt;</code> 即可支持 <code>string_view</code> 零分配查找。"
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
      "id": "cpp-ch7-q1",
      "type": "chooser",
      "title": "在 `for (auto& x : vec) { if (cond) vec.push_back(x); }` 中最危险的问题是？",
      "options": [
        "语法错误",
        "push_back 一旦触发扩容会导致 range-for 内部迭代器失效，构成 UB",
        "x 会变成只读",
        "仅仅变慢一点，结果正确"
      ],
      "answer": 1,
      "explanation": "绝不能在遍历 vector 时向其 push_back，扩容重分配会让循环内部保存的 begin/end 迭代器全部悬垂。"
    },
    {
      "id": "cpp-ch7-q2",
      "type": "chooser",
      "title": "关于 std::string_view，下面哪句话是正确的？",
      "options": [
        "它总是在末尾自动补 '\\0'",
        "它只保存指针与长度，不拥有内存，也不保证以 '\\0' 结尾",
        "它可以安全指向即将销毁的临时 std::string",
        "它比 const std::string& 占用更多内存"
      ],
      "answer": 1,
      "explanation": "string_view 是非拥有视图，必须保证底层字符缓冲区在其存活期间不被销毁或重分配。"
    },
    {
      "id": "cpp-ch7-q3",
      "type": "chooser",
      "title": "C++20 中要从 std::vector<int> 删除所有负数，最简洁安全的标准写法是？",
      "options": [
        "std::remove_if(v.begin(), v.end(), ...)",
        "std::erase_if(v, [](int x){ return x < 0; });",
        "在普通 range-for 里调用 v.erase",
        "v.clear()"
      ],
      "answer": 1,
      "explanation": "仅调用 std::remove_if 不会真正缩减容器大小；C++20 的 std::erase_if 一步到位且零误用。"
    },
    {
      "id": "cpp-ch7-q4",
      "type": "chooser",
      "title": "使用 std::views::filter | std::views::transform 组合时，内存分配情况是？",
      "options": [
        "每一步都分配一个新的 std::vector",
        "惰性求值，遍历时逐元素按需计算，不分配中间容器",
        "强制拷贝原容器一次",
        "只能用于 std::list"
      ],
      "answer": 1,
      "explanation": "Ranges 视图适配器是惰性的，组合管道本身 O(1) 构造，仅在消费元素时计算。"
    },
    {
      "id": "cpp-ch7-f1",
      "type": "fill",
      "title": "提前为 vector 预留容量避免多次扩容搬迁",
      "code": "std::vector<Order> orders;\norders.____(1000);",
      "blanks": [
        {
          "answer": "reserve",
          "accepts": [
            "reserve"
          ]
        }
      ],
      "explanation": "reserve 分配容量但不改变 size()；注意与 resize() 区分。"
    },
    {
      "id": "cpp-ch7-f2",
      "type": "fill",
      "title": "在容器尾部原地构造对象，避免多余临时对象移动",
      "code": "orders.____(101, \"BTC\", 5);",
      "blanks": [
        {
          "answer": "emplace_back",
          "accepts": [
            "emplace_back"
          ]
        }
      ],
      "explanation": "emplace_back 将构造参数直接完美转发给元素构造函数。"
    },
    {
      "id": "cpp-ch7-f3",
      "type": "fill",
      "title": "开启 C++20 unordered_map 透明查找所需的类型标签",
      "code": "struct SvHash {\n    using ____ = void;\n};",
      "blanks": [
        {
          "answer": "is_transparent",
          "accepts": [
            "is_transparent"
          ]
        }
      ],
      "explanation": "哈希器与比较器（如 std::equal_to<>）均定义 is_transparent 后即可零分配按 string_view 查找。"
    },
    {
      "id": "cpp-ch7-c1",
      "type": "code",
      "title": "用 string_view 实现零拷贝查询串解析",
      "desc": "编写函数 <code>std::string_view find_param(std::string_view query, std::string_view key)</code>：从形如 <code>\"a=1&amp;mode=fast&amp;retry=3\"</code> 的查询串中精确匹配键 <code>key</code> 并返回对应的值视图；未找到返回空视图 <code>{}</code>。",
      "starterCode": "#include <string_view>\n\nstd::string_view find_param(std::string_view query, std::string_view key) {\n    return {};\n}",
      "solution": "#include <string_view>\n\nstd::string_view find_param(std::string_view query, std::string_view key) {\n    while (!query.empty()) {\n        size_t amp = query.find('&');\n        std::string_view pair = (amp == std::string_view::npos) ? query : query.substr(0, amp);\n        size_t eq = pair.find('=');\n        if (eq != std::string_view::npos && pair.substr(0, eq) == key) {\n            return pair.substr(eq + 1);\n        }\n        if (amp == std::string_view::npos) break;\n        query.remove_prefix(amp + 1);\n    }\n    return {};\n}",
      "harness": "#include <iostream>\n#include <string>\nint main() {\n    std::string_view q = \"a=1&mode=fast&retry=3&amode=9\";\n    auto r0 = find_param(q, \"mode\");\n    auto r1 = find_param(q, \"retry\");\n    auto r2 = find_param(q, \"missing\");\n    std::cout << (r0 == \"fast\" ? \"@@CASE_PASS:0:fast\" : \"@@CASE_FAIL:0:fast|\" + std::string(r0)) << \"\\n\";\n    std::cout << (r1 == \"3\" ? \"@@CASE_PASS:1:3\" : \"@@CASE_FAIL:1:3|\" + std::string(r1)) << \"\\n\";\n    std::cout << (r2.empty() ? \"@@CASE_PASS:2:(empty)\" : \"@@CASE_FAIL:2:(empty)|\" + std::string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "查找 mode -> fast",
        "查找末尾 retry -> 3",
        "不存在的键 -> 空视图"
      ],
      "explanation": "全程只移动指针和长度，零堆内存分配，且不会把 amode 误匹配成 mode。"
    },
    {
      "id": "cpp-ch7-c2",
      "type": "code",
      "title": "使用 Ranges 管道计算有效正数平方和",
      "desc": "实现 <code>long long sum_even_squares(const std::vector&lt;int&gt;&amp; nums)</code>：利用 <code>std::views::filter</code> 和 <code>std::views::transform</code>，求数组中所有「大于 0 且为偶数」的元素的平方和。",
      "starterCode": "#include <ranges>\n#include <vector>\n\nlong long sum_even_squares(const std::vector<int>& nums) {\n    return 0;\n}",
      "solution": "#include <ranges>\n#include <vector>\n\nlong long sum_even_squares(const std::vector<int>& nums) {\n    auto view = nums\n        | std::views::filter([](int x) { return x > 0 && x % 2 == 0; })\n        | std::views::transform([](int x) -> long long { return 1LL * x * x; });\n    long long total = 0;\n    for (long long v : view) total += v;\n    return total;\n}",
      "harness": "#include <iostream>\nint main() {\n    long long r0 = sum_even_squares({-4, -2, 0, 1, 2, 3, 4});\n    long long r1 = sum_even_squares({1, 3, 5});\n    std::cout << (r0 == 20 ? \"@@CASE_PASS:0:20\" : \"@@CASE_FAIL:0:20|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 0 ? \"@@CASE_PASS:1:0\" : \"@@CASE_FAIL:1:0|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "含负数与0 -> 2^2+4^2=20",
        "全奇数 -> 0"
      ],
      "explanation": "在 transform 内转成 long long 可防大整数平方溢出，同时保持零中间容器分配。"
    }
  ]
};
