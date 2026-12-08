window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch17",
  "chapterNum": "AIMA · 第 17 章",
  "title": "复杂决策（MDP 与 POMDP）",
  "prev": {
    "dir": "ch16",
    "label": "第 16 章 · 简单决策"
  },
  "next": {
    "dir": "ch18",
    "label": "第 18 章 · 多智能体决策"
  },
  "sections": [
    {
      "id": "mdp-value-iter",
      "title": "Bellman 最优方程、值迭代（VI）与策略迭代（PI）",
      "lead": "因为折扣因子 γ < 1，Bellman 算子是压缩映射（Contraction），从全零初始化反复同步备份必以指数级速度唯一收敛到最优价值 U*。",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "anim-aima-mdp",
          "title": "MDP 值迭代 Bellman 更新收缩步进",
          "sub": "观察 3 状态直线走廊中终点 +1 奖励如何借折扣 γ=0.9 逐轮逆向传播回起点",
          "scenarios": [
            {
              "label": "S0 <-> S1 -> Goal(+1)",
              "codeLines": [
                "U_0 = {S0: 0, S1: 0, Goal: 1.0}  # 终点固定价值",
                "Iter 1: S1 走 Right 概率 0.8 进 Goal -> U_1[S1] = 0 + 0.9*(0.8*1) = 0.72",
                "Iter 2: S0 看到 S1=0.72 -> U_2[S0] = 0.9*0.72 = 0.648",
                "Iter k: S0, S1 收敛并提取最优策略 argmax Q(s, a)"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "初始化全部非终止状态价值为 0，仅终点 Goal 有奖励 +1。",
                  "states": [
                    {
                      "name": "U_0",
                      "status": "active",
                      "badge": "初始",
                      "value": "S0=0, S1=0, Goal=1",
                      "note": "信息尚未传播"
                    }
                  ]
                },
                {
                  "hl": 2,
                  "desc": "第 1 轮备份：S1 紧邻终点，率先拿到预期回报 γ * 0.8 * 1 = 0.72。",
                  "states": [
                    {
                      "name": "U_1[S1]",
                      "status": "warn",
                      "badge": "0.72",
                      "value": "S0=0 -> S1=0.72",
                      "note": "每次传播一跳"
                    }
                  ]
                },
                {
                  "hl": [
                    3,
                    4
                  ],
                  "desc": "第 2 轮起传播至 S0，随后每轮最大变更量以 γ 速率缩小直到小于阈值，导出最优策略 π*(s)。",
                  "states": [
                    {
                      "name": "收敛",
                      "status": "ok",
                      "badge": "收缩不动点",
                      "value": "全部状态按最稳捷径指向 Goal",
                      "note": "唯一最优价值解"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "code",
          "name": "aima_ch17_mdp_vi.py",
          "code": "# 经典 3 状态确定/随机混合 MDP：S0 -> S1 -> G(+1), 每步移动收益 -0.04\nstates = [\"S0\", \"S1\", \"G\"]\nterminals = {\"G\"}\nrewards = {\"S0\": -0.04, \"S1\": -0.04, \"G\": 1.0}\ntrans = {\n    \"S0\": {\"Go\": [(0.8, \"S1\"), (0.2, \"S0\")], \"Stay\": [(1.0, \"S0\")]},\n    \"S1\": {\"Go\": [(0.8, \"G\"),  (0.2, \"S1\")], \"Stay\": [(1.0, \"S1\")]},\n}\ngamma = 0.9\nU = {s: rewards[s] for s in states}\nfor _ in range(50):\n    U_new = dict(U)\n    for s in states:\n        if s in terminals:\n            continue\n        U_new[s] = rewards[s] + gamma * max(\n            sum(p * U[ns] for p, ns in outs) for outs in trans[s].values()\n        )\n    U = U_new\nprint(f\"U(S0)={U['S0']:.4f} U(S1)={U['S1']:.4f}\")",
          "expected": "U(S0)=0.6794 U(S1)=0.8293"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 17 章避坑总结",
      "lead": "Bellman 非线性 max 与同步更新缓冲。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "注意「状态价值 Bellman 最优方程」是非线性的（含 max）",
          "body": "一旦策略 π 固定下来（Policy Evaluation），方程立刻退化成不含 max 的线性方程组 <code>U = R + γ T U</code>，这也是为什么策略迭代在状态不大时只需数步即精确收敛。"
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
      "id": "aima-ch17-q1",
      "type": "chooser",
      "title": "折扣因子 γ ∈ (0, 1) 的双重作用",
      "desc": "无限时域 MDP 引入折扣因子 <code>γ &lt; 1</code> 的主要数学与语义意义是？",
      "options": [
        "加快随机数生成",
        "刻画「当前奖励比未来更值钱」的时间偏好，并确保几何级数收益和必有界且 Bellman 算子收缩收敛",
        "惩罚动作切换",
        "把过程变为确定性"
      ],
      "answer": 1,
      "explanation": "只要 |R|<=R_max 且 0<=γ<1，总折现回报严格有界于 R_max / (1-γ)。"
    },
    {
      "id": "aima-ch17-q2",
      "type": "chooser",
      "title": "值迭代 vs 策略迭代差异",
      "desc": "在状态数中小规模的 MDP 上，策略迭代（Policy Iteration）相比于值迭代往往只需要极少外层步数即达到完全精确解，因为？",
      "options": [
        "它不用折扣因子",
        "它在给定当前固定策略 π 后通过解线性方程组直接算出该策略精确稳态价值再全局贪心改进",
        "它忽略转移概率",
        "它不做 Bellman 备份"
      ],
      "answer": 1,
      "explanation": "策略空间离散有限，一旦局部策略改进稳定即已求得绝对最优策略，无需等到浮点 U 收敛到 10^-9。"
    },
    {
      "id": "aima-ch17-q3",
      "type": "chooser",
      "title": "POMDP 的决策输入到底是什么",
      "desc": "在部分可观测马尔可夫决策过程（POMDP）中，为什么最优策略必须定义在连续「信念状态 b(s)」上而不能仅靠单步原始观测 o？",
      "options": [
        "为了增大维度",
        "当前单次观测不满足马尔可夫性；将历史汇总为信念分布 b(s) 后，信念空间恰好构成一个连续完全可观测 MDP",
        "传感器坏了",
        "因为奖励未知"
      ],
      "answer": 1,
      "explanation": "POMDP 在连续信念单纯形上退化回完美可观测的 Belief-MDP，最优值函数则是分片线性凸函数。"
    },
    {
      "id": "aima-ch17-q4",
      "type": "chooser",
      "title": "Q-function Q(s, a) 与 V(s)/U(s) 的关系",
      "desc": "动作价值函数 <code>Q*(s, a)</code> 与状态价值 <code>U*(s)</code> 恒满足？",
      "options": [
        "U*(s) = sum_a Q*(s, a)",
        "U*(s) = max_a Q*(s, a)",
        "Q*(s, a) = U*(s)",
        "无固定关系"
      ],
      "answer": 1,
      "explanation": "最优状态价值即该状态下采取最好动作能得到的期望总回报。"
    },
    {
      "id": "aima-ch17-f1",
      "type": "fill",
      "title": "Bellman 状态价值备份公式空缺项",
      "desc": "使用标准 AIMA U(s) 符号补全值迭代更新：U'(s) = R(s) + ___ * max_a Σ P(s'|s,a) U(s')。",
      "question": "U_next[s] = R[s] + ___ * best_action_expected",
      "blanks": [
        "gamma",
        "γ"
      ],
      "explanation": "每前瞻一步转移均需乘上折扣因子 gamma。"
    },
    {
      "id": "aima-ch17-f2",
      "type": "fill",
      "title": "证明值迭代收敛于唯一不动点的核心数学定理性质",
      "desc": "由于 max_s |B(U)(s) - B(V)(s)| <= gamma * max_s |U(s) - V(s)|，Bellman 备份算子被称为 ___ Mapping（压缩映射）。",
      "question": "# Bellman operator B satisfies ||BU - BV|| <= gamma ||U - V||: ___ Mapping",
      "blanks": [
        "Contraction",
        "contraction",
        "压缩"
      ],
      "explanation": "根据 Banach 不动点定理，压缩映射存在唯一不动点且任意初值迭代必收敛。"
    },
    {
      "id": "aima-ch17-f3",
      "type": "fill",
      "title": "POMDP 最优值函数在信念空间上的几何形状",
      "desc": "有限视界 POMDP 最优价值函数总是分片 ___ 且凸的（Piecewise Linear and Convex, PWLC）。",
      "question": "# Finite-horizon POMDP V*(b) is Piecewise ___ and Convex",
      "blanks": [
        "Linear",
        "linear",
        "线性"
      ],
      "explanation": "每个纯条件计划的预期效用都是信念向量上的超平面线性函数，取 max 即凸。"
    },
    {
      "id": "aima-ch17-c1",
      "type": "code",
      "title": "实现通用 MDP 值迭代并提取最优策略 π*",
      "desc": "实现 <code>value_iteration(states, terminals, rewards, trans, gamma=0.9, eps=1e-6)</code>：<code>trans</code> 格式为 <code>{s: {act: [(p, ns), ...]}}</code>。迭代直到最大变动 <code>&lt; eps * (1 - gamma) / gamma</code>，返回二元组 <code>(U_dict, policy_dict)</code>（终止态 <code>policy[s] = None</code>）。",
      "starterCode": "def value_iteration(states, terminals, rewards, trans, gamma=0.9, eps=1e-6):\n    return {}, {}",
      "solution": "def value_iteration(states, terminals, rewards, trans, gamma=0.9, eps=1e-6):\n    U = {s: 0.0 for s in states}\n    for s in terminals:\n        U[s] = rewards[s]\n    thresh = eps * (1.0 - gamma) / gamma if gamma > 0 else eps\n    while True:\n        U_next = dict(U)\n        delta = 0.0\n        for s in states:\n            if s in terminals:\n                U_next[s] = rewards[s]\n                continue\n            U_next[s] = rewards[s] + gamma * max(\n                sum(p * U[ns] for p, ns in outs) for outs in trans[s].values()\n            )\n            delta = max(delta, abs(U_next[s] - U[s]))\n        U = U_next\n        if delta < thresh:\n            break\n    pi = {}\n    for s in states:\n        if s in terminals:\n            pi[s] = None\n        else:\n            pi[s] = max(trans[s].keys(), key=lambda a: sum(p * U[ns] for p, ns in trans[s][a]))\n    return U, pi",
      "harness": "st = [\"S0\", \"S1\", \"G\"]\ntr = {\"S0\": {\"Go\": [(0.8,\"S1\"),(0.2,\"S0\")], \"Wait\": [(1.0,\"S0\")]}, \"S1\": {\"Go\": [(0.8,\"G\"),(0.2,\"S1\")], \"Wait\": [(1.0,\"S1\")]}}\nrw = {\"S0\": -0.04, \"S1\": -0.04, \"G\": 1.0}\nU, pi = value_iteration(st, {\"G\"}, rw, tr, 0.9, 1e-6)\nok = pi[\"S0\"] == \"Go\" and pi[\"S1\"] == \"Go\" and abs(U[\"S1\"] - 0.8293) < 1e-3\nprint(f\"@@CASE_PASS:0:{U['S1']:.4f},{pi}\" if ok else f\"@@CASE_FAIL:0:0.8293/Go|{U},{pi}\")",
      "testLabels": [
        "值迭代收敛到 U(S1)≈0.8293 且策略全为 Go"
      ],
      "explanation": "eps*(1-gamma)/gamma 的停止边界严格保障最终距离真正最优解误差在 eps 内。"
    },
    {
      "id": "aima-ch17-c2",
      "type": "code",
      "title": "实现 2 状态 POMDP 离散信念空间单步贝叶斯更新",
      "desc": "已知 2 状态 <code>[\"A\", \"B\"]</code>、动作转移矩阵 <code>trans[s][ns]</code> 与观测似然 <code>obs_prob[ns][obs]</code>，实现 <code>pomdp_belief_update(bel, trans, obs_prob, obs)</code> 返回新归一化信念字典 <code>{\"A\": ..., \"B\": ...}</code>。",
      "starterCode": "def pomdp_belief_update(bel, trans, obs_prob, obs):\n    return {}",
      "solution": "def pomdp_belief_update(bel, trans, obs_prob, obs):\n    states = (\"A\", \"B\")\n    nxt = {}\n    for ns in states:\n        pred = sum(bel[s] * trans[s][ns] for s in states)\n        nxt[ns] = obs_prob[ns][obs] * pred\n    z = sum(nxt.values())\n    return {s: nxt[s] / z for s in states} if z > 0 else dict(bel)",
      "harness": "tr = {\"A\": {\"A\": 0.9, \"B\": 0.1}, \"B\": {\"A\": 0.2, \"B\": 0.8}}\nop = {\"A\": {\"Ping\": 0.8, \"Silent\": 0.2}, \"B\": {\"Ping\": 0.1, \"Silent\": 0.9}}\nb1 = pomdp_belief_update({\"A\": 0.5, \"B\": 0.5}, tr, op, \"Ping\")\nprint(f\"@@CASE_PASS:0:{b1['A']:.4f}\" if abs(b1[\"A\"] - 0.907216) < 1e-4 else f\"@@CASE_FAIL:0:0.9072|{b1}\")",
      "testLabels": [
        "Ping 后信念 P(A)≈0.9072"
      ],
      "explanation": "POMDP 的每一步先经过动作转移推进信念，再乘以观测模型归一化。"
    }
  ]
};
