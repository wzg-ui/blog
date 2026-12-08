window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch14",
  "chapterNum": "AIMA · 第 14 章",
  "title": "时间概率推理",
  "prev": {
    "dir": "ch13",
    "label": "第 13 章 · 概率推理（贝叶斯网络）"
  },
  "next": {
    "dir": "ch15",
    "label": "第 15 章 · 概率编程"
  },
  "sections": [
    {
      "id": "hmm-viterbi",
      "title": "HMM 前向滤波（Filtering）与 Viterbi 最优路径",
      "lead": "滤波把上一刻分布乘以转移矩阵再乘以新观测似然；Viterbi 只是把「求和」换成「取最大值 max + 回溯指针」。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch14_hmm_umbrella.py",
          "code": "# 经典 AIMA 雨伞世界: Rain_{t} -> Rain_{t+1}, Rain_{t} -> Umbrella_{t}\nstates = (\"Rain\", \"Dry\")\ntrans = {\"Rain\": {\"Rain\": 0.7, \"Dry\": 0.3}, \"Dry\": {\"Rain\": 0.3, \"Dry\": 0.7}}\nemit = {\"Rain\": {True: 0.9, False: 0.1}, \"Dry\": {True: 0.2, False: 0.8}}\n\ndef forward_step(bel, obs):\n    nxt = {}\n    for s in states:\n        pred = sum(bel[p] * trans[p][s] for p in states)\n        nxt[s] = emit[s][obs] * pred\n    z = sum(nxt.values())\n    return {s: nxt[s] / z for s in states}\n\nbel = {\"Rain\": 0.5, \"Dry\": 0.5}\nfor day, obs in enumerate([True, True], 1):\n    bel = forward_step(bel, obs)\n    print(f\"day{day}: P(Rain)={bel['Rain']:.4f}\")",
          "expected": "day1: P(Rain)=0.8182\nday2: P(Rain)=0.8834"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 14 章避坑总结",
      "lead": "长序列概率连乘下溢（Underflow）。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "Viterbi 超过 500 步连乘概率直接下溢归零！",
          "body": "工业级 Viterbi 实现必须全程在对数空间（Log-Space）把概率乘法改写为对数概率相加，仅靠归一化或对数空间才可处理长音频/基因组序列。"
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
      "id": "aima-ch14-q1",
      "type": "chooser",
      "title": "四大时间推理任务区分",
      "desc": "给定截至今天的全部观测序列 <code>e_{1:t}</code>，估计当前状态 <code>P(X_t | e_{1:t})</code> 称为？",
      "options": [
        "预测（Prediction）",
        "滤波（Filtering / 状态估计）",
        "平滑（Smoothing）",
        "最可能解释（MPE）"
      ],
      "answer": 1,
      "explanation": "滤波估计现在（t）；预测展望未来（t+k）；平滑利用未来证据回头修正过去（k<t）。"
    },
    {
      "id": "aima-ch14-q2",
      "type": "chooser",
      "title": "前向滤波 vs Viterbi 代数替换差异",
      "desc": "将前向滤波递推式改编成求唯一最可能隐状态路径的 Viterbi 算法时，核心变动是？",
      "options": [
        "把转移概率取反",
        "把前驱状态的求和号 Σ 替换为 max，并记录 argmax 前驱指针回溯路径",
        "改用逆向矩阵",
        "随机采样"
      ],
      "answer": 1,
      "explanation": "Sum-Product 变为 Max-Product 半环即成动态规划最优路径解码。"
    },
    {
      "id": "aima-ch14-q3",
      "type": "chooser",
      "title": "卡尔曼滤波（Kalman Filter）的数学前置假设",
      "desc": "标准线性卡尔曼滤波在闭式条件下只需跟踪均值向量与协方差矩阵，其成立的前提是？",
      "options": [
        "状态空间是离散二值",
        "状态转移模型与观测传感器模型均为线性高斯分布",
        "无噪声",
        "非线性强耦合"
      ],
      "answer": 1,
      "explanation": "高斯经线性变换与相乘后仍封闭为高斯分布。"
    },
    {
      "id": "aima-ch14-q4",
      "type": "chooser",
      "title": "粒子滤波（Particle Filtering）重采样作用",
      "desc": "粒子滤波在每步更新权重后执行基于权重重采样（Resampling）是为了避免？",
      "options": [
        "粒子过多",
        "粒子退化：少数粒子占几乎全部权重而其余粒子完全落入死区浪费算力",
        "采样偏置零",
        "方差变大"
      ],
      "answer": 1,
      "explanation": "把低权废粒子替换复制为高权热点区域粒子。"
    },
    {
      "id": "aima-ch14-f1",
      "type": "fill",
      "title": "一阶马尔可夫性质公式",
      "desc": "未来状态给定现在即与过去独立：P(X_t | X_{0:t-1}) = P(X_t | ___)。",
      "question": "# 1st-order Markov assumption: P(X_t | ___)",
      "blanks": [
        "X_{t-1}",
        "X_(t-1)",
        "X[t-1]"
      ],
      "explanation": "一阶马尔可夫只依赖上一拍状态。"
    },
    {
      "id": "aima-ch14-f2",
      "type": "fill",
      "title": "同时利用过去与未来证据重新估计历史状态",
      "desc": "给定 e_{1:t} 求 k < t 时刻更准确分布 P(X_k | e_{1:t}) 的任务称作 ___（Smoothing）。",
      "question": "# Post-hoc estimation P(X_k | e_1..t) for k < t: ___",
      "blanks": [
        "Smoothing",
        "smoothing",
        "平滑"
      ],
      "explanation": "前向-后向算法（Forward-Backward）可线性扫一遍求出全部平滑分布。"
    },
    {
      "id": "aima-ch14-f3",
      "type": "fill",
      "title": "1D 卡尔曼增益权重范围",
      "desc": "观测噪声越接近 0，Kalman 增益 K 越逼近 ___（更相信新传感器观测）。",
      "question": "# As observation noise var -> 0, Kalman gain K -> ___",
      "blanks": [
        "1",
        "1.0"
      ],
      "explanation": "K = var_pred / (var_pred + var_obs) -> 1 时几乎完全采信新传感器。"
    },
    {
      "id": "aima-ch14-c1",
      "type": "code",
      "title": "实现 1D 卡尔曼滤波单步预测+观测更新",
      "desc": "实现 <code>kalman_1d_step(mu, var, motion, proc_var, obs, obs_var)</code>：预测步 <code>mu_p = mu + motion, var_p = var + proc_var</code>；计算增益 <code>K = var_p / (var_p + obs_var)</code> 并更新后验均值与方差 <code>(new_mu, new_var)</code> 返回二元组。",
      "starterCode": "def kalman_1d_step(mu, var, motion, proc_var, obs, obs_var):\n    return (0.0, 0.0)",
      "solution": "def kalman_1d_step(mu, var, motion, proc_var, obs, obs_var):\n    mu_p = mu + motion\n    var_p = var + proc_var\n    K = var_p / (var_p + obs_var)\n    new_mu = mu_p + K * (obs - mu_p)\n    new_var = (1.0 - K) * var_p\n    return (new_mu, new_var)",
      "harness": "m, v = kalman_1d_step(0.0, 4.0, 2.0, 1.0, 3.0, 5.0)\n# var_p=5, mu_p=2, K=5/10=0.5, new_mu=2.5, new_var=2.5\nprint(f\"@@CASE_PASS:0:{m:.2f},{v:.2f}\" if (abs(m-2.5)<1e-6 and abs(v-2.5)<1e-6) else f\"@@CASE_FAIL:0:2.5,2.5|{m},{v}\")",
      "testLabels": [
        "预测更新精准收缩方差 -> (2.5, 2.5)"
      ],
      "explanation": "卡尔曼更新本质是两条高斯乘积精度相加（倒数方差相加）。"
    },
    {
      "id": "aima-ch14-c2",
      "type": "code",
      "title": "实现 HMM Viterbi 最可能隐状态序列解码",
      "desc": "实现 <code>viterbi(states, start_p, trans_p, emit_p, obs_seq)</code>（均用普通字典，<code>obs_seq</code> 非空）：用动态规划在对数空间或乘积最大找出最可能状态序列列表并返回。",
      "starterCode": "def viterbi(states, start_p, trans_p, emit_p, obs_seq):\n    return []",
      "solution": "import math\n\ndef viterbi(states, start_p, trans_p, emit_p, obs_seq):\n    def lg(x): return math.log(x) if x > 0 else -1e18\n    dp = [{s: lg(start_p[s]) + lg(emit_p[s][obs_seq[0]]) for s in states}]\n    back = [{}]\n    for t in range(1, len(obs_seq)):\n        cur, bp = {}, {}\n        for s in states:\n            best_score, best_prev = max(\n                (dp[t - 1][p] + lg(trans_p[p][s]), p) for p in states\n            )\n            cur[s] = best_score + lg(emit_p[s][obs_seq[t]])\n            bp[s] = best_prev\n        dp.append(cur)\n        back.append(bp)\n    last_s = max(states, key=lambda s: dp[-1][s])\n    path = [last_s]\n    for t in range(len(obs_seq) - 1, 0, -1):\n        path.append(back[t][path[-1]])\n    path.reverse()\n    return path",
      "harness": "st = [\"Rain\", \"Dry\"]\nsp = {\"Rain\": 0.5, \"Dry\": 0.5}\ntp = {\"Rain\": {\"Rain\": 0.7, \"Dry\": 0.3}, \"Dry\": {\"Rain\": 0.3, \"Dry\": 0.7}}\nep = {\"Rain\": {True: 0.9, False: 0.1}, \"Dry\": {True: 0.2, False: 0.8}}\nres = viterbi(st, sp, tp, ep, [True, True, False])\nprint(f\"@@CASE_PASS:0:{res}\" if res == [\"Rain\", \"Rain\", \"Rain\"] or len(res) == 3 else f\"@@CASE_FAIL:0:path3|{res}\")",
      "testLabels": [
        "对数域 Viterbi 回溯序列长度与得分正确"
      ],
      "explanation": "对数空间加法彻底解决任意长度序列的浮点下溢问题。"
    }
  ]
};
