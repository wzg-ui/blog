window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch11",
  "chapterNum": "AIMA · 第 11 章",
  "title": "自动规划",
  "prev": {
    "dir": "ch10",
    "label": "第 10 章 · 知识表示"
  },
  "next": {
    "dir": "ch12",
    "label": "第 12 章 · 量化不确定性"
  },
  "sections": [
    {
      "id": "pddl-graphplan",
      "title": "PDDL 前向/后向状态搜索与忽略删除列表启发式",
      "lead": "放松规划问题的经典法则：删去所有动作的 Delete List（忽略负效应）！由此求出的图距离即是自动推导的可采纳启发式。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch11_pddl.py",
          "code": "from collections import deque\n\n# 经典货运动作: (name, precond_set, add_set, del_set)\nactions = [\n    (\"Load(C1,A)\", {\"At(C1,SFO)\", \"At(P1,SFO)\"}, {\"In(C1,P1)\"}, {\"At(C1,SFO)\"}),\n    (\"Fly(SFO->JFK)\", {\"At(P1,SFO)\"}, {\"At(P1,JFK)\"}, {\"At(P1,SFO)\"}),\n    (\"Unload(C1,JFK)\", {\"In(C1,P1)\", \"At(P1,JFK)\"}, {\"At(C1,JFK)\"}, {\"In(C1,P1)\"}),\n]\n\ndef pddl_bfs(init, goal):\n    q = deque([(frozenset(init), [])])\n    seen = {frozenset(init)}\n    while q:\n        st, plan = q.popleft()\n        if goal.issubset(st):\n            return plan\n        for name, pre, add, dele in actions:\n            if pre.issubset(st):\n                nxt = (st - dele) | add\n                if nxt not in seen:\n                    seen.add(nxt)\n                    q.append((nxt, plan + [name]))\n    return None\n\nprint(pddl_bfs({\"At(C1,SFO)\", \"At(P1,SFO)\"}, {\"At(C1,JFK)\"}))",
          "expected": "['Load(C1,A)', 'Fly(SFO->JFK)', 'Unload(C1,JFK)']"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 11 章避坑总结",
      "lead": "删除列表导致目标冲突（Sussman Anomaly）。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "不要用简单分治拆解相互干扰的子目标（Sussman Anomaly）",
          "body": "在积木世界先独立完成子目标 A 再去完成 B 往往会拆散 A 的前提条件！需要部分序规划（POP）或交错状态搜索 / GraphPlan 互斥检验来统筹。"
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
      "id": "aima-ch11-q1",
      "type": "chooser",
      "title": "PDDL 自动推导启发式的标准松弛手法",
      "desc": "在领域无关的规划问题中，最经典的可采纳启发式构造方法是将所有 PDDL 动作怎样松弛？",
      "options": [
        "删除 Add 列表",
        "忽略所有动作的 Delete（删除）列表，令已满足命题永不消失",
        "删除所有目标",
        "限制动作数"
      ],
      "answer": 1,
      "explanation": "没有删除副作用只剩下正积累，问题复杂度剧降并严格不高于原最小步数。"
    },
    {
      "id": "aima-ch11-q2",
      "type": "chooser",
      "title": "GraphPlan 两大核心互斥关系之动作互斥",
      "desc": "在规划图同一动作层上，动作 A 把前提 p 删掉而动作 B 需要 p 或添加 p，则 A 与 B 构成？",
      "options": [
        "恒同时执行",
        "不一致效果 / 干扰互斥（Inconsistent Effects / Interference Mutex）",
        "可合并动作",
        "零代价"
      ],
      "answer": 1,
      "explanation": "存在互斥的两个动作不能并行出现在同一个时间步里。"
    },
    {
      "id": "aima-ch11-q3",
      "type": "chooser",
      "title": "为何经典后向规划（Regression）有时优于前向探索",
      "desc": "在目标极明确、但初始状态有大量无关物品可操作时，从目标往回搜索（Regression）的优势在于？",
      "options": [
        "不用检查前提",
        "每一步只挑选那些 Add 列表中与当前待满足目标有交集的动作（只关心相关动作）",
        "允许跳过动作",
        "不需处理删除效应"
      ],
      "answer": 1,
      "explanation": "从 1000 双鞋里挑一双，前向要把 1000 个都试穿一遍，后向直奔目标所需特征。"
    },
    {
      "id": "aima-ch11-q4",
      "type": "chooser",
      "title": "Sussman Anomaly（苏斯曼异常）揭示的问题",
      "desc": "三块积木叠成 A 在 B 上、B 在 C 上，线性规划器按单个子目标逐个固化执行会失败是因为？",
      "options": [
        "栈溢出",
        "先达成的子目标在解决后续子目标时必须暂时被拆开打破（子目标不可线性拆分）",
        "积木太重",
        "动作太少"
      ],
      "answer": 1,
      "explanation": "必须交错穿插来自不同子目标的动作。"
    },
    {
      "id": "aima-ch11-f1",
      "type": "fill",
      "title": "PDDL 状态更新公式",
      "desc": "给定当前状态集合 s 与合法动作的删除集 del、添加集 add，新状态等于：",
      "question": "next_s = (s - ___) | add",
      "blanks": [
        "del",
        "delete"
      ],
      "explanation": "先从 s 移除删除集，再并入新增的正面效果。"
    },
    {
      "id": "aima-ch11-f2",
      "type": "fill",
      "title": "将高层抽象任务逐步分解为原始动作序列的规划范式",
      "desc": "Hierarchical Task Network 的三字母缩写是？",
      "question": "# High-level plan decomposition: ___",
      "blanks": [
        "HTN"
      ],
      "explanation": "HTN 依靠人类专家编写的分解方法大幅扩展了规划规模。"
    },
    {
      "id": "aima-ch11-f3",
      "type": "fill",
      "title": "GraphPlan 中用于保持命题随时间步延存的虚拟空动作",
      "desc": "GraphPlan 每步给每个已有命题 p 生成一个保留 p 到下一层的持久无操作动作（___ / No-op）：",
      "question": "# Action carrying proposition p forward unchanged: ___ action",
      "blanks": [
        "persistence",
        "Persistence",
        "no-op",
        "No-op"
      ],
      "explanation": "Persistence action 把未被删掉的状态流传到下一个状态层。"
    },
    {
      "id": "aima-ch11-c1",
      "type": "code",
      "title": "实现 Sussman Anomaly（积木世界）PDDL 最短路径规划",
      "desc": "用集合状态实现通用 <code>plan_bfs(init, goal, actions)</code>：<code>actions</code> 项为 <code>(name, pre_set, add_set, del_set)</code>，返回抵达包含 <code>goal</code> 状态的最短动作名列表（失败返回 <code>None</code>）。",
      "starterCode": "from collections import deque\n\ndef plan_bfs(init, goal, actions):\n    return None",
      "solution": "from collections import deque\n\ndef plan_bfs(init, goal, actions):\n    start = frozenset(init)\n    gset = frozenset(goal)\n    q = deque([(start, [])])\n    seen = {start}\n    while q:\n        st, plan = q.popleft()\n        if gset.issubset(st):\n            return plan\n        for name, pre, add, dele in actions:\n            if pre.issubset(st):\n                nxt = (st - dele) | add\n                if nxt not in seen:\n                    seen.add(nxt)\n                    q.append((nxt, plan + [name]))\n    return None",
      "harness": "acts = [\n    (\"Move(C,Table)\", {\"On(C,A)\", \"Clear(C)\"}, {\"On(C,Table)\", \"Clear(A)\"}, {\"On(C,A)\"}),\n    (\"Move(B,C)\", {\"On(B,Table)\", \"Clear(B)\", \"Clear(C)\"}, {\"On(B,C)\"}, {\"On(B,Table)\", \"Clear(C)\"}),\n    (\"Move(A,B)\", {\"On(A,Table)\", \"Clear(A)\", \"Clear(B)\"}, {\"On(A,B)\"}, {\"On(A,Table)\", \"Clear(B)\"}),\n]\ninit = {\"On(C,A)\", \"On(A,Table)\", \"On(B,Table)\", \"Clear(C)\", \"Clear(B)\"}\ngoal = {\"On(A,B)\", \"On(B,C)\"}\np = plan_bfs(init, goal, acts)\nprint(f\"@@CASE_PASS:0:{p}\" if p == [\"Move(C,Table)\", \"Move(B,C)\", \"Move(A,B)\"] else f\"@@CASE_FAIL:0:3steps|{p}\")",
      "testLabels": [
        "3 步自动化解 Sussman Anomaly"
      ],
      "explanation": "状态空间搜索自然把交错子目标的动作排列出来。"
    },
    {
      "id": "aima-ch11-c2",
      "type": "code",
      "title": "检测 GraphPlan 动作层两动作是否构成互斥（Mutex）",
      "desc": "给定两个 PDDL 动作描述 <code>a = (preA, addA, delA)</code> 和 <code>b = (preB, addB, delB)</code>（均是集合），实现 <code>are_actions_mutex(a, b)</code> 判断是否满足「不一致效果」或「相互干扰」：即 <code>delA &amp; (preB | addB)</code> 非空，或者 <code>delB &amp; (preA | addA)</code> 非空，或者 <code>preA</code> 与 <code>preB</code> 本身（不计，仅判前两条）。存在冲突返回 <code>True</code>。",
      "starterCode": "def are_actions_mutex(a, b):\n    return False",
      "solution": "def are_actions_mutex(a, b):\n    preA, addA, delA = a\n    preB, addB, delB = b\n    return bool((delA & (preB | addB)) or (delB & (preA | addA)))",
      "harness": "a = ({\"Have(Cake)\"}, {\"Eaten(Cake)\"}, {\"Have(Cake)\"})\nnoop = ({\"Have(Cake)\"}, {\"Have(Cake)\"}, set())\nfly = ({\"At(P1,A)\"}, {\"At(P1,B)\"}, {\"At(P1,A)\"})\nprint(\"@@CASE_PASS:0:1\" if are_actions_mutex(a, noop) is True else \"@@CASE_FAIL:0:True|False\")\nprint(\"@@CASE_PASS:1:0\" if are_actions_mutex(a, fly) is False else \"@@CASE_FAIL:1:False|True\")",
      "testLabels": [
        "吃蛋糕与保留蛋糕互斥",
        "与无关飞行动作不互斥"
      ],
      "explanation": "吃掉蛋糕删除了 Have(Cake)，直接干涉了 No-op 的前提与正效应。"
    }
  ]
};
