window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch7",
  "chapterNum": "第 7 章",
  "title": "定长二进制协议编解码与 errno 错误契约",
  "prev": {
    "dir": "ch6",
    "label": "第 6 章 · 字符串、内存操作与 BufView"
  },
  "next": {
    "dir": "ch8",
    "label": "第 8 章 · 预处理器工程规范与 _Generic"
  },
  "sections": [
    {
      "id": "endian-codec",
      "title": "无未对齐 UB 的显式大端编解码",
      "lead": "不要对字节流做 *(uint32_t *)buf 强转，位运算和 memcpy 编译器都会优化成单条指令。",
      "blocks": [
        {
          "type": "code",
          "name": "ch7_wire_codec.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n\nstatic void put_be32(uint8_t out[4], uint32_t v) {\n    out[0] = (uint8_t)(v >> 24);\n    out[1] = (uint8_t)(v >> 16);\n    out[2] = (uint8_t)(v >> 8);\n    out[3] = (uint8_t)v;\n}\n\nstatic uint32_t get_be32(const uint8_t in[4]) {\n    return ((uint32_t)in[0] << 24) |\n           ((uint32_t)in[1] << 16) |\n           ((uint32_t)in[2] << 8)  |\n           (uint32_t)in[3];\n}\n\nint main(void) {\n    uint8_t frame[4];\n    put_be32(frame, 0x1234ABCDu);\n    printf(\"bytes=%02x %02x %02x %02x val=0x%08x\\n\",\n           frame[0], frame[1], frame[2], frame[3], get_be32(frame));\n    return 0;\n}",
          "expected": "bytes=12 34 ab cd val=0x1234abcd"
        }
      ]
    },
    {
      "id": "errno-strtol",
      "title": "strtol 安全解析数字与 errno 契约",
      "lead": "atoi 对非法输入静默返回 0；生产代码必须用 strtol 检测 endptr 与 ERANGE。",
      "blocks": [
        {
          "type": "code",
          "name": "ch7_strtol.c",
          "code": "#include <errno.h>\n#include <limits.h>\n#include <stdbool.h>\n#include <stdint.h>\n#include <stdio.h>\n#include <stdlib.h>\n\nstatic bool parse_i32(const char *s, int32_t *out) {\n    if (!s || *s == '\\0') return false;\n    errno = 0;\n    char *end = NULL;\n    long v = strtol(s, &end, 10);\n    if (errno == ERANGE || end == s || *end != '\\0') return false;\n    if (v < INT32_MIN || v > INT32_MAX) return false;\n    *out = (int32_t)v;\n    return true;\n}\n\nint main(void) {\n    int32_t v = 0;\n    bool ok1 = parse_i32(\"8080\", &v);\n    int32_t v1 = v;\n    bool ok2 = parse_i32(\"8080x\", &v);\n    printf(\"ok=%d(%d) bad=%d\\n\", ok1 ? 1 : 0, v1, ok2 ? 1 : 0);\n    return 0;\n}",
          "expected": "ok=1(8080) bad=0"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "调用前不清 errno、忽略 EOF 与错误区分（ferror）、未对齐强转是 I/O 与解析的三重灾难。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "严格禁止的强转",
          "body": "在字节数组偏移处写 <code>*(uint32_t *)(buf + 1)</code> 会同时踩中「未对齐访问 UB」和「Strict Aliasing UB」，在 ARM/RISC-V 或开启向量化的 x86 上直接崩溃或读错值。"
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
      "id": "c-ch7-e1",
      "type": "chooser",
      "title": "为何生产环境禁用 atoi",
      "desc": "解析用户输入整数时，<code>atoi(\"abc\")</code> 存在什么致命问题？",
      "options": [
        "速度极慢",
        "无法区分合法的 \"0\" 与非法字符或溢出错误",
        "只支持十六进制",
        "会修改输入串"
      ],
      "answer": 1,
      "explanation": "atoi 出错时行为未定义或静默返回 0；strtol 能配合 endptr 与 errno=ERANGE 精确定位失败。"
    },
    {
      "id": "c-ch7-e2",
      "type": "chooser",
      "title": "errno 检查前提",
      "desc": "在调用可能会设置 <code>errno</code> 的库函数（如 <code>strtol</code>）前，应养成什么习惯？",
      "options": [
        "把 errno 先设为 -1",
        "先把 errno 清零（errno = 0;）再调用，随后判断结果及 errno",
        "只读不写",
        "用 try/catch 捕获"
      ],
      "answer": 1,
      "explanation": "标准库函数成功时不会主动将 errno 归零，因此可能残留更早调用留下的错误码。"
    },
    {
      "id": "c-ch7-e3",
      "type": "chooser",
      "title": "安全读写字节流上的多字节整数",
      "desc": "从对齐未知的 <code>const uint8_t *p</code> 读取小端 <code>uint32_t</code>，最可移植且零 UB 的方式是？",
      "options": [
        "*(uint32_t *)p",
        "memcpy(&val, p, 4) 或逐字节移位按 OR 组合",
        "(uint32_t)(*p)",
        "fscanf"
      ],
      "answer": 1,
      "explanation": "逐字节移位兼顾对齐安全与端序确定性；若确认主机端序也可配合 memcpy。"
    },
    {
      "id": "c-ch7-e4",
      "type": "chooser",
      "title": "strtol 解析整串完全匹配校验",
      "desc": "若要求字符串必须「整体是一个整数」，不允许像 \"123abc\" 这样后缀残留垃圾，应检查什么？",
      "options": [
        "end != NULL",
        "end != s && *end == '\\0'",
        "errno == 0",
        "s[0] != '\\0'"
      ],
      "answer": 1,
      "explanation": "endptr 指向首个未能解析的字符；若整个串都合法，它必停在终止符 '\\0'。"
    },
    {
      "id": "c-ch7-e5",
      "type": "fill",
      "title": "strtol 溢出标志宏",
      "desc": "写出 <errno.h> 中表示整数转换超出 long 范围的错误码宏名。",
      "question": "if (errno == ___) return false;",
      "blanks": [
        "ERANGE"
      ],
      "explanation": "ERANGE 表示数值超出范围。"
    },
    {
      "id": "c-ch7-e6",
      "type": "fill",
      "title": "显式强转做左移防提升截断",
      "desc": "把字节 buf[0] 移到 32 位最高字节前，先强转为何种定宽类型最安全？",
      "question": "uint32_t v = ((___)buf[0] << 24);",
      "blanks": [
        "uint32_t"
      ],
      "explanation": "uint8_t 算术提升后是带符号 int，左移 24 若最高位为 1 在部分老式习惯中会引起符号担忧，显式强转 uint32_t 最干净。"
    },
    {
      "id": "c-ch7-e7",
      "type": "fill",
      "title": "无 UB 类型双关标准拷贝函数",
      "desc": "将 float f 的 IEEE 754 4 字节拷贝到 uint32_t bits 变量中。",
      "question": "uint32_t bits; ___( &bits, &f, sizeof(bits) );",
      "blanks": [
        "memcpy"
      ],
      "explanation": "memcpy(&bits, &f, sizeof(bits)) 是 C17 合规且优化器能消掉搬运的完美类型双关做法。"
    },
    {
      "id": "c-ch7-c1",
      "type": "code",
      "title": "实现严格的小端 32 位编解码",
      "desc": "实现 <code>void encode_le32(uint8_t dst[4], uint32_t v)</code> 与 <code>uint32_t decode_le32(const uint8_t src[4])</code>（逐字节位移，不假设主机端序）。",
      "starterCode": "#include <stdint.h>\n\nvoid encode_le32(uint8_t dst[4], uint32_t v) {\n    (void)dst; (void)v;\n}\n\nuint32_t decode_le32(const uint8_t src[4]) {\n    (void)src;\n    return 0;\n}",
      "solution": "#include <stdint.h>\n\nvoid encode_le32(uint8_t dst[4], uint32_t v) {\n    dst[0] = (uint8_t)(v & 0xFFu);\n    dst[1] = (uint8_t)((v >> 8) & 0xFFu);\n    dst[2] = (uint8_t)((v >> 16) & 0xFFu);\n    dst[3] = (uint8_t)((v >> 24) & 0xFFu);\n}\n\nuint32_t decode_le32(const uint8_t src[4]) {\n    return (uint32_t)src[0] |\n           ((uint32_t)src[1] << 8) |\n           ((uint32_t)src[2] << 16) |\n           ((uint32_t)src[3] << 24);\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    uint8_t buf[4];\n    encode_le32(buf, 0x01020304u);\n    int ok0 = buf[0] == 0x04 && buf[1] == 0x03 && buf[2] == 0x02 && buf[3] == 0x01;\n    printf(\"%s:0:%02x,%02x,%02x,%02x\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", buf[0], buf[1], buf[2], buf[3]);\n    uint32_t back = decode_le32(buf);\n    printf(\"%s:1:0x%08x\\n\", back == 0x01020304u ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", back);\n    return 0;\n}",
      "testLabels": [
        "encode_le32 字节序正确",
        "decode_le32 还原正确"
      ],
      "explanation": "显式位移让同一段代码在大端机器和小端机器上产生完全相同的字节序列。"
    },
    {
      "id": "c-ch7-c2",
      "type": "code",
      "title": "严格解析无符号端口号（1..65535）",
      "desc": "实现 <code>bool parse_port(const char *s, uint16_t *out)</code>：仅当 <code>s</code> 为全十进制数字（不含负号、不含前后空白和后缀字符）且数值落在 <code>[1, 65535]</code> 时写入 <code>*out</code> 返回 <code>true</code>。",
      "starterCode": "#include <stdbool.h>\n#include <stdint.h>\n\nbool parse_port(const char *s, uint16_t *out) {\n    (void)s; (void)out;\n    return false;\n}",
      "solution": "#include <errno.h>\n#include <stdbool.h>\n#include <stdint.h>\n#include <stdlib.h>\n\nbool parse_port(const char *s, uint16_t *out) {\n    if (!s || !out || s[0] < '0' || s[0] > '9') return false;\n    errno = 0;\n    char *end = NULL;\n    unsigned long v = strtoul(s, &end, 10);\n    if (errno == ERANGE || end == s || *end != '\\0') return false;\n    if (v < 1UL || v > 65535UL) return false;\n    *out = (uint16_t)v;\n    return true;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    uint16_t p = 0;\n    int ok0 = parse_port(\"443\", &p) && p == 443;\n    printf(\"%s:0:%u\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", p);\n    int ok1 = !parse_port(\"0\", &p) && !parse_port(\"65536\", &p) && !parse_port(\" 80\", &p) && !parse_port(\"-1\", &p) && !parse_port(\"80abc\", &p);\n    printf(\"%s:1:%s\\n\", ok1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", ok1 ? \"all-rejected\" : \"bad|accepted\");\n    return 0;\n}",
      "testLabels": [
        "解析 443 成功",
        "拦截 0 / 65536 / 前后空格 / 负号 / 非法后缀"
      ],
      "explanation": "strtoul 默认允许前导空白和 + / - 号，因此检查首字符必须是 '0'..'9'。"
    }
  ]
};
