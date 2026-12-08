window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch18",
  "chapterNum": "AIMA · 第 18 章",
  "title": "多智能体决策",
  "prev": {
    "dir": "ch17",
    "label": "第 17 章 · 复杂决策（MDP 与 POMDP）"
  },
  "next": {
    "dir": "ch19",
    "label": "第 19 章 · 从样例中学习"
  },
  "sections": [
    {
      "id": "nash-vcg",
      "title": "纳什均衡、帕累托最优与 Vickrey 二价密封拍卖（VCG）",
      "lead": "Vickrey 拍卖中最高出价者胜出但只需支付「全场第二高出价」，于是任何竞拍者把出价报高或报低都绝无好处，唯一最优就是诚实报心里估值！",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch18_game_vcg.py",
          "code": "# 囚徒困境一般和收益表: payoff[row_action][col_action] = (u_row, u_col)\n# C=合作, D=背叛\npd = {\n    \"C\": {\"C\": (-1, -1), \"D\": (-5, 0)},\n    \"D\": {\"C\": (0, -5),  \"D\": (-3, -3)},\n}\n\n# 检验 (r, c) 是否为纯策略纳什均衡：任一方单独变心都无法获得严格更大收益\npure_ne = []\nfor r in (\"C\", \"D\"):\n    for c in (\"C\", \"D\"):\n        ur, uc = pd[r][c]\n        if all(pd[alt_r][c][0] <= ur for alt_r in (\"C\", \"D\")) and            all(pd[r][alt_c][1] <= uc for alt_c in (\"C\", \"D\")):\n            pure_ne.append((r, c))\nprint(\"Prisoner's Dilemma Pure NE:\", pure_ne)",
          "expected": "Prisoner's Dilemma Pure NE: [('D', 'D')]"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 18 章避坑总结",
      "lead": "纳什均衡既可能不唯一也可能非帕累托最优。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "纳什均衡（Nash Equilibrium）!= 社会总福利最大（Pareto Optimal）",
          "body": "囚徒困境的唯一纳什均衡 <code>(D, D)</code> 每人都拿 -3，严格劣于 <code>(C, C)</code> 的每人 -1！个体理性在缺失机制约束时会导致集体亏损（公地悲剧）。"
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
      "id": "aima-ch18-q1",
      "type": "chooser",
      "title": "纯策略纳什均衡的定义",
      "desc": "一组策略组合 <code>(s_1, ..., s_n)</code> 构成纳什均衡（Nash Equilibrium）是指？",
      "options": [
        "总收益最大化",
        "在其他人策略保持不变前提下，没有任何一个玩家能靠单独改变自己策略获得更高收益",
        "所有人选同样动作",
        "存在合作协议"
      ],
      "answer": 1,
      "explanation": "各方均无单方面偏离的动机即形成均衡不动点。"
    },
    {
      "id": "aima-ch18-q2",
      "type": "chooser",
      "title": "Vickrey（二价密封）拍卖关键性质",
      "desc": "在单物品 Vickrey 拍卖中，最高出价者得标并支付全场第二高出价。为什么它是激励相容（Strategy-Proof）的？",
      "options": [
        "可以合谋压价",
        "把出价设成等于真实估价是每个买家的占优策略：说谎抬高会赔本接盘，压低只会错过本来赚到的机会",
        "卖家保证赚最多",
        "需要多轮叫价"
      ],
      "answer": 1,
      "explanation": "支付价格独立于自己的出价，彻底断开说谎套利的杠杆。"
    },
    {
      "id": "aima-ch18-q3",
      "type": "chooser",
      "title": "纳什定理（Nash Theorem）保证什么",
      "desc": "在任意有限玩家且每人动作集有限的非合作博弈中，总是必定存在至少一个？",
      "options": [
        "纯策略纳什均衡",
        "混合策略（允许概率化选择动作的）纳什均衡",
        "严格占优均衡",
        "双赢方案"
      ],
      "answer": 1,
      "explanation": "如剪刀石头布没有纯策略均衡，但存在各 1/3 概率的混合纳什均衡。"
    },
    {
      "id": "aima-ch18-q4",
      "type": "chooser",
      "title": "帕累托改进（Pareto Improvement）含义",
      "desc": "从状态 A 变到状态 B 若被称为「帕累托占优（Pareto Dominant）」，需要满足？",
      "options": [
        "只有总和变大",
        "至少有一人收益严格变好且没有任何人收益变差",
        "所有人平分",
        "只看第一名"
      ],
      "answer": 1,
      "explanation": "零损害下还有人变得更好即构成帕累托改进。"
    },
    {
      "id": "aima-ch18-f1",
      "type": "fill",
      "title": "能把单物品 Vickrey 机制推广到多物品组合拍卖的通用真实报价框架",
      "desc": "Vickrey-Clarke-Groves 机制的三字母缩写是？",
      "question": "# Generalized strategy-proof mechanism for combinatorial auctions: ___",
      "blanks": [
        "VCG"
      ],
      "explanation": "VCG 向每位胜者收取其参与拍卖给其余参与者造成的外部性社会机会成本。"
    },
    {
      "id": "aima-ch18-f2",
      "type": "fill",
      "title": "无论对方怎么选、始终比己方任何其它策略赚得更多的策略",
      "desc": "这类必胜策略称作 Strictly ___ Strategy（严格占优策略）。",
      "question": "# Always yields highest payoff regardless of opponent: Strictly ___ Strategy",
      "blanks": [
        "Dominant",
        "dominant",
        "占优"
      ],
      "explanation": "在囚徒困境中「背叛 D」严格占优于「合作 C」。"
    },
    {
      "id": "aima-ch18-f3",
      "type": "fill",
      "title": "在 2×2 零和博弈中使对手没有任何可趁之机的混合概率分布求解基础方程",
      "desc": "在混策纳什均衡处，玩家让对方选自己两个纯粹动作时的期望收益完全 ___（令其无差别）。",
      "question": "# Mixed NE indifference principle: opponent's payoffs for each pure action are ___",
      "blanks": [
        "equal",
        "相等"
      ],
      "explanation": "无差别原则使对手甘愿保持随机混合比例。"
    },
    {
      "id": "aima-ch18-c1",
      "type": "code",
      "title": "求解任意双矩阵博弈的所有纯策略纳什均衡",
      "desc": "实现 <code>find_pure_ne(payoffs)</code>：给定二维矩阵 <code>payoffs[r][c] = (u_row, u_col)</code>，返回所有满足纯策略纳什均衡条件的坐标二元组列表 <code>[(r, c), ...]</code>（按行优先顺序）。",
      "starterCode": "def find_pure_ne(payoffs):\n    return []",
      "solution": "def find_pure_ne(payoffs):\n    R = len(payoffs)\n    C = len(payoffs[0]) if R else 0\n    col_best_r = [max(payoffs[r][c][0] for r in range(R)) for c in range(C)]\n    row_best_c = [max(payoffs[r][c][1] for c in range(C)) for r in range(R)]\n    return [\n        (r, c) for r in range(R) for c in range(C)\n        if payoffs[r][c][0] == col_best_r[c] and payoffs[r][c][1] == row_best_c[r]\n    ]",
      "harness": "# 性别大战 (协调博弈): 两个纯 NE (0,0) 与 (1,1)\nbos = [[(2, 1), (0, 0)], [(0, 0), (1, 2)]]\n# 剪刀石头布近似(或匹配硬币): 0 个纯 NE\nmp = [[(1, -1), (-1, 1)], [(-1, 1), (1, -1)]]\nr0 = find_pure_ne(bos)\nr1 = find_pure_ne(mp)\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == [(0,0),(1,1)] else f\"@@CASE_FAIL:0:[(0,0),(1,1)]|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == [] else f\"@@CASE_FAIL:1:[]|{r1}\")",
      "testLabels": [
        "协调博弈找到 2 个纯 NE",
        "Matching Pennies 无纯 NE"
      ],
      "explanation": "分别求列最优与行最优，交集即是全部纯策略纳什均衡。"
    },
    {
      "id": "aima-ch18-c2",
      "type": "code",
      "title": "实现多槽位 VCG 拍卖胜者选择与真实支付额计算",
      "desc": "假设有 <code>k</code> 个同质广告位（竞拍者一人至多占 1 席），出价列表为 <code>bids = [(name, price), ...]</code>，按价格降序选前 <code>min(k, len(bids))</code> 位获胜（平局按名字升序），依据 VCG 外部性定价，每位获胜者均需支付第 <code>k+1</code> 高的落选出价（若人数 <code>&lt;= k</code> 则支付 <code>0</code>）。实现 <code>vcg_k_slots(bids, k)</code> 返回字典 <code>{winner: payment}</code>。",
      "starterCode": "def vcg_k_slots(bids, k):\n    return {}",
      "solution": "def vcg_k_slots(bids, k):\n    if k <= 0 or not bids:\n        return {}\n    ranked = sorted(bids, key=lambda kv: (-kv[1], kv[0]))\n    winners = ranked[:k]\n    pay = ranked[k][1] if len(ranked) > k else 0\n    return {name: pay for name, _ in winners}",
      "harness": "r0 = vcg_k_slots([(\"A\", 100), (\"B\", 80), (\"C\", 50), (\"D\", 30)], 2)\nr1 = vcg_k_slots([(\"A\", 10)], 2)\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == {\"A\": 50, \"B\": 50} else f\"@@CASE_FAIL:0:50|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == {\"A\": 0} else f\"@@CASE_FAIL:1:0|{r1}\")",
      "testLabels": [
        "2席选A/B均付第3高价50",
        "不足k人时付0"
      ],
      "explanation": "每个获胜者挤掉的刚好是第 k+1 名原本能中标带来的社会价值。"
    }
  ]
};
