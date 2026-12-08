---
title: "Multi-Agent Collaboration Routing（一）：原题精读与问题建模"
date: 2026-12-08T22:15:00+08:00
draft: false
series: ["multi-agent-collaboration-routing"]
description: "先贴五张原题截图，再逐段英汉对照把整道题读通，最后提取关键约束、样例推演与数学本质。"
---

这是一个最优化问题，也是今晚 PIEMM 在 CF 看到的一个题目,个人认为非常非常好，对 PIEMM 这种喜欢算法优化和数学建模的人来说，虽然 PIEMM 数学，英语，编程都一般，但读完这英文题目和数学公式， PIEMM 还是想说这题出的太好了，**前沿，迎合，克制，爽快，耐嚼**，于是打算开一个专题来认真研究一下这个问题。

这是 **Multi-Agent Collaboration Routing** 专题的第一篇，主要是三部分。

1. **五张原题截图一次贴齐**，留底原汁原味的官方题面；
2. **逐段英汉对照**，把整篇英文原文一字不漏地读通译透；
3. **提取关键信息**，把长题面压缩成核心速查表、审题坑点、两道样例手算、背后的数学结构，以及后面 6 篇的路线图。

---

## 一、原题截图（全 5 页）

![原题截图 1：Background & Problem description](macr-statement-1.jpg)

![原题截图 2：Input](macr-statement-2.jpg)

![原题截图 3：Output & Scoring](macr-statement-3.jpg)

![原题截图 4：Examples](macr-statement-4.png)

![原题截图 5：Note](macr-statement-5.jpg)

---

## 二、英文原题与逐段中文翻译

**A. Multi-Agent Collaboration Routing**  
time limit per test: 5 seconds  
memory limit per test: 256 megabytes

> **A. 多智能体协作路由**  
> 单测试点时间限制：5 秒  
> 单测试点内存限制：256 MB

**This is an optimization problem.** Any valid execution order is accepted; approximate solutions are expected, and no proof of optimality is required.

> **这是一道最优化问题。** 任何合法的执行顺序都会被接受；预期提交近似解，无需证明最优性。

### 1. Background & Problem description

**Background.**  
**openJiuwen** is a large language model (LLM) agent platform that can combine several specialized agents, such as planners, retrievers, coders, reasoners, reviewers, and judges. For one user request, the platform must execute every available agent exactly once. Different execution orders change the information flow, token cost, collaboration gain, and risk. Your task is to choose an execution order that maximizes the score while satisfying all constraints.

> **背景。**  
> **openJiuwen** 是一个大语言模型（LLM）智能体平台，能够组合多个专用智能体（如规划器、检索器、编码器、推理器、审阅器和评判器）。对于单次用户请求，平台必须将所有可用智能体**恰好执行一次**。不同的执行顺序会改变信息流、token 开销、协作收益以及风险。你的任务是在满足所有约束条件的前提下，选择一个使总得分最大化的执行顺序。

**Problem description.**  
There are \(N\) agents, indexed from \(1\) to \(N\). For each agent \(i\), the input gives its capability score \(Q_i\), output length \(O_i\), input-token price \(p_i^{\mathrm{in}}\), and output-token price \(p_i^{\mathrm{out}}\).

> **题目描述。**  
> 共有 \(N\) 个智能体，编号为 \(1\) 到 \(N\)。对于每个智能体 \(i\)，输入会给出其能力分 \(Q_i\)、输出长度 \(O_i\)、输入 token 单价 \(p_i^{\mathrm{in}}\) 以及输出 token 单价 \(p_i^{\mathrm{out}}\)。

An **execution order** is a permutation \(\pi = (\pi_1, \pi_2, \dots, \pi_N)\), where \(\pi_k\) is the agent executed at position \(k\). Let \(\mathrm{pos}(i)\) denote the unique position of agent \(i\) in this permutation.

> 一个**执行顺序**是一个排列 \(\pi = (\pi_1, \pi_2, \dots, \pi_N)\)，其中 \(\pi_k\) 表示在第 \(k\) 个位置执行的智能体。记 \(\mathrm{pos}(i)\) 为智能体 \(i\) 在该排列中的唯一位置。

For each ordered pair of distinct agents \((i, j)\), \(S_{i,j}\) is the collaboration gain and \(R_{i,j}\) is the error-propagation risk when agent \(j\) is executed **immediately after** agent \(i\). Only consecutive agents in \(\pi\) contribute these values.

