window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch19",
  "chapterNum": "AIMA · 第 19 章",
  "title": "从样例中学习",
  "prev": {
    "dir": "ch18",
    "label": "第 18 章 · 多智能体决策"
  },
  "next": {
    "dir": "ch20",
    "label": "第 20 章 · 概率模型学习"
  },
  "sections": [
    {
      "id": "id3-logreg",
      "title": "信息熵 / 信息增益（ID3）与纯 Python 梯度下降",
      "lead": "决策树每次选取令子集不确定性（香农熵）下降最多的特征进行分裂。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch19_entropy_logreg.py",
          "code": "import math\n\ndef entropy(counts):\n    total = sum(counts)\n    return -sum((c / total) * math.log2(c / total) for c in counts if c > 0)\n\n# 逻辑回归梯度下降一维特征拟合 (y in {0, 1})\nxs = [-2.0, -1.0, 1.0, 2.0]\nys = [0.0, 0.0, 1.0, 1.0]\nw, b = 0.0, 0.0\nfor _ in range(200):\n    dw = db = 0.0\n    for x, y in zip(xs, ys):\n        p = 1.0 / (1.0 + math.exp(-(w * x + b)))\n        err = p - y\n        dw += err * x\n        db += err\n    w -= 0.5 * dw / len(xs)\n    b -= 0.5 * db / len(xs)\n\nprint(f\"H(2,2)={entropy([2,2]):.1f} w={w:.2f} p(1.5)={1/(1+math.exp(-(w*1.5+b))):.3f}\")",
          "expected": "H(2,2)=1.0 w=4.01 p(1.5)=0.998"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 19 章避坑总结",
      "lead": "数据泄露与交叉验证失效。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "绝对不要拿测试集参与任何超参数调节或特征标准化统计！",
          "body": "只要用测试集做过哪怕一次模型筛选或均值/方差计算，测试精度就会乐观虚高（Test Data Leakage）；调参必须留在 K 折交叉验证或独立验证集上。"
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
      "id": "aima-ch19-q1",
      "type": "chooser",
      "title": "信息增益（Information Gain）定义",
      "desc": "在 ID3 决策树选择分裂属性 A 时，某分裂带来的信息增益等于？",
      "options": [
        "分裂后所有叶子总熵之和",
        "分裂前父节点经验熵 H(D) 减去分裂后各子节点加权条件熵 Remainder(A)",
        "测试集准确率",
        "特征数除以样本数"
      ],
      "answer": 1,
      "explanation": "信息增益衡量切分前后的不确定性减少量。"
    },
    {
      "id": "aima-ch19-q2",
      "type": "chooser",
      "title": "过拟合（Overfitting）下的偏差-方差诊断",
      "desc": "某模型在训练集错误率接近 0%，但在独立验证集错误率高达 35%，这种现象主要是？",
      "options": [
        "高偏差（欠拟合）",
        "高方差（过拟合了训练噪声，可通过剪枝/正则化/增大数据缓解）",
        "梯度消失",
        "步长过小"
      ],
      "answer": 1,
      "explanation": "模型复杂度过高把随机误差当成规律死记硬背。"
    },
    {
      "id": "aima-ch19-q3",
      "type": "chooser",
      "title": "L1 (Lasso) 正则化相比 L2 (Ridge) 的典型特性",
      "desc": "目标函数里加入 <code>λ Σ |w_i|</code>（L1 范数）往往产生什么工程效果？",
      "options": [
        "所有权重趋同",
        "产出稀疏权重向量（大量不重要特征权重精准归零，相当于自带特征选择）",
        "不再需激活函数",
        "无法用梯度类方法"
      ],
      "answer": 1,
      "explanation": "L1 菱形约束的尖角落在坐标轴上容易出现零分量。"
    },
    {
      "id": "aima-ch19-q4",
      "type": "chooser",
      "title": "AdaBoost 核心思想",
      "desc": "集成学习方法 AdaBoost（自适应提升）每一轮训练下一个弱分类器时主要会做什么调整？",
      "options": [
        "丢掉做对的样本",
        "调高上一轮被误分样本的权重，迫使后续弱分类器专注攻克难样本",
        "平均切分数据",
        "仅留一个树桩"
      ],
      "answer": 1,
      "explanation": "Boosting 串行纠错提升偏差表现，与并行Bagging降方差互补。"
    },
    {
      "id": "aima-ch19-f1",
      "type": "fill",
      "title": "逻辑回归 Sigmoid 激活函数公式",
      "desc": "将任意实数 z 压缩映射到 (0, 1) 概率值：1 / (1 + exp(-___))。",
      "question": "sig = 1.0 / (1.0 + math.exp(-___))",
      "blanks": [
        "z"
      ],
      "explanation": "σ(z) 导数极为简洁：σ(z)(1 - σ(z))。"
    },
    {
      "id": "aima-ch19-f2",
      "type": "fill",
      "title": "不拟合任何参数直接把样本存下按距离表决的非参数模型",
      "desc": "k-___ Neighbors (kNN) 属于懒惰学习算法。",
      "question": "# Lazy non-parametric learner: k-___ Neighbors",
      "blanks": [
        "Nearest",
        "nearest",
        "近邻"
      ],
      "explanation": "kNN 需重点防范高维「维数灾难」及特征量纲不缩放。"
    },
    {
      "id": "aima-ch19-f3",
      "type": "fill",
      "title": "评估离散特征切分效果时决策树最常用不纯度指标除了熵还有",
      "desc": "CART 树默认使用的不纯度指标 1 - Σ p_k^2 称作 ___ Index。",
      "question": "# CART impurity metric 1 - sum(p^2): ___ Index",
      "blanks": [
        "Gini",
        "gini",
        "基尼"
      ],
      "explanation": "基尼系数避免对数运算，在二叉 CART 分裂上速度极快。"
    },
    {
      "id": "aima-ch19-c1",
      "type": "code",
      "title": "计算二分类特征分裂的信息增益（Information Gain）",
      "desc": "实现 <code>info_gain(splits)</code>：<code>splits</code> 为列表 <code>[(pos_cnt, neg_cnt), ...]</code> 表示某属性分出的各个分支的正负样例数量。计算分裂前总熵减去分支加权平均熵并返回。",
      "starterCode": "import math\n\ndef info_gain(splits):\n    return 0.0",
      "solution": "import math\n\ndef info_gain(splits):\n    def ent(p, n):\n        tot = p + n\n        if tot == 0: return 0.0\n        res = 0.0\n        for c in (p, n):\n            if c > 0:\n                q = c / tot\n                res -= q * math.log2(q)\n        return res\n    tot_p = sum(p for p, _ in splits)\n    tot_n = sum(n for _, n in splits)\n    tot = tot_p + tot_n\n    if tot == 0: return 0.0\n    rem = sum(((p + n) / tot) * ent(p, n) for p, n in splits)\n    return ent(tot_p, tot_n) - rem",
      "harness": "g0 = info_gain([(2, 0), (0, 2)])\ng1 = info_gain([(1, 1), (1, 1)])\nprint(f\"@@CASE_PASS:0:{g0:.2f}\" if abs(g0 - 1.0) < 1e-6 else f\"@@CASE_FAIL:0:1.0|{g0}\")\nprint(f\"@@CASE_PASS:1:{g1:.2f}\" if abs(g1 - 0.0) < 1e-6 else f\"@@CASE_FAIL:1:0.0|{g1}\")",
      "testLabels": [
        "完美切分增益 1.0",
        "无区分度增益 0.0"
      ],
      "explanation": "完美切分后子节点全纯熵归 0，所以增益等于原父节点熵 1.0 bit。"
    },
    {
      "id": "aima-ch19-c2",
      "type": "code",
      "title": "实现带 L2 权重衰减的批量梯度下降线性回归",
      "desc": "给定 <code>xs</code>（一维实数特征列表）、<code>ys</code>、学习率 <code>lr</code>、L2 系数 <code>lam</code>、迭代步数 <code>epochs</code>，对模型 <code>y = w * x</code>（无截距，Loss = <code>0.5/N Σ(w*x-y)^2 + 0.5*lam*w^2</code>）做全批量梯度下降，实现 <code>fit_ridge_1d(xs, ys, lr=0.1, lam=0.1, epochs=100)</code> 返回收敛权重 <code>w</code>。",
      "starterCode": "def fit_ridge_1d(xs, ys, lr=0.1, lam=0.1, epochs=100):\n    return 0.0",
      "solution": "def fit_ridge_1d(xs, ys, lr=0.1, lam=0.1, epochs=100):\n    w = 0.0\n    n = len(xs)\n    for _ in range(epochs):\n        grad = sum((w * x - y) * x for x, y in zip(xs, ys)) / n + lam * w\n        w -= lr * grad\n    return w",
      "harness": "w = fit_ridge_1d([1.0, 2.0, 3.0], [2.0, 4.0, 6.0], lr=0.1, lam=0.0, epochs=200)\nw_reg = fit_ridge_1d([1.0, 2.0, 3.0], [2.0, 4.0, 6.0], lr=0.1, lam=1.0, epochs=200)\nprint(f\"@@CASE_PASS:0:{w:.3f}\" if abs(w - 2.0) < 1e-3 else f\"@@CASE_FAIL:0:2.0|{w}\")\nprint(f\"@@CASE_PASS:1:{w_reg:.3f}\" if 1.4 < w_reg < 1.8 else f\"@@CASE_FAIL:1:~1.64|{w_reg}\")",
      "testLabels": [
        "无正则化精准回归 w=2.0",
        "L2 收缩权重 (~1.647)"
      ],
      "explanation": "L2 正则项使每次梯度更新产生 (1 - lr*lam) 的权重衰减（Weight Decay）。"
    }
  ]
};
