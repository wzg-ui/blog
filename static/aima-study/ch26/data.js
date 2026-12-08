window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch26",
  "chapterNum": "AIMA · 第 26 章",
  "title": "机器人学",
  "prev": {
    "dir": "ch25",
    "label": "第 25 章 · 计算机视觉"
  },
  "next": {
    "dir": "ch27",
    "label": "第 27 章 · 人工智能的哲学、伦理与安全"
  },
  "sections": [
    {
      "id": "kinematics-pid-rrt",
      "title": "2-DOF 机械臂正运动学与离散 PID 闭环控制",
      "lead": "相比在未知环境只用开环电机脉冲计数，PID 反馈把当前位置误差、累积稳态误差（积分 I）与变化率阻尼（微分 D）结合以抑制超调。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch26_arm_pid.py",
          "code": "import math\n\ndef fk_2link(l1, l2, theta1, theta2):\n    x = l1 * math.cos(theta1) + l2 * math.cos(theta1 + theta2)\n    y = l1 * math.sin(theta1) + l2 * math.sin(theta1 + theta2)\n    return round(x, 4), round(y, 4)\n\n# PID 单轴追踪目标 setpoint=10.0\npos, integral, prev_err = 0.0, 0.0, 0.0\nkp, ki, kd, dt = 0.6, 0.1, 0.2, 0.5\nfor _ in range(45):\n    err = 10.0 - pos\n    integral += err * dt\n    deriv = (err - prev_err) / dt\n    u = kp * err + ki * integral + kd * deriv\n    pos += 0.3 * u\n    prev_err = err\n\nprint(\"fk(90,0)=\", fk_2link(1.0, 1.0, math.pi / 2, 0.0), f\"pid_pos={pos:.2f}\")",
          "expected": "fk(90,0)= (0.0, 2.0) pid_pos=10.04"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 26 章避坑总结",
      "lead": "积分饱和（Integral Windup）与非完整约束。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "未加积分限幅导致 PID 遇到执行器卡阻时发生巨大超调（Integral Windup）",
          "body": "当机械臂暂时被卡住不动时，偏差持续积累让积分项变得天文数字般大；一旦松脱就会猛冲过头，工程实现必须对积分累加做 Clamping 截断！"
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
      "id": "aima-ch26-q1",
      "type": "chooser",
      "title": "构型空间（Configuration Space, C-Space）优势",
      "desc": "在机器人路径规划中把障碍物按机器人体积膨胀后转化为点机器人在 C-Space 中规划，好处是？",
      "options": [
        "缩小世界地图",
        "把有体积、有形状、多关节碰撞检查简化成单个点在无碰撞区域移动",
        "不需要传感器",
        "加速视觉识别"
      ],
      "answer": 1,
      "explanation": "每个关节角度/位姿合起来组成高维 C-Space 里的一个点。"
    },
    {
      "id": "aima-ch26-q2",
      "type": "chooser",
      "title": "快速随机探索树（RRT）在高维连续空间中的优势",
      "desc": "为什么 7 自由度机械臂路径规划通常选 RRT/PRM 采样规划而不是网格 A*？",
      "options": [
        "RRT 总是找最短路",
        "避免 7 维网格离散化带来的维数灾难，直接向未探索构型空间扩展分支",
        "不需要碰撞检测",
        "不用终点目标"
      ],
      "answer": 1,
      "explanation": "RRT 以 Voronoi 偏置快速覆盖自由连通分支。"
    },
    {
      "id": "aima-ch26-q3",
      "type": "chooser",
      "title": "PID 控制中 D（微分）项与 I（积分）项职责",
      "desc": "在稳定跟踪控制中，I 项消除稳态静差，而 D 项主要起到什么效果？",
      "options": [
        "增大最终偏移",
        "提前感知误差变化趋势提供阻尼，显著抑制系统超调（Overshoot）与振荡",
        "忽略噪声",
        "固定推力"
      ],
      "answer": 1,
      "explanation": "接近目标但速度太快时，负的误差变化率立刻踩下刹车。"
    },
    {
      "id": "aima-ch26-q4",
      "type": "chooser",
      "title": "非完整约束（Nonholonomic Constraint）典型例子",
      "desc": "下面哪种约束属于汽车常见的非完整约束？",
      "options": [
        "不能穿墙",
        "汽车不能像螃蟹一样瞬间横向侧移（速度方向受轮向微分约束），即使侧方停车位置本身可达",
        "最高速度限制",
        "电池电量有限"
      ],
      "answer": 1,
      "explanation": "瞬间可控速度自由度少于构型空间总维数，即不能直接沿直线横着平移停进车位。"
    },
    {
      "id": "aima-ch26-f1",
      "type": "fill",
      "title": "使用粒子滤波实时估计移动机器人全局地图位姿（绑架问题可恢复）",
      "desc": "Monte Carlo Localization 简称？",
      "question": "# Particle filter robot localization: ___",
      "blanks": [
        "MCL",
        "mcl"
      ],
      "explanation": "MCL 分布全图粒子，随着观测对称性破除迅速收敛到真实位姿。"
    },
    {
      "id": "aima-ch26-f2",
      "type": "fill",
      "title": "由末端三维坐标反推机械臂各关节旋转角度的求解问题",
      "desc": "相比从关节角算末端位置的正运动学（FK），反推关节角称作 ___ Kinematics (IK)。",
      "question": "# Target end-effector pose -> joint angles: ___ Kinematics",
      "blanks": [
        "Inverse",
        "inverse",
        "逆"
      ],
      "explanation": "IK 常存在无解、多解或奇异构型。"
    },
    {
      "id": "aima-ch26-f3",
      "type": "fill",
      "title": "机器人在未知环境同时边构建地图边估计自己当前位姿的核心算法简写",
      "desc": "Simultaneous Localization and Mapping 的四字母缩写是？",
      "question": "# Joint mapping and pose estimation: ___",
      "blanks": [
        "SLAM"
      ],
      "explanation": "SLAM 让机器人在无 GPS 环境下实现长距自主探索闭环回环校正。"
    },
    {
      "id": "aima-ch26-c1",
      "type": "code",
      "title": "实现二维机械臂解析逆运动学（IK）肘下配置求解",
      "desc": "已知两段连杆长 <code>l1, l2</code> 与目标末端点 <code>(x, y)</code>，用余弦定理 <code>cos(t2) = (x^2+y^2-l1^2-l2^2)/(2 l1 l2)</code> 实现 <code>ik_2link(l1, l2, x, y)</code> 返回肘下构型关节角弧度 <code>(theta1, theta2)</code>（<code>theta2 &gt;= 0</code>；目标超出工作空间或不可达返回 <code>None</code>）。",
      "starterCode": "import math\n\ndef ik_2link(l1, l2, x, y):\n    return None",
      "solution": "import math\n\ndef ik_2link(l1, l2, x, y):\n    d2 = x * x + y * y\n    c2 = (d2 - l1 * l1 - l2 * l2) / (2.0 * l1 * l2)\n    if c2 < -1.0 - 1e-9 or c2 > 1.0 + 1e-9:\n        return None\n    c2 = max(-1.0, min(1.0, c2))\n    t2 = math.acos(c2) # >= 0\n    k1 = l1 + l2 * math.cos(t2)\n    k2 = l2 * math.sin(t2)\n    t1 = math.atan2(y, x) - math.atan2(k2, k1)\n    return (t1, t2)",
      "harness": "ans = ik_2link(1.0, 1.0, 1.0, 1.0)\nbad = ik_2link(1.0, 1.0, 3.0, 0.0)\nok = ans is not None and abs(1.0*math.cos(ans[0]) + 1.0*math.cos(ans[0]+ans[1]) - 1.0) < 1e-5\nprint(\"@@CASE_PASS:0:ik\" if (ok and bad is None) else f\"@@CASE_FAIL:0:ik|{ans},{bad}\")",
      "testLabels": [
        "解析 IK (1,1) 验证正运动学吻合与工作空间越界拦截"
      ],
      "explanation": "三角几何解析求解保证一次得出无迭代偏差的关节构型。"
    },
    {
      "id": "aima-ch26-c2",
      "type": "code",
      "title": "实现确定性 RRT 单步最近邻拓展算子",
      "desc": "给定当前 RRT 树节点列表 <code>nodes = [(x, y), ...]</code>、随机采样目标点 <code>q_rand = (rx, ry)</code>、最大步长 <code>step_size</code> 与圆形障碍列表 <code>obstacles = [(ox, oy, rad), ...]</code>，实现 <code>rrt_extend(nodes, q_rand, step_size, obstacles)</code>：找最近树节点并朝 <code>q_rand</code> 最多走 <code>step_size</code> 得到 <code>q_new</code>；如果 <code>q_new</code> 与任意障碍物距离 <code>&lt;= rad</code> 返回 <code>None</code>，否则返回 <code>q_new</code>。",
      "starterCode": "import math\n\ndef rrt_extend(nodes, q_rand, step_size, obstacles):\n    return None",
      "solution": "import math\n\ndef rrt_extend(nodes, q_rand, step_size, obstacles):\n    near = min(nodes, key=lambda p: (p[0]-q_rand[0])**2 + (p[1]-q_rand[1])**2)\n    dx, dy = q_rand[0] - near[0], q_rand[1] - near[1]\n    dist = math.hypot(dx, dy)\n    if dist <= step_size:\n        q_new = (float(q_rand[0]), float(q_rand[1]))\n    else:\n        q_new = (near[0] + step_size * dx / dist, near[1] + step_size * dy / dist)\n    for ox, oy, rad in obstacles:\n        if math.hypot(q_new[0] - ox, q_new[1] - oy) <= rad:\n            return None\n    return q_new",
      "harness": "p0 = rrt_extend([(0.0,0.0)], (3.0, 4.0), 1.0, [(10.0, 10.0, 1.0)])\np1 = rrt_extend([(0.0,0.0)], (1.0, 0.0), 1.0, [(1.0, 0.0, 0.5)])\nok0 = p0 is not None and abs(p0[0]-0.6)<1e-6 and abs(p0[1]-0.8)<1e-6\nprint(f\"@@CASE_PASS:0:{p0}\" if (ok0 and p1 is None) else f\"@@CASE_FAIL:0:(0.6,0.8)/None|{p0},{p1}\")",
      "testLabels": [
        "自由步进得 (0.6, 0.8) 与碰撞障碍拦截"
      ],
      "explanation": "Steer 截断步长搭配自由构型碰撞检测是 RRT 树生长的核心单元。"
    }
  ]
};
