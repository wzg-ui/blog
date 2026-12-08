window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch8",
  "chapterNum": "CLRS · 第 8 章",
  "title": "线性时间排序（决策树下界与基数/计数/桶）",
  "prev": {
    "dir": "ch7",
    "label": "第 7 章 · 快速排序"
  },
  "next": {
    "dir": "ch9",
    "label": "第 9 章 · 中位数和顺序统计量"
  },
  "sections": [
    {
      "id": "linear-sorts",
      "title": "决策树下界与 256 进制基数排序（Radix Sort）",
      "lead": "任何确定性比较排序的决策树至少有 n! 个叶子，故树高 >= lg(n!) = Ω(n lg n)。工程上对 uint32_t 按 8-bit 一轮跑 4 轮计数排序（256 桶），常数吊打 std::sort！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch8_radix_counting.cpp",
          "code": "#include <algorithm>\n#include <array>\n#include <cstdint>\n#include <iostream>\n#include <vector>\n\nvoid radix_sort_u32(std::vector<uint32_t>& a) {\n    if (a.size() < 2) return;\n    std::vector<uint32_t> tmp(a.size());\n    for (int shift = 0; shift < 32; shift += 8) {\n        std::array<size_t, 256> cnt{};\n        for (uint32_t x : a) ++cnt[(x >> shift) & 0xFFu];\n        // 计算前缀起始偏移，正向写入依然保持稳定！\n        size_t pos = 0;\n        for (size_t b = 0; b < 256; ++b) {\n            size_t c = cnt[b];\n            cnt[b] = pos;\n            pos += c;\n        }\n        for (uint32_t x : a) {\n            uint32_t bucket = (x >> shift) & 0xFFu;\n            tmp[cnt[bucket]++] = x;\n        }\n        a.swap(tmp);\n    }\n}\n\nint main() {\n    std::vector<uint32_t> v{329000, 457, 65700, 839, 436, 720, 355};\n    radix_sort_u32(v);\n    for (uint32_t x : v) std::cout << x << ' ';\n    std::cout << '\\n';\n    return 0;\n}",
          "expected": "355 436 457 720 839 65700 329000 "
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 8 章避坑总结",
      "lead": "线性排序最关键的前提条件与隐蔽错误。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "基数排序每一轮用的子排序「不满足稳定性」，导致高位排好把低位全打乱！",
          "body": "CLRS 8.3 引理：基数排序正确性<strong>绝对依赖每一轮（从 LSD 低位到 MSD 高位）必须是稳定排序</strong>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "有符号 32 位整数做基数排序忘记翻转最高符号位",
          "body": "补码负数的最高字节是 0x80..0xFF（无符号更大！）。对 <code>int32_t</code> 做基数排序只需要把每个元素先异或 <code>0x80000000u</code> 转成无符号保序映射，排完再异或回来！"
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
      "id": "clrs-ch8-q1",
      "type": "chooser",
      "title": "决策树下界定理说明「仅靠两两元素比较来确定相对序」的任何算法，最坏情况下比较次数至少是？",
      "options": [
        "Ω(n)",
        "Ω(n lg n)（来自二叉决策树至少有 n! 个叶子节点）",
        "Ω(n²)",
        "Ω(lg n)"
      ],
      "answer": 1,
      "explanation": "高度 h 的二叉树至多 2^h 个叶子，须满足 2^h >= n!，取对数由斯特林公式得 h = Ω(n lg n)。"
    },
    {
      "id": "clrs-ch8-q2",
      "type": "chooser",
      "title": "从低位向高位进行的基数排序（LSD Radix Sort）能正确工作的必要前提是每一轮按单数位排序必须？",
      "options": [
        "原地 O(1) 空间",
        "是稳定排序（保持同数位元素的既有低位顺序）",
        "使用快速排序",
        "数据互异"
      ],
      "answer": 1,
      "explanation": "稳定性确保低位排出的结果在新一轮高位相等时得以完美传承。"
    },
    {
      "id": "clrs-ch8-q3",
      "type": "chooser",
      "title": "若要把上述 256 进制基数排序直接推广到带负数的 `int32_t` 数组上，最简洁的无分支技巧是？",
      "options": [
        "把负数和正数分开排",
        "将每个元素 reinterpret/bit_cast 成 uint32_t 后异或 0x80000000u（翻转符号位），排完再异或还原",
        "不能用于负数",
        "全部加 abs()"
      ],
      "answer": 1,
      "explanation": "翻转符号位让 INT32_MIN (0x80000000) 变成 0x00000000，INT32_MAX (0x7FFFFFFF) 变成 0xFFFFFFFF，严格单调保序！"
    },
    {
      "id": "clrs-ch8-q4",
      "type": "chooser",
      "title": "在 CLRS 计数排序标准伪代码中，最后将 A[j] 填入 B[C[A[j]]] 时循环 `for j = n downto 1` 倒着遍历的原因是？",
      "options": [
        "为了更快",
        "保证相同关键字在输出数组中维持原先的先后次序（即保证稳定性）",
        "防止下标溢出",
        "C++ 要求倒着遍历"
      ],
      "answer": 1,
      "explanation": "C[x] 存的是 <= x 元素的结束位置，倒序放入并 --C[x] 让原本靠后的先占高下标、靠前的占低下标。"
    },
    {
      "id": "clrs-ch8-f1",
      "type": "fill",
      "title": "基于 n 个元素的任意比较排序决策树，叶子节点个数至少有 ____ 个",
      "code": "// Number of leaves in comparison decision tree >= ____",
      "blanks": [
        {
          "answer": "n!",
          "accepts": [
            "n!"
          ]
        }
      ],
      "explanation": "因为任何一种输入排列都是合法的输出，对应唯一一条到达叶子的路径。"
    },
    {
      "id": "clrs-ch8-f2",
      "type": "fill",
      "title": "计数排序处理值域为 [0..k] 的 n 个整数时，时间与额外空间复杂度为 Θ(____)",
      "code": "// Counting sort complexity: Θ(____)",
      "blanks": [
        {
          "answer": "n + k",
          "accepts": [
            "n + k",
            "n+k",
            "k + n"
          ]
        }
      ],
      "explanation": "当 k = O(n) 时整体就是纯线性 Θ(n)。"
    },
    {
      "id": "clrs-ch8-f3",
      "type": "fill",
      "title": "假设输入均匀独立分布在 [0, 1) 区间上，____ 排序的期望运行时间为 O(n)",
      "code": "// ____ Sort achieves O(n) expected time on uniform [0,1)",
      "blanks": [
        {
          "answer": "桶",
          "accepts": [
            "桶",
            "Bucket",
            "bucket"
          ]
        }
      ],
      "explanation": "CLRS 8.4 证明即使每个桶内部采用插入排序，全桶平方和期望 ∑ E[n_i²] 仍是线性的 2n - 1。"
    },
    {
      "id": "clrs-ch8-c1",
      "type": "code",
      "title": "实现支持全范围负数与正数的 int32_t 基数排序",
      "desc": "实现 <code>void radix_sort_i32(std::vector&lt;int32_t&gt;&amp; a)</code>：通过将每个 <code>int32_t</code> 映射为 <code>static_cast&lt;uint32_t&gt;(x) ^ 0x80000000u</code> 后运行 4 趟 256 进制稳定计数排序，排完还原。时间 <code>O(n)</code>。",
      "starterCode": "#include <cstdint>\n#include <vector>\n\nvoid radix_sort_i32(std::vector<int32_t>& a) {\n}",
      "solution": "#include <array>\n#include <cstdint>\n#include <vector>\n\nvoid radix_sort_i32(std::vector<int32_t>& a) {\n    if (a.size() < 2) return;\n    std::vector<uint32_t> u(a.size()), tmp(a.size());\n    for (size_t i = 0; i < a.size(); ++i) u[i] = static_cast<uint32_t>(a[i]) ^ 0x80000000u;\n    for (int shift = 0; shift < 32; shift += 8) {\n        std::array<size_t, 256> cnt{};\n        for (uint32_t x : u) ++cnt[(x >> shift) & 0xFFu];\n        size_t pos = 0;\n        for (size_t b = 0; b < 256; ++b) {\n            size_t c = cnt[b];\n            cnt[b] = pos;\n            pos += c;\n        }\n        for (uint32_t x : u) tmp[cnt[(x >> shift) & 0xFFu]++] = x;\n        u.swap(tmp);\n    }\n    for (size_t i = 0; i < a.size(); ++i) a[i] = static_cast<int32_t>(u[i] ^ 0x80000000u);\n}",
      "harness": "#include <algorithm>\n#include <iostream>\n#include <limits>\nint main() {\n    std::vector<int32_t> v{100, -1, 0, std::numeric_limits<int32_t>::min(),\n                           std::numeric_limits<int32_t>::max(), -50000, 42, -1};\n    std::vector<int32_t> exp = v;\n    std::sort(exp.begin(), exp.end());\n    radix_sort_i32(v);\n    std::cout << (v == exp ? \"@@CASE_PASS:0:sorted_i32\" : \"@@CASE_FAIL:0:sorted_i32|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "含 INT32_MIN / INT32_MAX / 负数 基数排序"
      ],
      "explanation": "符号位翻转技巧使 32 位有符号整数（甚至是 IEEE 754 float！）都能享受 O(n) 基数排序。"
    },
    {
      "id": "clrs-ch8-c2",
      "type": "code",
      "title": "实现 CLRS 思考题 8-2：O(1) 预处理、O(1) 查询区间 [a, b] 内整数个数",
      "desc": "给定范围为 <code>0..k</code> 的非负整数数组 <code>nums</code>，先在 <code>O(n + k)</code> 内构建计数前缀和结构 <code>RangeCounter(nums, k)</code>，然后对任意查询 <code>count_in_range(int a, int b)</code> 在 <code>O(1)</code> 时间内返回落在闭区间 <code>[a, b]</code>（包含边界可能超过 [0,k] 的情况）的元素个数。",
      "starterCode": "#include <vector>\n\nclass RangeCounter {\npublic:\n    RangeCounter(const std::vector<int>& nums, int k) {}\n    int count_in_range(int a, int b) const { return 0; }\n};",
      "solution": "#include <algorithm>\n#include <vector>\n\nclass RangeCounter {\n    int k_;\n    std::vector<int> pref_;\npublic:\n    RangeCounter(const std::vector<int>& nums, int k) : k_(k), pref_(k + 1, 0) {\n        for (int x : nums) if (x >= 0 && x <= k_) ++pref_[x];\n        for (int i = 1; i <= k_; ++i) pref_[i] += pref_[i - 1];\n    }\n    int count_in_range(int a, int b) const {\n        if (b < 0 || a > k_ || a > b) return 0;\n        int hi = std::min(b, k_);\n        int lo = std::max(a, 0);\n        return pref_[hi] - (lo > 0 ? pref_[lo - 1] : 0);\n    }\n};",
      "harness": "#include <iostream>\nint main() {\n    RangeCounter rc({6, 0, 2, 0, 1, 3, 4, 6, 1, 3, 2}, 6);\n    int c0 = rc.count_in_range(2, 4);   // {2,3,4,3,2} = 5\n    int c1 = rc.count_in_range(-5, 1);  // {0,0,1,1} = 4\n    int c2 = rc.count_in_range(10, 20); // 0\n    std::cout << (c0 == 5 && c1 == 4 && c2 == 0 ? \"@@CASE_PASS:0:5,4,0\" : \"@@CASE_FAIL:0:5,4,0|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "区间统计 [2,4]=5, [-5,1]=4, [10,20]=0"
      ],
      "explanation": "这就是 CLRS 习题 8.2-4 要求的利用计数数组前缀和实现 O(1) 区间计数查询。"
    }
  ]
};