> 对于任意一对有序且不同的智能体 \((i, j)\)，当智能体 \(j\) **紧接在**智能体 \(i\) 之后执行时，\(S_{i,j}\) 表示协作收益，\(R_{i,j}\) 表示错误传播风险。排列 \(\pi\) 中只有**相邻**的智能体才会贡献这两个值。

The execution order is evaluated as follows.

- **Token propagation.** The original request contains \(L_0\) tokens. The agent at position \(k\) receives the original request and the outputs of all earlier agents, so

$$T_k = L_0 + \sum_{h=1}^{k-1} O_{\pi_h}.$$

> 执行顺序按如下规则评估：
>
> - **Token 传播**：原始请求包含 \(L_0\) 个 token。位于位置 \(k\) 的智能体会接收原始请求以及此前所有智能体的输出，因此其输入 token 数为 \(T_k = L_0 + \sum_{h=1}^{k-1} O_{\pi_h}\)。

- **Token cost.** Executing agent \(\pi_k\) costs

$$\mathrm{Cost}_k = p_{\pi_k}^{\mathrm{in}} T_k + p_{\pi_k}^{\mathrm{out}} O_{\pi_k}.$$

  The total token cost is \(\mathrm{Cost} = \sum_{k=1}^{N} \mathrm{Cost}_k\).

> - **Token 开销**：执行智能体 \(\pi_k\) 的开销为 \(\mathrm{Cost}_k = p_{\pi_k}^{\mathrm{in}} T_k + p_{\pi_k}^{\mathrm{out}} O_{\pi_k}\)。总 token 开销为 \(\mathrm{Cost} = \sum_{k=1}^{N} \mathrm{Cost}_k\)。

- **Precedence constraints.** Each given constraint \(u \to v\) requires \(\mathrm{pos}(u) < \mathrm{pos}(v)\).
- **Position intervals.** Every agent \(i\) has an allowed interval \([l_i, r_i]\) and must satisfy \(l_i \le \mathrm{pos}(i) \le r_i\).
- **Token-cost budget.** A valid execution order must satisfy \(\mathrm{Cost} \le B\).

> - **先后依赖约束**：每条给定的约束 \(u \to v\) 要求 \(\mathrm{pos}(u) < \mathrm{pos}(v)\)。
> - **位置区间约束**：每个智能体 \(i\) 都有一个允许的位置区间 \([l_i, r_i]\)，必须满足 \(l_i \le \mathrm{pos}(i) \le r_i\)。
> - **Token 开销预算**：合法的执行顺序必须满足 \(\mathrm{Cost} \le B\)。

Every agent must appear exactly once. An output that violates the permutation, precedence, position-interval, or budget requirement is invalid.

> 每个智能体必须恰好出现一次。任何违反排列要求、先后依赖、位置区间或预算限制的输出均视为**非法**。

### 2. Input

The input contains one problem instance.

> 输入包含单个测试实例。

The first line contains three integers \(N\), \(L_0\), and \(B\) (\(1 \le N \le 500\), \(1 \le L_0 \le 200000\), \(1 \le B \le 10^{15}\)): the number of agents, the original request length, and the token-cost budget.

> 第一行包含三个整数 \(N\)、\(L_0\) 和 \(B\)（\(1 \le N \le 500\)，\(1 \le L_0 \le 200000\)，\(1 \le B \le 10^{15}\)），分别表示智能体数量、原始请求长度以及 token 开销预算。

The next \(N\) lines describe agents \(1, 2, \dots, N\). The \(i\)-th line contains \(Q_i\), \(O_i\), \(p_i^{\mathrm{in}}\), and \(p_i^{\mathrm{out}}\):

- \(Q_i\) is a real number (\(0 \le Q_i \le 100\)), the capability score;
- \(O_i\) is an integer (\(0 \le O_i \le 50000\)), the output length;
- \(p_i^{\mathrm{in}}\) is an integer (\(1 \le p_i^{\mathrm{in}} \le 10000\)), the cost per input token;
- \(p_i^{\mathrm{out}}\) is an integer (\(1 \le p_i^{\mathrm{out}} \le 10000\)), the cost per output token.

> 接下来 \(N\) 行描述智能体 \(1, 2, \dots, N\)。第 \(i\) 行包含 \(Q_i\)、\(O_i\)、\(p_i^{\mathrm{in}}\) 和 \(p_i^{\mathrm{out}}\)：
>
> - \(Q_i\) 为实数（\(0 \le Q_i \le 100\)），表示能力分；
> - \(O_i\) 为整数（\(0 \le O_i \le 50000\)），表示输出长度；
> - \(p_i^{\mathrm{in}}\) 为整数（\(1 \le p_i^{\mathrm{in}} \le 10000\)），表示每个输入 token 的单价；
> - \(p_i^{\mathrm{out}}\) 为整数（\(1 \le p_i^{\mathrm{out}} \le 10000\)），表示每个输出 token 的单价。

