window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "csapp-ch4",
  "chapterNum": "CSAPP · 第 4 章",
  "title": "处理器体系结构与五级流水线",
  "prev": {
    "dir": "ch3",
    "label": "第 3 章 · 程序的机器级表示"
  },
  "next": {
    "dir": "ch5",
    "label": "第 5 章 · 优化程序性能"
  },
  "sections": [
    {
      "id": "pipeline-hazards",
      "title": "五级流水线：数据冒险、转发与 Load-Use 停顿",
      "lead": "相邻算术指令的 RAW 依赖靠旁路转发零停顿；Load 紧跟使用则必停 1 周期气泡。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "冒险场景",
            "前一条 -> 后一条",
            "硬件应对",
            "额外延迟"
          ],
          "rows": [
            [
              "算术 -> 算术 (RAW)",
              "<code>ADD r1, r2, r3</code> 后接 <code>SUB r4, r1, r5</code>",
              "EX/MEM 或 MEM/WB 旁路转发到 EX 输入端",
              "<strong>0 周期</strong>"
            ],
            [
              "访存读 -> 立即使用 (Load-Use)",
              "<code>LD r1, [r2]</code> 后接 <code>ADD r3, r1, r4</code>",
              "ID 阻塞 + EX 插入 1 个 NOP 气泡 + 再 MEM->EX 转发",
              "<strong>1 周期</strong>"
            ],
            [
              "分支误预测 (Control Hazard)",
              "条件分支在 EX 判定错误并已预取错路径",
              "冲刷 IF/ID 指令，重定向 PC",
              "<strong>2 周期</strong>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch4_pipeline_sim.c",
          "code": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdio.h>\n\nenum Op { OP_ADD, OP_LOAD, OP_BEQ_MISPRED };\n\nstruct Insn { enum Op op; int dst; int src1; int src2; };\n\nstatic int simulate_cycles(const struct Insn *prog, size_t n, bool enable_fwd) {\n    if (n == 0) return 0;\n    int extra_stalls = 0;\n    for (size_t i = 1; i < n; i++) {\n        struct Insn cur = prog[i];\n        struct Insn prev = prog[i - 1];\n        bool dep = (prev.dst > 0) && (prev.dst == cur.src1 || prev.dst == cur.src2);\n        if (prev.op == OP_BEQ_MISPRED) {\n            extra_stalls += 2;\n        } else if (dep) {\n            if (enable_fwd) {\n                if (prev.op == OP_LOAD) extra_stalls += 1;\n            } else {\n                extra_stalls += 2;\n            }\n        }\n    }\n    return 4 + (int)n + extra_stalls;\n}\n\nint main(void) {\n    struct Insn p[] = {\n        {OP_LOAD, 1, 2, 0},\n        {OP_ADD,  3, 1, 4},\n        {OP_ADD,  5, 3, 6}\n    };\n    printf(\"no_fwd=%d fwd=%d\\n\",\n           simulate_cycles(p, 3, false),\n           simulate_cycles(p, 3, true));\n    return 0;\n}",
          "expected": "no_fwd=11 fwd=8"
        },
        {
          "type": "stepAnim",
          "id": "anim-csapp-pipe",
          "title": "五级流水线 Load-Use 气泡停顿与转发演示",
          "sub": "观察 LD r1 -> ADD r3, r1 如何在 ID 注入气泡，以及第 3 条指令如何零停顿获得转发",
          "scenarios": [
            {
              "label": "Load-Use(停1拍) + ALU转发(停0拍)",
              "codeLines": [
                "I1: LD  r1, 0(r2)   // MEM 末尾才读出 r1",
                "I2: ADD r3, r1, r4  // EX 一开始就需要 r1!",
                "I3: SUB r5, r3, r6  // EX 需要上一条刚算出的 r3"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "Cycle 3：I1(LD) 在 EX 算访存地址，I2(ADD) 在 ID 发现源操作数 r1 == I1.dst，冒险检测单元立刻触发！",
                  "states": [
                    {
                      "name": "EX",
                      "status": "active",
                      "badge": "I1 LD",
                      "value": "算地址 [r2+0]",
                      "note": "数据尚未出 D-Cache"
                    },
                    {
                      "name": "ID (stalled)",
                      "status": "err",
                      "badge": "停顿 1 拍",
                      "value": "I2 ADD 冻结",
                      "note": "PC 保持不变"
                    }
                  ]
                },
                {
                  "hl": [
                    1,
                    2
                  ],
                  "desc": "Cycle 4：I1 进入 MEM 读出 r1；EX 插入 1 个气泡（NOP）；I2 准备就绪。",
                  "states": [
                    {
                      "name": "MEM",
                      "status": "ok",
                      "badge": "I1 LD",
                      "value": "r1 周期末就绪",
                      "note": "送入 MEM/WB 旁路"
                    },
                    {
                      "name": "EX",
                      "status": "warn",
                      "badge": "BUBBLE",
                      "value": "空转 1 拍",
                      "note": "等待 MEM 完成"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "Cycle 5–6：MEM/WB 把 r1 直接转发给 EX 的 I2；紧接着 I3 直接从 EX/MEM 拿到 r3，零额外停顿！",
                  "states": [
                    {
                      "name": "Forward Path",
                      "status": "ok",
                      "badge": "MEM->EX & EX->EX",
                      "value": "r1 -> I2, r3 -> I3",
                      "note": "无需等待 WB 写回"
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
      "id": "hcl-seq-pipe",
      "title": "顺序实现（SEQ）vs 流水线吞吐",
      "lead": "流水线将时钟周期切碎至最慢一级组合延迟，大幅抬升指令吞吐率。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch4_clock.c",
          "code": "#include <stdio.h>\n\nint main(void) {\n    int stages[5] = {50, 60, 80, 90, 40};\n    int seq_period = 20, max_d = 0;\n    for (int i = 0; i < 5; i++) {\n        seq_period += stages[i];\n        if (stages[i] > max_d) max_d = stages[i];\n    }\n    int pipe_period = max_d + 20;\n    printf(\"SEQ=%dps PIPE=%dps ideal_gain=%.2fx\\n\",\n           seq_period, pipe_period, (double)seq_period / pipe_period);\n    return 0;\n}",
          "expected": "SEQ=340ps PIPE=110ps ideal_gain=3.09x"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 4 章避坑总结",
      "lead": "处理器微架构与流水线误区。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "误以为转发能消除 Load-Use 的停顿",
          "body": "<code>LD</code> 指令在 MEM 结束才出数据，下一条在 EX 初就要用，时间箭头不可倒流，因此必停 1 周期（靠指令调度插无关指令掩盖）。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "流水线深度并非越深越好",
          "body": "级数过深会拉高流水线锁存建立开销占比与分支误预测惩罚周期数。"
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
      "id": "csapp-ch4-q1",
      "type": "chooser",
      "title": "带旁路转发的必停场景",
      "desc": "在五级流水线且配备完整旁路转发时，哪种依赖仍必须产生至少 1 周期气泡？",
      "options": [
        "ADD 紧接 SUB 使用同一寄存器",
        "Load 访存读取指令紧跟一条立即使用该寄存器的算术指令（Load-Use）",
        "连续两条无依赖 ADD",
        "WB 写寄存器堆"
      ],
      "answer": 1,
      "explanation": "Load 在 MEM 末才产生数据，无法及时转发回上一拍 EX。"
    },
    {
      "id": "csapp-ch4-q2",
      "type": "chooser",
      "title": "流水线加速实质",
      "desc": "流水线化 CPU 提升性能的核心机制是？",
      "options": [
        "缩短单条指令总耗时",
        "压缩单周期时长至最慢级延迟，提升多指令并行吞吐率（Throughput）",
        "省掉寄存器",
        "减少内存容量"
      ],
      "answer": 1,
      "explanation": "多条指令在空间与时间上重叠执行，显著提升单位时间内完成的指令数。"
    },
    {
      "id": "csapp-ch4-q3",
      "type": "chooser",
      "title": "控制冒险冲刷",
      "desc": "分支预测失败发生控制冒险时，必须对已进入 IF/ID 的错误路径指令做什么？",
      "options": [
        "继续写回",
        "插入气泡（Squash/Bubble）清空控制信号防止修改架构状态",
        "转发到 EX",
        "忽略"
      ],
      "answer": 1,
      "explanation": "绝不能让错误预测路径上的投机指令改写寄存器或内存。"
    },
    {
      "id": "csapp-ch4-q4",
      "type": "chooser",
      "title": "半周期读写寄存器的作用",
      "desc": "如果寄存器堆支持前半周期写、后半周期读，主要消除哪类冲突？",
      "options": [
        "同一周期 WB 写与 ID 读同一寄存器堆的结构/跨两拍冲突",
        "Load-Use 冒险",
        "Cache Miss",
        "TLB 缺失"
      ],
      "answer": 0,
      "explanation": "WB 写入的新值可立刻在同一周期的后半段被 ID 读到。"
    },
    {
      "id": "csapp-ch4-f1",
      "type": "fill",
      "title": "空操作气泡术语",
      "desc": "Load-Use 触发时向 EX 阶段注入的空操作英文常用称呼（bubble / nop）？",
      "question": "// Load-Use stall injects 1 ___ into EX stage",
      "blanks": [
        "bubble",
        "nop",
        "NOP"
      ],
      "explanation": "CSAPP 用 stall（冻结）与 bubble（气泡 NOP）描述冒险控制。"
    },
    {
      "id": "csapp-ch4-f2",
      "type": "fill",
      "title": "旁路转发硬件机制名",
      "desc": "把计算结果直接引回 ALU 输入端免去等待 WB 的技术称作 Data ___。",
      "question": "// Data ___ / Bypassing",
      "blanks": [
        "forwarding",
        "Forwarding"
      ],
      "explanation": "Data Forwarding 直接从级间流水线寄存器拉线接回 ALU 多路选择器。"
    },
    {
      "id": "csapp-ch4-f3",
      "type": "fill",
      "title": "时钟周期决定因素",
      "desc": "流水线时钟周期由各级延迟中的哪项统计量决定（min / avg / max）？",
      "question": "clock_period = ___(stage_delays) + reg_overhead;",
      "blanks": [
        "max"
      ],
      "explanation": "木桶效应决定流水线主频上限受制于最慢一级。"
    },
    {
      "id": "csapp-ch4-c1",
      "type": "code",
      "title": "统计带旁路转发的指令流总周期数",
      "desc": "实现 <code>int count_pipe_cycles(size_t n, const int *is_load, const int *dst, const int *s1, const int *s2)</code>：在五级流水线旁路转发下，总基础周期 <code>4 + (int)n</code>，若第 <code>i-1</code> 条是 Load（<code>is_load[i-1] != 0</code>）且 <code>dst[i-1] &gt; 0</code> 等于第 <code>i</code> 条的 <code>s1[i]</code> 或 <code>s2[i]</code>，加 1 气泡。<code>n == 0</code> 返回 0。",
      "starterCode": "#include <stddef.h>\n\nint count_pipe_cycles(size_t n, const int *is_load, const int *dst, const int *s1, const int *s2) {\n    (void)n; (void)is_load; (void)dst; (void)s1; (void)s2;\n    return 0;\n}",
      "solution": "#include <stddef.h>\n\nint count_pipe_cycles(size_t n, const int *is_load, const int *dst, const int *s1, const int *s2) {\n    if (n == 0) return 0;\n    int bubbles = 0;\n    for (size_t i = 1; i < n; i++) {\n        if (is_load[i - 1] && dst[i - 1] > 0 &&\n            (dst[i - 1] == s1[i] || dst[i - 1] == s2[i])) {\n            bubbles++;\n        }\n    }\n    return 4 + (int)n + bubbles;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int l0[3]={1,0,0}, d0[3]={1,3,5}, a0[3]={2,1,3}, b0[3]={0,4,6};\n    int l1[3]={1,0,0}, d1[3]={1,5,3}, a1[3]={2,6,1}, b1[3]={0,7,4};\n    int r0 = count_pipe_cycles(3, l0, d0, a0, b0);\n    int r1 = count_pipe_cycles(3, l1, d1, a1, b1);\n    printf(\"%s:0:%d\\n\", r0 == 8 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    printf(\"%s:1:%d\\n\", r1 == 7 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    return 0;\n}",
      "testLabels": [
        "相邻 Load-Use -> 8 周期",
        "重排插空 -> 7 周期"
      ],
      "explanation": "编译器指令调度把不依赖 Load 的独立指令插入 Load Delay Slot 消除气泡。"
    },
    {
      "id": "csapp-ch4-c2",
      "type": "code",
      "title": "计算含分支误预测惩罚的有效 CPI",
      "desc": "实现 <code>double effective_cpi(double br_rate, double acc, int penalty)</code>：返回 <code>1.0 + br_rate * (1.0 - acc) * (double)penalty</code>。",
      "starterCode": "double effective_cpi(double br_rate, double acc, int penalty) {\n    (void)br_rate; (void)acc; (void)penalty;\n    return 1.0;\n}",
      "solution": "double effective_cpi(double br_rate, double acc, int penalty) {\n    return 1.0 + br_rate * (1.0 - acc) * (double)penalty;\n}",
      "harness": "#include <math.h>\n#include <stdio.h>\nint main(void) {\n    double c0 = effective_cpi(0.20, 0.95, 15);\n    double c1 = effective_cpi(0.20, 0.50, 15);\n    printf(\"%s:0:%.2f\\n\", fabs(c0 - 1.15) < 1e-6 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c0);\n    printf(\"%s:1:%.2f\\n\", fabs(c1 - 2.50) < 1e-6 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", c1);\n    return 0;\n}",
      "testLabels": [
        "95% 命中 -> CPI 1.15",
        "50% 随机分支 -> CPI 2.50"
      ],
      "explanation": "深流水线分支误预测惩罚极大，因此无分支 cmov 与高质量分支预测器至关重要。"
    }
  ]
};
