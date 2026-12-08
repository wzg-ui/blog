window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch5",
  "chapterNum": "CLRS · 第 5 章",
  "title": "概率分析和随机算法",
  "prev": {
    "dir": "ch4",
    "label": "第 4 章 · 分治策略与主定理"
  },
  "next": {
    "dir": "ch6",
    "label": "第 6 章 · 堆排序（Part II）"
  },
  "sections": [
    {
      "id": "indicator-fisher-yates",
      "title": "指示器随机变量与 Fisher-Yates 原地均匀排列",
      "lead": "对所有 i ∈ [0, n-1]，将 a[i] 与随机索引 j ∈ [i, n-1] 交换，每种排列恰好以精确概率 1/n! 生成。",
      "blocks": [
        {
          "type": "p",
          "html": "为什么切忌把随机范围写成 <code>j ∈ [0, n-1]</code> 而不是 <code>[i, n-1]</code>？因为前者一共产生 <code>nⁿ</code> 条分支路径，而 <code>nⁿ</code> 不能被 <code>n!</code> 整除（如 n=3 时 27 无法被 6 整除），必然产生不均匀偏斜！"
        },
        {
          "type": "code",
          "name": "clrs_ch5_randomize_in_place.cpp",
          "code": "#include <algorithm>\n#include <array>\n#include <cstdint>\n#include <iostream>\n#include <random>\n#include <vector>\n\nvoid randomize_in_place(std::vector<int>& a, std::mt19937& rng) {\n    for (size_t i = 0; i < a.size(); ++i) {\n        std::uniform_int_distribution<size_t> dist(i, a.size() - 1);\n        std::swap(a[i], a[dist(rng)]);\n    }\n}\n\nint main() {\n    std::mt19937 rng(42);\n    // 验证 n=3 的 6 种全排列在 60000 次运行中接近均匀 10000 次\n    std::array<int, 6> counts{};\n    for (int t = 0; t < 60000; ++t) {\n        std::vector<int> a{0, 1, 2};\n        randomize_in_place(a, rng);\n        int code = a[0] * 100 + a[1] * 10 + a[2];\n        int bucket = (code==12)?0:(code==21)?1:(code==102)?2:(code==120)?3:(code==201)?4:5;\n        ++counts[bucket];\n    }\n    bool balanced = true;\n    for (int c : counts) if (c < 9500 || c > 10500) balanced = false;\n    std::cout << \"uniform_within_5pct=\" << balanced << '\\n';\n    return 0;\n}",
          "expected": "uniform_within_5pct=1"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 5 章避坑总结",
      "lead": "随机化编程三大隐患。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "用 rand() % N 和全区间 [0, n-1] 交换做出有偏洗牌",
          "body": "既引入了取模偏差，又破坏了 <code>n!</code> 均匀分布。现代 C++ 必须使用 <code>std::shuffle</code> 或配合 <code>std::uniform_int_distribution(i, n - 1)</code> 的 Fisher-Yates。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "在随机变量不独立时照样可套用「期望的线性性」E[X+Y]=E[X]+E[Y]！",
          "body": "这是指示器随机变量最强大的性质：<strong>期望线性性不要求随机变量相互独立</strong>（仅方差才需要独立性）。"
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
      "id": "clrs-ch5-q1",
      "type": "chooser",
      "title": "在雇佣问题中，若面试官按完全均匀随机次序面试 n 名应聘者，期望雇佣次数为？",
      "options": [
        "Θ(n)",
        "ln n + O(1)（约为调和级数 H_n）",
        "Θ(sqrt(n))",
        "O(1)"
      ],
      "answer": 1,
      "explanation": "第 i 位应聘者比前 i-1 人都优秀的概率是 1/i，由期望线性性 E[X] = ∑_{i=1..n} 1/i = H_n ≈ ln n。"
    },
    {
      "id": "clrs-ch5-q2",
      "type": "chooser",
      "title": "假设 n=3 时，有人错误地把洗牌写成循环 i=0..2 每次把 a[i] 与全范围 random(0, 2) 交换，生成的 27 条等概率分支为何不均匀？",
      "options": [
        "27 次太少",
        "27 不能被 3! = 6 整除，必定某些排列出现 4 次、某些出现 5 次，偏离 1/6",
        "会出现越界",
        "它会均匀"
      ],
      "answer": 1,
      "explanation": "CLRS 习题 5.3-3：n^n 在 n>=3 时不可能被 n! 整除（n! 含质因子但末尾必然缺某些整除性质或鸽巢原理）。"
    },
    {
      "id": "clrs-ch5-q3",
      "type": "chooser",
      "title": "给定全长度为 n 的随机排列数组 A，期望的逆序对数目（CLRS 习题 5.2-5）是？",
      "options": [
        "n/2",
        "n(n - 1) / 4",
        "n lg n",
        "n²"
      ],
      "answer": 1,
      "explanation": "共有 C(n, 2) 对下标，每对出现逆序概率为 1/2，由期望线性性（不需独立性！）得 n(n-1)/4。"
    },
    {
      "id": "clrs-ch5-q4",
      "type": "chooser",
      "title": "在线收集到一定数量不放回随机样本时，经典的「生日悖论」告诉我们要以 >= 50% 概率在一年 365 天里出现生日碰撞只需大约？",
      "options": [
        "183 人",
        "23 人（Θ(sqrt(n)) 量级）",
        "365 人",
        "50 人"
      ],
      "answer": 1,
      "explanation": "期望碰撞对数 C(k,2)/365 >= 1 在 k ≈ 1.18 * sqrt(365) ≈ 23 时即跨越半数门槛（哈希碰撞分析根基）。"
    },
    {
      "id": "clrs-ch5-f1",
      "type": "fill",
      "title": "期望的线性性质 E[∑ X_i] = ∑ E[X_i] 对各随机变量是否需要「相互独立」？填 需要 或 不需要",
      "code": "// Linearity of expectation: independence is ____",
      "blanks": [
        {
          "answer": "不需要",
          "accepts": [
            "不需要",
            "不用",
            "not required",
            "no"
          ]
        }
      ],
      "explanation": "永远成立的期望线性性让大量看似缠绕的随机算法分析迎刃而解。"
    },
    {
      "id": "clrs-ch5-f2",
      "type": "fill",
      "title": "Fisher-Yates 原地洗牌第 i 步抽样目标下标的有效闭合区间为 [____, n-1]",
      "code": "std::uniform_int_distribution<size_t> dist(____, n - 1);",
      "blanks": [
        {
          "answer": "i",
          "accepts": [
            "i"
          ]
        }
      ],
      "explanation": "只从未归位的尾部 [i, n-1] 中等概率抽 1 个放到 i 位。"
    },
    {
      "id": "clrs-ch5-f3",
      "type": "fill",
      "title": "一个值在 0/1 间取、期望就等于其事件发生概率的离散变量称为 ____ 随机变量",
      "code": "// ____ Random Variable",
      "blanks": [
        {
          "answer": "指示器",
          "accepts": [
            "指示器",
            "Indicator",
            "indicator"
          ]
        }
      ],
      "explanation": "E[I{A}] = Pr{A} 是衔接概率与期望累加的核心桥梁。"
    },
    {
      "id": "clrs-ch5-c1",
      "type": "code",
      "title": "实现 CLRS 在线雇佣问题（第 5.4.4 节）最佳停时策略：k = n/e 跳过前缀",
      "desc": "CLRS 第 5.4.4 节秘书/最佳应聘者问题：给定一串评分互异的候选人分数数组 <code>scores</code>，先只观察前 <code>k = scores.size() / 2.71828...</code>（或者按传入参数 <code>int k</code>）名不雇佣只记最高分 <code>best_seen</code>；随后从下标 <code>k</code> 起遇到第一个分数 <code>&gt; best_seen</code> 就立即雇佣并返回其下标；若直到最后无人超过则返回 <code>scores.size() - 1</code>。实现 <code>int online_hire(const std::vector&lt;int&gt;&amp; scores, int k)</code>。",
      "starterCode": "#include <vector>\n\nint online_hire(const std::vector<int>& scores, int k) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <limits>\n#include <vector>\n\nint online_hire(const std::vector<int>& scores, int k) {\n    int n = static_cast<int>(scores.size());\n    int best = std::numeric_limits<int>::min();\n    for (int i = 0; i < k && i < n; ++i) best = std::max(best, scores[i]);\n    for (int i = k; i < n; ++i) {\n        if (scores[i] > best) return i;\n    }\n    return n - 1;\n}",
      "harness": "#include <iostream>\nint main() {\n    int idx0 = online_hire({10, 40, 20, 50, 30}, 2); // 前2最大40，遇50(idx=3)雇佣\n    int idx1 = online_hire({90, 20, 30, 40}, 2);     // 无人超过90，返回末尾3\n    std::cout << (idx0 == 3 ? \"@@CASE_PASS:0:3\" : \"@@CASE_FAIL:0:3|\" + std::to_string(idx0)) << \"\\n\";\n    std::cout << (idx1 == 3 ? \"@@CASE_PASS:1:3\" : \"@@CASE_FAIL:1:3|\" + std::to_string(idx1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "前 k 观测后选中第一个破纪录者 idx=3",
        "无破纪录返回最后一人"
      ],
      "explanation": "取 k = n/e 时选出真正全局第一名的概率下界恒 >= 1/e ≈ 36.8%！"
    },
    {
      "id": "clrs-ch5-c2",
      "type": "code",
      "title": "实现蓄水池抽样算法（未知流长度等概率抽取 1 个元素）",
      "desc": "在未知数据流总长的情况下读取流元素 <code>stream</code>，第 <code>i</code> 个（0-indexed）元素以 <code>1 / (i + 1)</code> 的概率替换当前蓄水池结果。请实现 <code>int reservoir_sample_one(const std::vector&lt;int&gt;&amp; stream, uint32_t seed)</code> 使用确定性 <code>std::mt19937 rng(seed)</code> 与 <code>std::uniform_int_distribution&lt;size_t&gt;(0, i)</code> 当抽到 <code>0</code> 时替换选中值。",
      "starterCode": "#include <cstdint>\n#include <random>\n#include <vector>\n\nint reservoir_sample_one(const std::vector<int>& stream, uint32_t seed) {\n    return 0;\n}",
      "solution": "#include <cstdint>\n#include <random>\n#include <vector>\n\nint reservoir_sample_one(const std::vector<int>& stream, uint32_t seed) {\n    std::mt19937 rng(seed);\n    int chosen = stream[0];\n    for (size_t i = 1; i < stream.size(); ++i) {\n        std::uniform_int_distribution<size_t> dist(0, i);\n        if (dist(rng) == 0) chosen = stream[i];\n    }\n    return chosen;\n}",
      "harness": "#include <array>\n#include <iostream>\nint main() {\n    std::vector<int> s{0, 1, 2, 3};\n    std::array<int, 4> cnt{};\n    for (uint32_t seed = 1; seed <= 4000; ++seed) {\n        int pick = reservoir_sample_one(s, seed);\n        ++cnt[pick];\n    }\n    bool ok = true;\n    for (int c : cnt) if (c < 850 || c > 1150) ok = false;\n    std::cout << (ok ? \"@@CASE_PASS:0:uniform_1_over_4\" : \"@@CASE_FAIL:0:uniform|skewed\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "4000 次流抽样各元素占比接近 25%"
      ],
      "explanation": "归纳法可证每一步中前面所有已流过元素留在池里的概率都精确等于 1 / (i + 1)。"
    }
  ]
};