The next \(N\) lines contain the collaboration matrix \(S\). The \(i\)-th line contains \(S_{i,1}, S_{i,2}, \dots, S_{i,N}\) (\(0 \le S_{i,j} \le 100\)). It is guaranteed that \(S_{i,i} = 0\).

> 接下来 \(N\) 行给出协作矩阵 \(S\)。第 \(i\) 行包含 \(S_{i,1}, S_{i,2}, \dots, S_{i,N}\)（\(0 \le S_{i,j} \le 100\)）。保证 \(S_{i,i} = 0\)。

The next \(N\) lines contain the risk matrix \(R\). The \(i\)-th line contains \(R_{i,1}, R_{i,2}, \dots, R_{i,N}\) (\(0 \le R_{i,j} \le 1\)). It is guaranteed that \(R_{i,i} = 0\). Both matrices are directed and need not be symmetric.

> 接下来 \(N\) 行给出风险矩阵 \(R\)。第 \(i\) 行包含 \(R_{i,1}, R_{i,2}, \dots, R_{i,N}\)（\(0 \le R_{i,j} \le 1\)）。保证 \(R_{i,i} = 0\)。两个矩阵均为有向矩阵，不一定对称。

Every real number in the input, including every \(Q_i\), \(S_{i,j}\), and \(R_{i,j}\), follows this exact format:

- one to three digits before an optional decimal point;
- if the decimal point is present, one to three digits after it.

There is no leading sign or exponent. Thus `0`, `12.5`, and `100.000` are valid tokens, while `.5`, `5.`, `+5`, `1e-3`, `NaN`, and `inf` are not. The numerical value must also lie in its stated range.

> 输入中的每一个实数（包括所有 \(Q_i\)、\(S_{i,j}\) 和 \(R_{i,j}\)）都严格遵循以下格式：
>
> - 可选的小数点前有 \(1\) 到 \(3\) 位数字；
> - 如果存在小数点，小数点后有 \(1\) 到 \(3\) 位数字。
>
> 不包含前导正负号或科学计数法指数。因此 `0`、`12.5` 和 `100.000` 是合法记号，而 `.5`、`5.`、`+5`、`1e-3`、`NaN` 和 `inf` 不是。数值本身也必然位于声明的取值范围内。

The next line contains an integer \(M\) (\(0 \le M \le 5000\)), the number of precedence constraints. Each of the next \(M\) lines contains two integers \(u\) and \(v\) (\(1 \le u, v \le N\), \(u \ne v\)), representing the constraint \(u \to v\): agent \(u\) must execute before agent \(v\). The precedence graph is acyclic, and all directed edges are distinct.

> 下一行包含一个整数 \(M\)（\(0 \le M \le 5000\)），表示先后依赖约束的数量。接下来 \(M\) 行，每行包含两个整数 \(u\) 和 \(v\)（\(1 \le u, v \le N\)，\(u \ne v\)），表示约束 \(u \to v\)：智能体 \(u\) 必须在智能体 \(v\) 之前执行。保证依赖图无环（DAG），且所有有向边互不相同。

The final \(N\) lines contain the position intervals. The \(i\)-th line contains two integers \(l_i\) and \(r_i\) (\(1 \le l_i \le r_i \le N\)), meaning that agent \(i\) must execute at a position in \([l_i, r_i]\).

> 最后 \(N\) 行给出位置区间。第 \(i\) 行包含两个整数 \(l_i\) 和 \(r_i\)（\(1 \le l_i \le r_i \le N\)），表示智能体 \(i\) 必须在区间 \([l_i, r_i]\) 内的位置执行。

Input tokens are separated by ASCII whitespace (spaces, tabs, or line breaks); parsers must not rely on the displayed line breaks. At the maximum size the two matrices contain \(500000\) real-valued entries, so buffered input is recommended. It is guaranteed that at least one execution order satisfies all precedence constraints, all position intervals, and the token-cost budget.

> 输入中的各个记号由 ASCII 空白字符（空格、制表符或换行符）分隔；解析程序不应依赖题面展示的换行方式。在最大数据规模下，两个矩阵共包含 \(500000\) 个实数条目，因此建议使用带缓冲的快速输入。题目保证至少存在一个满足所有先后依赖约束、所有位置区间约束以及 token 开销预算的执行顺序。

