window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch21",
  "chapterNum": "AIMA · 第 21 章",
  "title": "深度学习",
  "prev": {
    "dir": "ch20",
    "label": "第 20 章 · 概率模型学习"
  },
  "next": {
    "dir": "ch22",
    "label": "第 22 章 · 强化学习"
  },
  "sections": [
    {
      "id": "autograd-backprop",
      "title": "计算图自动微分：前向求值 + 反向拓扑求导",
      "lead": "反向模式（Reverse-Mode AD）一遍前向算出所有值，一遍逆拓扑把输出对所有百万参数权重梯度一次算全！",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "anim-aima-backprop",
          "title": "计算图 L = (a*b + c)^2 反向传播链式求导",
          "sub": "观察每一步如何把上游局部梯度 ∂L/∂node 乘以局部算子偏导累加回叶子梯度",
          "scenarios": [
            {
              "label": "前向计算 & 反向回流",
              "codeLines": [
                "a=2, b=3, c=1 -> u = a*b = 6, v = u+c = 7, L = v^2 = 49",
                "seed: dL/dL = 1.0;  dL/dv = 2*v = 14",
                "v=u+c: dL/du = 14*1 = 14,  dL/dc = 14*1 = 14",
                "u=a*b: dL/da = 14*b = 42,  dL/db = 14*a = 28"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "前向遍历计算中间缓存 u=6, v=7, 损失 L=49（必须缓存前向值供反向阶段导数公式使用）。",
                  "states": [
                    {
                      "name": "Forward Cache",
                      "status": "active",
                      "badge": "L=49",
                      "value": "u=6, v=7, L=49",
                      "note": "记录父子计算图依赖"
                    }
                  ]
                },
                {
                  "hl": [
                    2,
                    3
                  ],
                  "desc": "反向起始设根梯度 1.0；经过平方 ∂(v²)/∂v=14，再流过加法门均匀把梯度 14 拷贝分叉给 u 与 c。",
                  "states": [
                    {
                      "name": "dL/du, dL/dc",
                      "status": "warn",
                      "badge": "14, 14",
                      "value": "加法是梯度分发器",
                      "note": "∂(u+c)/∂u = 1"
                    }
                  ]
                },
                {
                  "hl": 4,
                  "desc": "乘法门交换相乘：a 分得对方 b*14=42，b 分得对方 a*14=28。一次反向得到全部参数梯度！",
                  "states": [
                    {
                      "name": "叶子梯度",
                      "status": "ok",
                      "badge": "Done",
                      "value": "grad_a=42, grad_b=28, grad_c=14",
                      "note": "注意多出边节点梯度需用 +="
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "code",
          "name": "aima_ch21_autograd.py",
          "code": "class Val:\n    def __init__(self, data, prev=()):\n        self.data = data\n        self.grad = 0.0\n        self._prev = prev\n        self._bw = lambda: None\n\n    def __add__(self, o):\n        o = o if isinstance(o, Val) else Val(o)\n        out = Val(self.data + o.data, (self, o))\n        def _bw():\n            self.grad += out.grad\n            o.grad += out.grad\n        out._bw = _bw\n        return out\n\n    def __mul__(self, o):\n        o = o if isinstance(o, Val) else Val(o)\n        out = Val(self.data * o.data, (self, o))\n        def _bw():\n            self.grad += o.data * out.grad\n            o.grad += self.data * out.grad\n        out._bw = _bw\n        return out\n\n    def relu(self):\n        out = Val(max(0.0, self.data), (self,))\n        def _bw():\n            self.grad += (1.0 if self.data > 0 else 0.0) * out.grad\n        out._bw = _bw\n        return out\n\n    def backward(self):\n        topo, vis = [], set()\n        def dfs(v):\n            if v not in vis:\n                vis.add(v)\n                for p in v._prev:\n                    dfs(p)\n                topo.append(v)\n        dfs(self)\n        self.grad = 1.0\n        for v in reversed(topo):\n            v._bw()\n\na, b, c = Val(2.0), Val(-3.0), Val(10.0)\nloss = ((a * b) + c).relu() # (-6 + 10) = 4\nloss.backward()\nprint(f\"loss={loss.data} da={a.grad} db={b.grad} dc={c.grad}\")",
          "expected": "loss=4.0 da=-3.0 db=2.0 dc=1.0"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 21 章避坑总结",
      "lead": "反向梯度累加漏写 += 与死 ReLU。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "反向梯度赋值必须写成 `+=` 而不是 `=`！",
          "body": "当同一个参数节点在网络里参与多条计算支路（如权重共享、残差跳跃连接 <code>x + f(x)</code>）时，<code>=</code> 会直接把其中一条路径传回的梯度覆盖丢弃！"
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
      "id": "aima-ch21-q1",
      "type": "chooser",
      "title": "残差连接（ResNet x + F(x)）缓解深层退化的梯度原理",
      "desc": "在深度网络中采用跳跃残差结构 <code>y = x + F(x)</code>，反向传播时梯度 <code>∂y/∂x = I + ∂F/∂x</code> 为什么极难消失？",
      "options": [
        "取消了非线性",
        "其中的恒等项 I 开辟了直达前层的高速梯度通道，即使 ∂F/∂x 很小梯度也不会逐层连乘归零",
        "把乘法变减法",
        "不训练 F(x)"
      ],
      "answer": 1,
      "explanation": "梯度无损沿恒等路径倒流回浅层。"
    },
    {
      "id": "aima-ch21-q2",
      "type": "chooser",
      "title": "ReLU 相比于深层全 Sigmoid 网络为何梯度更稳定",
      "desc": "Sigmoid 在输入绝对值稍大时导数趋近 0（饱和），而 ReLU 在激活区 <code>x > 0</code> 上的导数恒等于？",
      "options": [
        "x",
        "1（恒定不缩放，显著缓解连乘梯度消失）",
        "0.25",
        "e^x"
      ],
      "answer": 1,
      "explanation": "非饱和正半区导数为 1，也带来极稀疏的零化输出。"
    },
    {
      "id": "aima-ch21-q3",
      "type": "chooser",
      "title": "卷积层（CNN）核心两大归纳偏置",
      "desc": "卷积神经网络无需全连接每个像素就能泛化图像识别，仰仗哪两个结构优势？",
      "options": [
        "排序与二分",
        "局部感受野与空间平移等变性（全局权重共享）",
        "时间衰减",
        "纯随机映射"
      ],
      "answer": 1,
      "explanation": "同一个边缘检测核扫描整幅图片大大砍掉了参数数量。"
    },
    {
      "id": "aima-ch21-q4",
      "type": "chooser",
      "title": "反向传播拓扑顺序",
      "desc": "做反向模式自动微分的 <code>backward()</code> 时，节点偏导回流必须严格按照计算图什么序？",
      "options": [
        "前向计算顺序",
        "逆拓扑序（确保汇总完该节点所有下游分支梯度后才把梯度往上游父节点分发）",
        "随机顺序",
        "按字母序"
      ],
      "answer": 1,
      "explanation": "否则某个父节点会只拿着部分分支梯度就开始往回传播。"
    },
    {
      "id": "aima-ch21-f1",
      "type": "fill",
      "title": "避免多层连乘导致权重激活爆炸/消失的标准输入缩放归一化层",
      "desc": "按小批（Batch）均值方差归一化各层激活值的组件称作 ___ Normalization。",
      "question": "# Normalize layer activations per mini-batch: ___ Normalization",
      "blanks": [
        "Batch",
        "batch"
      ],
      "explanation": "BatchNorm（以及 Transformer 常用的 LayerNorm）极大稳定了深层训练。"
    },
    {
      "id": "aima-ch21-f2",
      "type": "fill",
      "title": "训练时按概率 p 随机失活部分神经元以防共适应过拟合的技术",
      "desc": "随机丢弃神经元的经典正则化手段是？",
      "question": "# Randomly zero activations with prob p during training: ___",
      "blanks": [
        "Dropout",
        "dropout"
      ],
      "explanation": "Dropout 等价于隐式训练指数多个子网络的集成均值。"
    },
    {
      "id": "aima-ch21-f3",
      "type": "fill",
      "title": "在自动微分多分支汇合节点累加梯度必须用操作符",
      "desc": "在自动微分子节点向父节点回传梯度时：",
      "question": "parent.grad ___ local_deriv * out.grad",
      "blanks": [
        "+="
      ],
      "explanation": "多条下游路径的梯度偏导在父节点处遵循多元微积分之和。"
    },
    {
      "id": "aima-ch21-c1",
      "type": "code",
      "title": "完成两层感知机单步手动前向与反向传播梯度更新",
      "desc": "给定标量单样本模型：<code>h = max(0, w1 * x + b1)</code>（ReLU），输出 <code>y_hat = w2 * h</code>，损失 <code>L = 0.5 * (y_hat - y)^2</code>。实现 <code>mlp_step_grads(x, y, w1, b1, w2)</code> 返回字典 <code>{\"L\": L, \"dw1\": ..., \"db1\": ..., \"dw2\": ...}</code>。",
      "starterCode": "def mlp_step_grads(x, y, w1, b1, w2):\n    return {}",
      "solution": "def mlp_step_grads(x, y, w1, b1, w2):\n    z = w1 * x + b1\n    h = z if z > 0.0 else 0.0\n    y_hat = w2 * h\n    L = 0.5 * ((y_hat - y) ** 2)\n    d_yhat = y_hat - y\n    dw2 = d_yhat * h\n    dh = d_yhat * w2\n    dz = dh if z > 0.0 else 0.0\n    dw1 = dz * x\n    db1 = dz\n    return {\"L\": L, \"dw1\": dw1, \"db1\": db1, \"dw2\": dw2}",
      "harness": "g0 = mlp_step_grads(2.0, 5.0, 1.0, 1.0, 2.0) # z=3,h=3,yhat=6, d_yhat=1, dw2=3, dz=2, dw1=4, db1=2\ng1 = mlp_step_grads(2.0, 5.0, -2.0, 1.0, 2.0) # z=-3 -> dead ReLU -> dw1=0, db1=0, dw2=0\nok0 = abs(g0[\"L\"]-0.5)<1e-6 and abs(g0[\"dw1\"]-4.0)<1e-6 and abs(g0[\"dw2\"]-3.0)<1e-6\nok1 = abs(g1[\"dw1\"])<1e-6 and abs(g1[\"dw2\"])<1e-6\nprint(\"@@CASE_PASS:0:act\" if ok0 else f\"@@CASE_FAIL:0:act|{g0}\")\nprint(\"@@CASE_PASS:1:dead\" if ok1 else f\"@@CASE_FAIL:1:dead|{g1}\")",
      "testLabels": [
        "激活区梯度计算准确",
        "负半区 ReLU 梯度准确归 0"
      ],
      "explanation": "手推一遍链式法则与自动微分引擎结果丝毫不差。"
    },
    {
      "id": "aima-ch21-c2",
      "type": "code",
      "title": "实现二维 3×3 卷积有效边界步长 1 算子",
      "desc": "实现 <code>conv2d_valid(img, kernel)</code>：<code>img</code> 为 <code>H×W</code> 二维数值列表，<code>kernel</code> 为 <code>k×k</code> 二维数值列表，不做 padding 步长 1 输出 <code>(H-k+1) × (W-k+1)</code> 二维卷积结果矩阵。",
      "starterCode": "def conv2d_valid(img, kernel):\n    return []",
      "solution": "def conv2d_valid(img, kernel):\n    H, W = len(img), len(img[0])\n    kh, kw = len(kernel), len(kernel[0])\n    out = []\n    for i in range(H - kh + 1):\n        row = []\n        for j in range(W - kw + 1):\n            s = 0\n            for r in range(kh):\n                for c in range(kw):\n                    s += img[i + r][j + c] * kernel[r][c]\n            row.append(s)\n        out.append(row)\n    return out",
      "harness": "im = [[1,2,3,0],[0,1,2,3],[3,0,1,2],[2,3,0,1]]\nker = [[1,0],[0,1]]\nout = conv2d_valid(im, ker)\nprint(f\"@@CASE_PASS:0:{out}\" if out == [[2,4,6],[0,2,4],[6,0,2]] else f\"@@CASE_FAIL:0:conv|{out}\")",
      "testLabels": [
        "4x4 与 2x2 核有效卷积输出 3x3"
      ],
      "explanation": "局部滑窗内积正是现代视觉网络特征图提取核心计算原语。"
    }
  ]
};
