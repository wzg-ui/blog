window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch6",
  "chapterNum": "AIMA · 第 6 章",
  "title": "约束满足问题（CSP）",
  "prev": {
    "dir": "ch5",
    "label": "第 5 章 · 对抗搜索与博弈"
  },
  "next": {
    "dir": "ch7",
    "label": "第 7 章 · 逻辑智能体"
  },
  "sections": [
    {
      "id": "ac3-backtrack",
      "title": "约束传播（AC-3）与回溯搜索启发式（MRV / LCV）",
      "lead": "先用 AC-3 在 O(ed^3) 内删光弧不相容值，再用 MRV（最少剩余值/最受限变量）选变量、LCV（最少约束值）选赋值。",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "anim-aima-ac3",
          "title": "AC-3 弧相容传播砍掉非法域值",
          "sub": "图着色问题中一旦确定 X = Red，如何经由队列传播收窄邻居与二跳邻居域",
          "scenarios": [
            {
              "label": "X=Red -> Y!=X -> Z!=Y",
              "codeLines": [
                "D[X]={R}, D[Y]={R,G}, D[Z]={R,G}",
                "revise(Y, X): y=R 无支持 -> 删去 R, D[Y]={G}",
                "Y 值域变窄 -> 把入弧 (Z, Y) 与 (X, Y) 放回队列",
                "revise(Z, Y): z=G 无支持 -> 删去 G, D[Z]={R}"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "假设我们刚给 X 赋值了 Red，弧队列初始化为邻居对 (Y, X)。",
                  "states": [
                    {
                      "name": "D[X] / D[Y] / D[Z]",
                      "status": "active",
                      "badge": "初始域",
                      "value": "{R} / {R,G} / {R,G}",
                      "note": "等待传播"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "检查弧 (Y, X)：如果 Y 取 R，X 只能取 R 冲突！于是从 D[Y] 删掉 R，并把 (Z, Y) 入队。",
                  "states": [
                    {
                      "name": "D[Y] 收缩",
                      "status": "warn",
                      "badge": "D[Y]={G}",
                      "value": "R 被剔除",
                      "note": "重入队邻居弧 (Z, Y)"
                    }
                  ]
                },
                {
                  "hl": 4,
                  "desc": "检查弧 (Z, Y)：由于 D[Y] 只剩 G，于是从 D[Z] 删去 G，零搜索直接唯一确定 Z = R！",
                  "states": [
                    {
                      "name": "全部传播完成",
                      "status": "ok",
                      "badge": "D={R},{G},{R}",
                      "value": "完全弧相容且已直接求解",
                      "note": "一次回溯未发生"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "code",
          "name": "aima_ch6_ac3.py",
          "code": "from collections import deque\n\ndef ac3(domains, neighbors):\n    dom = {v: list(d) for v, d in domains.items()}\n    q = deque((xi, xj) for xi in dom for xj in neighbors[xi])\n\n    def revise(xi, xj):\n        removed = False\n        new_d = []\n        for x in dom[xi]:\n            if any(x != y for y in dom[xj]):\n                new_d.append(x)\n            else:\n                removed = True\n        dom[xi] = new_d\n        return removed\n\n    while q:\n        xi, xj = q.popleft()\n        if revise(xi, xj):\n            if not dom[xi]:\n                return False, dom\n            for xk in neighbors[xi]:\n                if xk != xj:\n                    q.append((xk, xi))\n    return True, dom\n\ndoms = {\"X\": [\"R\"], \"Y\": [\"R\", \"G\"], \"Z\": [\"R\", \"G\"]}\nnbrs = {\"X\": [\"Y\"], \"Y\": [\"X\", \"Z\"], \"Z\": [\"Y\"]}\nprint(ac3(doms, nbrs))",
          "expected": "(True, {'X': ['R'], 'Y': ['G'], 'Z': ['R']})"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 6 章避坑总结",
      "lead": "MRV 与 LCV 别搞反顺序。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "记住：选变量用「最苛刻 MRV」，选取值用「最宽容 LCV」",
          "body": "先挑最快要失败的变量（MRV 尽快失败）能及早剪掉整棵子树；一旦选中变量，它的取值只需有一个能成功，所以优先尝试给后续邻居留最多退路的值（LCV）。"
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
      "id": "aima-ch6-q1",
      "type": "chooser",
      "title": "MRV 启发式选择变量原则",
      "desc": "在 CSP 回溯中，最小剩余值（MRV / Fail-First）倾向于接下来先为哪个变量赋值？",
      "options": [
        "合法取值最多的变量",
        "当前合法剩余取值最少的变量",
        "度最小的孤立变量",
        "任意首个"
      ],
      "answer": 1,
      "explanation": "如果某个变量无路可走（剩 0 或 1 个选择），马上暴露失败远胜在分支底部兜圈子。"
    },
    {
      "id": "aima-ch6-q2",
      "type": "chooser",
      "title": "为什么选值要用最少约束值 LCV",
      "desc": "确定要对某变量赋值时，LCV 策略为什么要挑「从邻居域中排除最少值」的那个取值？",
      "options": [
        "保证每个值都试一遍",
        "我们只需找到一个可行解，留给后续变量的自由度越大越可能一次成功不回溯",
        "最小冲突限制",
        "减少数组长度"
      ],
      "answer": 1,
      "explanation": "变量必须全赋满，而值只需选对一个即可！"
    },
    {
      "id": "aima-ch6-q3",
      "type": "chooser",
      "title": "AC-3 检测到空域意味什么",
      "desc": "在 AC-3 执行期间若某变量的值域变为空集，可以断定？",
      "options": [
        "存在多个解",
        "在当前固定赋值约束下绝无可行解，可立即回溯",
        "需要增大队列",
        "需要改局部搜索"
      ],
      "answer": 1,
      "explanation": "AC-3 是安全可靠的域剪枝器，空域必无解。"
    },
    {
      "id": "aima-ch6-q4",
      "type": "chooser",
      "title": "n-皇后在百万规模下的高效求解算法",
      "desc": "解决 n = 1,000,000 皇后问题几乎可在常数期望时间内收敛的 CSP 局部搜索法是？",
      "options": [
        "纯 BFS",
        "最小冲突启发式局部搜索（Min-Conflicts）",
        "带全表 AC-3",
        "IDDFS"
      ],
      "answer": 1,
      "explanation": "对非固定稀疏冲突问题，随机贪心修复冲突变量极快收敛。"
    },
    {
      "id": "aima-ch6-f1",
      "type": "fill",
      "title": "弧相容重新入队排除变量自身回边",
      "desc": "当 Xi 的值域缩小时，只需通知 Xi 除 Xj 之外的其他邻居 Xk，入队弧为？",
      "question": "for xk in neighbors[xi]:\n    if xk != xj: q.append((___, xi))",
      "blanks": [
        "xk"
      ],
      "explanation": "Xi 缩水影响了所有以 Xk 为起点的约束弧 (Xk, Xi)。"
    },
    {
      "id": "aima-ch6-f2",
      "type": "fill",
      "title": "每次赋值立刻检查未赋值邻居的简单推理",
      "desc": "只清理与当前刚赋值变量直接相连的未赋值邻居域的轻量级前向检查称作 ___ Checking。",
      "question": "# Lightweight pruning on assignment: ___ Checking",
      "blanks": [
        "Forward",
        "forward"
      ],
      "explanation": "Forward Checking 比完整 AC-3 更轻，只看一跳邻居。"
    },
    {
      "id": "aima-ch6-f3",
      "type": "fill",
      "title": "所有变量只构成无环图结构时的 CSP 复杂度",
      "desc": "当 CSP 约束图是一棵无环树时，拓扑排序 + 一次定向弧相容即可在 O(n d^2) 内求精确解，这类约束图称为 ___ CSP。",
      "question": "# Acyclic constraint graph: ___-structured CSP",
      "blanks": [
        "Tree",
        "tree"
      ],
      "explanation": "树形结构 CSP 不需要搜索回溯，线性树宽即可求精确解。"
    },
    {
      "id": "aima-ch6-c1",
      "type": "code",
      "title": "实现二元不等式 CSP 弧相容 AC-3（返回是否一致与终域）",
      "desc": "实现 <code>solve_ac3(domains, edges)</code>：<code>edges</code> 为无向不等式边列表 <code>[(u, v), ...]</code>（代表 <code>u != v</code>），执行 AC-3 返回 <code>(consistent_bool, new_domains_dict)</code>。",
      "starterCode": "from collections import deque\n\ndef solve_ac3(domains, edges):\n    return True, domains",
      "solution": "from collections import deque\n\ndef solve_ac3(domains, edges):\n    dom = {k: list(v) for k, v in domains.items()}\n    nbr = {k: set() for k in dom}\n    for u, v in edges:\n        nbr[u].add(v)\n        nbr[v].add(u)\n    q = deque((u, v) for u in dom for v in nbr[u])\n    while q:\n        xi, xj = q.popleft()\n        kept = [x for x in dom[xi] if any(x != y for y in dom[xj])]\n        if len(kept) < len(dom[xi]):\n            dom[xi] = kept\n            if not kept:\n                return False, dom\n            for xk in nbr[xi]:\n                if xk != xj:\n                    q.append((xk, xi))\n    return True, dom",
      "harness": "ok0, d0 = solve_ac3({\"A\":[1], \"B\":[1,2], \"C\":[1,2]}, [(\"A\",\"B\"),(\"B\",\"C\")])\nok1, _  = solve_ac3({\"A\":[1], \"B\":[1]}, [(\"A\",\"B\")])\nprint(f\"@@CASE_PASS:0:{ok0},{d0}\" if (ok0 and d0[\"C\"] == [1]) else f\"@@CASE_FAIL:0:C=[1]|{ok0},{d0}\")\nprint(f\"@@CASE_PASS:1:{ok1}\" if not ok1 else f\"@@CASE_FAIL:1:False|{ok1}\")",
      "testLabels": [
        "链式传播确定 C=[1]",
        "立即冲突检测 False"
      ],
      "explanation": "AC-3 通过反复收窄受影响弧的头端域发现单链传导或矛盾。"
    },
    {
      "id": "aima-ch6-c2",
      "type": "code",
      "title": "实现 MRV + 度启发式打破平局的下一变量选择器",
      "desc": "实现 <code>select_mrv(domains, neighbors, assigned)</code>：从未在 <code>assigned</code> 中的变量里选剩余域大小最小者；若有多个最小且相同，打破平局选择「与未赋值邻居连边数量最大」者；仍相同选名字字典序最小。",
      "starterCode": "def select_mrv(domains, neighbors, assigned):\n    return None",
      "solution": "def select_mrv(domains, neighbors, assigned):\n    unassigned = [v for v in domains if v not in assigned]\n    if not unassigned:\n        return None\n    def deg_unassigned(v):\n        return sum(1 for nb in neighbors.get(v, []) if nb not in assigned)\n    return min(unassigned, key=lambda v: (len(domains[v]), -deg_unassigned(v), v))",
      "harness": "dom = {\"A\": [1,2], \"B\": [1,2], \"C\": [1,2,3]}\nnbr = {\"A\": [\"B\"], \"B\": [\"A\", \"C\"], \"C\": [\"B\"]}\nr0 = select_mrv(dom, nbr, set())\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == \"B\" else f\"@@CASE_FAIL:0:B|{r0}\")",
      "testLabels": [
        "域大小均为2时度更大的 B 胜出"
      ],
      "explanation": "MRV 首选最受限变量，度启发式作为二阶打破平局规则挑选约束最多分支。"
    }
  ]
};
