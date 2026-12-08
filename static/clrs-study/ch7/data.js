window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch7",
  "chapterNum": "CLRS · 第 7 章",
  "title": "快速排序（Lomuto / Hoare 与随机化三路划分）",
  "prev": {
    "dir": "ch6",
    "label": "第 6 章 · 堆排序与最大优先队列"
  },
  "next": {
    "dir": "ch8",
    "label": "第 8 章 · 线性时间排序"
  },
  "sections": [
    {
      "id": "partition-variants",
      "title": "Lomuto、Hoare 与 3-Way 随机化快速排序",
      "lead": "工程上遇到大量重复键值时，Lomuto 划分仍会把所有相等元素甩到一侧导致 O(n²)；三路划分将区间一次分为 [< pivot | == pivot | > pivot]，全等数组直接退化为线性 O(n)！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch7_quicksort_3way.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <random>\n#include <vector>\n\nvoid qsort_3way(std::vector<int>& a, int l, int r, std::mt19937& rng) {\n    if (l >= r) return;\n    std::uniform_int_distribution<int> dist(l, r);\n    int pivot = a[dist(rng)];\n    // 三路划分不变式: [l..lt-1] < pivot, [lt..i-1] == pivot, [gt+1..r] > pivot\n    int lt = l, i = l, gt = r;\n    while (i <= gt) {\n        if (a[i] < pivot) std::swap(a[lt++], a[i++]);\n        else if (a[i] > pivot) std::swap(a[i], a[gt--]);\n        else ++i;\n    }\n    qsort_3way(a, l, lt - 1, rng);\n    qsort_3way(a, gt + 1, r, rng);\n}\n\nint main() {\n    std::mt19937 rng(7);\n    std::vector<int> v{5, 3, 5, 1, 5, 9, 2, 5, 4};\n    qsort_3way(v, 0, static_cast<int>(v.size()) - 1, rng);\n    for (int x : v) std::cout << x << ' ';\n    std::cout << '\\n';\n    return 0;\n}",
          "expected": "1 2 3 4 5 5 5 5 9 "
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 7 章避坑总结",
      "lead": "手写快排常见的退化与栈溢出危机。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "固定选最右元素且未做三路划分，遇到全等数组直接 O(n²) + 递归栈溢出",
          "body": "CLRS 习题 7.1-2 与思考题 7-2 专门剖析过这个问题：当输入全相同元素时，朴素 Lomuto 划分只缩减 1 个元素。随机化 + 三路划分（或 Hoare 划分遇到相等仍停下交换）可彻底根治。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "尾递归优化保证最坏递归栈深不超过 O(lg n)",
          "body": "CLRS 7-4 给出经典技巧：每次划分后只对<strong>较短的那一侧</strong>做递归调用，另一侧改用 <code>while</code> 循环尾递归，最坏即使退化成 O(n²) 时间，栈空间也严格锁死在 <code>O(lg n)</code> 绝不爆栈！"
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
      "id": "clrs-ch7-q1",
      "type": "chooser",
      "title": "对于一个全部由相同元素（如 10 万个 42）组成的数组，使用朴素 CLRS Lomuto PARTITION 的运行时间为？",
      "options": [
        "Θ(n)",
        "Θ(n lg n)",
        "Θ(n²)（每次只把一个元素分走）",
        "O(lg n)"
      ],
      "answer": 2,
      "explanation": "Lomuto 遇到 <= x 全放左边，10 万个 42 每次只减少 1 个主元导致最坏划分。"
    },
    {
      "id": "clrs-ch7-q2",
      "type": "chooser",
      "title": "快速排序无论某一步划分多不均匀，只要每步严格满足固定常数比例划分（如 99:1，T(n) = T(0.99n) + T(0.01n) + Θ(n)），总时间复杂度是？",
      "options": [
        "Θ(n²)",
        "Θ(n lg n)（递归树虽不平衡但每一层和仍 <= cn 且深度 O(lg n)）",
        "Θ(n^1.5)",
        "Θ(n)"
      ],
      "answer": 1,
      "explanation": "log_{100/99}(n) 仍然只是 O(lg n) 常数倍深度，因此依然是 O(n lg n)！"
    },
    {
      "id": "clrs-ch7-q3",
      "type": "chooser",
      "title": "CLRS 思考题 7-4 中将快排递归改为「先递归小区间，大区间改用循环（尾递归消除）」能带来什么保障？",
      "options": [
        "把最坏时间变成 O(n lg n)",
        "把最坏情况下的栈空间复杂度从 Θ(n) 严格压制到 O(lg n)",
        "让快排变成稳定排序",
        "减少一半比较次数"
      ],
      "answer": 1,
      "explanation": "每次只递归较小的一边（长度 <= 当前一半），调用栈帧深度最多 log2(n)。"
    },
    {
      "id": "clrs-ch7-q4",
      "type": "chooser",
      "title": "随机化快排中，下标 i 与 j 两个元素（设有序后排名相差 d = j - i）在排序全过程中被拿来做直接比较的精确概率是？",
      "options": [
        "1 / n",
        "2 / (j - i + 1)（仅当它俩其中之一最早在该区间被选为 pivot 时）",
        "1 / 2",
        "1 / lg n"
      ],
      "answer": 1,
      "explanation": "CLRS 7.4.2 极其优美的结论：区间 [z_i..z_j] 共 j-i+1 个元素，只要第一个被选为主元的是两端 z_i 或 z_j 之一它俩就比较一次（2/(j-i+1)），否则被切开永不相见。"
    },
    {
      "id": "clrs-ch7-f1",
      "type": "fill",
      "title": "相比 Lomuto 划分，交换次数少约 3 倍且主元两端向中间扫的经典双指针划分算法叫 ____ 划分",
      "code": "// Two-pointer inward partition: ____ partition",
      "blanks": [
        {
          "answer": "Hoare",
          "accepts": [
            "Hoare",
            "hoare"
          ]
        }
      ],
      "explanation": "Hoare 原版双指针划分由快排发明者提出，不会在全等数组上退化。"
    },
    {
      "id": "clrs-ch7-f2",
      "type": "fill",
      "title": "将数组划分为 < pivot、== pivot、> pivot 三段以在线性时间处理大量重复键的划分方法",
      "code": "// ____-way quick sort / Dutch National Flag",
      "blanks": [
        {
          "answer": "3",
          "accepts": [
            "3",
            "三路",
            "three"
          ]
        }
      ],
      "explanation": "Dijkstra 荷兰国旗三路划分。"
    },
    {
      "id": "clrs-ch7-f3",
      "type": "fill",
      "title": "C++ 标准库 std::sort 为防止极罕见 O(n²) 退化而采用的混合算法（快排+堆排+插排）名称",
      "code": "// std::sort uses ____sort",
      "blanks": [
        {
          "answer": "Intro",
          "accepts": [
            "Intro",
            "intro"
          ]
        }
      ],
      "explanation": "Introsort（内省排序）追踪递归深度超过 2*lg(n) 时立刻切换堆排序。"
    },
    {
      "id": "clrs-ch7-c1",
      "type": "code",
      "title": "实现严格 O(lg n) 栈深的尾递归 Hoare 快速排序",
      "desc": "实现 <code>void hoare_tail_quicksort(std::vector&lt;int&gt;&amp; a)</code>：使用 Hoare 划分（主元取中点 <code>a[l + (r-l)/2]</code>）+ 尾递归优化（只递归更短半区，长半区用 <code>while (l &lt; r)</code> 迭代）。",
      "starterCode": "#include <vector>\n\nvoid hoare_tail_quicksort(std::vector<int>& a) {\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nnamespace {\nvoid hq(std::vector<int>& a, int l, int r) {\n    while (l < r) {\n        int pivot = a[l + (r - l) / 2];\n        int i = l - 1, j = r + 1;\n        while (true) {\n            do { ++i; } while (a[i] < pivot);\n            do { --j; } while (a[j] > pivot);\n            if (i >= j) break;\n            std::swap(a[i], a[j]);\n        }\n        // j 是分割点：[l..j] <= [j+1..r]\n        if (j - l < r - (j + 1)) {\n            hq(a, l, j);\n            l = j + 1;\n        } else {\n            hq(a, j + 1, r);\n            r = j;\n        }\n    }\n}\n}\n\nvoid hoare_tail_quicksort(std::vector<int>& a) {\n    if (a.size() > 1) hq(a, 0, static_cast<int>(a.size()) - 1);\n}",
      "harness": "#include <algorithm>\n#include <iostream>\nint main() {\n    std::vector<int> v{13, 19, 9, 5, 12, 8, 7, 4, 11, 2, 6, 21, 5, 5, 5};\n    std::vector<int> exp = v;\n    std::sort(exp.begin(), exp.end());\n    hoare_tail_quicksort(v);\n    std::cout << (v == exp ? \"@@CASE_PASS:0:sorted\" : \"@@CASE_FAIL:0:sorted|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "Hoare 尾递归快排含重复元素验证"
      ],
      "explanation": "Hoare 划分中 j 不一定是主元最终停驻位，递归区间必为 [l..j] 与 [j+1..r]（不能漏掉 j）。"
    },
    {
      "id": "clrs-ch7-c2",
      "type": "code",
      "title": "按 CLRS 思考题 7-6：对包含不交或重叠闭区间的序列执行模糊排序预处理（区间三路划分）",
      "desc": "给定数组 <code>a</code> 与目标阈值 <code>pivot</code>，原地将数组按荷兰国旗方式三路重排（所有 <code>&lt; pivot</code> 在左，<code>== pivot</code> 在中，<code>&gt; pivot</code> 在右），并返回相等区间边界 <code>std::pair&lt;int, int&gt;{lt, gt}</code>（满足 <code>[0..lt-1] &lt; pivot</code>、<code>[lt..gt] == pivot</code>、<code>[gt+1..n-1] &gt; pivot</code>；若无相等元素则 <code>lt &gt; gt</code>）。实现 <code>partition_3way(std::vector&lt;int&gt;&amp; a, int pivot)</code>。",
      "starterCode": "#include <utility>\n#include <vector>\n\nstd::pair<int, int> partition_3way(std::vector<int>& a, int pivot) {\n    return {0, -1};\n}",
      "solution": "#include <algorithm>\n#include <utility>\n#include <vector>\n\nstd::pair<int, int> partition_3way(std::vector<int>& a, int pivot) {\n    int lt = 0, i = 0, gt = static_cast<int>(a.size()) - 1;\n    while (i <= gt) {\n        if (a[i] < pivot) std::swap(a[lt++], a[i++]);\n        else if (a[i] > pivot) std::swap(a[i], a[gt--]);\n        else ++i;\n    }\n    return {lt, gt};\n}",
      "harness": "#include <iostream>\nint main() {\n    std::vector<int> v{5, 1, 5, 9, 2, 5, 8};\n    auto [lt, gt] = partition_3way(v, 5); // <5: {1,2} (2个), ==5: [2..4], >5: [5..6]\n    bool ok = (lt == 2 && gt == 4);\n    for (int k = 0; k < lt; ++k) if (v[k] >= 5) ok = false;\n    for (int k = lt; k <= gt; ++k) if (v[k] != 5) ok = false;\n    for (int k = gt + 1; k < static_cast<int>(v.size()); ++k) if (v[k] <= 5) ok = false;\n    std::cout << (ok ? \"@@CASE_PASS:0:2,4\" : \"@@CASE_FAIL:0:2,4|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "荷兰国旗三路划分边界 [2..4] 验证"
      ],
      "explanation": "注意交换过来的 a[gt] 未必小于或大于 pivot，因此 a[i] > pivot 支路只 --gt 而不 ++i！"
    }
  ]
};
