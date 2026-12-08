window.COURSE_CHAPTER = {
  "lang": "c",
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
      "title": "内核三级文件表与 RIO 缓冲短读处理",
      "lead": "fork 与 dup2 共享打开文件表项中的当前偏移量 pos，而 RIO 用内部缓冲区摊薄 read() 系统调用。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "内核表层级",
            "所有权",
            "核心字段",
            "dup2/fork 共享语义"
          ],
          "rows": [
            [
              "描述符表",
              "进程私有",
              "fd -> 打开文件表项",
              "fork 复制；dup2 改写槽位指向"
            ],
            [
              "打开文件表",
              "内核全局共享",
              "偏移量 pos、引用计数",
              "父子/dup2 共享同一 pos"
            ],
            [
              "v-node 表",
              "内核唯一",
              "文件元信息与类型",
              "各自 open 也指向同一 v-node"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch10_rio_mem.c",
          "code": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdio.h>\n#include <string.h>\n\ntypedef struct { const char *data; size_t len; size_t pos; size_t max_chunk; } MockStream;\n\nstatic int read_raw(MockStream *s, char *dst, size_t n) {\n    if (s->pos >= s->len) return 0;\n    size_t avail = s->len - s->pos;\n    size_t take = n < avail ? n : avail;\n    if (take > s->max_chunk) take = s->max_chunk;\n    memcpy(dst, s->data + s->pos, take);\n    s->pos += take;\n    return (int)take;\n}\n\ntypedef struct { MockStream *stream; char buf[8]; size_t head, tail; } RioReader;\n\nstatic bool rio_refill(RioReader *r) {\n    r->head = 0;\n    int n = read_raw(r->stream, r->buf, sizeof(r->buf));\n    if (n <= 0) { r->tail = 0; return false; }\n    r->tail = (size_t)n;\n    return true;\n}\n\nstatic size_t rio_readline(RioReader *r, char *out, size_t cap) {\n    size_t i = 0;\n    while (i + 1 < cap) {\n        if (r->head == r->tail && !rio_refill(r)) break;\n        char c = r->buf[r->head++];\n        if (c == '\\n') break;\n        out[i++] = c;\n    }\n    out[i] = '\\0';\n    return i;\n}\n\nint main(void) {\n    const char *raw_str = \"GET /index.html\\nHost: piemm.net\\n\";\n    MockStream ms = { raw_str, strlen(raw_str), 0, 3 };\n    RioReader rio = { &ms, {0}, 0, 0 };\n    char line[64];\n    while (rio_readline(&rio, line, sizeof(line)) > 0) {\n        printf(\"[%s]\\n\", line);\n    }\n    return 0;\n}",
          "expected": "[GET /index.html]\n[Host: piemm.net]"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 10 章避坑总结",
      "lead": "系统 I/O 常见翻车现场。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "混用 FILE* 与裸 fd 造成读写偏移错位",
          "body": "网络 socket 上绝对不要用 <code>fread/fgets</code> 等标准 I/O 缓冲流与裸 fd 混操，统一采用 RIO 循环读写。"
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
      "id": "csapp-ch10-q1",
      "type": "chooser",
      "title": "dup2 内核共享语义",
      "desc": "执行 <code>dup2(fd1, fd2)</code> 重定向后，两个描述符最核心的共享语义是？",
      "options": [
        "各自独立的文件读写偏移",
        "指向同一个打开文件表项，因此共享同一个当前偏移 pos",
        "复制出一份新磁盘文件",
        "关闭 fd1 导致 fd2 不可读"
      ],
      "answer": 1,
      "explanation": "Open File Table 表项记录文件当前偏移与引用计数。"
    },
    {
      "id": "csapp-ch10-q2",
      "type": "chooser",
      "title": "短读（Short Count）处理",
      "desc": "从 TCP 套接字 <code>read(fd, buf, 1024)</code> 只返回 120 字节说明什么？",
      "options": [
        "连接彻底关闭",
        "发生短读：当前缓冲区只有 120B，其余在路上，须循环补读",
        "文件已损坏",
        "系统故障"
      ],
      "answer": 1,
      "explanation": "只有返回 0 才是真正的对端 EOF。"
    },
    {
      "id": "csapp-ch10-q3",
      "type": "chooser",
      "title": "RIO 缓冲机制性能优势",
      "desc": "为什么 <code>rio_readlineb</code> 比逐字节调 <code>read(fd, &c, 1)</code> 快几个数量级？",
      "options": [
        "绕过校验和",
        "批读进用户态缓冲区，后续逐字节扫描零系统调用切换开销",
        "使用多线程",
        "跳过权限检查"
      ],
      "answer": 1,
      "explanation": "用户态/内核态切换昂贵，缓冲 I/O 大幅摊薄了系统调用频率。"
    },
    {
      "id": "csapp-ch10-q4",
      "type": "chooser",
      "title": "fork 后父子写同一打开文件",
      "desc": "父进程 open 文件后 fork()，父子分别往该 fd 写入内容的结果？",
      "options": [
        "互相覆盖开头",
        "因共享打开文件表项，pos 原子推进并依次写入（交替顺序看调度）",
        "子进程报错",
        "自动合并去重"
      ],
      "answer": 1,
      "explanation": "父子进程描述符指向同一打开文件表项。"
    },
    {
      "id": "csapp-ch10-f1",
      "type": "fill",
      "title": "read() 到达 EOF 返回值",
      "desc": "唯一代表对端关闭/文件结尾的 read 返回值为？",
      "question": "if (nread == ___) break;",
      "blanks": [
        "0"
      ],
      "explanation": ">0 为读取字节数，<0 为错误（如 EINTR），==0 为 EOF。"
    },
    {
      "id": "csapp-ch10-f2",
      "type": "fill",
      "title": "标准错误描述符编号",
      "desc": "Unix 默认 stdin=0, stdout=1, stderr=？",
      "question": "// STDIN=0, STDOUT=1, STDERR=___",
      "blanks": [
        "2"
      ],
      "explanation": "POSIX 标准错误流编号为 2。"
    },
    {
      "id": "csapp-ch10-f3",
      "type": "fill",
      "title": "文件描述符重定向系统调用",
      "desc": "将 out_fd 复制覆盖到标准输出 STDOUT(1) 的 POSIX 调用名是？",
      "question": "___(out_fd, 1);",
      "blanks": [
        "dup2"
      ],
      "explanation": "dup2(oldfd, newfd) 原子重指向。"
    },
    {
      "id": "csapp-ch10-c1",
      "type": "code",
      "title": "实现 C17 版 rio_readn_exact 处理分段短读",
      "desc": "给定每次最多吐 3B 的模拟源（提供函数 <code>int cs_read_chunk(struct ChunkSource *s, char *out, size_t max_n)</code>），请实现 <code>size_t rio_readn_exact(struct ChunkSource *s, char *dst, size_t n)</code> 循环补读直到凑齐 <code>n</code> 字节或遇 EOF(0)，返回实际读入字节数并在 <code>dst[got]</code> 写入 <code>'\\0'</code>。",
      "starterCode": "#include <stddef.h>\n\nstruct ChunkSource { const char *data; size_t len; size_t pos; size_t cap; };\nint cs_read_chunk(struct ChunkSource *s, char *out, size_t max_n);\n\nsize_t rio_readn_exact(struct ChunkSource *s, char *dst, size_t n) {\n    (void)s; (void)n;\n    dst[0] = '\\0';\n    return 0;\n}",
      "solution": "#include <stddef.h>\n\nstruct ChunkSource { const char *data; size_t len; size_t pos; size_t cap; };\nint cs_read_chunk(struct ChunkSource *s, char *out, size_t max_n);\n\nsize_t rio_readn_exact(struct ChunkSource *s, char *dst, size_t n) {\n    size_t nleft = n, off = 0;\n    while (nleft > 0) {\n        int got = cs_read_chunk(s, dst + off, nleft);\n        if (got <= 0) break;\n        off += (size_t)got;\n        nleft -= (size_t)got;\n    }\n    dst[off] = '\\0';\n    return off;\n}",
      "harness": "#include <stdio.h>\n#include <string.h>\nint cs_read_chunk(struct ChunkSource *s, char *out, size_t max_n) {\n    if (s->pos >= s->len) return 0;\n    size_t av = s->len - s->pos;\n    size_t take = max_n < av ? max_n : av;\n    if (take > s->cap) take = s->cap;\n    memcpy(out, s->data + s->pos, take);\n    s->pos += take;\n    return (int)take;\n}\nint main(void) {\n    struct ChunkSource src = {\"abcdefghijk\", 11, 0, 2};\n    char b0[16], b1[16];\n    size_t g0 = rio_readn_exact(&src, b0, 7);\n    size_t g1 = rio_readn_exact(&src, b1, 10);\n    printf(\"%s:0:%s\\n\", (g0 == 7 && strcmp(b0, \"abcdefg\") == 0) ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b0);\n    printf(\"%s:1:%s\\n\", (g1 == 4 && strcmp(b1, \"hijk\") == 0) ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b1);\n    return 0;\n}",
      "testLabels": [
        "每次 2B 补齐 7B",
        "遇 EOF 返回剩余 4B"
      ],
      "explanation": "循环补读是网络字节流定长帧读取的基石。"
    },
    {
      "id": "csapp-ch10-c2",
      "type": "code",
      "title": "模拟内核三级表 dup2 共享偏移量（C17）",
      "desc": "实现 <code>void sim_dup2_read(const char *f0, int r1, int r2, char *out, size_t cap)</code>：用结构体指针模拟描述符表指向同一打开文件表 <code>OpenFile</code>（含 <code>pos</code>），先从 fd0 读 r1 字节，<code>dup2(0, 3)</code> 后从 fd3 读 r2 字节，把两次读结果按 <code>\"part1|part2\"</code> 格式写入 <code>out</code>。",
      "starterCode": "#include <stddef.h>\n\nvoid sim_dup2_read(const char *f0, int r1, int r2, char *out, size_t cap) {\n    (void)f0; (void)r1; (void)r2;\n    if (cap > 0) out[0] = '\\0';\n}",
      "solution": "#include <stddef.h>\n#include <stdio.h>\n#include <string.h>\n\nvoid sim_dup2_read(const char *f0, int r1, int r2, char *out, size_t cap) {\n    struct OpenFile { const char *vnode; size_t len; size_t pos; };\n    struct OpenFile of = { f0, strlen(f0), 0 };\n    struct OpenFile *fd_tbl[4] = { &of, NULL, NULL, NULL };\n\n    size_t n1 = (size_t)r1 < of.len - of.pos ? (size_t)r1 : of.len - of.pos;\n    char s1[32] = {0}, s2[32] = {0};\n    if (n1 >= sizeof(s1)) n1 = sizeof(s1) - 1;\n    memcpy(s1, fd_tbl[0]->vnode + fd_tbl[0]->pos, n1);\n    fd_tbl[0]->pos += n1;\n\n    fd_tbl[3] = fd_tbl[0]; // dup2(0, 3)\n    size_t rem = fd_tbl[3]->len - fd_tbl[3]->pos;\n    size_t n2 = (size_t)r2 < rem ? (size_t)r2 : rem;\n    if (n2 >= sizeof(s2)) n2 = sizeof(s2) - 1;\n    memcpy(s2, fd_tbl[3]->vnode + fd_tbl[3]->pos, n2);\n    fd_tbl[3]->pos += n2;\n\n    snprintf(out, cap, \"%s|%s\", s1, s2);\n}",
      "harness": "#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char b0[64], b1[64];\n    sim_dup2_read(\"HELLO_CSAPP\", 2, 3, b0, sizeof(b0));\n    sim_dup2_read(\"AB\", 1, 5, b1, sizeof(b1));\n    printf(\"%s:0:%s\\n\", strcmp(b0, \"HE|LLO\") == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b0);\n    printf(\"%s:1:%s\\n\", strcmp(b1, \"A|B\") == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b1);\n    return 0;\n}",
      "testLabels": [
        "dup2(0,3) 共享偏移接力读 -> HE|LLO",
        "短文件截断 -> A|B"
      ],
      "explanation": "多个 fd 槽位指向同一 OpenFile 结构体指针。"
    }
  ]
};
