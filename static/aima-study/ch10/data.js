window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch10",
  "chapterNum": "AIMA · 第 10 章",
  "title": "知识表示",
  "prev": {
    "dir": "ch9",
    "label": "第 9 章 · 一阶逻辑中的推理"
  },
  "next": {
    "dir": "ch11",
    "label": "第 11 章 · 自动规划"
  },
  "sections": [
    {
      "id": "ontology-defaults",
      "title": "本体继承与非单调默认推理（最近父类优先）",
      "lead": "鸟默认会飞，企鹅也是鸟但覆盖默认属性「不会飞」——子类异常属性优先继承最近祖先。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch10_ontology.py",
          "code": "parents = {\"Penguin\": \"Bird\", \"Sparrow\": \"Bird\", \"Bird\": \"Animal\"}\nprops = {\"Animal\": {\"breathes\": True}, \"Bird\": {\"flies\": True}, \"Penguin\": {\"flies\": False}}\n\ndef query_prop(entity, prop):\n    cur = entity\n    while cur is not None:\n        if cur in props and prop in props[cur]:\n            return props[cur][prop]\n        cur = parents.get(cur)\n    return None\n\nprint(\"Sparrow flies:\", query_prop(\"Sparrow\", \"flies\"),\n      \"Penguin flies:\", query_prop(\"Penguin\", \"flies\"),\n      \"Penguin breathes:\", query_prop(\"Penguin\", \"breathes\"))",
          "expected": "Sparrow flies: True Penguin flies: False Penguin breathes: True"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 10 章避坑总结",
      "lead": "框架问题（Frame Problem）与多继承钻石歧义。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "状态动作描述不要忘记「未受影响属性保持不变」（Frame Axiom）",
          "body": "在情况微积分中只写“开灯后房间变亮”，不写框架公理说明“椅子颜色和温度没有因开灯而变”，推理机就会丢掉所有无关背景事实。"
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
      "id": "aima-ch10-q1",
      "type": "chooser",
      "title": "框架问题（Frame Problem）含义",
      "desc": "在推理动作随时间变化时，需要简明表示「执行某个局部动作后世界绝大多数无关属性均维持原状」，这被称为？",
      "options": [
        "过拟合问题",
        "框架问题（Frame Problem）",
        "停机问题",
        "探索难题"
      ],
      "answer": 1,
      "explanation": "后继状态公理将每个流（Fluent）何时变化紧凑归纳在一起解决框架问题。"
    },
    {
      "id": "aima-ch10-q2",
      "type": "chooser",
      "title": "互斥划分（Disjoint & Exhaustive Decomposition）",
      "desc": "说「Animal 被划分为 Male 与 Female 的 Partition」意味着？",
      "options": [
        "两子类可有交集",
        "两子类互不相交（Disjoint）且并集覆盖全父类（Exhaustive）",
        "只有公的",
        "属性相同"
      ],
      "answer": 1,
      "explanation": "Partition = Disjoint + Exhaustive。"
    },
    {
      "id": "aima-ch10-q3",
      "type": "chooser",
      "title": "为何默认继承不属于经典单调逻辑",
      "desc": "起初知道 Tweet 是 Bird 推出能飞，后来补充 Tweety 是 Penguin 后收回了能飞结论。这体现了？",
      "options": [
        "推理故障",
        "非单调推理（Nonmonotonic Reasoning）：新信息可推翻旧默认结论",
        "语法错误",
        "概率为 0"
      ],
      "answer": 1,
      "explanation": "经典一阶逻辑是单调的，引入默认值必须采用子类优先覆盖（如语义网络/Circumscription）。"
    },
    {
      "id": "aima-ch10-q4",
      "type": "chooser",
      "title": "非实物对象如「数量」的本体表示",
      "desc": "AIMA 强调表达身高 1.75m 最好分离为 `Measure(1.75, Meter)` 而非单独数值，原因是？",
      "options": [
        "省内存",
        "实现单位可比性、量纲换算与符号严谨性",
        "不能存小数",
        "加速哈希"
      ],
      "answer": 1,
      "explanation": "显式单位函数使 1.75m 与 175cm 等价可比。"
    },
    {
      "id": "aima-ch10-f1",
      "type": "fill",
      "title": "随时间改变的状态谓词称呼",
      "desc": "在情况微积分（Situation Calculus）中，可能因动作发生而改变真假的关系称作？",
      "question": "# Time-varying predicate in Situation Calculus: ___",
      "blanks": [
        "Fluent",
        "fluent",
        "流"
      ],
      "explanation": "如 At(Agent, Home, s) 就是一个流。"
    },
    {
      "id": "aima-ch10-f2",
      "type": "fill",
      "title": "避免钻石多继承歧义的路径距离策略",
      "desc": "遇到继承覆盖冲突时，优先沿用最短距离（最近父类）覆盖原则，即 ___ Distance。",
      "question": "# Default inheritance resolution: ___ path / most specific class",
      "blanks": [
        "Shortest",
        "shortest",
        "Inferential"
      ],
      "explanation": "更特化的子类（Penguin）距离比 Bird 更近。"
    },
    {
      "id": "aima-ch10-f3",
      "type": "fill",
      "title": "描述「事物的类别与关系规范体系」的术语",
      "desc": "知识表示中研究如何划分万物类别、部分-整体与属性层次的领域称为（Ontology）：",
      "question": "# Study of categories and concepts: ___ engineering",
      "blanks": [
        "Ontology",
        "ontology",
        "本体"
      ],
      "explanation": "本体工程是知识图谱与语义网核心。"
    },
    {
      "id": "aima-ch10-c1",
      "type": "code",
      "title": "实现支持覆盖的多重祖先本体属性查询",
      "desc": "给定多继承父类表 <code>parents = {child: [p1, p2, ...]}</code>（用 BFS 按层由近到远搜索）及各层属性覆盖表 <code>props = {cls: {key: val}}</code>，实现 <code>resolve_prop(node, key, parents, props)</code>：按距 <code>node</code> 步数最近优先找到属性的值（若同距多父类发生不同值冲突则返回 <code>\"AMBIGUOUS\"</code>；未找到返回 <code>None</code>）。",
      "starterCode": "from collections import deque\n\ndef resolve_prop(node, key, parents, props):\n    return None",
      "solution": "from collections import deque\n\ndef resolve_prop(node, key, parents, props):\n    q = deque([(node, 0)])\n    visited = {node}\n    found_depth = None\n    vals = set()\n    while q:\n        cur, d = q.popleft()\n        if found_depth is not None and d > found_depth:\n            break\n        if cur in props and key in props[cur]:\n            found_depth = d\n            vals.add(props[cur][key])\n        if found_depth is None:\n            for p in parents.get(cur, []):\n                if p not in visited:\n                    visited.add(p)\n                    q.append((p, d + 1))\n    if not vals:\n        return None\n    if len(vals) > 1:\n        return \"AMBIGUOUS\"\n    return next(iter(vals))",
      "harness": "par = {\"Nixon\": [\"Quaker\", \"Republican\"], \"Penguin\": [\"Bird\"], \"Bird\": [\"Animal\"]}\nprp = {\"Quaker\": {\"pacifist\": True}, \"Republican\": {\"pacifist\": False}, \"Animal\": {\"breathes\": True}}\nr0 = resolve_prop(\"Nixon\", \"pacifist\", par, prp)\nr1 = resolve_prop(\"Penguin\", \"breathes\", par, prp)\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == \"AMBIGUOUS\" else f\"@@CASE_FAIL:0:AMBIGUOUS|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 is True else f\"@@CASE_FAIL:1:True|{r1}\")",
      "testLabels": [
        "尼克松钻石歧义 -> AMBIGUOUS",
        "企鹅继承呼吸 -> True"
      ],
      "explanation": "尼克松既是贵格会教徒（反战）又是共和党（主战）构成 AIMA 经典多继承歧义案例。"
    },
    {
      "id": "aima-ch10-c2",
      "type": "code",
      "title": "实现领域测量单位归一化比较",
      "desc": "给定统一以 <code>米(m)</code> 为基数的换算字典 <code>{\"m\": 1.0, \"cm\": 0.01, \"km\": 1000.0, \"inch\": 0.0254}</code>，实现 <code>compare_measures(v1, u1, v2, u2)</code>：若两者等价（容差 1e-6）返回 0，第一项更大返回 1，否则 -1。",
      "starterCode": "def compare_measures(v1, u1, v2, u2):\n    return 0",
      "solution": "def compare_measures(v1, u1, v2, u2):\n    scale = {\"m\": 1.0, \"cm\": 0.01, \"km\": 1000.0, \"inch\": 0.0254}\n    m1 = v1 * scale[u1]\n    m2 = v2 * scale[u2]\n    if abs(m1 - m2) < 1e-6:\n        return 0\n    return 1 if m1 > m2 else -1",
      "harness": "print(\"@@CASE_PASS:0:0\" if compare_measures(1.5, \"m\", 150, \"cm\") == 0 else \"@@CASE_FAIL:0:0|err\")\nprint(\"@@CASE_PASS:1:1\" if compare_measures(2, \"km\", 1900, \"m\") == 1 else \"@@CASE_FAIL:1:1|err\")",
      "testLabels": [
        "1.5m == 150cm",
        "2km > 1900m"
      ],
      "explanation": "测量实体显式携单位后即可跨尺度推理比较。"
    }
  ]
};
