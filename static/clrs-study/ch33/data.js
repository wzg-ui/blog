window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch33",
  "chapterNum": "CLRS · 第 33 章",
  "title": "计算几何学（叉积、线段相交、Graham 凸包与最近点对）",
  "prev": {
    "dir": "ch32",
    "label": "第 32 章 · 字符串匹配"
  },
  "next": {
    "dir": "ch34",
    "label": "第 34 章 · NP-完全性（归约与验证器）"
  },
  "sections": [
    {
      "id": "cross-hull-closest",
      "title": "叉积转向、Andrew/Graham 凸包与 O(n lg n) 最近点对",
      "lead": "cross(a, b) = a.x * b.y - a.y * b.x：大于 0 表示 b 在 a 逆时针方向（左转）；凸包扫描只需对上下半壳分别保持严格左转（剔除任何向右/共线中间凹点）即可。",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch33_convex_hull.cpp",
          "code": "#include <algorithm>\n#include <cstdint>\n#include <iostream>\n#include <vector>\n\nstruct Pt { int64_t x, y; };\n\nint64_t cross(Pt o, Pt a, Pt b) {\n    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);\n}\n\n// Andrew 单调链凸包（按 x, y 排序后走上下两趟左转栈），与 Graham 极角排序同样 O(n lg n) 且全程免除极角除法/精度风险！\nstd::vector<Pt> convex_hull(std::vector<Pt> pts) {\n    std::sort(pts.begin(), pts.end(), [](Pt a, Pt b) {\n        return a.x != b.x ? a.x < b.x : a.y < b.y;\n    });\n    pts.erase(std::unique(pts.begin(), pts.end(), [](Pt a, Pt b) { return a.x == b.x && a.y == b.y; }), pts.end());\n    if (pts.size() <= 2) return pts;\n    std::vector<Pt> h;\n    for (const auto& p : pts) {\n        while (h.size() >= 2 && cross(h[h.size() - 2], h.back(), p) <= 0) h.pop_back();\n        h.push_back(p);\n    }\n    size_t lower_sz = h.size();\n    for (ptrdiff_t i = static_cast<ptrdiff_t>(pts.size()) - 2; i >= 0; --i) {\n        while (h.size() > lower_sz && cross(h[h.size() - 2], h.back(), pts[i]) <= 0) h.pop_back();\n        h.push_back(pts[i]);\n    }\n    h.pop_back(); // 弹出重复的首点\n    return h;\n}\n\nint main() {\n    auto hull = convex_hull({{0,0},{1,1},{2,0},{1,2},{1,0},{0,2},{2,2}});\n    std::cout << \"hull_vertices=\" << hull.size() << '\\n'; // {(0,0),(2,0),(2,2),(0,2)} 共4个极点\n    return 0;\n}",
          "expected": "hull_vertices=4"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 33 章避坑总结",
      "lead": "计算几何最坑的退化共线与溢出。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "直接用 int 算叉积 (x2 - x1)*(y3 - y1) 当坐标到 10^5 立即 32 位整数溢出变成相反方向！",
          "body": "坐标范围在 <code>10^5..10^9</code> 时差乘达到 <code>10^{10}..10^{18}</code>，必须使用 <code>int64_t</code> 甚至 <code>__int128</code> 做叉积。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "线段相交仅靠跨立叉积符号异号判断，忘了「两线段共线且分离」的特判！",
          "body": "当两线段位于同一条直线时，四个叉积全为 <code>0</code>！因此 CLRS 33.1 先做或同时加「包围盒投影重叠检查（ON-SEGMENT）」，否则共线分离的两条线会被误判相交，或共线相接被漏掉。"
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
      "id": "clrs-ch33-q1",
      "type": "chooser",
      "title": "CLRS 第 33 章全篇几乎不用斜率 y/x 或反三角函数 atan2，而是彻底依赖向量的什么运算？",
      "options": [
        "点积",
        "向量叉积（p1 × p2 = x1 y2 - x2 y1），全程整数算术且绝对免疫除零和浮点精度丢失",
        "矩阵逆",
        "傅里叶变换"
      ],
      "answer": 1,
      "explanation": "叉积直接用行列式符号辨识顺/逆时针与共线，零精度误差。"
    },
    {
      "id": "clrs-ch33-q2",
      "type": "chooser",
      "title": "在分治 O(n lg n) 求最近点对（CLRS 33.4）的合并步骤中，已知两侧各自最小距离 d，扫描跨越中线 x=mid 宽度 2d 带状区域里按 y 排好序的点时，为什么每个点 p 最多只需检查紧随其后的几个点（理论恒常数上界，确保合并只要 O(n)）？",
      "options": [
        "只需检查紧挨着 1 个点",
        "只需检查后面至多 7 个点（因为在一个 δ × 2δ 的矩形内，互距 >= δ 的两点鸽巢划分至多只能塞下 8 个点！）",
        "检查 n/2 个点",
        "随机选 3 个"
      ],
      "answer": 1,
      "explanation": "CLRS 定理 33.11 经典鸽巢证明：每个 δ/2 × δ/2 小方格至多 1 点（注意中线上可能重合2个分属左右），8 格即至多 7 个后继点。"
    },
    {
      "id": "clrs-ch33-q3",
      "type": "chooser",
      "title": "Graham 扫描求凸包时，极角排序 O(n lg n)，后续为什么主循环里的 `while (非严格左转) pop()` 累计一共只会跑 O(n) 而不是 O(n²)？",
      "options": [
        "因为栈长不超过 10",
        "每个点至多压栈 1 次、被弹出栈 1 次（CLRS 17 章聚合分析同源！）",
        "因为使用了哈希表",
        "实际是 O(n²)"
      ],
      "answer": 1,
      "explanation": "均摊每个点出栈入栈总共最多 2 次，主扫循环严格线性 O(n)。"
    },
    {
      "id": "clrs-ch33-q4",
      "type": "chooser",
      "title": "判断两个整数坐标点 P, Q 的线段 PQ 与 RS 是否「规范/非规范相交」（包含端点接触与部分重叠）时，若所有三点叉积均为 0（即四点共线），此时如何最终确认它们相交？",
      "options": [
        "直接返回 false",
        "利用包围盒（Bounding Box）投影检查：max(Px,Qx) >= min(Rx,Sx) && max(Rx,Sx) >= min(Px,Qx) 且 Y 轴同理（ON-SEGMENT）",
        "直接返回 true",
        "算总长度"
      ],
      "answer": 1,
      "explanation": "AABB 快速排斥测试同时负责在共线情况下区分重合并相交 vs 共线隔离。"
    },
    {
      "id": "clrs-ch33-f1",
      "type": "fill",
      "title": "已知三角形三顶点坐标 A, B, C，利用叉积直接计算其精确两倍有向面积（免浮点除法）的公式为 cross(A, B, ____)",
      "code": "// Twice signed area = (B - A) x (____ - A)",
      "blanks": [
        {
          "answer": "C",
          "accepts": [
            "C"
          ]
        }
      ],
      "explanation": "任意多边形面积也可用鞋带公式 ∑ (x_i y_{i+1} - x_{i+1} y_i) / 2 精确求和，最后只做 1 次除以 2！"
    },
    {
      "id": "clrs-ch33-f2",
      "type": "fill",
      "title": "给定有序平面扫描线同时追踪上千条线段的任一交点，Shamos-Hoey 扫描线算法通过按 y 顺序在 ____ 树中动态交换相邻线段达成 O(n lg n)",
      "code": "// Sweep-line segment status structure: ____ tree (balanced BST)",
      "blanks": [
        {
          "answer": "红黑",
          "accepts": [
            "红黑",
            "平衡二叉树",
            "BST",
            "RB"
          ]
        }
      ],
      "explanation": "CLRS 33.2 利用红黑树维持当前扫描线上的纵序关系，每步仅比较新插或刚交换的两条相邻线段。"
    },
    {
      "id": "clrs-ch33-f3",
      "type": "fill",
      "title": "Graham 扫描选取凸包基点 p0 时，首先选择 y 坐标最小（若相等则 x 最 ____）的点，保证它必为凸包顶点且其余所有点都在其上方极角 [0, π) 内",
      "code": "// Pick p0 with smallest y, breaking ties by smallest ____",
      "blanks": [
        {
          "answer": "x",
          "accepts": [
            "x",
            "左"
          ]
        }
      ],
      "explanation": "最左下顶点一定在凸包上且极角序全位于一侧半平面，无需处理 0 到 2π 回绕。"
    },
    {
      "id": "clrs-ch33-c1",
      "type": "code",
      "title": "实现严格整数叉积 + 包围盒线段相交判定（CLRS 33.1 SEGMENTS-INTERSECT）",
      "desc": "给定两点结构 <code>struct Pt { long long x, y; };</code>，实现 <code>bool segments_intersect(Pt p1, Pt p2, Pt p3, Pt p4)</code>：精确判定闭线段 <code>p1p2</code> 与闭线段 <code>p3p4</code> 是否相交（含 T 形端点相碰与共线重叠）。",
      "starterCode": "struct Pt { long long x, y; };\n\nbool segments_intersect(Pt p1, Pt p2, Pt p3, Pt p4) {\n    return false;\n}",
      "solution": "#include <algorithm>\n\nstruct Pt { long long x, y; };\n\nnamespace {\nlong long dir(Pt a, Pt b, Pt c) {\n    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);\n}\nbool on_seg(Pt a, Pt b, Pt c) { // 已知共线，判 c 是否在线段 ab 上\n    return std::min(a.x, b.x) <= c.x && c.x <= std::max(a.x, b.x) &&\n           std::min(a.y, b.y) <= c.y && c.y <= std::max(a.y, b.y);\n}\n}\n\nbool segments_intersect(Pt p1, Pt p2, Pt p3, Pt p4) {\n    long long d1 = dir(p3, p4, p1), d2 = dir(p3, p4, p2);\n    long long d3 = dir(p1, p2, p3), d4 = dir(p1, p2, p4);\n    auto sgn = [](long long v) { return (v > 0) - (v < 0); };\n    if (sgn(d1) * sgn(d2) < 0 && sgn(d3) * sgn(d4) < 0) return true;\n    if (d1 == 0 && on_seg(p3, p4, p1)) return true;\n    if (d2 == 0 && on_seg(p3, p4, p2)) return true;\n    if (d3 == 0 && on_seg(p1, p2, p3)) return true;\n    if (d4 == 0 && on_seg(p1, p2, p4)) return true;\n    return false;\n}",
      "harness": "#include <iostream>\nint main() {\n    bool c0 = segments_intersect({0,0}, {4,4}, {0,4}, {4,0});     // X 交叉 -> true\n    bool c1 = segments_intersect({0,0}, {2,0}, {2,0}, {5,0});     // 共线端点相接 -> true\n    bool c2 = !segments_intersect({0,0}, {2,0}, {3,0}, {5,0});    // 共线分离 -> false\n    bool c3 = segments_intersect({0,0}, {4,0}, {2,0}, {2,3});     // T 型接触 -> true\n    std::cout << (c0 && c1 && c2 && c3 ? \"@@CASE_PASS:0:all_4\" : \"@@CASE_FAIL:0:4|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "交叉 / 共线接触 / 共线分离 / T 型接触 4 种情形"
      ],
      "explanation": "用 sgn(d1)*sgn(d2) < 0 避免两个大 int64_t 直接相乘再次溢出。"
    },
    {
      "id": "clrs-ch33-c2",
      "type": "code",
      "title": "实现 CLRS 33.4：分治 O(n lg n) 平面最近点对距离平方",
      "desc": "给定平面上的 <code>n &gt;= 2</code> 个整数坐标点 <code>std::vector&lt;Pt&gt;</code>（<code>Pt { long long x, y; }</code>），实现 <code>long long closest_pair_sq(std::vector&lt;Pt&gt; pts)</code>：用 <code>O(n lg n)</code> 分治法（与 2d 带状归并检查）返回最近两个点的欧几里得距离<strong>平方</strong>（若有两点坐标完全重合返回 0）。",
      "starterCode": "#include <vector>\n\nstruct Pt { long long x, y; };\n\nlong long closest_pair_sq(std::vector<Pt> pts) {\n    return 0;\n}",
      "solution": "#include <algorithm>\n#include <cmath>\n#include <limits>\n#include <vector>\n\nstruct Pt { long long x, y; };\n\nnamespace {\nlong long dist2(Pt a, Pt b) {\n    long long dx = a.x - b.x, dy = a.y - b.y;\n    return dx * dx + dy * dy;\n}\nlong long dc_closest(std::vector<Pt>& pts, int l, int r, std::vector<Pt>& strip) {\n    if (r - l <= 3) {\n        long long best = std::numeric_limits<long long>::max();\n        for (int i = l; i < r; ++i) {\n            for (int j = i + 1; j < r; ++j) best = std::min(best, dist2(pts[i], pts[j]));\n        }\n        std::sort(pts.begin() + l, pts.begin() + r, [](Pt a, Pt b) { return a.y < b.y; });\n        return best;\n    }\n    int mid = l + (r - l) / 2;\n    long long midx = pts[mid].x;\n    long long d = std::min(dc_closest(pts, l, mid, strip), dc_closest(pts, mid, r, strip));\n    // 利用 std::inplace_merge 保持整个 [l..r) 按 y 升序归并！\n    std::inplace_merge(pts.begin() + l, pts.begin() + mid, pts.begin() + r,\n                       [](Pt a, Pt b) { return a.y < b.y; });\n    strip.clear();\n    for (int i = l; i < r; ++i) {\n        long long dx = pts[i].x - midx;\n        if (dx * dx < d) strip.push_back(pts[i]);\n    }\n    for (size_t i = 0; i < strip.size(); ++i) {\n        for (size_t j = i + 1; j < strip.size(); ++j) {\n            long long dy = strip[j].y - strip[i].y;\n            if (dy * dy >= d) break; // 只检查最多常数个纵距 < sqrt(d) 的后继点！\n            d = std::min(d, dist2(strip[i], strip[j]));\n        }\n    }\n    return d;\n}\n}\n\nlong long closest_pair_sq(std::vector<Pt> pts) {\n    std::sort(pts.begin(), pts.end(), [](Pt a, Pt b) { return a.x != b.x ? a.x < b.x : a.y < b.y; });\n    std::vector<Pt> strip;\n    strip.reserve(pts.size());\n    return dc_closest(pts, 0, static_cast<int>(pts.size()), strip);\n}",
      "harness": "#include <iostream>\nint main() {\n    long long d0 = closest_pair_sq({{2,3}, {12,30}, {40,50}, {5,1}, {12,10}, {3,4}}); // (2,3) 与 (3,4) -> 2\n    long long d1 = closest_pair_sq({{0,0}, {10,0}, {0,10}, {1,0}}); // 1\n    std::cout << (d0 == 2 ? \"@@CASE_PASS:0:2\" : \"@@CASE_FAIL:0:2|\" + std::to_string(d0)) << \"\\n\";\n    std::cout << (d1 == 1 ? \"@@CASE_PASS:1:1\" : \"@@CASE_FAIL:1:1|\" + std::to_string(d1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "经典 6 点样例最近距平方 -> 2",
        "横距 1 -> 1"
      ],
      "explanation": "归并排序式按 y 维护带内有序性使得整算法免于在递归里反复 std::sort，达到严格 O(n lg n)。"
    }
  ]
};
