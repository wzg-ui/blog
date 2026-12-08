window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch2",
  "chapterNum": "CLRS · 第 2 章",
  "title": "算法基础（循环不变式与归并逆序对）",
  "prev": {
    "dir": "ch1",
    "label": "第 1 章 · 算法在计算中的作用"
  },
  "next": {
    "dir": "ch3",
    "label": "第 3 章 · 函数的增长"
  },
  "sections": [
    {
      "id": "invariant-insertion",
      "title": "循环不变式：证明算法正确的数学三步曲",
      "lead": "任何有非平凡循环的算法，只要能在「初始化 -> 保持 -> 终止」三条性质闭合，其正确性便如数学归纳法般滴水不漏。",
      "blocks": [
        {
          "type": "cards",
          "items": [
            {
              "icon": "1",
              "title": "初始化 (Initialization)",
              "desc": "循环第一次迭代开始之前，不变式为真（插入排序：A[0..0] 天然有序）。"
            },
            {
              "icon": "2",
              "title": "保持 (Maintenance)",
              "desc": "若某轮迭代前不变式为真，则迭代结束、下一轮开始前它仍为真。"
            },
            {
              "icon": "3",
              "title": "终止 (Termination)",
              "desc": "循环结束时 i == n，把终止条件代入不变式立即导出全局正确结论：A[0..n-1] 有序。"
            }
          ]
        },
        {
          "type": "code",
          "name": "clrs_ch2_insertion.cpp",
          "code": "#include <iostream>\n#include <vector>\n\nvoid insertion_sort(std::vector<int>& a) {\n    for (size_t j = 1; j < a.size(); ++j) {\n        int key = a[j];\n        ptrdiff_t i = static_cast<ptrdiff_t>(j) - 1;\n        while (i >= 0 && a[static_cast<size_t>(i)] > key) {\n            a[static_cast<size_t>(i + 1)] = a[static_cast<size_t>(i)];\n            --i;\n        }\n        a[static_cast<size_t>(i + 1)] = key;\n    }\n}\n\nint main() {\n    std::vector<int> v{5, 2, 4, 6, 1, 3};\n    insertion_sort(v);\n    for (int x : v) std::cout << x << ' ';\n    std::cout << '\\n';\n    return 0;\n}",
          "expected": "1 2 3 4 5 6 "
        }
      ]
    },
    {
      "id": "merge-inversions",
      "title": "分治归并排序与逆序对计数（CLRS 思考题 2-4）",
      "lead": "当归并左右两个有序半区时，一旦右半区元素 R[j] 小于左半区当前元素 L[i]，说明 R[j] 与左半区剩余全部元素构成 (mid - i + 1) 个逆序对！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch2_merge_inversions.cpp",
          "code": "#include <iostream>\n#include <vector>\n\nlong long merge_count(std::vector<int>& a, std::vector<int>& tmp, int l, int mid, int r) {\n    int i = l, j = mid + 1, k = l;\n    long long inv = 0;\n    while (i <= mid && j <= r) {\n        if (a[i] <= a[j]) {\n            tmp[k++] = a[i++];\n        } else {\n            inv += (mid - i + 1); // 右侧小于左侧当前，与左侧剩余全部形成逆序对\n            tmp[k++] = a[j++];\n        }\n    }\n    while (i <= mid) tmp[k++] = a[i++];\n    while (j <= r) tmp[k++] = a[j++];\n    for (int p = l; p <= r; ++p) a[p] = tmp[p];\n    return inv;\n}\n\nlong long sort_and_count(std::vector<int>& a, std::vector<int>& tmp, int l, int r) {\n    if (l >= r) return 0;\n    int mid = l + (r - l) / 2;\n    long long res = sort_and_count(a, tmp, l, mid);\n    res += sort_and_count(a, tmp, mid + 1, r);\n    res += merge_count(a, tmp, l, mid, r);\n    return res;\n}\n\nint main() {\n    std::vector<int> v{2, 3, 8, 6, 1}, tmp(v.size());\n    long long inv = sort_and_count(v, tmp, 0, static_cast<int>(v.size()) - 1);\n    std::cout << \"inversions=\" << inv << '\\n';\n    return 0;\n}",
          "expected": "inversions=5"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 2 章避坑总结",
      "lead": "实现归并排序与计数逆序对的典型 Bug。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "用 int 累加逆序对导致大数组溢出",
          "body": "当 n = 5×10^5 时最大逆序对数为 n(n-1)/2 ≈ 1.25×10^11，早已爆掉 32 位 <code>int</code>！必须用 <code>long long</code>（64 位）。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "递归每层都在内部 new std::vector 造成海量堆碎片",
          "body": "工业与竞赛写法必须在最外层预分配唯一的一份辅助缓冲 <code>tmp(n)</code> 并传引用递归复用，避免每次 merge 动态申请释放内存。"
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
      "id": "clrs-ch2-q1",
      "type": "chooser",
      "title": "归并排序计算数组 A[1..n] 的逆序对总数时，当左半区 L[i] == R[j] 时应该先放哪一边？为什么？",
      "options": [
        "先放 R[j] 并累加逆序对",
        "先放 L[i] 且不计逆序对（因严格要求 i < j 且 A[i] > A[j]，相等不算逆序且需保证稳定性）",
        "随机挑选",
        "两边都一样"
      ],
      "answer": 1,
      "explanation": "条件 a[i] <= a[j] 时先拷贝左侧 a[i]，既保证排序稳定性，又严格只统计 a[i] > a[j] 的真逆序对。"
    },
    {
      "id": "clrs-ch2-q2",
      "type": "chooser",
      "title": "关于循环不变式的证明步骤，不属于那三项标准证明步骤的是？",
      "options": [
        "初始化",
        "保持",
        "终止",
        "边界枚举穷尽"
      ],
      "answer": 3,
      "explanation": "循环不变式固定对应初始化（循环前）、保持（每步后）、终止（结束后导出结论）。"
    },
    {
      "id": "clrs-ch2-q3",
      "type": "chooser",
      "title": "插入排序在输入数组「已经基本有序」时，真实运行时间渐近上是？",
      "options": [
        "Θ(n²)",
        "Θ(n + d)（当逆序对数 d=O(n) 时接近线性 Θ(n)）",
        "Θ(n log n)",
        "Θ(log n)"
      ],
      "answer": 1,
      "explanation": "插入排序内层 while 循环执行总次数恰好等于原数组的逆序对总数 d。"
    },
    {
      "id": "clrs-ch2-q4",
      "type": "chooser",
      "title": "插入排序在什么情况下需要把内部线性查找位置替换为二分查找才能降低比较次数，总时间复杂度仍然无法降到 O(n log n)？",
      "options": [
        "二分插入排序比较降为 O(n log n)，但数组元素向后挪移（数据搬迁）仍是 Θ(n²)",
        "二分插入排序总体就是 O(n log n)",
        "因为二分会死循环",
        "数组不能二分"
      ],
      "answer": 0,
      "explanation": "即使 O(log n) 找到了插入位置，连续数组平均仍要往右搬移 O(n) 个元素，总时间仍是 Θ(n²)。"
    },
    {
      "id": "clrs-ch2-f1",
      "type": "fill",
      "title": "插入排序内层平移的循环总执行次数恰好等于数组中的 ____ 总数",
      "code": "// Total inner shifts == total ____ count",
      "blanks": [
        {
          "answer": "逆序对",
          "accepts": [
            "逆序对",
            "inversion",
            "inversions"
          ]
        }
      ],
      "explanation": "每往前交换/搬移一次恰好消除 1 个逆序对。"
    },
    {
      "id": "clrs-ch2-f2",
      "type": "fill",
      "title": "归并排序时间复杂度递归式 T(n) = 2T(n/2) + ____",
      "code": "// Recurrence: T(n) = 2T(n/2) + ____",
      "blanks": [
        {
          "answer": "Θ(n)",
          "accepts": [
            "Θ(n)",
            "O(n)",
            "cn",
            "n"
          ]
        }
      ],
      "explanation": "每层分解并合并全部区间合计消耗线性 Θ(n) 时间，共 log2 n 层。"
    },
    {
      "id": "clrs-ch2-f3",
      "type": "fill",
      "title": "计算 mid 避免 (l + r) 相加有符号上溢出的经典写法",
      "code": "int mid = l + (____) / 2;",
      "blanks": [
        {
          "answer": "r - l",
          "accepts": [
            "r - l",
            "r-l"
          ]
        }
      ],
      "explanation": "l + (r - l) / 2 当 l, r 为非负较大整数时绝不会加法溢出。"
    },
    {
      "id": "clrs-ch2-c1",
      "type": "code",
      "title": "实现归并排序并统计逆序对总数",
      "desc": "实现 <code>long long count_inversions(std::vector&lt;int&gt; a)</code>：返回满足 <code>i &lt; j</code> 且 <code>a[i] &gt; a[j]</code> 的索引对数目（时间复杂度要求 <code>O(n log n)</code>，不可破坏结果精度，使用 <code>long long</code>）。",
      "starterCode": "#include <vector>\n\nlong long count_inversions(std::vector<int> a) {\n    return 0;\n}",
      "solution": "#include <vector>\n\nnamespace {\nlong long merge_inv(std::vector<int>& a, std::vector<int>& tmp, int l, int mid, int r) {\n    int i = l, j = mid + 1, k = l;\n    long long inv = 0;\n    while (i <= mid && j <= r) {\n        if (a[i] <= a[j]) tmp[k++] = a[i++];\n        else { inv += (mid - i + 1); tmp[k++] = a[j++]; }\n    }\n    while (i <= mid) tmp[k++] = a[i++];\n    while (j <= r) tmp[k++] = a[j++];\n    for (int p = l; p <= r; ++p) a[p] = tmp[p];\n    return inv;\n}\nlong long ms(std::vector<int>& a, std::vector<int>& tmp, int l, int r) {\n    if (l >= r) return 0;\n    int mid = l + (r - l) / 2;\n    long long res = ms(a, tmp, l, mid) + ms(a, tmp, mid + 1, r);\n    return res + merge_inv(a, tmp, l, mid, r);\n}\n}\n\nlong long count_inversions(std::vector<int> a) {\n    if (a.size() < 2) return 0;\n    std::vector<int> tmp(a.size());\n    return ms(a, tmp, 0, static_cast<int>(a.size()) - 1);\n}",
      "harness": "#include <iostream>\nint main() {\n    long long r0 = count_inversions({2, 3, 8, 6, 1}); // 5\n    long long r1 = count_inversions({5, 4, 3, 2, 1}); // 10\n    long long r2 = count_inversions({1, 2, 2, 3});    // 0 (相同不算)\n    std::cout << (r0 == 5 ? \"@@CASE_PASS:0:5\" : \"@@CASE_FAIL:0:5|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 10 ? \"@@CASE_PASS:1:10\" : \"@@CASE_FAIL:1:10|\" + std::to_string(r1)) << \"\\n\";\n    std::cout << (r2 == 0 ? \"@@CASE_PASS:2:0\" : \"@@CASE_FAIL:2:0|\" + std::to_string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "{2,3,8,6,1} -> 5",
        "严格逆序 5..1 -> 10",
        "含相等有序 -> 0"
      ],
      "explanation": "a[i] <= a[j] 不触发逆序累加，保证含重复元素时完全正确。"
    },
    {
      "id": "clrs-ch2-c2",
      "type": "code",
      "title": "混合排序（Hybrid Sort）：小区间切回插入排序的归并优化",
      "desc": "实现 CLRS 思考题 2-1：实现 <code>void hybrid_sort(std::vector&lt;int&gt;&amp; a, int threshold)</code>：对长度 <code>&lt;= threshold</code> 的子区间直接原地插入排序，更大区间做二路归并排序（复用单个全局 tmp 缓冲）。",
      "starterCode": "#include <vector>\n\nvoid hybrid_sort(std::vector<int>& a, int threshold) {\n}",
      "solution": "#include <vector>\n\nnamespace {\nvoid ins_range(std::vector<int>& a, int l, int r) {\n    for (int j = l + 1; j <= r; ++j) {\n        int key = a[j];\n        int i = j - 1;\n        while (i >= l && a[i] > key) {\n            a[i + 1] = a[i];\n            --i;\n        }\n        a[i + 1] = key;\n    }\n}\nvoid hms(std::vector<int>& a, std::vector<int>& tmp, int l, int r, int k) {\n    if (r - l + 1 <= k) {\n        ins_range(a, l, r);\n        return;\n    }\n    int mid = l + (r - l) / 2;\n    hms(a, tmp, l, mid, k);\n    hms(a, tmp, mid + 1, r, k);\n    int i = l, j = mid + 1, p = l;\n    while (i <= mid && j <= r) tmp[p++] = (a[i] <= a[j]) ? a[i++] : a[j++];\n    while (i <= mid) tmp[p++] = a[i++];\n    while (j <= r) tmp[p++] = a[j++];\n    for (int x = l; x <= r; ++x) a[x] = tmp[x];\n}\n}\n\nvoid hybrid_sort(std::vector<int>& a, int threshold) {\n    if (a.size() < 2) return;\n    int k = threshold < 1 ? 1 : threshold;\n    std::vector<int> tmp(a.size());\n    hms(a, tmp, 0, static_cast<int>(a.size()) - 1, k);\n}",
      "harness": "#include <algorithm>\n#include <iostream>\nint main() {\n    std::vector<int> v{9, 1, 8, 2, 7, 3, 6, 4, 5, 0, -3, 12, 12};\n    std::vector<int> exp = v;\n    std::sort(exp.begin(), exp.end());\n    hybrid_sort(v, 4);\n    std::cout << (v == exp ? \"@@CASE_PASS:0:sorted\" : \"@@CASE_FAIL:0:sorted|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "threshold=4 混合归并+插入排序"
      ],
      "explanation": "合并时把子表长压到常数 k（如 16~32）后，渐近复杂度仍维持 Θ(n lg(n/k) + nk) = Θ(n lg n)，实战常数显著下降。"
    }
  ]
};
