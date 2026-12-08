window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch5",
  "chapterNum": "AIMA · 第 5 章",
  "title": "对抗搜索与博弈",
  "prev": {
    "dir": "ch4",
    "label": "第 4 章 · 复杂环境中的搜索"
  },
  "next": {
    "dir": "ch6",
    "label": "第 6 章 · 约束满足问题（CSP）"
  },
  "sections": [
    {
      "id": "minimax-alphabeta",
      "title": "Minimax 与 α-β 剪枝（Alpha-Beta Pruning）",
      "lead": "α 是 MAX 沿途保底最好下界，β 是 MIN 沿途保底最好上界；一旦在某节点发现 α >= β 或 MIN 给出 <= α 的分支，立即剪枝！",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "anim-aima-ab",
          "title": "α-β 剪枝跳过无效子树（经典 AIMA 图 5.5）",
          "sub": "MAX 根节点看到左侧分支保证有 3 分；右侧 MIN 节点第一个叶节点就已经给出 2 分，立即触发 β 剪枝",
          "scenarios": [
            {
              "label": "α=3 剪掉右侧 MIN 剩余节点",
              "codeLines": [
                "Root(MAX): 先搜左子 MIN_L(叶:3,12,8) -> 得 3, 更新 alpha = 3",
                "Root(MAX): 再搜右子 MIN_R(alpha=3, beta=+inf)",
                "  MIN_R 第1个叶=2 -> v=min(+inf,2)=2 <= alpha(3)!",
                "  prune! MIN_R 后面的叶节点 4, 6 无需访问"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "左侧 MIN_L 从 [3, 12, 8] 选出最小值 3；MAX 根节点立即可得保底分 α = 3。",
                  "states": [
                    {
                      "name": "Root (MAX)",
                      "status": "active",
                      "badge": "alpha=3",
                      "value": "保底 >= 3",
                      "note": "左支已完结"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "右侧 MIN_R 先看到叶子 2，因此 MIN_R 最终顶多给 <= 2，绝无可能超过左侧的 3！",
                  "states": [
                    {
                      "name": "MIN_R",
                      "status": "warn",
                      "badge": "v=2 <= alpha(3)",
                      "value": "触发剪枝",
                      "note": "对手绝不会让你拿高分"
                    }
                  ]
                },
                {
                  "hl": 4,
                  "desc": "立刻砍掉 MIN_R 下剩余的叶子（4 与 6），最终根节点依然精确选出 3！",
                  "states": [
                    {
                      "name": "剪枝结果",
                      "status": "ok",
                      "badge": "Pruned 2 leaves",
                      "value": "Root = 3 (完全等价)",
                      "note": "理想排序复杂度 O(b^(d/2))"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "code",
          "name": "aima_ch5_alphabeta.py",
          "code": "visited = 0\n\ndef alphabeta(node, alpha, beta, is_max):\n    global visited\n    if isinstance(node, int):\n        visited += 1\n        return node\n    if is_max:\n        v = -10**9\n        for ch in node:\n            v = max(v, alphabeta(ch, alpha, beta, False))\n            alpha = max(alpha, v)\n            if v >= beta:\n                break\n        return v\n    else:\n        v = 10**9\n        for ch in node:\n            v = min(v, alphabeta(ch, alpha, beta, True))\n            beta = min(beta, v)\n            if v <= alpha:\n                break\n        return v\n\ntree = [[3, 12, 8], [2, 4, 6], [14, 5, 2]]\nval = alphabeta(tree, -10**9, 10**9, True)\nprint(f\"best={val} leaves_visited={visited}/9\")",
          "expected": "best=3 leaves_visited=7/9"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 5 章避坑总结",
      "lead": "估值截止地平线效应与 MCTS 参数。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "地平线效应（Horizon Effect）",
          "body": "有限深度剪断导致 AI 把无法避免的灾难推迟到截止深度之后（静默搜索 Quiescence Search 专用于缓解此问题）。"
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
      "id": "aima-ch5-q1",
      "type": "chooser",
      "title": "α-β 剪枝收益上限",
      "desc": "若每个节点的子节点按最优到最差顺序完美排列，α-β 剪枝把搜索深度指数从 O(b^d) 降至约？",
      "options": [
        "O(b^2)",
        "O(b^(d/2))（同等算力可多搜一倍深度）",
        "O(d)",
        "O(log b)"
      ],
      "answer": 1,
      "explanation": "完美着法排序使有效分支因子降为 √b。"
    },
    {
      "id": "aima-ch5-q2",
      "type": "chooser",
      "title": "MCTS UCB1 探索与利用公式",
      "desc": "UCT (Upper Confidence Bounds for Trees) 在决策子节点时加上的 C * sqrt(ln N_parent / N_child) 项主要作用是？",
      "options": [
        "保证不超时",
        "平衡「平均胜率高的利用（Exploitation）」与「访问次数少的新路径探索（Exploration）」",
        "剪枝必输分支",
        "随机选步"
      ],
      "answer": 1,
      "explanation": "N_child 越小的节点探索项越大，保证没有被充分试过的步法不至于被早早饿死。"
    },
    {
      "id": "aima-ch5-q3",
      "type": "chooser",
      "title": "含随机骰子双人博弈",
      "desc": "在如双陆棋这类既是对抗又是随机掷骰子的博弈中，除 MAX 和 MIN 外还需引入哪类树节点？",
      "options": [
        "AND 节点",
        "机会节点（Chance Node，对其子树取期望值）",
        "叶节点",
        "启发节点"
      ],
      "answer": 1,
      "explanation": "Expectiminimax 对机会节点按分支概率加权求和。"
    },
    {
      "id": "aima-ch5-q4",
      "type": "chooser",
      "title": "静默搜索（Quiescence Search）目的",
      "desc": "在深度截断叶子评估前继续对连续吃子/将军局面加深几步，主要是为了克制什么现象？",
      "options": [
        "内存溢出",
        "地平线效应导致在剧烈震荡局面误判盘面静态分",
        "剪枝太多",
        "哈希冲突"
      ],
      "answer": 1,
      "explanation": "只允许在表面平静的局面调用静态局面评估函数。"
    },
    {
      "id": "aima-ch5-f1",
      "type": "fill",
      "title": "α-β 剪枝触发中断条件",
      "desc": "当 MAX 更新 alpha 或 MIN 更新 beta 后发现下界不再小于上界即可中断遍历：",
      "question": "if alpha ___ beta: break",
      "blanks": [
        ">="
      ],
      "explanation": "alpha >= beta 说明该节点再往后看也不会改变祖先选择。"
    },
    {
      "id": "aima-ch5-f2",
      "type": "fill",
      "title": "蒙特卡洛树搜索四步循环",
      "desc": "Selection → Expansion → Simulation(Rollout) → ___：",
      "question": "# 4th phase of MCTS: ___",
      "blanks": [
        "Backpropagation",
        "backpropagation",
        "反向传播"
      ],
      "explanation": "将对局模拟胜负结果沿选中路径逐层回传更新访问与胜利统计。"
    },
    {
      "id": "aima-ch5-f3",
      "type": "fill",
      "title": "双人零和博弈另一方的效用关系",
      "desc": "零和博弈中 MAX 的收益 u_max 与 MIN 的收益 u_min 恒满足 u_max + u_min = ___。",
      "question": "u_min = ___ - u_max",
      "blanks": [
        "0"
      ],
      "explanation": "一方所得即为另一方所失。"
    },
    {
      "id": "aima-ch5-c1",
      "type": "code",
      "title": "实现带访问计数的 α-β 博弈树求值器",
      "desc": "实现 <code>ab_eval(node, is_max)</code>：<code>node</code> 可以是整数叶子或子列表嵌套，返回二元组 <code>(root_value, visited_leaf_count)</code>，要求严格遵循标准左到右 α-β 剪枝。",
      "starterCode": "def ab_eval(node, is_max=True):\n    return (0, 0)",
      "solution": "def ab_eval(node, is_max=True):\n    cnt = [0]\n    def dfs(cur, a, b, mx):\n        if isinstance(cur, int):\n            cnt[0] += 1\n            return cur\n        if mx:\n            v = -10**9\n            for ch in cur:\n                v = max(v, dfs(ch, a, b, False))\n                a = max(a, v)\n                if a >= b:\n                    break\n            return v\n        else:\n            v = 10**9\n            for ch in cur:\n                v = min(v, dfs(ch, a, b, True))\n                b = min(b, v)\n                if a >= b:\n                    break\n            return v\n    return dfs(node, -10**9, 10**9, is_max), cnt[0]",
      "harness": "t0 = [[3, 12, 8], [2, 4, 6], [14, 5, 2]]\nv0, c0 = ab_eval(t0, True)\nprint(f\"@@CASE_PASS:0:{v0},{c0}\" if (v0 == 3 and c0 == 7) else f\"@@CASE_FAIL:0:3,7|{v0},{c0}\")",
      "testLabels": [
        "经典 9 叶树剪枝得 3 且只访问 7 个叶"
      ],
      "explanation": "第 2 子树剪掉 2 个叶节点，而第 3 子树第一个叶=14>3 无剪枝且第3个叶=2<=3 在末尾才触发已遍历完。"
    },
    {
      "id": "aima-ch5-c2",
      "type": "code",
      "title": "实现 MCTS UCB1 最优子节点选择器",
      "desc": "给定父节点总访问次数 <code>N_parent</code> 及候选子节点字典列表 <code>children = [{\"name\": s, \"wins\": w, \"visits\": n}, ...]</code> 与探索常数 <code>c = 1.414</code>：若有未访问节点（<code>visits == 0</code>）优先返回第一个；否则返回使 <code>wins/visits + c * sqrt(ln(N_parent)/visits)</code> 最大的节点名。",
      "starterCode": "import math\n\ndef select_uct(N_parent, children, c=1.414):\n    return \"\"",
      "solution": "import math\n\ndef select_uct(N_parent, children, c=1.414):\n    for ch in children:\n        if ch[\"visits\"] == 0:\n            return ch[\"name\"]\n    return max(\n        children,\n        key=lambda ch: ch[\"wins\"] / ch[\"visits\"] + c * math.sqrt(math.log(N_parent) / ch[\"visits\"])\n    )[\"name\"]",
      "harness": "cands = [{\"name\": \"A\", \"wins\": 8, \"visits\": 10}, {\"name\": \"B\", \"wins\": 2, \"visits\": 2}]\nr0 = select_uct(12, cands, 1.414)\ncands2 = cands + [{\"name\": \"C\", \"wins\": 0, \"visits\": 0}]\nr1 = select_uct(12, cands2, 1.414)\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == \"B\" else f\"@@CASE_FAIL:0:B|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == \"C\" else f\"@@CASE_FAIL:1:C|{r1}\")",
      "testLabels": [
        "探索奖励使 B 胜出",
        "未访问 C 优先扩展"
      ],
      "explanation": "B 的平均胜率高达 1.0 且探索半径很大，优先探索潜在高价值分支。"
    }
  ]
};
