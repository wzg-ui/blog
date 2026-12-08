window.COURSE_CHAPTER = {
  "lang": "c",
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
      "title": "四类异常与信号 Pending/Blocked 位掩码",
      "lead": "只有 (pending & ~blocked) 非零时内核才递送信号，且常规信号不排队。",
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
              "异步",
              "时钟/网卡 I/O 完成",
              "总是返回下一条指令"
            ],
            [
              "陷阱 (Trap)",
              "同步",
              "syscall 系统调用",
              "总是返回下一条指令"
            ],
            [
              "故障 (Fault)",
              "同步（潜在可修复）",
              "缺页异常 Page Fault",
              "修复则重执行当前指令，否则 abort"
            ],
            [
              "终止 (Abort)",
              "同步（不可恢复）",
              "DRAM/SRAM 奇偶校验错误",
              "直接终止进程"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch8_signals.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n\ntypedef struct { uint32_t pending; uint32_t blocked; } SigState;\n\nstatic void sig_send(SigState *s, int sig) { s->pending |= (1u << sig); }\nstatic void sig_block(SigState *s, int sig) { s->blocked |= (1u << sig); }\nstatic void sig_unblock(SigState *s, int sig) { s->blocked &= ~(1u << sig); }\n\nstatic int sig_deliver(SigState *s) {\n    uint32_t ready = s->pending & ~s->blocked;\n    int fired = 0;\n    for (int sig = 1; sig < 32; sig++) {\n        if ((ready >> sig) & 1u) {\n            s->pending &= ~(1u << sig);\n            fired++;\n        }\n    }\n    return fired;\n}\n\nint main(void) {\n    SigState st = {0, 0};\n    sig_block(&st, 17);\n    sig_send(&st, 17); sig_send(&st, 17); sig_send(&st, 17);\n    int d1 = sig_deliver(&st);\n    sig_unblock(&st, 17);\n    int d2 = sig_deliver(&st);\n    printf(\"while_blocked=%d after_unblock=%d\\n\", d1, d2);\n    return 0;\n}",
          "expected": "while_blocked=0 after_unblock=1"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 8 章避坑总结",
      "lead": "UNIX 信号处理的两大致命误区。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "信号不排队 + 处理函数调 printf/malloc 死锁",
          "body": "handler 回收子进程必须写 <code>while (waitpid(-1, ..., WNOHANG) &gt; 0)</code> 排空；handler 内严禁调用不可重入的 <code>printf/malloc</code>。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线 C17 编译判题编程题，全部通过即掌握本章底层原理与 C 仿真实现。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "csapp-ch8-q1",
      "type": "chooser",
      "title": "信号合并语义",
      "desc": "当信号处于 blocked 状态期间先后到达 5 次，解除阻塞后会触发几次处理函数？",
      "options": [
        "5 次",
        "最多 1 次（pending 只有 1 个 bit，不排队）",
        "0 次",
        "随机次数"
      ],
      "answer": 1,
      "explanation": "标准信号在 pending 位向量中仅占 1 位。"
    },
    {
      "id": "csapp-ch8-q2",
      "type": "chooser",
      "title": "缺页故障恢复后控制流",
      "desc": "内核修复缺页（Page Fault）把页从磁盘调入后，控制流回到哪条指令？",
      "options": [
        "下一条指令",
        "重新执行刚刚触发缺页异常的那条指令",
        "退出进程",
        "main 函数"
      ],
      "answer": 1,
      "explanation": "Fault 可修复并重新运行引发异常的指令以完成访存。"
    },
    {
      "id": "csapp-ch8-q3",
      "type": "chooser",
      "title": "信号处理函数内禁用 malloc/printf",
      "desc": "在 C 信号处理函数内部调用 <code>malloc</code> 或 <code>printf</code> 为什么危险？",
      "options": [
        "太慢",
        "非异步信号安全（async-signal-safe），会争夺同一内部锁引发自死锁或堆损坏",
        "无法编译",
        "直接忽略"
      ],
      "answer": 1,
      "explanation": "应仅修改 volatile sig_atomic_t 标志或用 async-signal-safe 的 write/_exit。"
    },
    {
      "id": "csapp-ch8-q4",
      "type": "chooser",
      "title": "fork 返回两次的原因",
      "desc": "<code>fork()</code> 一次调用返回两次的内核原理是？",
      "options": [
        "CPU 物理分裂",
        "内核复制父进程上下文，父进程返回子 PID，子进程被调度恢复时同点返回 0",
        "编译器展开",
        "隐式线程"
      ],
      "answer": 1,
      "explanation": "子进程继承了停留在 fork 返回点上的 PC，于是也在同一地址返回 0。"
    },
    {
      "id": "csapp-ch8-f1",
      "type": "fill",
      "title": "待递送信号位运算掩码",
      "desc": "内核判断哪些信号可被立刻递送。",
      "question": "uint32_t ready = pending & ___blocked;",
      "blanks": [
        "~"
      ],
      "explanation": "pending 置 1 且未在 blocked 中置 1。"
    },
    {
      "id": "csapp-ch8-f2",
      "type": "fill",
      "title": "C17 异步信号标志类型",
      "desc": "信号处理函数中唯一标准保证单指令读写不被撕裂的标量类型是？",
      "question": "volatile ___ g_stop_flag = 0;",
      "blanks": [
        "sig_atomic_t"
      ],
      "explanation": "定义在 <signal.h> 的 sig_atomic_t。"
    },
    {
      "id": "csapp-ch8-f3",
      "type": "fill",
      "title": "fork 延时拷贝优化",
      "desc": "避免 fork 时立刻全量复制物理页的技术缩写 Copy-On-___。",
      "question": "// Copy-On-___",
      "blanks": [
        "Write",
        "write"
      ],
      "explanation": "COW 在真正写入触发写保护缺页时再复制该物理页。"
    },
    {
      "id": "csapp-ch8-c1",
      "type": "code",
      "title": "模拟带信号屏蔽位的进程信号收发状态机",
      "desc": "给定指令数组（<code>ops_type[i]</code> 为 <code>'S'</code>/<code>'B'</code>/<code>'U'</code>/<code>'D'</code>，参数为 <code>ops_sig[i]</code>），实现 <code>int sim_signals(const char *ops_type, const int *ops_sig, size_t n)</code>：统计并累计全部成功递送的信号总次数。",
      "starterCode": "#include <stddef.h>\n\nint sim_signals(const char *ops_type, const int *ops_sig, size_t n) {\n    (void)ops_type; (void)ops_sig; (void)n;\n    return 0;\n}",
      "solution": "#include <stddef.h>\n#include <stdint.h>\n\nint sim_signals(const char *ops_type, const int *ops_sig, size_t n) {\n    uint32_t pending = 0, blocked = 0;\n    int total = 0;\n    for (size_t i = 0; i < n; i++) {\n        char op = ops_type[i];\n        int sig = ops_sig[i];\n        if (op == 'S') pending |= (1u << sig);\n        else if (op == 'B') blocked |= (1u << sig);\n        else if (op == 'U') blocked &= ~(1u << sig);\n        else if (op == 'D') {\n            uint32_t ready = pending & ~blocked;\n            for (int b = 0; b < 32; b++) {\n                if ((ready >> b) & 1u) {\n                    pending &= ~(1u << b);\n                    total++;\n                }\n            }\n        }\n    }\n    return total;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    char ops[7] = {'B','S','S','S','D','U','D'};\n    int sigs[7] = {2, 2, 2, 5, 0, 2, 0};\n    int r0 = sim_signals(ops, sigs, 7);\n    printf(\"%s:0:%d\\n\", r0 == 2 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    return 0;\n}",
      "testLabels": [
        "阻塞合并与解封递送共 2 个信号"
      ],
      "explanation": "阻塞期间两次到达相同信号仅在 pending 占 1 位，解除后递送 1 次。"
    },
    {
      "id": "csapp-ch8-c2",
      "type": "code",
      "title": "模拟 Round-Robin 时间片调度轮数",
      "desc": "实现 <code>int rr_total_turns(const int *bursts, size_t n, int quantum)</code>：模拟时间片大小为 <code>quantum</code> 的环形就绪队列调度，返回共发生多少个时间片调度（不改原 bursts）。",
      "starterCode": "#include <stddef.h>\n\nint rr_total_turns(const int *bursts, size_t n, int quantum) {\n    (void)bursts; (void)n; (void)quantum;\n    return 0;\n}",
      "solution": "#include <stddef.h>\n\nint rr_total_turns(const int *bursts, size_t n, int quantum) {\n    int rem[64];\n    int head = 0, tail = 0;\n    for (size_t i = 0; i < n && tail < 64; i++) {\n        if (bursts[i] > 0) rem[tail++] = bursts[i];\n    }\n    int turns = 0;\n    while (head != tail) {\n        int cur = rem[head];\n        head = (head + 1) % 64;\n        turns++;\n        int run = cur < quantum ? cur : quantum;\n        if (cur > run) {\n            rem[tail] = cur - run;\n            tail = (tail + 1) % 64;\n        }\n    }\n    return turns;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int a[3] = {5, 3, 2};\n    int b[2] = {4, 4};\n    int t0 = rr_total_turns(a, 3, 2);\n    int t1 = rr_total_turns(b, 2, 4);\n    printf(\"%s:0:%d\\n\", t0 == 6 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", t0);\n    printf(\"%s:1:%d\\n\", t1 == 2 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", t1);\n    return 0;\n}",
      "testLabels": [
        "{5,3,2} q=2 -> 6 轮",
        "{4,4} q=4 -> 2 轮"
      ],
      "explanation": "环形缓冲区用 O(1) 入队/出队清晰模拟分时多任务时间片流转。"
    }
  ]
};
