window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "csapp-ch2",
  "chapterNum": "CSAPP · 第 2 章",
  "title": "信息的表示和处理",
  "prev": {
    "dir": "ch1",
    "label": "第 1 章 · 计算机系统漫游"
  },
  "next": {
    "dir": "ch3",
    "label": "第 3 章 · 程序的机器级表示"
  },
  "sections": [
    {
      "id": "twos-complement-endian",
      "title": "大小端与补码 / 无符号转换陷阱",
      "lead": "补码非对称性使 |TMin| = |TMax| + 1；而 C 中有符号与无符号整数比较会把负数静默变成 40 亿。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch2_twos.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    uint32_t x = 0x12345678u;\n    uint8_t b[4];\n    memcpy(b, &x, 4);\n    int little = (b[0] == 0x78);\n\n    int32_t tmin = INT32_MIN;\n    uint32_t neg_tmin = (~(uint32_t)tmin) + 1u;\n    int naive_cmp = ((uint32_t)(-1) < 0u);\n    int safe_cmp = (-1 < 0);\n\n    printf(\"little_endian=%d -1<0u=%d safe=%d neg_tmin_hex=0x%08x\\n\",\n           little, naive_cmp, safe_cmp, neg_tmin);\n    return 0;\n}",
          "expected": "little_endian=1 -1<0u=0 safe=1 neg_tmin_hex=0x80000000"
        }
      ]
    },
    {
      "id": "ieee754-booth",
      "title": "IEEE 754 单精度位域解剖与非规格化数",
      "lead": "V = (-1)^s × M × 2^E：exp==0 为非规格化数，exp==255 且 frac==0 为无穷大，frac!=0 为 NaN。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "exp (8 bit)",
            "编码类别",
            "阶码 E =",
            "尾数 M ="
          ],
          "rows": [
            [
              "<code>0</code>",
              "非规格化 (Denorm)",
              "<code>1 - 127 = -126</code>",
              "<code>0.frac</code>（无隐藏 1）"
            ],
            [
              "<code>1 .. 254</code>",
              "规格化 (Norm)",
              "<code>exp - 127</code>",
              "<code>1.frac</code>（隐藏前导 1）"
            ],
            [
              "<code>255</code>",
              "特殊值 (Inf / NaN)",
              "-",
              "<code>frac==0</code> 为 ±∞，否则为 <code>NaN</code>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch2_ieee754.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    float a = 1e20f, b = -1e20f, c = 3.14f;\n    float lhs = (a + b) + c;\n    float rhs = a + (b + c);\n\n    uint32_t sub_bits = 1u; // exp=0, frac=1 -> 2^-149\n    float min_sub = 0.0f;\n    memcpy(&min_sub, &sub_bits, 4);\n    printf(\"lhs=%.2f rhs=%.0f sub_lt_1=%d\\n\",\n           (double)lhs, (double)rhs, (min_sub > 0.0f && min_sub < 1e-44f) ? 1 : 0);\n    return 0;\n}",
          "expected": "lhs=3.14 rhs=0 sub_lt_1=1"
        },
        {
          "type": "stepAnim",
          "id": "anim-csapp-ieee",
          "title": "IEEE 754 float 拆解与大数吃小数演示",
          "sub": "观察 -2.25f 位级编码生成过程，以及结合律为何在浮点加法中失效",
          "scenarios": [
            {
              "label": "float(-2.25f) 位域编码",
              "codeLines": [
                "-2.25 = -1 * (1.001)_2 * 2^1",
                "s = 1 (负号)",
                "E = 1 -> exp = E + 127 = 128 (0x80)",
                "M = 1.001_2 -> 去掉隐藏 1 得 frac = 0010...0",
                "32位拼接 -> 0xC0100000"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "把十进制 -2.25 写成二进制科学计数法：-2.25 = -(2 + 1/4) = -1.001_2 × 2^1。",
                  "states": [
                    {
                      "name": "二进制规范化",
                      "status": "active",
                      "badge": "s, E, M",
                      "value": "-1.001_2 × 2^1",
                      "note": "Bias = 127"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "符号位 s=1；真实阶码 E=1，加上偏置 Bias=127 得 exp=128 (10000000)。",
                  "states": [
                    {
                      "name": "s | exp",
                      "status": "warn",
                      "badge": "1 + 8 bits",
                      "value": "1 | 10000000",
                      "note": "高 9 位确定"
                    }
                  ]
                },
                {
                  "hl": [
                    4,
                    5
                  ],
                  "desc": "隐藏前导 1，保留 23 位小数 00100...0，经 memcpy(&bits, &f, 4) 即得 0xC0100000。",
                  "states": [
                    {
                      "name": "IEEE 754 位模式",
                      "status": "ok",
                      "badge": "32-bit hex",
                      "value": "0xC0100000",
                      "note": "完全等价硬件编码"
                    }
                  ]
                }
              ]
            },
            {
              "label": "大数吃小数（结合律失效）",
              "codeLines": [
                "float a = 1e20f, b = -1e20f, c = 3.14f;",
                "(a + b) + c -> 0.0f + 3.14f = 3.14f",
                "b + c -> -1e20f + 3.14f (对阶右移丢弃全部 3.14)",
                "a + (b + c) -> 1e20f + (-1e20f) = 0.0f"
              ],
              "steps": [
                {
                  "hl": 2,
                  "desc": "先算 a+b 正好抵消得 0.0，再加 3.14 精确得到 3.14。",
                  "states": [
                    {
                      "name": "(a + b) + c",
                      "status": "ok",
                      "badge": "3.14",
                      "value": "0.0 + 3.14 = 3.14",
                      "note": "精度保留"
                    }
                  ]
                },
                {
                  "hl": [
                    3,
                    4
                  ],
                  "desc": "先算 -1e20 + 3.14 时，数量级差超过 2^24，对阶后 3.14 完全落出 23 位尾数精度，被舍入吞掉。",
                  "states": [
                    {
                      "name": "a + (b + c)",
                      "status": "err",
                      "badge": "0.0",
                      "value": "1e20 + (-1e20) = 0",
                      "note": "浮点加法不满足结合律"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 2 章避坑总结",
      "lead": "整数与浮点边界事故。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "C 中有符号整数溢出（INT32_MIN / -1 或 INT32_MAX + 1）是 UB",
          "body": "<code>-INT32_MIN</code>、<code>abs(INT32_MIN)</code>、左移越界全部属于未定义行为。做二进制位运算或安全溢出检查时应先转为 <code>uint32_t</code> / <code>uint64_t</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "NaN 与任何数（包括自身）比较都返回 0",
          "body": "<code>x != x</code> 仅当 <code>x</code> 为 NaN 时才成立；C17 请使用 <code>&lt;math.h&gt;</code> 的 <code>isnan(x)</code>。"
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
      "id": "csapp-ch2-q1",
      "type": "chooser",
      "title": "补码与无符号混合比较",
      "desc": "在 32 位补码系统下，表达式 <code>-1 &lt; 0u</code> 的求值结果及原因是？",
      "options": [
        "1，因为 -1 小于 0",
        "0，因为有符号 -1 被隐式转为无符号 4294967295u (UINT32_MAX)",
        "编译报错",
        "触发异常"
      ],
      "answer": 1,
      "explanation": "CSAPP 2.2 核心规则：有符号与无符号整数混在一起比较时，有符号数会被隐式转换为无符号数。"
    },
    {
      "id": "csapp-ch2-q2",
      "type": "chooser",
      "title": "非规格化浮点数的设计目的",
      "desc": "IEEE 754 单精度浮点数引入非规格化数（exp == 0 且 frac != 0）的主要目的是？",
      "options": [
        "表示无穷大",
        "表示在 0 附近均匀分布的极小数，实现「渐进下溢」（gradual underflow）",
        "加速乘法指令",
        "表示 NaN"
      ],
      "answer": 1,
      "explanation": "没有非规格化数，最小正规格化数与 0 之间会出现巨大的精度空洞。"
    },
    {
      "id": "csapp-ch2-q3",
      "type": "chooser",
      "title": "IEEE 754 默认舍入模式",
      "desc": "「向偶数舍入」（Round-to-Even）遇到精确中点 2.5 与 3.5 时，分别舍入到？",
      "options": [
        "3 和 4",
        "2 和 4（使最低有效数字为偶数）",
        "2 和 3",
        "3 和 3"
      ],
      "answer": 1,
      "explanation": "向偶数舍入遇到恰好一半（.5）时向最近的偶数舍入，消除大量统计数据的系统性向上偏差。"
    },
    {
      "id": "csapp-ch2-q4",
      "type": "chooser",
      "title": "C17 中判断 double 是否为 NaN",
      "desc": "在 C17 标准库（&lt;math.h&gt;）中判断一个 double 值是否为 NaN 的正确方式是？",
      "options": [
        "x == NAN",
        "isnan(x)",
        "x < 0 && x > 0",
        "x == 0.0 / 0.0"
      ],
      "answer": 1,
      "explanation": "IEEE 754 规定任何涉及 NaN 的 == 比较都返回 0（false）。"
    },
    {
      "id": "csapp-ch2-f1",
      "type": "fill",
      "title": "无符号加法溢出判断",
      "desc": "利用模 2^32 无符号加法回绕判断两无符号整数 a + b 发生回绕的条件是？",
      "question": "uint32_t sum = a + b;\nbool overflow = sum ___ a;",
      "blanks": [
        "<"
      ],
      "explanation": "模 2^32 无符号加法回绕等价于 sum < a（或 sum < b）。"
    },
    {
      "id": "csapp-ch2-f2",
      "type": "fill",
      "title": "单精度指数偏置常量",
      "desc": "填写 IEEE 754 单精度 8 位指数域对应的偏置 Bias 值。",
      "question": "int E = (int)exp_bits - ___;",
      "blanks": [
        "127"
      ],
      "explanation": "单精度 Bias = 2^(8-1) - 1 = 127。"
    },
    {
      "id": "csapp-ch2-f3",
      "type": "fill",
      "title": "提取 32 位无符号数最低字节",
      "desc": "填入按位操作符提取 uint32_t x 的最低 8 位。",
      "question": "uint8_t lsb = (uint8_t)(x ___ 0xFFu);",
      "blanks": [
        "&"
      ],
      "explanation": "按位与 0xFF 取最低 8 位。"
    },
    {
      "id": "csapp-ch2-c1",
      "type": "code",
      "title": "实现 CSAPP tadd_ok：无 UB 检测 32 位补码加法",
      "desc": "实现 <code>bool tadd_ok(int32_t x, int32_t y)</code>：若 <code>x + y</code> 在 32 位有符号补码范围内不发生正溢出或负溢出返回 <code>true</code>，否则返回 <code>false</code>。<strong>严禁直接执行有符号 x + y</strong>（必须经由 <code>uint32_t</code> 无符号算术计算）。",
      "starterCode": "#include <stdbool.h>\n#include <stdint.h>\n\nbool tadd_ok(int32_t x, int32_t y) {\n    (void)x; (void)y;\n    return false;\n}",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nbool tadd_ok(int32_t x, int32_t y) {\n    uint32_t ux = (uint32_t)x;\n    uint32_t uy = (uint32_t)y;\n    uint32_t us = ux + uy;\n    int32_t s = (int32_t)us;\n    bool pos_over = (x >= 0 && y >= 0 && s < 0);\n    bool neg_over = (x < 0 && y < 0 && s >= 0);\n    return !pos_over && !neg_over;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int c0 = !tadd_ok(INT32_MAX, 1);\n    int c1 = !tadd_ok(INT32_MIN, -1);\n    int c2 = tadd_ok(INT32_MAX, -1) && !tadd_ok(INT32_MIN, INT32_MIN) && tadd_ok(100, -200);\n    printf(\"%s:0:%s\\n\", c0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c0 ? \"overflow\" : \"bad|overflow\");\n    printf(\"%s:1:%s\\n\", c1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c1 ? \"underflow\" : \"bad|underflow\");\n    printf(\"%s:2:%s\\n\", c2 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c2 ? \"safe\" : \"bad|safe\");\n    return 0;\n}",
      "testLabels": [
        "TMax + 1 正溢出 -> false",
        "TMin + (-1) 负溢出 -> false",
        "正负抵消与边界 -> 正确"
      ],
      "explanation": "经由 uint32_t 执行模 2^32 加法再检测符号翻转，彻底规避有符号溢出 UB。"
    },
    {
      "id": "csapp-ch2-c2",
      "type": "code",
      "title": "CSAPP Data Lab：位级实现 float_negate(uint32_t uf)",
      "desc": "给定 IEEE 754 编码的 32 位无符号数 <code>uf</code>：若是 <code>NaN</code>（exp==0xFF 且 frac!=0）原样返回 <code>uf</code>；否则翻转最高位符号位返回 <code>-f</code> 的编码。",
      "starterCode": "#include <stdint.h>\n\nuint32_t float_negate(uint32_t uf) {\n    return uf;\n}",
      "solution": "#include <stdint.h>\n\nuint32_t float_negate(uint32_t uf) {\n    uint32_t exp = (uf >> 23) & 0xFFu;\n    uint32_t frac = uf & 0x7FFFFFu;\n    if (exp == 0xFFu && frac != 0u) return uf;\n    return uf ^ (1u << 31);\n}",
      "harness": "#include <stdio.h>\n#include <string.h>\nint main(void) {\n    float p = 3.5f, n = -3.5f;\n    uint32_t u_pos = 0, u_neg = 0;\n    memcpy(&u_pos, &p, 4);\n    memcpy(&u_neg, &n, 4);\n    uint32_t r0 = float_negate(u_pos);\n    uint32_t r1 = float_negate(0x7FC00001u);\n    uint32_t r2 = float_negate(0x7F800000u);\n    printf(\"%s:0:0x%08x\\n\", r0 == u_neg ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    printf(\"%s:1:0x%08x\\n\", r1 == 0x7FC00001u ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    printf(\"%s:2:0x%08x\\n\", r2 == 0xFF800000u ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r2);\n    return 0;\n}",
      "testLabels": [
        "3.5f -> -3.5f",
        "NaN 保持原样",
        "+inf -> -inf"
      ],
      "explanation": "这就是 CSAPP Data Lab 经典位级浮点题 float_negate 的精确逻辑。"
    }
  ]
};
