window.COURSE_CHAPTER = {
  "lang": "python",
  "chapterKey": "aima-ch25",
  "chapterNum": "AIMA · 第 25 章",
  "title": "计算机视觉",
  "prev": {
    "dir": "ch24",
    "label": "第 24 章 · NLP 中的深度学习"
  },
  "next": {
    "dir": "ch26",
    "label": "第 26 章 · 机器人学"
  },
  "sections": [
    {
      "id": "vision-pinhole-sobel",
      "title": "针孔相机透视投影与 Sobel 边缘梯度强度",
      "lead": "针孔模型 <code>(u, v) = (f * X / Z, f * Y / Z)</code> 揭示近大远小；Sobel 用正交 X/Y 卷积核同时算出像素局部梯度幅值 √(Gx² + Gy²)。",
      "blocks": [
        {
          "type": "code",
          "name": "aima_ch25_pinhole_sobel.py",
          "code": "import math\n\ndef project_pinhole(X, Y, Z, f=500.0, cx=320.0, cy=240.0):\n    return (cx + f * X / Z, cy + f * Y / Z)\n\n# Sobel-X on a 3x3 vertical edge patch\npatch = [\n    [10, 10, 90],\n    [10, 10, 90],\n    [10, 10, 90],\n]\nsx = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]\ngx = sum(patch[r][c] * sx[r][c] for r in range(3) for c in range(3))\nprint(f\"uv={project_pinhole(2.0, -1.0, 10.0)} sobel_gx={gx}\")",
          "expected": "uv=(420.0, 190.0) sobel_gx=320"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "AIMA 第 25 章避坑总结",
      "lead": "直接差分求图像梯度被高频椒盐噪声淹没。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "边缘检测前应先做高斯平滑（或如 Sobel 内嵌 1-2-1 垂直平滑权重）",
          "body": "像素微分算子会成倍放大高频噪声；因此 Canny 边缘检测第一步永远是高斯模糊去噪，随后再用 Sobel、非极大值抑制（NMS）和双阈值滞后连接。"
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
      "id": "aima-ch25-q1",
      "type": "chooser",
      "title": "非极大值抑制（NMS）在边界检测与目标检测框中的共性作用",
      "desc": "在 Canny 边缘细化与 YOLO 目标检测预测框去重阶段都用到的 NMS 主要目的是？",
      "options": [
        "把边框变粗",
        "沿梯度/重合方向仅保留局部响应最强者，抑制周边冗余重复响应变成单像素边或唯一框",
        "旋转图像",
        "放大噪声"
      ],
      "answer": 1,
      "explanation": "目标检测基于 IoU（交并比）阈值剔除重叠低分框。"
    },
    {
      "id": "aima-ch25-q2",
      "type": "chooser",
      "title": "针孔相机透视投影丢失了三维世界哪项几何属性",
      "desc": "单个针孔相机直接把三维点 (X, Y, Z) 压到二维像平面 (u, v) 时会不可逆丢失？",
      "options": [
        "像素颜色",
        "绝对尺度深度 Z（整条光心射线上的点投影到同一像素）",
        "水平角度",
        "对比度"
      ],
      "answer": 1,
      "explanation": "恢复深度需依靠双目视差（Stereo Disparity）、运动恢复结构 SfM 或 LiDAR/深度估计模型。"
    },
    {
      "id": "aima-ch25-q3",
      "type": "chooser",
      "title": "双目立体视觉测距原理",
      "desc": "左右平行双目相机基线距为 B、焦距 f、左右像点水平视差为 d = u_L - u_R，则深度 Z 与视差 d 的关系是？",
      "options": [
        "Z 正比于 d",
        "Z = B * f / d（视差越大物体越近）",
        "Z 与 B 无关",
        "Z = d^2"
      ],
      "answer": 1,
      "explanation": "相似三角形立即推出深度与视差成反比。"
    },
    {
      "id": "aima-ch25-q4",
      "type": "chooser",
      "title": "图像分割三层次区分",
      "desc": "不仅给每个像素标出类别（人/车），还把同一类别下「第 1 个人和第 2 个人」拆开区分属于？",
      "options": [
        "语义分割",
        "实例分割（Instance Segmentation）",
        "边缘检测",
        "光流估计"
      ],
      "answer": 1,
      "explanation": "语义分割不区分同类的不同个体，实例分割则精准分离每个目标个体。"
    },
    {
      "id": "aima-ch25-f1",
      "type": "fill",
      "title": "目标检测评估两个边界框重合度的标准指标缩写",
      "desc": "Intersection over Union（交集面积除以并集面积）的三字母缩写是？",
      "question": "# Bounding box overlap ratio: ___",
      "blanks": [
        "IoU",
        "IOU"
      ],
      "explanation": "通常以 IoU >= 0.5 或 0.5:0.95 计算 mAP 精度。"
    },
    {
      "id": "aima-ch25-f2",
      "type": "fill",
      "title": "同时结合 3×3 水平/垂直微分与 1-2-1 平滑权重的常用边缘卷积核名称",
      "desc": "常用一阶图像梯度算子（___ Operator）：",
      "question": "# Edge operator combining derivative with 1-2-1 smoothing: ___",
      "blanks": [
        "Sobel",
        "sobel"
      ],
      "explanation": "Sobel 在检测垂直边缘同时对纵轴做平滑降噪。"
    },
    {
      "id": "aima-ch25-f3",
      "type": "fill",
      "title": "连续两帧图像中估算每个像素视在二维位移向量场的方法名称",
      "desc": "Optical ___（光流）常用于视频运动跟踪：",
      "question": "# Apparent pixel velocity field across video frames: Optical ___",
      "blanks": [
        "Flow",
        "flow",
        "流"
      ],
      "explanation": "光流利用亮度恒定假设解算 (u, v) 运动场。"
    },
    {
      "id": "aima-ch25-c1",
      "type": "code",
      "title": "实现二维轴对齐边界框 IoU 与贪心 NMS 抑制",
      "desc": "给定检测框列表 <code>boxes = [(x1, y1, x2, y2, score), ...]</code>，实现 <code>nms(boxes, iou_thresh=0.5)</code>：先按 <code>score</code> 降序挑选框，把与已选框交并比 <code>&gt; iou_thresh</code> 的低分框剔除，返回保留下的框原索引（按保留顺序的列表，假设输入下标 0..n-1）。",
      "starterCode": "def nms(boxes, iou_thresh=0.5):\n    return []",
      "solution": "def nms(boxes, iou_thresh=0.5):\n    def iou(a, b):\n        ix1, iy1 = max(a[0], b[0]), max(a[1], b[1])\n        ix2, iy2 = min(a[2], b[2]), min(a[3], b[3])\n        iw, ih = max(0.0, ix2 - ix1), max(0.0, iy2 - iy1)\n        inter = iw * ih\n        area_a = max(0.0, a[2] - a[0]) * max(0.0, a[3] - a[1])\n        area_b = max(0.0, b[2] - b[0]) * max(0.0, b[3] - b[1])\n        union = area_a + area_b - inter\n        return inter / union if union > 0 else 0.0\n    order = sorted(range(len(boxes)), key=lambda i: (-boxes[i][4], i))\n    keep = []\n    while order:\n        cur = order.pop(0)\n        keep.append(cur)\n        order = [i for i in order if iou(boxes[cur], boxes[i]) <= iou_thresh]\n    return keep",
      "harness": "bxs = [(0,0,10,10,0.9), (1,1,10,10,0.75), (20,20,30,30,0.8)]\nk = nms(bxs, 0.5)\nprint(f\"@@CASE_PASS:0:{k}\" if k == [0, 2] else f\"@@CASE_FAIL:0:[0, 2]|{k}\")",
      "testLabels": [
        "高重合框1被抑制，保留框0与框2"
      ],
      "explanation": "NMS 是所有 Anchor-based 与多框检测器的标准后处理步骤。"
    },
    {
      "id": "aima-ch25-c2",
      "type": "code",
      "title": "计算双目相机视差深度与重投影像素坐标",
      "desc": "实现 <code>stereo_depth_and_proj(u_l, u_r, baseline, focal, cx=0.0)</code>：给定左右图像素坐标、基线距离 <code>baseline</code>、焦距 <code>focal</code> 与主点 <code>cx</code>，计算三维点深度 <code>Z</code> 与相机坐标系横坐标 <code>X = (u_l - cx) * Z / focal</code> 返回 <code>(X, Z)</code>（若视差 <code>u_l - u_r &lt;= 0</code> 返回 <code>None</code>）。",
      "starterCode": "def stereo_depth_and_proj(u_l, u_r, baseline, focal, cx=0.0):\n    return None",
      "solution": "def stereo_depth_and_proj(u_l, u_r, baseline, focal, cx=0.0):\n    disp = u_l - u_r\n    if disp <= 0:\n        return None\n    Z = (baseline * focal) / disp\n    X = (u_l - cx) * Z / focal\n    return (X, Z)",
      "harness": "res = stereo_depth_and_proj(400.0, 350.0, 0.2, 500.0, 300.0)\n# disp=50 -> Z = 100/50 = 2.0, X = 100 * 2.0 / 500 = 0.4\nok = res is not None and abs(res[0]-0.4)<1e-6 and abs(res[1]-2.0)<1e-6\nprint(f\"@@CASE_PASS:0:{res}\" if ok else f\"@@CASE_FAIL:0:(0.4, 2.0)|{res}\")",
      "testLabels": [
        "双目视差解算 X=0.4m, Z=2.0m"
      ],
      "explanation": "三角测距原理直接应用在机器人深度感知与避障中。"
    }
  ]
};
