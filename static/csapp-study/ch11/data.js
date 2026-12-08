window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "csapp-ch11",
  "chapterNum": "CSAPP · 第 11 章",
  "title": "网络编程（字节序与 HTTP 状态机）",
  "prev": {
    "dir": "ch10",
    "label": "第 10 章 · 系统级 I/O（文件表与 RIO）"
  },
  "next": {
    "dir": "ch12",
    "label": "第 12 章 · 并发编程、伪共享与硬件校验"
  },
  "sections": [
    {
      "id": "net-byteorder",
      "title": "网络字节序（Big-Endian）与 IPv4 位运算",
      "lead": "网络线协议永远采用大端字节序；主机端发送前转大端。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch11_netorder.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n#include <string.h>\n\nstatic uint32_t my_htonl(uint32_t hostlong) {\n    uint16_t probe = 1;\n    uint8_t low;\n    memcpy(&low, &probe, 1);\n    if (low == 1) {\n        return ((hostlong & 0x000000FFu) << 24) |\n               ((hostlong & 0x0000FF00u) << 8)  |\n               ((hostlong & 0x00FF0000u) >> 8)  |\n               ((hostlong & 0xFF000000u) >> 24);\n    }\n    return hostlong;\n}\n\nint main(void) {\n    uint32_t ip = (192u << 24) | (168u << 16) | (1u << 8) | 10u;\n    printf(\"host=0x%x net_be=0x%x\\n\", ip, my_htonl(ip));\n    return 0;\n}",
          "expected": "host=0xc0a8010a net_be=0xa01a8c0"
        }
      ]
    },
    {
      "id": "tiny-http",
      "title": "HTTP/1.1 请求行解析与 Content-Length 扫描",
      "lead": "纯 C 无拷贝切片指针解析 HTTP 请求头直到空行 \\r\\n。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch11_http_parser.c",
          "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\ntypedef struct { char method[16], path[64]; int content_len; } HttpReq;\n\nstatic HttpReq parse_http(const char *raw) {\n    HttpReq r = {{0}, {0}, 0};\n    const char *eol = strstr(raw, \"\\r\\n\");\n    if (!eol) return r;\n    const char *sp1 = memchr(raw, ' ', (size_t)(eol - raw));\n    const char *sp2 = sp1 ? memchr(sp1 + 1, ' ', (size_t)(eol - (sp1 + 1))) : NULL;\n    if (sp1 && sp2) {\n        size_t mlen = (size_t)(sp1 - raw);\n        size_t plen = (size_t)(sp2 - (sp1 + 1));\n        if (mlen < sizeof(r.method)) { memcpy(r.method, raw, mlen); r.method[mlen] = '\\0'; }\n        if (plen < sizeof(r.path)) { memcpy(r.path, sp1 + 1, plen); r.path[plen] = '\\0'; }\n    }\n    const char *p = eol + 2;\n    while (*p) {\n        const char *nxt = strstr(p, \"\\r\\n\");\n        if (!nxt || nxt == p) break;\n        if (strncmp(p, \"Content-Length: \", 16) == 0) {\n            r.content_len = atoi(p + 16);\n        }\n        p = nxt + 2;\n    }\n    return r;\n}\n\nint main(void) {\n    HttpReq req = parse_http(\"POST /cgi-bin/adder HTTP/1.1\\r\\nHost: localhost\\r\\nContent-Length: 18\\r\\n\\r\\n\");\n    printf(\"%s %s len=%d\\n\", req.method, req.path, req.content_len);\n    return 0;\n}",
          "expected": "POST /cgi-bin/adder len=18"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 11 章避坑总结",
      "lead": "网络字节流常见失误。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "禁止直接把带 padding 的结构体裸传给 send()",
          "body": "必须逐字段显式转成网络大端序写入紧凑字节流缓冲区。"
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
      "id": "csapp-ch11-q1",
      "type": "chooser",
      "title": "网络字节序标准",
      "desc": "TCP/IP 协议栈规定网络线协议统一采用？",
      "options": [
        "小端序",
        "大端序（Big-Endian）",
        "客户端决定",
        "路由动态协商"
      ],
      "answer": 1,
      "explanation": "高位字节排在低位置即网络大端。"
    },
    {
      "id": "csapp-ch11-q2",
      "type": "chooser",
      "title": "HTTP 请求头结束标志",
      "desc": "HTTP/1.1 如何标识请求头部结束？",
      "options": [
        "遇到分号",
        "遇到单独空行（连续 \\r\\n\\r\\n）",
        "固定 512 字节",
        "等待 FIN"
      ],
      "answer": 1,
      "explanation": "空行划分 Headers 与 Body。"
    },
    {
      "id": "csapp-ch11-q3",
      "type": "chooser",
      "title": "Tiny Web 路由区分",
      "desc": "Tiny Web Server 如何区分静态内容与动态 CGI？",
      "options": [
        "看端口号",
        "检查 URI 是否包含 cgi-bin",
        "仅靠 POST",
        "DNS 决定"
      ],
      "answer": 1,
      "explanation": "包含 cgi-bin 的路径交给 CGI 子进程执行。"
    },
    {
      "id": "csapp-ch11-q4",
      "type": "chooser",
      "title": "忘调 htons 监听错误端口",
      "desc": "小端机上不调 htons(8080) 直接传 8080（0x1F90）给 sin_port，实际监听端口是？",
      "options": [
        "8080",
        "字节反转的 0x901F (36895)",
        "0",
        "编译错误"
      ],
      "answer": 1,
      "explanation": "小端内存中低字节 0x90 在前，被当成网络大端高字节。"
    },
    {
      "id": "csapp-ch11-f1",
      "type": "fill",
      "title": "16 位主机转网络字节序",
      "desc": "将 16 位端口号转为网络大端的 POSIX 函数是？",
      "question": "addr.sin_port = ___(8080);",
      "blanks": [
        "htons"
      ],
      "explanation": "htons = host to network short。"
    },
    {
      "id": "csapp-ch11-f2",
      "type": "fill",
      "title": "HTTP 行界定符",
      "desc": "HTTP/1.1 标准每行末尾控制符转义串是？",
      "question": "const char *eol = strstr(raw, \"___\");",
      "blanks": [
        "\\r\\n"
      ],
      "explanation": "CRLF (\\r\\n) 是 HTTP 规范行分隔符。"
    },
    {
      "id": "csapp-ch11-f3",
      "type": "fill",
      "title": "/24 IPv4 子网掩码",
      "desc": "填写高 24 位全 1 的十六进制常量。",
      "question": "uint32_t mask24 = ___u;",
      "blanks": [
        "0xFFFFFF00",
        "0xffffff00"
      ],
      "explanation": "高 24 位全 1 即 255.255.255.0。"
    },
    {
      "id": "csapp-ch11-c1",
      "type": "code",
      "title": "实现无移位 UB 的 CIDR 子网匹配",
      "desc": "实现 <code>bool ip_in_cidr(uint32_t ip, uint32_t net_ip, int prefix_len)</code>（主机序 32 位地址，妥善处理 <code>prefix_len == 0</code> 和 <code>32</code> 避免左移 32 位 UB）。",
      "starterCode": "#include <stdbool.h>\n#include <stdint.h>\n\nbool ip_in_cidr(uint32_t ip, uint32_t net_ip, int prefix_len) {\n    (void)ip; (void)net_ip; (void)prefix_len;\n    return false;\n}",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nbool ip_in_cidr(uint32_t ip, uint32_t net_ip, int prefix_len) {\n    if (prefix_len <= 0) return true;\n    if (prefix_len >= 32) return ip == net_ip;\n    uint32_t mask = ~((1u << (32 - prefix_len)) - 1u);\n    return (ip & mask) == (net_ip & mask);\n}",
      "harness": "#include <stdio.h>\nstatic uint32_t mk(uint32_t a, uint32_t b, uint32_t c, uint32_t d) {\n    return (a << 24) | (b << 16) | (c << 8) | d;\n}\nint main(void) {\n    int c0 = ip_in_cidr(mk(192,168,1,55), mk(192,168,1,0), 24) && !ip_in_cidr(mk(192,168,2,1), mk(192,168,1,0), 24);\n    int c1 = ip_in_cidr(mk(10,0,0,1), mk(0,0,0,0), 0) && ip_in_cidr(mk(8,8,8,8), mk(8,8,8,8), 32);\n    printf(\"%s:0:%s\\n\", c0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c0 ? \"cidr_24\" : \"err|ok\");\n    printf(\"%s:1:%s\\n\", c1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c1 ? \"edge_0_32\" : \"err|ok\");\n    return 0;\n}",
      "testLabels": [
        "/24 网段匹配",
        "/0 与 /32 边界无移位 UB"
      ],
      "explanation": "先特判 <=0 与 >=32 彻底消除 uint32_t << 32 UB。"
    },
    {
      "id": "csapp-ch11-c2",
      "type": "code",
      "title": "实现 Tiny Web URI 解析器（C17）",
      "desc": "给定 <code>struct UriInfo { bool is_dynamic; char path[64]; char query[64]; };</code>，实现 <code>struct UriInfo tiny_parse_uri(const char *uri)</code>：含 <code>\"cgi-bin\"</code> 置 <code>is_dynamic = true</code>；按 <code>'?'</code> 拆分 <code>path</code> 与 <code>query</code>。",
      "starterCode": "#include <stdbool.h>\n\nstruct UriInfo {\n    bool is_dynamic;\n    char path[64];\n    char query[64];\n};\n\nstruct UriInfo tiny_parse_uri(const char *uri) {\n    struct UriInfo u = {false, {0}, {0}};\n    (void)uri;\n    return u;\n}",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n#include <string.h>\n\nstruct UriInfo {\n    bool is_dynamic;\n    char path[64];\n    char query[64];\n};\n\nstruct UriInfo tiny_parse_uri(const char *uri) {\n    struct UriInfo u = {false, {0}, {0}};\n    if (!uri) return u;\n    u.is_dynamic = (strstr(uri, \"cgi-bin\") != NULL);\n    const char *q = strchr(uri, '?');\n    if (!q) {\n        size_t len = strlen(uri);\n        if (len >= sizeof(u.path)) len = sizeof(u.path) - 1;\n        memcpy(u.path, uri, len);\n        return u;\n    }\n    size_t plen = (size_t)(q - uri);\n    if (plen >= sizeof(u.path)) plen = sizeof(u.path) - 1;\n    memcpy(u.path, uri, plen);\n    size_t qlen = strlen(q + 1);\n    if (qlen >= sizeof(u.query)) qlen = sizeof(u.query) - 1;\n    memcpy(u.query, q + 1, qlen);\n    return u;\n}",
      "harness": "#include <stdio.h>\n#include <string.h>\nint main(void) {\n    struct UriInfo u0 = tiny_parse_uri(\"/index.html\");\n    struct UriInfo u1 = tiny_parse_uri(\"/cgi-bin/adder?15&27\");\n    int ok0 = !u0.is_dynamic && strcmp(u0.path, \"/index.html\") == 0 && u0.query[0] == '\\0';\n    int ok1 = u1.is_dynamic && strcmp(u1.path, \"/cgi-bin/adder\") == 0 && strcmp(u1.query, \"15&27\") == 0;\n    printf(\"%s:0:%s\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", u0.path);\n    printf(\"%s:1:%s\\n\", ok1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", u1.query);\n    return 0;\n}",
      "testLabels": [
        "静态路径 /index.html",
        "动态 CGI /cgi-bin/adder?15&27"
      ],
      "explanation": "用 strchr 与指针差做无堆分配有界拷贝。"
    }
  ]
};
