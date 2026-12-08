window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch1",
  "chapterNum": "AIMA · 第 1 章",
  "title": "人工智能绪论",
  "prev": null,
  "next": {
    "dir": "ch2",
    "label": "第 2 章 · 智能体"
  },
  "sections": [
    {
      "id": "four-approaches",
      "title": "AI 四象限定义与理性（Rationality）",
      "lead": "AIMA 采纳「理性行动（Acting Rationally）」为核心主线——在给定先验知识与当前感知序列下选择最大化期望性能度量的动作。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "视角",
            "类人（Humanly）",
            "理性（Rationally）"
          ],
          "rows": [
            [
              "思维（Thinking）",
              "认知建模：模拟人类心理过程",
              "思维法则：亚里士多德逻辑与推理规则"
            ],
            [
              "行动（Acting）",
              "图灵测试：通过文本交互让人类无法分辨",
              "<strong>理性智能体（AIMA 主线）</strong>：选择期望性能度量最高动作"
            ]
          ]
        },
        {
          "type": "code",
          "name": "aima_ch1_rationality.py",
          "code": "# 理性 != 全知：只根据历史感知序列选择期望效用最大动作\nactions = {\n    \"Umbrella\": [(0.7, 5.0), (0.3, -2.0)],   # (天气概率, 效用)\n    \"NoUmbrella\": [(0.7, -20.0), (0.3, 10.0)],\n}\nbest = max(actions.items(), key=lambda kv: sum(p * u for p, u in kv[1]))\neu = {k: round(sum(p * u for p, u in v), 2) for k, v in actions.items()}\nprint(f\"best={best[0]} eu={eu}\")",
          "expected": "best=Umbrella eu={'Umbrella': 2.9, 'NoUmbrella': -11.0}"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 1 章避坑总结",
      "lead": "理性与全知的区别。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "不要把理性（Rationality）混同于全知（Omniscience）",
          "body": "全知能预知实际结果；理性只要求智能体基于<strong>已经获得的感知序列与当前知识</strong>做出期望最佳决策，并包含通过信息收集（主动探索）来降低不确定性。"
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
      "id": "aima-ch1-q1",
      "type": "chooser",
      "title": "AIMA 全书核心主线",
      "desc": "AIMA 第 4 版主要采用四个象限中的哪种视角构建整套理论体系？",
      "options": [
        "类人思考",
        "图灵测试（类人行动）",
        "思维法则",
        "理性智能体（Acting Rationally）"
      ],
      "answer": 3,
      "explanation": "理性行动方法通用性强且不受人类生物学限制。"
    },
    {
      "id": "aima-ch1-q2",
      "type": "chooser",
      "title": "理性与全知的边界",
      "desc": "一位看准绿灯才过马路、但被突然闯红灯高空坠物砸中的行人，在 AIMA 语义下算「不理性」吗？",
      "options": [
        "算不理性，因为结果变差了",
        "不算，他基于可得感知已做出了期望性能最优行动",
        "必须全知才能理性",
        "图灵测试决定"
      ],
      "answer": 1,
      "explanation": "理性取决于预期而非事后全知结果。"
    },
    {
      "id": "aima-ch1-q3",
      "type": "chooser",
      "title": "理性的四大要素之一",
      "desc": "以下哪项不属于决定智能体在某时刻是否理性的四大要素？",
      "options": [
        "定义成功标准的性能度量",
        "智能体关于环境的先验知识",
        "开发人员的源代码行数",
        "智能体到目前为止的感知序列"
      ],
      "answer": 2,
      "explanation": "四大要素：性能度量、先验知识、可执行动作集、迄今感知序列。"
    },
    {
      "id": "aima-ch1-q4",
      "type": "chooser",
      "title": "信息收集（Information Gathering）行为",
      "desc": "过马路前先左右看一眼再迈步，属于理性智能体中的什么操作？",
      "options": [
        "冗余计算",
        "为未来决策提供信息支撑的信息收集行动",
        "随机漫步",
        "全知假设"
      ],
      "answer": 1,
      "explanation": "行动不仅改造世界，也包括主动观测以扩充感知序列。"
    },
    {
      "id": "aima-ch1-f1",
      "type": "fill",
      "title": "通过文本问答模仿人类行为的经典测试",
      "desc": "1950 年提出以判断机器是否展现人类智能的测试名称？",
      "question": "# 1950 Test: ___ Test",
      "blanks": [
        "Turing",
        "图灵"
      ],
      "explanation": "Turing Test 要求机器在自然语言对话中表现得与人类不可区分。"
    },
    {
      "id": "aima-ch1-f2",
      "type": "fill",
      "title": "决定「什么叫做得好」的客观标准",
      "desc": "AIMA 用来评价环境状态序列合意程度的函数称为 Performance ___。",
      "question": "# Standard of success: Performance ___",
      "blanks": [
        "Measure",
        "measure",
        "度量"
      ],
      "explanation": "性能度量通常定义在外部环境状态序列上，而非智能体内部感受。"
    },
    {
      "id": "aima-ch1-f3",
      "type": "fill",
      "title": "期望最大化动作选取准则简写",
      "desc": "最大期望效用原则的英文缩写是（三个字母）？",
      "question": "# Principle of Maximum Expected Utility: ___",
      "blanks": [
        "MEU"
      ],
      "explanation": "MEU = Maximum Expected Utility。"
    },
    {
      "id": "aima-ch1-c1",
      "type": "code",
      "title": "实现期望效用（MEU）理性决策器",
      "desc": "实现 <code>choose_rational_action(action_outcomes)</code>：传入字典 <code>{action_name: [(prob, utility), ...]}</code>，返回期望效用最大的动作名（保留 1e-9 内并列时按字母序最小优先）。",
      "starterCode": "def choose_rational_action(action_outcomes):\n    pass",
      "solution": "def choose_rational_action(action_outcomes):\n    return min(\n        action_outcomes.items(),\n        key=lambda kv: (-sum(p * u for p, u in kv[1]), kv[0])\n    )[0]",
      "harness": "r0 = choose_rational_action({\"A\": [(0.5, 10), (0.5, 0)], \"B\": [(1.0, 6)]})\nr1 = choose_rational_action({\"Z\": [(1.0, 4.0)], \"A\": [(0.5, 8.0), (0.5, 0.0)]})\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == \"B\" else f\"@@CASE_FAIL:0:B|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == \"A\" else f\"@@CASE_FAIL:1:A|{r1}\")",
      "testLabels": [
        "选期望最高动作 B",
        "并列按字母序最小选 A"
      ],
      "explanation": "按负期望效用升序搭配名字升序即可优雅打破平局。"
    },
    {
      "id": "aima-ch1-c2",
      "type": "code",
      "title": "实现简化的图灵测试响应评估统计",
      "desc": "实现 <code>eval_pass_rate(verdicts)</code>：给定每轮对话裁判判定结果列表（<code>\"human\"</code> 或 <code>\"machine\"</code>），计算被误判为 <code>\"human\"</code> 的比例（保留 4 位小数）。空列表返回 <code>0.0</code>。",
      "starterCode": "def eval_pass_rate(verdicts):\n    return 0.0",
      "solution": "def eval_pass_rate(verdicts):\n    if not verdicts:\n        return 0.0\n    hits = sum(1 for v in verdicts if v == \"human\")\n    return round(hits / len(verdicts), 4)",
      "harness": "r0 = eval_pass_rate([\"human\", \"machine\", \"human\", \"human\"])\nr1 = eval_pass_rate([])\nprint(f\"@@CASE_PASS:0:{r0}\" if abs(r0 - 0.75) < 1e-6 else f\"@@CASE_FAIL:0:0.75|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == 0.0 else f\"@@CASE_FAIL:1:0.0|{r1}\")",
      "testLabels": [
        "4轮中3轮像人类 -> 0.75",
        "空输入边界 -> 0.0"
      ],
      "explanation": "统计被错判为人类交互者的比率，反映语言模仿欺骗率。"
    }
  ]
};
