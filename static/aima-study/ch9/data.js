window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch9",
  "chapterNum": "AIMA · 第 9 章",
  "title": "一阶逻辑中的推理",
  "prev": {
    "dir": "ch8",
    "label": "第 8 章 · 一阶逻辑"
  },
  "next": {
    "dir": "ch10",
    "label": "第 10 章 · 知识表示"
  },
  "sections": [
    {
      "id": "unification",
      "title": "最一般合一（MGU）与 Occurs Check",
      "lead": "若尝试把变量 x 合一到包含 x 自身的复合项 f(x)，忽略 Occurs Check 会构造出无限循环结构！",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch9_unify.py",
          "code": "def is_var(x):\n    return isinstance(x, str) and x[0].islower()\n\ndef occurs(var, x, theta):\n    if var == x:\n        return True\n    if is_var(x) and x in theta:\n        return occurs(var, theta[x], theta)\n    if isinstance(x, tuple):\n        return any(occurs(var, arg, theta) for arg in x[1])\n    return False\n\ndef unify(x, y, theta=None):\n    if theta is None:\n        theta = {}\n    if theta is False:\n        return False\n    if x == y:\n        return theta\n    if is_var(x):\n        return unify_var(x, y, theta)\n    if is_var(y):\n        return unify_var(y, x, theta)\n    if isinstance(x, tuple) and isinstance(y, tuple) and x[0] == y[0] and len(x[1]) == len(y[1]):\n        for a, b in zip(x[1], y[1]):\n            theta = unify(a, b, theta)\n        return theta\n    return False\n\ndef unify_var(var, x, theta):\n    if var in theta:\n        return unify(theta[var], x, theta)\n    if is_var(x) and x in theta:\n        return unify(var, theta[x], theta)\n    if occurs(var, x, theta):\n        return False\n    return {**theta, var: x}\n\n# Knows(John, x) 与 Knows(y, Mother(y)) 合一\nt1 = (\"Knows\", (\"John\", \"x\"))\nt2 = (\"Knows\", (\"y\", (\"Mother\", (\"y\",))))\nprint(\"MGU:\", unify(t1, t2))\nprint(\"Occurs check x=f(x):\", unify(\"x\", (\"f\", (\"x\",))))",
          "expected": "MGU: {'y': 'John', 'x': ('Mother', ('y',))}\nOccurs check x=f(x): False"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 9 章避坑总结",
      "lead": "Prolog 跳过 Occurs Check 引发的无限环。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "Skolemization 与出现检查不可忽略",
          "body": "消去存在量词时若存在量词嵌套在全称量词 ∀x 内部（如 ∀x ∃y），必须引入依赖于 x 的 Skolem 函数 <code>F(x)</code>，而不能只写常量！"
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
      "id": "aima-ch9-q1",
      "type": "chooser",
      "title": "Occurs Check（出现检查）目的",
      "desc": "在合一算法 <code>UNIFY(x, f(x))</code> 中触发 Occurs Check 拒绝合一的原因是？",
      "options": [
        "函数名 f 太长",
        "把 x 替换为包含自身的项 f(x) 会形成无限嵌套树导致语义谬误与死循环",
        "不支持变量",
        "变量名冲突"
      ],
      "answer": 1,
      "explanation": "任何有限的一阶逻辑项不可能等于它的真子项。"
    },
    {
      "id": "aima-ch9-q2",
      "type": "chooser",
      "title": "Skolemization（斯科伦化）",
      "desc": "将 <code>∀x ∃y Loves(x, y)</code> 消去存在量词转化为一阶子句形式时，应把 y 替换为？",
      "options": [
        "全局常量 C0",
        "Skolem 函数 F(x)（依赖于外层全称变量 x）",
        "任意随机值",
        "直接删去 y"
      ],
      "answer": 1,
      "explanation": "每人爱着不同对象，故替身函数必须带参数 x。"
    },
    {
      "id": "aima-ch9-q3",
      "type": "chooser",
      "title": "Datalog 与前向链接",
      "desc": "在无函数符号的一阶确定的霍恩子句（Datalog）中，前向链接的收敛性是？",
      "options": [
        "可能无穷循环不停止",
        "至多生成有限个基原子，保证在多项式时间内完备停机",
        "不完备",
        "必须用随机数"
      ],
      "answer": 1,
      "explanation": "无函数符号不会构造出 f(f(f(a))) 无穷项。"
    },
    {
      "id": "aima-ch9-q4",
      "type": "chooser",
      "title": "一阶逻辑反演前标准化变量名（Standardize Apart）",
      "desc": "两条归结规则子句均有局部变量 x 时，直接做合一前必须？",
      "options": [
        "合并变量",
        "将其中一条子句中的变量重命名为互不冲突的新变量名",
        "删去一条",
        "设为常量"
      ],
      "answer": 1,
      "explanation": "全称量化子句里的 x 互相独立，混用会错把两个独立变量强绑定。"
    },
    {
      "id": "aima-ch9-f1",
      "type": "fill",
      "title": "唯一且最不具限制性的合一替换简称",
      "desc": "Most General Unifier 的三个字母英文缩写是？",
      "question": "# Most General Unifier: ___",
      "blanks": [
        "MGU"
      ],
      "explanation": "MGU 保留尽量大的自由度以便后续继续推导。"
    },
    {
      "id": "aima-ch9-f2",
      "type": "fill",
      "title": "数据驱动自底向上推理方向",
      "desc": "从已知事实出发不断触发条件规则直至推出目标，称为 ___ Chaining。",
      "question": "# Data-driven inference: ___ Chaining",
      "blanks": [
        "Forward",
        "forward",
        "前向"
      ],
      "explanation": "相反，从查询目标出发往回寻找前提子目标称为 Backward Chaining（Prolog 所用）。"
    },
    {
      "id": "aima-ch9-f3",
      "type": "fill",
      "title": "把存在量词替换成函数/常量的步骤",
      "desc": "CNF 转换中消去 ∃ 量词的标准名称（如 Skolemization）：",
      "question": "# Replace existential variable with constant/function: ___",
      "blanks": [
        "Skolemization",
        "skolemization",
        "Skolem"
      ],
      "explanation": "以挪威数学家 Thoralf Skolem 命名。"
    },
    {
      "id": "aima-ch9-c1",
      "type": "code",
      "title": "实现带出现检查的一阶项 MGU 合一",
      "desc": "规则：小写开头字符串为变量（如 <code>\"x\"</code>），其余字符串为常量（如 <code>\"Alice\"</code>），元组 <code>(fn, (arg1, ...))</code> 为复合项。实现 <code>mgu_unify(t1, t2)</code> 返回合一字典或失败时返回 <code>None</code>。",
      "starterCode": "def mgu_unify(t1, t2):\n    return None",
      "solution": "def mgu_unify(t1, t2):\n    def is_var(v): return isinstance(v, str) and v[0].islower()\n    def occ(var, x, th):\n        if var == x: return True\n        if is_var(x) and x in th: return occ(var, th[x], th)\n        if isinstance(x, tuple): return any(occ(var, a, th) for a in x[1])\n        return False\n    def uvar(v, x, th):\n        if v in th: return u(th[v], x, th)\n        if is_var(x) and x in th: return u(v, th[x], th)\n        if occ(v, x, th): return None\n        return {**th, v: x}\n    def u(a, b, th):\n        if th is None: return None\n        if a == b: return th\n        if is_var(a): return uvar(a, b, th)\n        if is_var(b): return uvar(b, a, th)\n        if isinstance(a, tuple) and isinstance(b, tuple) and a[0] == b[0] and len(a[1]) == len(b[1]):\n            for x, y in zip(a[1], b[1]):\n                th = u(x, y, th)\n            return th\n        return None\n    return u(t1, t2, {})",
      "harness": "r0 = mgu_unify((\"P\", (\"x\", \"Bob\")), (\"P\", (\"Alice\", \"y\")))\nr1 = mgu_unify(\"x\", (\"f\", (\"x\",)))\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == {\"x\": \"Alice\", \"y\": \"Bob\"} else f\"@@CASE_FAIL:0:x=Alice,y=Bob|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 is None else f\"@@CASE_FAIL:1:None|{r1}\")",
      "testLabels": [
        "正常复合项合一",
        "出现检查拦住自指 x=f(x)"
      ],
      "explanation": "MGU 递归消解复合参数并对同源变量展开代换。"
    },
    {
      "id": "aima-ch9-c2",
      "type": "code",
      "title": "实现前向链接（Datalog 规则迭代不动点）",
      "desc": "给定初始基事实集合 <code>facts</code>（元素为二元组 <code>(pred, val)</code>）及规则列表 <code>rules = [(cond_pred, head_pred), ...]</code>（表示 ∀x cond_pred(x) => head_pred(x)），实现 <code>fc_derive(facts, rules)</code> 返回闭合后全部推导事实集合。",
      "starterCode": "def fc_derive(facts, rules):\n    return set(facts)",
      "solution": "def fc_derive(facts, rules):\n    kb = set(facts)\n    changed = True\n    while changed:\n        changed = False\n        new_items = set()\n        for p, val in kb:\n            for cp, hp in rules:\n                if p == cp and (hp, val) not in kb:\n                    new_items.add((hp, val))\n        if new_items:\n            kb |= new_items\n            changed = True\n    return kb",
      "harness": "kb = fc_derive({(\"Human\", \"Socrates\")}, [(\"Human\", \"Mortal\"), (\"Mortal\", \"Finite\")])\nok = (\"Finite\", \"Socrates\") in kb and len(kb) == 3\nprint(f\"@@CASE_PASS:0:{len(kb)}\" if ok else f\"@@CASE_FAIL:0:3|{kb}\")",
      "testLabels": [
        "Human->Mortal->Finite 闭合推导"
      ],
      "explanation": "持续传播直到不产生任何新事实的不动点循环。"
    }
  ]
};
