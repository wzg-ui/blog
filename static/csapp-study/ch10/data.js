window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "csapp-ch10",
  "chapterNum": "CSAPP · 第 10 章",
  "title": "系统级 I/O（文件表与 RIO）",
  "prev": {
    "dir": "ch9",
    "label": "第 9 章 · 虚拟内存与动态内存分配器"
  },
  "next": {
    "dir": "ch11",
    "label": "第 11 章 · 网络编程（字节序与 HTTP 状态机）"
  },
  "sections": [
    {
      "id": "fd-tables-rio",
      "title": "内核三级文件表与 RIO（Robust I/O）短读处理",
      "lead": "网络套接字或管道一次 read() 常遇到不足值（Short Count）。RIO 用内部 8KB 缓冲区把每次系统调用批读进来，上层调 readlineb/readnb 只管要整数或整行。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "内核表层级",
            "所有权归属",
            "核心字段",
            "fork/dup2 共享关系"
          ],
          "rows": [
            [
              "描述符表 (Descriptor Table)",
              "每个进程独立一份",
              "fd 指针 -> 打开文件表项",
              "<code>fork</code> 拷贝份但指向同一打开表；<code>dup2(old, new)</code> 改指针"
            ],
            [
              "打开文件表 (Open File Table)",
              "全系统进程共享",
              "当前文件偏移 <code>pos</code>、访问模式、引用计数",
              "父子进程 / <code>dup2</code> <strong>共享同一个偏移量</strong>！"
            ],
            [
              "v-node 表",
              "全系统唯一",
              "文件元信息（stat size/type/权限）",
              "各自独立 <code>open</code> 两次仍指向同一 v-node"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch10_rio_mem.cpp",
          "code": "#include <algorithm>\n#include <cstring>\n#include <iostream>\n#include <string>\n#include <vector>\n\n// 模拟底层每次最多吐 max_chunk 字节（制造网络/管道 Short Count）的 RIO 缓冲器\nstruct MockStream {\n    std::string data;\n    size_t pos{0};\n    size_t max_chunk{3};\n\n    int read_raw(char* dst, size_t n) {\n        if (pos >= data.size()) return 0;\n        size_t take = std::min({n, max_chunk, data.size() - pos});\n        std::memcpy(dst, data.data() + pos, take);\n        pos += take;\n        return static_cast<int>(take);\n    }\n};\n\nclass RioReader {\n    MockStream& stream_;\n    std::vector<char> buf_;\n    size_t head_{0}, tail_{0};\n\n    bool refill() {\n        head_ = 0;\n        int n = stream_.read_raw(buf_.data(), buf_.size());\n        if (n <= 0) { tail_ = 0; return false; }\n        tail_ = static_cast<size_t>(n);\n        return true;\n    }\npublic:\n    RioReader(MockStream& s, size_t cap = 16) : stream_(s), buf_(cap) {}\n\n    bool readline(std::string& out) {\n        out.clear();\n        while (true) {\n            if (head_ == tail_ && !refill()) return !out.empty();\n            char c = buf_[head_++];\n            out.push_back(c);\n            if (c == '\\n') return true;\n        }\n    }\n};\n\nint main() {\n    MockStream raw{\"GET /index.html\\nHost: piemm.net\\n\", 0, 3}; // 每次仅吐 3B 制造短读\n    RioReader rio(raw, 8);\n    std::string line;\n    while (rio.readline(line)) {\n        if (!line.empty() && line.back() == '\\n') line.pop_back();\n        std::cout << \"[\" << line << \"]\\n\";\n    }\n    return 0;\n}",
          "expected": "[GET /index.html]\n[Host: piemm.net]"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 10 章避坑总结",
      "lead": "系统级 I/O 常见翻车现场。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "混用 C 标准库的 FILE*（fread/fgets）与裸系统调用 fd 在同一 socket 上",
          "body": "<code>FILE*</code> 有自己的用户态缓存，会导致读指针和内核 fd 偏移量错位！网络 socket 应统一用无缓冲/自有缓冲（如 RIO）。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "把 read 返回小于请求长度误判为到达 EOF",
          "body": "只有 <code>read()</code> 明确返回 <code>0</code> 才是 EOF；返回 <code>1..n-1</code> 往往是管道/TCP 分片引起的短读（Short Count），必须循环补读。"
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
      "id": "csapp-ch10-q1",
      "type": "chooser",
      "title": "执行 `dup2(fd1, fd2)` 重定向后，两个描述符之间最核心的内核共享语义是？",
      "options": [
        "各自拥有独立的文件读写偏移位置",
        "指向同一个打开文件表项，因此共享同一当前文件位置（读写其中之一会推进另一个的位置）",
        "会复制出一份新的磁盘文件",
        "关闭 fd1 会立刻导致 fd2 不可读"
      ],
      "answer": 1,
      "explanation": "dup2 让描述符表的两个槽位指向同一 Open File Table 条目（refcnt +1），共享 pos 与访问标志。"
    },
    {
      "id": "csapp-ch10-q2",
      "type": "chooser",
      "title": "读取网络 TCP 套接字时，调用 `read(fd, buf, 1024)` 只返回 120 字节代表什么？",
      "options": [
        "连接已经彻底关闭",
        "发生不足值（Short Count）：当前内核接收缓冲区只有 120 字节，后续数据可能还在路上，需循环读取",
        "文件已损坏",
        "操作系统有 Bug"
      ],
      "answer": 1,
      "explanation": "流式套接字不保证一次系统调用凑齐请求长度，CSAPP rio_readn 通过循环积累直到读满 n 字节或遇到真正 EOF(0)。"
    },
    {
      "id": "csapp-ch10-q3",
      "type": "chooser",
      "title": "RIO 带缓冲版本 `rio_readlineb` 为什么比在每读 1 字节就调用一次系统调用 `read(fd, &c, 1)` 快几个数量级？",
      "options": [
        "省去了内核 TCP 校验和",
        "每次用 read() 批量预拉入内部缓冲区，用户态逐字符扫描零系统调用开销",
        "使用了多进程",
        "绕过了操作系统权限检查"
      ],
      "answer": 1,
      "explanation": "用户态/内核态上下文切换成本极高，缓冲 I/O 把系统调用摊薄到每数千字节一次。"
    },
    {
      "id": "csapp-ch10-q4",
      "type": "chooser",
      "title": "父进程打开文件后调用 fork()，随后父子进程均向该 fd 写入内容，结果会？",
      "options": [
        "必定互相覆盖文件开头",
        "由于共享同一个打开文件表项偏移量，写入指针原子推进并追加在一起（虽然写序交替取决于调度）",
        "子进程写入报错 EBADF",
        "自动合并去重"
      ],
      "answer": 1,
      "explanation": "fork 继承描述符指向同一打开文件表项，因此文件 pos 是共享的。"
    },
    {
      "id": "csapp-ch10-f1",
      "type": "fill",
      "title": "当且仅当 read() 系统调用返回什么整数时才确定遇到文件/对端 EOF",
      "code": "if (nread == ____) break; // True EOF",
      "blanks": [
        {
          "answer": "0",
          "accepts": [
            "0"
          ]
        }
      ],
      "explanation": "返回值 <0 为错误（如 EINTR 可重入），>0 为本次读取字节数，==0 才是真 EOF。"
    },
    {
      "id": "csapp-ch10-f2",
      "type": "fill",
      "title": "Unix 默认的三个标准文件描述符编号 0、1、2 中，标准错误输出（stderr）的编号是",
      "code": "// STDIN=0, STDOUT=1, STDERR=____",
      "blanks": [
        {
          "answer": "2",
          "accepts": [
            "2"
          ]
        }
      ],
      "explanation": "POSIX 约定 0=stdin, 1=stdout, 2=stderr。"
    },
    {
      "id": "csapp-ch10-f3",
      "type": "fill",
      "title": "在 Shell 实现 `cmd > out.txt` 重定向时，将打开文件 fd 复制覆盖到 STDOUT(1) 的系统调用",
      "code": "____(out_fd, 1);",
      "blanks": [
        {
          "answer": "dup2",
          "accepts": [
            "dup2"
          ]
        }
      ],
      "explanation": "dup2(oldfd, newfd) 原子地关闭 old newfd 并使其指向 oldfd 的打开文件表项。"
    },
    {
      "id": "csapp-ch10-c1",
      "type": "code",
      "title": "模拟实现 CSAPP rio_readn 应对分段短读",
      "desc": "给定底层非缓冲流（每次仅能读出 <code>chunk_cap</code> 字节，模仿 TCP 分段短读）提供接口 <code>struct ChunkSource { std::string data; size_t pos{0}; size_t chunk_cap{3}; int read_chunk(char* out, size_t max_n); };</code>。实现 <code>std::string rio_readn_exact(ChunkSource&amp; src, size_t n)</code>：循环调用 <code>read_chunk</code> 直至凑齐 <code>n</code> 字节或遇到 EOF(0)，返回读到的字符串。",
      "starterCode": "#include <algorithm>\n#include <cstring>\n#include <string>\n\nstruct ChunkSource {\n    std::string data;\n    size_t pos{0};\n    size_t chunk_cap{3};\n    int read_chunk(char* out, size_t max_n) {\n        if (pos >= data.size()) return 0;\n        size_t take = std::min({max_n, chunk_cap, data.size() - pos});\n        std::memcpy(out, data.data() + pos, take);\n        pos += take;\n        return static_cast<int>(take);\n    }\n};\n\nstd::string rio_readn_exact(ChunkSource& src, size_t n) {\n    return \"\";\n}",
      "solution": "#include <algorithm>\n#include <cstring>\n#include <string>\n\nstruct ChunkSource {\n    std::string data;\n    size_t pos{0};\n    size_t chunk_cap{3};\n    int read_chunk(char* out, size_t max_n) {\n        if (pos >= data.size()) return 0;\n        size_t take = std::min({max_n, chunk_cap, data.size() - pos});\n        std::memcpy(out, data.data() + pos, take);\n        pos += take;\n        return static_cast<int>(take);\n    }\n};\n\nstd::string rio_readn_exact(ChunkSource& src, size_t n) {\n    std::string res(n, '\\0');\n    size_t nleft = n, offset = 0;\n    while (nleft > 0) {\n        int got = src.read_chunk(res.data() + offset, nleft);\n        if (got <= 0) break;\n        offset += static_cast<size_t>(got);\n        nleft -= static_cast<size_t>(got);\n    }\n    res.resize(offset);\n    return res;\n}",
      "harness": "#include <iostream>\nint main() {\n    ChunkSource s1{\"abcdefghijk\", 0, 2}; // 11字节每次2B短读\n    std::string r0 = rio_readn_exact(s1, 7);\n    std::string r1 = rio_readn_exact(s1, 10); // 仅剩4字节后 EOF\n    std::cout << (r0 == \"abcdefg\" ? \"@@CASE_PASS:0:abcdefg\" : \"@@CASE_FAIL:0:abcdefg|\" + r0) << \"\\n\";\n    std::cout << (r1 == \"hijk\" ? \"@@CASE_PASS:1:hijk\" : \"@@CASE_FAIL:1:hijk|\" + r1) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "每次2B短读精确凑满 7B",
        "遇 EOF 提前停止返回剩余 4B"
      ],
      "explanation": "这就是 CSAPP 图 10-4 rio_readn 的经典循环补读模式，保证面对短读永不丢包。"
    },
    {
      "id": "csapp-ch10-c2",
      "type": "code",
      "title": "模拟内核文件描述符表与 dup2 共享偏移量行为",
      "desc": "维护 2 个开放文件（文件 0 原串 <code>\"HELLO\"</code>，文件 1 原串 <code>\"WORLD\"</code>）以及描述符表 <code>fd[0..3]</code> 初始为 <code>{0: file0, 1: file1}</code>。实现 <code>std::string run_fd_ops()</code> 模拟：先从 fd 0 读 2 字节、再执行 <code>dup2(0, 1)</code> 使 fd 1 也指向同一打开文件表项、再从 fd 1 读 3 字节。请直接编写真实模拟三级表指针共享偏移量的代码并返回二次读取的拼接结果 <code>\"HE\" + \"LLO\"</code>? 题目要求实现泛型模拟函数 <code>std::string sim_dup2_read(const std::string&amp; f0, int read1, int read2)</code>：分别从 fd0 读 read1 字节，dup2(0, 3) 后从 fd3 读 read2 字节，返回两次读出的子串用 <code>|</code> 拼起来的结果。",
      "starterCode": "#include <array>\n#include <string>\n\nstd::string sim_dup2_read(const std::string& f0, int read1, int read2) {\n    return \"\";\n}",
      "solution": "#include <algorithm>\n#include <array>\n#include <string>\n\nstd::string sim_dup2_read(const std::string& f0, int read1, int read2) {\n    struct OpenFile { const std::string* vnode; size_t pos; };\n    OpenFile open_tbl{&f0, 0};\n    std::array<OpenFile*, 4> fd_tbl{&open_tbl, nullptr, nullptr, nullptr};\n\n    auto read_fd = [&](int fd, int cnt) {\n        OpenFile* of = fd_tbl[fd];\n        size_t take = std::min(static_cast<size_t>(cnt), of->vnode->size() - of->pos);\n        std::string s = of->vnode->substr(of->pos, take);\n        of->pos += take;\n        return s;\n    };\n\n    std::string a = read_fd(0, read1);\n    fd_tbl[3] = fd_tbl[0]; // dup2(0, 3): 共享同一 OpenFile 指针与 pos\n    std::string b = read_fd(3, read2);\n    return a + \"|\" + b;\n}",
      "harness": "#include <iostream>\nint main() {\n    std::string r0 = sim_dup2_read(\"HELLO_CSAPP\", 2, 3);\n    std::string r1 = sim_dup2_read(\"AB\", 1, 5);\n    std::cout << (r0 == \"HE|LLO\" ? \"@@CASE_PASS:0:HE|LLO\" : \"@@CASE_FAIL:0:HE|LLO|\" + r0) << \"\\n\";\n    std::cout << (r1 == \"A|B\" ? \"@@CASE_PASS:1:A|B\" : \"@@CASE_FAIL:1:A|B|\" + r1) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "dup2(0,3) 共享偏移接力读 -> HE|LLO",
        "边界截断 -> A|B"
      ],
      "explanation": "描述符表项指针直接共享同一个 OpenFile 实例的 pos，完美还原了 Linux 内核重定向模型。"
    }
  ]
};
