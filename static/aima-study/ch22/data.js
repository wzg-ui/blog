window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch22",
  "chapterNum": "AIMA · 第 22 章",
  "title": "强化学习",
  "prev": {
    "dir": "ch21",
    "label": "第 21 章 · 深度学习"
  },
  "next": {
    "dir": "ch23",
    "label": "第 23 章 · 自然语言处理"
  },
  "sections": [
    {
      "id": "td-sarsa-qlearning",
      "title": "Off-Policy Q-Learning vs On-Policy SARSA",
      "lead": "走悬崖边问题最明显：SARSA 学的是「含自己偶尔失足探索风险的安全远路」，而 Q-Learning 直接对下一状态取 max，学会贴近悬崖的最短最优路。",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "anim-aima-ql",
          "title": "Q-Learning 单步 TD 误差自举更新演示",
          "sub": "观察 (s, a, r, s') 转移经验如何通过目标 r + γ max Q(s', a') 把终点奖励一路往回牵引",
          "scenarios": [
            {
              "label": "Q(S1, Go) 从 0 被拉向终点 +1",
              "codeLines": [
                "Q[S1, Go] = 0.0,  Q[Goal, *] = 0.0 (终止奖励 r = +1.0)",
                "TD Target = r + gamma * max_a' Q[s', a'] = 1.0 + 0.9 * 0 = 1.0",
                "TD Error  = TD_Target - Q[S1, Go] = 1.0 - 0.0 = 1.0",
                "Update: Q[S1, Go] += alpha * TD_Error (alpha=0.5) -> 0.50"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "初始 Q 表全为 0。智能体在状态 S1 选动作 Go 恰好掉进终点收到即时奖励 r=+1.0。",
                  "states": [
                    {
                      "name": "经验元组",
                      "status": "active",
                      "badge": "(s,a,r,s')",
                      "value": "(S1, Go, +1.0, Goal)",
                      "note": "无需知道转移概率 P"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "算出预期目标（TD Target = 1.0）与当前估计 Q=0.0 之间的差距（TD Error = +1.0）。",
                  "states": [
                    {
                      "name": "TD Error",
                      "status": "warn",
                      "badge": "+1.0",
                      "value": "意外比预期更好",
                      "note": "误差直接指导修正方向"
                    }
                  ]
                },
                {
                  "hl": 4,
                  "desc": "按学习率 α=0.5 往目标靠近半步得 Q=0.5；下次有人走到 S0 再进 S1 时，就能把 0.5 再传回 S0。",
                  "states": [
                    {
                      "name": "Q[S1, Go]",
                      "status": "ok",
                      "badge": "0.0 -> 0.50",
                      "value": "价值开始倒灌传播",
                      "note": "多轮交互后收敛至 Q*"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "code",
          "name": "aima_ch22_qlearning.py",
          "code": "# 1D 链式迷宫 0 -> 1 -> 2(Goal +1)\nimport random\n\nrng = random.Random(42)\nQ = {s: {a: 0.0 for a in (-1, 1)} for s in (0, 1)}\nalpha, gamma, eps = 0.2, 0.9, 0.2\n\nfor _ in range(300):\n    s = 0\n    for _step in range(10):\n        a = rng.choice((-1, 1)) if rng.random() < eps else max((-1, 1), key=lambda act: (Q[s][act], act))\n        ns = max(0, min(2, s + a))\n        r = 1.0 if ns == 2 else 0.0\n        nxt_max = 0.0 if ns == 2 else max(Q[ns].values())\n        Q[s][a] += alpha * (r + gamma * nxt_max - Q[s][a])\n        if ns == 2:\n            break\n        s = ns\n\nprint(f\"Q(0,+1)={Q[0][1]:.3f} Q(1,+1)={Q[1][1]:.3f}\")",
          "expected": "Q(0,+1)=0.900 Q(1,+1)=1.000"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 22 章避坑总结",
      "lead": "高估偏差与探索衰减。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "Q-Learning 的 max 算子会导致「最大化系统性正高估偏差」",
          "body": "随机环境里对含噪估值的多个动作直接取 <code>max</code>，预期必然高估（<code>E[max X] &gt;= max E[X]</code>）；工程上常改用 <strong>Double Q-Learning</strong> 解耦「选择最值动作」与「评估该动作价值」的两套表。"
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
      "id": "aima-ch22-q1",
      "type": "chooser",
      "title": "Q-Learning 与 SARSA 的根本差异",
      "desc": "在时序差分备份计算下一个状态目标值时，Q-Learning 被称为 Off-Policy（离策略）算法是因为？",
      "options": [
        "不探索新动作",
        "目标项里用的是 max_a' Q(s', a')（假设未来按最贪心最优策略走），而不管当前行为策略实际选了什么探索动作",
        "不用学习率",
        "必须整局结束再更新"
      ],
      "answer": 1,
      "explanation": "SARSA 使用实际执行出的下步动作 Q(s', a')（On-Policy）；Q-Learning 使用最优 max（Off-Policy）。"
    },
    {
      "id": "aima-ch22-q2",
      "type": "chooser",
      "title": "TD 学习与蒙特卡洛（MC）估计的区别",
      "desc": "相比于 MC 必须等整个回合结束算出真实 G_t 再更新，TD(0) 可以每走一步立刻更新的原因是？",
      "options": [
        "MC 是有偏的",
        "TD 用后续状态的当前估计值 V(s') 来近似替代余下真实回报（Bootstrapping 自举）",
        "TD 不受奖励影响",
        "MC 不适用连续任务"
      ],
      "answer": 1,
      "explanation": "TD 用「一阶一步真实奖励 + γ V(s') 猜测」代替整条未来序列，方差更低且能学不终止任务。"
    },
    {
      "id": "aima-ch22-q3",
      "type": "chooser",
      "title": "REINFORCE 策略梯度算法添加基准（Baseline）的作用",
      "desc": "在策略梯度更新 <code>∇ log π(a|s) * (G_t - b(s))</code> 中减去状态基准线 <code>b(s)</code>（如价值函数 V(s)）是为了？",
      "options": [
        "改变期望梯度方向",
        "在不引入任何期望梯度偏差的前提下大幅降低梯度估计方差，稳定加速收敛",
        "变成本质 Q-learning",
        "让所有动作概率相等"
      ],
      "answer": 1,
      "explanation": "由于 E[b(s) ∇ log π(a|s)] = 0，减去任意仅与状态有关的基线期望完全无偏且显著降噪（Actor-Critic 基础）。"
    },
    {
      "id": "aima-ch22-q4",
      "type": "chooser",
      "title": "悬崖漫步问题中 SARSA 与 Q-Learning 的表现",
      "desc": "当智能体依然维持一定 ε=0.1 随机探索率时，悬崖问题上哪种算法往往能学到绕开悬崖的安全内侧路径？",
      "options": [
        "Q-Learning",
        "SARSA（因为把 ε-贪心失足风险真实计入了期望回传）",
        "纯随机",
        "都不行"
      ],
      "answer": 1,
      "explanation": "On-Policy 的 SARSA 诚实反映自身会偶尔随机乱走并掉下悬崖，于是自己退向安全通道。"
    },
    {
      "id": "aima-ch22-f1",
      "type": "fill",
      "title": "Q-Learning 更新步的 TD 误差核心式",
      "desc": "填补单步时序差分更新公式中的目标最大值运算符。",
      "question": "Q[s][a] += alpha * (r + gamma * ___(Q[s_next].values()) - Q[s][a])",
      "blanks": [
        "max"
      ],
      "explanation": "对后继状态取最大动作价值。"
    },
    {
      "id": "aima-ch22-f2",
      "type": "fill",
      "title": "均衡利用最优与随机尝试的最常用简单探索策略",
      "desc": "以 ε 概率随机均匀试探、1-ε 概率选当前最佳动作称作 ___ -Greedy。",
      "question": "# Exploration strategy choosing random action with prob eps: ___-greedy",
      "blanks": [
        "epsilon",
        "eps",
        "ε"
      ],
      "explanation": "通常随着交互进行让 ε 逐渐退火衰减。"
    },
    {
      "id": "aima-ch22-f3",
      "type": "fill",
      "title": "衡量某状态下选动作 a 比平均好多少的常用函数（A = Q - V）",
      "desc": "Actor-Critic 常用的优势函数 ___ Function：",
      "question": "# A(s, a) = Q(s, a) - V(s): ___ Function",
      "blanks": [
        "Advantage",
        "advantage",
        "优势"
      ],
      "explanation": "正优势代表该动作表现超出了该状态的平均期望。"
    },
    {
      "id": "aima-ch22-c1",
      "type": "code",
      "title": "实现离线回放 Q-Learning 更新函数",
      "desc": "实现 <code>q_learn_replay(transitions, alpha=0.5, gamma=0.9)</code>：传入经验列表 <code>[(s, a, r, ns, done), ...]</code>，初始化缺失项为 <code>0.0</code>，依次按标准 Q-Learning 规则更新（若 <code>done</code> 为真则后继项取 <code>0.0</code>），返回最终嵌套字典 <code>Q</code>。",
      "starterCode": "def q_learn_replay(transitions, alpha=0.5, gamma=0.9):\n    return {}",
      "solution": "def q_learn_replay(transitions, alpha=0.5, gamma=0.9):\n    Q = {}\n    for s, a, r, ns, done in transitions:\n        Q.setdefault(s, {})\n        Q[s].setdefault(a, 0.0)\n        if done:\n            nxt = 0.0\n        else:\n            Q.setdefault(ns, {})\n            nxt = max(Q[ns].values()) if Q[ns] else 0.0\n        Q[s][a] += alpha * (r + gamma * nxt - Q[s][a])\n    return Q",
      "harness": "exps = [(\"S1\",\"Go\",1.0,\"G\",True), (\"S0\",\"Go\",0.0,\"S1\",False)]\nQ = q_learn_replay(exps, 0.5, 0.9)\n# S1,Go -> 0.5; S0,Go -> 0.5*(0 + 0.9*0.5 - 0) = 0.225\nok = abs(Q[\"S1\"][\"Go\"] - 0.5) < 1e-6 and abs(Q[\"S0\"][\"Go\"] - 0.225) < 1e-6\nprint(f\"@@CASE_PASS:0:{Q}\" if ok else f\"@@CASE_FAIL:0:0.5/0.225|{Q}\")",
      "testLabels": [
        "两步回放倒灌 Q(S1)=0.5, Q(S0)=0.225"
      ],
      "explanation": "经验回放顺序倒灌精准传播奖励。"
    },
    {
      "id": "aima-ch22-c2",
      "type": "code",
      "title": "实现 TD(0) 状态价值在线更新函数",
      "desc": "实现 <code>td0_eval(V, s, r, ns, done, alpha=0.1, gamma=0.9)</code>：原地/返回新更新后状态 <code>s</code> 的价值（如果 <code>done</code> 为真则 <code>V[ns]</code> 视为 <code>0.0</code>）。",
      "starterCode": "def td0_eval(V, s, r, ns, done, alpha=0.1, gamma=0.9):\n    return dict(V)",
      "solution": "def td0_eval(V, s, r, ns, done, alpha=0.1, gamma=0.9):\n    res = dict(V)\n    vs = res.get(s, 0.0)\n    vns = 0.0 if done else res.get(ns, 0.0)\n    res[s] = vs + alpha * (r + gamma * vns - vs)\n    return res",
      "harness": "v = td0_eval({\"A\": 0.2, \"B\": 0.8}, \"A\", -0.1, \"B\", False, alpha=0.5, gamma=0.9)\n# 0.2 + 0.5*(-0.1 + 0.72 - 0.2) = 0.2 + 0.21 = 0.41\nprint(f\"@@CASE_PASS:0:{v['A']:.4f}\" if abs(v[\"A\"] - 0.41) < 1e-6 else f\"@@CASE_FAIL:0:0.41|{v}\")",
      "testLabels": [
        "TD(0) 状态估计更新 -> 0.41"
      ],
      "explanation": "被动价值评估直接把即时奖励与后继估计自举结合。"
    }
  ]
};