### 3. Output

Print exactly \(N\) conventional decimal integers \(\pi_1, \pi_2, \dots, \pi_N\), separated by spaces or line breaks, where \(\pi_k\) is the agent executed at position \(k\). Every integer from \(1\) to \(N\) must appear exactly once, and the resulting execution order must satisfy every constraint from the statement.

> 输出恰好 \(N\) 个常规十进制整数 \(\pi_1, \pi_2, \dots, \pi_N\)，以空格或换行符分隔，其中 \(\pi_k\) 表示在位置 \(k\) 执行的智能体编号。\(1\) 到 \(N\) 中的每个整数必须恰好出现一次，且所构成的执行顺序必须满足题面中的所有约束。

Leading zeros are permitted, but each identifier token must contain at most \(10\) digits and no sign. Output tokens may be separated by ASCII whitespace (spaces, tabs, or line breaks). Do not print the score or any other information.

> 允许前导零，但每个编号记号最多包含 \(10\) 位数字且不能带符号。输出记号之间可用任意 ASCII 空白字符（空格、制表符或换行符）分隔。不要输出分数或其他任何额外信息。

Your goal is to output a valid execution order with as large a score as possible. The problem materials include the source file `files/local_scorer.cpp`. For example, on a Unix-like system, compile it with `g++ -O2 -std=c++17 files/local_scorer.cpp -o local_scorer`, then run it as `./local_scorer INSTANCE OUTPUT`. Your output does not have to match the sample output or a jury solution.

> 你的目标是输出一个得分尽可能高的合法执行顺序。题目附件中包含源码文件 `files/local_scorer.cpp`。例如在类 Unix 系统下，可使用 `g++ -O2 -std=c++17 files/local_scorer.cpp -o local_scorer` 编译，然后运行 `./local_scorer INSTANCE OUTPUT`。你的输出无需与样例输出或官方参考解一致。

### 4. Scoring

For a valid execution order \(\pi\), define

- \(Q = \sum_{i=1}^{N} Q_i\);
- \(G = \sum_{k=1}^{N-1} S_{\pi_k, \pi_{k+1}}\);
- \(E = \sum_{k=1}^{N-1} R_{\pi_k, \pi_{k+1}}\);
- \(\mathrm{Cost} = \sum_{k=1}^{N} \left(p_{\pi_k}^{\mathrm{in}} T_k + p_{\pi_k}^{\mathrm{out}} O_{\pi_k}\right)\).

Only consecutive pairs contribute to \(G\) and \(E\). Because every agent appears exactly once, \(Q\) is constant; the order affects \(G\), \(E\), and \(\mathrm{Cost}\). Let

$$U = Q + 100(N - 1).$$

> 对于一个合法的执行顺序 \(\pi\)，定义总能力分 \(Q = \sum_{i=1}^{N} Q_i\)、总协作收益 \(G = \sum_{k=1}^{N-1} S_{\pi_k, \pi_{k+1}}\)、总错误传播风险 \(E = \sum_{k=1}^{N-1} R_{\pi_k, \pi_{k+1}}\) 以及总开销 \(\mathrm{Cost} = \sum_{k=1}^{N} \left(p_{\pi_k}^{\mathrm{in}} T_k + p_{\pi_k}^{\mathrm{out}} O_{\pi_k}\right)\)。只有相邻的智能体对会对 \(G\) 和 \(E\) 产生贡献。由于每个智能体都恰好出现一次，\(Q\) 是常数；执行顺序会影响 \(G\)、\(E\) 和 \(\mathrm{Cost}\)。令 \(U = Q + 100(N - 1)\)。

Since every collaboration gain is at most \(100\), \(U\) is an upper bound on \(Q + G\). If \(U > 0\), the test contributes

$$\mathrm{Points} = 100 \cdot \frac{Q + G}{U} e^{-\mathrm{Cost}/B} e^{-0.002E}.$$

> 由于每次协作收益最大为 \(100\)，\(U\) 是 \(Q + G\) 的上界。若 \(U > 0\)，该测试点贡献的得分为 \(\mathrm{Points} = 100 \cdot \frac{Q + G}{U} e^{-\mathrm{Cost}/B} e^{-0.002E}\)。

Thus every valid output receives a score in \([0, 100]\), computed directly from the instance and the submitted order, not normalized against a jury solution. If \(U = 0\) (equivalently, \(N = 1\) and \(Q_1 = 0\)), the quality factor is defined to be \(1\). An order with \(\mathrm{Cost} = B\) receives a cost factor of \(e^{-1}\) rather than zero.

