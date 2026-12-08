window.COURSE_CHAPTER = {
  "lang": "cpp",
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
      "title": "64B Cache Line 伪共享与 Release-Acquire 内存序",
      "lead": "两个线程各自写互不相关的变量 a 和 b，只要它们落在同一个 64 字节 Cache Line 里，MESI 协议就会让两个核反复互相作废缓存行！",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch12_concurrent_sys.cpp",
          "code": "#include <atomic>\n#include <cstdint>\n#include <iostream>\n#include <thread>\n\nstruct alignas(64) PaddedSlot {\n    std::atomic<uint64_t> count{0};\n};\n\nint main() {\n    PaddedSlot slots[2];\n    int payload = 0;\n    std::atomic<bool> ready{false};\n\n    // Release-Acquire 同步：producer 对非原子 payload 的写入对 consumer 严格可见\n    std::jthread prod([&] {\n        payload = 2026;\n        ready.store(true, std::memory_order_release);\n        slots[0].count.fetch_add(1, std::memory_order_relaxed);\n    });\n    std::jthread cons([&] {\n        while (!ready.load(std::memory_order_acquire)) {}\n        slots[1].count.store(static_cast<uint64_t>(payload), std::memory_order_relaxed);\n    });\n    prod.join();\n    cons.join();\n\n    std::cout << \"slot0=\" << slots[0].count.load()\n              << \" slot1=\" << slots[1].count.load()\n              << \" stride=\" << sizeof(PaddedSlot) << '\\n';\n    return 0;\n}",
          "expected": "slot0=1 slot1=2026 stride=64"
        }
      ]
    },
    {
      "id": "crc32-secded",
      "title": "底层数据完整性：CRC-32 与 SECDED 扩展海明码",
      "lead": "从高速网络帧校验到 ECC 内存条纠错：CRC 检验突发错误，(7,4) / SECDED 海明码能精准定位并纠正单比特翻转。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch12_crc_hamming.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n#include <string_view>\n\nuint32_t crc32_ieee(std::string_view data) {\n    uint32_t crc = 0xFFFFFFFFu;\n    for (unsigned char c : data) {\n        crc ^= c;\n        for (int i = 0; i < 8; ++i) {\n            uint32_t mask = -(crc & 1u);\n            crc = (crc >> 1) ^ (0xEDB88320u & mask);\n        }\n    }\n    return ~crc;\n}\n\nint main() {\n    std::cout << \"crc32(123456789)=0x\" << std::hex << crc32_ieee(\"123456789\") << '\\n';\n    return 0;\n}",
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
          "title": "信号量 / 互斥锁加锁顺序形成环导致随机死锁",
          "body": "CSAPP 图 12-43（进度图）：当两个线程按相反顺序执行 P(s) 和 P(t) 时，必然存在一个「死锁区域（Deadlock Region）」，解决铁律是给全部锁建立全局偏序并按序获取。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "多线程统计数组按线程 ID 紧挨着存进 int counts[8] 造成 5–10 倍暴跌",
          "body": "8 个 <code>int</code> 才 32 字节，全部挤进同一个 64B Cache Line，8 个核狂抢所有权，速度比单线程还慢！使用 <code>alignas(64)</code> 把每核计数器拆开到独立缓存行。"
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
      "id": "csapp-ch12-q1",
      "type": "chooser",
      "title": "两个线程各自高频修改 `struct S { std::atomic<int> a, b; };` 中的 a 与 b 时发生严重性能暴跌，原因是？",
      "options": [
        "原子指令不能用",
        "a 和 b 位于同一条 64 字节缓存行中引发伪共享（False Sharing），导致 MESI 缓存行在多核间剧烈弹跳",
        "编译器忘了开 -O2",
        "内存泄漏"
      ],
      "answer": 1,
      "explanation": "Cache 一致性是以 64B Cache Line 为粒度而非单个变量，跨核共享行会触发不断 Invalidating。"
    },
    {
      "id": "csapp-ch12-q2",
      "type": "chooser",
      "title": "CSAPP 12.1–12.3 对比基于进程、基于 I/O 多路复用、基于线程三种并发方式，I/O 多路复用（如 epoll）的主要优势之一是？",
      "options": [
        "自带多核 CPU 并行计算能力",
        "单进程事件驱动，无上下文切换开销且便于调度优先级与共享状态，无需复杂锁",
        "代码量最少",
        "阻塞型磁盘 read 不会卡住事件循环"
      ],
      "answer": 1,
      "explanation": "事件驱动模型适合海量高并发 I/O 连接，缺点是无法自动利用多核且遇到 CPU 密集/阻塞调用会卡死整循环。"
    },
    {
      "id": "csapp-ch12-q3",
      "type": "chooser",
      "title": "使用 `std::memory_order_release` 写原子标志位，配合 `std::memory_order_acquire` 读取为 true 后，可严格保证？",
      "options": [
        "仅保证标志位原子，不保证普通数据可见",
        "生产者释放前的所有普通内存写入（Happens-Before）对消费者获取后全部可见且不乱序重排",
        "自动上互斥锁",
        "全系统总顺序一致性 seq_cst"
      ],
      "answer": 1,
      "explanation": "Release-Acquire 配对是无锁生产者-消费者跨线程发布数据的最小充分内存序同步。"
    },
    {
      "id": "csapp-ch12-q4",
      "type": "chooser",
      "title": "信号量 PV（Proberen/Verhogen）互斥加锁规则在 CSAPP 进度图上避免进入死锁区域的根本策略是？",
      "options": [
        "把所有信号量初值改成 0",
        "互斥锁按全序（如编号从小到大）获取：始终先加 s1 再加 s2",
        "加倍使用信号量",
        "关闭编译器优化"
      ],
      "answer": 1,
      "explanation": "全序加锁消除了图上的封闭禁止区，确保线程永远沿着安全轨迹推进。"
    },
    {
      "id": "csapp-ch12-f1",
      "type": "fill",
      "title": "消除伪共享所需的常见缓存行字节对齐修饰",
      "code": "struct ____(64) PerCoreCounter { uint64_t val; };",
      "blanks": [
        {
          "answer": "alignas",
          "accepts": [
            "alignas"
          ]
        }
      ],
      "explanation": "C++17 还有 std::hardware_destructive_interference_size。"
    },
    {
      "id": "csapp-ch12-f2",
      "type": "fill",
      "title": "生产者发布数据时对原子标志 store 应配对使用的内存序",
      "code": "ready.store(true, std::____);",
      "blanks": [
        {
          "answer": "memory_order_release",
          "accepts": [
            "memory_order_release"
          ]
        }
      ],
      "explanation": "release 屏障阻止其前的任何读写重排到它之后，与消费端 acquire 同步。"
    },
    {
      "id": "csapp-ch12-f3",
      "type": "fill",
      "title": "标准 IEEE 802.3 CRC-32 反射生成多项式十六进制常量",
      "code": "// Reflected IEEE CRC-32 polynomial: 0x____",
      "blanks": [
        {
          "answer": "EDB88320",
          "accepts": [
            "EDB88320",
            "edb88320",
            "0xEDB88320"
          ]
        }
      ],
      "explanation": "正序 0x04C11DB7 位反转后为 0xEDB88320，标准校验 \"123456789\" 结果恒为 0xCBF43926。"
    },
    {
      "id": "csapp-ch12-c1",
      "type": "code",
      "title": "实现 (7, 4) 海明码单比特纠错解码器",
      "desc": "给定 1-based 编号的 7 位海明码字节 <code>uint8_t code7</code>（bit 0..6 对应位置 p1=1, p2=2, d1=3, p4=4, d2=5, d3=6, d4=7，均满足偶校验）。实现 <code>uint8_t hamming74_correct_extract(uint8_t code7)</code>：计算校验子 <code>s1, s2, s4</code>；若伴随式 <code>syndrome = s1 | (s2&lt;&lt;1) | (s4&lt;&lt;2)</code> 非 0 则翻转第 <code>syndrome</code> 位（1-based），最终抽出 4 位原始数据 <code>(d4&lt;&lt;3)|(d3&lt;&lt;2)|(d2&lt;&lt;1)|d1</code>。",
      "starterCode": "#include <cstdint>\n\nuint8_t hamming74_correct_extract(uint8_t code7) {\n    return 0;\n}",
      "solution": "#include <cstdint>\n\nuint8_t hamming74_correct_extract(uint8_t code7) {\n    auto b = [&](int pos1) -> uint8_t { return (code7 >> (pos1 - 1)) & 1u; };\n    uint8_t s1 = b(1) ^ b(3) ^ b(5) ^ b(7);\n    uint8_t s2 = b(2) ^ b(3) ^ b(6) ^ b(7);\n    uint8_t s4 = b(4) ^ b(5) ^ b(6) ^ b(7);\n    int syn = s1 | (s2 << 1) | (s4 << 2);\n    if (syn >= 1 && syn <= 7) {\n        code7 ^= static_cast<uint8_t>(1u << (syn - 1));\n    }\n    return static_cast<uint8_t>(b(3) | (b(5) << 1) | (b(6) << 2) | (b(7) << 3));\n}",
      "harness": "#include <iostream>\nint main() {\n    // 编码 4 位数据 d4..d1 = 1011 (11): d1=1,d2=1,d3=0,d4=1\n    // p1 = d1^d2^d4 = 1^1^1 = 1; p2 = d1^d3^d4 = 1^0^1 = 0; p4 = d2^d3^d4 = 1^0^1 = 0\n    // pos1..7 = 1,0,1,0,1,0,1 -> 0b1010101 = 0x55\n    uint8_t valid = 0x55;\n    uint8_t r0 = hamming74_correct_extract(valid);\n    uint8_t flipped_d2 = valid ^ (1u << 4); // 翻转 pos5 (d2)\n    uint8_t r1 = hamming74_correct_extract(flipped_d2);\n    uint8_t flipped_p1 = valid ^ (1u << 0); // 翻转校验位 pos1\n    uint8_t r2 = hamming74_correct_extract(flipped_p1);\n    std::cout << (r0 == 11 ? \"@@CASE_PASS:0:11\" : \"@@CASE_FAIL:0:11|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 11 ? \"@@CASE_PASS:1:11\" : \"@@CASE_FAIL:1:11|\" + std::to_string(r1)) << \"\\n\";\n    std::cout << (r2 == 11 ? \"@@CASE_PASS:2:11\" : \"@@CASE_FAIL:2:11|\" + std::to_string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "无错码字 0x55 -> 11",
        "翻转数据位 pos5 自动纠错 -> 11",
        "翻转校验位 pos1 自动纠错 -> 11"
      ],
      "explanation": "1-based 下标二进制第 k 位恰好对应 p_{2^k} 覆盖的集合，使得异或伴随式本身就直接等于出错位的下标！"
    },
    {
      "id": "csapp-ch12-c2",
      "type": "code",
      "title": "检测多线程锁获取序列中是否存在潜伏死锁环",
      "desc": "给定多个线程曾声明的「持锁 -> 请求锁」有向依赖边列表 <code>std::vector&lt;std::pair&lt;int, int&gt;&gt; edges</code>（节点编号 <code>0..n-1</code>），实现 <code>bool has_lock_cycle(int n, const std::vector&lt;std::pair&lt;int, int&gt;&gt;&amp; edges)</code>：用有向图 DFS / 拓扑判断是否存在死锁环（存在环返回 <code>true</code>）。",
      "starterCode": "#include <utility>\n#include <vector>\n\nbool has_lock_cycle(int n, const std::vector<std::pair<int, int>>& edges) {\n    return false;\n}",
      "solution": "#include <queue>\n#include <utility>\n#include <vector>\n\nbool has_lock_cycle(int n, const std::vector<std::pair<int, int>>& edges) {\n    std::vector<std::vector<int>> g(n);\n    std::vector<int> indeg(n, 0);\n    for (auto [u, v] : edges) {\n        g[u].push_back(v);\n        ++indeg[v];\n    }\n    std::queue<int> q;\n    for (int i = 0; i < n; ++i) if (indeg[i] == 0) q.push(i);\n    int visited = 0;\n    while (!q.empty()) {\n        int u = q.front(); q.pop();\n        ++visited;\n        for (int v : g[u]) {\n            if (--indeg[v] == 0) q.push(v);\n        }\n    }\n    return visited < n;\n}",
      "harness": "#include <iostream>\nint main() {\n    bool c0 = has_lock_cycle(3, {{0,1},{1,2},{2,0}}); // 3核死锁环\n    bool c1 = !has_lock_cycle(4, {{0,1},{1,2},{0,3},{3,2}}); // 严格全序无环\n    std::cout << (c0 ? \"@@CASE_PASS:0:cycle\" : \"@@CASE_FAIL:0:cycle|none\") << \"\\n\";\n    std::cout << (c1 ? \"@@CASE_PASS:1:acyclic\" : \"@@CASE_FAIL:1:acyclic|cycle\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "存在 0->1->2->0 死锁环 -> true",
        "满足拓扑全序 -> false"
      ],
      "explanation": "这就是 Sanitizer（TSan / Lockdep）运行期检测潜在死锁的真实算法模型：维护全局锁顺序有向图并实时判环。"
    }
  ]
};
