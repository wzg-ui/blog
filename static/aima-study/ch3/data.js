window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch3",
  "chapterNum": "AIMA · 第 3 章",
  "title": "通过搜索进行问题求解",
  "prev": {
    "dir": "ch2",
    "label": "第 2 章 · 智能体"
  },
  "next": {
    "dir": "ch4",
    "label": "第 4 章 · 复杂环境中的搜索"
  },
  "sections": [
    {
      "id": "uninformed-vs-astar",
      "title": "无信息搜索（BFS / UCS）与启发式搜索（A*）",
      "lead": "f(n) = g(n) + h(n)：当启发函数 h(n) 满足可采纳（不高估真实代价）或一致（三角不等式）时，A* 首次弹出目标即全局最优。",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "anim-aima-astar",
          "title": "A* 优先队列展开与一致启发式最优性保证",
          "sub": "观察 S -> A/B -> G 带边权图的 g(n), h(n), f(n) 队列排序与为何推迟目标判断直到出队",
          "scenarios": [
            {
              "label": "为什么 A* 必须在出队时而非入队时判目标",
              "codeLines": [
                "S(h=4) -> G(cost=10, h=0)   # 直达但昂贵: f=10",
                "S(h=4) -> A(cost=2,  h=3)   # 绕行 A:     f=5",
                "A      -> G(cost=2,  h=0)   # 实际总代价 g=4!"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "弹出起点 S：同时把邻居 G(f=10+0=10) 和 A(f=2+3=5) 压入最小堆！注意此时虽然看到了 G，但不能直接结束！",
                  "states": [
                    {
                      "name": "Frontier 堆顶",
                      "status": "active",
                      "badge": "f=5",
                      "value": "A (g=2, h=3, f=5)",
                      "note": "G(g=10, f=10) 排在后面"
                    }
                  ]
                },
                {
                  "hl": 2,
                  "desc": "弹出 f 最小的 A(f=5)：展开邻居 G，发现更短路径 g(S->A->G) = 2 + 2 = 4 < 10，刷新 G 在队列里的 f=4！",
                  "states": [
                    {
                      "name": "松弛更新",
                      "status": "warn",
                      "badge": "f: 10 -> 4",
                      "value": "G (g=4, h=0, f=4)",
                      "note": "取代原有昂贵路径"
                    }
                  ]
                },
                {
                  "hl": 3,
                  "desc": "弹出堆顶节点正好是目标 G(f=4)：此时堆中其余路径的 f 都 >= 4，由 h 可采纳性证明不会有更优解！",
                  "states": [
                    {
                      "name": "最优路径找到",
                      "status": "ok",
                      "badge": "Optimal g=4",
                      "value": "S -> A -> G (cost=4)",
                      "note": "严禁在生成儿子节点时就提前返回"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "code",
          "name": "aima_ch3_astar.py",
          "code": "import heapq\n\ndef astar(graph, h, start, goal):\n    pq = [(h[start], 0, start, [start])]\n    best_g = {start: 0}\n    while pq:\n        f, g, u, path = heapq.heappop(pq)\n        if g > best_g.get(u, float(\"inf\")):\n            continue\n        if u == goal:\n            return g, path\n        for v, w in graph.get(u, []):\n            ng = g + w\n            if ng < best_g.get(v, float(\"inf\")):\n                best_g[v] = ng\n                heapq.heappush(pq, (ng + h[v], ng, v, path + [v]))\n    return None, []\n\ng = {\"S\": [(\"G\", 10), (\"A\", 2)], \"A\": [(\"G\", 2)], \"G\": []}\nh = {\"S\": 4, \"A\": 2, \"G\": 0}\nprint(astar(g, h, \"S\", \"G\"))",
          "expected": "(4, ['S', 'A', 'G'])"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 3 章避坑总结",
      "lead": "可采纳性与一致性破坏导致的最优性丧失。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "非可采纳启发式（高估真实代价）与过早 Goal Test",
          "body": "只要哪怕有一个节点高估了 <code>h(n) &gt; h*(n)</code>，A* 就可能错过真正最优路径！同时绝不能在往 Frontier 入队生成子节点时判定目标结束。"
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
      "id": "aima-ch3-q1",
      "type": "chooser",
      "title": "一致代价搜索（UCS）何时退化为 BFS",
      "desc": "当图搜索满足什么条件时，一致代价搜索（UCS）在展开顺序与结果上等价于广度优先搜索（BFS）？",
      "options": [
        "图是无向图",
        "所有动作步长代价完全相等（如全为 1）",
        "没有环",
        "使用深度限制"
      ],
      "answer": 1,
      "explanation": "所有步长代价相同，则路径总代价 g(n) 正比于层数 depth(n)。"
    },
    {
      "id": "aima-ch3-q2",
      "type": "chooser",
      "title": "可采纳启发式（Admissible Heuristic）定义",
      "desc": "对于启发函数 h(n) 与真实最小剩余代价 h*(n)，可采纳性要求？",
      "options": [
        "h(n) >= h*(n)",
        "0 <= h(n) <= h*(n)（绝不高估）",
        "h(n) == 0",
        "h(n) 单调递增"
      ],
      "answer": 1,
      "explanation": "不可高估才能保证队列里最有希望的最优路径不会被较差的次优解先压下去并提前出队。"
    },
    {
      "id": "aima-ch3-q3",
      "type": "chooser",
      "title": "一致（Consistent/单调）启发式三角不等式",
      "desc": "图搜索中确保每个节点只需出队展开一次即必得最优 g 值的一直性不等式是？",
      "options": [
        "h(n) <= c(n, a, n') + h(n')",
        "h(n) >= c(n, a, n') + h(n')",
        "h(n) == c(n, a, n')",
        "h(n) <= g(n)"
      ],
      "answer": 0,
      "explanation": "由 h(n) <= c(n, n') + h(n') 可立即导出沿着路径的 f(n') = g(n)+c+h(n') >= g(n)+h(n) = f(n) 单调非降。"
    },
    {
      "id": "aima-ch3-q4",
      "type": "chooser",
      "title": "A* 的空间复杂度与解决手段",
      "desc": "A* 之所以在大状态空间容易耗尽内存（O(b^d)），通常改用什么线性空间搜索算法？",
      "options": [
        "纯 BFS",
        "IDA*（迭代加深 A*，按 f 值阈值做深度受限 DFS）",
        "随机游走",
        "冒泡"
      ],
      "answer": 1,
      "explanation": "IDA* 把内存占用压缩到 O(bd) 线性空间同时保留 A* 的最优性。"
    },
    {
      "id": "aima-ch3-f1",
      "type": "fill",
      "title": "A* 评估函数公式",
      "desc": "已知当前累计代价 g(n) 与启发估计 h(n)，A* 优先级函数 f(n) = ？",
      "question": "f = ___ + h",
      "blanks": [
        "g"
      ],
      "explanation": "f(n) = g(n) + h(n) 表示经由 n 抵达目标的总代价下界估计。"
    },
    {
      "id": "aima-ch3-f2",
      "type": "fill",
      "title": "网格四方向无对角移动的经典可采纳启发式",
      "desc": "在上下左右四连通网格中，dx + dy 称为 ___ 距离（Manhattan）。",
      "question": "h = abs(x1 - x2) + abs(y1 - y2) # ___ distance",
      "blanks": [
        "Manhattan",
        "曼哈顿",
        "manhattan"
      ],
      "explanation": "曼哈顿距离是从不穿过墙的步数紧下界。"
    },
    {
      "id": "aima-ch3-f3",
      "type": "fill",
      "title": "兼顾 BFS 最优性与 DFS 线性空间的无信息算法",
      "desc": "深度限制逐步从 0,1,2... 递增的搜索算法（缩写 IDDFS）全称 Iterative Deepening ___。",
      "question": "# IDDFS = Iterative Deepening ___ Search",
      "blanks": [
        "Depth-First",
        "DFS"
      ],
      "explanation": "迭代加深深度优先搜索既有 O(bd) 空间，又在等代价图上保证最短步数。"
    },
    {
      "id": "aima-ch3-c1",
      "type": "code",
      "title": "网格带障碍物 A* 最短路径步数求解器",
      "desc": "实现 <code>astar_grid(grid, start, goal)</code>：<code>grid</code> 为二维 0/1 列表（0 可走，1 障碍），四连通步长 1，使用曼哈顿距离作启发函数，返回从 <code>start=(r,c)</code> 到 <code>goal=(r,c)</code> 的最短步数（不可达返回 <code>-1</code>）。",
      "starterCode": "import heapq\n\ndef astar_grid(grid, start, goal):\n    return -1",
      "solution": "import heapq\n\ndef astar_grid(grid, start, goal):\n    rows, cols = len(grid), len(grid[0])\n    if grid[start[0]][start[1]] == 1 or grid[goal[0]][goal[1]] == 1:\n        return -1\n    h = lambda p: abs(p[0] - goal[0]) + abs(p[1] - goal[1])\n    pq = [(h(start), 0, start)]\n    best = {start: 0}\n    while pq:\n        _, g, u = heapq.heappop(pq)\n        if g > best.get(u, 10**9):\n            continue\n        if u == goal:\n            return g\n        for dr, dc in ((-1,0),(1,0),(0,-1),(0,1)):\n            nr, nc = u[0] + dr, u[1] + dc\n            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:\n                nxt = (nr, nc)\n                if g + 1 < best.get(nxt, 10**9):\n                    best[nxt] = g + 1\n                    heapq.heappush(pq, (g + 1 + h(nxt), g + 1, nxt))\n    return -1",
      "harness": "g0 = [[0,0,0],[1,1,0],[0,0,0]]\ng1 = [[0,1],[1,0]]\nr0 = astar_grid(g0, (0,0), (2,0))\nr1 = astar_grid(g1, (0,0), (1,1))\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == 6 else f\"@@CASE_FAIL:0:6|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 == -1 else f\"@@CASE_FAIL:1:-1|{r1}\")",
      "testLabels": [
        "绕障碍U形最短路 -> 6步",
        "全堵死 -> -1"
      ],
      "explanation": "曼哈顿距离在四连通网格上既可采纳又满足一致性。"
    },
    {
      "id": "aima-ch3-c2",
      "type": "code",
      "title": "加权有向图一致代价搜索（UCS）最短路径总权",
      "desc": "实现 <code>ucs_shortest(edges, start, goal)</code>：<code>edges</code> 为字典 <code>{u: [(v, cost), ...]}</code>，返回从 <code>start</code> 到 <code>goal</code> 的最小路径总权（不可达返回 <code>None</code>）。",
      "starterCode": "import heapq\n\ndef ucs_shortest(edges, start, goal):\n    return None",
      "solution": "import heapq\n\ndef ucs_shortest(edges, start, goal):\n    pq = [(0, start)]\n    best = {start: 0}\n    while pq:\n        cost, u = heapq.heappop(pq)\n        if cost > best.get(u, float(\"inf\")):\n            continue\n        if u == goal:\n            return cost\n        for v, w in edges.get(u, []):\n            nc = cost + w\n            if nc < best.get(v, float(\"inf\")):\n                best[v] = nc\n                heapq.heappush(pq, (nc, v))\n    return None",
      "harness": "e = {\"A\": [(\"B\", 5), (\"C\", 1)], \"C\": [(\"B\", 2), (\"D\", 7)], \"B\": [(\"D\", 3)]}\nr0 = ucs_shortest(e, \"A\", \"D\")\nr1 = ucs_shortest(e, \"B\", \"A\")\nprint(f\"@@CASE_PASS:0:{r0}\" if r0 == 6 else f\"@@CASE_FAIL:0:6|{r0}\")\nprint(f\"@@CASE_PASS:1:{r1}\" if r1 is None else f\"@@CASE_FAIL:1:None|{r1}\")",
      "testLabels": [
        "A->C->B->D = 6",
        "不可达 -> None"
      ],
      "explanation": "按累加代价 g 出队保证了正权图首次到达目标必最小。"
    }
  ]
};
