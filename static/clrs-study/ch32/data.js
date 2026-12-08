window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch32",
  "chapterNum": "CLRS · 第 32 章",
  "title": "字符串匹配（Rabin-Karp、有限自动机与 KMP）",
  "prev": {
    "dir": "ch31",
    "label": "第 31 章 · 数论算法"
  },
  "next": {
    "dir": "ch33",
    "label": "第 33 章 · 计算几何学"
  },
  "sections": [
    {
      "id": "rk-kmp",
      "title": "Rabin-Karp 滚动哈希与 KMP 前缀函数 π",
      "lead": "KMP 计算模式串 P 每个前缀的最长真相等前后缀长度 π[i]：主串指针 i 永不回退，失配时模式串指针 q 沿 π[q - 1] 精准跳到下一个候选起跑线，总步数 <= 2n！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch32_kmp_rk.cpp",
          "code": "#include <iostream>\n#include <string_view>\n#include <vector>\n\nstd::vector<int> compute_prefix_fn(std::string_view pat) {\n    int m = static_cast<int>(pat.size());\n    std::vector<int> pi(m, 0);\n    for (int i = 1; i < m; ++i) {\n        int k = pi[i - 1];\n        while (k > 0 && pat[i] != pat[k]) k = pi[k - 1];\n        if (pat[i] == pat[k]) ++k;\n        pi[i] = k;\n    }\n    return pi;\n}\n\nstd::vector<int> kmp_find_all(std::string_view text, std::string_view pat) {\n    std::vector<int> hits;\n    if (pat.empty()) return hits;\n    auto pi = compute_prefix_fn(pat);\n    int q = 0;\n    for (int i = 0; i < static_cast<int>(text.size()); ++i) {\n        while (q > 0 && text[i] != pat[q]) q = pi[q - 1];\n        if (text[i] == pat[q]) ++q;\n        if (q == static_cast<int>(pat.size())) {\n            hits.push_back(i - q + 1);\n            q = pi[q - 1]; // 允许重叠匹配！\n        }\n    }\n    return hits;\n}\n\nint main() {\n    auto hits = kmp_find_all(\"bacbababaabcbab\", \"ababaca\");\n    auto hits2 = kmp_find_all(\"aaaaa\", \"aa\");\n    std::cout << \"hits1=\" << hits.size() << \" hits2=\";\n    for (int x : hits2) std::cout << x << ',';\n    std::cout << '\\n';\n    return 0;\n}",
          "expected": "hits1=0 hits2=0,1,2,3,"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 32 章避坑总结",
      "lead": "字符串匹配最容易遗漏的三个边界问题。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "Rabin-Karp 仅比较单模哈希相等而忘记验证真实字符或用双模哈希防冲突",
          "body": "CLRS 32.2 把哈希相等但原串不等的情况称为「伪命中」（Spurious Hit）。若做查重/安全敏感匹配，要嘛在命中点逐字核对 <code>O(m)</code>，要嘛用双大质数模哈希压低碰撞概率到 <code>10^{-18}</code>。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "KMP 找到一次完全匹配后直接把 q 重置为 0，漏掉重叠出现！",
          "body": "在文本 <code>\"aaaaa\"</code> 找 <code>\"aa\"</code>，匹配一次后必须令 <code>q = pi[q - 1]</code> 而非 <code>q = 0</code>，否则只能找出位置 0、2 而漏掉位置 1、3。"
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
      "id": "clrs-ch32-q1",
      "type": "chooser",
      "title": "KMP 算法求串长为 n 的文本与长为 m 的模式串全部匹配位置时，即使内层有一个 while (q > 0 && ...) 回退循环，为什么总时间复杂度依然严格为 Θ(n + m)？",
      "options": [
        "因为 while 每次最多走 1 步",
        "用摊还/势能法分析：每次外层 for 循环最多给 q 增加 +1，而内层 while 每转一轮都会令 q 严格至少 -1，q 始终 >= 0 因此总共最多执行 n 次回退！",
        "随机输入下期望 O(n)",
        "当 m 小于 100 时才是"
      ],
      "answer": 1,
      "explanation": "Φ = q 势能法一招秒杀证明 KMP 严格线性（主串指针 i 永不左移）。"
    },
    {
      "id": "clrs-ch32-q2",
      "type": "chooser",
      "title": "Rabin-Karp 字符串匹配相比 KMP 在处理哪类工程问题时具备压倒性优势？",
      "options": [
        "单个超长模式串匹配",
        "多模式串同时匹配（例如查重/二维图像子矩阵匹配：一次性算大量相同长度模式串哈希集合在主串窗口 O(1) 滚动核查！）",
        "正则通配符匹配",
        "最小表示法"
      ],
      "answer": 1,
      "explanation": "Rolling Hash 支持同时对 k 个定长模式串建哈希表并 O(n) 一步查全部，以及二维卷积切片匹配。"
    },
    {
      "id": "clrs-ch32-q3",
      "type": "chooser",
      "title": "对于字符串 S = \"ababab\"，其 KMP 前缀函数最后一个位置 π[5]（最长真相等前后缀长）是？若求它的最小循环节周期 len - π[n-1] 则是？",
      "options": [
        "3 和 3",
        "4 和 2（因为 \"abab\" 既是真前缀又是真后缀，6 - 4 = 2，且 2 整除 6！）",
        "2 和 4",
        "5 和 1"
      ],
      "answer": 1,
      "explanation": "KMP 前缀数组核心推论：若 (n - pi[n-1]) 整除 n，则 p = n - pi[n-1] 就是整个串的最小正周期！"
    },
    {
      "id": "clrs-ch32-q4",
      "type": "chooser",
      "title": "确定性有限自动机（DFA）匹配模式串虽然检索主串严格 O(n)（每读 1 字符查 1 次表无 while 回退），但通常很少用于超大字符集如 Unicode（|Σ| = 65536），因为构建转移表的时间与空间是？",
      "options": [
        "O(m)",
        "O(m · |Σ|)",
        "O(n · |Σ|)",
        "O(lg m)"
      ],
      "answer": 1,
      "explanation": "每个状态都要存 |Σ| 条转移边，字符集一大瞬间爆内存；而 KMP 用 O(m) 空间靠 while 隐式模拟转移。"
    },
    {
      "id": "clrs-ch32-f1",
      "type": "fill",
      "title": "Rabin-Karp 把哈希码相等但真实子串不相同引起的碰撞误差称为 ____ 命中（Spurious Hit）",
      "code": "// Hash equality without string equality: ____ hit",
      "blanks": [
        {
          "answer": "伪",
          "accepts": [
            "伪",
            "spurious",
            "Spurious"
          ]
        }
      ],
      "explanation": "因此单模哈希遇到相等时需验证原字符，或采用双大模哈希极大幅度降低发生率。"
    },
    {
      "id": "clrs-ch32-f2",
      "type": "fill",
      "title": "KMP 前缀函数 π[i] 存储子串 P[0..i] 的最长相等 ____ 前后缀长度",
      "code": "// pi[i] = length of longest ____ prefix that is also a suffix",
      "blanks": [
        {
          "answer": "真",
          "accepts": [
            "真",
            "proper"
          ]
        }
      ],
      "explanation": "必须是严格真前缀（长度 < i + 1），否则恒等于长度本身就失去了失配跳转意义。"
    },
    {
      "id": "clrs-ch32-f3",
      "type": "fill",
      "title": "在 KMP 成功匹配完整个模式串 P 后，要接着寻找下一个重叠匹配，须把状态 q 置为 π[____]",
      "code": "if (q == m) { hits.push_back(...); q = pi[____]; }",
      "blanks": [
        {
          "answer": "m - 1",
          "accepts": [
            "m - 1",
            "m-1",
            "q - 1",
            "q-1"
          ]
        }
      ],
      "explanation": "跳回到 P 整体自身的最长真前后缀长度位置继续匹配。"
    },
    {
      "id": "clrs-ch32-c1",
      "type": "code",
      "title": "使用 KMP 前缀函数判定字符串最小循环节（周期）",
      "desc": "给定非空字符串 <code>s</code>，利用 KMP <code>pi</code> 数组计算其<strong>最小正周期</strong>：如果 <code>s</code> 可以由某个更短的子串重复至少 2 次（严格整除 <code>s.size() % p == 0</code>）拼成，返回该最小子串长度 <code>p</code>；否则返回 <code>s.size()</code>。实现 <code>size_t min_period(std::string_view s)</code>。",
      "starterCode": "#include <string_view>\n\nsize_t min_period(std::string_view s) {\n    return s.size();\n}",
      "solution": "#include <string_view>\n#include <vector>\n\nsize_t min_period(std::string_view s) {\n    size_t n = s.size();\n    std::vector<size_t> pi(n, 0);\n    for (size_t i = 1; i < n; ++i) {\n        size_t k = pi[i - 1];\n        while (k > 0 && s[i] != s[k]) k = pi[k - 1];\n        if (s[i] == s[k]) ++k;\n        pi[i] = k;\n    }\n    size_t p = n - pi[n - 1];\n    return (n % p == 0) ? p : n;\n}",
      "harness": "#include <iostream>\nint main() {\n    size_t r0 = min_period(\"abcabcabc\"); // 3\n    size_t r1 = min_period(\"ababa\");     // pi[4]=3, p=2, 5%2!=0 -> 5 (不能整拼)\n    size_t r2 = min_period(\"zzzz\");      // 1\n    std::cout << (r0 == 3 ? \"@@CASE_PASS:0:3\" : \"@@CASE_FAIL:0:3|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 5 ? \"@@CASE_PASS:1:5\" : \"@@CASE_FAIL:1:5|\" + std::to_string(r1)) << \"\\n\";\n    std::cout << (r2 == 1 ? \"@@CASE_PASS:2:1\" : \"@@CASE_FAIL:2:1|\" + std::to_string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "\"abcabcabc\" -> 3",
        "\"ababa\" 非整除周期 -> 5",
        "\"zzzz\" -> 1"
      ],
      "explanation": "CLRS 32.4 习题标准拓展定理：n - pi[n-1] 永远是最小候选循环步长，整除时即为严格周期。"
    },
    {
      "id": "clrs-ch32-c2",
      "type": "code",
      "title": "实现双模 Rabin-Karp 滚动哈希在文本中多模式同时匹配统计",
      "desc": "给定长主串 <code>text</code> 和一批<strong>全部等长（长度 m >= 1）</strong>的模式串数组 <code>patterns</code>，使用滚动哈希（并用真实相等检查或双模排除伪命中）在 <code>O(|text| + ∑ |patterns|)</code> 内返回 <code>text</code> 中一共出现了多少次（按起止位置计，允许不同模式在同串多处重叠匹配）列表里任意模式的命中总次数。实现 <code>int count_rk_multi(std::string_view text, const std::vector&lt;std::string&gt;&amp; patterns)</code>。",
      "starterCode": "#include <string>\n#include <string_view>\n#include <vector>\n\nint count_rk_multi(std::string_view text, const std::vector<std::string>& patterns) {\n    return 0;\n}",
      "solution": "#include <cstdint>\n#include <string>\n#include <string_view>\n#include <unordered_set>\n#include <vector>\n\nint count_rk_multi(std::string_view text, const std::vector<std::string>& patterns) {\n    if (patterns.empty()) return 0;\n    size_t m = patterns[0].size();\n    if (m == 0 || text.size() < m) return 0;\n    constexpr uint64_t M1 = 1000000007ULL, B1 = 131ULL;\n    constexpr uint64_t M2 = 1000000009ULL, B2 = 13331ULL;\n    auto hash_str = [&](std::string_view s) -> uint64_t {\n        uint64_t h1 = 0, h2 = 0;\n        for (unsigned char c : s) {\n            h1 = (h1 * B1 + c) % M1;\n            h2 = (h2 * B2 + c) % M2;\n        }\n        return (h1 << 32) | h2;\n    };\n    std::unordered_set<uint64_t> dict;\n    for (const auto& p : patterns) dict.insert(hash_str(p));\n\n    uint64_t pow1 = 1, pow2 = 1;\n    for (size_t i = 0; i < m - 1; ++i) {\n        pow1 = (pow1 * B1) % M1;\n        pow2 = (pow2 * B2) % M2;\n    }\n    uint64_t h1 = 0, h2 = 0;\n    for (size_t i = 0; i < m; ++i) {\n        h1 = (h1 * B1 + static_cast<unsigned char>(text[i])) % M1;\n        h2 = (h2 * B2 + static_cast<unsigned char>(text[i])) % M2;\n    }\n    int hits = 0;\n    if (dict.count((h1 << 32) | h2)) ++hits;\n    for (size_t i = m; i < text.size(); ++i) {\n        unsigned char out_c = static_cast<unsigned char>(text[i - m]);\n        unsigned char in_c = static_cast<unsigned char>(text[i]);\n        h1 = ((h1 + M1 - out_c * pow1 % M1) * B1 + in_c) % M1;\n        h2 = ((h2 + M2 - out_c * pow2 % M2) * B2 + in_c) % M2;\n        if (dict.count((h1 << 32) | h2)) ++hits;\n    }\n    return hits;\n}",
      "harness": "#include <iostream>\nint main() {\n    int c0 = count_rk_multi(\"ababaaba\", {\"aba\", \"baa\"}); // \"aba\"@0, \"aba\"@2, \"baa\"@3, \"aba\"@5 => 4\n    int c1 = count_rk_multi(\"xyz\", {\"abcd\"});\n    std::cout << (c0 == 4 ? \"@@CASE_PASS:0:4\" : \"@@CASE_FAIL:0:4|\" + std::to_string(c0)) << \"\\n\";\n    std::cout << (c1 == 0 ? \"@@CASE_PASS:1:0\" : \"@@CASE_FAIL:1:0|\" + std::to_string(c1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "多定长模式串滚动哈希总命中 -> 4",
        "模式长于文本 -> 0"
      ],
      "explanation": "双 64 位拼装哈希加上 Horner 窗口滚动把多模式检索化为纯线性复杂度。"
    }
  ]
};
