window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch12",
  "chapterNum": "AIMA · 第 12 章",
  "title": "量化不确定性",
  "prev": {
    "dir": "ch11",
    "label": "第 11 章 · 自动规划"
  },
  "next": {
    "dir": "ch13",
    "label": "第 13 章 · 概率推理（贝叶斯网络）"
  },
  "sections": [
    {
      "id": "bayes-rule",
      "title": "贝叶斯公式、归一化与条件独立",
      "lead": "不需要提前算死证据边缘概率 P(e)，只要求出分子 P(X | e) ∝ P(X) P(e | X)，最后除以总和即可完成归一化。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch12_bayes.py",
          "code": "# 经典医学检测贝叶斯反转：罕见病患病率 1%，检测灵敏度 90%，假阳性率 5%\np_d = 0.01\np_pos_given_d = 0.90\np_pos_given_not_d = 0.05\n\nu_pos = p_d * p_pos_given_d\nu_neg = (1.0 - p_d) * p_pos_given_not_d\nalpha = 1.0 / (u_pos + u_neg)\npost_d = u_pos * alpha\nprint(f\"P(Disease | Pos) = {post_d:.4f}\")",
          "expected": "P(Disease | Pos) = 0.1538"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 12 章避坑总结",
      "lead": "基准率谬误（Base-Rate Fallacy）与独立性混淆。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "忽视先验基准率：把 P(Pos | D) = 90% 误当成 P(D | Pos) = 90%",
          "body": "当疾病先验极罕见（1%）时，即便检出率 90% 且误报仅 5%，阳性结果下真正患病概率也才 15.38%！"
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
      "id": "aima-ch12-q1",
      "type": "chooser",
      "title": "先验基准率谬误",
      "desc": "某病患病率 0.1%，测试真阳性率 99%、假阳性率 1%。某人查出阳性，真实患病概率约为？",
      "options": [
        "99%",
        "约 9%（绝大多数阳性仍是假阳性）",
        "50%",
        "0.1%"
      ],
      "answer": 1,
      "explanation": "0.001*0.99 / (0.001*0.99 + 0.999*0.01) ≈ 0.09。"
    },
    {
      "id": "aima-ch12-q2",
      "type": "chooser",
      "title": "绝对独立 vs 条件独立",
      "desc": "同卵兄弟的身高 X 与体重 Y 并不独立，但在已知「家族基因 Z」给定条件下二者相互条件独立，写作？",
      "options": [
        "P(X,Y) = P(X)P(Y)",
        "P(X, Y | Z) = P(X | Z) P(Y | Z)",
        "P(X|Y) = 1",
        "P(Z) = 0"
      ],
      "answer": 1,
      "explanation": "给定共同原因 Z 后，症状或后果之间的相关性被截断独立。"
    },
    {
      "id": "aima-ch12-q3",
      "type": "chooser",
      "title": "朴素贝叶斯对给定原因的多证据简化条件",
      "desc": "已知原因 Cause 生成 n 个症状 Effect_1..n 的联合分布，在条件独立假设下从 2^n 个参数骤降为？",
      "options": [
        "n^2",
        "O(n) 线性个条件概率参数",
        "2^n",
        "常数 1"
      ],
      "answer": 1,
      "explanation": "只需先验 P(C) 与每个症状 P(E_i | C)，指数复杂度瞬间线性化。"
    },
    {
      "id": "aima-ch12-q4",
      "type": "chooser",
      "title": "归一化常数 α 的意义",
      "desc": "公式 <code>P(X | e) = α P(X, e)</code> 中求取 α 需遍历什么并令分布总和为 1？",
      "options": [
        "只算 X=True",
        "将所有未归一化后验值按 X 所有可能取值求和取倒数",
        "固定等于 1",
        "随机采样"
      ],
      "answer": 1,
      "explanation": "α = 1 / Σ_x P(x, e) = 1 / P(e)。"
    },
    {
      "id": "aima-ch12-f1",
      "type": "fill",
      "title": "概率乘法链式法则",
      "desc": "P(A, B) 展开为先验与条件概率之积：",
      "question": "# P(A, B) = P(A | B) * ___",
      "blanks": [
        "P(B)"
      ],
      "explanation": "Product Rule：P(A ∧ B) = P(A | B) P(B)。"
    },
    {
      "id": "aima-ch12-f2",
      "type": "fill",
      "title": "全概率容斥展开（包含-排除原理）",
      "desc": "求两个非互斥事件并集概率：P(A ∨ B) = P(A) + P(B) - ___。",
      "question": "p_union = pA + pB - ___",
      "blanks": [
        "P(A, B)",
        "P(A∧B)",
        "P(A & B)",
        "pAB"
      ],
      "explanation": "交集在 P(A)+P(B) 中加了两次，必须减掉一次。"
    },
    {
      "id": "aima-ch12-f3",
      "type": "fill",
      "title": "条件独立下边缘化求和消去隐变量",
      "desc": "从联合概率中累加某个不关心变量的所有取值称为 ___（Marginalization / Summing out）。",
      "question": "# Summing out unwanted variables: ___",
      "blanks": [
        "marginalization",
        "Marginalization",
        "边缘化"
      ],
      "explanation": "P(Y) = Σ_z P(Y, z)。"
    },
    {
      "id": "aima-ch12-c1",
      "type": "code",
      "title": "实现带多独立证据顺序更新的贝叶斯滤波器",
      "desc": "实现 <code>bayes_update(prior, evidence_probs)</code>：已知假说先验 <code>prior</code>（假设为 True 的概率），给定一串条件独立观测列表 <code>[(p_e_given_true, p_e_given_false), ...]</code>，返回连续更新归一化后的 <code>P(H=True | e1..ek)</code>。",
      "starterCode": "def bayes_update(prior, evidence_probs):\n    return prior",
      "solution": "def bayes_update(prior, evidence_probs):\n    pt = prior\n    pf = 1.0 - prior\n    for lt, lf in evidence_probs:\n        pt *= lt\n        pf *= lf\n        s = pt + pf\n        pt /= s\n        pf /= s\n    return pt",
      "harness": "r0 = bayes_update(0.01, [(0.9, 0.05)])\nr1 = bayes_update(0.01, [(0.9, 0.05), (0.9, 0.05)])\nprint(f\"@@CASE_PASS:0:{r0:.4f}\" if abs(r0 - 0.153846) < 1e-4 else f\"@@CASE_FAIL:0:0.1538|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1:.4f}\" if abs(r1 - 0.765957) < 1e-4 else f\"@@CASE_FAIL:1:0.7660|{r1}\")",
      "testLabels": [
        "1次阳性 -> 0.1538",
        "两次独立阳性 -> 0.7660"
      ],
      "explanation": "逐证据更新并归一化，即使罕见病经两次独立复检也会大幅确认患病。"
    },
    {
      "id": "aima-ch12-c2",
      "type": "code",
      "title": "从联合分布表计算条件概率 P(Query | Evidence)",
      "desc": "实现 <code>cond_prob(joint, query_fn, evid_fn)</code>：给定联合表列表 <code>[(state_dict, prob), ...]</code>，返回满足 <code>query_fn(s)</code> 与 <code>evid_fn(s)</code> 概率和除以满足 <code>evid_fn(s)</code> 的总概率。",
      "starterCode": "def cond_prob(joint, query_fn, evid_fn):\n    return 0.0",
      "solution": "def cond_prob(joint, query_fn, evid_fn):\n    num = sum(p for s, p in joint if evid_fn(s) and query_fn(s))\n    den = sum(p for s, p in joint if evid_fn(s))\n    return num / den if den > 0 else 0.0",
      "harness": "jt = [\n    ({\"Tooth\": True, \"Cavity\": True}, 0.108),\n    ({\"Tooth\": True, \"Cavity\": False}, 0.072),\n    ({\"Tooth\": False, \"Cavity\": True}, 0.012),\n    ({\"Tooth\": False, \"Cavity\": False}, 0.808),\n]\nr0 = cond_prob(jt, lambda s: s[\"Cavity\"], lambda s: s[\"Tooth\"])\nprint(f\"@@CASE_PASS:0:{r0:.4f}\" if abs(r0 - 0.6) < 1e-6 else f\"@@CASE_FAIL:0:0.6|{r0}\")",
      "testLabels": [
        "P(Cavity | Toothache) = 0.6"
      ],
      "explanation": "Inference by Enumeration 最直接体现条件概率 P(Q|E) = P(Q,E)/P(E) 定义。"
    }
  ]
};
