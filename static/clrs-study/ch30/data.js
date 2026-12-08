window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch30",
  "chapterNum": "CLRS · 第 30 章",
  "title": "多项式与快速傅里叶变换（FFT 卷积）",
  "prev": {
    "dir": "ch29",
    "label": "第 29 章 · 线性规划与单纯形法"
  },
  "next": {
    "dir": "ch31",
    "label": "第 31 章 · 数论算法（exgcd / CRT / RSA）"
  },
  "sections": [
    {
      "id": "fft-cooley-tukey",
      "title": "单位复根性质与迭代 Cooley-Tukey 位逆序 FFT",
      "lead": "递归 FFT 会导致海量小向量堆分配与缓存失效；CLRS 30.3 节给出的工业做法是先按二进制位反转（Bit-Reversal Permutation）原地重排数组，再从长度 2 -> 4 -> ... -> N 自底向上蝶形迭代！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch30_iterative_fft.cpp",
          "code": "#include <cmath>\n#include <complex>\n#include <iostream>\n#include <numbers>\n#include <vector>\n\nusing C = std::complex<double>;\n\nvoid fft_iterative(std::vector<C>& a, bool invert) {\n    int n = static_cast<int>(a.size());\n    for (int i = 1, j = 0; i < n; ++i) {\n        int bit = n >> 1;\n        for (; j & bit; bit >>= 1) j ^= bit;\n        j ^= bit;\n        if (i < j) std::swap(a[i], a[j]);\n    }\n    for (int len = 2; len <= n; len <<= 1) {\n        double ang = 2.0 * std::numbers::pi / len * (invert ? -1.0 : 1.0);\n        C wlen(std::cos(ang), std::sin(ang));\n        for (int i = 0; i < n; i += len) {\n            C w(1.0, 0.0);\n            for (int j = 0; j < len / 2; ++j) {\n                C u = a[i + j];\n                C v = a[i + j + len / 2] * w;\n                a[i + j] = u + v;\n                a[i + j + len / 2] = u - v;\n                w *= wlen;\n            }\n        }\n    }\n    if (invert) for (C& x : a) x /= n;\n}\n\nstd::vector<long long> poly_mul(const std::vector<int>& A, const std::vector<int>& B) {\n    int sz = 1;\n    while (sz < static_cast<int>(A.size() + B.size())) sz <<= 1;\n    std::vector<C> fa(A.begin(), A.end()), fb(B.begin(), B.end());\n    fa.resize(sz); fb.resize(sz);\n    fft_iterative(fa, false); fft_iterative(fb, false);\n    for (int i = 0; i < sz; ++i) fa[i] *= fb[i];\n    fft_iterative(fa, true);\n    std::vector<long long> res(A.size() + B.size() - 1);\n    for (size_t i = 0; i < res.size(); ++i) res[i] = std::llround(fa[i].real());\n    return res;\n}\n\nint main() {\n    // (1 + 2x + 3x^2) * (4 + 5x) = 4 + 13x + 22x^2 + 15x^3\n    auto p = poly_mul({1, 2, 3}, {4, 5});\n    for (long long c : p) std::cout << c << ' ';\n    std::cout << '\\n';\n    return 0;\n}",
          "expected": "4 13 22 15 "
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 30 章避坑总结",
      "lead": "写 FFT 最容易丢精度或下标错位的坑。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "FFT 扩展长度 sz 没有至少开到 deg(A) + deg(B) + 1 以上的 2 的幂次",
          "body": "如果长度开小了，循环卷积会折绕（Wrap-around）把高次项结果加到低次项上污染答案！"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "浮点转整数忘记四舍五入 std::llround 而直接 static_cast<long long>",
          "body": "实部算出 <code>12.9999999999</code> 若直接截断会变成错误值 <code>12</code>，务必用 <code>std::llround</code>（或者在模质数如 998244353 下使用完全无精度损失的整数原根 NTT）。"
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
      "id": "clrs-ch30-q1",
      "type": "chooser",
      "title": "FFT 能把多项式求值的时间从 O(n²) 降到 O(n lg n)，依靠的是选取哪组特殊求值点使得偶数次与奇数次递归子问题在平方后高度重合？",
      "options": [
        "连续整数 0, 1, ..., n-1",
        "复数 n 次单位根 ω_n^k = e^{2πik/n}（其平方恰好塌缩为 n/2 次单位根，且正负对称满足折半引理！）",
        "素数序列",
        "随机浮点数"
      ],
      "answer": 1,
      "explanation": "消去引理与折半引理使得 n 个复数点平方后个数瞬间减半为 n/2 个！"
    },
    {
      "id": "clrs-ch30-q2",
      "type": "chooser",
      "title": "逆快速傅里叶变换（IFFT，从点值恢复回系数）只需对正变换 FFT 代码做哪两处微小改动即可等价得到？",
      "options": [
        "重构全部蝶形公式",
        "将单位根换成共轭 ω_n^{-1}（即角度取反），并在最后将结果整体除以 n",
        "只把数组反转",
        "把乘法改成加法"
      ],
      "answer": 1,
      "explanation": "CLRS 定理 30.7 证明离散傅里叶矩阵 V_n 的逆恰好等于 (1/n) · 共轭(V_n)。"
    },
    {
      "id": "clrs-ch30-q3",
      "type": "chooser",
      "title": "对于 n=8 的迭代 FFT 位逆序重排（Bit-Reversal Permutation），原下标 `1 (二进制 001)` 与 `3 (011)` 在重排后分别移动到哪两个下标？",
      "options": [
        "1 和 3",
        "4 (100) 和 6 (110)",
        "2 和 6",
        "7 和 5"
      ],
      "answer": 1,
      "explanation": "3 位二进制按镜像对称翻转：001 -> 100 (4)，011 -> 110 (6)。"
    },
    {
      "id": "clrs-ch30-q4",
      "type": "chooser",
      "title": "当卷积多项式系数达到 10^15 且需要在模 998244353 下计算精确无浮点舍入误差的乘积时，工程/ACM 常把复单位根替换为？",
      "options": [
        "double 换 long double",
        "有限域 F_p 下的原根 g^{ (p-1)/n } mod p（数论变换 NTT）",
        "回到 O(n²)",
        "矩阵乘法"
      ],
      "answer": 1,
      "explanation": "998244353 = 119 * 2^23 + 1 且原根 g = 3，完整保留全部单位根性质且全程整数取模无精度误差。"
    },
    {
      "id": "clrs-ch30-f1",
      "type": "fill",
      "title": "在 ____ 表示下，两个多项式的乘法只需将对应点逐点相乘 O(n) 即可完成",
      "code": "// Pointwise O(n) multiplication requires ____-value representation",
      "blanks": [
        {
          "answer": "点值",
          "accepts": [
            "点值",
            "point",
            "Point"
          ]
        }
      ],
      "explanation": "系数表求和 O(n) 乘法 O(n²)；点值表求和与乘法都只要 O(n)。"
    },
    {
      "id": "clrs-ch30-f2",
      "type": "fill",
      "title": "在蝶形操作计算 y_k = u + w*v 与 y_{k+n/2} = u - w*v 时，乘数 w = ω_n^k 被称为 ____ 因子（Twiddle Factor）",
      "code": "// Multiplier omega_n^k inside butterfly is called the ____ factor",
      "blanks": [
        {
          "answer": "旋转",
          "accepts": [
            "旋转",
            "twiddle",
            "Twiddle"
          ]
        }
      ],
      "explanation": "CLRS 中文版也称旋转因子 / 主单位根幂次。"
    },
    {
      "id": "clrs-ch30-f3",
      "type": "fill",
      "title": "如果直接用浮点复数 FFT 卷积计算大整数乘法，每一步后必须把超过 10 的进位向高位传递，并注意取实部时调用 std::____ 防止 .9999 被截断",
      "code": "// Safe integer extraction after IFFT: std::____(val.real())",
      "blanks": [
        {
          "answer": "llround",
          "accepts": [
            "llround",
            "round"
          ]
        }
      ],
      "explanation": "由于正余弦存在微小的 1e-13 浮点误差，llround 最稳妥。"
    },
    {
      "id": "clrs-ch30-c1",
      "type": "code",
      "title": "用 FFT 实现 O(n lg n) 十进制大整数乘法（字符串乘法）",
      "desc": "给定两个非负整数十进制字符串 <code>a, b</code>（长度可达数万位），利用迭代 FFT 卷积并进位，实现 <code>std::string big_mul_fft(std::string_view a, std::string_view b)</code> 返回精确乘积字符串（注意处理前导零如乘以 <code>\"0\"</code> 返回 <code>\"0\"</code>）。",
      "starterCode": "#include <string>\n#include <string_view>\n\nstd::string big_mul_fft(std::string_view a, std::string_view b) {\n    return \"0\";\n}",
      "solution": "#include <algorithm>\n#include <cmath>\n#include <complex>\n#include <numbers>\n#include <string>\n#include <string_view>\n#include <vector>\n\nnamespace {\nusing Cd = std::complex<double>;\nvoid fft_c(std::vector<Cd>& a, bool inv) {\n    int n = static_cast<int>(a.size());\n    for (int i = 1, j = 0; i < n; ++i) {\n        int bit = n >> 1;\n        for (; j & bit; bit >>= 1) j ^= bit;\n        j ^= bit;\n        if (i < j) std::swap(a[i], a[j]);\n    }\n    for (int len = 2; len <= n; len <<= 1) {\n        double ang = 2.0 * std::numbers::pi / len * (inv ? -1.0 : 1.0);\n        Cd wl(std::cos(ang), std::sin(ang));\n        for (int i = 0; i < n; i += len) {\n            Cd w(1.0, 0.0);\n            for (int j = 0; j < len / 2; ++j) {\n                Cd u = a[i + j], v = a[i + j + len / 2] * w;\n                a[i + j] = u + v;\n                a[i + j + len / 2] = u - v;\n                w *= wl;\n            }\n        }\n    }\n    if (inv) for (auto& x : a) x /= n;\n}\n}\n\nstd::string big_mul_fft(std::string_view a, std::string_view b) {\n    if (a == \"0\" || b == \"0\") return \"0\";\n    int n = 1;\n    while (n < static_cast<int>(a.size() + b.size())) n <<= 1;\n    std::vector<Cd> fa(n), fb(n);\n    for (size_t i = 0; i < a.size(); ++i) fa[i] = static_cast<double>(a[a.size() - 1 - i] - '0');\n    for (size_t i = 0; i < b.size(); ++i) fb[i] = static_cast<double>(b[b.size() - 1 - i] - '0');\n    fft_c(fa, false); fft_c(fb, false);\n    for (int i = 0; i < n; ++i) fa[i] *= fb[i];\n    fft_c(fa, true);\n\n    std::vector<long long> digits(n + 1, 0);\n    for (int i = 0; i < n; ++i) digits[i] = std::llround(fa[i].real());\n    for (int i = 0; i < n; ++i) {\n        digits[i + 1] += digits[i] / 10;\n        digits[i] %= 10;\n    }\n    int high = n;\n    while (high > 0 && digits[high] == 0) --high;\n    std::string out;\n    out.reserve(high + 1);\n    for (int i = high; i >= 0; --i) out.push_back(static_cast<char>('0' + digits[i]));\n    return out;\n}",
      "harness": "#include <iostream>\nint main() {\n    std::string r0 = big_mul_fft(\"123456789\", \"987654321\"); // 121932631112635269\n    std::string r1 = big_mul_fft(\"999999999999999\", \"0\");\n    std::cout << (r0 == \"121932631112635269\" ? \"@@CASE_PASS:0:121932631112635269\" : \"@@CASE_FAIL:0:mismatch|\" + r0) << \"\\n\";\n    std::cout << (r1 == \"0\" ? \"@@CASE_PASS:1:0\" : \"@@CASE_FAIL:1:0|\" + r1) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "9位×9位 FFT 高精乘法 -> 121932631112635269",
        "乘 0 返回 \"0\""
      ],
      "explanation": "把十进制数逆序写成多项式系数后直接 FFT 卷积并十进制进位，速度从 O(n²) 跃升为 O(n lg n)。"
    },
    {
      "id": "clrs-ch30-c2",
      "type": "code",
      "title": "利用数论变换 NTT（mod 998244353, g=3）实现零浮点误差多项式乘法",
      "desc": "在模 <code>MOD = 998244353</code> 下实现纯整数无浮点误差的 NTT 卷积函数 <code>std::vector&lt;long long&gt; poly_mul_ntt(const std::vector&lt;long long&gt;&amp; A, const std::vector&lt;long long&gt;&amp; B)</code>，返回乘积各项模 <code>998244353</code> 结果。",
      "starterCode": "#include <vector>\n\nstd::vector<long long> poly_mul_ntt(const std::vector<long long>& A, const std::vector<long long>& B) {\n    return {};\n}",
      "solution": "#include <algorithm>\n#include <vector>\n\nnamespace {\nconstexpr long long MOD = 998244353LL;\nlong long qpow(long long a, long long e) {\n    long long r = 1;\n    a %= MOD;\n    while (e > 0) {\n        if (e & 1) r = r * a % MOD;\n        a = a * a % MOD;\n        e >>= 1;\n    }\n    return r;\n}\nvoid ntt(std::vector<long long>& a, bool inv) {\n    int n = static_cast<int>(a.size());\n    for (int i = 1, j = 0; i < n; ++i) {\n        int bit = n >> 1;\n        for (; j & bit; bit >>= 1) j ^= bit;\n        j ^= bit;\n        if (i < j) std::swap(a[i], a[j]);\n    }\n    for (int len = 2; len <= n; len <<= 1) {\n        long long wlen = qpow(inv ? qpow(3, MOD - 2) : 3, (MOD - 1) / len);\n        for (int i = 0; i < n; i += len) {\n            long long w = 1;\n            for (int j = 0; j < len / 2; ++j) {\n                long long u = a[i + j];\n                long long v = a[i + j + len / 2] * w % MOD;\n                a[i + j] = (u + v >= MOD) ? (u + v - MOD) : (u + v);\n                a[i + j + len / 2] = (u - v < 0) ? (u - v + MOD) : (u - v);\n                w = w * wlen % MOD;\n            }\n        }\n    }\n    if (inv) {\n        long long inv_n = qpow(n, MOD - 2);\n        for (auto& x : a) x = x * inv_n % MOD;\n    }\n}\n}\n\nstd::vector<long long> poly_mul_ntt(const std::vector<long long>& A, const std::vector<long long>& B) {\n    if (A.empty() || B.empty()) return {};\n    int sz = 1, need = static_cast<int>(A.size() + B.size() - 1);\n    while (sz < need) sz <<= 1;\n    std::vector<long long> fa(sz, 0), fb(sz, 0);\n    for (size_t i = 0; i < A.size(); ++i) fa[i] = (A[i] % MOD + MOD) % MOD;\n    for (size_t i = 0; i < B.size(); ++i) fb[i] = (B[i] % MOD + MOD) % MOD;\n    ntt(fa, false); ntt(fb, false);\n    for (int i = 0; i < sz; ++i) fa[i] = fa[i] * fb[i] % MOD;\n    ntt(fa, true);\n    fa.resize(need);\n    return fa;\n}",
      "harness": "#include <iostream>\nint main() {\n    auto r0 = poly_mul_ntt({100000, 200000}, {300000, 400000});\n    // 30000000000 % 998244353 = 52669410\n    long long c0 = (100000LL * 300000LL) % 998244353LL;\n    long long c1 = (100000LL * 400000LL + 200000LL * 300000LL) % 998244353LL;\n    long long c2 = (200000LL * 400000LL) % 998244353LL;\n    bool ok = r0.size() == 3 && r0[0] == c0 && r0[1] == c1 && r0[2] == c2;\n    std::cout << (ok ? \"@@CASE_PASS:0:ntt_exact\" : \"@@CASE_FAIL:0:ntt|err\") << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "大系数 mod 998244353 精确整数 NTT 卷积"
      ],
      "explanation": "NTT 用 g^{(p-1)/len} mod p 完美替换掉三角函数，零浮点误差且能轻松承载 10^18 级取模系数。"
    }
  ]
};
