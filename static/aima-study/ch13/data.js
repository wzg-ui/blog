window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch13",
  "chapterNum": "AIMA · 第 13 章",
  "title": "概率推理（贝叶斯网络）",
  "prev": {
    "dir": "ch12",
    "label": "第 12 章 · 量化不确定性"
  },
  "next": {
    "dir": "ch14",
    "label": "第 14 章 · 时间概率推理"
  },
  "sections": [
    {
      "id": "bayes-net-ve",
      "title": "贝叶斯网络结构、因子消元与采样近似",
      "lead": "每次从后往前把一个隐变量涉及的因子相乘再求和消去，就等价于精确枚举而快几个数量级。",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "anim-aima-ve",
          "title": "贝叶斯网络 Rain -> Sprinkler / WetGrass 变量消元演示",
          "sub": "观察查询 P(Rain | WetGrass=True) 时，隐变量 Sprinkler 如何被 Sum-Out 消元掉",
          "scenarios": [
            {
              "label": "消去隐变量 S 后只剩因子乘积",
              "codeLines": [
                "Factors: f1(R), f2(S|R), f3(W=T|R, S)",
                "Step 1: Join f2(S|R) * f3(W=T|R, S) -> g(R, S)",
                "Step 2: Sum out S -> f_new(R) = sum_s g(R, s)",
                "Step 3: Multiply f1(R) * f_new(R) and normalize -> P(R | W=T)"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "先把证据 W=T 限制（Restrict）所有含 W 的 CPT 因子，只留下未绑定变量 R 和 S。",
                  "states": [
                    {
                      "name": "初始因子",
                      "status": "active",
                      "badge": "3 Factors",
                      "value": "f1(R), f2(S,R), f3(R,S)",
                      "note": "目标是消去隐变量 S"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "把唯一含 S 的两个因子相乘再立即按 S 求和消元，把中间张量维度永远锁在局部。",
                  "states": [
                    {
                      "name": "消元 Sum-Out(S)",
                      "status": "warn",
                      "badge": "f_new(R)",
                      "value": "不再依赖 S",
                      "note": "这就是动态规划共享子结构"
                    }
                  ]
                },
                {
                  "hl": 4,
                  "desc": "将 f1(R) 与 f_new(R) 逐项相乘并归一化，得到精确后验分布 P(R | WetGrass=T)。",
                  "states": [
                    {
                      "name": "精确结果",
                      "status": "ok",
                      "badge": "Normalized",
                      "value": "P(R=T | W=T) ≈ 0.358",
                      "note": "避免了枚举全联合分布"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "code",
          "name": "aima_ch13_bn_ve.py",
          "code": "# 经典 Rain(R) -> Sprinkler(S) & WetGrass(W), S -> W\nP_R = {True: 0.2, False: 0.8}\nP_S_R = {True: {True: 0.01, False: 0.99}, False: {True: 0.4, False: 0.6}}\nP_W_RS = {\n    (True, True): 0.99,\n    (True, False): 0.8,\n    (False, True): 0.9,\n    (False, False): 0.0,\n}\n\n# Exact Variable Elimination for P(R | W=True)\nunnorm = {}\nfor r in (True, False):\n    sum_s = sum(P_S_R[r][s] * P_W_RS[(r, s)] for s in (True, False))\n    unnorm[r] = P_R[r] * sum_s\n\nz = unnorm[True] + unnorm[False]\nprint(f\"P(R=T | W=T)={unnorm[True]/z:.4f}\")",
          "expected": "P(R=T | W=T)=0.3577"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 13 章避坑总结",
      "lead": "Explain Away（辩解效应）与拒采样高拒率。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "V-结构 A -> C <- B 在 C 被观测后会产生 Explain Away 关联",
          "body": "平时下雨和洒水器相互独立；但一旦观察到草地湿了（C=True），如果又得知正在下雨（A=True），洒水器开着（B=True）的后验概率就会下降！"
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
      "id": "aima-ch13-q1",
      "type": "chooser",
      "title": "贝叶斯网络 D-分离之「解释消除（Explaining Away）」",
      "desc": "V 型结构 <code>Burglary -> Alarm &lt;- Earthquake</code> 中，最初盗窃与地震独立；一旦已知 <code>Alarm = True</code> 响起，如果又确认发生了地震，盗窃后验概率会？",
      "options": [
        "上升",
        "显著下降（被地震解释掉了）",
        "保持绝对不变",
        "变成 1"
      ],
      "answer": 1,
      "explanation": "在共同结果（V-结构汇聚节点）被观测或其后代被观测时，原本独立的两个父节点变为条件相关。"
    },
    {
      "id": "aima-ch13-q2",
      "type": "chooser",
      "title": "似然加权（Likelihood Weighting）解决拒绝采样什么痛点",
      "desc": "相比于拒绝采样直接丢弃不符合证据 e 的样本，似然加权采样如何确保样本有效且不偏移真实分布？",
      "options": [
        "忽略证据",
        "固定证据变量不抽样，而是按给定父节点时的 P(e_i | Parents) 乘入该样本权重",
        "只抽一次",
        "逆转箭头方向"
      ],
      "answer": 1,
      "explanation": "绝不浪费样本，再用乘积权重 w 精确修正分布。"
    },
    {
      "id": "aima-ch13-q3",
      "type": "chooser",
      "title": "Gibbs MCMC 采样的马尔可夫毯（Markov Blanket）",
      "desc": "Gibbs 采样对每个非证据节点 X 重抽样时，只需看哪几类节点的值（即 X 的马尔可夫毯）？",
      "options": [
        "全图全部节点",
        "X 的父节点、X 的子节点以及 X 子节点的其它父节点（配偶节点）",
        "只看父节点",
        "只看根节点"
      ],
      "answer": 1,
      "explanation": "给定马尔可夫毯，X 条件独立于贝叶斯网络其余所有节点。"
    },
    {
      "id": "aima-ch13-q4",
      "type": "chooser",
      "title": "多连通网络上的精确推理计算复杂度",
      "desc": "对于一般含环/多连通（Multiply Connected）贝叶斯网络，精确变量消元的最坏复杂度等价于？",
      "options": [
        "O(N)",
        "归约包含 #P-Hard（在树宽较大时呈指数）",
        "O(log N)",
        "常数时间"
      ],
      "answer": 1,
      "explanation": "故大规模复杂网络往往必须借助 MCMC、Loopy BP 或变分近似。"
    },
    {
      "id": "aima-ch13-f1",
      "type": "fill",
      "title": "贝叶斯网络完全联合分布分解式",
      "desc": "整个贝叶斯网络的联合概率等于所有节点在给定各自 ___ 条件下的概率之连乘积。",
      "question": "# P(X1..Xn) = prod_i P(Xi | ___(Xi))",
      "blanks": [
        "Parents",
        "parents",
        "父节点"
      ],
      "explanation": "局部条件独立使每项仅依赖于拓扑父节点。"
    },
    {
      "id": "aima-ch13-f2",
      "type": "fill",
      "title": "变量消元的两个核心因子运算",
      "desc": "Pointwise Product（逐点乘法）与 Summing ___（求和我消）。",
      "question": "# Two ops in Variable Elimination: pointwise product & ___ out",
      "blanks": [
        "summing",
        "sum",
        "Summing"
      ],
      "explanation": "先把需要消去变量的涉及因子乘在一起，再求和消掉该变量。"
    },
    {
      "id": "aima-ch13-f3",
      "type": "fill",
      "title": "给定条件能隔离某节点与全网其余所有节点的最小集合",
      "desc": "某节点对全网其余节点条件独立的集合称为 Markov ___。",
      "question": "# P(X | rest) = P(X | Markov ___(X))",
      "blanks": [
        "Blanket",
        "blanket",
        "毯"
      ],
      "explanation": "Markov Blanket = Parents + Children + Children's Other Parents。"
    },
    {
      "id": "aima-ch13-c1",
      "type": "code",
      "title": "实现贝叶斯网络链式结构精确推理（A -> B -> C）",
      "desc": "已知三元链式网络 <code>pA</code>、<code>pB_given_A = {True: p1, False: p0}</code>、<code>pC_given_B = {True: q1, False: q0}</code>，实现 <code>infer_A_given_C(pA, pB_given_A, pC_given_B, c_val)</code> 用变量消元法精确返回 <code>P(A=True | C=c_val)</code>。",
      "starterCode": "def infer_A_given_C(pA, pB_given_A, pC_given_B, c_val):\n    return 0.0",
      "solution": "def infer_A_given_C(pA, pB_given_A, pC_given_B, c_val):\n    def pb(a, b): return pB_given_A[a] if b else 1.0 - pB_given_A[a]\n    def pc(b): return pC_given_B[b] if c_val else 1.0 - pC_given_B[b]\n    f_at = sum(pb(True, b) * pc(b) for b in (True, False)) * pA\n    f_af = sum(pb(False, b) * pc(b) for b in (True, False)) * (1.0 - pA)\n    return f_at / (f_at + f_af)",
      "harness": "r0 = infer_A_given_C(0.3, {True: 0.8, False: 0.2}, {True: 0.9, False: 0.1}, True)\nprint(f\"@@CASE_PASS:0:{r0:.4f}\" if abs(r0 - 0.549505) < 1e-4 else f\"@@CASE_FAIL:0:0.5495|{r0}\")",
      "testLabels": [
        "链式 A->B->C 变量消元 -> 0.5495"
      ],
      "explanation": "先消掉中间变量 B 再乘以 P(A) 归一化，无需构建 8 项全表。"
    },
    {
      "id": "aima-ch13-c2",
      "type": "code",
      "title": "实现确定性随机种子的似然加权采样近似",
      "desc": "在上面相同的 Rain->Sprinkler/WetGrass 模型中，用 <code>random.Random(42)</code> 抽样 <code>n</code> 次（固定 <code>W = True</code> 计算样本权重 <code>w = P(W=True | R, S)</code>），实现 <code>lw_rain_given_wet(n)</code> 返回近似 <code>P(R=True | W=True)</code>。",
      "starterCode": "import random\n\ndef lw_rain_given_wet(n=5000):\n    return 0.0",
      "solution": "import random\n\ndef lw_rain_given_wet(n=5000):\n    rng = random.Random(42)\n    p_s_r = {True: 0.01, False: 0.4}\n    p_w_rs = {(True, True): 0.99, (True, False): 0.8, (False, True): 0.9, (False, False): 0.0}\n    w_true = 0.0\n    w_tot = 0.0\n    for _ in range(n):\n        r = rng.random() < 0.2\n        s = rng.random() < p_s_r[r]\n        w = p_w_rs[(r, s)]\n        w_tot += w\n        if r:\n            w_true += w\n    return w_true / w_tot if w_tot > 0 else 0.0",
      "harness": "approx = lw_rain_given_wet(6000)\nprint(f\"@@CASE_PASS:0:{approx:.4f}\" if abs(approx - 0.3577) < 0.03 else f\"@@CASE_FAIL:0:~0.3577|{approx}\")",
      "testLabels": [
        "似然加权收敛至 ~0.358 附近"
      ],
      "explanation": "固定证据 W=True 仅采样 R 与 S 并用概率权重补偿，0 样本丢弃。"
    }
  ]
};