> 因此，每个合法输出都会获得 \([0, 100]\) 范围内的分数，该分数直接由测试实例和提交的执行顺序计算得出，不相对于官方解做归一化。若 \(U = 0\)（等价于 \(N = 1\) 且 \(Q_1 = 0\)），则质量因子定义为 \(1\)。当 \(\mathrm{Cost} = B\) 时，开销因子为 \(e^{-1}\) 而非 \(0\)。

The cumulative risk \(E\) grows with the route length; on the largest tests, the risk factor can be as small as \(e^{-0.002 \cdot 499} \approx e^{-1}\), so risk can be comparable to collaboration gain and token cost. The final tests include controlled families in which each of these three order-dependent terms matters. An invalid output, including an order with \(\mathrm{Cost} > B\), receives \(0\) points for that test. Per-test points are recorded to ten digits after the decimal point.

> 累积风险 \(E\) 会随着路径长度增长；在最大规模的测试点上，风险因子最低可降至 \(e^{-0.002 \cdot 499} \approx e^{-1}\)，因此风险项的影响量级与协作收益和 token 开销相当。终测数据包含受控测试族，使得这三个与顺序相关的项各自都能起到关键作用。非法输出（包括 \(\mathrm{Cost} > B\) 的顺序）在该测试点得 \(0\) 分。单测试点得分记录至小数点后 \(10\) 位。

Each test is judged independently. An invalid output, time-limit exceeded, runtime error, or memory-limit exceeded on one test contributes \(0\) for that test; judging continues on the remaining tests. The contestant's total score is the sum of the per-test points over the tests used by the contest phase. The preliminary testset contains \(25\) tests and the final testset contains \(100\) tests. Every preliminary test has exactly four final siblings with the same agent count and generator family but fresh, disjoint seeds. The final testset therefore preserves the preliminary scenario weights and size distribution. Only the last submission with a positive score (\(> 0\) points) is used for system testing; all other submissions are ignored. Submission selection, tie-breaking, and rejudging otherwise follow the contest announcement and host configuration.

> 每个测试点独立评测。某个测试点上的非法输出、超时（TLE）、运行错误（RE）或超内存（MLE）仅使该测试点得 \(0\) 分，其余测试点将继续评测。选手总分为当前比赛阶段所用全部测试点的得分之和。预测试集包含 \(25\) 个测试点，终测试集包含 \(100\) 个测试点。每个预测试点都恰好对应 \(4\) 个同属终测试集的“兄弟测试点”，它们具有相同的智能体数量和生成器家族，但采用全新且互不重合的随机种子。因此，终测试集保持了与预测试集一致的场景权重与规模分布。系统测试仅评测最后一次获得正分（\(> 0\) 分）的提交，其余提交将被忽略。提交选择、同分排名与重测规则其余部分均遵循比赛公告和评测平台配置。

### 5. Examples & Note

**Example 1 — input**

```text
4 10 150
20.0 4 1 2
18.0 2 3 1
25.0 6 2 1
15.0 1 1 1
0 3 15 2
8 0 7 1
4 5 0 12
1 1 1 0
0 0.08 0.04 0.10
0.03 0 0.06 0.09
0.07 0.05 0 0.02
0.10 0.10 0.10 0
2
1 3
3 4
1 3
1 2
2 3
4 4
```

**Example 1 — output**

```text
2 1 3 4
```

**Example 2 — input**

```text
3 1 302
1 100 1 1
0 0 100 1
0 0 100 1
0 0 0
0 0 0
0 0 0
0 0 0
0 0 0
0 0 0
0
1 3
1 3
1 3
```

**Example 2 — output**

```text
2 3 1
```

**Note**

In the first example, the agents execute in the order \(2, 1, 3, 4\). Their positions satisfy every interval, and the precedence constraints \(1 \to 3\) and \(3 \to 4\) both hold.

> 在第一个样例中，智能体按 `2, 1, 3, 4` 的顺序执行。它们的位置满足各自的位置区间约束，同时先后依赖约束 \(1 \to 3\) 和 \(3 \to 4\) 也均成立。

The input-token counts are \(10\), \(12\), \(16\), and \(22\). The individual costs are

- agent \(2\): \(3 \cdot 10 + 1 \cdot 2 = 32\);
- agent \(1\): \(1 \cdot 12 + 2 \cdot 4 = 20\);
- agent \(3\): \(2 \cdot 16 + 1 \cdot 6 = 38\);
- agent \(4\): \(1 \cdot 22 + 1 \cdot 1 = 23\).

