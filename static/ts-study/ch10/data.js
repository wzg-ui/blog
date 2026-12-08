window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch10",
  chapterNum: "第 10 章",
  prev: { dir: "ch9", label: "第 9 章 · 交互状态机与事件总线" },
  next: { dir: "ch11", label: "第 11 章 · 跨端共享契约与适配器" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "真实业务系统里最危险的不是语法错，而是把 userId 传进了 orderId、把前端表单里未经校验的 unknown 数据直接当成了安全金额。这一章专门解决业务域建模与边界防护。",
      blocks: [
        { type: "cards", items: [
          { icon: "ID", title: "品牌类型（Branded Types）", desc: "同样是 string，用交叉品牌标记区分 UserId 和 OrderId，混传直接编译报错，运行时零开销。" },
          { icon: "DTO", title: "运行时边界校验", desc: "TS 类型编译后就消失了，后端 JSON 或用户输入必须在边界处经过校验函数才能进核心业务。" },
          { icon: "↻", title: "幂等键与退避重试", desc: "网络抖动重发下单请求时，靠幂等键（Idempotency Key）和最大重试次数保证不重复扣款。" }
        ]},
        { type: "ol", items: [
          "<strong>10.1 品牌类型防止业务 ID 混传</strong>",
          "<strong>10.2 不可信 JSON 的运行时校验与 DTO 清洗</strong>",
          "<strong>10.3 业务编排：重试与幂等执行器</strong>",
          "<strong>10.4 常见业务坑点</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "branded",
      title: "10.1 品牌类型防止业务 ID 混传",
      lead: "TS 默认是「结构类型系统」，两个都是 string 的别名会互相兼容。加上一个只存在于编译期的品牌字段，就能变成名义类型。",
      blocks: [
        { type: "syntax", html: `<span class="kw">type</span> <span class="ty">Brand</span>&lt;<span class="ty">T</span>, <span class="ty">Tag</span> <span class="kw">extends</span> <span class="ty">string</span>&gt; = <span class="ty">T</span> &amp; { <span class="kw">readonly</span> __brand: <span class="ty">Tag</span> };\n<span class="kw">type</span> <span class="ty">UserId</span> = <span class="ty">Brand</span>&lt;<span class="ty">string</span>, <span class="ty">"UserId"</span>&gt;;\n<span class="kw">type</span> <span class="ty">OrderId</span> = <span class="ty">Brand</span>&lt;<span class="ty">string</span>, <span class="ty">"OrderId"</span>&gt;;` },
        { type: "code", name: "ch10_branded_types.ts", code: `type Brand<T, Tag extends string> = T & { readonly __brand: Tag };
type UserId = Brand<string, "UserId">;
type OrderId = Brand<string, "OrderId">;

function parseUserId(raw: string): UserId {
    if (!raw.startsWith("u_")) throw new Error("invalid user id");
    return raw as UserId;
}

function parseOrderId(raw: string): OrderId {
    if (!raw.startsWith("ord_")) throw new Error("invalid order id");
    return raw as OrderId;
}

function queryOrder(uid: UserId, oid: OrderId): string {
    return \`user=\${uid}, order=\${oid}\`;
}

const uid = parseUserId("u_101");
const oid = parseOrderId("ord_889");
console.log(queryOrder(uid, oid)); // 如果把 (oid, uid) 传反，编译期立刻拦截`, expected: "user=u_101, order=ord_889" }
      ]
    },
    {
      id: "validation",
      title: "10.2 不可信 JSON 的运行时校验",
      lead: "JSON.parse 返回的本质是 unknown/any，千万别直接写 JSON.parse(str) as OrderDTO——那样只要后端少给一个字段，页面就会在深处炸掉。",
      blocks: [
        { type: "code", name: "ch10_runtime_parse.ts", code: `interface OrderDTO {
    orderId: string;
    cents: number;
    paid: boolean;
}

type ParseRes<T> = { ok: true; value: T } | { ok: false; error: string };

function parseOrderDTO(raw: unknown): ParseRes<OrderDTO> {
    if (raw === null || typeof raw !== "object") {
        return { ok: false, error: "must be object" };
    }
    const obj = raw as Record<string, unknown>;
    if (typeof obj.orderId !== "string" || !obj.orderId.trim()) {
        return { ok: false, error: "invalid orderId" };
    }
    if (typeof obj.cents !== "number" || !Number.isInteger(obj.cents) || obj.cents <= 0) {
        return { ok: false, error: "cents must be positive int" };
    }
    if (typeof obj.paid !== "boolean") {
        return { ok: false, error: "invalid paid flag" };
    }
    return {
        ok: true,
        value: { orderId: obj.orderId.trim(), cents: obj.cents, paid: obj.paid },
    };
}

console.log(parseOrderDTO({ orderId: " ord_1 ", cents: 500, paid: true }));
console.log(parseOrderDTO({ orderId: "ord_2", cents: -10, paid: true }));`, expected: `{"ok":true,"value":{"orderId":"ord_1","cents":500,"paid":true}}\n{"ok":false,"error":"cents must be positive int"}` }
      ]
    },
    {
      id: "retry-idempotent",
      title: "10.3 业务编排：重试与幂等保护",
      lead: "核心下单/支付请求往往需要把短暂超时自动重试，同时传给后端一个 idempotencyKey，避免重试变成扣两次钱。",
      blocks: [
        { type: "code", name: "ch10_retry.ts", code: `async function withRetry<T>(
    maxAttempts: number,
    fn: (attempt: number) => Promise<T>
): Promise<T> {
    let lastErr: unknown;
    for (let i = 1; i <= maxAttempts; i++) {
        try {
            return await fn(i);
        } catch (err) {
            lastErr = err;
        }
    }
    throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

let calls = 0;
const receipt = await withRetry(3, async (attempt) => {
    calls++;
    if (attempt < 3) throw new Error("network glitch #" + attempt);
    return "paid_ok_on_" + attempt;
});
console.log("calls:", calls, "res:", receipt);`, expected: "calls: 3 res: paid_ok_on_3" }
      ]
    },
    {
      id: "pitfalls",
      title: "10.4 常见业务坑点",
      lead: "业务系统开发常踩的坑。",
      blocks: [
        { type: "table", headers: ["陷阱", "危害", "工程规范"], rows: [
          ["用 <code>as OrderDTO</code> 硬断言外部 JSON", "绕过所有检查，缺字段导致 <code>Cannot read properties of undefined</code>", "在边界入口写校验函数（或使用 Zod/Valibot 等 Schema 库）"],
          ["金额用元的小数做加减", "<code>0.1 + 0.2 === 0.30000000000000004</code> 对账差 1 分钱", "业务内统一用<strong>最小整数单位</strong>（分 <code>number</code> 或最小链上单位 <code>bigint</code>）"],
          ["非幂等接口盲目重试", "超时重发导致创建重复订单或双倍扣款", "仅对带 <code>idempotencyKey</code> 或只读查询接口自动重试"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习品牌类型、运行时 DTO 校验与重试编排。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch10-c1",
      type: "chooser",
      title: "为什么需要品牌类型（Branded Types）",
      desc: "仅仅写 <code>type UserId = string; type OrderId = string;</code> 无法阻止把 OrderId 传给需要 UserId 的函数，原因是：",
      options: [
        "TS 忽略所有 <code>type</code> 关键字",
        "TS 采用结构类型系统，本质都是 <code>string</code> 的两个别名被视为完全兼容",
        "字符串不能当函数参数",
        "必须在运行期加 <code>new String()</code>"
      ],
      answer: 1,
      explanation: "结构类型只看形状不看名字；加上交叉品牌标记后，编译期才会把两种字符串严格隔开。"
    },
    {
      id: "ts-ch10-c2",
      type: "chooser",
      title: "JSON.parse(text) as DTO 的隐患",
      desc: "对来自外部接口的 JSON 字符串直接写 <code>return JSON.parse(text) as UserDTO;</code> 为什么危险？",
      options: [
        "会导致浏览器报错不支持 JSON",
        "<code>as</code> 只是编译期欺骗编译器，运行时如果后端漏了字段，错误会被推迟到业务深处才崩溃",
        "会增大打包体积",
        "不支持中文"
      ],
      answer: 1,
      explanation: "外部输入必须经过运行时字段检查，才能安全赋予内部业务类型。"
    },
    {
      id: "ts-ch10-c3",
      type: "chooser",
      title: "金额计算的推荐表示法",
      desc: "电商订单价格 <code>19.90 元</code> 在业务模型中应优先存成：",
      options: [
        "<code>price: number = 19.9</code> 直接做加减乘除",
        "最小整数单位（如 <code>cents: number = 1990</code> 或 <code>bigint</code>）",
        "<code>string</code> 直接相加",
        "<code>boolean</code>"
      ],
      answer: 1,
      explanation: "二进制浮点数表示十进制小数天生有误差，货币账务统一转成最小整数单位计算。"
    },
    {
      id: "ts-ch10-c4",
      type: "chooser",
      title: "重试与幂等键的配合",
      desc: "支付提交遇到超时重试时，请求体携带同一个 <code>idempotencyKey</code> 是为了：",
      options: [
        "让密码更安全",
        "让服务端识别出这是同一笔请求的重复投递，只处理一次、避免重复扣款",
        "跳过 HTTPS 证书",
        "加快数据库排序"
      ],
      answer: 1,
      explanation: "幂等键确保网络重传下业务结果只生效一次。"
    },
    {
      id: "ts-ch10-f1",
      type: "fill",
      title: "补全品牌类型定义",
      desc: "在基础类型 <code>T</code> 上附加编译期只读品牌标签：",
      question: `type Brand<T, Tag extends string> = T ___ { ___ __brand: Tag };`,
      blanks: ["&", "readonly"],
      explanation: "使用交叉类型 <code>&amp;</code> 和 <code>readonly</code> 附加编译期标记。"
    },
    {
      id: "ts-ch10-f2",
      type: "fill",
      title: "校验对象字段为正整数",
      desc: "判断运行时字段 <code>v</code> 为整数且大于 0：",
      question: `if (typeof v === "number" && Number.___(v) && v > 0) { ... }`,
      blanks: ["isInteger"],
      explanation: "<code>Number.isInteger(v)</code> 同时排除小数、<code>NaN</code> 与 <code>Infinity</code>。"
    },
    {
      id: "ts-ch10-f3",
      type: "fill",
      title: "把整数分格式化成元",
      desc: "把 <code>1990</code> 分格式化为两位小数元字符串 <code>\"19.90\"</code>：",
      question: `function formatYuan(cents: number): string {\n  return (cents / 100).___(2);\n}`,
      blanks: ["toFixed"],
      explanation: "展示阶段才除以 100 并用 <code>.toFixed(2)</code> 保留两位小数。"
    },
    {
      id: "ts-ch10-p1",
      type: "code",
      title: "运行时校验与清洗入账记录",
      desc: "请编写函数 <code>validateCredit(raw: unknown): { ok: true; account: string; cents: number } | { ok: false; err: string }</code>：要求 <code>raw</code> 是非 null 对象；<code>account</code> 为非空字符串（返回需 <code>trim()</code>）；<code>cents</code> 为正整数。任一不满足返回对应 <code>{ ok: false, err }</code>。",
      starterCode: `type CreditValid =
    | { ok: true; account: string; cents: number }
    | { ok: false; err: string };

function validateCredit(raw: unknown): CreditValid {
    // 依次校验对象、account 和 cents
    return { ok: false, err: "todo" };
}`,
      referenceCode: `type CreditValid =
    | { ok: true; account: string; cents: number }
    | { ok: false; err: string };

function validateCredit(raw: unknown): CreditValid {
    if (raw === null || typeof raw !== "object") {
        return { ok: false, err: "invalid object" };
    }
    const o = raw as Record<string, unknown>;
    if (typeof o.account !== "string" || o.account.trim().length === 0) {
        return { ok: false, err: "invalid account" };
    }
    if (typeof o.cents !== "number" || !Number.isInteger(o.cents) || o.cents <= 0) {
        return { ok: false, err: "invalid cents" };
    }
    return { ok: true, account: o.account.trim(), cents: o.cents };
}`,
      testLabels: ["合法数据清洗", "account 为空串", "cents 为小数 12.5"],
      harness: `function __rep(idx: number, ok: boolean, actual: string, exp: string): void {
  if (ok) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const r0 = validateCredit({ account: " 0xAlice ", cents: 1500 });
__rep(0, r0.ok && r0.account === "0xAlice" && r0.cents === 1500, JSON.stringify(r0), "ok");
const r1 = validateCredit({ account: "   ", cents: 100 });
__rep(1, !r1.ok, JSON.stringify(r1), "false");
const r2 = validateCredit({ account: "0xB", cents: 12.5 });
__rep(2, !r2.ok, JSON.stringify(r2), "false");`,
      explanation: "先判 <code>raw !== null && typeof raw === \"object\"</code> 再收窄各个字段，彻底隔离外部脏数据。"
    },
    {
      id: "ts-ch10-p2",
      type: "code",
      title: "实现带幂等缓存的订单执行器",
      desc: "编写类 <code>IdempotentExecutor&lt;R&gt;</code>：内部用 <code>Map&lt;string, R&gt;</code> 缓存已执行结果；提供异步方法 <code>execute(key: string, work: () => Promise&lt;R&gt;): Promise&lt;R&gt;</code>：如果 <code>key</code> 已有缓存结果则直接返回而不重复执行 <code>work</code>；否则执行 <code>await work()</code> 存入缓存再返回。",
      starterCode: `class IdempotentExecutor<R> {
    private cache = new Map<string, R>();

    async execute(key: string, work: () => Promise<R>): Promise<R> {
        // 命中幂等缓存直接返回，否则执行并缓存
        return await work();
    }
}`,
      referenceCode: `class IdempotentExecutor<R> {
    private cache = new Map<string, R>();

    async execute(key: string, work: () => Promise<R>): Promise<R> {
        if (this.cache.has(key)) {
            return this.cache.get(key) as R;
        }
        const res = await work();
        this.cache.set(key, res);
        return res;
    }
}`,
      testLabels: ["同 key 两次只执行 1 次 work", "不同 key 各自执行"],
      harness: `function __rep(idx: number, actual: string, exp: string): void {
  if (actual === exp) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const exec = new IdempotentExecutor<string>();
let runs = 0;
const a1 = await exec.execute("k1", async () => { runs++; return "ok-" + runs; });
const a2 = await exec.execute("k1", async () => { runs++; return "ok-" + runs; });
__rep(0, \`\${a1},\${a2},runs=\${runs}\`, "ok-1,ok-1,runs=1");
const b1 = await exec.execute("k2", async () => { runs++; return "ok-" + runs; });
__rep(1, \`\${b1},runs=\${runs}\`, "ok-2,runs=2");`,
      explanation: "用 <code>this.cache.has(key)</code> 判断而不是直接判真值，这样即便缓存结果是 <code>0</code> 或 <code>\"\"</code> 也能正确命中。"
    }
  ]
};
