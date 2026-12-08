window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch23",
  "chapterNum": "AIMA · 第 23 章",
  "title": "自然语言处理",
  "prev": {
    "dir": "ch22",
    "label": "第 22 章 · 强化学习"
  },
  "next": {
    "dir": "ch24",
    "label": "第 24 章 · NLP 中的深度学习"
  },
  "sections": [
    {
      "id": "ngram-cyk",
      "title": "N-gram 平滑概率与 CYK 动态规划解析",
      "lead": "任何上下文无关文法都可化为乔姆斯基范式（CNF：A->BC | a），令 CYK 算法自底向上在 O(n³ |G|) 内判定全部合法句法树。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch23_ngram_cyk.py",
          "code": "# Bigram 语言模型加 k 平滑 + 句子概率对数评估\ntokens = [\"<s>\", \"ai\", \"learns\", \"fast\", \"</s>\", \"<s>\", \"ai\", \"helps\", \"</s>\"]\nV = len(set(tokens))\nuni, bi = {}, {}\nfor i, w in enumerate(tokens):\n    uni[w] = uni.get(w, 0) + 1\n    if i > 0:\n        pair = (tokens[i - 1], w)\n        bi[pair] = bi.get(pair, 0) + 1\n\ndef p_bigram(w1, w2, k=1.0):\n    return (bi.get((w1, w2), 0) + k) / (uni.get(w1, 0) + k * V)\n\nprint(f\"V={V} P(learns|ai)={p_bigram('ai', 'learns'):.4f}\")",
          "expected": "V=6 P(learns|ai)=0.2500"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 23 章避坑总结",
      "lead": "OOV 未知词问题与结构歧义指数爆炸。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "未处理 <UNK> 与长尾 N-gram 稀疏性导致困惑度无穷大",
          "body": "只要测试语料里出现一个训练集中没见过的新二元组，未平滑 N-gram 的乘积概率就会变成 0，困惑度（Perplexity = P^{-1/N}）直接飙到 +∞！"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道浏览器 Python 3 在线运行判题编程题，全部通过即掌握本章算法与原理。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "aima-ch23-q1",
      "type": "chooser",
      "title": "语言模型困惑度（Perplexity）越低说明什么",
      "desc": "在相同测试语料上比较两个语言模型 A 与 B 的困惑度（PPL），如果 PPL(A) < PPL(B)，意味？",
      "options": [
        "模型 A 越随机不确定",
        "模型 A 给测试真实句赋予了更高概率、对下一个词预测更准确（有效平均分支数更小）",
        "模型 A 词表更小",
        "训练时间更长"
      ],
      "answer": 1,
      "explanation": "Perplexity = exp(-1/N Σ log P(w_i))，与交叉熵负对数似然严格同向单调。"
    },
    {
      "id": "aima-ch23-q2",
      "type": "chooser",
      "title": "CYK 句法解析器要求的文法格式",
      "desc": "CYK 动态规划算法要求先把上下文无关文法（CFG）重写为哪种范式？",
      "options": [
        "合取范式 CNF (Logic)",
        "乔姆斯基范式（Chomsky Normal Form: A -> B C 或 A -> a）",
        "正则式",
        "Datalog"
      ],
      "answer": 1,
      "explanation": "所有非终结符生成式恰好二分为两个非终结符，天然对应区间 DP 断点枚举。"
    },
    {
      "id": "aima-ch23-q3",
      "type": "chooser",
      "title": "TF-IDF 抑制常见虚词权重的核心项",
      "desc": "信息检索 TF-IDF 中，为什么 \"the\"、\"的\" 等几乎出现在每篇文档里的词权重会接近 0？",
      "options": [
        "TF 太小",
        "逆文档频率 IDF = log(N / df_t) 对全篇泛滥词趋近 0",
        "手工黑名单",
        "词长太短"
      ],
      "answer": 1,
      "explanation": "出现文档数 df 接近总文档数 N 时 log(N/df) -> 0。"
    },
    {
      "id": "aima-ch23-q4",
      "type": "chooser",
      "title": "花园幽径句（Garden-Path Sentence）揭示自然语言什么难点",
      "desc": "像「The horse raced past the barn fell」这类让人半途误解的句子主要挑战哪类解析器？",
      "options": [
        "词表长度",
        "确定性贪心局部单选解析器（因局部歧义导致必须维护多棵候选树或支持回溯）",
        "TF-IDF",
        "词干还原"
      ],
      "answer": 1,
      "explanation": "PCFG 概率图表解析能在全局比较整树乘积概率避免陷入局部错误结构。"
    },
    {
      "id": "aima-ch23-f1",
      "type": "fill",
      "title": "在测试集中遇到未见过的词时的占位符号",
      "desc": "训练前将低频词统一替换掉以便模型学会处理开放词表生词的特殊 token 是？",
      "question": "# Out-of-vocabulary unknown word token: <___>",
      "blanks": [
        "UNK",
        "unk"
      ],
      "explanation": "<UNK> 吸收所有未登录词的概率质量。"
    },
    {
      "id": "aima-ch23-f2",
      "type": "fill",
      "title": "长 n-gram 数据稀疏时退而求其次使用较短 (n-1)-gram 的平滑方法",
      "desc": "当 trigram 计数为 0 时按权重退回到 bigram / unigram 的技术称作 Backoff 或 ___ Smoothing。",
      "question": "# Combine trigram, bigram, unigram linearly: Linear ___",
      "blanks": [
        "Interpolation",
        "interpolation",
        "插值"
      ],
      "explanation": "线性插值对不同阶 n-gram 概率按 λ 加权混合。"
    },
    {
      "id": "aima-ch23-f3",
      "type": "fill",
      "title": "衡量句法分析树合法性与完整度动态规划经典算法缩写",
      "desc": "Cocke-Younger-Kasami 算法的三字母缩写是？",
      "question": "# O(n^3) CFG parsing algorithm: ___",
      "blanks": [
        "CYK",
        "CKY"
      ],
      "explanation": "CYK 算法是经典区间动态规划在编译原理与 NLP 的杰作。"
    },
    {
      "id": "aima-ch23-c1",
      "type": "code",
      "title": "实现简化的 CYK 乔姆斯基范式句法判定器",
      "desc": "实现 <code>cyk_parse(words, unit_rules, bin_rules, start_sym=\"S\")</code>：<code>unit_rules</code> 为终结符词典 <code>{word: {NT, ...}}</code>；<code>bin_rules</code> 为二元规则列表 <code>[(A, B, C), ...]</code>（表示 <code>A -> B C</code>）。返回句子 <code>words</code> 能否被 <code>start_sym</code> 推导出（bool）。",
      "starterCode": "def cyk_parse(words, unit_rules, bin_rules, start_sym=\"S\"):\n    return False",
      "solution": "def cyk_parse(words, unit_rules, bin_rules, start_sym=\"S\"):\n    n = len(words)\n    if n == 0:\n        return False\n    table = [[set() for _ in range(n)] for _ in range(n)]\n    for i, w in enumerate(words):\n        table[i][i] = set(unit_rules.get(w, set()))\n    for length in range(2, n + 1):\n        for i in range(n - length + 1):\n            j = i + length - 1\n            for k in range(i, j):\n                left, right = table[i][k], table[k + 1][j]\n                for A, B, C in bin_rules:\n                    if B in left and C in right:\n                        table[i][j].add(A)\n    return start_sym in table[0][n - 1]",
      "harness": "ur = {\"cats\": {\"NP\"}, \"chase\": {\"V\"}, \"mice\": {\"NP\"}}\nbr = [(\"S\", \"NP\", \"VP\"), (\"VP\", \"V\", \"NP\")]\nprint(\"@@CASE_PASS:0:1\" if cyk_parse([\"cats\",\"chase\",\"mice\"], ur, br) is True else \"@@CASE_FAIL:0:True|False\")\nprint(\"@@CASE_PASS:1:0\" if cyk_parse([\"cats\",\"mice\",\"chase\"], ur, br) is False else \"@@CASE_FAIL:1:False|True\")",
      "testLabels": [
        "合法 SVO 句子解析 -> True",
        "语序错乱 -> False"
      ],
      "explanation": "区间 [i, j] 通过断点 k 合并左侧 [i, k] 与右侧 [k+1, j] 非终结符集合。"
    },
    {
      "id": "aima-ch23-c2",
      "type": "code",
      "title": "实现信息检索余弦 TF-IDF 相似度搜索排序",
      "desc": "给定文档分词列表 <code>docs = [[w1, ...], ...]</code> 与查询词列表 <code>query</code>，按 <code>tf(t, d) = count(t in d) / len(d)</code>（文档空则为 0）和 <code>idf(t) = ln((N + 1) / (df(t) + 1)) + 1</code> 计算每篇文档与 <code>query</code>（仅按 query 词项 tf-idf 求和或点积：具体用 <code>score(d) = sum(tf(w, d) * idf(w) for w in query)</code>），实现 <code>rank_tfidf(docs, query)</code> 返回按得分降序（同分按索引升序）排列的文档下标列表。",
      "starterCode": "import math\n\ndef rank_tfidf(docs, query):\n    return []",
      "solution": "import math\n\ndef rank_tfidf(docs, query):\n    N = len(docs)\n    idf = {}\n    for w in set(query):\n        df = sum(1 for d in docs if w in d)\n        idf[w] = math.log((N + 1.0) / (df + 1.0)) + 1.0\n    def score(d):\n        if not d: return 0.0\n        return sum((d.count(w) / len(d)) * idf[w] for w in query)\n    return sorted(range(N), key=lambda i: (-score(docs[i]), i))",
      "harness": "ds = [[\"the\",\"cat\",\"sat\"], [\"ai\",\"search\",\"planning\"], [\"ai\",\"sat\"]]\nres = rank_tfidf(ds, [\"ai\", \"planning\"])\nprint(f\"@@CASE_PASS:0:{res}\" if res[0] == 1 else f\"@@CASE_FAIL:0:doc1_first|{res}\")",
      "testLabels": [
        "文档1 精准命中双稀缺词排第一"
      ],
      "explanation": "TF-IDF 在检索增强与传统搜索引擎倒排索引排序中极其稳健。"
    }
  ]
};