Thus \(\mathrm{Cost} = 113 \le 150\).

> 各步的输入 token 数依次为 \(10\)、\(12\)、\(16\) 和 \(22\)，各智能体的开销分别为：智能体 \(2\) 为 \(3 \cdot 10 + 1 \cdot 2 = 32\)；智能体 \(1\) 为 \(1 \cdot 12 + 2 \cdot 4 = 20\)；智能体 \(3\) 为 \(2 \cdot 16 + 1 \cdot 6 = 38\)；智能体 \(4\) 为 \(1 \cdot 22 + 1 \cdot 1 = 23\)。因此 \(\mathrm{Cost} = 113 \le 150\)。

Also, \(Q = 78\), and only consecutive pairs contribute:

$$G = S_{2,1} + S_{1,3} + S_{3,4} = 35, \qquad E = R_{2,1} + R_{1,3} + R_{3,4} = 0.09.$$

Here \(U = Q + 100(N - 1) = 378\), so the points for this order are

$$100 \cdot \frac{78 + 35}{378} e^{-113/150} e^{-0.002 \cdot 0.09} \approx 14.07149.$$

> 此外，\(Q = 78\)，且只有相邻智能体对产生贡献：\(G = S_{2,1} + S_{1,3} + S_{3,4} = 35\)，\(E = R_{2,1} + R_{1,3} + R_{3,4} = 0.09\)。这里 \(U = Q + 100(N - 1) = 378\)，故该执行顺序的得分约为 \(14.07149\)。

In the second example, agents \(2\) and \(3\) must run before agent \(1\) to satisfy the budget. For the shown order \(2, 3, 1\), the three invocation costs are \(100\), \(100\), and \(101\), for a total of \(301 \le B = 302\). Unless agent \(1\) is last, its \(100\) output tokens make the total cost exceed the budget: putting it in the middle costs \(100 + 101 + 10100 = 10301 > 302\), and putting it first is also over budget. The resulting score is approximately \(0.18363\) points.

> 在第二个样例中，智能体 \(2\) 和 \(3\) 必须在智能体 \(1\) 之前运行才能满足预算限制。对于给出的顺序 `2, 3, 1`，三次调用的开销分别为 \(100\)、\(100\) 和 \(101\)，总开销为 \(301 \le B = 302\)。只要智能体 \(1\) 不放在最后，它产生的 \(100\) 个输出 token 就会导致总开销超出预算：将其放在中间的总开销为 \(100 + 101 + 10100 = 10301 > 302\)，放在最前面同样会超预算。最终得分约为 \(0.18363\) 分。

---

## 三、提取关键信息

整篇题面读通之后，真正写代码和设计算法时，只需要牢牢盯住下面四块硬东西。

### 1. 一句话看懂题面 + 核心参数速查表

> 把 \(N\) 个 LLM 智能体排成一条执行链 \(\pi = (\pi_1, \dots, \pi_N)\)：历史输出会不断滚进后续智能体的输入上下文里，相邻两人还会产生协作收益和风险。在踩稳三条硬红线的前提下，让综合得分尽量大。

```mermaid
flowchart LR
    Req["原始请求 (L0 tokens)"] --> A1["位置 1: π1<br/>输出 O(π1)"]
    A1 -- "紧邻收益 S, 风险 R<br/>历史上下文累加" --> A2["位置 2: π2<br/>输出 O(π2)"]
    A2 -- "紧邻收益 S, 风险 R<br/>历史上下文累加" --> Dots["..."]
    Dots --> AN["位置 N: πN<br/>输入 L0 + 前 N-1 人输出之和"]
```

| 项目 | 范围 / 约束 | 对实现的直接影响 |
| :--- | :--- | :--- |
| 智能体数量 \(N\) | \(1 \le N \le 500\) | 可用 512 位 `bitset`（8 个 `uint64_t`）表示全图祖先/后代集合 |
| 时空限制 | `5s` / `256 MB` | 5 秒对 \(N=500\) 很充裕，适合高迭代次数的增量局部搜索 / 退火 / LNS |
| 矩阵规模 | \(S, R\) 各 \(N \times N\)，最大 50 万实数 | 必须带缓冲快读；有向矩阵，不对称 |
| 实数精度 | 小数点后最多 3 位，无负号无指数 | **全部乘 1000 转成 64 位定点数**，既提速又彻底消灭增量浮点漂移 |
| 原始请求 \(L_0\) 与预算 \(B\) | \(L_0 \le 2 \times 10^5\)，\(B \le 10^{15}\) | \(\mathrm{Cost}\) 计算全程用 `int64_t`（最大量级约 \(1.25 \times 10^{14}\)，安全无溢出） |
| 依赖边数 \(M\) | \(0 \le M \le 5000\)，保证 DAG 无重边 | 预处理先跑拓扑排序与传递闭包 |
| 硬约束红线 | ① 排列 ② DAG \(u \to v\) ③ 区间 \([l_i, r_i]\) ④ \(\mathrm{Cost} \le B\) | 违反任意一条直接 0 分；题目保证至少存在一个合法解 |

