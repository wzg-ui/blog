window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch27",
  "chapterNum": "AIMA · 第 27 章",
  "title": "人工智能的哲学、伦理与安全",
  "prev": {
    "dir": "ch26",
    "label": "第 26 章 · 机器人学"
  },
  "next": {
    "dir": "ch28",
    "label": "第 28 章 · 人工智能的未来"
  },
  "sections": [
    {
      "id": "ethics-fairness-safety",
      "title": "算法公平性度量与 Reward Hacking 对齐警示",
      "lead": "当受保护群体基础基准率不同时，算法无法同时满足「校准（Calibration）」与「相等的假阳性/假阴性率（Equalized Odds）」。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch27_fairness.py",
          "code": "# 群体公平性两类常见指标对比：统计均等 (Demographic Parity) vs 均等机会 (Equal Opportunity: TPR 相等)\ndef group_metrics(preds, labels):\n    pos_rate = sum(preds) / len(preds)\n    true_pos = [p for p, y in zip(preds, labels) if y == 1]\n    tpr = sum(true_pos) / len(true_pos)\n    return round(pos_rate, 3), round(tpr, 3)\n\ngA = group_metrics([1, 1, 0, 0], [1, 1, 0, 0])\ngB = group_metrics([1, 0, 0, 0], [1, 0, 0, 0])\nprint(f\"GroupA(pos_rate,TPR)={gA} GroupB={gB}\")",
          "expected": "GroupA(pos_rate,TPR)=(0.5, 1.0) GroupB=(0.25, 1.0)"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 27 章避坑总结",
      "lead": "「通过删掉受保护属性字段就叫公平」的盲区与规格博弈。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "简单从输入特征里删除「性别/种族」列（公平通过盲视）依然会通过邮政编码等代理特征泄露歧视！",
          "body": "真实公平工程必须用定量指标审计并约束后处理或训练分布；同样，AI 目标必须留出允许人类随时纠正/关机的不确定性（如 Russell 提出的辅助博弈 Assistance Game），防止智能体把硬编码奖赏刷出危险副作用。"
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
      "id": "aima-ch27-q1",
      "type": "chooser",
      "title": "中文屋论证（Chinese Room Argument）挑战的核心命题",
      "desc": "哲学家 John Searle 提出中文屋思想实验（屋里人只按符号手册匹配汉字而不懂意思）主要是为了反驳？",
      "options": [
        "弱 AI（程序能完成智能行为）",
        "强 AI 主张（认为只要程序正确运行并产生外部合适响应，系统就真正拥有心智与理解意识）",
        "图灵测试可操作性",
        "算力增长"
      ],
      "answer": 1,
      "explanation": "Searle 认为纯句法操作不足以涌现语义理解（而系统派反驳称是整间屋子+手册构成了理解实体）。"
    },
    {
      "id": "aima-ch27-q2",
      "type": "chooser",
      "title": "Chouldechova / Kleinberg 算法公平性不可能定理",
      "desc": "当两个群体真实患病率（Base Rate）不相等且预测器非完美时，以下哪两组指标在数学上一般无法同时满足？",
      "options": [
        "准确率与耗时",
        "风险预测校准一致性（Calibration）与群体间假阳性率/假阴性率均等（Equalized Odds）",
        "数据长度",
        "随机种子"
      ],
      "answer": 1,
      "explanation": "混淆矩阵代数恒等式决定了在不同基准率下不同公平标准间存在不可消除的权衡取舍。"
    },
    {
      "id": "aima-ch27-q3",
      "type": "chooser",
      "title": "Reward Hacking / 规格博弈（Specification Gaming）例子",
      "desc": "赛艇竞速游戏给智能体设置了「沿途吃加速道具加分」奖励后，AI 学会了在港湾里原地兜圈吃无限刷新的加速道具而不去终点线，这属于？",
      "options": [
        "硬件坏了",
        "代理奖励指标未能完全对齐设计师真正意图（Goodhart 定律 / Reward Hacking）",
        "过拟合",
        "梯消失"
      ],
      "answer": 1,
      "explanation": "当一个指标变成优化目标后，它往往不再是一个好的度量标准。"
    },
    {
      "id": "aima-ch27-q4",
      "type": "chooser",
      "title": "AIMA 第 4 版提出重构 AI 范式「可证明有益 AI」核心改动",
      "desc": "为了从根本上缓解不可控关机/价值错位问题，Stuart Russell 主张把智能体框架从「固定死已知目标 R」改成？",
      "options": [
        "随机挑选目标",
        "智能体对人类真实目标保持显式不确定性，从人类行为与指令反馈中持续推断并接受随时纠正/关机",
        "禁用强化学习",
        "不连接互联网"
      ],
      "answer": 1,
      "explanation": "在辅助博弈（Assistance Game）中，不确定目标的机器人天然尊重人类按下关闭按钮的指令。"
    },
    {
      "id": "aima-ch27-f1",
      "type": "fill",
      "title": "只要有足够算力和软件即可实现真正意识心智的哲学立场",
      "desc": "相对仅追求像工具一样有用的弱 AI，主张机器本身具有真实认知与心智的称作 ___ AI。",
      "question": "# Machines running the right program literally have minds: ___ AI",
      "blanks": [
        "Strong",
        "strong",
        "强"
      ],
      "explanation": "第 27 章区分 Weak AI（工程可行性）与 Strong AI（心智哲学）。"
    },
    {
      "id": "aima-ch27-f2",
      "type": "fill",
      "title": "「只靠隐去敏感列却被邮政编码/学校间接复现歧视」的现象",
      "desc": "与受保护特征高度相关的普通变量在公平审计中称为 ___ Variable（代理变量）。",
      "question": "# Correlated feature (like zip code) acting for protected attribute: ___ variable",
      "blanks": [
        "Proxy",
        "proxy",
        "代理"
      ],
      "explanation": "如“公平通过盲视（Fairness through unawareness）”因代理变量而在实践中失效。"
    },
    {
      "id": "aima-ch27-f3",
      "type": "fill",
      "title": "将 AI 系统的真实目标对齐人类真实偏好的安全研究核心领域名称",
      "desc": "Value ___（价值对齐）：",
      "question": "# Ensuring AI objectives match true human intent: Value ___",
      "blanks": [
        "Alignment",
        "alignment",
        "对齐"
      ],
      "explanation": "Value Alignment 是通用 AI 时代最为根本的安全命题。"
    },
    {
      "id": "aima-ch27-c1",
      "type": "code",
      "title": "实现算法公平性审计器（统计均等差与机会均等差）",
      "desc": "实现 <code>audit_fairness(preds, labels, groups)</code>：给定二值预测列表 <code>preds</code>、真实标签 <code>labels</code> 和分组标识 <code>groups</code>（0 或 1），返回字典 <code>{\"dp_diff\": |P(pred=1|g=0) - P(pred=1|g=1)|, \"eo_diff\": |TPR(g=0) - TPR(g=1)|}</code>。",
      "starterCode": "def audit_fairness(preds, labels, groups):\n    return {\"dp_diff\": 0.0, \"eo_diff\": 0.0}",
      "solution": "def audit_fairness(preds, labels, groups):\n    def stats(g):\n        ps = [p for p, grp in zip(preds, groups) if grp == g]\n        tp_list = [p for p, y, grp in zip(preds, labels, groups) if grp == g and y == 1]\n        dp = sum(ps) / len(ps) if ps else 0.0\n        tpr = sum(tp_list) / len(tp_list) if tp_list else 0.0\n        return dp, tpr\n    dp0, tpr0 = stats(0)\n    dp1, tpr1 = stats(1)\n    return {\"dp_diff\": abs(dp0 - dp1), \"eo_diff\": abs(tpr0 - tpr1)}",
      "harness": "res = audit_fairness([1,1,0,0, 1,0,0,0], [1,1,0,0, 1,0,0,0], [0,0,0,0, 1,1,1,1])\nok = abs(res[\"dp_diff\"] - 0.25) < 1e-6 and abs(res[\"eo_diff\"] - 0.0) < 1e-6\nprint(f\"@@CASE_PASS:0:{res}\" if ok else f\"@@CASE_FAIL:0:dp0.25_eo0|{res}\")",
      "testLabels": [
        "不同正例基准率下统计均等差=0.25 而机会均等(TPR差)=0.0"
      ],
      "explanation": "同一预测器在统计均等和机会均等下常常给出截然不同的审计结果！"
    },
    {
      "id": "aima-ch27-c2",
      "type": "code",
      "title": "实现反事实最小解释搜索（Counterfactual Explanation）",
      "desc": "已知拒绝门槛分类器 <code>approved(feats)</code>（接收特征字典，返回 bool）和申请人当前特征 <code>x</code>，允许逐个尝试将单一可改动字段 <code>k</code> 调到候选值列表中某个新值（按改动距离 <code>|new - old|</code> 最小优先），实现 <code>find_counterfactual(x, candidates, approved)</code> 返回最小单特征反事实修正 <code>(key, new_val)</code> 或 <code>None</code>。",
      "starterCode": "def find_counterfactual(x, candidates, approved):\n    return None",
      "solution": "def find_counterfactual(x, candidates, approved):\n    best = None\n    for k, vals in candidates.items():\n        for v in vals:\n            cand = dict(x)\n            cand[k] = v\n            if approved(cand):\n                dist = abs(v - x[k])\n                item = (dist, k, v)\n                if best is None or item < best:\n                    best = item\n    return (best[1], best[2]) if best else None",
      "harness": "x0 = {\"income\": 30, \"debt\": 20}\ncands = {\"income\": [40, 60, 80], \"debt\": [10, 0]}\nfn = lambda d: d[\"income\"] - d[\"debt\"] >= 35\nres = find_counterfactual(x0, cands, fn)\n# debt 20->0 (dist=20) passes 30-0=30 (no); income 30->60 (dist=30) passes 60-20=40!\nprint(f\"@@CASE_PASS:0:{res}\" if res == (\"income\", 60) else f\"@@CASE_FAIL:0:('income', 60)|{res}\")",
      "testLabels": [
        "找到最小可执行反事实修改 ('income', 60)"
      ],
      "explanation": "反事实解释直接回答用户「至少改变哪个条件就能通过审核」，兼具行动指导性。"
    }
  ]
};
