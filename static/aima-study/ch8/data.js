window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch8",
  "chapterNum": "AIMA · 第 8 章",
  "title": "一阶逻辑",
  "prev": {
    "dir": "ch7",
    "label": "第 7 章 · 逻辑智能体"
  },
  "next": {
    "dir": "ch9",
    "label": "第 9 章 · 一阶逻辑中的推理"
  },
  "sections": [
    {
      "id": "fol-quantifiers",
      "title": "∀ 与 ∃ 连接词的黄金铁律",
      "lead": "全称量词 ∀x 必须搭配条件蕴涵 =>（而不是 ∧）；存在量词 ∃x 必须搭配合取 ∧（而不是 =>）。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch8_fol_eval.py",
          "code": "domain = [\"Alice\", \"Bob\", \"Carol\"]\nis_king = {\"Alice\": False, \"Bob\": True, \"Carol\": False}\nis_person = {\"Alice\": True, \"Bob\": True, \"Carol\": True}\n\n# 正确写法: 所有国王都是人 -> ∀x (King(x) => Person(x))\nstmt_correct = all((not is_king[x]) or is_person[x] for x in domain)\n# 错误写法: ∀x (King(x) ∧ Person(x)) 会断言世界上每个人都是国王！\nstmt_buggy = all(is_king[x] and is_person[x] for x in domain)\n\nprint(f\"correct={stmt_correct} buggy={stmt_buggy}\")",
          "expected": "correct=True buggy=False"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 8 章避坑总结",
      "lead": "∃x (P(x) => Q(x)) 的虚真陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "千万别写 ∃x (King(x) => Smart(x))！",
          "body": "只要世界上有哪怕一个<strong>不是国王的人</strong>（如路人甲），<code>King(路人甲)</code> 为假使得整个蕴涵为真，这句话立刻变成无意义真话！"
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
      "id": "aima-ch8-q1",
      "type": "chooser",
      "title": "∀ 与 连接词配对",
      "desc": "在逻辑上正确表示「所有学生都选了至少一门课」时，外层 <code>∀s</code> 后应当紧接什么逻辑联结词？",
      "options": [
        "∧（合取）",
        "=>（蕴涵）",
        "∨（仅析取）",
        "XOR"
      ],
      "answer": 1,
      "explanation": "∀s Student(s) => ... 才只限制领域中属于学生的个体。"
    },
    {
      "id": "aima-ch8-q2",
      "type": "chooser",
      "title": "∃ 与 连接词配对",
      "desc": "表示「存在一位学生聪明」时，<code>∃s</code> 内层应当使用？",
      "options": [
        "Student(s) => Smart(s)",
        "Student(s) ∧ Smart(s)",
        "Student(s) ∨ Smart(s)",
        "¬Student(s)"
      ],
      "answer": 1,
      "explanation": "∃ 需要找一个真实同时满足两个条件的具体个体。"
    },
    {
      "id": "aima-ch8-q3",
      "type": "chooser",
      "title": "量词顺序不可交换性",
      "desc": "比较 <code>∀x ∃y Loves(x, y)</code> 与 <code>∃y ∀x Loves(x, y)</code> 的含义差异是？",
      "options": [
        "完全等价",
        "前者说每个人各有所爱（允许不同 y）；后者说存在同一个万人迷 y 被所有人爱",
        "前者更强",
        "后者更弱"
      ],
      "answer": 1,
      "explanation": "后出现的存在量词允许依赖先出现的全称变量。"
    },
    {
      "id": "aima-ch8-q4",
      "type": "chooser",
      "title": "一阶逻辑中的「函数符号」vs「谓词」",
      "desc": "如 <code>FatherOf(John)</code> 的表达式返回一个领域对象而不是真假布尔值，它属于？",
      "options": [
        "谓词符号（Predicate）",
        "函数符号（Function Symbol），构成项（Term）",
        "量词",
        "子句"
      ],
      "answer": 1,
      "explanation": "函数映射到对象（构成 Term），谓词映射到布尔关系（构成原子句）。"
    },
    {
      "id": "aima-ch8-f1",
      "type": "fill",
      "title": "存在量词否定等价转换",
      "desc": "¬(∀x P(x)) 逻辑等价于 ___ x ¬P(x)。",
      "question": "# not(forall x P(x)) <=> ___ x not P(x)",
      "blanks": [
        "∃",
        "exists"
      ],
      "explanation": "全称的否定等同于存在反例。"
    },
    {
      "id": "aima-ch8-f2",
      "type": "fill",
      "title": "一阶逻辑表示「至多有一个国王」时需用等价谓词",
      "desc": "表达唯一性（只有一个）需要借助一阶逻辑内置身份关系符号 ___。",
      "question": "# Uniqueness requires the ___ relation",
      "blanks": [
        "=",
        "equality",
        "相等"
      ],
      "explanation": "∀x ∀y (King(x) ∧ King(y) => x = y)。"
    },
    {
      "id": "aima-ch8-f3",
      "type": "fill",
      "title": "一阶逻辑语法区分",
      "desc": "返回对象的表达式叫 ___ (Term)，断言真假的表达式叫句子 (Sentence)。",
      "question": "# Expression denoting an object: ___",
      "blanks": [
        "Term",
        "term",
        "项"
      ],
      "explanation": "常量、变量以及函数应用都是 Term。"
    },
    {
      "id": "aima-ch8-c1",
      "type": "code",
      "title": "验证 ∀x ∃y 与 ∃y ∀x 量词作用域差异",
      "desc": "给定人物列表 <code>people</code> 与二元真值表 <code>loves</code>（集合 <code>{(a, b)}</code> 表示 a loves b），实现 <code>check_quantifiers(people, loves)</code> 返回二元组 <code>(forall_exists_bool, exists_forall_bool)</code>。",
      "starterCode": "def check_quantifiers(people, loves):\n    return (False, False)",
      "solution": "def check_quantifiers(people, loves):\n    fe = all(any((x, y) in loves for y in people) for x in people)\n    ef = any(all((x, y) in loves for x in people) for y in people)\n    return (fe, ef)",
      "harness": "p = [\"A\", \"B\"]\nr0 = check_quantifiers(p, {(\"A\",\"A\"), (\"B\",\"B\")})\nr1 = check_quantifiers(p, {(\"A\",\"B\"), (\"B\",\"B\")})\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == (True, False) else f\"@@CASE_FAIL:0:(True, False)|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == (True, True) else f\"@@CASE_FAIL:1:(True, True)|{r1}\")",
      "testLabels": [
        "各自爱自己 -> (True, False)",
        "共同爱B -> (True, True)"
      ],
      "explanation": "Python 生成器直接把 ∀/∃ 的嵌套顺序对应成 all/any 嵌套。"
    },
    {
      "id": "aima-ch8-c2",
      "type": "code",
      "title": "用一阶逻辑语义实现「唯一王者」判定",
      "desc": "实现 <code>has_unique_king(domain, is_king)</code>：依据一阶逻辑唯一性公式 <code>∃x King(x) ∧ ∀y (King(y) => x = y)</code>，严格按量词谓词判断在 <code>domain</code> 中是否恰好有且仅有一位国王。",
      "starterCode": "def has_unique_king(domain, is_king):\n    return False",
      "solution": "def has_unique_king(domain, is_king):\n    return any(\n        is_king.get(x, False) and all((not is_king.get(y, False)) or (x == y) for y in domain)\n        for x in domain\n    )",
      "harness": "d = [\"A\", \"B\", \"C\"]\nprint(\"@@CASE_PASS:0:1\" if has_unique_king(d, {\"B\": True}) is True else \"@@CASE_FAIL:0:True|False\")\nprint(\"@@CASE_PASS:1:2\" if has_unique_king(d, {\"A\": True, \"B\": True}) is False else \"@@CASE_FAIL:1:False|True\")\nprint(\"@@CASE_PASS:2:0\" if has_unique_king(d, {}) is False else \"@@CASE_FAIL:2:False|True\")",
      "testLabels": [
        "1 位国王 -> True",
        "2 位国王 -> False",
        "0 位国王 -> False"
      ],
      "explanation": "一阶逻辑不靠数数函数也能写出「唯一存在」。"
    }
  ]
};
