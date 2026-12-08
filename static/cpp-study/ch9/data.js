window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "cpp-ch9",
  "chapterNum": "第 9 章",
  "title": "多线程并发与异步工程语法",
  "prev": {
    "dir": "ch8",
    "label": "第 8 章 · 现代错误处理与类型安全建模"
  },
  "next": {
    "dir": "ch10",
    "label": "第 10 章 · 模块化工程、PIMPL 与编译期编程"
  },
  "sections": [
    {
      "id": "jthread-mutex",
      "title": "std::jthread、scoped_lock 与原子计数",
      "lead": "C++20 std::jthread 析构时自动 join，彻底消除忘记 join 导致 std::terminate() 的低级故障；多锁一律用 std::scoped_lock。",
      "blocks": [
        {
          "type": "code",
          "name": "ch9_concurrency.cpp",
          "code": "#include <atomic>\n#include <iostream>\n#include <mutex>\n#include <thread>\n\nstruct Account {\n    std::mutex mtx;\n    int balance;\n    explicit Account(int b) : balance(b) {}\n};\n\nvoid transfer(Account& from, Account& to, int amount) {\n    if (&from == &to) return;\n    std::scoped_lock lock(from.mtx, to.mtx);\n    if (from.balance >= amount) {\n        from.balance -= amount;\n        to.balance += amount;\n    }\n}\n\nint main() {\n    Account a(100), b(100);\n    std::atomic<int> ops{0};\n    {\n        std::jthread t1([&] { for (int i = 0; i < 50; ++i) { transfer(a, b, 1); ops.fetch_add(1, std::memory_order_relaxed); } });\n        std::jthread t2([&] { for (int i = 0; i < 50; ++i) { transfer(b, a, 1); ops.fetch_add(1, std::memory_order_relaxed); } });\n    }\n    std::cout << \"sum=\" << (a.balance + b.balance) << \" ops=\" << ops.load() << '\\n';\n    return 0;\n}",
          "expected": "sum=200 ops=100"
        },
        {
          "type": "stepAnim",
          "id": "anim-cpp-lock",
          "title": "双锁死锁成因 vs std::scoped_lock 解决演示",
          "sub": "对比手工按不同顺序加锁触发 AB-BA 死锁，与 scoped_lock 的无死锁加锁",
          "scenarios": [
            {
              "label": "AB-BA 死锁 vs scoped_lock",
              "code": [
                "// 线程1: transfer(A, B)   线程2: transfer(B, A)",
                "lock(A.mtx);              lock(B.mtx);",
                "lock(B.mtx); // 等线程2   lock(A.mtx); // 等线程1 -> 死锁!",
                "// 修复：std::scoped_lock lk(from.mtx, to.mtx);",
                "from.balance -= amt; to.balance += amt;"
              ],
              "steps": [
                {
                  "hl": [
                    2
                  ],
                  "desc": "T1 拿到 A.mtx，同时 T2 拿到 B.mtx，双方各自持有一把锁。",
                  "slots": [
                    {
                      "name": "T1",
                      "state": "is-mut",
                      "badge": "holds A",
                      "val": "等待 B.mtx",
                      "note": ""
                    },
                    {
                      "name": "T2",
                      "state": "is-mut",
                      "badge": "holds B",
                      "val": "等待 A.mtx",
                      "note": ""
                    }
                  ]
                },
                {
                  "hl": [
                    3
                  ],
                  "desc": "T1 尝试锁 B、T2 尝试锁 A，形成循环等待（AB-BA 死锁），进程永久卡死。",
                  "slots": [
                    {
                      "name": "T1 <-> T2",
                      "state": "is-error",
                      "badge": "DEADLOCK",
                      "val": "互等对方释放锁",
                      "note": "手工双 lock_guard 的致命风险"
                    }
                  ]
                },
                {
                  "hl": [
                    4,
                    5
                  ],
                  "desc": "改用 C++17 std::scoped_lock(from.mtx, to.mtx)：内部用防死锁锁算法同时获取双锁并提交转账。",
                  "slots": [
                    {
                      "name": "scoped_lock",
                      "state": "is-ok",
                      "badge": "Deadlock-free",
                      "val": "原子化获取双锁",
                      "note": "生产多锁唯一推荐写法"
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
      "id": "cv-future",
      "title": "condition_variable 谓词等待与 promise/future",
      "lead": "永远把 condition_variable::wait 写成带谓词 Lambda 的形式，防范虚假唤醒（Spurious Wakeup）。",
      "blocks": [
        {
          "type": "code",
          "name": "ch9_cv_future.cpp",
          "code": "#include <condition_variable>\n#include <future>\n#include <iostream>\n#include <mutex>\n#include <queue>\n#include <thread>\n\nint main() {\n    std::mutex mtx;\n    std::condition_variable cv;\n    std::queue<int> q;\n    bool done = false;\n\n    std::promise<int> prom;\n    auto fut = prom.get_future();\n\n    std::jthread consumer([&] {\n        int sum = 0;\n        while (true) {\n            std::unique_lock lk(mtx);\n            cv.wait(lk, [&] { return !q.empty() || done; });\n            while (!q.empty()) {\n                sum += q.front();\n                q.pop();\n            }\n            if (done) break;\n        }\n        prom.set_value(sum);\n    });\n\n    {\n        std::scoped_lock lk(mtx);\n        for (int v : {10, 20, 30}) q.push(v);\n        done = true;\n    }\n    cv.notify_one();\n\n    std::cout << \"consumed_sum=\" << fut.get() << '\\n';\n    return 0;\n}",
          "expected": "consumed_sum=60"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程避坑总结",
      "lead": "第 9 章并发编程高发线上故障。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "condition_variable 无谓词 wait 遭遇虚假唤醒或信号丢失",
          "body": "直接写 <code>cv.wait(lk)</code> 既可能因为 OS 虚假唤醒在队列仍空时继续执行，也可能因为 notify 先于 wait 发生而永久挂起！必须配共享状态布尔/队列判断谓词。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "std::thread 析构前未 join 也未 detach 直接崩溃",
          "body": "C++20 优先使用 <code>std::jthread</code>，它在析构时自动请求停止并 join。"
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
      "id": "cpp-ch9-q1",
      "type": "chooser",
      "title": "同时锁定两把互斥锁以防 AB-BA 死锁时，C++17+ 首选？",
      "options": [
        "按参数顺序写两个 std::lock_guard",
        "std::scoped_lock lock(m1, m2);",
        "调用 m1.lock(); m2.lock();",
        "用 volatile 代替锁"
      ],
      "answer": 1,
      "explanation": "std::scoped_lock 内部调用防死锁锁算法同时获取多把锁，且离开作用域自动 RAII 解锁。"
    },
    {
      "id": "cpp-ch9-q2",
      "type": "chooser",
      "title": "为什么 condition_variable::wait 必须传谓词（如 `cv.wait(lk, [&]{ return ready; })`）？",
      "options": [
        "不传谓词无法编译",
        "防范操作系统的虚假唤醒（Spurious Wakeup）与唤醒先于等待发生的丢失",
        "让解锁更快",
        "把 unique_lock 变成 lock_guard"
      ],
      "answer": 1,
      "explanation": "带谓词的 wait 内部等价于 while (!pred()) wait(lk);，彻底免疫虚假唤醒与早到通知。"
    },
    {
      "id": "cpp-ch9-q3",
      "type": "chooser",
      "title": "C++20 的 std::jthread 相比 std::thread 最主要的改进是？",
      "options": [
        "只能在 Linux 运行",
        "析构时自动 join 且内置 std::stop_token 协作取消机制",
        "免除所有数据竞争",
        "不消耗操作系统线程"
      ],
      "answer": 1,
      "explanation": "jthread 是真正符合 RAII 原则的线程包装类。"
    },
    {
      "id": "cpp-ch9-q4",
      "type": "chooser",
      "title": "多线程仅需递增一个全局统计指标（无其他关联数据同步）时，最低开销且线程安全的写法是？",
      "options": [
        "volatile int cnt;",
        "std::atomic<int> cnt; cnt.fetch_add(1, std::memory_order_relaxed);",
        "普通 int 直接 ++",
        "每次新建一个 std::mutex"
      ],
      "answer": 1,
      "explanation": "volatile 在 C++ 中不提供原子性也不防数据竞争；纯计数器使用 atomic relaxed 即可安全且高效。"
    },
    {
      "id": "cpp-ch9-f1",
      "type": "fill",
      "title": "与 condition_variable::wait 配合使用的可临时解锁锁包装",
      "code": "std::____<std::mutex> lk(mtx);\ncv.wait(lk, [&]{ return ready; });",
      "blanks": [
        {
          "answer": "unique_lock",
          "accepts": [
            "unique_lock"
          ]
        }
      ],
      "explanation": "wait 期间需要临时释放并在唤醒后重新加锁，因此必须传 unique_lock 而非 lock_guard。"
    },
    {
      "id": "cpp-ch9-f2",
      "type": "fill",
      "title": "通过 promise 向另一线程持有的 future 投递计算结果",
      "code": "prom.____(42);",
      "blanks": [
        {
          "answer": "set_value",
          "accepts": [
            "set_value"
          ]
        }
      ],
      "explanation": "promise::set_value 写入共享状态并唤醒阻塞在 future::get() 的消费者。"
    },
    {
      "id": "cpp-ch9-f3",
      "type": "fill",
      "title": "原子比较并交换（CAS）常用于无锁更新最大/最小值",
      "code": "while (cur < val && !best.____(cur, val)) {}",
      "blanks": [
        {
          "answer": "compare_exchange_weak",
          "accepts": [
            "compare_exchange_weak",
            "compare_exchange_strong"
          ]
        }
      ],
      "explanation": "在循环中优先用 compare_exchange_weak，在 ARM/RISC-V LL/SC 架构上开销更小。"
    },
    {
      "id": "cpp-ch9-c1",
      "type": "code",
      "title": "使用 CAS 实现线程安全的原子最大值更新",
      "desc": "实现 <code>void atomic_update_max(std::atomic&lt;int&gt;&amp; target, int candidate)</code>：使用 <code>compare_exchange_weak</code> 循环保证多线程并发调用后，<code>target</code> 始终保存出现过的最大值。",
      "starterCode": "#include <atomic>\n\nvoid atomic_update_max(std::atomic<int>& target, int candidate) {\n    // 使用 compare_exchange_weak 实现无锁 max 更新\n}",
      "solution": "#include <atomic>\n\nvoid atomic_update_max(std::atomic<int>& target, int candidate) {\n    int cur = target.load(std::memory_order_relaxed);\n    while (cur < candidate &&\n           !target.compare_exchange_weak(cur, candidate, std::memory_order_relaxed)) {\n    }\n}",
      "harness": "#include <iostream>\n#include <thread>\n#include <vector>\nint main() {\n    std::atomic<int> best{0};\n    {\n        std::vector<std::jthread> ts;\n        for (int t = 1; t <= 4; ++t) {\n            ts.emplace_back([&, t] {\n                for (int k = 1; k <= 100; ++k) atomic_update_max(best, t * 1000 + k);\n            });\n        }\n    }\n    int r0 = best.load();\n    atomic_update_max(best, 500);\n    int r1 = best.load();\n    std::cout << (r0 == 4100 ? \"@@CASE_PASS:0:4100\" : \"@@CASE_FAIL:0:4100|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 4100 ? \"@@CASE_PASS:1:4100\" : \"@@CASE_FAIL:1:4100|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "4线程并发更新最大值 -> 4100",
        "传入更小值不覆盖 -> 4100"
      ],
      "explanation": "compare_exchange_weak 失败时会自动把 target 最新值回写进 cur，非常适合 CAS 循环。"
    },
    {
      "id": "cpp-ch9-c2",
      "type": "code",
      "title": "实现线程安全的阻塞任务队列",
      "desc": "实现 <code>SafeQueue</code>：提供 <code>void push(int v)</code>、<code>void close()</code> 和 <code>bool pop(int&amp; out)</code>（队列空且未关闭时用 <code>condition_variable</code> 阻塞等待；若队列空且已关闭返回 <code>false</code>，弹出成功返回 <code>true</code>）。",
      "starterCode": "#include <condition_variable>\n#include <mutex>\n#include <queue>\n\nclass SafeQueue {\n    std::mutex mtx_;\n    std::condition_variable cv_;\n    std::queue<int> q_;\n    bool closed_{false};\npublic:\n    void push(int v) {}\n    void close() {}\n    bool pop(int& out) { return false; }\n};",
      "solution": "#include <condition_variable>\n#include <mutex>\n#include <queue>\n\nclass SafeQueue {\n    std::mutex mtx_;\n    std::condition_variable cv_;\n    std::queue<int> q_;\n    bool closed_{false};\npublic:\n    void push(int v) {\n        {\n            std::scoped_lock lk(mtx_);\n            q_.push(v);\n        }\n        cv_.notify_one();\n    }\n    void close() {\n        {\n            std::scoped_lock lk(mtx_);\n            closed_ = true;\n        }\n        cv_.notify_all();\n    }\n    bool pop(int& out) {\n        std::unique_lock lk(mtx_);\n        cv_.wait(lk, [&] { return !q_.empty() || closed_; });\n        if (q_.empty()) return false;\n        out = q_.front();\n        q_.pop();\n        return true;\n    }\n};",
      "harness": "#include <iostream>\n#include <thread>\nint main() {\n    SafeQueue sq;\n    int sum = 0;\n    {\n        std::jthread c([&] {\n            int v = 0;\n            while (sq.pop(v)) sum += v;\n        });\n        for (int i = 1; i <= 10; ++i) sq.push(i);\n        sq.close();\n    }\n    int dummy = 0;\n    bool after = sq.pop(dummy);\n    std::cout << (sum == 55 ? \"@@CASE_PASS:0:55\" : \"@@CASE_FAIL:0:55|\" + std::to_string(sum)) << \"\\n\";\n    std::cout << (!after ? \"@@CASE_PASS:1:closed\" : \"@@CASE_FAIL:1:closed|open\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "生产者-消费者累计 1..10 -> 55",
        "close 后 pop 返回 false"
      ],
      "explanation": "close() 必须调用 notify_all() 唤醒所有可能阻塞的消费者线程，避免优雅停机挂死。"
    }
  ]
};
