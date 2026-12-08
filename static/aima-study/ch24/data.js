window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch24",
  "chapterNum": "AIMA · 第 24 章",
  "title": "NLP 中的深度学习",
  "prev": {
    "dir": "ch23",
    "label": "第 23 章 · 自然语言处理"
  },
  "next": {
    "dir": "ch25",
    "label": "第 25 章 · 计算机视觉"
  },
  "sections": [
    {
      "id": "attention-transformer",
      "title": "Scaled Dot-Product Attention 完整纯 Python 实现",
      "lead": "除以 √d_k 是为了避免向量维度变大时内积方差同步膨胀，把 Softmax 推入饱和区造成梯度归零。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch24_attention.py",
          "code": "import math\n\ndef softmax(xs):\n    m = max(xs)\n    exps = [math.exp(x - m) for x in xs]\n    s = sum(exps)\n    return [e / s for e in exps]\n\ndef dot(a, b):\n    return sum(x * y for x, y in zip(a, b))\n\ndef scaled_attention(Q, K, V):\n    dk = len(K[0])\n    scale = math.sqrt(dk)\n    out = []\n    for q in Q:\n        scores = [dot(q, k) / scale for k in K]\n        w = softmax(scores)\n        vec = [sum(w[j] * V[j][d] for j in range(len(V))) for d in range(len(V[0]))]\n        out.append([round(v, 4) for v in vec])\n    return out\n\nQ = [[1.0, 0.0], [0.0, 1.0]]\nK = [[1.0, 0.0], [0.0, 1.0]]\nV = [[10.0, 0.0], [0.0, 20.0]]\nprint(scaled_attention(Q, K, V))",
          "expected": "[[6.6976, 6.6048], [3.3024, 13.3952]]"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 24 章避坑总结",
      "lead": "遗漏位置编码（Positional Encoding）与 Causal Mask。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "纯 Self-Attention 是完全置换不变集合算子！不加位置编码就分不清「人咬狗」和「狗咬人」",
          "body": "同时训练自回归解码器（如 GPT）必须在 Softmax 之前把未来位置得分加上 <code>-inf</code>（Causal Mask），否则模型会直接偷看下一个词导致训练零损失测试全瞎。"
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
      "id": "aima-ch24-q1",
      "type": "chooser",
      "title": "Attention 为什么要除以 √d_k",
      "desc": "在 Scaled Dot-Product Attention 公式 <code>softmax(Q K^T / sqrt(d_k)) V</code> 中除以 <code>sqrt(d_k)</code> 是为了？",
      "options": [
        "缩小内存",
        "当维度 d_k 很大时点积方差会按 d_k 倍数增长，缩放保持方差为 1 防止 Softmax 饱和梯度消失",
        "保证矩阵可逆",
        "消除偏差"
      ],
      "answer": 1,
      "explanation": "若独立标准正态变量长度为 d_k，内积标准差正是 √d_k。"
    },
    {
      "id": "aima-ch24-q2",
      "type": "chooser",
      "title": "Transformer 必须显式注入位置编码原因",
      "desc": "相比于天然按时间步串联的 RNN，为什么纯自注意力模型一定要给词向量加上 Positional Encoding？",
      "options": [
        "加快矩阵乘",
        "自注意力对输入 Token 顺序完全置换不变（等价于无序词袋），不加位置编码无法感知词序",
        "避免词表太大",
        "防止显存泄漏"
      ],
      "answer": 1,
      "explanation": "把两个词位置互换而不改变其他输入，注意力输出也会跟着原样置换而不知道它们顺序变了。"
    },
    {
      "id": "aima-ch24-q3",
      "type": "chooser",
      "title": "Word2Vec 的分布假说（Distributional Hypothesis）",
      "desc": "「You shall know a word by the company it keeps」说明词向量语义来自？",
      "options": [
        "词的字母拼写长度",
        "词语在大量语料库中共现上下文窗口分布的相似性",
        "手动编写规则字典",
        "ASCII 编码值"
      ],
      "answer": 1,
      "explanation": "经常在相似语境出现的词在向量空间余弦距离会自动靠近。"
    },
    {
      "id": "aima-ch24-q4",
      "type": "chooser",
      "title": "自回归解码器（Decoder）的因果掩码（Causal Mask）",
      "desc": "语言模型生成时在 Softmax 前对严格上三角未来位置赋值为 <code>-1e9 (-∞)</code>，结果会令这些位置权重变为？",
      "options": [
        "1",
        "0（严格禁止当前位置偷看未来词汇）",
        "0.5",
        "NaN"
      ],
      "answer": 1,
      "explanation": "exp(-inf) = 0，从而实现高效单趟并行掩码训练而不泄题。"
    },
    {
      "id": "aima-ch24-f1",
      "type": "fill",
      "title": "多头注意力机制英文名称",
      "desc": "将 Q/K/V 投影到 h 个不同子空间并行提取不同语义/句法关系的模块称为 ___ Attention。",
      "question": "# Parallel attention across h subspaces: ___-Head Attention",
      "blanks": [
        "Multi",
        "multi",
        "多头"
      ],
      "explanation": "Multi-Head Attention 允许模型同一时刻关注指代、修饰、并列等不同关系。"
    },
    {
      "id": "aima-ch24-f2",
      "type": "fill",
      "title": "大语言模型预训练常见两大范式之一：预测下一个词",
      "desc": "GPT 系列采用的从左向右仅依上文预测下一词元任务称为 ___ Language Modeling (CLM / Autoregressive)。",
      "question": "# Predict next token left-to-right: ___ / Autoregressive LM",
      "blanks": [
        "Causal",
        "causal"
      ],
      "explanation": "BERT 则是双向 Masked Language Modeling (MLM)。"
    },
    {
      "id": "aima-ch24-f3",
      "type": "fill",
      "title": "用于亚词（Subword）切分消除未知词的经典贪心词表构建算法",
      "desc": "按高频相邻字节对不断合并成子词词元的算法（缩写 BPE）全称 Byte ___ Encoding。",
      "question": "# Subword tokenization algorithm (BPE): Byte ___ Encoding",
      "blanks": [
        "Pair",
        "pair"
      ],
      "explanation": "BPE 让词表保持在几万规模就能无缝切分任意罕见词与新造词。"
    },
    {
      "id": "aima-ch24-c1",
      "type": "code",
      "title": "实现带因果掩码（Causal Mask）的 Scaled Self-Attention",
      "desc": "实现 <code>causal_self_attention(X)</code>：令 <code>Q = K = V = X</code>（矩阵 <code>T × d</code>），对每个时间步 <code>i</code> 仅允许关注 <code>j &lt;= i</code> 的位置，按 <code>softmax(dot(Q[i], K[j]) / sqrt(d))</code> 加权求 <code>V[j]</code> 返回新 <code>T × d</code> 矩阵。",
      "starterCode": "import math\n\ndef causal_self_attention(X):\n    return []",
      "solution": "import math\n\ndef causal_self_attention(X):\n    T = len(X)\n    d = len(X[0])\n    scale = math.sqrt(d)\n    out = []\n    for i in range(T):\n        logits = [sum(X[i][k] * X[j][k] for k in range(d)) / scale for j in range(i + 1)]\n        m = max(logits)\n        exps = [math.exp(z - m) for z in logits]\n        s = sum(exps)\n        w = [e / s for e in exps]\n        out.append([sum(w[j] * X[j][k] for j in range(i + 1)) for k in range(d)])\n    return out",
      "harness": "X = [[1.0, 0.0], [0.0, 1.0]]\nres = causal_self_attention(X)\n# i=0 只能看见自己 -> 输出仍精确是 [1.0, 0.0]!\nok0 = abs(res[0][0] - 1.0) < 1e-6 and abs(res[0][1]) < 1e-6\nok1 = res[1][1] > res[1][0]\nprint(\"@@CASE_PASS:0:isolated\" if ok0 else f\"@@CASE_FAIL:0:isolated|{res}\")\nprint(\"@@CASE_PASS:1:attended\" if ok1 else f\"@@CASE_FAIL:1:attended|{res}\")",
      "testLabels": [
        "t=0 严格隔离未来 t=1",
        "t=1 同时聚合历史并倾向自身"
      ],
      "explanation": "只对 0..i 求注意力使 t=0 的输出绝对不会受后面词变动影响。"
    },
    {
      "id": "aima-ch24-c2",
      "type": "code",
      "title": "计算词嵌入余弦相似度并寻找最接近词（Analogy 测试基础）",
      "desc": "实现 <code>most_similar(emb, target_vec, exclude)</code>：在字典 <code>emb = {word: vec}</code> 中跳过在集合 <code>exclude</code> 里的词，返回与 <code>target_vec</code> 余弦相似度最高（同分按字典序最小）的单词。",
      "starterCode": "import math\n\ndef most_similar(emb, target_vec, exclude=()):\n    return None",
      "solution": "import math\n\ndef most_similar(emb, target_vec, exclude=()):\n    excl = set(exclude)\n    def cos(a, b):\n        na = math.sqrt(sum(x*x for x in a))\n        nb = math.sqrt(sum(x*x for x in b))\n        return sum(x*y for x, y in zip(a, b)) / (na * nb) if na > 0 and nb > 0 else -1.0\n    cands = [w for w in emb if w not in excl]\n    return min(cands, key=lambda w: (-cos(emb[w], target_vec), w))",
      "harness": "e = {\"king\": [1.0, 0.0], \"man\": [0.5, 0.5], \"woman\": [0.5, -0.5], \"queen\": [1.0, -1.0]}\n# king - man + woman = [1.0, -1.0] -> exact match queen!\nqvec = [e[\"king\"][i] - e[\"man\"][i] + e[\"woman\"][i] for i in range(2)]\nans = most_similar(e, qvec, exclude=(\"king\", \"man\", \"woman\"))\nprint(f\"@@CASE_PASS:0:{ans}\" if ans == \"queen\" else f\"@@CASE_FAIL:0:queen|{ans}\")",
      "testLabels": [
        "向量类比 king - man + woman -> queen"
      ],
      "explanation": "经典词向量线性关系偏移加余弦匹配。"
    }
  ]
};
