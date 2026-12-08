window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch4",
  "chapterNum": "AIMA · 第 4 章",
  "title": "复杂环境中的搜索",
  "prev": {
    "dir": "ch3",
    "label": "第 3 章 · 通过搜索进行问题求解"
  },
  "next": {
    "dir": "ch5",
    "label": "第 5 章 · 对抗搜索与博弈"
  },
  "sections": [
    {
      "id": "local-search",
      "title": "爬山法、模拟退火（Simulated Annealing）与局部束",
      "lead": "爬山法会在局部极值与高原卡死；模拟退火以指数概率 exp(ΔE / T) 接受较差移动，在温度足够慢下降时概率收敛到全局最优。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch4_sim_annealing.py",
          "code": "import math, random\n\ndef sim_annealing_max(f, x0, step=1.2, iters=1200, seed=42):\n    rng = random.Random(seed)\n    x = x0\n    best_x = x\n    for k in range(iters):\n        T = max(0.02, 5.0 * (0.995 ** k))\n        cand = max(-2.0, min(6.0, x + rng.uniform(-step, step)))\n        delta = f(cand) - f(x)\n        if delta > 0 or rng.random() < math.exp(delta / T):\n            x = cand\n            if f(x) > f(best_x):\n                best_x = x\n    return round(best_x, 2), round(f(best_x), 2)\n\n# 双峰函数：x=0 局优(2.0)，x=4.0 全优(4.0)\nf = lambda x: 2.0 * math.exp(-x*x) + 4.0 * math.exp(-((x-4.0)**2))\nprint(sim_annealing_max(f, 0.0))",
          "expected": "(4.0, 4.0)"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 4 章避坑总结",
      "lead": "局部束退化与过快降温。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "模拟退火降温过快（淬火）等价于贪心爬山",
          "body": "局部束搜索若直接选前 k 个最好后继容易全部挤进同一个山峰丧失多样性，配合随机束搜索或遗传交叉才能保留种群覆盖率。"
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
      "id": "aima-ch4-q1",
      "type": "chooser",
      "title": "最陡上升爬山法的三大障碍",
      "desc": "在连续/离散地形中，爬山法容易卡在局部极大值、山脊与哪一处？",
      "options": [
        "全局最大值",
        "高原（Plateaux：邻域全平坦无上升梯度）",
        "出发点",
        "目标点"
      ],
      "answer": 1,
      "explanation": "遇到平坦高原只能靠有限次横向移动或随机重启逃逸。"
    },
    {
      "id": "aima-ch4-q2",
      "type": "chooser",
      "title": "模拟退火高温与低温特性",
      "desc": "在模拟退火算法中，随着温度 T 逐渐降低，对变差移动（ΔE < 0）的接受概率 exp(ΔE / T) 会？",
      "options": [
        "越来越接近 1",
        "指数衰减接近 0，逐渐收敛为纯爬山",
        "保持 0.5",
        "随机跳回起点"
      ],
      "answer": 1,
      "explanation": "高温负责大步跨越山谷，低温负责在最优谷/峰内精细打磨。"
    },
    {
      "id": "aima-ch4-q3",
      "type": "chooser",
      "title": "AND-OR 搜索树中 AND 节点语义",
      "desc": "处理结果不确定的非确定动作（Contingency Planning）时，AND 节点代表？",
      "options": [
        "智能体只需选一个最好结果即可",
        "环境可能返回的多种可能结果分支，必须每条都有解才算整体有解",
        "所有节点并行加速",
        "剪枝节点"
      ],
      "answer": 1,
      "explanation": "OR 节点归智能体选动作，AND 节点由环境决定所有分支后果。"
    },
    {
      "id": "aima-ch4-q4",
      "type": "chooser",
      "title": "信念状态（Belief State）含义",
      "desc": "无传感器/部分可观测环境中，「信念状态」在数学上表示什么？",
      "options": [
        "单个确定状态",
        "智能体认为当前可能处于的物理状态集合（或概率分布）",
        "搜索深度",
        "启发值"
      ],
      "answer": 1,
      "explanation": "动作后把当前信念集里的每个状态分别推进再取并集，即确定态间的转移图变为信念空间图。"
    },
    {
      "id": "aima-ch4-f1",
      "type": "fill",
      "title": "模拟退火 Metropolis 接受概率公式",
      "desc": "当最大化问题出现 ΔE < 0 时，Metropolis 准则接受较差状态的条件概率是？",
      "question": "prob = math.___(delta / T)",
      "blanks": [
        "exp"
      ],
      "explanation": "P = exp(ΔE / T) 随着低温与负 ΔE 迅速减小。"
    },
    {
      "id": "aima-ch4-f2",
      "type": "fill",
      "title": "对局部状态按随机重启改善完备性的简单策略",
      "desc": "重复从随机初始状态出发执行爬山法直至找到目标称作 Random-___ Hill Climbing。",
      "question": "# Random-___ Hill Climbing",
      "blanks": [
        "Restart",
        "restart"
      ],
      "explanation": "每次随机重启成功率为 p，期望约 1/p 次即成功找到全局极值。"
    },
    {
      "id": "aima-ch4-f3",
      "type": "fill",
      "title": "遗传算法（GA）中混合两个父代基因的操作",
      "desc": "除了选择（Selection）和变异（Mutation），遗传算法中重组双亲染色体的核心算子是？",
      "question": "# Genetic operator combining two parents: ___",
      "blanks": [
        "crossover",
        "Crossover",
        "交叉"
      ],
      "explanation": "杂交/交叉（Crossover）允许合并不同个体的优良子模块。"
    },
    {
      "id": "aima-ch4-c1",
      "type": "code",
      "title": "实现确定性离散一维最陡上升爬山法",
      "desc": "实现 <code>hill_climb(values, start_idx)</code>：从数组下标 <code>start_idx</code> 出发，每步查看左邻和右邻中严格大于当前值的较大者移动过去，直到无法严格增大为止，返回停驻的下标（平局时选右侧）。",
      "starterCode": "def hill_climb(values, start_idx):\n    return start_idx",
      "solution": "def hill_climb(values, start_idx):\n    cur = start_idx\n    n = len(values)\n    while True:\n        best_idx = cur\n        if cur - 1 >= 0 and values[cur - 1] > values[best_idx]:\n            best_idx = cur - 1\n        if cur + 1 < n and values[cur + 1] >= values[best_idx] and values[cur + 1] > values[cur]:\n            best_idx = cur + 1\n        if best_idx == cur:\n            return cur\n        cur = best_idx",
      "harness": "r0 = hill_climb([1, 3, 7, 4, 10, 12], 0)\nr1 = hill_climb([2, 5, 5, 1], 1)\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == 2 else f\"@@CASE_FAIL:0:2|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == 1 else f\"@@CASE_FAIL:1:1|{r1}\")",
      "testLabels": [
        "停在局部极大值下标 2 (7)",
        "遇到平坦高原下标 1 停止"
      ],
      "explanation": "局部极值与高原正是简单爬山法停滞的典型场景。"
    },
    {
      "id": "aima-ch4-c2",
      "type": "code",
      "title": "实现无传感器确定动作下的信念状态转移",
      "desc": "已知所有物理状态与两动作转移字典 <code>trans = {state: {action: next_state}}</code>，实现 <code>belief_step(belief, action, trans)</code>：传入当前可能状态集合 <code>belief</code>（<code>set</code>），返回执行 <code>action</code> 后的新信念状态集合。",
      "starterCode": "def belief_step(belief, action, trans):\n    return set()",
      "solution": "def belief_step(belief, action, trans):\n    return {trans[s][action] for s in belief}",
      "harness": "tr = {\n    \"A_Dirty\": {\"Suck\": \"A_Clean\", \"Right\": \"B_Dirty\"},\n    \"A_Clean\": {\"Suck\": \"A_Clean\", \"Right\": \"B_Clean\"},\n    \"B_Dirty\": {\"Suck\": \"B_Clean\", \"Right\": \"B_Dirty\"},\n    \"B_Clean\": {\"Suck\": \"B_Clean\", \"Right\": \"B_Clean\"},\n}\nb1 = belief_step({\"A_Dirty\", \"A_Clean\", \"B_Dirty\", \"B_Clean\"}, \"Right\", tr)\nb2 = belief_step(b1, \"Suck\", tr)\nprint(f\"@@CASE_PASS:0:{sorted(b1)}\" if b1 == {\"B_Dirty\", \"B_Clean\"} else f\"@@CASE_FAIL:0:Bstates|{b1}\")\nprint(f\"@@CASE_PASS:1:{sorted(b2)}\" if b2 == {\"B_Clean\"} else f\"@@CASE_FAIL:1:BClean|{b2}\")",
      "testLabels": [
        "Right 收窄至 B 侧状态",
        "再 Suck 收敛到唯一确定 B_Clean"
      ],
      "explanation": "即使没有传感器（无观测），Right 后再 Suck 也能把 4 个不确定态完全消歧为唯一态！"
    }
  ]
};
