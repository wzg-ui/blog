window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch2",
  "chapterNum": "AIMA · 第 2 章",
  "title": "智能体",
  "prev": {
    "dir": "ch1",
    "label": "第 1 章 · 人工智能绪论"
  },
  "next": {
    "dir": "ch3",
    "label": "第 3 章 · 通过搜索进行问题求解"
  },
  "sections": [
    {
      "id": "peas-agent-types",
      "title": "PEAS 描述、环境维度与四类智能体程序",
      "lead": "当环境不再完全可观测时，简单反射智能体会陷入无限振荡死循环；必须升级为维护内部状态的「基于模型的智能体」。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "智能体类型",
            "核心状态与决策依据",
            "应对复杂环境能力"
          ],
          "rows": [
            [
              "简单反射（Simple Reflex）",
              "仅看当前感知 <code>percept -> action</code>",
              "只能胜任完全可观测马尔可夫环境"
            ],
            [
              "基于模型（Model-Based）",
              "维护内部状态 <code>state</code> + 转移/观测模型",
              "可处理部分可观测环境（避免原地踏步）"
            ],
            [
              "基于目标（Goal-Based）",
              "结合未来动作序列预测与目标判定",
              "灵活支持目标变更与搜索规划"
            ],
            [
              "基于效用（Utility-Based）",
              "把多目标/风险偏好映射为连续实数效用",
              "能在不确定冲突目标间做理性权衡"
            ]
          ]
        },
        {
          "type": "code",
          "name": "aima_ch2_agents.py",
          "code": "def reflex_vacuum(loc, status):\n    if status == \"Dirty\":\n        return \"Suck\"\n    return \"Right\" if loc == \"A\" else \"Left\"\n\nclass ModelBasedVacuum:\n    def __init__(self):\n        self.model = {\"A\": None, \"B\": None}\n\n    def act(self, loc, status):\n        self.model[loc] = status\n        if status == \"Dirty\":\n            return \"Suck\"\n        if self.model[\"A\"] == \"Clean\" and self.model[\"B\"] == \"Clean\":\n            return \"NoOp\"\n        return \"Right\" if loc == \"A\" else \"Left\"\n\nag = ModelBasedVacuum()\nprint(\"reflex:\", [reflex_vacuum(\"A\", \"Clean\"), reflex_vacuum(\"B\", \"Clean\")])\nprint(\"model:\", [ag.act(\"A\", \"Dirty\"), ag.act(\"A\", \"Clean\"), ag.act(\"B\", \"Clean\")])",
          "expected": "reflex: ['Right', 'Left']\nmodel: ['Suck', 'Right', 'NoOp']"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 2 章避坑总结",
      "lead": "性能度量设计与部分可观测死循环。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "错误设计性能度量诱导智能体「刷分」（Reward Hacking 前身）",
          "body": "若给吸尘器按「每吸一次灰尘给 +10 分」而不是「每小时干净格子数给 +1 分」，智能体就会学会把灰尘倒回地板再吸一遍！"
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
      "id": "aima-ch2-q1",
      "type": "chooser",
      "title": "PEAS 中字母 S 代表",
      "desc": "在 PEAS 任务环境框架中，Performance, Environment, Actuators, ___ 的 S 指的是？",
      "options": [
        "Software（软件）",
        "Sensors（传感器）",
        "State（状态）",
        "Search（搜索）"
      ],
      "answer": 1,
      "explanation": "PEAS = Performance measure, Environment, Actuators, Sensors。"
    },
    {
      "id": "aima-ch2-q2",
      "type": "chooser",
      "title": "部分可观测下简单反射的致命缺点",
      "desc": "当吸尘器只能看到脚下这格是否脏而看不到另一格时，简单反射智能体在两格都干净后会怎样？",
      "options": [
        "自动休眠",
        "在 A 与 B 之间永久左右空转耗电",
        "报错退出",
        "随机飞行"
      ],
      "answer": 1,
      "explanation": "无法记住另一格已经清扫干净，只能依靠当前感知在两格间无限来回。"
    },
    {
      "id": "aima-ch2-q3",
      "type": "chooser",
      "title": "国际象棋任务环境属性",
      "desc": "两台对弈程序之间的标准无钟表离散棋盘象棋属于哪组属性？",
      "options": [
        "部分可观测、随机、连续",
        "完全可观测、确定性、回合制、离散、多智能体（竞争）",
        "半动态、单智能体",
        "已知未知随机"
      ],
      "answer": 1,
      "explanation": "棋盘全局信息无隐瞒，走子后果完全确定，棋盘与步数皆离散。"
    },
    {
      "id": "aima-ch2-q4",
      "type": "chooser",
      "title": "哪类智能体能权衡「最快 vs 最安全」冲突目标",
      "desc": "在概率不确定环境下需要在安全与速度间做权衡取舍，必须采用？",
      "options": [
        "查表驱动",
        "简单反射",
        "基于效用（Utility-Based）智能体",
        "只含 goal 测试"
      ],
      "answer": 2,
      "explanation": "效用函数将不同状态映射为实数标量，才能计算并权衡期望效用。"
    },
    {
      "id": "aima-ch2-f1",
      "type": "fill",
      "title": "与环境交互的感知输入与动作输出循环",
      "desc": "智能体通过传感器获得 ___，通过执行器产生动作。",
      "question": "# Agent maps ___ history to Action",
      "blanks": [
        "percept",
        "Percept",
        "感知"
      ],
      "explanation": "Agent 函数将感知序列映射为动作。"
    },
    {
      "id": "aima-ch2-f2",
      "type": "fill",
      "title": "如果智能体思考时环境状态不会自行变化，环境称为",
      "desc": "相对动态环境（Dynamic），智能体决策期间环境静止不变称为 ___ 环境。",
      "question": "# Environment unchanged while deliberating: ___",
      "blanks": [
        "static",
        "Static",
        "静态"
      ],
      "explanation": "如字谜游戏是静态的，自动驾驶则是动态的。"
    },
    {
      "id": "aima-ch2-f3",
      "type": "fill",
      "title": "通过自己经验改进性能度量的通用智能体部件",
      "desc": "使任意四类智能体能在未知环境中自我进化的核心组件是 Learning ___。",
      "question": "# Component improving performance over time: Learning ___",
      "blanks": [
        "Element",
        "element"
      ],
      "explanation": "AIMA 学习智能体由性能组件、评判者、学习组件（Learning Element）与问题生成器构成。"
    },
    {
      "id": "aima-ch2-c1",
      "type": "code",
      "title": "实现两格世界基于模型的吸尘器模拟",
      "desc": "实现 <code>run_model_vacuum(room_dirty, start)</code>：<code>room_dirty</code> 如 <code>{\"A\": True, \"B\": True}</code>，模拟模型吸尘器从 <code>start</code> 出发运行至发出 <code>\"NoOp\"</code>（最多 10 步），返回执行动作列表（不包含最后的 <code>\"NoOp\"</code>）。",
      "starterCode": "def run_model_vacuum(room_dirty, start):\n    return []",
      "solution": "def run_model_vacuum(room_dirty, start):\n    world = dict(room_dirty)\n    seen = {\"A\": None, \"B\": None}\n    loc = start\n    actions = []\n    for _ in range(10):\n        dirty = world[loc]\n        seen[loc] = dirty\n        if dirty:\n            world[loc] = False\n            seen[loc] = False\n            actions.append(\"Suck\")\n        elif seen[\"A\"] is False and seen[\"B\"] is False:\n            break\n        else:\n            nxt = \"B\" if loc == \"A\" else \"A\"\n            actions.append(\"Right\" if loc == \"A\" else \"Left\")\n            loc = nxt\n    return actions",
      "harness": "a0 = run_model_vacuum({\"A\": True, \"B\": False}, \"A\")\na1 = run_model_vacuum({\"A\": False, \"B\": True}, \"A\")\nprint(f\"@@CASE_PASS:0:{a0}\" if a0 == [\"Suck\", \"Right\"] else f\"@@CASE_FAIL:0:['Suck', 'Right']|{a0}\")\nprint(f\"@@CASE_PASS:1:{a1}\" if a1 == [\"Right\", \"Suck\"] else f\"@@CASE_FAIL:1:['Right', 'Suck']|{a1}\")",
      "testLabels": [
        "A脏B净从A起 -> Suck, Right 后停机",
        "A净B脏从A起 -> Right, Suck 后停机"
      ],
      "explanation": "模型状态记录已确认两间均干净后即可提前停机省电。"
    },
    {
      "id": "aima-ch2-c2",
      "type": "code",
      "title": "实现基于性能度量的环境打分模拟",
      "desc": "给定按时间步记录房间干净状态序列 <code>history</code>（每步格式为 <code>(a_clean_bool, b_clean_bool, moved_bool)</code>）：每有一格保持干净 <code>+1</code> 分，每移动一次扣 <code>0.5</code> 分（惩罚无效空跑）。实现 <code>score_vacuum(history)</code> 返回总分。",
      "starterCode": "def score_vacuum(history):\n    return 0.0",
      "solution": "def score_vacuum(history):\n    total = 0.0\n    for a_ok, b_ok, moved in history:\n        total += (1.0 if a_ok else 0.0) + (1.0 if b_ok else 0.0)\n        if moved:\n            total -= 0.5\n    return total",
      "harness": "s0 = score_vacuum([(True, False, True), (True, True, False)])\ns1 = score_vacuum([])\nprint(f\"@@CASE_PASS:0:{s0}\" if abs(s0 - 2.5) < 1e-9 else f\"@@CASE_FAIL:0:2.5|{s0}\")\nprint(f\"@@CASE_PASS:1:{s1}\" if s1 == 0.0 else f\"@@CASE_FAIL:1:0.0|{s1}\")",
      "testLabels": [
        "两步得分 -> 2.5",
        "空历史 -> 0.0"
      ],
      "explanation": "性能度量惩罚多余移动同时奖励干净状态持续时间，防止简单反射空转拿高分。"
    }
  ]
};
