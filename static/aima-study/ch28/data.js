window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch28",
  "chapterNum": "AIMA · 第 28 章",
  "title": "人工智能的未来",
  "prev": {
    "dir": "ch27",
    "label": "第 27 章 · 人工智能的哲学、伦理与安全"
  },
  "next": null,
  "sections": [
    {
      "id": "neuro-symbolic-synthesis",
      "title": "混合智能系统架构（规划 + 学习 + 安全护栏）",
      "lead": "AlphaGo / 现代 Agent 的共同底层模式：用神经网络直觉剪枝与启发估值，靠严谨搜索与显式约束验证兜底安全边界。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch28_guarded_agent.py",
          "code": "# 神经策略提出候选动作 -> 符号安全校验过滤 -> 选可行得分最高动作\nproposals = [(\"FastLane\", 0.92), (\"CrossWalk\", 0.45), (\"Brake\", 0.12)]\nhard_safety_rules = lambda act: act != \"FastLane\"  # 安全约束拦截闯红灯/超速\n\nsafe_cands = [(a, s) for a, s in proposals if hard_safety_rules(a)]\nchosen = max(safe_cands, key=lambda kv: kv[1])\nprint(\"chosen_with_guardrail:\", chosen)",
          "expected": "chosen_with_guardrail: ('CrossWalk', 0.45)"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 28 章收官避坑总结",
      "lead": "单一范式盲从与基准过拟合。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "既不要盲目推崇端到端暴力堆参数而无视安全边界，也不要死守纯手写规则忽略学习表示",
          "body": "正如全书 7 大部分串联起的结构：搜索规划解决长程组合逻辑，贝叶斯与 MDP 建模不确定性与决策，深度学习处理高维非结构感知，安全与对齐护栏划定系统可信赖边界。"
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
      "id": "aima-ch28-q1",
      "type": "chooser",
      "title": "现代强 AI 系统如 AlphaZero / 规划 Agent 成功的统一架构范式是",
      "desc": "AIMA 强调下一代可靠通用智能系统往往体现哪种融合方向？",
      "options": [
        "放弃搜索全部纯用查找表",
        "把深度学习感知/价值直觉与符号搜索、概率推理及物理安全约束有机融合",
        "禁用学习机制",
        "单靠遗传算法"
      ],
      "answer": 1,
      "explanation": "「系统 1（神经直觉）+ 系统 2（搜索、逻辑、约束护栏）」协同互补。"
    },
    {
      "id": "aima-ch28-q2",
      "type": "chooser",
      "title": "为何通用基准（Benchmark）不能无限只靠跑分判定 AI 进度",
      "desc": "在模型竞赛中常发现当某评测集广泛公开后出现刷榜虚高现象，主要风险在于？",
      "options": [
        "跑得太快",
        "基准污染与过拟合测试集模式（缺乏分布外 OOD 泛化与安全鲁棒检验）",
        "参数太少",
        "内存不足"
      ],
      "answer": 1,
      "explanation": "分布外泛化、对抗鲁棒性与可验证边界比静态刷榜重要得多。"
    },
    {
      "id": "aima-ch28-q3",
      "type": "chooser",
      "title": "实时有界理性（Bounded Optimality）概念含义",
      "desc": "鉴于真实计算机受限于有限算力、时间与内存，Russell 认为现实工程追求的目标应该是？",
      "options": [
        "花费无限时间求严格最优",
        "在硬件程序与时间预算约束内选出能达到最高期望效用的程序架构（Anytime 算法体现）",
        "完全随机",
        "永远用暴力穷举"
      ],
      "answer": 1,
      "explanation": "Anytime（随时可用）算法随时中断都能交出当前最优可行解。"
    },
    {
      "id": "aima-ch28-q4",
      "type": "chooser",
      "title": "AIMA 七大部分贯通主线",
      "desc": "回顾 AIMA 全书 7 个 Part，一以贯之将「搜索、逻辑、概率、学习、感知与伦理」统一起来的核心抽象是？",
      "options": [
        "神经网络权重数量",
        "处于环境之中追求最大期望效用的理性智能体框架",
        "操作系统进程表",
        "编译器词法分析器"
      ],
      "answer": 1,
      "explanation": "整本 AIMA 均围绕不同环境属性下的理性智能体设计展开。"
    },
    {
      "id": "aima-ch28-f1",
      "type": "fill",
      "title": "在有限算力约束下尽可能优化最终真实表现的理论准则",
      "desc": "Bounded ___（有界最优性）：",
      "question": "# Optimal program given finite computational resources: Bounded ___",
      "blanks": [
        "Optimality",
        "optimality",
        "最优性"
      ],
      "explanation": "Bounded Optimality 衔接了纯计算机算法复杂度与人工智能理性。"
    },
    {
      "id": "aima-ch28-f2",
      "type": "fill",
      "title": "把推理/规划符号系统与深度神经表示结合的交叉研究方向",
      "desc": "Neuro-___ AI（神经符号人工智能）：",
      "question": "# Integrating neural networks with symbolic reasoning: Neuro-___ AI",
      "blanks": [
        "Symbolic",
        "symbolic"
      ],
      "explanation": "结合了感知泛化能力与严密可验证推演。"
    },
    {
      "id": "aima-ch28-f3",
      "type": "fill",
      "title": "允许在任意耗时预算被打断时都能立刻返回可用当前最佳解的算法类别",
      "desc": "___ 算法（如迭代加深、MCTS）：",
      "question": "# Algorithms whose solution quality improves monotonically with allotted time: ___ algorithms",
      "blanks": [
        "Anytime",
        "anytime",
        "随时"
      ],
      "explanation": "实时机器人与规划系统常以 Anytime 搜索满足严苛周期约束。"
    },
    {
      "id": "aima-ch28-c1",
      "type": "code",
      "title": "实现带硬性安全护栏的混合智能决策仲裁器",
      "desc": "实现 <code>select_with_guardrail(candidates, hard_check, fallback)</code>：<code>candidates</code> 为 <code>[(action, utility_score), ...]</code>；仅保留满足 <code>hard_check(action)</code> 为真的动作并返回其中得分最高者名称；若全部未通过约束，返回安全兜底动作 <code>fallback</code>。",
      "starterCode": "def select_with_guardrail(candidates, hard_check, fallback):\n    return fallback",
      "solution": "def select_with_guardrail(candidates, hard_check, fallback):\n    valid = [(u, a) for a, u in candidates if hard_check(a)]\n    if not valid:\n        return fallback\n    return max(valid)[1]",
      "harness": "r0 = select_with_guardrail([(\"RunRed\", 10.0), (\"Yield\", 4.0)], lambda a: a != \"RunRed\", \"Stop\")\nr1 = select_with_guardrail([(\"Bad1\", 9.0), (\"Bad2\", 5.0)], lambda a: False, \"SafeStop\")\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == \"Yield\" else f\"@@CASE_FAIL:0:Yield|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == \"SafeStop\" else f\"@@CASE_FAIL:1:SafeStop|{r1}\")",
      "testLabels": [
        "安全门控过滤违规高分选 Yield",
        "全违规则退回 SafeStop"
      ],
      "explanation": "符号约束护栏为概率/学习策略守住底线。"
    },
    {
      "id": "aima-ch28-c2",
      "type": "code",
      "title": "实现计算模型鲁棒性综合得分（跨分布基准加权最坏情况）",
      "desc": "实现 <code>robust_benchmark_score(task_scores)</code>：输入不同评测维度的准确率列表 <code>task_scores = [s1, s2, ...]</code>（均在 0..1），返回 <code>0.5 * mean(scores) + 0.5 * min(scores)</code>，避免模型靠在简单任务拿 1.0 而掩盖关键安全/OOD 维度崩溃。",
      "starterCode": "def robust_benchmark_score(task_scores):\n    return 0.0",
      "solution": "def robust_benchmark_score(task_scores):\n    if not task_scores:\n        return 0.0\n    mean_s = sum(task_scores) / len(task_scores)\n    return 0.5 * mean_s + 0.5 * min(task_scores)",
      "harness": "s0 = robust_benchmark_score([1.0, 1.0, 0.2]) # mean=0.7333, min=0.2 -> 0.4667\ns1 = robust_benchmark_score([0.8, 0.8, 0.8]) # 0.8\nok = s1 > s0 and abs(s1 - 0.8) < 1e-6\nprint(f\"@@CASE_PASS:0:{s0:.4f},{s1:.4f}\" if ok else f\"@@CASE_FAIL:0:balanced_wins|{s0},{s1}\")",
      "testLabels": [
        "均衡稳健系统战胜严重偏科高分均值系统"
      ],
      "explanation": "木桶短板惩罚迫使系统在长尾分布外与安全维度上同样过关。"
    }
  ]
};
