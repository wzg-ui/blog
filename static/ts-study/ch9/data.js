window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch9",
  chapterNum: "第 9 章",
  prev: { dir: "ch8", label: "第 8 章 · 模块与进阶类型" },
  next: { dir: "ch10", label: "第 10 章 · 业务领域与校验" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "这一章进入前端交互开发的核心：怎样用 TS 写出「不会发错载荷的事件总线」、怎样用判别联合管理 UI 加载状态机、以及怎样实现安全的防抖节流与防过期请求竞态。",
      blocks: [
        { type: "cards", items: [
          { icon: "UI", title: "UI 异步状态机", desc: "把 isLoading / isError / data 三个散落布尔值合并成单个判别联合，从根上消灭非法状态组合。" },
          { icon: "Bus", title: "类型安全事件总线", desc: "EventBus<Events> 让 on / emit 自动绑定每个事件名称对应的载荷类型。" },
          { icon: "⏱", title: "防抖、节流与防竞态", desc: "限制高频按钮/搜索触发频率，并在快速切换输入时丢弃过期的旧异步响应。" }
        ]},
        { type: "ol", items: [
          "<strong>9.1 告别散落布尔值：UI 状态机建模</strong>",
          "<strong>9.2 泛型事件总线 EventBus<Events></strong>",
          "<strong>9.3 防抖与防过期请求步进演示</strong>",
          "<strong>9.4 常见交互坑点</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "state-machine",
      title: "9.1 UI 异步状态机建模",
      lead: "写页面最怕同时出现 loading: true 且 error: \"超时\" 的矛盾状态。用判别联合替代三个布尔变量，非法状态根本写不出来。",
      blocks: [
        { type: "syntax", html: `<span class="kw">type</span> <span class="ty">AsyncState</span>&lt;<span class="ty">T</span>&gt; =\n  | { status: <span class="ty">"idle"</span> }\n  | { status: <span class="ty">"loading"</span> }\n  | { status: <span class="ty">"success"</span>; data: <span class="ty">T</span> }\n  | { status: <span class="ty">"error"</span>; message: <span class="ty">string</span> };` },
        { type: "code", name: "ch9_ui_state.ts", code: `type AsyncState<T> =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "success"; data: T }
    | { status: "error"; message: string };

function renderPanel(st: AsyncState<number>): string {
    switch (st.status) {
        case "idle":
            return "点击按钮开始查询";
        case "loading":
            return "加载中...";
        case "success":
            return "当前区块高度: #" + st.data;
        case "error":
            return "出错了: " + st.message;
    }
}

console.log(renderPanel({ status: "idle" }));
console.log(renderPanel({ status: "success", data: 21450010 }));
console.log(renderPanel({ status: "error", message: "超时" }));`, expected: "点击按钮开始查询\n当前区块高度: #21450010\n出错了: 超时" }
      ]
    },
    {
      id: "event-bus",
      title: "9.2 类型安全事件总线 EventBus<Events>",
      lead: "在多组件协作或跨页面通信时，用泛型映射把「事件名 → 载荷类型」钉死，订阅和发送两边同时受类型保护。",
      blocks: [
        { type: "code", name: "ch9_event_bus.ts", code: `type AppEvents = {
    walletConnected: { address: string };
    toast: { level: "info" | "warn"; text: string };
};

class EventBus<E extends Record<string, unknown>> {
    private listeners = new Map<keyof E, Array<(payload: any) => void>>();

    on<K extends keyof E>(event: K, fn: (payload: E[K]) => void): () => void {
        const list = this.listeners.get(event) ?? [];
        list.push(fn);
        this.listeners.set(event, list);
        return () => {
            const cur = this.listeners.get(event) ?? [];
            this.listeners.set(event, cur.filter((item) => item !== fn));
        };
    }

    emit<K extends keyof E>(event: K, payload: E[K]): void {
        for (const fn of this.listeners.get(event) ?? []) {
            fn(payload);
        }
    }
}

const bus = new EventBus<AppEvents>();
const off = bus.on("toast", (p) => console.log(\`[\${p.level}] \${p.text}\`));
bus.emit("toast", { level: "info", text: "已切换网络" });
off();
bus.emit("toast", { level: "warn", text: "取消订阅后这条不会打印" });`, expected: "[info] 已切换网络" }
      ]
    },
    {
      id: "debounce-race",
      title: "9.3 防抖与防过期请求交互演示",
      lead: "搜索框连续打字时：防抖（Debounce）把高频触发合并成最后一次；而如果第一次请求慢、第二次请求快，还需要靠递增请求序号 requestId 丢弃早发却晚到的旧响应。",
      blocks: [
        { type: "stepAnim",
          id: "ts-interaction-anim",
          title: "请求版本号防竞态与防抖追踪",
          sub: "模拟用户先搜 \"E\"（慢请求 300ms），紧接着改搜 \"ETH\"（快请求 50ms）",
          scenarios: [
            {
              label: "带 latestSeq 序号拦截过期响应",
              codeLines: [
                "let latestSeq = 0;",
                "async function search(q: string, delay: number) {",
                "  const mySeq = ++latestSeq;",
                "  const res = await fakeFetch(q, delay);",
                "  if (mySeq !== latestSeq) return; // 丢弃旧响应",
                "  renderResult(res);",
                "}"
              ],
              steps: [
                {
                  hl: [3, 4],
                  desc: "输入 <code>\"E\"</code>：分配序号 <code>mySeq = 1</code>，<code>latestSeq = 1</code>，慢请求（300ms）发出。",
                  states: [
                    { name: "latestSeq", badge: "当前最新", value: "1", status: "active" },
                    { name: "请求 #1 (\"E\")", badge: "飞行中 300ms", value: "mySeq = 1", status: "borrowed" }
                  ]
                },
                {
                  hl: [3, 4],
                  desc: "10ms 后用户补完 <code>\"ETH\"</code>：分配序号 <code>mySeq = 2</code>，<code>latestSeq</code> 刷新为 <code>2</code>，快请求（50ms）发出。",
                  states: [
                    { name: "latestSeq", badge: "已刷新", value: "2", status: "mut" },
                    { name: "请求 #2 (\"ETH\")", badge: "飞行中 50ms", value: "mySeq = 2", status: "active" }
                  ]
                },
                {
                  hl: 6,
                  desc: "60ms 时请求 #2 先返回：<code>mySeq (2) === latestSeq (2)</code>，合法更新界面为 <code>\"ETH\"</code>。",
                  states: [
                    { name: "请求 #2 结果", badge: "采纳渲染", value: "界面显示 ETH", status: "ok" }
                  ]
                },
                {
                  hl: 5,
                  isError: true,
                  desc: "300ms 时慢请求 #1 终于返回了：检查 <code>mySeq (1) !== latestSeq (2)</code>，直接 return 丢弃，页面不会被旧结果覆盖！",
                  states: [
                    { name: "请求 #1 (\"E\")", badge: "已过期丢弃", value: "1 !== 2，禁止覆盖 UI", status: "error" }
                  ]
                }
              ]
            },
            {
              label: "防抖（Debounce）合并高频按键",
              codeLines: [
                "function debounce<A extends any[]>(fn: (...a: A) => void, wait: number) {",
                "  let timer: number | undefined;",
                "  return (...args: A) => {",
                "    clearTimeout(timer);",
                "    timer = setTimeout(() => fn(...args), wait);",
                "  };",
                "}"
              ],
              steps: [
                {
                  hl: [4, 5],
                  desc: "第 1 次按键 <code>'E'</code>：<code>timer</code> 为空，设定 200ms 后执行。",
                  states: [
                    { name: "timer", badge: "挂起 200ms", value: "待执行 ('E')", status: "active" }
                  ]
                },
                {
                  hl: [4, 5],
                  desc: "50ms 后第 2 次按键 <code>'ET'</code>：<code>clearTimeout</code> 立刻取消前一个定时器，重新倒计时 200ms。",
                  states: [
                    { name: "旧定时器 ('E')", badge: "已取消", value: "clearTimeout", status: "moved" },
                    { name: "新定时器 ('ET')", badge: "重新倒计时 200ms", value: "待执行 ('ET')", status: "mut" }
                  ]
                },
                {
                  hl: 5,
                  desc: "停手满 200ms：只真正执行一次 <code>fn('ET')</code>，中间无效请求全被省掉。",
                  states: [
                    { name: "最终调用", badge: "仅执行 1 次", value: "fn('ET')", status: "ok" }
                  ]
                }
              ]
            }
          ]
        },
        { type: "code", name: "ch9_debounce.ts", code: `function debounce<A extends unknown[]>(
    fn: (...args: A) => void,
    waitMs: number
): (...args: A) => void {
    let timer: number | undefined;
    return (...args: A) => {
        if (timer !== undefined) clearTimeout(timer);
        timer = setTimeout(() => fn(...args), waitMs);
    };
}

const called: string[] = [];
const onInput = debounce((text: string) => called.push(text), 20);
onInput("E");
onInput("ET");
onInput("ETH");

await new Promise((r) => setTimeout(r, 45));
console.log("实际触发次数:", called.length, "内容:", called[0]);`, expected: "实际触发次数: 1 内容: ETH" }
      ]
    },
    {
      id: "pitfalls",
      title: "9.4 常见交互坑点",
      lead: "交互编码高频翻车点。",
      blocks: [
        { type: "table", headers: ["问题", "表现", "解决思路"], rows: [
          ["状态用多个 boolean 拼", "同时出现 <code>loading && error</code> 界面闪烁", "统一为一个 <code>status</code> 判别联合类型"],
          ["<code>EventBus.on</code> 忘了返回取消订阅函数", "页面反复切换后同一个监听器被绑了十遍", "<code>on()</code> 返回 <code>() => void</code> 卸载函数，组件销毁时调用"],
          ["防抖和节流混用", "滚动监听用了防抖导致滑到底才反应；搜索框用了节流导致最后几个字漏搜", "<strong>搜索输入用防抖（等停手），滚动/拖拽/按钮防连点用节流（固定频率）</strong>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习 UI 状态机、类型安全事件总线与防抖/防竞态。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch9-c1",
      type: "chooser",
      title: "防抖（Debounce）与节流（Throttle）选型",
      desc: "输入框「停止输入 300ms 后再发远程搜索请求」，应该选用哪种策略？",
      options: [
        "防抖（Debounce）：每次触发都重置计时器，停手后只执行最后一次",
        "节流（Throttle）：固定每 300ms 至少执行一次",
        "递归轮询",
        "<code>Promise.all</code>"
      ],
      answer: 0,
      explanation: "输入联想通常在用户停顿后才发最后一次完整关键字，适合防抖。"
    },
    {
      id: "ts-ch9-c2",
      type: "chooser",
      title: "判别联合管理 UI 状态的收益",
      desc: "把 <code>{ loading: boolean; data?: T; err?: string }</code> 改为判别联合 <code>AsyncState&lt;T&gt;</code>，最大好处是：",
      options: [
        "浏览器会自动缓存网络响应",
        "在 <code>status === \"success\"</code> 分支内保证 <code>data</code> 一定存在且不需写 <code>data!</code>",
        "不需要再写 CSS",
        "能跳过 async/await"
      ],
      answer: 1,
      explanation: "状态机把互斥状态拆成独立分支，分支内字段存在性由编译器直接保证。"
    },
    {
      id: "ts-ch9-c3",
      type: "chooser",
      title: "为什么异步请求需要递增序号或 AbortController",
      desc: "用户先后发起搜索 A 和 B，如果 A 比 B 晚返回，不做处理会导致：",
      options: [
        "内存泄漏",
        "旧请求 A 的结果覆盖掉新请求 B 刚渲染好的界面（竞态 bug）",
        "TS 编译报错",
        "浏览器自动刷新"
      ],
      answer: 1,
      explanation: "后发请求不一定后到，通过版本号比对或取消旧请求可防止 UI 回跳。"
    },
    {
      id: "ts-ch9-c4",
      type: "chooser",
      title: "EventBus.on 的返回函数用途",
      desc: "设计 <code>bus.on(\"toast\", fn)</code> 返回一个无参函数 <code>() => void</code> 的标准用途是：",
      options: [
        "立即手动触发一次事件",
        "让组件卸载或关闭弹窗时调用它来取消订阅，避免内存泄漏",
        "清空浏览器 localStorage",
        "把事件转发给服务器"
      ],
      answer: 1,
      explanation: "返回 unsubscribe 闭包函数是最简洁的订阅清理模式。"
    },
    {
      id: "ts-ch9-f1",
      type: "fill",
      title: "补全类型安全的事件监听签名",
      desc: "确保监听函数 <code>fn</code> 的参数类型与事件名 <code>K</code> 精确对应：",
      question: `on<K extends ___ Events>(event: K, fn: (payload: Events[___]) => void): void`,
      blanks: ["keyof", "K"],
      explanation: "利用 <code>K extends keyof Events</code> 与索引访问 <code>Events[K]</code> 实现键与载荷联动。"
    },
    {
      id: "ts-ch9-f2",
      type: "fill",
      title: "防抖函数内重置定时器",
      desc: "新事件到来时清掉旧定时器并重新安排：",
      question: `if (timer !== undefined) ___(timer);\ntimer = setTimeout(() => fn(...args), wait);`,
      blanks: ["clearTimeout"],
      explanation: "用 <code>clearTimeout(timer)</code> 取消挂起中的旧回调。"
    },
    {
      id: "ts-ch9-f3",
      type: "fill",
      title: "UI 状态机分支渲染",
      desc: "根据状态判别标签渲染成功数据或错误提示：",
      question: `if (st.___ === "success") return st.data;\nif (st.status === "error") return st.___;`,
      blanks: ["status", "message"],
      explanation: "先判断 <code>st.status</code> 收窄分支，然后访问对应分支独有字段 <code>message</code>。"
    },
    {
      id: "ts-ch9-p1",
      type: "code",
      title: "实现带初始态的 UI 状态流转 Reducer",
      desc: "已定义 <code>type UiState = { status: \"idle\" } | { status: \"loading\" } | { status: \"success\"; data: string } | { status: \"error\"; msg: string };</code> 与事件 <code>type UiEvent = { type: \"FETCH\" } | { type: \"OK\"; data: string } | { type: \"FAIL\"; msg: string } | { type: \"RESET\" };</code>。请实现纯函数 <code>reduceUi(state: UiState, ev: UiEvent): UiState</code>：<code>FETCH</code> 切到 loading；仅在当前为 <code>loading</code> 时响应 <code>OK</code>/<code>FAIL</code>，否则忽略返回原 <code>state</code>；<code>RESET</code> 回到 <code>idle</code>。",
      starterCode: `type UiState =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "success"; data: string }
    | { status: "error"; msg: string };

type UiEvent =
    | { type: "FETCH" }
    | { type: "OK"; data: string }
    | { type: "FAIL"; msg: string }
    | { type: "RESET" };

function reduceUi(state: UiState, ev: UiEvent): UiState {
    // 实现状态迁移守卫
    return state;
}`,
      referenceCode: `type UiState =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "success"; data: string }
    | { status: "error"; msg: string };

type UiEvent =
    | { type: "FETCH" }
    | { type: "OK"; data: string }
    | { type: "FAIL"; msg: string }
    | { type: "RESET" };

function reduceUi(state: UiState, ev: UiEvent): UiState {
    switch (ev.type) {
        case "FETCH":
            return { status: "loading" };
        case "OK":
            return state.status === "loading" ? { status: "success", data: ev.data } : state;
        case "FAIL":
            return state.status === "loading" ? { status: "error", msg: ev.msg } : state;
        case "RESET":
            return { status: "idle" };
    }
}`,
      testLabels: ["idle->loading->success", "非loading忽略FAIL", "RESET回idle"],
      harness: `function __rep(idx: number, actual: unknown, exp: unknown): void {
  const a = JSON.stringify(actual), e = JSON.stringify(exp);
  if (a === e) console.log("@@CASE_PASS:" + idx + ":" + a);
  else console.log("@@CASE_FAIL:" + idx + ":" + e + "|" + a);
}
const s0: UiState = { status: "idle" };
const s1 = reduceUi(s0, { type: "FETCH" });
const s2 = reduceUi(s1, { type: "OK", data: "block#1" });
__rep(0, s2, { status: "success", data: "block#1" });
const s3 = reduceUi(s2, { type: "FAIL", msg: "late error" });
__rep(1, s3, { status: "success", data: "block#1" });
const s4 = reduceUi(s3, { type: "RESET" });
__rep(2, s4, { status: "idle" });`,
      explanation: "通过检查当前 <code>state.status === \"loading\"</code> 才允许迁移到成功/失败态，是有限状态机守卫的标准写法。"
    },
    {
      id: "ts-ch9-p2",
      type: "code",
      title: "实现一次即丢弃旧结果的异步守卫",
      desc: "编写异步函数 <code>createLatestRunner&lt;T&gt;()</code> 返回一个 <code>run(task: () => Promise&lt;T&gt;): Promise&lt;T | null&gt;</code> 方法：内部维护递增编号；当调用 <code>run(task)</code> 完成后，如果期间又有更新的 <code>run</code> 被调用过，则当前这次返回 <code>null</code>，否则返回实际结果 <code>T</code>。",
      starterCode: `function createLatestRunner<T>() {
    let seq = 0;
    return async function run(task: () => Promise<T>): Promise<T | null> {
        // 记录当前序号并比对是否已过期
        return null;
    };
}`,
      referenceCode: `function createLatestRunner<T>() {
    let seq = 0;
    return async function run(task: () => Promise<T>): Promise<T | null> {
        const current = ++seq;
        const result = await task();
        return current === seq ? result : null;
    };
}`,
      testLabels: ["慢请求返回 null", "快请求返回结果"],
      harness: `function __rep(idx: number, actual: unknown, exp: unknown): void {
  if (actual === exp) console.log("@@CASE_PASS:" + idx + ":" + String(actual));
  else console.log("@@CASE_FAIL:" + idx + ":" + String(exp) + "|" + String(actual));
}
const run = createLatestRunner<string>();
const pSlow = run(() => new Promise((r) => setTimeout(() => r("old"), 35)));
const pFast = run(() => new Promise((r) => setTimeout(() => r("new"), 10)));
const [rSlow, rFast] = await Promise.all([pSlow, pFast]);
__rep(0, rSlow, null);
__rep(1, rFast, "new");`,
      explanation: "只需一个局部闭包的 <code>current = ++seq</code> 就能零依赖解决竞态覆盖问题。"
    }
  ]
};