### 2. 五个必须盯死的审题关键点

1. **“仅相邻” vs “全前缀滚雪球”**  
   \(G\) 和 \(E\) 只看 `consecutive pairs`（相邻两人 \((\pi_k, \pi_{k+1})\)）；但输入 token 数 \(T_k\) 累加了前面所有人的输出，是全局顺序耦合的。
2. **\(\mathrm{Cost} = B\) 不归零，\(\mathrm{Cost} > B\) 立刻归零**  
   踩线 \(\mathrm{Cost} = B\) 时开销因子为 \(e^{-1} \approx 0.3679\)；一旦多出 1 个单位直接 0 分。紧预算测试点里，**可行性比优化分数优先级高得多**。
3. **三项顺序指标量级相当，不能偏科**  
   当 \(N = 500\) 时，最大风险因子衰减可达 \(e^{-0.002 \cdot 499} \approx e^{-1}\)，和开销因子 \(e^{-1}\) 量级一致。题面明牌告知终测有 `controlled families`（受控测试族），\(G\)、\(\mathrm{Cost}\)、\(E\) 各自都会在不同数据里唱主角。
4. **特判边界：\(U = 0\)**  
   当 \(N = 1\) 且 \(Q_1 = 0\) 时 \(U = 0\)，质量因子直接取 \(1\)（防止除以 0）。
5. **25 → 100 兄弟测试点结构**  
   每个预测试点恰好对应终测的 4 个同规模、同生成器家族、独立种子的兄弟点。本地测试集必须覆盖多场景分布，避免对单一样例过拟合。

### 3. 手推两道官方样例

**样例 1 核对**（\(\pi = (2, 1, 3, 4)\)，\(N=4, L_0=10, B=150\)）：

| 位置 \(k\) | 智能体 \(\pi_k\) | 区间 | 输入 \(T_k\) | 输出 \(O_{\pi_k}\) | 单价 \((p^{\mathrm{in}}, p^{\mathrm{out}})\) | 开销 \(\mathrm{Cost}_k\) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | 2 | \([1, 2]\) | \(10\) | \(2\) | \((3, 1)\) | \(3 \times 10 + 1 \times 2 = 32\) |
| 2 | 1 | \([1, 3]\) | \(12\) | \(4\) | \((1, 2)\) | \(1 \times 12 + 2 \times 4 = 20\) |
| 3 | 3 | \([2, 3]\) | \(16\) | \(6\) | \((2, 1)\) | \(2 \times 16 + 1 \times 6 = 38\) |
| 4 | 4 | \([4, 4]\) | \(22\) | \(1\) | \((1, 1)\) | \(1 \times 22 + 1 \times 1 = 23\) |

汇总：\(\mathrm{Cost} = 113 \le 150\)，\(Q = 78\)，\(G = S_{2,1}+S_{1,3}+S_{3,4} = 35\)，\(E = R_{2,1}+R_{1,3}+R_{3,4} = 0.09\)，\(U = 378\)，得分约为 \(14.07149\)。

**样例 2 揭示的核心机制**（\(N=3, L_0=1, B=302\)，\(S, R\) 全为 0）：
- 智能体 1 输出长（\(O_1 = 100\)）、输入便宜（\(p_1^{\mathrm{in}} = 1\)）；
- 智能体 2、3 输出为 0、输入极贵（\(p^{\mathrm{in}} = 100\)）。
- 只要智能体 1 没垫底，它输出的 100 个 token 就会被排在后面的高价智能体买单，总开销瞬间从 `301` 炸到 `10301 > 302` 直接 0 分。

### 4. 剥开业务外衣：两步代数化简露出数学本质

**第一步：展开 \(\mathrm{Cost}\)，剥出常量与 Smith 交叉项**

把 \(T_k = L_0 + \sum_{h=1}^{k-1} O_{\pi_h}\) 代入总开销并拆项：

