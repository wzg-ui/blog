window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch15",
  "chapterNum": "AIMA · 第 15 章",
  "title": "概率编程",
  "prev": {
    "dir": "ch14",
    "label": "第 14 章 · 时间概率推理"
  },
  "next": {
    "dir": "ch16",
    "label": "第 16 章 · 简单决策"
  },
  "sections": [
    {
      "id": "ppl-generative",
      "title": "前向生成模型与条件拒绝/重要性推断（PPL 核心思想）",
      "lead": "概率编程语言把先验抽样（sample）与观测约束（observe/condition）直接写在同一段控制流程序里。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch15_ppl.py",
          "code": "import random\n\ndef infer_posterior_coin(obs_heads, n_flips, n_samples=6000, seed=42):\n    rng = random.Random(seed)\n    w_sum = 0.0\n    weighted_bias = 0.0\n    for _ in range(n_samples):\n        # Prior: 候选硬币偏置来自离散均匀网格 [0.2, 0.5, 0.8]\n        p = rng.choice([0.2, 0.5, 0.8])\n        # Observe/Likelihood: 恰好观测到 obs_heads 次正面的似然\n        lik = (p ** obs_heads) * ((1.0 - p) ** (n_flips - obs_heads))\n        weighted_bias += lik * p\n        w_sum += lik\n    return weighted_bias / w_sum\n\nprint(f\"E[p | 4H out of 5] = {infer_posterior_coin(4, 5):.4f}\")",
          "expected": "E[p | 4H out of 5] = 0.7139"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 15 章避坑总结",
      "lead": "开放世界存在不确定性与对象身份消歧（Identity Uncertainty）。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "不要在概率编程中写死对象总数假设（封闭世界局限）",
          "body": "雷达追踪或文献引文消歧时，真实世界中存在多少个独立实体往往本身就是一个待估计随机变量！"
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
      "id": "aima-ch15-q1",
      "type": "chooser",
      "title": "概率编程（PPL）相对于固定贝叶斯网络的最大突破",
      "desc": "PPL 允许使用循环、分支、递归以及什么特性建模复杂领域？",
      "options": [
        "仅允许二值变量",
        "把生成式程序本身当作模型，能动态创造任意数量的实体（开放世界假设）并自动运行条件推理",
        "不需要概率值",
        "禁用随机采样"
      ],
      "answer": 1,
      "explanation": "图灵完备生成程序可覆盖无限状态空间与动态对象数量。"
    },
    {
      "id": "aima-ch15-q2",
      "type": "chooser",
      "title": "关系概率模型中「身份不确定性」（Identity Uncertainty）例子",
      "desc": "两篇论文作者分别写了「S. Russell」和「Stuart J. Russell」，它们到底指代同一个人还是两个人，这属于？",
      "options": [
        "状态分类",
        "对象身份消歧/指代消解不确定性",
        "硬件冲突",
        "词性标注"
      ],
      "answer": 1,
      "explanation": "开放宇宙模型必须给「两个符号指代同一个底层实体」赋予概率分布。"
    },
    {
      "id": "aima-ch15-q3",
      "type": "chooser",
      "title": "PPL 常见两大核心原语",
      "desc": "绝大部分概率编程语言（如 WebPPL/Pyro/BLOG）中，「从先验抽取」与「施加数据观测」对应哪两个关键字概念？",
      "options": [
        "malloc 和 free",
        "sample（抽样）与 observe/condition（观测约束）",
        "fork 和 exec",
        "try 和 catch"
      ],
      "answer": 1,
      "explanation": "sample 往前生成世界轨迹，observe 按似然加权筛选出后验。"
    },
    {
      "id": "aima-ch15-q4",
      "type": "chooser",
      "title": "连续观测下拒绝采样（Rejection Sampling）为何立刻失效",
      "desc": "若 PPL 执行 <code>observe(x == 3.14159)</code> 且 x 是连续高斯随机变量，纯拒绝采样会产生？",
      "options": [
        "更快收敛",
        "命中连续点概率严格为 0，100% 样本全被拒丢死循环",
        "退化成二分",
        "精确等于均值"
      ],
      "answer": 1,
      "explanation": "必须改用似然加权（计算高斯密度作为权重）或 HMC/MCMC。"
    },
    {
      "id": "aima-ch15-f1",
      "type": "fill",
      "title": "相对封闭世界假设，允许领域内存在未知数量对象的假设称为",
      "desc": "BLOG 模型提出的「___ Universe」假设：",
      "question": "# Models allowing unknown numbers of objects: ___-Universe",
      "blanks": [
        "Open",
        "open",
        "开放"
      ],
      "explanation": "Open-Universe 概率模型允许物体数目本身也是随机变量。"
    },
    {
      "id": "aima-ch15-f2",
      "type": "fill",
      "title": "基于逻辑一阶语法结合概率权重的随机图表示",
      "desc": "将加权一阶公式转为接地概率无向图的典型框架是 Markov ___ Networks (MLN)。",
      "question": "# Markov ___ Networks (MLN)",
      "blanks": [
        "Logic",
        "logic",
        "逻辑"
      ],
      "explanation": "MLN 给每一阶公式配一个实数权重形成接地吉布斯分布。"
    },
    {
      "id": "aima-ch15-f3",
      "type": "fill",
      "title": "记录程序每次随机抽样选择轨迹的数据结构（用于 MH 重放提案）",
      "desc": "通用 PPL 中记录每次 sample 地址与取值供 Metropolis-Hastings 局部重提议的轨迹称作 Execution ___。",
      "question": "# Record of random choices during program run: Execution ___",
      "blanks": [
        "Trace",
        "trace"
      ],
      "explanation": "Lightweight MH 在执行 Trace 中挑一个随机地址重抽样并沿后继重算权值。"
    },
    {
      "id": "aima-ch15-c1",
      "type": "code",
      "title": "实现简化的微型 PPL 离散后验引擎（Trace 枚举推理）",
      "desc": "实现 <code>ppl_infer(prior_choices, lik_fn)</code>：已知候选隐参数列表 <code>prior_choices = [(val, prob), ...]</code>（先验分布）与似然函数 <code>lik_fn(val)</code>，返回归一化后验字典 <code>{val: posterior_prob}</code>。",
      "starterCode": "def ppl_infer(prior_choices, lik_fn):\n    return {}",
      "solution": "def ppl_infer(prior_choices, lik_fn):\n    unnorm = {v: p * lik_fn(v) for v, p in prior_choices}\n    z = sum(unnorm.values())\n    return {v: w / z for v, w in unnorm.items()} if z > 0 else {}",
      "harness": "post = ppl_infer([(\"fair\", 0.5), (\"biased\", 0.5)], lambda c: 0.5**3 if c == \"fair\" else 0.8**3)\nprint(f\"@@CASE_PASS:0:{post['biased']:.4f}\" if abs(post[\"biased\"] - 0.803768) < 1e-4 else f\"@@CASE_FAIL:0:0.8038|{post}\")",
      "testLabels": [
        "连续3次正面后偏心硬币后验 ≈ 0.8038"
      ],
      "explanation": "所有 PPL 引擎最终都是将程序 trace 的先验乘以全部 observe 节点的似然权重。"
    },
    {
      "id": "aima-ch15-c2",
      "type": "code",
      "title": "开放宇宙实体计数先验与泊松似然筛选",
      "desc": "假设现场可能存在 <code>k in {1, 2, 3}</code> 个发光信号源（先验等概率 <code>1/3</code>），传感器共观测到 <code>obs_cnt</code> 个探测事件。已知若有 <code>k</code> 个独立源时探测数量 <code>obs_cnt</code> 服从均值 <code>lambda = 2.0 * k</code> 的泊松分布，实现 <code>infer_num_objects(obs_cnt)</code> 用 <code>math.exp(-lam) * (lam ** obs_cnt) / math.factorial(obs_cnt)</code> 计算并返回最可能的源个数 <code>k</code>。",
      "starterCode": "import math\n\ndef infer_num_objects(obs_cnt):\n    return 1",
      "solution": "import math\n\ndef infer_num_objects(obs_cnt):\n    best_k, best_score = 1, -1.0\n    for k in (1, 2, 3):\n        lam = 2.0 * k\n        lik = math.exp(-lam) * (lam ** obs_cnt) / math.factorial(obs_cnt)\n        if lik > best_score:\n            best_score = lik\n            best_k = k\n    return best_k",
      "harness": "k0 = infer_num_objects(2)\nk1 = infer_num_objects(6)\nprint(f\"@@CASE_PASS:0:{k0}\" if k0 == 1 else f\"@@CASE_FAIL:0:1|{k0}\")\nprint(f\"@@CASE_PASS:1:{k1}\" if k1 == 3 else f\"@@CASE_FAIL:1:3|{k1}\")",
      "testLabels": [
        "2次探测 -> 推断1个源",
        "6次探测 -> 推断3个源"
      ],
      "explanation": "不预设固定个数变量，直接把对象数量 k 本身放进生成推理内。"
    }
  ]
};
