window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch6",
  "chapterNum": "CLRS · 第 6 章",
  "title": "堆排序与最大优先队列",
  "prev": {
    "dir": "ch5",
    "label": "第 5 章 · 概率分析和随机算法"
  },
  "next": {
    "dir": "ch7",
    "label": "第 7 章 · 快速排序"
  },
  "sections": [
    {
      "id": "heap-ops",
      "title": "O(n) 建堆定理与原地 HeapSort",
      "lead": "从最后一个非叶节点 n/2 - 1 倒序做 max_heapify：绝大多数节点高度很小，级数求和 ∑_{h=0..lg n} ⌈n / 2^{h+1}⌉ · O(h) = O(n)！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch6_heapsort.cpp",
          "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nvoid max_heapify(std::vector<int>& a, int n, int i) {\n    while (true) {\n        int l = 2 * i + 1, r = 2 * i + 2, largest = i;\n        if (l < n && a[l] > a[largest]) largest = l;\n        if (r < n && a[r] > a[largest]) largest = r;\n        if (largest == i) break;\n        std::swap(a[i], a[largest]);\n        i = largest;\n    }\n}\n\nvoid build_max_heap(std::vector<int>& a) {\n    int n = static_cast<int>(a.size());\n    for (int i = n / 2 - 1; i >= 0; --i) max_heapify(a, n, i);\n}\n\nvoid heapsort(std::vector<int>& a) {\n    build_max_heap(a);\n    for (int sz = static_cast<int>(a.size()) - 1; sz > 0; --sz) {\n        std::swap(a[0], a[sz]);\n        max_heapify(a, sz, 0);\n    }\n}\n\nint main() {\n    std::vector<int> v{4, 1, 3, 2, 16, 9, 10, 14, 8, 7};\n    heapsort(v);\n    for (int x : v) std::cout << x << ' ';\n    std::cout << '\\n';\n    return 0;\n}",
          "expected": "1 2 3 4 7 8 9 10 14 16 "
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 6 章避坑总结",
      "lead": "二叉堆数组实现常见索引越界与稳定性陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "混淆 0-based 与 1-based 下标偏移公式",
          "body": "0-based 下节点 <code>i</code> 的左右孩子是 <code>2*i+1</code>、<code>2*i+2</code>，父节点是 <code>(i-1)/2</code>；1-based 才是 <code>2*i</code>、<code>2*i+1</code> 和 <code>i/2</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "堆排序不稳定，且缓存局部性不如快速排序",
          "body": "每次下沉跳跃式访问 <code>2*i</code> 跨步跨过半个数组，L1 Cache 命中率远不及顺序划分的快排；因此 <code>std::sort</code> (Introsort) 只在递归过深时才兜底切回堆排防 O(n²)。"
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
      "id": "clrs-ch6-q1",
      "type": "chooser",
      "title": "CLRS 6.3 证明自底向上 `BUILD-MAX-HEAP` 的紧确时间复杂度是？",
      "options": [
        "Θ(n lg n)",
        "Θ(n)",
        "Θ(n²)",
        "Θ(lg n)"
      ],
      "answer": 1,
      "explanation": "高度为 h 的节点最多有 ceil(n/2^{h+1}) 个，收敛级数 ∑ h / 2^h = 2，总工作量为 O(n)。"
    },
    {
      "id": "clrs-ch6-q2",
      "type": "chooser",
      "title": "堆排序、快速排序、归并排序三种 O(n lg n) 排序中，具备「原地 O(1) 额外空间且最坏时间 O(n lg n)」的是？",
      "options": [
        "归并排序",
        "堆排序",
        "快速排序",
        "全都有"
      ],
      "answer": 1,
      "explanation": "堆排序原地 O(1) 且最坏严格 O(n lg n)；快排最坏 O(n²)；常规数组归并需 O(n) 空间。"
    },
    {
      "id": "clrs-ch6-q3",
      "type": "chooser",
      "title": "在优先队列 `HEAP-INCREASE-KEY(A, i, key)` 中，修改元素值变大后元素应该朝哪个方向调整？",
      "options": [
        "向下 heapify",
        "沿着父节点指针 (i-1)/2 向上上浮（Swim/Bubble-up）",
        "重构整棵树",
        "无需调整"
      ],
      "answer": 1,
      "explanation": "关键字变大可能超过其父节点，但必定继续大于其左右子树，因此只需单路径向上交换直到恢复堆序。"
    },
    {
      "id": "clrs-ch6-q4",
      "type": "chooser",
      "title": "n 个元素的完全二叉树存储在 0-based 数组中时，叶子节点从哪一个下标开始？",
      "options": [
        "n/2 - 1",
        "n / 2（一直到 n - 1 全是叶子）",
        "0",
        "n - 1"
      ],
      "answer": 1,
      "explanation": "下标 floor(n/2) 的左孩子是 2*floor(n/2)+1 >= n，必定无孩子，全是叶子。"
    },
    {
      "id": "clrs-ch6-f1",
      "type": "fill",
      "title": "0-based 二叉堆中节点 i 的父节点下标计算公式（i > 0）",
      "code": "int parent = (____) / 2;",
      "blanks": [
        {
          "answer": "i - 1",
          "accepts": [
            "i - 1",
            "i-1"
          ]
        }
      ],
      "explanation": "左子 2p+1、右子 2p+2 对整数除法 (i-1)/2 均反推出 p。"
    },
    {
      "id": "clrs-ch6-f2",
      "type": "fill",
      "title": "HEAP-EXTRACT-MAX 弹出堆顶最大值后，先把 ____ 位置的元素补到堆顶再下沉",
      "code": "A[0] = A[____];",
      "blanks": [
        {
          "answer": "heap_size - 1",
          "accepts": [
            "heap_size - 1",
            "n - 1",
            "末尾",
            "back()"
          ]
        }
      ],
      "explanation": "把最后一个叶节点搬到根处并让 heap_size 减 1，保持完全二叉树形状不变。"
    },
    {
      "id": "clrs-ch6-f3",
      "type": "fill",
      "title": "在最大堆中查找最小元素至少需要扫描 ____ 量级的位置",
      "code": "// Finding min in a max-heap takes ____ time",
      "blanks": [
        {
          "answer": "Θ(n)",
          "accepts": [
            "Θ(n)",
            "O(n)"
          ]
        }
      ],
      "explanation": "最小值一定在全部约 n/2 个叶子节点之中，任意叶子都有可能，必须全部检查 Θ(n)。"
    },
    {
      "id": "clrs-ch6-c1",
      "type": "code",
      "title": "实现完整最大优先队列（insert / increase_key / extract_max）",
      "desc": "补全 <code>MaxPriorityQueue</code> 类：支持 <code>push(int val)</code>、<code>increase_key(size_t idx, int new_val)</code>（若 new_val > heap[idx] 则更新并上浮）以及 <code>pop_max()</code>（取出堆顶并下沉维护）。",
      "starterCode": "#include <algorithm>\n#include <vector>\n\nclass MaxPriorityQueue {\n    std::vector<int> h_;\npublic:\n    bool empty() const { return h_.empty(); }\n    void push(int val) {}\n    void increase_key(size_t idx, int new_val) {}\n    int pop_max() { return 0; }\n};",
      "solution": "#include <algorithm>\n#include <vector>\n\nclass MaxPriorityQueue {\n    std::vector<int> h_;\n    void sift_up(size_t i) {\n        while (i > 0) {\n            size_t p = (i - 1) / 2;\n            if (h_[p] >= h_[i]) break;\n            std::swap(h_[p], h_[i]);\n            i = p;\n        }\n    }\n    void sift_down(size_t i) {\n        size_t n = h_.size();\n        while (true) {\n            size_t l = 2 * i + 1, r = 2 * i + 2, mx = i;\n            if (l < n && h_[l] > h_[mx]) mx = l;\n            if (r < n && h_[r] > h_[mx]) mx = r;\n            if (mx == i) break;\n            std::swap(h_[i], h_[mx]);\n            i = mx;\n        }\n    }\npublic:\n    bool empty() const { return h_.empty(); }\n    void push(int val) {\n        h_.push_back(val);\n        sift_up(h_.size() - 1);\n    }\n    void increase_key(size_t idx, int new_val) {\n        if (idx >= h_.size() || new_val <= h_[idx]) return;\n        h_[idx] = new_val;\n        sift_up(idx);\n    }\n    int pop_max() {\n        int top = h_[0];\n        h_[0] = h_.back();\n        h_.pop_back();\n        if (!h_.empty()) sift_down(0);\n        return top;\n    }\n};",
      "harness": "#include <iostream>\nint main() {\n    MaxPriorityQueue pq;\n    for (int x : {3, 1, 9, 4}) pq.push(x);\n    int m0 = pq.pop_max(); // 9\n    pq.increase_key(1, 20); // 把某个元素抬成最大 20\n    int m1 = pq.pop_max(); // 20\n    int m2 = pq.pop_max(); // 4\n    std::cout << (m0 == 9 && m1 == 20 && m2 == 4 ? \"@@CASE_PASS:0:9,20,4\" : \"@@CASE_FAIL:0:9,20,4|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "push / increase_key / pop_max 完整序 -> 9,20,4"
      ],
      "explanation": "CLRS 6.5 最大优先队列是任务调度器、事件驱动模拟与 Dijkstra（配合位置映射）的基础。"
    },
    {
      "id": "clrs-ch6-c2",
      "type": "code",
      "title": "合并 K 个有序链表/数组（CLRS 习题 6.5-9：O(n lg k) 最小堆多路归并）",
      "desc": "实现 <code>std::vector&lt;int&gt; merge_k_sorted(const std::vector&lt;std::vector&lt;int&gt;&gt;&amp; lists)</code>：利用大小为 <code>k</code> 的最小优先队列在 <code>O(N lg k)</code> 时间内把 <code>k</code> 个升序数组合并为一个升序数组。",
      "starterCode": "#include <vector>\n\nstd::vector<int> merge_k_sorted(const std::vector<std::vector<int>>& lists) {\n    return {};\n}",
      "solution": "#include <functional>\n#include <queue>\n#include <tuple>\n#include <vector>\n\nstd::vector<int> merge_k_sorted(const std::vector<std::vector<int>>& lists) {\n    using Node = std::tuple<int, size_t, size_t>; // val, list_idx, elem_idx\n    std::priority_queue<Node, std::vector<Node>, std::greater<Node>> pq;\n    size_t total = 0;\n    for (size_t i = 0; i < lists.size(); ++i) {\n        total += lists[i].size();\n        if (!lists[i].empty()) pq.emplace(lists[i][0], i, 0);\n    }\n    std::vector<int> out;\n    out.reserve(total);\n    while (!pq.empty()) {\n        auto [val, li, ei] = pq.top(); pq.pop();\n        out.push_back(val);\n        if (ei + 1 < lists[li].size()) pq.emplace(lists[li][ei + 1], li, ei + 1);\n    }\n    return out;\n}",
      "harness": "#include <iostream>\nint main() {\n    auto r0 = merge_k_sorted({{1,4,7}, {}, {2,5,8}, {0,3,6,9}});\n    std::vector<int> exp{0,1,2,3,4,5,6,7,8,9};\n    std::cout << (r0 == exp ? \"@@CASE_PASS:0:0..9\" : \"@@CASE_FAIL:0:0..9|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "多路有序序列归并（含空数组）-> 0..9"
      ],
      "explanation": "每个元素仅入堆/出堆一次，堆规模最多 k，完美达到 O(N lg k) 下界。"
    }
  ]
};