$$\mathrm{Cost}(\pi) = \underbrace{L_0 \sum_{i=1}^{N} p_i^{\mathrm{in}} + \sum_{i=1}^{N} p_i^{\mathrm{out}} O_i}_{\text{常数 } C_0\text{，与顺序无关}} + \underbrace{\sum_{1 \le h < k \le N} O_{\pi_h} p_{\pi_k}^{\mathrm{in}}}_{\text{顺序相关项 } \mathrm{VarCost}(\pi)}$$

（用样例 1 验算：\(C_0 = 10 \times 7 + 17 = 87\)，\(\mathrm{VarCost}(2,1,3,4) = 2(1+2+1) + 4(2+1) + 6(1) = 26\)，\(87 + 26 = 113\)，严丝合缝。）

只看 \(\mathrm{VarCost}(\pi)\)，相邻交换 \(i, j\) 时，把 \(i\) 放前面多付 \(O_i p_j^{\mathrm{in}}\)，放后面多付 \(O_j p_i^{\mathrm{in}}\)。若无其他约束，按 \(O_i / p_i^{\mathrm{in}}\) 从小到大排（输出短、输入贵的在前）就是全局最小开销——即经典单机调度 **Smith 法则（WSPT）**，正好解释了样例 2。

**第二步：对得分取对数，看清目标函数结构**

丢掉常数系数 \(100 / U\)，最大化得分等价于最大化：

$$\max_{\pi} \quad F(\pi) = \ln(Q + G) - \frac{\mathrm{Cost}}{B} - 0.002E$$

到此，整道题的本质完全透明——它是**两个经典 NP-hard 问题的非线性耦合**：
- \(G\) 和 \(E\) 构成带 DAG 与时间窗的有向哈密顿路径问题（**SOP-TW**）；
- \(\mathrm{Cost}\) 构成带 DAG 与时间窗的加权完成时间调度问题（\(1 \mid \mathrm{prec}, [l_i, r_i] \mid \sum w_j C_j\)）；
- 因为 \(\frac{\partial}{\partial G}\ln(Q + G) = \frac{1}{Q + G}\)，协作收益和开销/风险的边际兑换率不是定值，而是随当前 \(Q + G\) 动态变化。

---

## 四、后续路线图：主线 7 篇与 AI 系统延伸

围绕上面提取出来的结构，专栏主线先用 7 篇把 **图论、贪心与调度、随机化与元启发式、动态规划（DP）、搜索、运筹学与工程优化** 6 大经典板块系统吃透：

| 篇次 | 主题 | 这一篇要吃透的核心知识点 |
| :---: | :--- | :--- |
| **01** | **原题精读与问题建模**（本篇） | 五张原图、逐段英汉对照、关键信息提取、Smith 交叉项与对数目标拆解 |
| **02** | **基准测试集与自动化评测闭环** | **工程板块**：复刻受控测试族造数据、接入 `local_scorer.cpp`、搭自动化跑分与最简 Baseline |
| **03** | **图论预处理与经典调度理论** | **图论 + 调度贪心**：DAG Bitset 传递闭包、区间收紧传播、Smith / EDF / Sidney 调度与可行性修复 |
| **04** | **局部搜索、邻域设计与底层加速** | **工程 + 随机化基础**：Swap / Relocate / Or-opt / 2-opt 算子、定点数化与 \(O(1)\) 增量评估 |
| **05** | **随机化与元启发式核心** | **随机化与元启发式**：带软惩罚穿越不可行域的模拟退火（SA）与大邻域搜索（LNS / ALNS） |
| **06** | **动态规划与启发式搜索** | **DP + 搜索**：窗口局部状压 DP（Held-Karp 变体）、Beam Search + Smith 估价（辅以二分图匹配思路） |
| **07** | **运筹学建模入门与全流派大横评** | **运筹学 + 总结**：标准 MILP / CP-SAT 建模、切线线性化与对偶直觉、全流派同台量化对比 |

**延伸方向（主线收官后视进度续写下卷或单开 AI 路由专栏）：**
- **08｜真实 LLM 路由与多智能体编排综述**：对比 FrugalGPT、RouteLLM、LangGraph、DyLAN、GPTSwarm，厘清竞赛模型与真实系统的差距；
- **09｜从全知到未知：长度/质量预测与不确定性优化**：轻量预测器、Conformal Prediction（保形预测）与机会约束预算控制；
- **10｜异构大模型多智能体实验与帕累托评估**：接入真实开源/API 模型池，在公开基准上度量 Token 账单、延迟与 Cost–Accuracy 帕累托前沿。

第一篇的地基就打到这里。下一篇开始动手写代码：先把多场景测试集和自动化评分脚本搭起来。
