window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch5",
  chapterNum: "第 5 章",
  prev: { dir: "ch4", label: "第 4 章 · 泛型与工具类型" },
  next: { dir: "ch6", label: "第 6 章 · 类与实战" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "网页调小狐狸签名、向区块链节点发查询请求，全都要等用户点击和网络往返。Promise 和 async / await 就是为了在等待期间不卡死页面。",
      blocks: [
        { type: "cards", items: [
          { icon: "⏳", title: "Promise<T>", desc: "代表「未来某个时刻才会算完并交给你一个 T 的凭证」，有 pending / fulfilled / rejected 三种状态。" },
          { icon: "await", title: "async / await", desc: "让异步代码像同步一样从上往下写；await 只挂起当前 async 函数，不阻塞浏览器主线程。" },
          { icon: "all", title: "Promise.all 并发", desc: "要同时查 3 个代币余额时，用 Promise.all 并发发出，耗时取决于最慢的那个而不是相加。" }
        ]},
        { type: "ol", items: [
          "<strong>5.1 Promise<T> 类型与创建</strong>",
          "<strong>5.2 async / await 与 try / catch</strong>",
          "<strong>5.3 串行 vs Promise.all 并发步进演示</strong>",
          "<strong>5.4 常见错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "promise",
      title: "5.1 Promise<T> 类型与创建",
      lead: "一个异步函数不管内部 return 什么，对外返回的永远是 Promise<返回类型>。",
      blocks: [
        { type: "syntax", html: `<span class="kw">function</span> <span class="var">delay</span>(<span class="var">ms</span>: <span class="ty">number</span>): <span class="ty">Promise&lt;void&gt;</span> {\n  <span class="kw">return</span> <span class="kw">new</span> <span class="ty">Promise</span>((resolve) =&gt; setTimeout(resolve, ms));\n}` },
        { type: "code", name: "ch5_promise_basic.ts", code: `function mockFetchBalance(addr: string): Promise<bigint> {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(addr === "0xAlice" ? 500n : 100n);
        }, 20);
    });
}

const bal = await mockFetchBalance("0xAlice");
console.log("Alice 余额:", bal);`, expected: "Alice 余额: 500" }
      ]
    },
    {
      id: "async-await",
      title: "5.2 async / await 与 try / catch",
      lead: "忘记写 await 是异步编程第一大 bug：拿到的是 Promise 对象本身而不是结果；拒绝（reject）的 Promise 则需要用 try / catch 接住。",
      blocks: [
        { type: "code", name: "ch5_try_catch.ts", code: `async function submitToNode(ok: boolean): Promise<string> {
    if (!ok) {
        throw new Error("RPC timeout");
    }
    return "0xtx_ok_999";
}

async function main(): Promise<void> {
    try {
        const h1 = await submitToNode(true);
        console.log("成功:", h1);
        await submitToNode(false);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.log("捕获异常:", msg);
    }
}

await main();`, expected: "成功: 0xtx_ok_999\n捕获异常: RPC timeout" },
        { type: "tip", kind: "warn", title: "catch (err) 的 err 默认是 unknown", body: "开启 strict 后，<code>catch (err)</code> 里的 <code>err</code> 类型是 <code>unknown</code>，直接读 <code>err.message</code> 会报错，必须先判断 <code>err instanceof Error</code>。" }
      ]
    },
    {
      id: "concurrency",
      title: "5.3 串行 vs 并发步进演示",
      lead: "两个互不依赖的网络请求，写成两条连续的 await 会白白等两倍时间；先同时发起或放进 Promise.all 就能并发完成。",
      blocks: [
        { type: "stepAnim",
          id: "ts-async-anim",
          title: "串行 await 与 Promise.all 并发对比",
          sub: "假设查余额和查 gasPrice 各耗时 100ms，比较两种写法的时间线",
          scenarios: [
            {
              label: "串行 await（耗时 200ms）",
              codeLines: [
                "async function loadDashboard() {",
                "  const bal = await fetchBalance();   // 100ms",
                "  const gas = await fetchGasPrice();  // 100ms",
                "  return { bal, gas };",
                "}"
              ],
              steps: [
                {
                  hl: 2,
                  desc: "t = 0ms：发出 <code>fetchBalance()</code>，遇到 <code>await</code> 立即挂起，下面的第 3 行还<strong>没有开始发请求</strong>。",
                  states: [
                    { name: "fetchBalance()", badge: "进行中 0→100ms", value: "Promise<pending>", status: "active" },
                    { name: "fetchGasPrice()", badge: "未开始", value: "排队等待上一行", status: "moved" }
                  ]
                },
                {
                  hl: 3,
                  desc: "t = 100ms：余额终于回来，这才开始发出 <code>fetchGasPrice()</code>，还要再等 100ms。",
                  states: [
                    { name: "bal", badge: "已就绪", value: "500n", status: "ok" },
                    { name: "fetchGasPrice()", badge: "进行中 100→200ms", value: "Promise<pending>", status: "active" }
                  ]
                },
                {
                  hl: 4,
                  desc: "t = 200ms：两个结果都齐全，总耗时 <strong>200ms</strong>。",
                  states: [
                    { name: "总耗时", badge: "串行叠加", value: "100 + 100 = 200ms", status: "mut" }
                  ]
                }
              ]
            },
            {
              label: "Promise.all 并发（耗时 100ms）",
              codeLines: [
                "async function loadDashboard() {",
                "  const [bal, gas] = await Promise.all([",
                "    fetchBalance(),   // 100ms",
                "    fetchGasPrice(),  // 100ms",
                "  ]);",
                "  return { bal, gas };",
                "}"
              ],
              steps: [
                {
                  hl: [2, 3, 4],
                  desc: "t = 0ms：数组里的两个函数几乎同时被调用，两个网络请求<strong>同时发出</strong>，然后一起等待最慢的那个。",
                  states: [
                    { name: "fetchBalance()", badge: "并发进行中", value: "Promise<pending>", status: "active" },
                    { name: "fetchGasPrice()", badge: "并发进行中", value: "Promise<pending>", status: "active" }
                  ]
                },
                {
                  hl: 6,
                  desc: "t = 100ms：两个 Promise 同时兑现，TS 自动推导出元组 <code>[bigint, bigint]</code>，总耗时仅 <strong>100ms</strong>。",
                  states: [
                    { name: "[bal, gas]", badge: "元组推断", value: "[bigint, bigint]", status: "ok" },
                    { name: "总耗时", badge: "取最大值", value: "max(100, 100) = 100ms", status: "ok" }
                  ]
                }
              ]
            }
          ]
        },
        { type: "code", name: "ch5_promise_all.ts", code: `async function getPrice(symbol: string): Promise<number> {
    return symbol === "ETH" ? 3200 : 1;
}

const [ethPrice, usdtPrice] = await Promise.all([
    getPrice("ETH"),
    getPrice("USDT"),
]);
console.log("ETH:", ethPrice, "USDT:", usdtPrice);`, expected: "ETH: 3200 USDT: 1" },
        { type: "h2", text: "Promise.allSettled 与 Promise.race" },
        { type: "p", html: "<code>Promise.allSettled</code> 保证每个任务都出结果（不会因为单个报错而丢掉其余成功项）；<code>Promise.race</code> 取最先完成或最先报错的那个结果，常用于加超时保护。" },
        { type: "code", name: "ch5_settled_race.ts", code: `async function ping(name: string, fail: boolean): Promise<string> {
    if (fail) throw new Error(name + " down");
    return name + " ok";
}

const settled = await Promise.allSettled([ping("rpc1", false), ping("rpc2", true)]);
for (const item of settled) {
    if (item.status === "fulfilled") console.log("UP:", item.value);
    else console.log("ERR:", item.reason instanceof Error ? item.reason.message : String(item.reason));
}`, expected: "UP: rpc1 ok\nERR: rpc2 down" }
      ]
    },
    {
      id: "pitfalls",
      title: "5.4 常见错误汇总",
      lead: "异步编程最容易出隐蔽 bug 的地方。",
      blocks: [
        { type: "table", headers: ["问题", "表现", "正确做法"], rows: [
          ["忘记写 <code>await</code>", "打印出 <code>[object Promise]</code>，判断永远走真分支", "调用返回 <code>Promise</code> 的函数务必加 <code>await</code>"],
          ["<code>forEach</code> 里写 <code>async</code> 回调", "外层不会等内部循环完就继续往下跑", "改用 <code>for (const x of list) await ...</code> 或 <code>Promise.all(list.map(...))</code>"],
          ["<code>Promise.all</code> 一挂全挂", "某一个请求报错会导致整体抛出异常", "需要互不影响时改用 <code>Promise.allSettled</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习 Promise、async/await、异常处理与并发。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch5-c1",
      type: "chooser",
      title: "async 函数的返回值类型",
      desc: "函数 <code>async function getHeight() { return 100; }</code> 的推断返回类型是：",
      options: [
        "<code>number</code>",
        "<code>Promise&lt;number&gt;</code>",
        "<code>void</code>",
        "<code>Awaited&lt;number&gt;</code>"
      ],
      answer: 1,
      explanation: "任何 <code>async</code> 函数都会把返回值包装进 <code>Promise&lt;T&gt;</code>。"
    },
    {
      id: "ts-ch5-c2",
      type: "chooser",
      title: "互不依赖的并发请求",
      desc: "想同时拉取 3 个地址的余额并在全部返回后汇总，哪种写法既并发又能保留各自精确类型？",
      options: [
        "写三个连续的 <code>await</code>",
        "<code>await Promise.all([f(a), f(b), f(c)])</code>",
        "<code>list.forEach(async (a) => await f(a))</code>",
        "直接不写 <code>await</code>"
      ],
      answer: 1,
      explanation: "<code>Promise.all</code> 会并发启动所有请求并按顺序返回结果数组或元组。"
    },
    {
      id: "ts-ch5-c3",
      type: "chooser",
      title: "部分失败也能收集全部结果",
      desc: "批量请求 5 个节点，允许其中个别节点超时而不影响获取其他节点结果，应该使用：",
      options: [
        "<code>Promise.race</code>",
        "<code>Promise.all</code>",
        "<code>Promise.allSettled</code>",
        "<code>Promise.resolve</code>"
      ],
      answer: 2,
      explanation: "<code>Promise.allSettled</code> 会等所有任务结束并标明每个是 <code>fulfilled</code> 还是 <code>rejected</code>。"
    },
    {
      id: "ts-ch5-c4",
      type: "chooser",
      title: "catch 中安全读取错误信息",
      desc: "开启严格模式后，在 <code>try { ... } catch (err) { ... }</code> 中读取错误消息最安全的写法是：",
      options: [
        "<code>err.message</code>",
        "<code>err instanceof Error ? err.message : String(err)</code>",
        "<code>err.toString()</code>",
        "<code>(err as number).toFixed()</code>"
      ],
      answer: 1,
      explanation: "strict 模式下 <code>err</code> 为 <code>unknown</code>，需先用 <code>instanceof Error</code> 收窄。"
    },
    {
      id: "ts-ch5-f1",
      type: "fill",
      title: "补全异步函数签名",
      desc: "声明一个最终返回 <code>bigint</code> 的异步查询函数：",
      question: `___ function fetchNonce(addr: string): ___<bigint> {\n  return 7n;\n}`,
      blanks: ["async", "Promise"],
      explanation: "函数前加 <code>async</code>，返回类型写 <code>Promise&lt;bigint&gt;</code>。"
    },
    {
      id: "ts-ch5-f2",
      type: "fill",
      title: "用 try/catch 捕获异步异常",
      desc: "补全异常捕获关键字：",
      question: `___ {\n  await riskyCall();\n} ___ (err) {\n  console.log(err);\n}`,
      blanks: ["try", "catch"],
      explanation: "配合 <code>await</code> 使用标准 <code>try { ... } catch (err) { ... }</code> 即可捕获被 reject 的 Promise。"
    },
    {
      id: "ts-ch5-f3",
      type: "fill",
      title: "并发等待多个任务",
      desc: "等待两个异步请求全部完成后解构：",
      question: `const [a, b] = ___ Promise.___([task1(), task2()]);`,
      blanks: ["await", "all"],
      explanation: "通过 <code>await Promise.all([...])</code> 并发等待并解构结果。"
    },
    {
      id: "ts-ch5-p1",
      type: "code",
      title: "带兜底值的安全异步调用",
      desc: "请编写异步函数 <code>safeQuery&lt;T&gt;(task: () => Promise&lt;T&gt;, fallback: T): Promise&lt;T&gt;</code>：执行 <code>await task()</code>，如果成功就返回结果，如果抛异常就返回 <code>fallback</code>。",
      starterCode: `async function safeQuery<T>(task: () => Promise<T>, fallback: T): Promise<T> {
    // 尝试执行并在失败时返回 fallback
    return fallback;
}`,
      referenceCode: `async function safeQuery<T>(task: () => Promise<T>, fallback: T): Promise<T> {
    try {
        return await task();
    } catch {
        return fallback;
    }
}`,
      testLabels: ["成功返回结果", "失败返回 fallback"],
      harness: `function __rep(idx: number, actual: string, exp: string): void {
  if (actual === exp) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const r0 = await safeQuery(async () => 42n, 0n);
__rep(0, r0.toString(), "42");
const r1 = await safeQuery(async (): Promise<string> => { throw new Error("boom"); }, "default");
__rep(1, r1, "default");`,
      explanation: "注意必须在 <code>try</code> 里写 <code>return await task();</code> 而不是直接 <code>return task();</code>，否则异常不会被当前 <code>catch</code> 拦住。"
    },
    {
      id: "ts-ch5-p2",
      type: "code",
      title: "并发汇总各账户余额之和",
      desc: "请编写异步函数 <code>sumBalances(addrs: readonly string[], fetchOne: (a: string) => Promise&lt;bigint&gt;): Promise&lt;bigint&gt;</code>，使用 <code>Promise.all</code> 并发查询所有地址并返回总和。",
      starterCode: `async function sumBalances(
    addrs: readonly string[],
    fetchOne: (a: string) => Promise<bigint>
): Promise<bigint> {
    // 使用 Promise.all 并发查询并累加
    return 0n;
}`,
      referenceCode: `async function sumBalances(
    addrs: readonly string[],
    fetchOne: (a: string) => Promise<bigint>
): Promise<bigint> {
    const values = await Promise.all(addrs.map((a) => fetchOne(a)));
    let total = 0n;
    for (const v of values) {
        total += v;
    }
    return total;
}`,
      testLabels: ["三地址汇总", "空列表返回 0n"],
      harness: `function __rep(idx: number, actual: bigint, exp: bigint): void {
  if (actual === exp) console.log("@@CASE_PASS:" + idx + ":" + actual.toString() + "n");
  else console.log("@@CASE_FAIL:" + idx + ":" + exp.toString() + "n|" + actual.toString() + "n");
}
const mock = async (a: string): Promise<bigint> => a === "A" ? 100n : a === "B" ? 250n : 50n;
__rep(0, await sumBalances(["A", "B", "C"], mock), 400n);
__rep(1, await sumBalances([], mock), 0n);`,
      explanation: "<code>addrs.map(a => fetchOne(a))</code> 会得到 <code>Promise&lt;bigint&gt;[]</code>，再用 <code>await Promise.all(...)</code> 一次等齐。"
    }
  ]
};
