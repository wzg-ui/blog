window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "csapp-ch11",
  "chapterNum": "CSAPP · 第 11 章",
  "title": "网络编程（字节序与 HTTP 状态机）",
  "prev": {
    "dir": "ch10",
    "label": "第 10 章 · 系统级 I/O（三级文件表与 RIO）"
  },
  "next": {
    "dir": "ch12",
    "label": "第 12 章 · 并发编程、伪共享与硬件校验"
  },
  "sections": [
    {
      "id": "net-byteorder",
      "title": "网络字节序（Big-Endian）与 IPv4 位运算",
      "lead": "TCP/IP 协议栈规定网络字节序永远是大端序；主机端发送前调用 htonl/htons，接收后调用 ntohl/ntohs。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch11_netorder.cpp",
          "code": "#include <bit>\n#include <cstdint>\n#include <iostream>\n\nconstexpr uint32_t my_htonl(uint32_t hostlong) {\n    if constexpr (std::endian::native == std::endian::little) {\n        return ((hostlong & 0x000000FFu) << 24) |\n               ((hostlong & 0x0000FF00u) << 8)  |\n               ((hostlong & 0x00FF0000u) >> 8)  |\n               ((hostlong & 0xFF000000u) >> 24);\n    } else {\n        return hostlong;\n    }\n}\n\nint main() {\n    uint32_t ip = (192u << 24) | (168u << 16) | (1u << 8) | 10u; // 192.168.1.10\n    uint32_t net = my_htonl(ip);\n    std::cout << \"host=0x\" << std::hex << ip << \" net_be=0x\" << net << '\\n';\n    return 0;\n}",
          "expected": "host=0xc0a8010a net_be=0xa01a8c0"
        }
      ]
    },
    {
      "id": "tiny-http",
      "title": "HTTP/1.1 请求解析与 Tiny Web 响应构造",
      "lead": "HTTP 请求由「请求行（Method URI Version）+ 零至多个 Key: Value 头 + 空行（\\r\\n）+ 可选消息体」组成。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch11_http_parser.cpp",
          "code": "#include <iostream>\n#include <string>\n#include <string_view>\n\nstruct HttpReq { std::string method, path, version; int content_len{0}; };\n\nHttpReq parse_http(std::string_view raw) {\n    HttpReq r;\n    size_t line_end = raw.find(\"\\r\\n\");\n    std::string_view req_line = raw.substr(0, line_end);\n    size_t s1 = req_line.find(' ');\n    size_t s2 = req_line.find(' ', s1 + 1);\n    r.method = std::string(req_line.substr(0, s1));\n    r.path = std::string(req_line.substr(s1 + 1, s2 - s1 - 1));\n    r.version = std::string(req_line.substr(s2 + 1));\n\n    size_t pos = line_end + 2;\n    while (pos < raw.size()) {\n        size_t nxt = raw.find(\"\\r\\n\", pos);\n        if (nxt == std::string_view::npos || nxt == pos) break; // 空行结束头部\n        std::string_view hdr = raw.substr(pos, nxt - pos);\n        if (hdr.starts_with(\"Content-Length: \")) {\n            r.content_len = std::stoi(std::string(hdr.substr(16)));\n        }\n        pos = nxt + 2;\n    }\n    return r;\n}\n\nint main() {\n    auto req = parse_http(\"POST /cgi-bin/adder HTTP/1.1\\r\\nHost: localhost\\r\\nContent-Length: 18\\r\\n\\r\\n\");\n    std::cout << req.method << \" \" << req.path << \" len=\" << req.content_len << '\\n';\n    return 0;\n}",
          "expected": "POST /cgi-bin/adder len=18"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 11 章避坑总结",
      "lead": "网络编程与协议边界常见盲点。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "跨机器直接发送未转大端字节序的内存结构体",
          "body": "不仅大小端不同，不同编译器结构体的 padding 也不一样！网络线协议必须逐字段做显式大端编解码。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "把 TCP 当成有边界的数据报（以为 send 一次对方 recv 一次就完整）",
          "body": "TCP 是纯字节流（Byte Stream），可能发生粘包或半包，必须依靠长度前缀、分隔符（如 HTTP <code>\\r\\n\\r\\n</code>）与状态机拆包。"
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
      "id": "csapp-ch11-q1",
      "type": "chooser",
      "title": "TCP/IP 规定网络字节序统一采用哪种字节序？",
      "options": [
        "小端序（Little-Endian）",
        "大端序（Big-Endian）",
        "由客户端决定",
        "由路由器动态协商"
      ],
      "answer": 1,
      "explanation": "网络字节序永远是大端序，高位字节处于低内存/先发字节位置。"
    },
    {
      "id": "csapp-ch11-q2",
      "type": "chooser",
      "title": "HTTP/1.1 协议规定如何判定请求头（Request Headers）已经彻底结束？",
      "options": [
        "遇到第一个分号",
        "遇到单独一个空行（即连续两个 CRLF：\\r\\n\\r\\n）",
        "固定读取 512 字节",
        "等待客户端 FIN 关闭"
      ],
      "answer": 1,
      "explanation": "空行标志着首部与可选 Body 之间的分界。"
    },
    {
      "id": "csapp-ch11-q3",
      "type": "chooser",
      "title": "Tiny Web Server 如何区分静态内容服务与动态内容（CGI）服务？",
      "options": [
        "看请求端口",
        "检查请求 URI 是否包含特定前缀（如 cgi-bin）或查询参数分隔符 ?",
        "只能用 POST 请求动态",
        "由 DNS 决定"
      ],
      "answer": 1,
      "explanation": "CSAPP Ch11 Tiny Web 通过 parse_uri 将 /cgi-bin/ 下的请求交给子进程 CGI 执行，其余直接 mmap 静态文件返回。"
    },
    {
      "id": "csapp-ch11-q4",
      "type": "chooser",
      "title": "主机端（x86-64 小端）若直接把 uint16_t port = 8080 传进 sockaddr_in.sin_port 而不调 htons(8080)，连接目标实际监听的端口会变成？",
      "options": [
        "仍是 8080",
        "字节翻转后的错误端口（0x1F90 变为 0x901F = 36895）",
        "0",
        "编译报错"
      ],
      "answer": 1,
      "explanation": "8080=0x1F90，小端内存中为 90 1F，当作网络大端解析就成了 0x901F=36895。"
    },
    {
      "id": "csapp-ch11-f1",
      "type": "fill",
      "title": "将 16 位无符号端口号从主机字节序转为网络字节序",
      "code": "addr.sin_port = ____(8080);",
      "blanks": [
        {
          "answer": "htons",
          "accepts": [
            "htons"
          ]
        }
      ],
      "explanation": "htons = host to network short (16-bit)；htonl 对应 32 位。"
    },
    {
      "id": "csapp-ch11-f2",
      "type": "fill",
      "title": "HTTP 协议每行标准行结束符（回车 + 换行）",
      "code": "size_t crlf = raw.find(\"____\");",
      "blanks": [
        {
          "answer": "\\r\\n",
          "accepts": [
            "\\r\\n"
          ]
        }
      ],
      "explanation": "HTTP/1.1 RFC 严格规定 CRLF (\\r\\n) 作为行界定符。"
    },
    {
      "id": "csapp-ch11-f3",
      "type": "fill",
      "title": "IPv4 /24 子网掩码对应的十六进制 32 位值",
      "code": "constexpr uint32_t kMask24 = ____u;",
      "blanks": [
        {
          "answer": "0xFFFFFF00",
          "accepts": [
            "0xFFFFFF00",
            "0xffffff00"
          ]
        }
      ],
      "explanation": "高 24 位全 1、低 8 位全 0 即 255.255.255.0。"
    },
    {
      "id": "csapp-ch11-c1",
      "type": "code",
      "title": "实现 IPv4 字符串解析与 CIDR 子网匹配器",
      "desc": "实现 <code>bool ip_in_cidr(uint32_t ip, uint32_t net_ip, int prefix_len)</code>：按主机序 32 位 IPv4 地址判断 <code>ip</code> 是否属于 <code>net_ip/prefix_len</code> 网段（注意处理 <code>prefix_len == 0</code> 时 <code>uint32_t &lt;&lt; 32</code> 是 C++ 未定义行为，须特判！）。",
      "starterCode": "#include <cstdint>\n\nbool ip_in_cidr(uint32_t ip, uint32_t net_ip, int prefix_len) {\n    return false;\n}",
      "solution": "#include <cstdint>\n\nbool ip_in_cidr(uint32_t ip, uint32_t net_ip, int prefix_len) {\n    if (prefix_len <= 0) return true;\n    if (prefix_len >= 32) return ip == net_ip;\n    uint32_t mask = ~((uint32_t{1} << (32 - prefix_len)) - 1u);\n    return (ip & mask) == (net_ip & mask);\n}",
      "harness": "#include <iostream>\nint main() {\n    auto mk = [](uint32_t a, uint32_t b, uint32_t c, uint32_t d) {\n        return (a << 24) | (b << 16) | (c << 8) | d;\n    };\n    bool c0 = ip_in_cidr(mk(192,168,1,55), mk(192,168,1,0), 24);\n    bool c1 = !ip_in_cidr(mk(192,168,2,1), mk(192,168,1,0), 24);\n    bool c2 = ip_in_cidr(mk(10,0,0,1), mk(0,0,0,0), 0);\n    bool c3 = ip_in_cidr(mk(8,8,8,8), mk(8,8,8,8), 32);\n    std::cout << (c0 && c1 ? \"@@CASE_PASS:0:cidr_24\" : \"@@CASE_FAIL:0:cidr_24|err\") << \"\\n\";\n    std::cout << (c2 && c3 ? \"@@CASE_PASS:1:edge_0_32\" : \"@@CASE_FAIL:1:edge_0_32|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "/24 网段匹配",
        "/0 与 /32 边界无移位 UB"
      ],
      "explanation": "避免对 32 位无符号数移位 32 位是 C/C++ 网络位运算必须时刻警醒的 UB 防线。"
    },
    {
      "id": "csapp-ch11-c2",
      "type": "code",
      "title": "实现 Tiny Web URI 解析器（拆分静态路径与 CGI 参数）",
      "desc": "实现 <code>struct UriInfo { bool is_dynamic; std::string path; std::string query; }; UriInfo tiny_parse_uri(std::string_view uri)</code>：若 <code>uri</code> 包含 <code>\"cgi-bin\"</code> 则 <code>is_dynamic = true</code>，否则 <code>false</code>；若含 <code>'?'</code> 则拆分其左右为 <code>path</code> 与 <code>query</code>（不含 <code>'?'</code>）。",
      "starterCode": "#include <string>\n#include <string_view>\n\nstruct UriInfo {\n    bool is_dynamic;\n    std::string path;\n    std::string query;\n};\n\nUriInfo tiny_parse_uri(std::string_view uri) {\n    return {false, \"\", \"\"};\n}",
      "solution": "#include <string>\n#include <string_view>\n\nstruct UriInfo {\n    bool is_dynamic;\n    std::string path;\n    std::string query;\n};\n\nUriInfo tiny_parse_uri(std::string_view uri) {\n    bool dyn = uri.find(\"cgi-bin\") != std::string_view::npos;\n    size_t q = uri.find('?');\n    if (q == std::string_view::npos) {\n        return {dyn, std::string(uri), \"\"};\n    }\n    return {dyn, std::string(uri.substr(0, q)), std::string(uri.substr(q + 1))};\n}",
      "harness": "#include <iostream>\nint main() {\n    auto u0 = tiny_parse_uri(\"/index.html\");\n    auto u1 = tiny_parse_uri(\"/cgi-bin/adder?15&27\");\n    bool ok0 = !u0.is_dynamic && u0.path == \"/index.html\" && u0.query.empty();\n    bool ok1 = u1.is_dynamic && u1.path == \"/cgi-bin/adder\" && u1.query == \"15&27\";\n    std::cout << (ok0 ? \"@@CASE_PASS:0:static\" : \"@@CASE_FAIL:0:static|err\") << \"\\n\";\n    std::cout << (ok1 ? \"@@CASE_PASS:1:dynamic\" : \"@@CASE_FAIL:1:dynamic|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "静态路径 /index.html",
        "动态 CGI /cgi-bin/adder?15&27"
      ],
      "explanation": "精准还原 CSAPP 11.6 Tiny Web parse_uri 对静态/动态请求的路由区分。"
    }
  ]
};
