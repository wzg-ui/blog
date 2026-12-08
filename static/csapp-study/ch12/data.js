window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "csapp-ch12",
  "chapterNum": "CSAPP · 第 12 章",
  "title": "并发编程、伪共享与硬件校验",
  "prev": {
    "dir": "ch11",
    "label": "第 11 章 · 网络编程（字节序与 HTTP 状态机）"
  },
  "next": null,
  "sections": [
    {
      "id": "false-sharing-memory-order",
      "title": "64B Cache Line 伪共享与 C11 Release-Acquire 内存序",
      "lead": "用 alignas(64) 拆开每核统计槽位防止 MESI 乒乓，用 memory_order_release/acquire 建立无锁可见性。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch12_concurrent_sys.c",
          "code": "#include <pthread.h>\n#include <stdalign.h>\n#include <stdatomic.h>\n#include <stdbool.h>\n#include <stdint.h>\n#include <stdio.h>\n\ntypedef struct {\n    alignas(64) atomic_uint_fast64_t count;\n} PaddedSlot;\n\ntypedef struct {\n    PaddedSlot *slots;\n    int *payload;\n    atomic_bool *ready;\n} SharedCtx;\n\nstatic void *prod_fn(void *arg) {\n    SharedCtx *c = arg;\n    *c->payload = 2026;\n    atomic_store_explicit(c->ready, true, memory_order_release);\n    atomic_fetch_add_explicit(&c->slots[0].count, 1, memory_order_relaxed);\n    return NULL;\n}\n\nstatic void *cons_fn(void *arg) {\n    SharedCtx *c = arg;\n    while (!atomic_load_explicit(c->ready, memory_order_acquire)) {}\n    atomic_store_explicit(&c->slots[1].count, (uint_fast64_t)(*c->payload), memory_order_relaxed);\n    return NULL;\n}\n\nint main(void) {\n    PaddedSlot slots[2] = { {0}, {0} };\n    int payload = 0;\n    atomic_bool ready = false;\n    SharedCtx ctx = { slots, &payload, &ready };\n    pthread_t p, c;\n    pthread_create(&p, NULL, prod_fn, &ctx);\n    pthread_create(&c, NULL, cons_fn, &ctx);\n    pthread_join(p, NULL);\n    pthread_join(c, NULL);\n\n    printf(\"slot0=%llu slot1=%llu stride=%zu\\n\",\n           (unsigned long long)atomic_load(&slots[0].count),\n           (unsigned long long)atomic_load(&slots[1].count),\n           sizeof(PaddedSlot));\n    return 0;\n}",
          "expected": "slot0=1 slot1=2026 stride=64"
        }
      ]
    },
    {
      "id": "crc32-secded",
      "title": "底层数据完整性：CRC-32 与 (7,4) 海明码",
      "lead": "从网络帧检错到 ECC 内存纠错码。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch12_crc32.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n\nstatic uint32_t crc32_ieee(const char *s) {\n    uint32_t crc = 0xFFFFFFFFu;\n    for (const unsigned char *p = (const unsigned char *)s; *p; p++) {\n        crc ^= *p;\n        for (int i = 0; i < 8; i++) {\n            uint32_t mask = (uint32_t)(-(int32_t)(crc & 1u));\n            crc = (crc >> 1) ^ (0xEDB88320u & mask);\n        }\n    }\n    return ~crc;\n}\n\nint main(void) {\n    printf(\"crc32(123456789)=0x%08x\\n\", crc32_ieee(\"123456789\"));\n    return 0;\n}",
          "expected": "crc32(123456789)=0xcbf43926"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 12 章避坑总结",
      "lead": "并发同步与多核性能终极暗坑。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "信号量/锁乱序导致死锁环 + 多核统计数组挤在同一 64B 缓存行",
          "body": "遵循锁全局偏序避免死锁环；多核高频统计槽位加 <code>alignas(64)</code>。"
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
      "id": "csapp-ch12-q1",
      "type": "chooser",
      "title": "伪共享（False Sharing）成因",
      "desc": "两线程高频修改紧邻的 <code>atomic_int a, b;</code> 造成性能暴跌数倍的原因是？",
      "options": [
        "原子指令无效",
        "a 和 b 落在同一 64B 缓存行，多核 MESI 缓存一致性反复使对方整行失效",
        "忘了开 -O2",
        "内存泄漏"
      ],
      "answer": 1,
      "explanation": "缓存一致性按 Cache Line 64B 粒度维护。"
    },
    {
      "id": "csapp-ch12-q2",
      "type": "chooser",
      "title": "I/O 多路复用并发模型优势",
      "desc": "CSAPP 对比进程、I/O 多路复用、线程三种模型，epoll 事件驱动主要优势之一是？",
      "options": [
        "自带多核并行",
        "单进程事件循环无线程切换开销，共享数据天然免锁",
        "代码最短",
        "阻塞读盘不卡循环"
      ],
      "answer": 1,
      "explanation": "单线程事件循环极适合大量高并发网络 I/O。"
    },
    {
      "id": "csapp-ch12-q3",
      "type": "chooser",
      "title": "Release-Acquire 配对保证",
      "desc": "C11 <code>memory_order_release</code> 存储与 <code>memory_order_acquire</code> 读取为 true 配对后，保证什么？",
      "options": [
        "仅保证该 bool 原子",
        "释放前的全部普通内存写操作（Happens-Before）对获取端严格可见且不乱序",
        "自动加锁",
        "全系统 seq_cst"
      ],
      "answer": 1,
      "explanation": "这是跨线程无锁数据发布最标准的最小同步内存序。"
    },
    {
      "id": "csapp-ch12-q4",
      "type": "chooser",
      "title": "进度图彻底避免死锁规则",
      "desc": "在多把互斥锁并存的系统里，杜绝进度图上封闭死锁区域的核心规则是？",
      "options": [
        "所有锁设为 0",
        "按全局统一偏序/编号顺序依次加锁",
        "不用锁",
        "关优化"
      ],
      "answer": 1,
      "explanation": "偏序加锁使依赖图保持 DAG 无环。"
    },
    {
      "id": "csapp-ch12-f1",
      "type": "fill",
      "title": "C11/C17 对齐修饰消除伪共享",
      "desc": "填写 <stdalign.h> 对齐宏使槽位按 64 字节边界对齐。",
      "question": "struct { ___(64) atomic_uint_fast64_t val; } slot;",
      "blanks": [
        "alignas",
        "_Alignas"
      ],
      "explanation": "<stdalign.h> 提供 alignas(64)。"
    },
    {
      "id": "csapp-ch12-f2",
      "type": "fill",
      "title": "生产者发布写入的内存序",
      "desc": "C11 atomic_store_explicit 释放端配对使用的内存序常量名是？",
      "question": "atomic_store_explicit(&ready, true, ___);",
      "blanks": [
        "memory_order_release"
      ],
      "explanation": "与消费端的 memory_order_acquire 建立 happens-before 边。"
    },
    {
      "id": "csapp-ch12-f3",
      "type": "fill",
      "title": "IEEE CRC-32 反射生成多项式",
      "desc": "填写 IEEE 802.3 CRC-32 反射多项式十六进制后缀（8 位 hex）。",
      "question": "// Reflected IEEE CRC-32 polynomial: 0x___",
      "blanks": [
        "EDB88320",
        "edb88320"
      ],
      "explanation": "0xEDB88320 校验 \"123456789\" 得标准输出 0xCBF43926。"
    },
    {
      "id": "csapp-ch12-c1",
      "type": "code",
      "title": "实现 (7,4) 海明码单比特纠错解码器",
      "desc": "给定 1-based 编号的 7 位海明码字节 <code>uint8_t code7</code>（pos 1..7 为 p1,p2,d1,p4,d2,d3,d4），实现 <code>uint8_t hamming74_correct_extract(uint8_t code7)</code> 计算伴随式纠错单比特并返回 4 位数据 <code>(d4&lt;&lt;3)|(d3&lt;&lt;2)|(d2&lt;&lt;1)|d1</code>。",
      "starterCode": "#include <stdint.h>\n\nuint8_t hamming74_correct_extract(uint8_t code7) {\n    (void)code7;\n    return 0;\n}",
      "solution": "#include <stdint.h>\n\nstatic uint8_t hbit(uint8_t c, int pos1) { return (uint8_t)((c >> (pos1 - 1)) & 1u); }\n\nuint8_t hamming74_correct_extract(uint8_t code7) {\n    uint8_t s1 = hbit(code7,1) ^ hbit(code7,3) ^ hbit(code7,5) ^ hbit(code7,7);\n    uint8_t s2 = hbit(code7,2) ^ hbit(code7,3) ^ hbit(code7,6) ^ hbit(code7,7);\n    uint8_t s4 = hbit(code7,4) ^ hbit(code7,5) ^ hbit(code7,6) ^ hbit(code7,7);\n    int syn = s1 | (s2 << 1) | (s4 << 2);\n    if (syn >= 1 && syn <= 7) code7 ^= (uint8_t)(1u << (syn - 1));\n    return (uint8_t)(hbit(code7,3) | (hbit(code7,5) << 1) | (hbit(code7,6) << 2) | (hbit(code7,7) << 3));\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    uint8_t valid = 0x55;\n    uint8_t r0 = hamming74_correct_extract(valid);\n    uint8_t r1 = hamming74_correct_extract(valid ^ (1u << 4));\n    uint8_t r2 = hamming74_correct_extract(valid ^ (1u << 0));\n    printf(\"%s:0:%u\\n\", r0 == 11 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    printf(\"%s:1:%u\\n\", r1 == 11 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    printf(\"%s:2:%u\\n\", r2 == 11 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r2);\n    return 0;\n}",
      "testLabels": [
        "无错 0x55 -> 11",
        "数据位翻转自动纠错 -> 11",
        "校验位翻转自动纠错 -> 11"
      ],
      "explanation": "3 位奇偶伴随式直接二进制索引 1..7 中的唯一出错位。"
    },
    {
      "id": "csapp-ch12-c2",
      "type": "code",
      "title": "检测锁依赖有向图中是否存在死锁环",
      "desc": "给定 <code>n</code> 个锁（<code>n &lt;= 32</code>）和 <code>m</code> 条「持锁 u -> 请求锁 v」依赖边（<code>edges_u, edges_v</code>），实现 <code>bool has_lock_cycle(int n, const int *edges_u, const int *edges_v, size_t m)</code>：Kahn 拓扑判环（存在环返回 <code>true</code>）。",
      "starterCode": "#include <stdbool.h>\n#include <stddef.h>\n\nbool has_lock_cycle(int n, const int *edges_u, const int *edges_v, size_t m) {\n    (void)n; (void)edges_u; (void)edges_v; (void)m;\n    return false;\n}",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n\nbool has_lock_cycle(int n, const int *edges_u, const int *edges_v, size_t m) {\n    int adj[32][32] = {{0}};\n    int indeg[32] = {0};\n    for (size_t i = 0; i < m; i++) {\n        int u = edges_u[i], v = edges_v[i];\n        if (!adj[u][v]) { adj[u][v] = 1; indeg[v]++; }\n    }\n    int q[32], head = 0, tail = 0;\n    for (int i = 0; i < n; i++) if (indeg[i] == 0) q[tail++] = i;\n    int visited = 0;\n    while (head < tail) {\n        int u = q[head++];\n        visited++;\n        for (int v = 0; v < n; v++) {\n            if (adj[u][v] && --indeg[v] == 0) q[tail++] = v;\n        }\n    }\n    return visited < n;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int u0[3]={0,1,2}, v0[3]={1,2,0};\n    int u1[4]={0,1,0,3}, v1[4]={1,2,3,2};\n    int c0 = has_lock_cycle(3, u0, v0, 3);\n    int c1 = !has_lock_cycle(4, u1, v1, 4);\n    printf(\"%s:0:%s\\n\", c0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c0 ? \"cycle\" : \"err|none\");\n    printf(\"%s:1:%s\\n\", c1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c1 ? \"acyclic\" : \"err|cycle\");\n    return 0;\n}",
      "testLabels": [
        "0->1->2->0 死锁环 -> true",
        "满足拓扑全序 -> false"
      ],
      "explanation": "这就是 TSan/Lockdep 运行期检测潜在锁序环的核心算法。"
    }
  ]
};
