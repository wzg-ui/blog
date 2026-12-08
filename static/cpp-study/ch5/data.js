window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch5",
  "chapterNum": "第 5 章",
  "title": "RAII、移动语义与智能指针",
  "prev": {
    "dir": "ch4",
    "label": "第 4 章 · 面向对象、多态与接口设计"
  },
  "next": {
    "dir": "ch6",
    "label": "第 6 章 · 模板、完美转发与 Concepts"
  },
  "sections": [
    {
      "id": "raii-move",
      "title": "Rule of Zero / Five 与移动语义",
      "lead": "业务类尽量用 Rule of Zero（全部成员用智能指针/容器）；手写资源句柄类才写 Rule of Five，且移动操作务必标 noexcept。",
      "blocks": [
        {
          "type": "p",
          "html": "为什么移动构造要加 <code>noexcept</code>？<code>std::vector</code> 扩容时只有在元素移动构造承诺不抛异常（<code>noexcept</code>）的前提下，才会调用移动；否则为了维持强异常安全保证，它会退化回缓慢的深拷贝！"
        },
        {
          "type": "code",
          "name": "ch5_raii_move.cpp",
          "code": "#include <iostream>\n#include <utility>\n#include <vector>\n\nclass ByteBuf {\n    int* data_{nullptr};\n    size_t size_{0};\npublic:\n    explicit ByteBuf(size_t n) : data_(n ? new int[n]() : nullptr), size_(n) {}\n    ~ByteBuf() { delete[] data_; }\n\n    ByteBuf(const ByteBuf& o) : data_(o.size_ ? new int[o.size_] : nullptr), size_(o.size_) {\n        for (size_t i = 0; i < size_; ++i) data_[i] = o.data_[i];\n    }\n    ByteBuf& operator=(const ByteBuf& o) {\n        if (this != &o) {\n            ByteBuf tmp(o);\n            swap(tmp);\n        }\n        return *this;\n    }\n    ByteBuf(ByteBuf&& o) noexcept : data_(std::exchange(o.data_, nullptr)), size_(std::exchange(o.size_, 0)) {}\n    ByteBuf& operator=(ByteBuf&& o) noexcept {\n        if (this != &o) {\n            delete[] data_;\n            data_ = std::exchange(o.data_, nullptr);\n            size_ = std::exchange(o.size_, 0);\n        }\n        return *this;\n    }\n    void swap(ByteBuf& o) noexcept { std::swap(data_, o.data_); std::swap(size_, o.size_); }\n    size_t size() const noexcept { return size_; }\n};\n\nint main() {\n    std::vector<ByteBuf> pool;\n    pool.reserve(2);\n    ByteBuf a(8);\n    pool.push_back(std::move(a));\n    std::cout << \"moved_from=\" << a.size() << \" in_pool=\" << pool[0].size() << '\\n';\n    return 0;\n}",
          "expected": "moved_from=0 in_pool=8"
        },
        {
          "type": "stepAnim",
          "id": "anim-cpp-move",
          "title": "unique_ptr 所有权转移与 weak_ptr 破环演示",
          "sub": "观察 std::move 转移指针所有权，以及 weak_ptr 如何安全观测而不增加强引用计数",
          "scenarios": [
            {
              "label": "unique_ptr 移动与 weak_ptr lock",
              "code": [
                "auto p1 = std::make_unique<int>(99);",
                "auto p2 = std::move(p1); // 移交所有权",
                "auto sp = std::make_shared<int>(7);",
                "std::weak_ptr<int> wp = sp; // refcnt 仍为 1",
                "sp.reset(); // refcnt 归 0，对象销毁",
                "bool alive = !wp.expired(); // false"
              ],
              "steps": [
                {
                  "hl": [
                    1
                  ],
                  "desc": "p1 独占堆上 int(99)，此时 p1 指向该块内存。",
                  "slots": [
                    {
                      "name": "p1 (unique_ptr)",
                      "state": "is-active",
                      "badge": "owner",
                      "val": "0x1000 -> 99",
                      "note": "独占所有权"
                    },
                    {
                      "name": "p2 (unique_ptr)",
                      "state": "is-moved",
                      "badge": "未创建",
                      "val": "-",
                      "note": ""
                    }
                  ]
                },
                {
                  "hl": [
                    2
                  ],
                  "desc": "std::move(p1) 将底层指针转交 p2，p1 置为 nullptr，零拷贝且保证单一释放者。",
                  "slots": [
                    {
                      "name": "p1 (unique_ptr)",
                      "state": "is-moved",
                      "badge": "moved-from",
                      "val": "nullptr",
                      "note": "不再拥有内存"
                    },
                    {
                      "name": "p2 (unique_ptr)",
                      "state": "is-ok",
                      "badge": "owner",
                      "val": "0x1000 -> 99",
                      "note": "离开作用域时 delete"
                    }
                  ]
                },
                {
                  "hl": [
                    3,
                    4
                  ],
                  "desc": "shared_ptr 控制块强引用计数=1，weak_ptr 观测时不增加强引用计数，避免双向循环泄漏。",
                  "slots": [
                    {
                      "name": "control block",
                      "state": "is-borrowed",
                      "badge": "strong=1 weak=1",
                      "val": "int(7)",
                      "note": "weak_ptr 不阻碍析构"
                    }
                  ]
                },
                {
                  "hl": [
                    5,
                    6
                  ],
                  "desc": "sp.reset() 后强引用归零，对象立即销毁；wp.expired() 返回 true，wp.lock() 返回空 shared_ptr。",
                  "slots": [
                    {
                      "name": "wp (weak_ptr)",
                      "state": "is-ok",
                      "badge": "expired=true",
                      "val": "lock() -> nullptr",
                      "note": "安全无悬垂"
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
      "id": "smart-ptrs",
      "title": "智能指针与自定义删除器封装 C 句柄",
      "lead": "优先 unique_ptr（零开销），仅在真正共享所有权时用 shared_ptr，并用自定义删除器包装 FILE* / 第三方句柄。",
      "blocks": [
        {
          "type": "code",
          "name": "ch5_smart_ptr.cpp",
          "code": "#include <iostream>\n#include <memory>\n\nstruct FakeHandle { int fd; };\n\nstruct HandleDeleter {\n    void operator()(FakeHandle* h) const noexcept {\n        if (h) {\n            std::cout << \"close fd=\" << h->fd << '\\n';\n            delete h;\n        }\n    }\n};\n\nusing ScopedHandle = std::unique_ptr<FakeHandle, HandleDeleter>;\n\nint main() {\n    auto sp = std::make_shared<int>(42);\n    std::weak_ptr<int> wp = sp;\n    {\n        ScopedHandle h(new FakeHandle{7});\n        if (auto locked = wp.lock()) {\n            std::cout << \"val=\" << *locked << \" fd=\" << h->fd << '\\n';\n        }\n    }\n    return 0;\n}",
          "expected": "val=42 fd=7\nclose fd=7"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 5 章资源管理经典踩坑。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "禁止把同一裸指针交给两个 shared_ptr",
          "body": "<code>int* p = new int(1); shared_ptr&lt;int&gt; a(p), b(p);</code> 会生成两个独立控制块，析构时 Double Free 崩溃。始终优先使用 <code>std::make_shared</code> / <code>std::make_unique</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "不要对函数局部返回值写 return std::move(local);",
          "body": "这会破坏编译器的 NRVO（命名返回值优化），反而把零开销构造变成一次显式移动！直接写 <code>return local;</code> 即可。"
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
      "id": "cpp-ch5-q1",
      "type": "chooser",
      "title": "为什么自定义类的移动构造函数通常要标注 noexcept？",
      "options": [
        "否则无法通过编译",
        "让 std::vector 等容器扩容时能安全使用移动而非退化为拷贝",
        "能自动生成拷贝构造函数",
        "避免调用析构函数"
      ],
      "answer": 1,
      "explanation": "std::vector::push_back 为了保持强异常安全，只在 is_nothrow_move_constructible 为真时才选择移动搬迁元素。"
    },
    {
      "id": "cpp-ch5-q2",
      "type": "chooser",
      "title": "两个对象互相持有对方的 std::shared_ptr 会造成什么问题？如何解决？",
      "options": [
        "立即崩溃；改用裸指针",
        "引用计数永不归零导致内存泄漏；把其中一方（非拥有关系）改为 std::weak_ptr",
        "编译错误；加 mutable",
        "性能翻倍；无需解决"
      ],
      "answer": 1,
      "explanation": "循环强引用会让控制块 strong count 永远 >= 1，把反向引用改成 weak_ptr 即可破环。"
    },
    {
      "id": "cpp-ch5-q3",
      "type": "chooser",
      "title": "使用自定义无状态函数对象（struct Deleter）配合 std::unique_ptr<T, Deleter> 时，其体积通常为？",
      "options": [
        "固定 24 字节",
        "与裸指针 T* 相同（8 字节，受益于空基类优化 EBO）",
        "32 字节（包含控制块）",
        "16 字节"
      ],
      "answer": 1,
      "explanation": "无状态函数对象删除器可经由 EBO 压缩为 0 额外体积，比传入函数指针（额外占 8 字节）更紧凑。"
    },
    {
      "id": "cpp-ch5-q4",
      "type": "chooser",
      "title": "函数内部构造局部对象 std::string res = build(); 后，推荐的返回语句是？",
      "options": [
        "return std::move(res);",
        "return res;",
        "return std::forward<std::string>(res);",
        "return &res;"
      ],
      "answer": 1,
      "explanation": "直接 return res; 允许编译器触发 NRVO 直接在调用方栈帧构造，且即使不触发 NRVO 也会隐式优先移动。"
    },
    {
      "id": "cpp-ch5-f1",
      "type": "fill",
      "title": "使用 std::exchange 在移动构造中一行掏空源对象指针",
      "code": "Buf(Buf&& o) noexcept : ptr_(std::____(o.ptr_, nullptr)) {}",
      "blanks": [
        {
          "answer": "exchange",
          "accepts": [
            "exchange"
          ]
        }
      ],
      "explanation": "std::exchange(obj, new_val) 返回旧值同时写入新值，是编写移动构造的惯用手法。"
    },
    {
      "id": "cpp-ch5-f2",
      "type": "fill",
      "title": "安全地将 weak_ptr 提升为临时 shared_ptr 访问对象",
      "code": "if (auto sp = wp.____()) {\n    use(*sp);\n}",
      "blanks": [
        {
          "answer": "lock",
          "accepts": [
            "lock"
          ]
        }
      ],
      "explanation": "wp.lock() 原子检查对象是否存活并返回有效 shared_ptr 或空指针，避免 expired() 后的竞态。"
    },
    {
      "id": "cpp-ch5-f3",
      "type": "fill",
      "title": "使用标准工厂函数构造独占智能指针避免裸 new",
      "code": "auto cfg = std::____<Config>(\"prod\", 8080);",
      "blanks": [
        {
          "answer": "make_unique",
          "accepts": [
            "make_unique"
          ]
        }
      ],
      "explanation": "std::make_unique 异常安全且不重复书写类型名。"
    },
    {
      "id": "cpp-ch5-c1",
      "type": "code",
      "title": "实现通用作用域守卫 ScopeGuard（支持 dismiss 取消）",
      "desc": "实现模板类 <code>template &lt;typename Fn&gt; class ScopeGuard</code>：构造时接管可调用对象，析构时若未调用 <code>dismiss()</code> 则执行一次；禁止拷贝，支持移动（移动后源对象不再触发）。",
      "starterCode": "#include <utility>\n\ntemplate <typename Fn>\nclass ScopeGuard {\n    Fn fn_;\n    bool active_{true};\npublic:\n    explicit ScopeGuard(Fn fn) : fn_(std::move(fn)) {}\n    void dismiss() noexcept { active_ = false; }\n};",
      "solution": "#include <utility>\n\ntemplate <typename Fn>\nclass ScopeGuard {\n    Fn fn_;\n    bool active_{true};\npublic:\n    explicit ScopeGuard(Fn fn) : fn_(std::move(fn)) {}\n    ScopeGuard(const ScopeGuard&) = delete;\n    ScopeGuard& operator=(const ScopeGuard&) = delete;\n    ScopeGuard(ScopeGuard&& o) noexcept\n        : fn_(std::move(o.fn_)), active_(std::exchange(o.active_, false)) {}\n    ~ScopeGuard() {\n        if (active_) fn_();\n    }\n    void dismiss() noexcept { active_ = false; }\n};",
      "harness": "#include <iostream>\nint main() {\n    int count = 0;\n    {\n        ScopeGuard g1([&] { count += 10; });\n        ScopeGuard g2(std::move(g1));\n    }\n    int ok0 = (count == 10);\n    {\n        ScopeGuard g3([&] { count += 100; });\n        g3.dismiss();\n    }\n    int ok1 = (count == 10);\n    std::cout << (ok0 ? \"@@CASE_PASS:0:10\" : \"@@CASE_FAIL:0:10|\" + std::to_string(count)) << \"\\n\";\n    std::cout << (ok1 ? \"@@CASE_PASS:1:10\" : \"@@CASE_FAIL:1:10|\" + std::to_string(count)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "移动后仅触发一次 -> 10",
        "dismiss 后不触发 -> 10"
      ],
      "explanation": "ScopeGuard 用 std::exchange(o.active_, false) 确保移动所有权后原守卫不会重复执行清理。"
    },
    {
      "id": "cpp-ch5-c2",
      "type": "code",
      "title": "使用 weak_ptr 实现自动过期缓存查询",
      "desc": "实现 <code>int read_or_default(const std::weak_ptr&lt;int&gt;&amp; wp, int fallback)</code>：若 wp 指向的对象仍存活则返回其值，否则返回 fallback。",
      "starterCode": "#include <memory>\n\nint read_or_default(const std::weak_ptr<int>& wp, int fallback) {\n    return fallback;\n}",
      "solution": "#include <memory>\n\nint read_or_default(const std::weak_ptr<int>& wp, int fallback) {\n    if (auto sp = wp.lock()) {\n        return *sp;\n    }\n    return fallback;\n}",
      "harness": "#include <iostream>\nint main() {\n    auto sp = std::make_shared<int>(77);\n    std::weak_ptr<int> wp = sp;\n    int r0 = read_or_default(wp, -1);\n    sp.reset();\n    int r1 = read_or_default(wp, -1);\n    std::cout << (r0 == 77 ? \"@@CASE_PASS:0:77\" : \"@@CASE_FAIL:0:77|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == -1 ? \"@@CASE_PASS:1:-1\" : \"@@CASE_FAIL:1:-1|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "存活返回 77",
        "释放后返回 -1"
      ],
      "explanation": "wp.lock() 是在不延长缓存项生命周期的前提下安全读取缓存的标准做法。"
    }
  ]
};
