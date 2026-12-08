window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch16",
  "chapterNum": "CLRS · 第 16 章",
  "title": "贪心算法（交换论证与哈夫曼前缀编码）",
  "prev": {
    "dir": "ch15",
    "label": "第 15 章 · 动态规划"
  },
  "next": {
    "dir": "ch17",
    "label": "第 17 章 · 摊还分析与动态表"
  },
  "sections": [
    {
      "id": "greedy-huffman",
      "title": "活动选择（按结束时间）与哈夫曼树带权路径 WPL",
      "lead": "两个频率最低的字符必然存在某棵最优前缀树中位于最深处并互为兄弟叶子！每次用最小堆合并两最小节点，总合并代价恰好等于整棵树的平均编码总比特数 ∑ f_c · depth(c)。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch16_huffman_wpl.cpp",
          "code": "#include <functional>\n#include <iostream>\n#include <queue>\n#include <vector>\n\n// 计算哈夫曼编码的最小加权外部路径长度（总编码比特数）\nlong long huffman_total_bits(const std::vector<long long>& freqs) {\n    if (freqs.size() <= 1) return freqs.empty() ? 0 : freqs[0];\n    std::priority_queue<long long, std::vector<long long>, std::greater<long long>> pq(freqs.begin(), freqs.end());\n    long long total_bits = 0;\n    while (pq.size() > 1) {\n        long long x = pq.top(); pq.pop();\n        long long y = pq.top(); pq.pop();\n        long long merged = x + y;\n        total_bits += merged;\n        pq.push(merged);\n    }\n    return total_bits;\n}\n\nint main() {\n    // CLRS 图 16-5 经典字母频次（单位千）：a:45, b:13, c:12, d:16, e:9, f:5 -> WPL = 224\n    std::cout << \"CLRS_WPL=\" << huffman_total_bits({45, 13, 12, 16, 9, 5}) << '\\n';\n    return 0;\n}",
          "expected": "CLRS_WPL=224"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 16 章避坑总结",
      "lead": "最容易翻车的「伪贪心」问题。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "按「价值密度 v/w」贪心求解 0-1 背包是错的！",
          "body": "CLRS 图 16-2 反例：背包容量 50，物品 (w=10,v=60), (20,100), (30,120)。贪心先选前两个得 160 后塞不下第三个；真最优解选后两个得 <strong>220</strong>。因为 0-1 背包不可分割，留下的空隙无法线性补齐。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "活动选择按「开始最早」或「持续时间最短」排序同样都能构造出反例！",
          "body": "唯有按<strong>结束时间 f_i 升序</strong>选择相容活动才在剩余时间上留出最大弹性，满足贪心选择性质。"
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
      "id": "clrs-ch16-q1",
      "type": "chooser",
      "title": "在单资源区间调度（活动选择最大化相容个数）问题中，唯一正确的贪心排序依据是？",
      "options": [
        "按开始时间升序",
        "按持续时间从短到长",
        "按结束时间最早（finish_time 升序）",
        "按开始时间降序"
      ],
      "answer": 2,
      "explanation": "最早结束给后续剩余的 [f_k, ∞) 资源空间是任何候选者的真超集，通过交换论证立即可证最优。"
    },
    {
      "id": "clrs-ch16-q2",
      "type": "chooser",
      "title": "哈夫曼编码生成的码字集合一定是「前缀码」（Prefix Code），这意味着？",
      "options": [
        "每个码字长度必须相等",
        "没有任何一个字符的编码是另一个字符编码的真前缀（对应所有字符都在叶子节点），因此解码无二义性",
        "编码必须全从 0 开始",
        "只能用于英文"
      ],
      "answer": 1,
      "explanation": "前缀码无需分隔符就能唯一、线性从左向右无回溯解码。"
    },
    {
      "id": "clrs-ch16-q3",
      "type": "chooser",
      "title": "关于「0-1 背包」和「分数背包（可切分物品）」，贪心法按性价比排序？",
      "options": [
        "对两者都全局最优",
        "仅对分数背包全局最优；对 0-1 背包可能错过最优解（须 DP）",
        "仅对 0-1 背包最优",
        "对两者都不对"
      ],
      "answer": 1,
      "explanation": "分数背包总能把背包容量 100% 装满，0-1 背包装不满时会产生容量浪费。"
    },
    {
      "id": "clrs-ch16-q4",
      "type": "chooser",
      "title": "如果要对已经排好频率顺序的一组字符构造哈夫曼树，CLRS 练习 16.3-6 给出使用什么结构能把复杂度从 O(n lg n) 降到线性 O(n)？",
      "options": [
        "红黑树",
        "两个 FIFO 队列（Q1 放已排序原始叶子，Q2 放不断合并出的内部节点，每次从两队队首共4候选里挑2个最小）",
        "哈希表",
        "邻接矩阵"
      ],
      "answer": 1,
      "explanation": "新合并出的节点频率单调递增入 Q2，因此省去了优先队列堆调整的 O(lg n) 系数，总体纯线性 O(n)！"
    },
    {
      "id": "clrs-ch16-f1",
      "type": "fill",
      "title": "利用两个队列（原始排好序队列 + 合并节点队列）在已知有序频率下建哈夫曼树的时间复杂度是 Θ(____)",
      "code": "// Two-queue Huffman build from sorted freqs: Θ(____)",
      "blanks": [
        {
          "answer": "n",
          "accepts": [
            "n"
          ]
        }
      ],
      "explanation": "每个内部节点入队 Q2 和出队各 1 次，O(n)。"
    },
    {
      "id": "clrs-ch16-f2",
      "type": "fill",
      "title": "证明一个贪心策略正确的标准方法：把任一假想更优解里的某个选择与贪心选择互换而不使目标变差，称为 ____ 论证",
      "code": "// Standard proof technique for greedy optimality: ____ argument",
      "blanks": [
        {
          "answer": "交换",
          "accepts": [
            "交换",
            "exchange",
            "Exchange",
            "剪贴"
          ]
        }
      ],
      "explanation": "CLRS 定理 16.1 与 引理 16.2（哈夫曼）全部依托交换论证完成。"
    },
    {
      "id": "clrs-ch16-f3",
      "type": "fill",
      "title": "哈夫曼二叉树中除了根外，每个非叶内部节点都恰好拥有 ____ 个子节点（满二叉树）",
      "code": "// Full binary tree: every non-leaf has exactly ____ children",
      "blanks": [
        {
          "answer": "2",
          "accepts": [
            "2"
          ]
        }
      ],
      "explanation": "若某内部节点只有 1 个孩子，把它删去用孩子顶替能立即缩短所有后代编码 1 位，绝非最优。"
    },
    {
      "id": "clrs-ch16-c1",
      "type": "code",
      "title": "实现区间活动选择（最多可安排互不重叠活动数）",
      "desc": "给定活动集合 <code>struct Act { int s, f; };</code>（区间按左闭右开 <code>[s, f)</code> 语义，即前一个在 <code>t</code> 结束、下一个可在 <code>t</code> 开始）。实现 <code>int max_compatible_activities(std::vector&lt;Act&gt; acts)</code>：返回互不相容活动的最大数量（若 <code>f</code> 相同顺序无所谓）。",
      "starterCode": "#include <vector>\n\nstruct Act { int s, f; };\n\nint max_compatible_activities(std::vector<Act> acts) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nstruct Act { int s, f; };\n\nint max_compatible_activities(std::vector<Act> acts) {\n    if (acts.empty()) return 0;\n    std::sort(acts.begin(), acts.end(), [](const Act& a, const Act& b) {\n        return a.f < b.f;\n    });\n    int cnt = 1, last_f = acts[0].f;\n    for (size_t i = 1; i < acts.size(); ++i) {\n        if (acts[i].s >= last_f) {\n            ++cnt;\n            last_f = acts[i].f;\n        }\n    }\n    return cnt;\n}",
      "harness": "#include <iostream>\nint main() {\n    int r0 = max_compatible_activities({{1,4},{3,5},{0,6},{5,7},{3,9},{5,9},{6,10},{8,11},{8,12},{2,14},{12,16}});\n    int r1 = max_compatible_activities({});\n    std::cout << (r0 == 4 ? \"@@CASE_PASS:0:4\" : \"@@CASE_FAIL:0:4|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 0 ? \"@@CASE_PASS:1:0\" : \"@@CASE_FAIL:1:0|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 表 16-1 标准 11 项活动样例 -> 4",
        "空集合 -> 0"
      ],
      "explanation": "标准 CLRS 图 16-1 示例验证：可选出 (1,4)->(5,7)->(8,11)->(12,16) 共 4 项。"
    },
    {
      "id": "clrs-ch16-c2",
      "type": "code",
      "title": "实现 CLRS 16.3-6：已知升序频次的 O(n) 双队列哈夫曼树 WPL 计算",
      "desc": "给定已<strong>升序排列</strong>的非负频次数组 <code>sorted_freqs</code>（长度 >= 2），禁止使用优先队列 / 堆，仅使用两个 <code>std::queue&lt;long long&gt;</code> 在严格 <code>O(n)</code> 时间内计算哈夫曼最小加权外部路径长 <code>WPL</code>。实现 <code>long long fast_sorted_huffman(const std::vector&lt;long long&gt;&amp; sorted_freqs)</code>。",
      "starterCode": "#include <queue>\n#include <vector>\n\nlong long fast_sorted_huffman(const std::vector<long long>& sorted_freqs) {\n    return 0;\n}",
      "solution": "#include <limits>\n#include <queue>\n#include <vector>\n\nlong long fast_sorted_huffman(const std::vector<long long>& sorted_freqs) {\n    if (sorted_freqs.size() <= 1) return sorted_freqs.empty() ? 0 : sorted_freqs[0];\n    std::queue<long long> q1, q2;\n    for (long long x : sorted_freqs) q1.push(x);\n    auto pop_min = [&]() -> long long {\n        long long v1 = q1.empty() ? std::numeric_limits<long long>::max() : q1.front();\n        long long v2 = q2.empty() ? std::numeric_limits<long long>::max() : q2.front();\n        if (v1 <= v2) { q1.pop(); return v1; }\n        q2.pop(); return v2;\n    };\n    long long wpl = 0;\n    while (q1.size() + q2.size() > 1) {\n        long long x = pop_min();\n        long long y = pop_min();\n        long long sum = x + y;\n        wpl += sum;\n        q2.push(sum);\n    }\n    return wpl;\n}",
      "harness": "#include <iostream>\nint main() {\n    long long r0 = fast_sorted_huffman({5, 9, 12, 13, 16, 45}); // 224\n    long long r1 = fast_sorted_huffman({1, 2, 3, 4, 5});        // 3+3=6, 4+5=9, 6+9=15 -> 33? wait: 1+2=3(q2), next min 3,3->6, next 4,5->9, 6+9=15 -> 3+6+9+15 = 33\n    std::cout << (r0 == 224 ? \"@@CASE_PASS:0:224\" : \"@@CASE_FAIL:0:224|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 33 ? \"@@CASE_PASS:1:33\" : \"@@CASE_FAIL:1:33|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "有序频次 O(n) 双队列 -> 224",
        "{1,2,3,4,5} -> 33"
      ],
      "explanation": "因为 q2 的合并输出严格递增，q1 和 q2 队首永远涵盖全集最小的两个可用节点。"
    }
  ]
};
