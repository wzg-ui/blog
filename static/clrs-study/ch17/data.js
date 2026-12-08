window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch17",
  "chapterNum": "CLRS · 第 17 章",
  "title": "摊还分析（聚合/核算法/势能法与动态表）",
  "prev": {
    "dir": "ch16",
    "label": "第 16 章 · 贪心算法与哈夫曼编码"
  },
  "next": {
    "dir": "ch18",
    "label": "第 18 章 · B 树（Part V）"
  },
  "sections": [
    {
      "id": "potential-dynamic-table",
      "title": "势能法 Φ(D_i) 与动态表（1/4 缩容阈值的奥秘）",
      "lead": "若刚倍增扩容到满半时（α = 1/2）立刻因删一个元素就减半缩容，紧接着插删交替会在临界点来回 O(n) 震荡！因此缩容阈值必须推迟到 α = 1/4 触发才将容量减半（恢复至 α = 1/2），势能瞬间释放完！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch17_dynamic_table.cpp",
          "code": "#include <iostream>\n#include <vector>\n\nstruct DynamicTableSim {\n    size_t sz{0}, cap{1};\n    long long total_ops_cost{0}; // 每插入记 1（遇到倍增/缩容拷贝额外累加迁移次数）\n\n    void push() {\n        if (sz == cap) {\n            total_ops_cost += static_cast<long long>(sz); // 迁移旧数据\n            cap *= 2;\n        }\n        ++sz;\n        total_ops_cost += 1;\n    }\n\n    void pop() {\n        if (sz == 0) return;\n        --sz;\n        total_ops_cost += 1;\n        // 关键：仅当装载率 <= 1/4 且 cap > 1 时才折半缩容！\n        if (cap > 1 && sz * 4 <= cap) {\n            total_ops_cost += static_cast<long long>(sz);\n            cap /= 2;\n        }\n    }\n};\n\nint main() {\n    DynamicTableSim dt;\n    for (int i = 0; i < 100; ++i) dt.push();\n    for (int i = 0; i < 80; ++i) dt.pop();\n    std::cout << \"sz=\" << dt.sz << \" cap=\" << dt.cap << \" total_cost=\" << dt.total_ops_cost << '\\n';\n    return 0;\n}",
          "expected": "sz=20 cap=64 total_cost=339"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 17 章避坑总结",
      "lead": "摊还分析概念混淆与动态扩容灾难。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "动态表装载率一跌破 1/2 就立刻缩容触发 O(n²) 抖动",
          "body": "如果在 <code>cap = 16, n = 8</code> 时加一个进 9 再删一个回 8，反复触发 16 <-> 32 搬迁。推迟到 <code>n == cap / 4</code> 时缩半，使扩容与缩容之间至少隔离 <code>n/2</code> 步操作。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "混淆「平均情况分析（概率期望）」与「摊还分析（最坏确定性保障）」",
          "body": "摊还分析没有任何概率或随机假设！即使对手蓄意构造最坏操作序列，连续 M 次操作总和依然绝对死守在 <code>M × O(1)</code> 以内。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线编译判题编程题，全部通过即掌握本章 CLRS 核心算法与证明。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "clrs-ch17-q1",
      "type": "chooser",
      "title": "二进制计数器从 0 连续递增到 n，尽管单次 INCREMENT 最多可能翻转 Θ(lg n) 个比特位，但 n 次总翻转位次严格为？",
      "options": [
        "Θ(n lg n)",
        "< 2n（即摊还每次仅为 O(1)）",
        "Θ(lg² n)",
        "Θ(n²)"
      ],
      "answer": 1,
      "explanation": "第 0 位翻 n 次，第 1 位翻 n/2 次，第 2 位翻 n/4 次……几何级数求和 < 2n。"
    },
    {
      "id": "clrs-ch17-q2",
      "type": "chooser",
      "title": "动态数组如果在满时扩容为 2 倍（α=1 -> α=1/2），那在删减元素时必须等装载率降到多少再折半缩容才能维持每次操作 O(1) 摊还代价？",
      "options": [
        "α < 1/2",
        "α <= 1/4（缩容后正好回到 α = 1/2，势能函数归零！）",
        "α <= 1/3",
        "永不缩容才是 O(1)"
      ],
      "answer": 1,
      "explanation": "CSAPP/CLRS 17.4 用势能函数 Φ = |2·num - size|（当 α < 1/2 时为 size/2 - num）严格证明：只有 α <= 1/4 才具备足够攒下的势能支付搬迁费用。"
    },
    {
      "id": "clrs-ch17-q3",
      "type": "chooser",
      "title": "设势能函数满足对一切操作 i 有 `Φ(D_i) >= Φ(D_0)`，且单步摊还代价 c_i_hat = c_i + Φ(D_i) - Φ(D_{i-1})，那么前 n 步真实代价总和与摊还总和的关系是？",
      "options": [
        "真实总和可能远大于摊还总和",
        "真实总和 <= 摊还总和（因为 Φ(D_n) - Φ(D_0) >= 0，望远镜相消导出可靠上界）",
        "两者总相等",
        "无关"
      ],
      "answer": 1,
      "explanation": "∑ c_i = (∑ c_i_hat) - (Φ(D_n) - Φ(D_0)) <= ∑ c_i_hat，这是势能法成立的核心不等式。"
    },
    {
      "id": "clrs-ch17-q4",
      "type": "chooser",
      "title": "假设动态数组不用「倍增（×2）」扩容，而是每次满时固定只增加常数 +10 个容量，则连续插入 n 个元素的总耗时将恶化为？",
      "options": [
        "仍是 O(n)",
        "O(n lg n)",
        "Θ(n²)",
        "O(sqrt(n))"
      ],
      "answer": 2,
      "explanation": "搬迁次数变为 10 + 20 + 30 + ... + n = Θ(n²)，必须按大于 1 的常数倍率（如 1.5x 或 2x）扩容才能保住 O(1) 摊还。"
    },
    {
      "id": "clrs-ch17-f1",
      "type": "fill",
      "title": "在势能法证明第 i 步摊还代价公式中：ĉ_i = c_i + Φ(D_i) - Φ(____)",
      "code": "// Amortized cost = actual + Phi(D_i) - Phi(____)",
      "blanks": [
        {
          "answer": "D_{i-1}",
          "accepts": [
            "D_{i-1}",
            "D_i-1",
            "D[i-1]"
          ]
        }
      ],
      "explanation": "新势能减去旧势能即为势能变化量 ΔΦ。"
    },
    {
      "id": "clrs-ch17-f2",
      "type": "fill",
      "title": "将数组每次扩容固定 +c 改为乘以因子 ____ (> 1，如 2 或 1.5) 是动态表保持 O(1) 摊还的前提",
      "code": "// Geometric growth factor > ____",
      "blanks": [
        {
          "answer": "1",
          "accepts": [
            "1"
          ]
        }
      ],
      "explanation": "任何公比 r > 1 的几何级数迁移代价之和均为末项的 O(1) 倍。"
    },
    {
      "id": "clrs-ch17-f3",
      "type": "fill",
      "title": "如果动态表只用倍增（x2）而不缩容，单步 INSERT 势能函数在 α >= 1/2 区间可定义为 2 * num - ____",
      "code": "// Potential for insert-only doubling table: Phi = 2 * num - ____",
      "blanks": [
        {
          "answer": "size",
          "accepts": [
            "size",
            "cap",
            "capacity"
          ]
        }
      ],
      "explanation": "在刚扩容完时 num = size/2 故 Φ=0；快满时 num = size 故 Φ=size，恰好够一次性搬迁！"
    },
    {
      "id": "clrs-ch17-c1",
      "type": "code",
      "title": "模拟二进制计数器 0 -> n 累计总比特翻转次数",
      "desc": "实现 <code>long long count_bit_flips(unsigned int n)</code>：模拟对一个无符号整数从 0 开始执行 <code>n</code> 次加 1（从低位向高位遇 1 变 0 继续进位，遇到第一个 0 变 1 停止），统计累计共翻转了多少比特位（例如 0->1 翻1位，1->2(01->10)翻2位，2->3(10->11)翻1位，0->3 共 4 位）。",
      "starterCode": "long long count_bit_flips(unsigned int n) {\n    return 0;\n}",
      "solution": "long long count_bit_flips(unsigned int n) {\n    unsigned int cur = 0;\n    long long flips = 0;\n    for (unsigned int step = 0; step < n; ++step) {\n        unsigned int bit = 0;\n        while ((cur >> bit) & 1u) {\n            cur &= ~(1u << bit);\n            ++flips;\n            ++bit;\n        }\n        cur |= (1u << bit);\n        ++flips;\n    }\n    return flips;\n}",
      "harness": "#include <iostream>\nint main() {\n    long long f0 = count_bit_flips(8);  // floor(8/1)+floor(8/2)+floor(8/4)+floor(8/8) = 8+4+2+1 = 15\n    long long f1 = count_bit_flips(16); // 16+8+4+2+1 = 31\n    std::cout << (f0 == 15 ? \"@@CASE_PASS:0:15\" : \"@@CASE_FAIL:0:15|\" + std::to_string(f0)) << \"\\n\";\n    std::cout << (f1 == 31 ? \"@@CASE_PASS:1:31\" : \"@@CASE_FAIL:1:31|\" + std::to_string(f1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "n=8 精确总翻转 15 (< 2*8)",
        "n=16 精确总翻转 31 (< 2*16)"
      ],
      "explanation": "通过模拟验证 CLRS 17.1 核心结论：∑_{k=0..} floor(n / 2^k) < 2n。"
    },
    {
      "id": "clrs-ch17-c2",
      "type": "code",
      "title": "对比：在 1/2 立即缩容（震荡）vs 1/4 延迟缩容的搬迁总代价",
      "desc": "给定混合操作流 <code>ops</code>（1 为 push，-1 为 pop；假设每次 push/pop 仅关注元素迁移成本，每触发扩容或缩容拷贝 <code>sz</code> 个元素计 <code>sz</code> 次搬迁），实现 <code>long long measure_migration_cost(const std::vector&lt;int&gt;&amp; ops, bool smart_quarter_shrink)</code>：初始 <code>cap = 1, sz = 0</code>。push 满时翻倍（加旧 sz 搬迁成本后 sz++）；pop 时先 <code>--sz</code>，当 <code>cap &gt; 1</code> 时，若 <code>smart_quarter_shrink</code> 为真则 <code>sz * 4 &lt;= cap</code> 才折半缩容，否则 <code>sz * 2 &lt;= cap</code> 就折半缩容，记录累计搬迁成本并返回。",
      "starterCode": "#include <vector>\n\nlong long measure_migration_cost(const std::vector<int>& ops, bool smart_quarter_shrink) {\n    return 0;\n}",
      "solution": "#include <vector>\n\nlong long measure_migration_cost(const std::vector<int>& ops, bool smart_quarter_shrink) {\n    size_t sz = 0, cap = 1;\n    long long mig = 0;\n    for (int op : ops) {\n        if (op == 1) {\n            if (sz == cap) {\n                mig += static_cast<long long>(sz);\n                cap *= 2;\n            }\n            ++sz;\n        } else if (sz > 0) {\n            --sz;\n            if (cap > 1) {\n                bool need = smart_quarter_shrink ? (sz * 4 <= cap) : (sz * 2 <= cap);\n                if (need) {\n                    mig += static_cast<long long>(sz);\n                    cap /= 2;\n                }\n            }\n        }\n    }\n    return mig;\n}",
      "harness": "#include <iostream>\nint main() {\n    // 先 push 16 次满，再 push 1 进 cap=32(sz=17)，pop 1 回 16 (如果1/2就缩容并反复push/pop在16..17震荡！)\n    std::vector<int> ops(16, 1);\n    for (int k = 0; k < 20; ++k) { ops.push_back(1); ops.push_back(-1); }\n    long long naive = measure_migration_cost(ops, false);\n    long long smart = measure_migration_cost(ops, true);\n    std::cout << (naive > 600 && smart < 40 ? \"@@CASE_PASS:0:thrash_vs_O1\" : \"@@CASE_FAIL:0:thrash|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "在临界点来回 push/pop：1/2缩容抖动(>600) vs 1/4缩容(仅31)"
      ],
      "explanation": "真实实验对比直观印证了为什么动态表宁愿短暂占用一点闲置内存也绝不在 1/2 处立即缩容。"
    }
  ]
};
