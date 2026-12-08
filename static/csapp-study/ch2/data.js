window.COURSE_CHAPTER = {
  "lang": "cpp",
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
      "lead": "补码的非对称性（|TMin| = |TMax| + 1）导致 -TMin == TMin；无符号与有符号比较会把负数瞬间变成接近 40 亿的超大整数。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch2_twos.cpp",
          "code": "#include <array>\n#include <array>\n#include <bit>\n#include <cstdint>\n#include <iostream>\n#include <limits>\n#include <utility>\n\nint main() {\n    uint32_t x = 0x12345678u;\n    auto b = std::bit_cast<std::array<uint8_t, 4>>(x);\n    bool little = (b[0] == 0x78);\n\n    int32_t tmin = std::numeric_limits<int32_t>::min();\n    // 用无符号算术观察两补数取反：~u + 1 避免有符号溢出 UB\n    uint32_t neg_tmin = (~static_cast<uint32_t>(tmin)) + 1u;\n    // C/C++ 中 -1 隐式转无符号变成 0xFFFFFFFFu\n    bool naive_cmp = (static_cast<uint32_t>(-1) < 0u);\n\n    std::cout << \"little_endian=\" << little\n              << \" -1<0u=\" << naive_cmp\n              << \" cmp_less=\" << std::cmp_less(-1, 0u)\n              << \" neg_tmin_hex=0x\" << std::hex << neg_tmin << '\\n';\n    return 0;\n}",
          "expected": "little_endian=1 -1<0u=0 cmp_less=1 neg_tmin_hex=0x80000000"
        }
      ]
    },
    {
      "id": "ieee754-booth",
      "title": "IEEE 754 单精度位域解剖与非规格化数",
      "lead": "V = (-1)^s × M × 2^E：E 决定指数，exp==0 为非规格化数（实现平滑下溢接近 0），exp==255 且 frac==0 为无穷大，frac!=0 为 NaN。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "exp (8 bit)",
            "编码类别",
            "阶码 E = ",
            "尾数 M = "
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
          "name": "csapp_ch2_ieee754.cpp",
          "code": "#include <array>\n#include <bit>\n#include <cstdint>\n#include <iostream>\n\nint main() {\n    float a = 1e20f, b = -1e20f, c = 3.14f;\n    // 浮点加法不满足结合律！\n    float lhs = (a + b) + c;\n    float rhs = a + (b + c);\n\n    // 非规格化最小正 float: exp=0, frac=1 -> 2^-149\n    float min_sub = std::bit_cast<float>(uint32_t{1});\n    std::cout << \"lhs=\" << lhs << \" rhs=\" << rhs\n              << \" sub_lt_1=\" << (min_sub > 0.0f && min_sub < 1e-44f) << '\\n';\n    return 0;\n}",
          "expected": "lhs=3.14 rhs=0 sub_lt_1=1"
        },
        {
          "type": "stepAnim",
          "id": "anim-csapp-ieee",
          "title": "IEEE 754 float 拆解与大数吃小数演示",
          "sub": "观察 -2.25f 位级编码生成过程，以及 (1e20 + -1e20) + 3.14 vs 1e20 + (-1e20 + 3.14) 为何不等",
          "scenarios": [
            {
              "label": "float(-2.25f) 位域编码",
              "code": [
                "-2.25 = -1 * (1.001)_2 * 2^1",
                "s = 1 (负号)",
                "E = 1 -> exp = E + Bias = 1 + 127 = 128 (10000000)",
                "M = 1.001_2 -> 去掉隐藏 1 后 frac = 0010...0",
                "32位拼接 -> 0xC0100000"
              ],
              "steps": [
                {
                  "hl": [
                    1
                  ],
                  "desc": "将十进制 -2.25 写成二进制科学计数法：-2.25 = -(2 + 1/4) = -(10.01)_2 = -1.001_2 × 2^1。",
                  "slots": [
                    {
                      "name": "二进制规范化",
                      "state": "is-active",
                      "badge": "s, E, M",
                      "val": "-1.001_2 × 2^1",
                      "note": "Bias = 127"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "符号位 s=1；真实阶码 E=1，加上偏置 Bias=127 得 exp=128 (0x80)。",
                  "slots": [
                    {
                      "name": "s | exp",
                      "state": "is-mut",
                      "badge": "1 + 8 bits",
                      "val": "1 | 10000000",
                      "note": "高 9 位确定"
                    }
                  ]
                },
                {
                  "hl": [
                    4,
                    5
                  ],
                  "desc": "隐藏小数点前默认的 1，仅编码小数部分 00100...0 (23 位)，拼成 0xC0100000。",
                  "slots": [
                    {
                      "name": "IEEE 754 最终位模式",
                      "state": "is-ok",
                      "badge": "32-bit hex",
                      "val": "0xC0100000",
                      "note": "与 std::bit_cast<uint32_t>(-2.25f) 完全一致"
                    }
                  ]
                }
              ]
            },
            {
              "label": "大数吃小数（结合律失效）",
              "code": [
                "a = 1e20f, b = -1e20f, c = 3.14f",
                "1) (a + b) + c -> 0.0f + 3.14f = 3.14f",
                "2) b + c -> -1e20f + 3.14f (对阶右移丢弃全部 3.14)",
                "3) a + (b + c) -> 1e20f + (-1e20f) = 0.0f"
              ],
              "steps": [
                {
                  "hl": [
                    2
                  ],
                  "desc": "先算 a+b 正好抵消得 0.0，再加 3.14 精确得到 3.14。",
                  "slots": [
                    {
                      "name": "(a + b) + c",
                      "state": "is-ok",
                      "badge": "3.14",
                      "val": "0.0 + 3.14 = 3.14",
                      "note": "精度保留"
                    }
                  ]
                },
                {
                  "hl": [
                    3,
                    4
                  ],
                  "desc": "先算 -1e20 + 3.14 时，二者数量级差超过 2^24，对阶后 3.14 完全落出 23 位尾数精度，被舍入吞掉！",
                  "slots": [
                    {
                      "name": "a + (b + c)",
                      "state": "is-error",
                      "badge": "0.0",
                      "val": "1e20 + (-1e20) = 0",
                      "note": "IEEE 754 不满足加法结合律"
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
          "title": "C/C++ 中有符号整数溢出（INT_MIN / -1 或 INT_MAX + 1）是 UB！",
          "body": "<code>-INT_MIN</code>、<code>abs(INT_MIN)</code>、有符号左移越界全部属于未定义行为。做二进制位运算或安全加法溢出检查，请先转为对应无符号类型 <code>uint32_t</code> / <code>uint64_t</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "NaN 与任何数（包括它自身）比较都返回 false",
          "body": "<code>x != x</code> 仅当 <code>x</code> 为 <code>NaN</code> 时才为真；判空/异常浮点值请用 <code>std::isnan(x)</code>。"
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
      "id": "csapp-ch2-q1",
      "type": "chooser",
      "title": "在 32 位补码系统下，表达 `-1 < 0u` 的求值结果及原因是？",
      "options": [
        "true，因为 -1 小于 0",
        "false，因为有符号 -1 被隐式转为无符号 4294967295u (UINT32_MAX)",
        "编译报错",
        "抛出异常"
      ],
      "answer": 1,
      "explanation": "CSAPP 2.2 核心规则：有符号与无符号整数混在一起比较时，有符号数会被隐式转换为无符号数。"
    },
    {
      "id": "csapp-ch2-q2",
      "type": "chooser",
      "title": "IEEE 754 单精度浮点数引入非规格化数（exp == 0 且 frac != 0）的主要目的是？",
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
      "title": "IEEE 754 默认的舍入模式「向偶数舍入」（Round-to-Even）遇到精确中点 2.5 与 3.5 时，分别舍入到？",
      "options": [
        "3 和 4",
        "2 和 4（使最低有效数字为偶数）",
        "2 和 3",
        "3 和 3"
      ],
      "answer": 1,
      "explanation": "向偶数舍入遇到恰好一半（.5）时向最近的偶数舍入，防止大量数据统计累加时产生系统性向上偏差。"
    },
    {
      "id": "csapp-ch2-q4",
      "type": "chooser",
      "title": "C/C++ 中判断一个 double 值是否为 NaN 的正确方式是？",
      "options": [
        "x == NAN",
        "std::isnan(x)",
        "x < 0 && x > 0",
        "x == 0.0 / 0.0"
      ],
      "answer": 1,
      "explanation": "IEEE 754 规定任何涉及 NaN 的 == 比较都返回 false，甚至 NAN == NAN 也为 false。"
    },
    {
      "id": "csapp-ch2-f1",
      "type": "fill",
      "title": "利用无符号减法实现无 UB 的补码加法上溢检测前提（判断两正数之和回绕）",
      "code": "uint32_t sum = a + b;\nbool overflow = sum ____ a;",
      "blanks": [
        {
          "answer": "<",
          "accepts": [
            "<"
          ]
        }
      ],
      "explanation": "模 2^32 无符号加法回绕等价于 sum < a（或 sum < b）。"
    },
    {
      "id": "csapp-ch2-f2",
      "type": "fill",
      "title": "IEEE 754 单精度 8 位指数域的偏置常量 Bias 值",
      "code": "int E = static_cast<int>(exp_bits) - ____;",
      "blanks": [
        {
          "answer": "127",
          "accepts": [
            "127"
          ]
        }
      ],
      "explanation": "单精度 Bias = 2^(8-1) - 1 = 127；双精度 11 位指数 Bias = 1023。"
    },
    {
      "id": "csapp-ch2-f3",
      "type": "fill",
      "title": "将整数值转换为无符号字节序查看小端低字节（LSB）",
      "code": "uint8_t lsb = static_cast<uint8_t>(x ____ 0xFFu);",
      "blanks": [
        {
          "answer": "&",
          "accepts": [
            "&"
          ]
        }
      ],
      "explanation": "按位与 0xFF 取最低 8 位。"
    },
    {
      "id": "csapp-ch2-c1",
      "type": "code",
      "title": "实现 CSAPP tadd_ok：无 UB 检测 32 位有符号整数加法是否安全不溢出",
      "desc": "实现 <code>bool tadd_ok(int32_t x, int32_t y)</code>：如果 <code>x + y</code> 在 32 位有符号补码范围内不发生正溢出或负溢出返回 <code>true</code>，否则返回 <code>false</code>。<strong>严禁直接计算有符号 x + y 触发 UB</strong>（须经由 uint32_t 算术判断）。",
      "starterCode": "#include <cstdint>\n\nbool tadd_ok(int32_t x, int32_t y) {\n    return false;\n}",
      "solution": "#include <cstdint>\n\nbool tadd_ok(int32_t x, int32_t y) {\n    uint32_t ux = static_cast<uint32_t>(x);\n    uint32_t uy = static_cast<uint32_t>(y);\n    uint32_t us = ux + uy;\n    int32_t s = static_cast<int32_t>(us);\n    bool pos_over = (x >= 0 && y >= 0 && s < 0);\n    bool neg_over = (x < 0 && y < 0 && s >= 0);\n    return !pos_over && !neg_over;\n}",
      "harness": "#include <iostream>\n#include <limits>\nint main() {\n    int32_t tmax = std::numeric_limits<int32_t>::max();\n    int32_t tmin = std::numeric_limits<int32_t>::min();\n    bool c0 = !tadd_ok(tmax, 1);\n    bool c1 = !tadd_ok(tmin, -1);\n    bool c2 = tadd_ok(tmax, -1);\n    bool c3 = tadd_ok(tmin, tmin) == false && tadd_ok(100, -200);\n    std::cout << (c0 ? \"@@CASE_PASS:0:overflow\" : \"@@CASE_FAIL:0:overflow|ok\") << \"\\n\";\n    std::cout << (c1 ? \"@@CASE_PASS:1:underflow\" : \"@@CASE_FAIL:1:underflow|ok\") << \"\\n\";\n    std::cout << (c2 && c3 ? \"@@CASE_PASS:2:safe\" : \"@@CASE_FAIL:2:safe|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "TMax + 1 正溢出 -> false",
        "TMin + (-1) 负溢出 -> false",
        "正负抵消/TMin+TMin边界 -> 正确"
      ],
      "explanation": "通过 uint32_t 执行模 2^32 加法并查看符号位变化，是避开 C++ 有符号溢出 UB 的标准写法。"
    },
    {
      "id": "csapp-ch2-c2",
      "type": "code",
      "title": "CSAPP 位级浮点实验室：实现 float_negate(uint32_t uf)",
      "desc": "给定按 IEEE 754 编码的无符号 32 位 <code>uf</code>：如果 <code>uf</code> 是 <code>NaN</code>（exp==0xFF 且 frac!=0），原样返回 <code>uf</code>；否则返回 <code>-f</code> 的 32 位编码（把符号位翻转）。",
      "starterCode": "#include <cstdint>\n\nuint32_t float_negate(uint32_t uf) {\n    return uf;\n}",
      "solution": "#include <cstdint>\n\nuint32_t float_negate(uint32_t uf) {\n    uint32_t exp = (uf >> 23) & 0xFFu;\n    uint32_t frac = uf & 0x7FFFFFu;\n    if (exp == 0xFFu && frac != 0u) return uf;\n    return uf ^ (1u << 31);\n}",
      "harness": "#include <bit>\n#include <iostream>\nint main() {\n    uint32_t p1 = float_negate(std::bit_cast<uint32_t>(3.5f));\n    uint32_t exp1 = std::bit_cast<uint32_t>(-3.5f);\n    uint32_t p2 = float_negate(0x7FC00001u); // quiet NaN\n    uint32_t p3 = float_negate(0x7F800000u); // +inf -> -inf (0xFF800000)\n    std::cout << (p1 == exp1 ? \"@@CASE_PASS:0:-3.5f\" : \"@@CASE_FAIL:0:mismatch|err\") << \"\\n\";\n    std::cout << (p2 == 0x7FC00001u ? \"@@CASE_PASS:1:NaN_unchanged\" : \"@@CASE_FAIL:1:NaN|changed\") << \"\\n\";\n    std::cout << (p3 == 0xFF800000u ? \"@@CASE_PASS:2:-inf\" : \"@@CASE_FAIL:2:-inf|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "3.5f -> -3.5f",
        "NaN 保持原样",
        "+inf -> -inf"
      ],
      "explanation": "这就是 CSAPP Data Lab 经典位级浮点题 float_negate 的精确逻辑。"
    }
  ]
};
