window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "csapp-ch8",
  "chapterNum": "CSAPP · 第 8 章",
  "title": "异常控制流（ECF、进程与信号）",
  "prev": {
    "dir": "ch7",
    "label": "第 7 章 · 链接（ELF 符号解析与重定位）"
  },
  "next": {
    "dir": "ch9",
    "label": "第 9 章 · 虚拟内存与动态内存分配器"
  },
  "sections": [
    {
      "id": "ecf-classes",
      "title": "四类异常与信号阻塞（Pending & Blocked 位掩码）",
      "lead": "内核为每个进程维护 pending 与 blocked 两个位向量：只有 (pending & ~blocked) 非零时才会递送信号。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "异常类别",
            "异步/同步",
            "典型案例",
            "返回行为"
          ],
          "rows": [
            [
              "中断 (Interrupt)",
              "异步（来自处理器外部硬件引脚）",
              "时钟定时器、网卡/磁盘 I/O 完成",
              "总是返回<strong>下一条</strong>指令"
            ],
            [
              "陷阱 (Trap)",
              "同步（有意执行 syscall/int 触发）",
              "read/write/fork 系统调用、断点",
              "总是返回<strong>下一条</strong>指令"
            ],
            [
              "故障 (Fault)",
              "同步（潜在可修复错误）",
              "缺页异常（Page Fault）、除零、一般保护异常",
              "修复成功则<strong>重新执行当前</strong>指令，否则 abort"
            ],
            [
              "终止 (Abort)",
              "同步（不可恢复硬件错误）",
              "DRAM/SRAM 奇偶校验致命硬件损坏",
              "永不返回，直接终止进程"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch8_signals.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n#include <vector>\n\nstruct SignalState {\n    uint32_t pending{0};\n    uint32_t blocked{0};\n\n    void send(int sig) { pending |= (uint32_t{1} << sig); }\n    void block(int sig) { blocked |= (uint32_t{1} << sig); }\n    void unblock(int sig) { blocked &= ~(uint32_t{1} << sig); }\n\n    std::vector<int> deliver() {\n        std::vector<int> fired;\n        uint32_t ready = pending & ~blocked;\n        for (int sig = 1; sig < 32; ++sig) {\n            if ((ready >> sig) & 1u) {\n                pending &= ~(uint32_t{1} << sig); // 清空 pending（注意信号不会排队！）\n                fired.push_back(sig);\n            }\n        }\n        return fired;\n    }\n};\n\nint main() {\n    SignalState st;\n    st.block(17); // 屏蔽 SIGCHLD(17)\n    st.send(17); st.send(17); st.send(17); // 连续 3 次到达只置 1 次 pending 位\n    auto d1 = st.deliver();\n    st.unblock(17);\n    auto d2 = st.deliver();\n    std::cout << \"while_blocked=\" << d1.size() << \" after_unblock=\" << d2.size() << '\\n';\n    return 0;\n}",
          "expected": "while_blocked=0 after_unblock=1"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 8 章避坑总结",
      "lead": "UNIX 信号与进程控制经典死坑。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "同一信号未阻塞时不会排队！pending 位只能记「至少一次」",
          "body": "如果 3 个子进程同时退出触发 <code>SIGCHLD</code> 而处理函数只调一次 <code>waitpid</code>，必定漏收 2 个变成僵尸进程！正确写法是在 handler 内用 <code>while (waitpid(-1, ..., WNOHANG) &gt; 0)</code> 排空全部已退出子进程。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "信号处理函数内调用 printf / malloc 引发死锁与堆破坏",
          "body": "<code>printf</code> 和 <code>malloc</code> 内部持有全局锁且不可重入！若主程序持锁期间被信号打断而 handler 又调用 <code>malloc</code>，立即自死锁；仅允许使用异步信号安全函数（如 <code>write</code>）或写入 <code>volatile sig_atomic_t</code> 标志位。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线编译判题编程题，全部通过即掌握本章底层原理与 C++ 仿真实现。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "csapp-ch8-q1",
      "type": "chooser",
      "title": "如果某进程发送了 5 次同一种常规 POSIX 信号且当时该信号正处于 blocked 状态，解除阻塞后处理函数会被执行几次？",
      "options": [
        "5 次",
        "最多 1 次（因为 pending 只是单个比特位，不排队）",
        "0 次",
        "随机次数"
      ],
      "answer": 1,
      "explanation": "标准信号在 pending 位向量中仅占 1 位，多次到达只会保持该位为 1，不会累计计数。"
    },
    {
      "id": "csapp-ch8-q2",
      "type": "chooser",
      "title": "当发生缺页异常（Page Fault，内核可把缺页从磁盘调入内存并建立映射）时，异常返回后会从哪里继续执行？",
      "options": [
        "下一条指令",
        "重新执行刚刚触发缺页异常的那条当前指令",
        "直接退出进程",
        "跳到 main 函数"
      ],
      "answer": 1,
      "explanation": "缺页属于 Fault（故障），修复缺页条件后必须重跑那条访存指令以取得数据。"
    },
    {
      "id": "csapp-ch8-q3",
      "type": "chooser",
      "title": "在信号处理函数内部调用 `malloc()` 或 `printf()` 为什么极其危险？",
      "options": [
        "太慢",
        "它们不是异步信号安全（async-signal-safe）的，可能与被中断的流争夺同一把内部锁导致死锁或破坏堆链表",
        "无法编译",
        "会被忽略"
      ],
      "answer": 1,
      "explanation": "CSAPP Ch8 强调异步信号处理中只应访问 atomic/sig_atomic_t 或调用 write/_exit 等安全系统调用。"
    },
    {
      "id": "csapp-ch8-q4",
      "type": "chooser",
      "title": "fork() 一次调用却「返回两次」的根本原因在于？",
      "options": [
        "CPU 硬件支持一分二",
        "内核复制了父进程的地址空间与上下文，分别在父进程返回子 PID，在新建子进程调度恢复时返回 0",
        "编译器把 fork 展开成了两段代码",
        "使用了多线程"
      ],
      "answer": 1,
      "explanation": "子进程继承了父进程 PC（停在 fork 返回点），被调度器唤醒时自然也在同一点返回 0。"
    },
    {
      "id": "csapp-ch8-f1",
      "type": "fill",
      "title": "由内核计算当前允许被立即递送的信号位掩码公式",
      "code": "uint32_t ready = pending & ____blocked;",
      "blanks": [
        {
          "answer": "~",
          "accepts": [
            "~"
          ]
        }
      ],
      "explanation": "pending 中置位且未在 blocked 中置位的信号才能被递送。"
    },
    {
      "id": "csapp-ch8-f2",
      "type": "fill",
      "title": "信号处理函数中唯一推荐用于读写标志的标量类型（或 atomic）",
      "code": "volatile ____ g_stop_flag = 0;",
      "blanks": [
        {
          "answer": "sig_atomic_t",
          "accepts": [
            "sig_atomic_t",
            "std::sig_atomic_t"
          ]
        }
      ],
      "explanation": "sig_atomic_t 保证单指令读写原子完成，不被信号撕裂。"
    },
    {
      "id": "csapp-ch8-f3",
      "type": "fill",
      "title": "在 fork 后避免父子进程立刻拷贝全量物理页、直到写入才复制页表的内核优化",
      "code": "// Copy-On-____ (写时复制)",
      "blanks": [
        {
          "answer": "Write",
          "accepts": [
            "Write",
            "write"
          ]
        }
      ],
      "explanation": "COW 把两边页表暂时都标记为只读共享，极大加速了 fork()。"
    },
    {
      "id": "csapp-ch8-c1",
      "type": "code",
      "title": "模拟带信号屏蔽位的进程信号收发状态机",
      "desc": "实现 <code>int sim_signals(const std::vector&lt;std::pair&lt;char, int&gt;&gt;&amp; ops)</code>：<code>'S'</code> 表示发送信号 bit <code>x</code> (0..31)；<code>'B'</code> 表示阻塞信号 <code>x</code>；<code>'U'</code> 表示解除阻塞；<code>'D'</code>（x 忽略）执行一次递送（按低位到高位递送全部 <code>pending &amp; ~blocked</code> 信号并清零对应 pending 位）。返回总计递送出的信号个数。",
      "starterCode": "#include <cstdint>\n#include <utility>\n#include <vector>\n\nint sim_signals(const std::vector<std::pair<char, int>>& ops) {\n    return 0;\n}",
      "solution": "#include <cstdint>\n#include <utility>\n#include <vector>\n\nint sim_signals(const std::vector<std::pair<char, int>>& ops) {\n    uint32_t pending = 0, blocked = 0;\n    int total = 0;\n    for (auto [op, sig] : ops) {\n        if (op == 'S') pending |= (uint32_t{1} << sig);\n        else if (op == 'B') blocked |= (uint32_t{1} << sig);\n        else if (op == 'U') blocked &= ~(uint32_t{1} << sig);\n        else if (op == 'D') {\n            uint32_t ready = pending & ~blocked;\n            for (int i = 0; i < 32; ++i) {\n                if ((ready >> i) & 1u) {\n                    pending &= ~(uint32_t{1} << i);\n                    ++total;\n                }\n            }\n        }\n    }\n    return total;\n}",
      "harness": "#include <iostream>\nint main() {\n    int r0 = sim_signals({{'B',2},{'S',2},{'S',2},{'S',5},{'D',0},{'U',2},{'D',0}});\n    std::cout << (r0 == 2 ? \"@@CASE_PASS:0:2\" : \"@@CASE_FAIL:0:2|\" + std::to_string(r0)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "阻塞合并与解封后递送共 2 个信号"
      ],
      "explanation": "两次 S(2) 阻塞期间合并为 1 个，加上 S(5) 共 2 次递送。"
    },
    {
      "id": "csapp-ch8-c2",
      "type": "code",
      "title": "模拟时间片轮转（Round-Robin）上下文切换完成时间",
      "desc": "给定 <code>n</code> 个就绪进程的所需运行时间 <code>bursts</code> 与时间片大小 <code>quantum</code>（无新增进程，忽略切换成本），实现 <code>int rr_total_turns(std::vector&lt;int&gt; bursts, int quantum)</code>：按环形队列顺序每次给队首进程执行 <code>min(rem, quantum)</code>，若未完成则重新排回队尾。返回总共发生的调度分片次数（上下文切换片数）。",
      "starterCode": "#include <vector>\n\nint rr_total_turns(std::vector<int> bursts, int quantum) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <queue>\n#include <vector>\n\nint rr_total_turns(std::vector<int> bursts, int quantum) {\n    std::queue<int> q;\n    for (int b : bursts) if (b > 0) q.push(b);\n    int turns = 0;\n    while (!q.empty()) {\n        int cur = q.front(); q.pop();\n        ++turns;\n        int run = std::min(cur, quantum);\n        if (cur > run) q.push(cur - run);\n    }\n    return turns;\n}",
      "harness": "#include <iostream>\nint main() {\n    int t0 = rr_total_turns({5, 3, 2}, 2); // P0:2(rem3), P1:2(rem1), P2:2(done) | P0:2(rem1), P1:1(done) | P0:1(done) -> 6次\n    int t1 = rr_total_turns({4, 4}, 4);    // 2次\n    std::cout << (t0 == 6 ? \"@@CASE_PASS:0:6\" : \"@@CASE_FAIL:0:6|\" + std::to_string(t0)) << \"\\n\";\n    std::cout << (t1 == 2 ? \"@@CASE_PASS:1:2\" : \"@@CASE_FAIL:1:2|\" + std::to_string(t1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "{5,3,2} 时间片2 -> 6轮调度",
        "{4,4} 时间片4 -> 2轮调度"
      ],
      "explanation": "每个进程需要 ceil(burst / quantum) 个时间片完成，队列模拟直观体现逻辑控制流交错并发。"
    }
  ]
};
