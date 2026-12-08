window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch7",
  "chapterNum": "AIMA · 第 7 章",
  "title": "逻辑智能体",
  "prev": {
    "dir": "ch6",
    "label": "第 6 章 · 约束满足问题（CSP）"
  },
  "next": {
    "dir": "ch8",
    "label": "第 8 章 · 一阶逻辑"
  },
  "sections": [
    {
      "id": "dpll-sat",
      "title": "命题逻辑 CNF 归结与 DPLL（单文字传播 + 纯文字）",
      "lead": "DPLL 在真值回溯前先做 Unit Propagation（单子句被迫真值确定）和 Pure Symbol Elimination，极大削减分支树。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch7_dpll.py",
          "code": "def dpll(clauses, symbols, model):\n    if all(any((lit in model and model[lit]) or (lit.startswith(\"~\") and lit[1:] in model and not model[lit[1:]]) for lit in c) for c in clauses):\n        return dict(model)\n    for c in clauses:\n        if all((lit in model and not model[lit]) or (lit.startswith(\"~\") and lit[1:] in model and model[lit[1:]]) for lit in c):\n            return None\n    # Unit clause rule\n    for c in clauses:\n        unassigned = [lit for lit in c if (lit[1:] if lit.startswith(\"~\") else lit) not in model]\n        sat = any((lit in model and model[lit]) or (lit.startswith(\"~\") and lit[1:] in model and not model[lit[1:]]) for lit in c)\n        if not sat and len(unassigned) == 1:\n            lit = unassigned[0]\n            sym = lit[1:] if lit.startswith(\"~\") else lit\n            val = not lit.startswith(\"~\")\n            return dpll(clauses, [s for s in symbols if s != sym], {**model, sym: val})\n    if not symbols:\n        return None\n    p, rest = symbols[0], symbols[1:]\n    return dpll(clauses, rest, {**model, p: True}) or dpll(clauses, rest, {**model, p: False})\n\n# (~P v Q), (P), (~Q v R)\ncnf = [[\"~P\", \"Q\"], [\"P\"], [\"~Q\", \"R\"]]\nprint(\"SAT:\", dpll(cnf, [\"P\", \"Q\", \"R\"], {}))",
          "expected": "SAT: {'P': True, 'Q': True, 'R': True}"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 7 章避坑总结",
      "lead": "蕴涵方向与 WalkSAT 不完备性。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "WalkSAT 只适合可满足性快检，不能用来证明永假（Unsatisfiable）",
          "body": "WalkSAT 依靠随机翻转，没找到解不代表公式矛盾；严格证明 KB |= α（须检验 KB ∧ ¬α 不可满足）必须使用完备的归结或 DPLL。"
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
      "id": "aima-ch7-q1",
      "type": "chooser",
      "title": "蕴涵 |= 与证明 |- 反演定理",
      "desc": "用 SAT 判定「知识库 KB 在逻辑上是否蕴涵结论 α（KB |= α）」时，等价于检查哪个公式？",
      "options": [
        "KB ∨ α 可满足",
        "KB ∧ ¬α 不可满足（Unsatisfiable）",
        "¬KB ∨ ¬α",
        "KB == α"
      ],
      "answer": 1,
      "explanation": "反证法：如果不存在任何使 KB 为真同时让 α 为假的指派，则 KB 必蕴涵 α。"
    },
    {
      "id": "aima-ch7-q2",
      "type": "chooser",
      "title": "归结（Resolution）仅适用于哪种范式",
      "desc": "在应用单条命题归结规则 (A ∨ B), (¬B ∨ C) ⊢ (A ∨ C) 之前，所有语句通常先转化为？",
      "options": [
        "析取范式 DNF",
        "合取范式 CNF（子句的与）",
        "随机图",
        "决策树"
      ],
      "answer": 1,
      "explanation": "CNF 是文字析取子句的合取，适合统一做归结反演与 DPLL。"
    },
    {
      "id": "aima-ch7-q3",
      "type": "chooser",
      "title": "单文字子句传播（Unit Propagation）",
      "desc": "在 DPLL 中看到某个子句里除一个未赋值文字外其余全已为 False，必须？",
      "options": [
        "立即跳过",
        "直接把那唯一剩下的文字强制赋值为 True",
        "随机赋值",
        "删除知识库"
      ],
      "answer": 1,
      "explanation": "否则该子句立即可知为 False 导致整公式破产，无需分支试错。"
    },
    {
      "id": "aima-ch7-q4",
      "type": "chooser",
      "title": "单调性（Monotonicity）含义",
      "desc": "命题逻辑与一阶逻辑中，往 KB 里添加更多新公理会使被蕴涵的结论集合？",
      "options": [
        "变小",
        "只增不减（单调递增）",
        "先增后减",
        "清空"
      ],
      "answer": 1,
      "explanation": "经典演绎逻辑满足单调性：如果 KB |= α，则 (KB ∧ β) |= α。"
    },
    {
      "id": "aima-ch7-f1",
      "type": "fill",
      "title": "实质蕴涵 P -> Q 的标准析取等价改写",
      "desc": "转 CNF 第一步去掉蕴涵箭头：P => Q 等价于？",
      "question": "# Eliminate implication (P => Q): (___ P) OR Q",
      "blanks": [
        "~",
        "not",
        "¬"
      ],
      "explanation": "P => Q ≡ ¬P ∨ Q。"
    },
    {
      "id": "aima-ch7-f2",
      "type": "fill",
      "title": "归结得到空子句时证明结果",
      "desc": "两个互补单文字子句 (P) 与 (¬P) 归结出 ___ 子句，代表导出矛盾。",
      "question": "# Resolution of [P] and [~P] produces the ___ clause",
      "blanks": [
        "empty",
        "空",
        "[]"
      ],
      "explanation": "归结反演导出空子句证明 KB ∧ ¬α 不可满足。"
    },
    {
      "id": "aima-ch7-f3",
      "type": "fill",
      "title": "每条子句最多只含一个正文字的高效线性子类",
      "desc": "如 (¬A ∨ ¬B ∨ C) 即 A ∧ B => C 这类子句称为 ___ 子句（Horn）。",
      "question": "# Clauses with at most 1 positive literal: ___ clauses",
      "blanks": [
        "Horn",
        "霍恩"
      ],
      "explanation": "霍恩子句支持线性时间 O(n) 前向链接或后向链接推导。"
    },
    {
      "id": "aima-ch7-c1",
      "type": "code",
      "title": "实现真值表推理检查 KB |= alpha",
      "desc": "实现 <code>tt_entails(symbols, kb_fn, alpha_fn)</code>：枚举 <code>symbols</code> 的全部 2^n 种真值指派字典，只要每当 <code>kb_fn(model)</code> 为真时 <code>alpha_fn(model)</code> 必为真，就返回 <code>True</code>，否则返回 <code>False</code>。",
      "starterCode": "def tt_entails(symbols, kb_fn, alpha_fn):\n    return False",
      "solution": "def tt_entails(symbols, kb_fn, alpha_fn):\n    def check(idx, model):\n        if idx == len(symbols):\n            return alpha_fn(model) if kb_fn(model) else True\n        s = symbols[idx]\n        model[s] = True\n        if not check(idx + 1, model):\n            return False\n        model[s] = False\n        return check(idx + 1, model)\n    return check(0, {})",
      "harness": "r0 = tt_entails([\"P\",\"Q\"], lambda m: m[\"P\"] and (not m[\"P\"] or m[\"Q\"]), lambda m: m[\"Q\"])\nr1 = tt_entails([\"P\",\"Q\"], lambda m: not m[\"P\"] or m[\"Q\"], lambda m: m[\"P\"])\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 is True else f\"@@CASE_FAIL:0:True|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 is False else f\"@@CASE_FAIL:1:False|{r1}\")",
      "testLabels": [
        "P, P->Q |= Q 为真",
        "P->Q 不蕴涵 P 为假"
      ],
      "explanation": "模型检查（Model Checking）在语义定义上就是检查 M(KB) ⊆ M(alpha)。"
    },
    {
      "id": "aima-ch7-c2",
      "type": "code",
      "title": "实现二元命题子句归结规则函数",
      "desc": "实现 <code>resolve_pair(c1, c2)</code>：给定两个以 <code>frozenset</code> 表示的子句（如 <code>{\"A\", \"~B\"}</code>），找出所有由单个互补对（<code>x</code> 与 <code>\"~\"+x</code>）消元产生的新归结子句列表（注意若产生恒真重言式包含同一个正负文字则丢弃，保留其余）。",
      "starterCode": "def resolve_pair(c1, c2):\n    return []",
      "solution": "def resolve_pair(c1, c2):\n    res = []\n    def neg(l): return l[1:] if l.startswith(\"~\") else \"~\" + l\n    for l1 in c1:\n        nl = neg(l1)\n        if nl in c2:\n            merged = (c1 - {l1}) | (c2 - {nl})\n            if not any(neg(x) in merged for x in merged):\n                res.append(merged)\n    return res",
      "harness": "r0 = resolve_pair(frozenset({\"A\",\"~B\"}), frozenset({\"B\",\"C\"}))\nr1 = resolve_pair(frozenset({\"P\"}), frozenset({\"~P\"}))\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == [frozenset({\"A\",\"C\"})] else f\"@@CASE_FAIL:0:AC|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == [frozenset()] else f\"@@CASE_FAIL:1:empty|{r1}\")",
      "testLabels": [
        "消去互补对得 {A, C}",
        "P 与 ~P 归结得空子句"
      ],
      "explanation": "丢弃含互补文字的恒真重言式能大幅避免冗余子句爆炸。"
    }
  ]
};
