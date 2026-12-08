window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch9",
  "chapterNum": "CLRS · 第 9 章",
  "title": "中位数和顺序统计量",
  "prev": {
    "dir": "ch8",
    "label": "第 8 章 · 线性时间排序"
  },
  "next": {
    "dir": "ch10",
    "label": "第 10 章 · 基本数据结构（Part III）"
  },
  "sections": [
    {
      "id": "select-bfprt",
      "title": "期望 O(n) QuickSelect 与最坏情况 O(n) BFPRT 算法",
      "lead": "为什么 BFPRT 非要每 5 个一组而非每 3 个一组？因为每组 5 个求中位数再递归 T(n/5)，保证至少 3n/10 - 6 个元素被排除，得到 T(n) <= T(n/5) + T(7n/10) + Θ(n)！因为 1/5 + 7/10 = 9/10 < 1，几何级数收敛为 O(n)！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch9_bfprt_select.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\n// CLRS 9.3 最坏情况线性时间选择算法 (BFPRT): 0-indexed k (k=0 为最小值)\nint bfprt(std::vector<int>& a, int l, int r, int k) {\n    if (r - l + 1 <= 5) {\n        std::sort(a.begin() + l, a.begin() + r + 1);\n        return a[l + k];\n    }\n    int num_groups = 0;\n    for (int i = l; i <= r; i += 5) {\n        int sub_r = std::min(i + 4, r);\n        std::sort(a.begin() + i, a.begin() + sub_r + 1);\n        std::swap(a[l + num_groups], a[i + (sub_r - i) / 2]);\n        ++num_groups;\n    }\n    // 递归求各组中位数的中位数作为极佳 pivot\n    int mom = bfprt(a, l, l + num_groups - 1, num_groups / 2);\n    // 三路划分保证含重复值下同样收缩且不死循环\n    int lt = l, i = l, gt = r;\n    while (i <= gt) {\n        if (a[i] < mom) std::swap(a[lt++], a[i++]);\n        else if (a[i] > mom) std::swap(a[i], a[gt--]);\n        else ++i;\n    }\n    int left_cnt = lt - l;\n    int mid_cnt = gt - lt + 1;\n    if (k < left_cnt) return bfprt(a, l, lt - 1, k);\n    if (k < left_cnt + mid_cnt) return mom;\n    return bfprt(a, gt + 1, r, k - left_cnt - mid_cnt);\n}\n\nint main() {\n    std::vector<int> v{34, 7, 23, 32, 5, 62, 78, 1, 9, 41, 15, 29};\n    std::cout << \"median(k=5)=\" << bfprt(v, 0, static_cast<int>(v.size()) - 1, 5) << '\\n';\n    return 0;\n}",
          "expected": "median(k=5)=23"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 9 章避坑总结",
      "lead": "实现线性选择时常见陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "直接用两路 PARTITION 配合重复中位数可能出现死循环或偏移算错",
          "body": "如果中位数在数组里重复出现且划分没把主元本身隔离或缩减区间，递归传入相同 <code>(l, r)</code> 会栈溢出！使用三路划分 <code>[lt..gt]</code> 让相等区间一次跳过最安全。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "C++ 标准库已有线性选择接口 std::nth_element",
          "body": "产品开发中无需手写选择算法，直接调用 <code>std::nth_element(v.begin(), v.begin() + k, v.end())</code>（底层用 Introselect，兼顾 QuickSelect 速度与 BFPRT/堆兜底最坏界）。"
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
      "id": "clrs-ch9-q1",
      "type": "chooser",
      "title": "CLRS 9.1 证明同时找出 n 个数中的最小值和最大值，最少只需要多少次两两比较？",
      "options": [
        "2n - 2 次",
        "成对比较后分胜者组与败者组，共仅需 3 * floor(n / 2) 次",
        "n lg n 次",
        "n - 1 次"
      ],
      "answer": 1,
      "explanation": "每两个元素先互比 1 次，大的只跟 max 比、小的只跟 min 比，每处理 2 个元素仅耗时 3 次比较。"
    },
    {
      "id": "clrs-ch9-q2",
      "type": "chooser",
      "title": "为什么 CLRS 9.3 证明 5 个元素一组划分的 SELECT 算法能保证最坏 O(n)，而 3 个元素一组却不行？",
      "options": [
        "3 不能被 2 整除",
        "3 个一组得到 T(n) <= T(n/3) + T(2n/3) + Θ(n)，系数和 1/3 + 2/3 == 1 退化为 Θ(n lg n)；5 个一组得 1/5 + 7/10 = 9/10 < 1 故收敛为 O(n)",
        "5 个排序更快",
        "3 个会死循环"
      ],
      "answer": 1,
      "explanation": "只要递归子问题规模系数和严格小于 1，主干每层工作量就按公比 q < 1 指数递减，总和 O(n)。"
    },
    {
      "id": "clrs-ch9-q3",
      "type": "chooser",
      "title": "期望线性时间选择算法 `RANDOMIZED-SELECT` 相比排序后再取 A[k] 之所以快到 O(n)，根本原因是？",
      "options": [
        "它不需要划分",
        "每次划分后只需要深入包含第 k 小的那<strong>一侧</strong>递归，丢弃另一半",
        "使用了哈希表",
        "主元永远是中位数"
      ],
      "answer": 1,
      "explanation": "T(n) = T(n/2) + Θ(n) 只有单分支深入，工作量级数 n + n/2 + n/4 + ... = 2n = Θ(n)。"
    },
    {
      "id": "clrs-ch9-q4",
      "type": "chooser",
      "title": "C++ STL 中已经封装好线性平均/最坏保障第 k 大查找的泛型算法是？",
      "options": [
        "std::partial_sort",
        "std::nth_element",
        "std::lower_bound",
        "std::partition_point"
      ],
      "answer": 1,
      "explanation": "std::nth_element 将第 k 个元素就位并保证左 <= 中 <= 右，复杂度线性 O(n)。"
    },
    {
      "id": "clrs-ch9-f1",
      "type": "fill",
      "title": "对 n 个元素同时求最小值和最大值所需的精确最坏比较次数上界为 3 * floor(____)",
      "code": "// At most 3 * floor(____) comparisons for simultaneous min & max",
      "blanks": [
        {
          "answer": "n / 2",
          "accepts": [
            "n / 2",
            "n/2"
          ]
        }
      ],
      "explanation": "奇数时初值设 a[0]，剩余 n-1 恰好成对处理。"
    },
    {
      "id": "clrs-ch9-f2",
      "type": "fill",
      "title": "BFPRT（中位数的中位数）将输入划分为每组至少包含 ____ 个元素的小组以保证总系数和 < 1",
      "code": "// Standard BFPRT group size = ____",
      "blanks": [
        {
          "answer": "5",
          "accepts": [
            "5"
          ]
        }
      ],
      "explanation": "5 是保证 1/g + (3g-something)/(4g) < 1 成立的最小奇数分组规模。"
    },
    {
      "id": "clrs-ch9-f3",
      "type": "fill",
      "title": "在带权重 w_i（∑ w_i = 1）的数组中寻找下加权中位数的总权重阈值是",
      "code": "// Weighted median: left sum < ____ and right sum <= 1/2",
      "blanks": [
        {
          "answer": "1/2",
          "accepts": [
            "1/2",
            "0.5"
          ]
        }
      ],
      "explanation": "CLRS 思考题 9-2 证明加权中位数也可用加权划分在 O(n) 内线性求解。"
    },
    {
      "id": "clrs-ch9-c1",
      "type": "code",
      "title": "实现 CLRS 9.1：仅用 <= 3*floor(n/2) 次比较同时求出 min 和 max",
      "desc": "实现 <code>std::pair&lt;int, int&gt; min_and_max(const std::vector&lt;int&gt;&amp; a)</code>（假设非空），成对比较后分别更新全局最小与最大值。",
      "starterCode": "#include <utility>\n#include <vector>\n\nstd::pair<int, int> min_and_max(const std::vector<int>& a) {\n    return {a[0], a[0]};\n}",
      "solution": "#include <utility>\n#include <vector>\n\nstd::pair<int, int> min_and_max(const std::vector<int>& a) {\n    size_t n = a.size();\n    int mn, mx;\n    size_t i;\n    if (n % 2 == 1) {\n        mn = mx = a[0];\n        i = 1;\n    } else {\n        if (a[0] < a[1]) { mn = a[0]; mx = a[1]; }\n        else { mn = a[1]; mx = a[0]; }\n        i = 2;\n    }\n    for (; i + 1 < n; i += 2) {\n        int lo = a[i], hi = a[i + 1];\n        if (lo > hi) std::swap(lo, hi);\n        if (lo < mn) mn = lo;\n        if (hi > mx) mx = hi;\n    }\n    return {mn, mx};\n}",
      "harness": "#include <iostream>\nint main() {\n    auto [mn0, mx0] = min_and_max({42});\n    auto [mn1, mx1] = min_and_max({9, 2, 15, -3, 8, 7});\n    auto [mn2, mx2] = min_and_max({5, 1, 9, 3, 7});\n    std::cout << (mn0 == 42 && mx0 == 42 ? \"@@CASE_PASS:0:42,42\" : \"@@CASE_FAIL:0:err|err\") << \"\\n\";\n    std::cout << (mn1 == -3 && mx1 == 15 ? \"@@CASE_PASS:1:-3,15\" : \"@@CASE_FAIL:1:err|err\") << \"\\n\";\n    std::cout << (mn2 == 1 && mx2 == 9 ? \"@@CASE_PASS:2:1,9\" : \"@@CASE_FAIL:2:err|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "单元素",
        "偶数个元素",
        "奇数个元素"
      ],
      "explanation": "偶数与奇数两种初始分支保证了所有后续元素严格两两配对，比朴素 2n 省去 25% 比较。"
    },
    {
      "id": "clrs-ch9-c2",
      "type": "code",
      "title": "求解加权中位数（CLRS 思考题 9-2 核心应用：一维邮局最佳选址）",
      "desc": "给定 <code>n</code> 个站点 <code>struct Item { int val; int w; };</code>（保证 <code>val</code> 互异且总权重 <code>W = ∑ w &gt; 0</code>），求最小化 <code>∑ w_i * |val_i - x|</code> 的带权下中位数对应的 <code>val</code>（即排序后累计权重第一次 <code>&gt;= (W + 1) / 2</code> 处的 <code>val</code>——精确整数判定：排序后累计 <code>cur_w * 2 &gt;= W</code> 停下即可，严格更精细则用左权重 <code>&lt; W/2</code> 且右不含自身 <code>&lt;= W/2</code> 的标准定义：满足前缀和（含自身）<code>pref * 2 &gt;= W</code> 的第一个元素！）。实现 <code>int weighted_median(std::vector&lt;Item&gt; items)</code>（时间复杂度 <code>O(n)</code> 或 <code>O(n lg n)</code> 均可）。",
      "starterCode": "#include <vector>\n\nstruct Item { int val; int w; };\n\nint weighted_median(std::vector<Item> items) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nstruct Item { int val; int w; };\n\nint weighted_median(std::vector<Item> items) {\n    std::sort(items.begin(), items.end(), [](const Item& a, const Item& b) {\n        return a.val < b.val;\n    });\n    long long total = 0;\n    for (const auto& it : items) total += it.w;\n    long long pref = 0;\n    for (const auto& it : items) {\n        pref += it.w;\n        if (pref * 2 >= total) return it.val;\n    }\n    return items.back().val;\n}",
      "harness": "#include <iostream>\nint main() {\n    int r0 = weighted_median({{10, 1}, {20, 2}, {30, 5}, {40, 2}}); // total=10, half=5 -> 1+2+5>=5 -> 30\n    int r1 = weighted_median({{1, 7}, {2, 1}, {3, 2}});              // total=10 -> 1\n    std::cout << (r0 == 30 ? \"@@CASE_PASS:0:30\" : \"@@CASE_FAIL:0:30|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 1 ? \"@@CASE_PASS:1:1\" : \"@@CASE_FAIL:1:1|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "加权中位数 -> 30",
        "头部高权重 -> 1"
      ],
      "explanation": "用 pref * 2 >= total 代替浮点除以 2，精确无误差；该位置也是到所有带权站点总曼哈顿距离最小的最优点。"
    }
  ]
};
