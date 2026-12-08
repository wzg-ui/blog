window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "csapp-ch1",
  "chapterNum": "CSAPP · 第 1 章",
  "title": "计算机系统漫游",
  "prev": null,
  "next": {
    "dir": "ch2",
    "label": "第 2 章 · 信息的表示和处理"
  },
  "sections": [
    {
      "id": "bits-context-pipeline",
      "title": "信息就是位 + 上下文，以及程序翻译四阶段",
      "lead": "同一段字节序列在文本编辑器里是 ASCII 字符，在指令流里是机器码，在浮点单元里是 IEEE 754 小数；C 语言用 memcpy 实现合规的位级解释。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "翻译阶段",
            "输入 -> 输出",
            "核心产出与常见报错"
          ],
          "rows": [
            [
              "预处理器 (cpp)",
              "<code>.c</code> -> <code>.i</code>",
              "展开 <code>#include</code>、<code>#define</code> 与条件编译"
            ],
            [
              "编译器 (cc1)",
              "<code>.i</code> -> <code>.s</code>",
              "词法/语法/优化生成汇编；语法与类型错误在此拦截"
            ],
            [
              "汇编器 (as)",
              "<code>.s</code> -> <code>.o</code>",
              "打包 ELF 可重定位目标文件与重定位表"
            ],
            [
              "链接器 (ld)",
              "多个 <code>.o/.a</code> -> 可执行文件",
              "强弱符号解析与地址重定位；undefined reference 在此报错"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch1_context.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    uint32_t raw = 0x41424344u; // 同一组 32 位比特\n    char bytes[4];\n    float as_f = 0.0f;\n    memcpy(bytes, &raw, sizeof(bytes));\n    memcpy(&as_f, &raw, sizeof(as_f));\n\n    printf(\"int=%u bytes=%c%c%c%c float=%.4f\\n\",\n           raw, bytes[0], bytes[1], bytes[2], bytes[3], (double)as_f);\n    return 0;\n}",
          "expected": "int=1094861636 bytes=DCBA float=12.1414"
        }
      ]
    },
    {
      "id": "amdahl-law",
      "title": "Amdahl 定律：系统加速比的铁律",
      "lead": "如果只把占总耗时比例 α 的部分提速 k 倍，整体加速比 S = 1 / ((1 - α) + α / k)，极限不超过 1 / (1 - α)。",
      "blocks": [
        {
          "type": "p",
          "html": "CSAPP Ch1 用 Amdahl 定律回答「为什么盲目堆核/换显卡跑不快」：假设 60% 的耗时（<code>α = 0.6</code>）加速 3 倍，整体仅提速 <code>1 / (0.4 + 0.2) = 1.67x</code>；哪怕把这部分加速到 ∞ 倍（耗时归零），整机最多也只有 <code>1 / 0.4 = 2.5x</code>。"
        },
        {
          "type": "code",
          "name": "csapp_ch1_amdahl.c",
          "code": "#include <stdio.h>\n\nstatic double amdahl_speedup(double alpha, double k) {\n    return 1.0 / ((1.0 - alpha) + alpha / k);\n}\n\nint main(void) {\n    printf(\"alpha=0.6,k=3 -> %.3fx\\n\", amdahl_speedup(0.6, 3.0));\n    printf(\"alpha=0.8,k=4 -> %.3fx\\n\", amdahl_speedup(0.8, 4.0));\n    return 0;\n}",
          "expected": "alpha=0.6,k=3 -> 1.667x\nalpha=0.8,k=4 -> 2.500x"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 1 章避坑总结",
      "lead": "系统抽象与性能优化常见误区。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "忽视未加速部分的时间占比（Amdahl 瓶颈）",
          "body": "只优化占运行时间 10% 的内核哪怕加速 100 倍，整体也只快不到 11%。定位真正瓶颈前不要做局部微优化。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "把逻辑并发（Concurrency）等同于物理并行（Parallelism）",
          "body": "单核时间片轮转就能实现并发；只有多核/SIMD/多机同时执行指令流才带来并行吞吐提升。"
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
      "id": "csapp-ch1-q1",
      "type": "chooser",
      "title": "Amdahl 加速比计算",
      "desc": "若某程序 80% 的运行时间消耗在可并行计算模块，现将该模块加速 4 倍，根据 Amdahl 定律整体加速比为？",
      "options": [
        "3.20 倍",
        "2.50 倍",
        "4.00 倍",
        "2.00 倍"
      ],
      "answer": 1,
      "explanation": "S = 1 / ((1 - 0.8) + 0.8 / 4) = 1 / (0.2 + 0.2) = 2.50x。"
    },
    {
      "id": "csapp-ch1-q2",
      "type": "chooser",
      "title": "Amdahl 理论上限",
      "desc": "把某系统的 60% 耗时部分无限提速（k -> ∞），系统总加速比的理论上限是？",
      "options": [
        "1.67 倍",
        "2.50 倍",
        "5.00 倍",
        "无限大"
      ],
      "answer": 1,
      "explanation": "S_max = 1 / (1 - 0.6) = 2.50x，受限于未加速的 40% 串行部分。"
    },
    {
      "id": "csapp-ch1-q3",
      "type": "chooser",
      "title": "编译系统四阶段职责",
      "desc": "编译系统四个阶段中，负责把多个 <code>.o</code> 目标文件中的未定义符号拼合起来并完成地址重定位的是？",
      "options": [
        "预处理器 cpp",
        "编译器 cc1",
        "汇编器 as",
        "链接器 ld"
      ],
      "answer": 3,
      "explanation": "链接器 ld 在静态链接阶段合并目标文件并解析符号引用与重定位条目。"
    },
    {
      "id": "csapp-ch1-q4",
      "type": "chooser",
      "title": "操作系统三大核心抽象",
      "desc": "CSAPP 操作系统通过哪三项核心抽象分别管理 I/O 设备、主存与处理器？",
      "options": [
        "Cache、寄存器、总线",
        "文件、虚拟内存、进程",
        "线程、信号量、管道",
        "字节码、页表、页框"
      ],
      "answer": 1,
      "explanation": "文件是对 I/O 设备的抽象，虚拟内存是对主存与磁盘的抽象，进程是对处理器、主存与 I/O 设备的综合抽象。"
    },
    {
      "id": "csapp-ch1-f1",
      "type": "fill",
      "title": "Amdahl 定律剩余串行占比",
      "desc": "填写 Amdahl 定律整体加速比公式分母中剩余串行时间占比参数名。",
      "question": "double S = 1.0 / ( (1.0 - ___) + alpha / k );",
      "blanks": [
        "alpha"
      ],
      "explanation": "未被优化部分占原总时间的比例是 1 - alpha。"
    },
    {
      "id": "csapp-ch1-f2",
      "type": "fill",
      "title": "汇编输出目标文件后缀",
      "desc": "汇编阶段将汇编文本 .s 翻译为二进制可重定位目标文件的后缀名是？",
      "question": "as hello.s -o hello.___",
      "blanks": [
        "o"
      ],
      "explanation": "Linux/ELF 工具链下可重定位目标文件默认扩展名为 .o。"
    },
    {
      "id": "csapp-ch1-f3",
      "type": "fill",
      "title": "C17 合规位级解释",
      "desc": "在 C17 中将 4 字节 float_val 的位表示无 UB 拷贝到 uint32_t bits 应调用标准函数？",
      "question": "uint32_t bits; ___(&bits, &float_val, sizeof(bits));",
      "blanks": [
        "memcpy"
      ],
      "explanation": "memcpy 是 C17 合规且优化器可直接消除内存搬运的零成本位解释手段。"
    },
    {
      "id": "csapp-ch1-c1",
      "type": "code",
      "title": "实现 Amdahl 定律反推目标加速所需局部倍数",
      "desc": "实现 <code>double required_k(double alpha, double target_S)</code>：若程序占比 <code>alpha</code> 的部分需要把整体加速到 <code>target_S</code> 倍，计算这部分必须提速的倍数 <code>k</code>；若理论上不可能达到（<code>target_S &gt;= 1.0 / (1.0 - alpha)</code>），返回 <code>-1.0</code>。",
      "starterCode": "double required_k(double alpha, double target_S) {\n    (void)alpha; (void)target_S;\n    return -1.0;\n}",
      "solution": "double required_k(double alpha, double target_S) {\n    double rem = 1.0 - alpha;\n    double need_part = (1.0 / target_S) - rem;\n    if (need_part <= 1e-12) return -1.0;\n    return alpha / need_part;\n}",
      "harness": "#include <math.h>\n#include <stdio.h>\nint main(void) {\n    double r0 = required_k(0.6, 2.0);\n    double r1 = required_k(0.5, 2.0);\n    double r2 = required_k(0.8, 2.5);\n    printf(\"%s:0:%.2f\\n\", fabs(r0 - 6.0) < 1e-6 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    printf(\"%s:1:%.2f\\n\", r1 < 0.0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    printf(\"%s:2:%.2f\\n\", fabs(r2 - 4.0) < 1e-6 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r2);\n    return 0;\n}",
      "testLabels": [
        "alpha=0.6 目标2x -> k=6",
        "alpha=0.5 目标2x -> 不可达(-1)",
        "alpha=0.8 目标2.5x -> k=4"
      ],
      "explanation": "由 1/S = (1-alpha) + alpha/k 解出 k = alpha / (1/S - (1-alpha))，分母非正说明超出理论上限。"
    },
    {
      "id": "csapp-ch1-c2",
      "type": "code",
      "title": "计算单次程序调用的平均执行耗时",
      "desc": "给定执行总指令数 <code>N</code>、主频 <code>freq_ghz</code> GHz、平均 CPI <code>avg_cpi</code>，实现 <code>double exec_ms(uint64_t N, double freq_ghz, double avg_cpi)</code> 返回耗时毫秒数：<code>(N * avg_cpi) / (freq_ghz * 1e6)</code>。",
      "starterCode": "#include <stdint.h>\n\ndouble exec_ms(uint64_t N, double freq_ghz, double avg_cpi) {\n    (void)N; (void)freq_ghz; (void)avg_cpi;\n    return 0.0;\n}",
      "solution": "#include <stdint.h>\n\ndouble exec_ms(uint64_t N, double freq_ghz, double avg_cpi) {\n    return ((double)N * avg_cpi) / (freq_ghz * 1e6);\n}",
      "harness": "#include <math.h>\n#include <stdio.h>\nint main(void) {\n    double r0 = exec_ms(1000000000ULL, 4.0, 1.2);\n    double r1 = exec_ms(500000000ULL, 2.5, 2.0);\n    printf(\"%s:0:%.1f\\n\", fabs(r0 - 300.0) < 1e-6 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    printf(\"%s:1:%.1f\\n\", fabs(r1 - 400.0) < 1e-6 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    return 0;\n}",
      "testLabels": [
        "1e9 指令 @4GHz CPI=1.2 -> 300ms",
        "5e8 指令 @2.5GHz CPI=2.0 -> 400ms"
      ],
      "explanation": "经典性能铁三角公式：Time = IC × CPI / Frequency。"
    }
  ]
};
