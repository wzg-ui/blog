window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch10",
  "chapterNum": "第 10 章",
  "title": "C11 原子操作、pthread 并发与工程工具链",
  "prev": {
    "dir": "ch9",
    "label": "第 9 章 · Opaque 指针、vtable 与回调"
  },
  "next": null,
  "sections": [
    {
      "id": "c11-atomics-pthread",
      "title": "<stdatomic.h> 与 <pthread.h> 多线程同步",
      "lead": "volatile 只阻止编译器寄存器缓存而不提供原子性与跨核可见性保障。",
      "blocks": [
        {
          "type": "code",
          "name": "ch10_atomic_threads.c",
          "code": "#include <pthread.h>\n#include <stdatomic.h>\n#include <stdio.h>\n\ntypedef struct {\n    atomic_int *counter;\n    int iters;\n} WorkerArg;\n\nstatic void *worker(void *arg) {\n    WorkerArg *w = arg;\n    for (int i = 0; i < w->iters; i++) {\n        atomic_fetch_add_explicit(w->counter, 1, memory_order_relaxed);\n    }\n    return NULL;\n}\n\nint main(void) {\n    atomic_int cnt = 0;\n    WorkerArg arg = { .counter = &cnt, .iters = 10000 };\n    pthread_t t1, t2;\n    pthread_create(&t1, NULL, worker, &arg);\n    pthread_create(&t2, NULL, worker, &arg);\n    pthread_join(t1, NULL);\n    pthread_join(t2, NULL);\n    printf(\"final=%d\\n\", atomic_load(&cnt));\n    return 0;\n}",
          "expected": "final=20000"
        }
      ]
    },
    {
      "id": "sanitizers-build",
      "title": "工业级构建警告与 Sanitizers 防线",
      "lead": "编译参数与 Sanitizers 能抓出 95% 肉眼看不到的越界、泄漏与数据竞争。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "编译选项",
            "检测目标",
            "适用阶段"
          ],
          "rows": [
            [
              "<code>-Wall -Wextra -Wconversion -Werror</code>",
              "隐式收窄、格式符不匹配、未初始化警告升级为报错",
              "全阶段强制开启"
            ],
            [
              "<code>-fsanitize=address,undefined</code>",
              "堆/栈越界、Use-After-Free、内存泄漏、整数溢出 UB",
              "开发 + CI 单测"
            ],
            [
              "<code>-fsanitize=thread</code>",
              "无锁/有锁竞争数据竞争（Data Race）",
              "并发压力测试"
            ]
          ]
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "别用 volatile 当并发原语，也别忘了在返回错误路径上解锁 mutex。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "volatile != atomic",
          "body": "<code>volatile int cnt</code> 仅用于内存映射硬件寄存器（MMIO）或 <code>sig_atomic_t</code> 信号处理，多线程做 <code>cnt++</code> 仍会发生严重的 read-modify-write 丢失更新和数据竞争（UB）。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线 C17 编译判题编程题，全部通过即掌握本章系统工程实践。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "c-ch10-e1",
      "type": "chooser",
      "title": "为什么 volatile 不能用于线程计数",
      "desc": "两线程同时对 <code>volatile int x</code> 做 <code>x++</code>，为什么结果会小于预期？",
      "options": [
        "volatile 变量是只读的",
        "x++ 仍分为读-改-写三条指令，volatile 不提供原子性与跨核内存屏障",
        "volatile 只支持 float",
        "pthread 禁止使用 volatile"
      ],
      "answer": 1,
      "explanation": "并发计数必须使用 <stdatomic.h> 的 atomic_int 或互斥锁保护。"
    },
    {
      "id": "c-ch10-e2",
      "type": "chooser",
      "title": "抓取数据竞争的工具选项",
      "desc": "在 Linux/macOS GCC/Clang 测试并发代码是否存在未同步读写竞争（Data Race），应开启哪个选项？",
      "options": [
        "-fsanitize=address",
        "-fsanitize=thread",
        "-O3",
        "-static"
      ],
      "answer": 1,
      "explanation": "ThreadSanitizer (-fsanitize=thread) 专门用来检测多线程数据竞争。"
    },
    {
      "id": "c-ch10-e3",
      "type": "chooser",
      "title": "纯统计计数器最轻量的内存序",
      "desc": "多个线程只做全局请求数累加 <code>atomic_fetch_add_explicit</code>（无需同步其它内存读写），用哪种 memory_order 性能最优？",
      "options": [
        "memory_order_seq_cst",
        "memory_order_relaxed",
        "memory_order_consume",
        "不需要原子操作"
      ],
      "answer": 1,
      "explanation": "memory_order_relaxed 只保证本原子变量的修饰原子性与顺序，不施加多余栅栏开销。"
    },
    {
      "id": "c-ch10-e4",
      "type": "chooser",
      "title": "pthread_mutex 加锁后防止中途 return 死锁",
      "desc": "由于 C 没有 RAII，在持锁函数有多个错误校验出口时，最佳实践是？",
      "options": [
        "不解锁直接退出",
        "把所有失败出口 goto 到统一的 unlock_and_return 标签",
        "每层递归重初始化新锁",
        "换成自旋等待"
      ],
      "answer": 1,
      "explanation": "单出口 goto cleanup/unlock 是 C 系统编程保证锁必被释放的惯用技巧。"
    },
    {
      "id": "c-ch10-e5",
      "type": "fill",
      "title": "C11/C17 原子操作头文件",
      "desc": "填写使用 atomic_int 与 atomic_fetch_add 需包含的标准头文件。",
      "question": "#include <___>",
      "blanks": [
        "stdatomic.h"
      ],
      "explanation": "<stdatomic.h> 提供标准跨平台原子类型与操作原语。"
    },
    {
      "id": "c-ch10-e6",
      "type": "fill",
      "title": "等待子线程完成回收资源",
      "desc": "防止主线程先退出并清理 pthread_t t 资源。",
      "question": "___(t, NULL);",
      "blanks": [
        "pthread_join"
      ],
      "explanation": "pthread_join 阻塞等待目标线程退出并回收其内核/线程资源。"
    },
    {
      "id": "c-ch10-e7",
      "type": "fill",
      "title": "启用内存越界与 UB 检测",
      "desc": "填写 Clang/GCC 开启 AddressSanitizer 与 UndefinedBehaviorSanitizer 的开关组合。",
      "question": "gcc -g -O1 -fsanitize=___ app.c",
      "blanks": [
        "address,undefined",
        "undefined,address"
      ],
      "explanation": "ASan + UBSan 是 C 开发与 CI 必备的防线。"
    },
    {
      "id": "c-ch10-c1",
      "type": "code",
      "title": "互斥锁保护有界计数器累加",
      "desc": "已知 <code>struct SafeBox { pthread_mutex_t mu; int sum; };</code>，实现 <code>void safe_add(struct SafeBox *b, int delta)</code>：如果 <code>delta &gt; 0</code> 则加到 <code>b->sum</code>，要求加锁且任何分支绝不遗漏解锁。",
      "starterCode": "#include <pthread.h>\n\nstruct SafeBox {\n    pthread_mutex_t mu;\n    int sum;\n};\n\nvoid safe_add(struct SafeBox *b, int delta) {\n    (void)b; (void)delta;\n}",
      "solution": "#include <pthread.h>\n\nstruct SafeBox {\n    pthread_mutex_t mu;\n    int sum;\n};\n\nvoid safe_add(struct SafeBox *b, int delta) {\n    if (!b) return;\n    pthread_mutex_lock(&b->mu);\n    if (delta > 0) {\n        b->sum += delta;\n    }\n    pthread_mutex_unlock(&b->mu);\n}",
      "harness": "#include <stdio.h>\nstatic void *th(void *p) {\n    struct SafeBox *b = p;\n    for (int i = 0; i < 5000; i++) safe_add(b, 1);\n    safe_add(b, -10);\n    return NULL;\n}\nint main(void) {\n    struct SafeBox b = { PTHREAD_MUTEX_INITIALIZER, 0 };\n    pthread_t t1, t2;\n    pthread_create(&t1, NULL, th, &b);\n    pthread_create(&t2, NULL, th, &b);\n    pthread_join(t1, NULL);\n    pthread_join(t2, NULL);\n    printf(\"%s:0:%d\\n\", b.sum == 10000 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b.sum);\n    pthread_mutex_destroy(&b.mu);\n    return 0;\n}",
      "testLabels": [
        "双线程各加 5000 次且忽略负值 == 10000"
      ],
      "explanation": "加锁作用域覆盖判定与写入，单路径统一调用 pthread_mutex_unlock。"
    },
    {
      "id": "c-ch10-c2",
      "type": "code",
      "title": "CAS 无锁原子更新最大值",
      "desc": "使用 <code>atomic_compare_exchange_weak</code> 实现 <code>void atomic_update_max(atomic_int *target, int cand)</code>，多线程并发调用后使 <code>*target</code> 准确等于见过的最大 <code>cand</code>。",
      "starterCode": "#include <stdatomic.h>\n\nvoid atomic_update_max(atomic_int *target, int cand) {\n    (void)target; (void)cand;\n}",
      "solution": "#include <stdatomic.h>\n\nvoid atomic_update_max(atomic_int *target, int cand) {\n    int cur = atomic_load(target);\n    while (cur < cand && !atomic_compare_exchange_weak(target, &cur, cand)) {\n    }\n}",
      "harness": "#include <pthread.h>\n#include <stdio.h>\nstruct Job { atomic_int *mx; int val; };\nstatic void *run_max(void *p) {\n    struct Job *j = p;\n    atomic_update_max(j->mx, j->val);\n    return NULL;\n}\nint main(void) {\n    atomic_int mx = 10;\n    struct Job j1 = { &mx, 42 }, j2 = { &mx, 27 }, j3 = { &mx, 5 };\n    pthread_t t1, t2, t3;\n    pthread_create(&t1, NULL, run_max, &j1);\n    pthread_create(&t2, NULL, run_max, &j2);\n    pthread_create(&t3, NULL, run_max, &j3);\n    pthread_join(t1, NULL);\n    pthread_join(t2, NULL);\n    pthread_join(t3, NULL);\n    int v = atomic_load(&mx);\n    printf(\"%s:0:%d\\n\", v == 42 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", v);\n    return 0;\n}",
      "testLabels": [
        "并发更新最大值为 42"
      ],
      "explanation": "失败时 CAS 会自动把最新的 *target 读回 cur 中，循环继续比较即可实现无锁最大更新。"
    }
  ]
};
