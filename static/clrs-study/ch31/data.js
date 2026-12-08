window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "clrs-ch31",
  "chapterNum": "CLRS · 第 31 章",
  "title": "数论算法（exgcd、CRT、RSA 与 Miller-Rabin）",
  "prev": {
    "dir": "ch30",
    "label": "第 30 章 · 多项式与快速傅里叶变换"
  },
  "next": {
    "dir": "ch32",
    "label": "第 32 章 · 字符串匹配（Rabin-Karp/自动机/KMP）"
  },
  "sections": [
    {
      "id": "exgcd-miller-rabin",
      "title": "exgcd 乘法逆元、64 位模乘与 Miller-Rabin 二次探测定理",
      "lead": "当模数高达 10^{18} 时，两数直接相乘会爆掉 64 位 uint64_t，在 GCC/Clang x86-64 上使用 __uint128_t 可单步安全取模！结合费马小定理 + 二次探测定理（对 a^{d·2^r} 连续平方遇 1 前若非 ±1 则为合数），7 个确定基底即可 100% 无误判 2^{64} 以内所有整数！",
      "blocks": [
        {
          "type": "code",
          "name": "clrs_ch31_number_theory.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n\nint64_t exgcd(int64_t a, int64_t b, int64_t& x, int64_t& y) {\n    if (b == 0) { x = 1; y = 0; return a; }\n    int64_t d = exgcd(b, a % b, y, x);\n    y -= (a / b) * x;\n    return d;\n}\n\nuint64_t mul_mod(uint64_t a, uint64_t b, uint64_t m) {\n    return static_cast<uint64_t>(static_cast<unsigned __int128>(a) * b % m);\n}\n\nuint64_t pow_mod(uint64_t a, uint64_t e, uint64_t m) {\n    uint64_t r = 1 % m;\n    a %= m;\n    while (e > 0) {\n        if (e & 1) r = mul_mod(r, a, m);\n        a = mul_mod(a, a, m);\n        e >>= 1;\n    }\n    return r;\n}\n\nbool is_prime_u64(uint64_t n) {\n    if (n < 2) return false;\n    for (uint64_t p : {2ULL, 3ULL, 5ULL, 7ULL, 11ULL, 13ULL, 17ULL, 19ULL, 23ULL, 29ULL, 31ULL, 37ULL}) {\n        if (n == p) return true;\n        if (n % p == 0) return false;\n    }\n    uint64_t d = n - 1;\n    int s = 0;\n    while ((d & 1) == 0) { d >>= 1; ++s; }\n    for (uint64_t a : {2ULL, 325ULL, 9375ULL, 28178ULL, 450775ULL, 9780504ULL, 1795265022ULL}) {\n        if (a % n == 0) continue;\n        uint64_t x = pow_mod(a, d, n);\n        if (x == 1 || x == n - 1) continue;\n        bool composite = true;\n        for (int r = 1; r < s; ++r) {\n            x = mul_mod(x, x, n);\n            if (x == n - 1) { composite = false; break; }\n        }\n        if (composite) return false;\n    }\n    return true;\n}\n\nint main() {\n    int64_t x, y;\n    int64_t g = exgcd(3, 20, x, y);\n    int64_t inv3 = (x % 20 + 20) % 20;\n    std::cout << \"gcd=\" << g << \" inv3_mod20=\" << inv3\n              << \" isPrime(1000000000000000003)=\" << is_prime_u64(1000000000000000003ULL)\n              << \" isPrime(561)=\" << is_prime_u64(561) << '\\n';\n    return 0;\n}",
          "expected": "gcd=1 inv3_mod20=7 isPrime(1000000000000000003)=1 isPrime(561)=0"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CLRS 第 31 章避坑总结",
      "lead": "数论算术最易爆掉的溢出与卡迈克尔数漏洞。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "仅用单次费马小定理 a^{n-1} ≡ 1 (mod n) 判素数而被 561 等 Carmichael 数欺骗",
          "body": "<code>561 = 3 × 11 × 17</code> 对所有与它互素的底数都满足 <code>a^{560} ≡ 1 (mod 561)</code>！必须使用结合「非平凡平方根检测」的 <strong>Miller-Rabin</strong>（561 在第一步即现原形）。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "用费马小定理 a^{p-2} mod p 求逆元却没注意 p 并非素数",
          "body": "当模数不是素数（仅需满足 <code>gcd(a, m) == 1</code>）时，费马小定理直接错误；请使用永远通用可靠的扩展欧几里得 <code>exgcd</code> 求逆元。"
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
      "id": "clrs-ch31-q1",
      "type": "chooser",
      "title": "Miller-Rabin 素性测试为什么即使面对 561、1105 这类能彻底骗过费马测试的卡迈克尔（Carmichael）合数也能精准识破？",
      "options": [
        "因为它跑得更多轮",
        "利用模奇素数 p 下 1 的平方根只有 +1 和 -1；若连续平方途中发现 x != ±1 但 x² ≡ 1 (mod n)，立即暴露 n 必是合数（二次探测定理）",
        "因为枚举了所有小因子",
        "用了高精除法"
      ],
      "answer": 1,
      "explanation": "只要 x² ≡ 1 (mod n) 且 x != ±1，就导出 gcd(x-1, n) 是 n 的非平凡真因子！"
    },
    {
      "id": "clrs-ch31-q2",
      "type": "chooser",
      "title": "RSA 非对称加密中选择两大素数 p, q 令 n = p·q、欧拉函数 φ(n) = (p-1)(q-1) 后，私钥指数 d 是公钥指数 e 满足什么关系的解？",
      "options": [
        "d = e + φ(n)",
        "e · d ≡ 1 (mod φ(n))（由 exgcd 求出 e 模 φ(n) 的乘法逆元）",
        "d = e^2 mod n",
        "d = gcd(e, n)"
      ],
      "answer": 1,
      "explanation": "因此 M^{e·d} = M^{1 + k·φ(n)} ≡ M (mod n) 由欧拉定理在加密后完美解密还原。"
    },
    {
      "id": "clrs-ch31-q3",
      "type": "chooser",
      "title": "求方程 `a · x ≡ 1 (mod m)` 在一般整数模数 m 下存在唯一逆元的充要条件是？",
      "options": [
        "m 必须是素数",
        "gcd(a, m) == 1（a 与 m 互素）",
        "a < m",
        "m 为奇数"
      ],
      "answer": 1,
      "explanation": "裴蜀定理 ax + my = gcd(a,m) 告诉我们有解当且仅当 gcd(a,m) 整除右端 1，即互素。"
    },
    {
      "id": "clrs-ch31-q4",
      "type": "chooser",
      "title": "中国剩余定理（CRT）把一个对大合数 `M = m_1 * m_2 * ... * m_k`（两两互素）取模运算等价分解为对各 `m_i` 独立算余数。其核心思想是能以怎样的复杂度解线性同余方程组 `x ≡ a_i (mod m_i)`？",
      "options": [
        "O(M)",
        "通过各自 M_i = M/m_i 及其逆元 M_i^{-1} mod m_i 在 O(k² lg M) 内直接构造唯一特解",
        "指数时间",
        "只能枚举"
      ],
      "answer": 1,
      "explanation": "CLRS 定理 31.27 给出的显式重构公式在密码学多精度并行加速与 RSA Decryption CRT 优化（快 4 倍）中极其常用。"
    },
    {
      "id": "clrs-ch31-f1",
      "type": "fill",
      "title": "由裴蜀定理，线性不定方程 a*x + b*y = c 有整数解当且仅当 ____ 整除 c",
      "code": "// ax + by = c has integer solution iff ____ divides c",
      "blanks": [
        {
          "answer": "gcd(a, b)",
          "accepts": [
            "gcd(a, b)",
            "gcd(a,b)",
            "(a,b)"
          ]
        }
      ],
      "explanation": "CLRS 推论 31.4：所有 a*x + b*y 线性组合的最小正整数正好是 gcd(a, b)。"
    },
    {
      "id": "clrs-ch31-f2",
      "type": "fill",
      "title": "在 RSA 算法中即使公开了模数 n = p*q 与公钥指数 e，攻击者不知道 ____ 依然极难在多项式时间内求出私钥 d",
      "code": "// Attacker needs factorization of n to learn ____ = (p-1)(q-1)",
      "blanks": [
        {
          "answer": "φ(n)",
          "accepts": [
            "φ(n)",
            "phi(n)",
            "(p-1)(q-1)"
          ]
        }
      ],
      "explanation": "大整数分解困难性保护着 φ(n) 不泄露。"
    },
    {
      "id": "clrs-ch31-f3",
      "type": "fill",
      "title": "CLRS 31.2-7 证明连续两个斐波那契数 F_{k+1}, F_k 作为输入会让欧几里得算法步数到达 ____ 的最坏上界",
      "code": "// Lame's Theorem: consecutive ____ numbers are worst-case inputs for gcd",
      "blanks": [
        {
          "answer": "斐波那契",
          "accepts": [
            "斐波那契",
            "Fibonacci",
            "fibonacci"
          ]
        }
      ],
      "explanation": "拉梅定理表明 euclid(F_{k+1}, F_k) 精确执行 k 步。"
    },
    {
      "id": "clrs-ch31-c1",
      "type": "code",
      "title": "实现一般模数中国剩余定理（CRT）同余方程组求解",
      "desc": "给定两两互素的正整数模数数组 <code>m</code> 与对应余数数组 <code>r</code>（保证总乘积 M < 10^15），利用 <code>exgcd</code> 实现 <code>int64_t crt_solve(const std::vector&lt;int64_t&gt;&amp; r, const std::vector&lt;int64_t&gt;&amp; m)</code> 返回落在 <code>[0, M-1]</code> 内的唯一解。",
      "starterCode": "#include <cstdint>\n#include <vector>\n\nint64_t crt_solve(const std::vector<int64_t>& r, const std::vector<int64_t>& m) {\n    return 0;\n}",
      "solution": "#include <cstdint>\n#include <vector>\n\nnamespace {\nint64_t exgcd_crt(int64_t a, int64_t b, int64_t& x, int64_t& y) {\n    if (b == 0) { x = 1; y = 0; return a; }\n    int64_t d = exgcd_crt(b, a % b, y, x);\n    y -= (a / b) * x;\n    return d;\n}\n}\n\nint64_t crt_solve(const std::vector<int64_t>& r, const std::vector<int64_t>& m) {\n    int64_t M = 1;\n    for (int64_t mi : m) M *= mi;\n    unsigned __int128 ans = 0;\n    for (size_t i = 0; i < m.size(); ++i) {\n        int64_t Mi = M / m[i];\n        int64_t inv, y;\n        exgcd_crt(Mi, m[i], inv, y);\n        inv = (inv % m[i] + m[i]) % m[i];\n        unsigned __int128 term = static_cast<unsigned __int128>(r[i] % m[i] + m[i]) % m[i];\n        term = term * Mi % M * inv % M;\n        ans = (ans + term) % M;\n    }\n    return static_cast<int64_t>(ans);\n}",
      "harness": "#include <iostream>\nint main() {\n    // 孙子算经经典物不知数: x ≡ 2 (mod 3), x ≡ 3 (mod 5), x ≡ 2 (mod 7) -> 23\n    int64_t x0 = crt_solve({2, 3, 2}, {3, 5, 7});\n    int64_t x1 = crt_solve({4, 5}, {5, 13}); // 44 (44%5=4, 44%13=5)\n    std::cout << (x0 == 23 ? \"@@CASE_PASS:0:23\" : \"@@CASE_FAIL:0:23|\" + std::to_string(x0)) << \"\\n\";\n    std::cout << (x1 == 44 ? \"@@CASE_PASS:1:44\" : \"@@CASE_FAIL:1:44|\" + std::to_string(x1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "《孙子算经》{2,3,2} mod {3,5,7} -> 23",
        "{4,5} mod {5,13} -> 44"
      ],
      "explanation": "使用 128 位中间变量防止 Mi * inv * r[i] 在大模数下乘法溢出。"
    },
    {
      "id": "clrs-ch31-c2",
      "type": "code",
      "title": "实现完整 RSA 密钥生成、加密与解密闭环",
      "desc": "给定小素数 <code>p, q</code>（确保 <code>p != q</code> 且 <code>n = p * q</code> 在 64 位内）与公钥指数 <code>e</code>（互素于 φ(n)），实现 <code>uint64_t rsa_roundtrip(uint64_t p, uint64_t q, uint64_t e, uint64_t msg)</code>：用 <code>exgcd</code> 算出私钥 <code>d</code>，先算密文 <code>C = msg^e mod n</code>，再用私钥算回明文 <code>C^d mod n</code> 并返回还原明文！",
      "starterCode": "#include <cstdint>\n\nuint64_t rsa_roundtrip(uint64_t p, uint64_t q, uint64_t e, uint64_t msg) {\n    return 0;\n}",
      "solution": "#include <cstdint>\n\nnamespace {\nint64_t exg(int64_t a, int64_t b, int64_t& x, int64_t& y) {\n    if (b == 0) { x = 1; y = 0; return a; }\n    int64_t d = exg(b, a % b, y, x);\n    y -= (a / b) * x;\n    return d;\n}\nuint64_t pm(uint64_t a, uint64_t e, uint64_t m) {\n    uint64_t r = 1 % m;\n    a %= m;\n    while (e > 0) {\n        if (e & 1) r = static_cast<uint64_t>(static_cast<unsigned __int128>(r) * a % m);\n        a = static_cast<uint64_t>(static_cast<unsigned __int128>(a) * a % m);\n        e >>= 1;\n    }\n    return r;\n}\n}\n\nuint64_t rsa_roundtrip(uint64_t p, uint64_t q, uint64_t e, uint64_t msg) {\n    uint64_t n = p * q;\n    uint64_t phi = (p - 1) * (q - 1);\n    int64_t d_raw, y;\n    exg(static_cast<int64_t>(e), static_cast<int64_t>(phi), d_raw, y);\n    uint64_t d = static_cast<uint64_t>((d_raw % static_cast<int64_t>(phi) + static_cast<int64_t>(phi)) % static_cast<int64_t>(phi));\n    uint64_t cipher = pm(msg, e, n);\n    return pm(cipher, d, n);\n}",
      "harness": "#include <iostream>\nint main() {\n    // CLRS 31.7 经典例题: p=11, q=29 -> n=319, phi=280, e=3 -> d=187; msg=100 加密解密必还原 100\n    uint64_t m0 = rsa_roundtrip(11, 29, 3, 100);\n    uint64_t m1 = rsa_roundtrip(10007, 10009, 65537, 424242);\n    std::cout << (m0 == 100 ? \"@@CASE_PASS:0:100\" : \"@@CASE_FAIL:0:100|\" + std::to_string(m0)) << \"\\n\";\n    std::cout << (m1 == 424242 ? \"@@CASE_PASS:1:424242\" : \"@@CASE_FAIL:1:424242|\" + std::to_string(m1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "CLRS 31.7 RSA 小例题 (n=319) -> 100",
        "大素数 e=65537 -> 424242"
      ],
      "explanation": "打通 exgcd 求私钥与模幂加解密的完整 RSA 数学闭环。"
    }
  ]
};
