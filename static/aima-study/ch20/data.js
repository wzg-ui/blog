window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch20",
  "chapterNum": "AIMA · 第 20 章",
  "title": "概率模型学习",
  "prev": {
    "dir": "ch19",
    "label": "第 19 章 · 从样例中学习"
  },
  "next": {
    "dir": "ch21",
    "label": "第 21 章 · 深度学习"
  },
  "sections": [
    {
      "id": "mle-em",
      "title": "MLE / 拉普拉斯平滑与 EM 隐变量聚类",
      "lead": "EM 每轮交替：E 步算每个样本归属于隐簇的后验责任度 γ_ik；M 步按加权责任度重算均值、方差与先验占比，对数似然单调不降！",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch20_em_1d.py",
          "code": "import math\n\ndef gauss(x, mu, var):\n    return math.exp(-0.5 * ((x - mu) ** 2) / var) / math.sqrt(2.0 * math.pi * var)\n\nxs = [1.0, 1.5, 2.0, 8.0, 8.5, 9.0]\nmu1, mu2, v1, v2, pi1 = 2.0, 7.0, 1.0, 1.0, 0.5\nfor _ in range(15):\n    # E-step\n    g1 = []\n    for x in xs:\n        a = pi1 * gauss(x, mu1, v1)\n        b = (1.0 - pi1) * gauss(x, mu2, v2)\n        g1.append(a / (a + b))\n    # M-step\n    n1 = sum(g1)\n    n2 = len(xs) - n1\n    mu1 = sum(w * x for w, x in zip(g1, xs)) / n1\n    mu2 = sum((1.0 - w) * x for w, x in zip(g1, xs)) / n2\n    v1 = max(0.05, sum(w * ((x - mu1) ** 2) for w, x in zip(g1, xs)) / n1)\n    v2 = max(0.05, sum((1.0 - w) * ((x - mu2) ** 2) for w, x in zip(g1, xs)) / n2)\n    pi1 = n1 / len(xs)\n\nprint(f\"mu1={mu1:.2f} mu2={mu2:.2f} pi1={pi1:.2f}\")",
          "expected": "mu1=1.50 mu2=8.50 pi1=0.50"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 20 章避坑总结",
      "lead": "零概率连乘崩溃与 EM 奇异方差爆炸。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "朴素贝叶斯未做 Laplace 平滑遇到生词直接把整个文档后验归零！",
          "body": "只要训练集中某个词没在垃圾邮件里出现过一次，<code>P(w|Spam) = 0</code> 会把整条连乘直接一巴掌拍成 0；同时在 EM 高斯混合中若某簇只吸住一个样本点会让方差坍缩至 0（似然爆表为 +∞），必须加最小方差下界保护。"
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
      "id": "aima-ch20-q1",
      "type": "chooser",
      "title": "MLE 极大似然在样本量很小时的缺陷",
      "desc": "掷硬币 3 次恰好都是正面，纯 MLE 估计下一次正面的概率为 100%，这说明 MLE 在小样本下缺乏？",
      "options": [
        "速度",
        "先验约束与平滑（引入 Beta 共轭先验可退化为 Laplace 加 k 平滑）",
        "对数运算",
        "高斯分布"
      ],
      "answer": 1,
      "explanation": "Beta(α, β) 共轭先验恰好等价于伪计数先验。"
    },
    {
      "id": "aima-ch20-q2",
      "type": "chooser",
      "title": "朴素贝叶斯为何必须做对数空间累加",
      "desc": "文本分类若有 1000 个词特征，直接连乘条件概率 P(w_1|C)*...*P(w_1000|C) 极易发生？",
      "options": [
        "溢出",
        "浮点下溢（Underflow）变成 0.0 无法比较大小",
        "过拟合",
        "死循环"
      ],
      "answer": 1,
      "explanation": "改成 log P(C) + Σ log P(w_i|C) 既防下溢又把乘法变成快速加法。"
    },
    {
      "id": "aima-ch20-q3",
      "type": "chooser",
      "title": "EM 算法收敛性质",
      "desc": "EM（期望最大化）算法对观测数据对数似然的保证是？",
      "options": [
        "保证必找到全局最大值",
        "保证每轮迭代对数似然单调非降，稳定收敛至局部极大值或鞍点",
        "可能振荡变差",
        "不需要隐变量"
      ],
      "answer": 1,
      "explanation": "因高度依赖初始值，工程中通常多次随机重启选最高似然解。"
    },
    {
      "id": "aima-ch20-q4",
      "type": "chooser",
      "title": "K-Means 聚类与 EM-GMM 的本质联系",
      "desc": "K-Means 其实可以视作高维高斯混合模型 EM 算法的什么退化特例？",
      "options": [
        "变分下界归零",
        "各向同性等方差矩阵 σ²I 且 σ -> 0（硬指派责任度 0/1 替代软概率）",
        "最大熵约束",
        "无关联"
      ],
      "answer": 1,
      "explanation": "EM-GMM 给出了带协方差椭圆的软分配（Soft Assignment）泛化版本。"
    },
    {
      "id": "aima-ch20-f1",
      "type": "fill",
      "title": "加法平滑（Laplace Smoothing）公式",
      "desc": "在词表大小 V 下对计数 c(w) 进行加 α (α=1) 平滑的分母是 N + ___ * alpha：",
      "question": "p = (count + alpha) / (total_tokens + ___ * alpha)",
      "blanks": [
        "V",
        "vocab_size"
      ],
      "explanation": "必须给所有 V 个词各补 alpha 个伪计数才能保证分布总和依然是 1。"
    },
    {
      "id": "aima-ch20-f2",
      "type": "fill",
      "title": "最大化先验乘以似然的估计准则简称",
      "desc": "Maximum A Posteriori 的三字母缩写是？",
      "question": "# argmax_theta P(theta) * P(D | theta): ___ estimation",
      "blanks": [
        "MAP"
      ],
      "explanation": "MAP 与正则化项 log P(θ) 一一对应（如高斯先验等价于 L2 正则）。"
    },
    {
      "id": "aima-ch20-f3",
      "type": "fill",
      "title": "EM 算法两步交替名称",
      "desc": "E-step 计算隐变量期望后验，___-step 最大化期望完全对数似然以更新参数。",
      "question": "# EM alternates Expectation step and ___ step",
      "blanks": [
        "Maximization",
        "maximization",
        "M"
      ],
      "explanation": "E 步求责任度，M 步重估参数。"
    },
    {
      "id": "aima-ch20-c1",
      "type": "code",
      "title": "实现带拉普拉斯平滑的朴素贝叶斯文本分类器",
      "desc": "实现 <code>nb_predict(docs, doc_words, alpha=1.0)</code>：<code>docs</code> 为训练样本列表 <code>[(label, [w1, w2, ...]), ...]</code>；在全训练集去重词表大小为 <code>V</code> 下做加 <code>alpha</code> 平滑（未知词概率为 <code>alpha / (class_tokens + alpha * V)</code>），在对数空间预测 <code>doc_words</code> 最可能的类别标签返回。",
      "starterCode": "import math\n\ndef nb_predict(docs, doc_words, alpha=1.0):\n    return None",
      "solution": "import math\nfrom collections import Counter\n\ndef nb_predict(docs, doc_words, alpha=1.0):\n    vocab = {w for _, ws in docs for w in ws}\n    V = len(vocab)\n    cls_docs = Counter()\n    cls_words = {}\n    cls_tot = Counter()\n    for lbl, ws in docs:\n        cls_docs[lbl] += 1\n        c = cls_words.setdefault(lbl, Counter())\n        for w in ws:\n            c[w] += 1\n            cls_tot[lbl] += 1\n    n_docs = len(docs)\n    best_lbl = None\n    best_score = -1e18\n    for lbl, cnt in cls_docs.items():\n        score = math.log(cnt / n_docs)\n        denom = cls_tot[lbl] + alpha * V\n        wc = cls_words[lbl]\n        for w in doc_words:\n            score += math.log((wc.get(w, 0) + alpha) / denom)\n        if best_lbl is None or score > best_score:\n            best_score = score\n            best_lbl = lbl\n    return best_lbl",
      "harness": "train = [(\"spam\", [\"buy\",\"win\",\"free\"]), (\"spam\", [\"free\",\"cash\"]), (\"ham\", [\"meeting\",\"report\"]), (\"ham\", [\"project\",\"plan\"])]\np0 = nb_predict(train, [\"free\", \"win\", \"unknown_word\"], 1.0)\np1 = nb_predict(train, [\"project\", \"report\"], 1.0)\nprint(f\"@@CASE_PASS:0:{p0}\" if p0 == \"spam\" else f\"@@CASE_FAIL:0:spam|{p0}\")\nprint(f\"@@CASE_PASS:1:{p1}\" if p1 == \"ham\" else f\"@@CASE_FAIL:1:ham|{p1}\")",
      "testLabels": [
        "包含生词仍准确判 spam",
        "判别正常邮件 ham"
      ],
      "explanation": "即使出现训练未见过的新词，Laplace 平滑也不至于令整个对数似然变成 -inf。"
    },
    {
      "id": "aima-ch20-c2",
      "type": "code",
      "title": "实现 1D 高斯混合模型单轮 EM 步",
      "desc": "给定 1D 样本列表 <code>xs</code> 及当前两分量参数 <code>(mu1, var1, mu2, var2, pi1)</code>，实现 <code>em_step_1d(xs, mu1, var1, mu2, var2, pi1)</code> 执行一轮标准 E-步与 M-步，返回更新后的五元组 <code>(new_mu1, new_var1, new_mu2, new_var2, new_pi1)</code>（方差下限保护取 <code>1e-4</code>）。",
      "starterCode": "import math\n\ndef em_step_1d(xs, mu1, var1, mu2, var2, pi1):\n    return (mu1, var1, mu2, var2, pi1)",
      "solution": "import math\n\ndef em_step_1d(xs, mu1, var1, mu2, var2, pi1):\n    def g(x, m, v): return math.exp(-0.5 * ((x - m) ** 2) / v) / math.sqrt(2.0 * math.pi * v)\n    g1 = []\n    for x in xs:\n        a = pi1 * g(x, mu1, var1)\n        b = (1.0 - pi1) * g(x, mu2, var2)\n        g1.append(a / (a + b) if (a + b) > 0 else 0.5)\n    n1 = sum(g1)\n    n2 = len(xs) - n1\n    nm1 = sum(w * x for w, x in zip(g1, xs)) / n1\n    nm2 = sum((1.0 - w) * x for w, x in zip(g1, xs)) / n2\n    nv1 = max(1e-4, sum(w * ((x - nm1) ** 2) for w, x in zip(g1, xs)) / n1)\n    nv2 = max(1e-4, sum((1.0 - w) * ((x - nm2) ** 2) for w, x in zip(g1, xs)) / n2)\n    return (nm1, nv1, nm2, nv2, n1 / len(xs))",
      "harness": "p = (2.0, 1.0, 8.0, 1.0, 0.5)\nfor _ in range(12):\n    p = em_step_1d([1.0, 2.0, 9.0, 10.0], *p)\nprint(f\"@@CASE_PASS:0:{p[0]:.2f},{p[2]:.2f}\" if (abs(p[0]-1.5)<1e-2 and abs(p[2]-9.5)<1e-2) else f\"@@CASE_FAIL:0:1.5,9.5|{p}\")",
      "testLabels": [
        "12 轮后收敛到双簇均值 1.5 与 9.5"
      ],
      "explanation": "软责任度分配让两分量清晰分离两个真实高斯中心。"
    }
  ]
};
