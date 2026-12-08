window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch16",
  "chapterNum": "AIMA · 第 16 章",
  "title": "简单决策",
  "prev": {
    "dir": "ch15",
    "label": "第 15 章 · 概率编程"
  },
  "next": {
    "dir": "ch17",
    "label": "第 17 章 · 复杂决策（MDP 与 POMDP）"
  },
  "sections": [
    {
      "id": "eu-and-vpi",
      "title": "风险厌恶凹效用与完美信息期望价值（VPI）",
      "lead": "VPI(E_j) 永远是非负的（免费获得额外信息绝不会让理性决策期望变差）；一旦信息成本高于 VPI 就不该买。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch16_vpi.py",
          "code": "# 先验：挖井有石油概率 0.5；钻井收益 +100 万或亏损 -60 万；不钻收益 0\np_oil = 0.5\neu_prior = max(0.0, p_oil * 100.0 + (1.0 - p_oil) * (-60.0)) # max(0, 20) = 20\n\n# 如果花钱能做完美地震勘探提前得知是否有油：\n# 有油时选择钻 (+100)，无油时选不钻 (0)\neu_with_info = p_oil * max(0.0, 100.0) + (1.0 - p_oil) * max(0.0, -60.0)\nvpi = eu_with_info - eu_prior\nprint(f\"EU_prior={eu_prior} EU_info={eu_with_info} VPI={vpi}\")",
          "expected": "EU_prior=20.0 EU_info=50.0 VPI=30.0"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 16 章避坑总结",
      "lead": "信息价值的非加性与顺序条件。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "直接用 EMV（期望货币价值）忽略重大灾难风险偏好",
          "body": "100% 拿 100 万 vs 50% 拿 250 万 / 50% 破产，虽然后者 EMV 更高，但财富边际效用递减（凹函数如 U=ln W）决定了理性人表现风险厌恶。"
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
      "id": "aima-ch16-q1",
      "type": "chooser",
      "title": "完美信息价值 VPI 的符号范围",
      "desc": "在理想理性决策下（暂不扣测试费用），任何新证据 E_j 的信息价值 VPI(E_j) 在数学上必定满足？",
      "options": [
        "可能为负",
        "非负（VPI(E_j) >= 0，等于 0 当且仅当任何观测结果都不改变最佳动作）",
        "必严格大于 1",
        "等于先验方差"
      ],
      "answer": 1,
      "explanation": "知道更多免费信息最多只可能保留旧最佳动作，至少不差于盲选。"
    },
    {
      "id": "aima-ch16-q2",
      "type": "chooser",
      "title": "风险厌恶（Risk-Averse）效用函数形状",
      "desc": "当一个人宁可要确定性的 500 元也不愿意接受 50% 概率 1000 元 / 50% 概率 0 元的赌局，其效用曲线 U(money) 是？",
      "options": [
        "线性函数",
        "严格凹函数（边际效用递减，斜率越来越平）",
        "凸函数",
        "常函数"
      ],
      "answer": 1,
      "explanation": "凹曲线满足 U(E[L]) > E[U(L)]（Jensen 不等式）。"
    },
    {
      "id": "aima-ch16-q3",
      "type": "chooser",
      "title": "确定等值（Certainty Equivalent）定义",
      "desc": "使决策者觉得「确定拿到 X 元」与「参与某风险赌局 L」无差别的那笔确定金额 X 称作？",
      "options": [
        "保险费",
        "赌局 L 的确定等值（Certainty Equivalent）",
        "期望收益",
        "标准差"
      ],
      "answer": 1,
      "explanation": "确定等值与期望收益之差即为愿意为规避风险付出的风险溢价。"
    },
    {
      "id": "aima-ch16-q4",
      "type": "chooser",
      "title": "决策网络（影响图 Influence Diagram）节点分类",
      "desc": "决策网络在贝叶斯网络 Chance（随机椭圆）节点之外新增的两种图形节点是？",
      "options": [
        "AND 与 OR 节点",
        "决策节点（矩形，Agent 可选动作）与效用节点（菱形，标量收益）",
        "隐藏节点与输出节点",
        "起点与终点"
      ],
      "answer": 1,
      "explanation": "决策节点代表控制点，菱形代表最终汇总效用函数。"
    },
    {
      "id": "aima-ch16-f1",
      "type": "fill",
      "title": "多属性/货币效用满足边际递减的模型函数",
      "desc": "常用的对数效用函数 U(W) 体现了边际财富效用递减：",
      "question": "U = math.___(wealth)",
      "blanks": [
        "log",
        "log10"
      ],
      "explanation": "对数函数是最经典的凹效用模型，代表风险厌恶。"
    },
    {
      "id": "aima-ch16-f2",
      "type": "fill",
      "title": "计算信息价值（VPI）公式",
      "desc": "VPI(E) = 获悉 E 后的期望效用 - 获悉前的期望效用：",
      "question": "vpi = eu_after_info - ___",
      "blanks": [
        "eu_prior",
        "eu_before"
      ],
      "explanation": "增量效用净增益才是愿意购买情报的最高出价上限。"
    },
    {
      "id": "aima-ch16-f3",
      "type": "fill",
      "title": "若无论信息结果是什么都不改变动作选择，则 VPI 等于",
      "desc": "当动作选定完全不受某个无关或太弱指标影响时，它的 VPI 等于 ___。",
      "question": "# When optimal action never changes for any observation: VPI = ___",
      "blanks": [
        "0",
        "0.0"
      ],
      "explanation": "信息价值严格来自「因知道它而做出更好的原本不会选的动作」。"
    },
    {
      "id": "aima-ch16-c1",
      "type": "code",
      "title": "计算任意决策问题的精准信息价值 VPI",
      "desc": "实现 <code>compute_vpi(p_state_list, payoffs)</code>：假设有 <code>m</code> 个互斥自然状态，先验概率列表为 <code>p_state_list</code>，动作列表 <code>payoffs = [[u(a_i, s_0), u(a_i, s_1), ...], ...]</code>。计算获悉真实状态（完美信息）时的 VPI。",
      "starterCode": "def compute_vpi(p_state_list, payoffs):\n    return 0.0",
      "solution": "def compute_vpi(p_state_list, payoffs):\n    eu_prior = max(\n        sum(p * u for p, u in zip(p_state_list, row))\n        for row in payoffs\n    )\n    eu_info = sum(\n        p_s * max(row[s] for row in payoffs)\n        for s, p_s in enumerate(p_state_list)\n    )\n    return eu_info - eu_prior",
      "harness": "v0 = compute_vpi([0.5, 0.5], [[0, 0], [100, -60]])\nv1 = compute_vpi([0.5, 0.5], [[10, 20], [5, 5]]) # 动作0全优，无需情报\nprint(f\"@@CASE_PASS:0:{v0:.1f}\" if abs(v0 - 30.0) < 1e-6 else f\"@@CASE_FAIL:0:30.0|{v0}\")\nprint(f\"@@CASE_PASS:1:{v1:.1f}\" if abs(v1 - 0.0) < 1e-6 else f\"@@CASE_FAIL:1:0.0|{v1}\")",
      "testLabels": [
        "石油钻井 VPI = 30.0",
        "占优动作无需情报 VPI = 0.0"
      ],
      "explanation": "对比无信息时的 max sum 与有完美信息后的 sum max（Jensen 不等式必 >= 0）。"
    },
    {
      "id": "aima-ch16-c2",
      "type": "code",
      "title": "计算风险厌恶对数效用下的确定等值（Certainty Equivalent）",
      "desc": "假设效用函数为 <code>U(w) = ln(w)</code>（<code>w &gt; 0</code>），已知彩票分布 <code>outcomes = [(prob, wealth), ...]</code>，实现 <code>certainty_equivalent_ln(outcomes)</code> 返回满足 <code>ln(CE) = E[ln(W)]</code> 的确定等值 <code>CE</code>。",
      "starterCode": "import math\n\ndef certainty_equivalent_ln(outcomes):\n    return 0.0",
      "solution": "import math\n\ndef certainty_equivalent_ln(outcomes):\n    eu = sum(p * math.log(w) for p, w in outcomes)\n    return math.exp(eu)",
      "harness": "ce = certainty_equivalent_ln([(0.5, 100.0), (0.5, 10000.0)])\n# log mean = 0.5*(2 + 4)*ln10 = 3*ln10 -> exp = 1000.0 (远低于期望财富 5050!)\nprint(f\"@@CASE_PASS:0:{ce:.2f}\" if abs(ce - 1000.0) < 1e-4 else f\"@@CASE_FAIL:0:1000.0|{ce}\")",
      "testLabels": [
        "几何平均确定等值 1000.0 << 期望 5050"
      ],
      "explanation": "对数效用下的确定等值恰好等于财富的几何平均值！"
    }
  ]
};
