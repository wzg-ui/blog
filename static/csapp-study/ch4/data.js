window.COURSE_CHAPTER = {
  "lang": "cpp",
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
      "title": "五级流水线：数据冒险、转发（Forwarding）与 Load-Use 停顿",
      "lead": "相邻算术指令的 RAW 依赖靠 EX/MEM -> EX 旁路转发实现零停顿；但 Load 之后紧跟使用结果必须插入 1 个气泡（Bubble）！",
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
              "ID 阶段阻塞 + EX 插入 1 个 NOP 气泡 + 再走 MEM->EX 转发",
              "<strong>1 周期</strong>"
            ],
            [
              "分支误预测 (Control Hazard)",
              "条件分支方向判断在 EX 完成但预取了错误分支",
              "冲刷（Squash）IF/ID 阶段指令，重定向 PC",
              "<strong>2 周期</strong>"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch4_pipeline_sim.cpp",
          "code": "#include <iostream>\n#include <vector>\n\nenum class Op { ADD, LOAD, BEQ_MISPRED };\n\nstruct Insn { Op op; int dst; int src1; int src2; };\n\nint simulate_cycles(const std::vector<Insn>& prog, bool enable_forwarding) {\n    if (prog.empty()) return 0;\n    int extra_stalls = 0;\n    for (size_t i = 1; i < prog.size(); ++i) {\n        const auto& cur = prog[i];\n        const auto& prev = prog[i - 1];\n        bool dep_prev = (prev.dst > 0) && (prev.dst == cur.src1 || prev.dst == cur.src2);\n        if (prev.op == Op::BEQ_MISPRED) {\n            extra_stalls += 2; // 分支误预测冲刷 2 拍\n        } else if (dep_prev) {\n            if (enable_forwarding) {\n                if (prev.op == Op::LOAD) extra_stalls += 1; // 仅 Load-Use 必停 1 拍\n            } else {\n                extra_stalls += 2; // 无转发需等写回完成\n            }\n        }\n    }\n    return 4 + static_cast<int>(prog.size()) + extra_stalls;\n}\n\nint main() {\n    std::vector<Insn> p{\n        {Op::LOAD, 1, 2, 0},\n        {Op::ADD,  3, 1, 4}, // Load-Use: 转发下停 1 拍\n        {Op::ADD,  5, 3, 6}  // ALU-ALU: 转发下停 0 拍\n    };\n    std::cout << \"no_fwd=\" << simulate_cycles(p, false)\n              << \" fwd=\" << simulate_cycles(p, true) << '\\n';\n    return 0;\n}",
          "expected": "no_fwd=11 fwd=8"
        },
        {
          "type": "stepAnim",
          "id": "anim-csapp-pipe",
          "title": "五级流水线 Load-Use 气泡停顿与 EX/MEM 转发步进演示",
          "sub": "观察 LD r1 -> ADD r3, r1 如何在 ID 注入气泡，以及第 3 条指令如何零停顿获得转发",
          "scenarios": [
            {
              "label": "Load-Use (停1拍) + ALU转发 (停0拍)",
              "code": [
                "I1: LD  r1, 0(r2)   // MEM 末尾才读出 r1",
                "I2: ADD r3, r1, r4  // EX 一开始就需要 r1!",
                "I3: SUB r5, r3, r6  // EX 需要上一条 EX 刚算出的 r3"
              ],
              "steps": [
                {
                  "hl": [
                    1
                  ],
                  "desc": "Cycle 3: I1(LD) 在 EX 算访存地址，I2(ADD) 在 ID 发现源操作数 r1 == I1.dst，冒险检测单元立刻触发！",
                  "slots": [
                    {
                      "name": "EX",
                      "state": "is-active",
                      "badge": "I1 LD",
                      "val": "算地址 [r2+0]",
                      "note": "数据还没出 D-Cache"
                    },
                    {
                      "name": "ID (stalled)",
                      "state": "is-error",
                      "badge": "停顿 1 拍",
                      "val": "I2 ADD 冻结在 ID",
                      "note": "PC 保持不变"
                    }
                  ]
                },
                {
                  "hl": [
                    1,
                    2
                  ],
                  "desc": "Cycle 4: I1 进入 MEM 读出数据 r1；EX 插入 1 个气泡（bubble/NOP）；I2 准备就绪。",
                  "slots": [
                    {
                      "name": "MEM",
                      "state": "is-ok",
                      "badge": "I1 LD",
                      "val": "r1 数据在周期末就绪",
                      "note": "送入 MEM/WB 旁路"
                    },
                    {
                      "name": "EX",
                      "state": "is-mut",
                      "badge": "BUBBLE (NOP)",
                      "val": "空转 1 拍",
                      "note": "确保时间轴对齐"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "Cycle 5-6: MEM/WB 把 r1 直接转发给在 EX 阶段的 I2；紧接着 I3 在 EX 直接从 EX/MEM 拿到 I2 刚算出的 r3，零额外停顿！",
                  "slots": [
                    {
                      "name": "Forward Path",
                      "state": "is-ok",
                      "badge": "MEM->EX & EX->EX",
                      "val": "r1 -> I2, r3 -> I3",
                      "note": "无须等待 WB 写回寄存器堆"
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
      "lead": "流水线并不缩短单条指令延迟（Latency），甚至因流水线寄存器稍有增加，但它将时钟周期切碎为最慢级延迟，大幅抬升指令吞吐率（Throughput）。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch4_clock.cpp",
          "code": "#include <algorithm>\n#include <array>\n#include <iomanip>\n#include <iostream>\n\nint main() {\n    // 各组合逻辑级延迟(ps) + 流水线寄存器建立开销 20ps\n    std::array<int, 5> stages{50, 60, 80, 90, 40};\n    int seq_period = 0;\n    for (int d : stages) seq_period += d; // 320 ps\n    seq_period += 20;\n\n    int pipe_period = *std::max_element(stages.begin(), stages.end()) + 20; // 110 ps\n    double throughput_ratio = static_cast<double>(seq_period) / pipe_period;\n    std::cout << \"SEQ=\" << seq_period << \"ps PIPE=\" << pipe_period\n              << \"ps ideal_gain=\" << std::fixed << std::setprecision(2) << throughput_ratio << \"x\\n\";\n    return 0;\n}",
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
          "title": "误以为转发能解决 Load-Use 的停顿",
          "body": "<code>LD</code> 指令在 <strong>MEM 阶段结束</strong>才从缓存拿到数据，而下一条指令在 <strong>EX 阶段开始</strong>就要操作数——时间箭头不能倒流，所以无论转发路径多完善，Load-Use 仍必停 1 周期（靠编译器指令调度插独立指令填满）。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "流水线深度越多越好吗？",
          "body": "太深会导致寄存器开销占比飙升且分支误预测惩罚动辄十几拍（如奔腾 4 的 31 级流水线），现代高性能核通常折中在 14–19 级。"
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
      "id": "csapp-ch4-q1",
      "type": "chooser",
      "title": "在典型五级流水线（IF-ID-EX-MEM-WB）且已配备完整旁路转发时，哪种依赖仍必须产生至少 1 周期气泡？",
      "options": [
        "ADD 紧接 SUB 使用同一寄存器",
        "Load 访存读取指令紧跟一条立即使用该寄存器的算术指令（Load-Use）",
        "连续两条无依赖的 ADD",
        "WB 阶段同时读寄存器堆"
      ],
      "answer": 1,
      "explanation": "Load 在 MEM 末才产生数据，紧跟指令在 EX 初就需要它，时间无法倒流，必须停顿 1 拍。"
    },
    {
      "id": "csapp-ch4-q2",
      "type": "chooser",
      "title": "流水线化 CPU 提升性能的核心机制是？",
      "options": [
        "缩短了单条指令从头到尾的总耗时（Latency）",
        "压缩每个时钟周期长度至最慢阶段耗时，从而大幅提高指令吞吐率（Throughput）",
        "省去了全部寄存器",
        "把所有内存访问变成 0 周期"
      ],
      "answer": 1,
      "explanation": "由于要经历寄存器锁存开销，单条指令耗时反而略增，但多条指令重叠执行成倍提升了吞吐。"
    },
    {
      "id": "csapp-ch4-q3",
      "type": "chooser",
      "title": "当分支预测失败发生控制冒险时，必须对已经取入 IF/ID 阶段的错误路径指令执行什么操作？",
      "options": [
        "继续写回寄存器",
        "插入气泡（Bubble/Squash）清空其控制信号防止修改状态",
        "强行转发到 EX",
        "忽略错误结果"
      ],
      "answer": 1,
      "explanation": "未真正提交（Architectural state）之前绝不能让投机指令修改寄存器或内存，将其变为 NOP 冲刷掉。"
    },
    {
      "id": "csapp-ch4-q4",
      "type": "chooser",
      "title": "在硬件设计中，以下哪类冒险是「如果寄存器文件支持前半周期写、后半周期读」即可化解的？",
      "options": [
        "结构冒险（同一周期 WB 写与 ID 读同一个寄存器堆）",
        "Load-Use 冒险",
        "分支误预测",
        "Cache Miss"
      ],
      "answer": 0,
      "explanation": "双端口分半周期读写让同一拍内 WB 写入的新值能立即被 ID 读出，消除该类结构与跨两拍 RAW 冲突。"
    },
    {
      "id": "csapp-ch4-f1",
      "type": "fill",
      "title": "将流水线阶段气泡化而不改动程序状态的空操作名称",
      "code": "// Load-Use 触发时向 E 阶段注入 ____ (NOP)",
      "blanks": [
        {
          "answer": "bubble",
          "accepts": [
            "bubble",
            "气泡",
            "nop",
            "NOP"
          ]
        }
      ],
      "explanation": "CSAPP 用 stall（冻结）与 bubble（冒泡 NOP）描述流水线控制逻辑。"
    },
    {
      "id": "csapp-ch4-f2",
      "type": "fill",
      "title": "不经过写回阶段直接把 EX 计算结果路由给下一条指令的硬件路径称为",
      "code": "// Data ____ (旁路/转发)",
      "blanks": [
        {
          "answer": "forwarding",
          "accepts": [
            "forwarding",
            "bypass",
            "bypassing"
          ]
        }
      ],
      "explanation": "Data Forwarding / Bypassing 直接从流水线级间寄存器引出数据线接回 ALU 多路选择器。"
    },
    {
      "id": "csapp-ch4-f3",
      "type": "fill",
      "title": "决定流水线最高工作主频的瓶颈是各阶段组合逻辑中的",
      "code": "clock_period = ____(stage_delays) + reg_overhead;",
      "blanks": [
        {
          "answer": "max",
          "accepts": [
            "max"
          ]
        }
      ],
      "explanation": "木桶效应决定流水线时钟周期取决于最慢的那一级加上锁存建立时间。"
    },
    {
      "id": "csapp-ch4-c1",
      "type": "code",
      "title": "实现指令级调度以消除 Load-Use 气泡",
      "desc": "给定 <code>std::vector&lt;int&gt; stalls_with_forwarding(const std::vector&lt;int&gt;&amp; is_load, const std::vector&lt;int&gt;&amp; dst, const std::vector&lt;int&gt;&amp; s1, const std::vector&lt;int&gt;&amp; s2)</code>，但本题简化为计算包含旁路转发与指令重排前某段指令流的总执行周期数：已知每条指令理想 1 拍（总基础 <code>4 + N</code> 拍），若第 <code>i-1</code> 条是 Load (<code>is_load[i-1]==1</code>) 且 <code>dst[i-1] &gt; 0</code> 等于第 <code>i</code> 条的 <code>s1[i]</code> 或 <code>s2[i]</code>，加 1 个气泡周期。返回总周期数。",
      "starterCode": "#include <vector>\n\nint count_pipe_cycles(const std::vector<int>& is_load,\n                      const std::vector<int>& dst,\n                      const std::vector<int>& s1,\n                      const std::vector<int>& s2) {\n    return 0;\n}",
      "solution": "#include <vector>\n\nint count_pipe_cycles(const std::vector<int>& is_load,\n                      const std::vector<int>& dst,\n                      const std::vector<int>& s1,\n                      const std::vector<int>& s2) {\n    int n = static_cast<int>(dst.size());\n    if (n == 0) return 0;\n    int bubbles = 0;\n    for (int i = 1; i < n; ++i) {\n        if (is_load[i - 1] && dst[i - 1] > 0 &&\n            (dst[i - 1] == s1[i] || dst[i - 1] == s2[i])) {\n            ++bubbles;\n        }\n    }\n    return 4 + n + bubbles;\n}",
      "harness": "#include <iostream>\nint main() {\n    int r0 = count_pipe_cycles({1,0,0}, {1,3,5}, {2,1,3}, {0,4,6}); // Load-Use(1) -> 4+3+1=8\n    int r1 = count_pipe_cycles({1,0,0}, {1,5,3}, {2,6,1}, {0,7,4}); // 重排后无相邻 Load-Use -> 4+3+0=7\n    std::cout << (r0 == 8 ? \"@@CASE_PASS:0:8\" : \"@@CASE_FAIL:0:8|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 7 ? \"@@CASE_PASS:1:7\" : \"@@CASE_FAIL:1:7|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "相邻 Load-Use -> 8 周期",
        "插空重排后 -> 7 周期"
      ],
      "explanation": "编译器指令调度把不依赖 Load 结果的指令挪到中间填补 Load Delay Slot，白白省下 1 周期。"
    },
    {
      "id": "csapp-ch4-c2",
      "type": "code",
      "title": "计算考虑分支误预测惩罚后的真实 CPI",
      "desc": "给定指令流中非分支占比 <code>(1 - br_rate)</code>（基础 CPI=1.0），分支指令占比 <code>br_rate</code>、分支预测准确率 <code>acc</code>、误预测冲刷惩罚周期 <code>penalty</code>，实现 <code>double effective_cpi(double br_rate, double acc, int penalty)</code>：返回 <code>1.0 + br_rate * (1.0 - acc) * penalty</code>。",
      "starterCode": "double effective_cpi(double br_rate, double acc, int penalty) {\n    return 1.0;\n}",
      "solution": "double effective_cpi(double br_rate, double acc, int penalty) {\n    return 1.0 + br_rate * (1.0 - acc) * static_cast<double>(penalty);\n}",
      "harness": "#include <cmath>\n#include <iostream>\nint main() {\n    double c0 = effective_cpi(0.20, 0.95, 15); // 1 + 0.2*0.05*15 = 1.15\n    double c1 = effective_cpi(0.20, 0.50, 15); // 1 + 0.2*0.5*15 = 2.50\n    std::cout << (std::fabs(c0 - 1.15) < 1e-6 ? \"@@CASE_PASS:0:1.15\" : \"@@CASE_FAIL:0:1.15|\" + std::to_string(c0)) << \"\\n\";\n    std::cout << (std::fabs(c1 - 2.50) < 1e-6 ? \"@@CASE_PASS:1:2.50\" : \"@@CASE_FAIL:1:2.50|\" + std::to_string(c1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "95% 预测命中 -> CPI 1.15",
        "50% 随机分支 -> CPI 2.50"
      ],
      "explanation": "即使误预测率仅从 5% 升到 50%，深流水线的有效 CPI 会瞬间恶化 2 倍以上，这正是要学习分支预测与无分支优化的原因。"
    }
  ]
};
