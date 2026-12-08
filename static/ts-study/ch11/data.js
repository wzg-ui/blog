window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch11",
  chapterNum: "第 11 章",
  prev: { dir: "ch10", label: "第 10 章 · 领域建模与运行时校验" },
  next: null,
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "同一份业务 SDK，今天跑在浏览器，明天可能跑在小程序、React Native App、或者 Node 后台脚本里。跨端开发的核心秘诀只有一条：核心层只依赖抽象接口（Port），禁止直接碰 window / wx / fs。",
      blocks: [
        { type: "cards", items: [
          { icon: "Port", title: "平台适配器接口", desc: "把本地存储、网络请求、日志上报抽象成 StorageAdapter / HttpTransport 接口。" },
          { icon: "Core", title: "纯 TS 核心层", desc: "状态流转、缓存策略、签名校验全写在无平台依赖的纯 TS 里，一份代码到处复用。" },
          { icon: "Mock", title: "测试天然友好", desc: "单测时传入内存版 InMemoryStorage，不需要真的起浏览器或小程序模拟器就能全自动跑通。" }
        ]},
        { type: "ol", items: [
          "<strong>11.1 为什么不能在核心层直接写 localStorage / fetch</strong>",
          "<strong>11.2 适配器接口设计：Storage + Transport</strong>",
          "<strong>11.3 综合示例：跨端钱包设置同步客户端</strong>",
          "<strong>11.4 常见跨端坑点</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "why-adapter",
      title: "11.1 为什么不能在核心层直接碰平台 API",
      lead: "浏览器用同步的 localStorage，微信小程序是 wx.getStorage（异步回调/Promise），React Native 是异步 AsyncStorage。直接在业务里写死 localStorage，代码就再也搬不到 App 里了。",
      blocks: [
        { type: "table", headers: ["能力", "Web 浏览器", "小程序", "Node / 服务端"], rows: [
          ["本地持久化", "<code>localStorage</code>（同步）", "<code>wx.getStorage</code>（异步）", "文件 / SQLite（异步）"],
          ["网络请求", "<code>window.fetch</code>", "<code>wx.request</code>", "<code>fetch</code> / <code>undici</code>"],
          ["统一抽象方法", "一律包装为返回 <code>Promise</code> 的异步接口", "兼容同步与异步两种底层实现", "天然兼容"]
        ]},
        { type: "tip", kind: "info", title: "同步能包成异步，异步拆不成同步", body: "设计跨端存储接口时，<code>getItem</code> / <code>setItem</code> 一律把返回值签成 <code>Promise&lt;...&gt;</code>。这样同步的浏览器 <code>localStorage</code> 只需加个 <code>async</code> 就能轻松接入，而异步的小程序/RN 也能直接适配。" }
      ]
    },
    {
      id: "adapters",
      title: "11.2 适配器接口设计与平台注入",
      lead: "通过构造函数把当前平台的适配器注入进去（依赖反转），核心类只认接口不认具体环境。",
      blocks: [
        { type: "syntax", html: `<span class="kw">interface</span> <span class="ty">StorageAdapter</span> {\n  get(key: <span class="ty">string</span>): <span class="ty">Promise&lt;string | null&gt;</span>;\n  set(key: <span class="ty">string</span>, value: <span class="ty">string</span>): <span class="ty">Promise&lt;void&gt;</span>;\n}` },
        { type: "code", name: "ch11_cross_platform_adapter.ts", code: `interface StorageAdapter {
    get(key: string): Promise<string | null>;
    set(key: string, value: string): Promise<void>;
}

// 1. 测试或内存临时端实现
class MemoryStorage implements StorageAdapter {
    private data = new Map<string, string>();
    async get(key: string): Promise<string | null> {
        return this.data.get(key) ?? null;
    }
    async set(key: string, value: string): Promise<void> {
        this.data.set(key, value);
    }
}

// 2. 纯 TS 跨端核心业务：不依赖任何平台全局变量
class PreferencesStore {
    private readonly storage: StorageAdapter;

    constructor(storage: StorageAdapter) {
        this.storage = storage;
    }

    async getChainId(): Promise<number> {
        const raw = await this.storage.get("chain_id");
        return raw ? Number(raw) : 1;
    }

    async setChainId(id: number): Promise<void> {
        await this.storage.set("chain_id", String(id));
    }
}

const store = new PreferencesStore(new MemoryStorage());
console.log("默认链:", await store.getChainId());
await store.setChainId(56);
console.log("切换后:", await store.getChainId());`, expected: "默认链: 1\n切换后: 56" }
      ]
    },
    {
      id: "capstone",
      title: "11.3 综合示例：带离线兜底的跨端客户端",
      lead: "把网络请求 Transport 和本地缓存 Storage 结合到一起：先请求远程，如果网络失败就回退读取本地最后一次缓存的快照。",
      blocks: [
        { type: "code", name: "ch11_offline_client.ts", code: `interface StoragePort {
    get(key: string): Promise<string | null>;
    set(key: string, val: string): Promise<void>;
}

interface HttpPort {
    getText(url: string): Promise<string>;
}

class CrossClient {
    private readonly http: HttpPort;
    private readonly storage: StoragePort;

    constructor(http: HttpPort, storage: StoragePort) {
        this.http = http;
        this.storage = storage;
    }

    async fetchWithCache(url: string): Promise<{ source: "net" | "cache"; data: string }> {
        const cacheKey = "cache:" + url;
        try {
            const fresh = await this.http.getText(url);
            await this.storage.set(cacheKey, fresh);
            return { source: "net", data: fresh };
        } catch {
            const cached = await this.storage.get(cacheKey);
            if (cached !== null) {
                return { source: "cache", data: cached };
            }
            throw new Error("network down and no cache");
        }
    }
}

const mem = new Map<string, string>();
const storage: StoragePort = {
    async get(k) { return mem.get(k) ?? null; },
    async set(k, v) { mem.set(k, v); },
};
let online = true;
const http: HttpPort = {
    async getText(u) {
        if (!online) throw new Error("offline");
        return "price=3200@" + u;
    },
};

const cli = new CrossClient(http, storage);
console.log(await cli.fetchWithCache("/eth"));
online = false;
console.log(await cli.fetchWithCache("/eth"));`, expected: `{"source":"net","data":"price=3200@/eth"}\n{"source":"cache","data":"price=3200@/eth"}` }
      ]
    },
    {
      id: "pitfalls",
      title: "11.4 常见跨端坑点",
      lead: "多端共享代码最容易隐性炸掉的三件事。",
      blocks: [
        { type: "table", headers: ["问题", "原因", "改法"], rows: [
          ["直接引入 DOM / Node 类型导致另一端编译报错", "核心包 <code>tsconfig</code> 引了 <code>dom</code> 或 <code>@types/node</code>", "核心层 <code>lib</code> 只开标准 ES，平台特有代码放独立适配器文件"],
          ["时间戳与大整数 JSON 序列化踩坑", "跨端通信走 JSON 时不支持原生 <code>bigint</code>（<code>JSON.stringify(10n)</code> 直接抛错）", "跨端传输 DTO 里大整数统一转成十进制 <code>string</code>"],
          ["定时器返回值类型冲突", "浏览器返回 <code>number</code>，Node 返回 <code>Timeout</code> 对象", "写成 <code>ReturnType&lt;typeof setTimeout&gt;</code> 兼容两端"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：检验跨端适配器设计、JSON 与 bigint 边界处理以及跨端客户端编写。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch11-c1",
      type: "chooser",
      title: "跨端 Storage 接口为何统一写成异步 Promise",
      desc: "哪怕浏览器 <code>localStorage</code> 是同步读写，跨端通用接口 <code>StorageAdapter.get</code> 仍应返回 <code>Promise&lt;string | null&gt;</code>，原因是：",
      options: [
        "同步方法在 TS 里不能写参数",
        "App / 小程序存储大多是异步 API；异步接口兼容同步实现，反之则行不通",
        "<code>Promise</code> 占内存更少",
        "为了兼容 <code>var</code>"
      ],
      answer: 1,
      explanation: "向下兼容最低公分母：异步签名同时适配 Web 同步、RN/小程序异步与 Node 文件 I/O。"
    },
    {
      id: "ts-ch11-c2",
      type: "chooser",
      title: "JSON 跨端传输 bigint 的限制",
      desc: "通过 HTTP / WebView 桥传递含 <code>bigint</code> 金额的对象时，直接调用 <code>JSON.stringify({ amount: 100n })</code> 会怎样？",
      options: [
        "自动序列化为 <code>\"100n\"</code>",
        "运行时抛出 <code>TypeError: Do not know how to serialize a BigInt</code>",
        "变成 <code>null</code>",
        "变成 <code>100</code>"
      ],
      answer: 1,
      explanation: "标准 JSON 不支持 BigInt，跨端传输前应显式转为字符串 <code>amount.toString()</code>。"
    },
    {
      id: "ts-ch11-c3",
      type: "chooser",
      title: "依赖反转（Dependency Inversion）在跨端中的体现",
      desc: "纯 TS 核心层通过构造函数接收 <code>HttpPort</code> 接口，而不是在内部直接 <code>import</code> 某平台的请求库，主要收益是：",
      options: [
        "可以不写类型注解",
        "核心逻辑零平台绑定，换端只需替换适配器，且单元测试可直接注入 Mock 对象",
        "能自动把 JS 翻译成 Rust",
        "减少接口数量"
      ],
      answer: 1,
      explanation: "核心业务依赖抽象接口而非具体实现，实现多端共享和纯内存可测。"
    },
    {
      id: "ts-ch11-c4",
      type: "chooser",
      title: "兼顾浏览器与 Node 的定时器变量类型",
      desc: "想在同时给 Web 和 Node 使用的共享代码中保存 <code>setTimeout</code> 返回的句柄，最稳妥的跨端类型写法是：",
      options: [
        "<code>any</code>",
        "<code>ReturnType&lt;typeof setTimeout&gt;</code>",
        "<code>bigint</code>",
        "<code>Promise&lt;void&gt;</code>"
      ],
      answer: 1,
      explanation: "<code>ReturnType&lt;typeof setTimeout&gt;</code> 会根据当前编译环境自动匹配 <code>number</code> 或 <code>NodeJS.Timeout</code>。"
    },
    {
      id: "ts-ch11-f1",
      type: "fill",
      title: "补全跨端大整数 JSON 传输格式转换",
      desc: "发送前把 <code>bigint</code> 转成字符串，收到后还原：",
      question: `const wire = { wei: amount.___() };\nconst restored: bigint = ___(wire.wei);`,
      blanks: ["toString", "BigInt"],
      explanation: "序列化前用 <code>.toString()</code>，反序列化后用 <code>BigInt(...)</code> 恢复。"
    },
    {
      id: "ts-ch11-f2",
      type: "fill",
      title: "声明跨端存储适配器接口",
      desc: "补全读取与写入方法签名：",
      question: `interface KVPort {\n  get(k: string): ___<string | null>;\n  set(k: string, v: string): Promise<___>;\n}`,
      blanks: ["Promise", "void"],
      explanation: "统一返回 <code>Promise&lt;string | null&gt;</code> 与 <code>Promise&lt;void&gt;</code>。"
    },
    {
      id: "ts-ch11-f3",
      type: "fill",
      title: "依赖注入平台适配器",
      desc: "通过构造器注入只读私有适配器实例：",
      question: `class SyncEngine {\n  constructor(private ___ port: KVPort) {}\n}`,
      blanks: ["readonly"],
      explanation: "<code>private readonly port: KVPort</code> 自动声明并赋值只读私有成员。"
    },
    {
      id: "ts-ch11-p1",
      type: "code",
      title: "实现带平台前缀隔离的跨端 KV 包装器",
      desc: "已定义 <code>interface RawKV { get(k: string): Promise&lt;string | null&gt;; set(k: string, v: string): Promise&lt;void&gt;; }</code>。请实现类 <code>ScopedKV</code>：构造器接收 <code>prefix: string</code> 与 <code>raw: RawKV</code>；提供 <code>getJson&lt;T&gt;(key: string): Promise&lt;T | null&gt;</code>（读出后若非 null 用 <code>JSON.parse</code> 解析）和 <code>setJson&lt;T&gt;(key: string, val: T): Promise&lt;void&gt;</code>（实际写入键名为 <code>`${prefix}:${key}`</code>）。",
      starterCode: `interface RawKV {
    get(k: string): Promise<string | null>;
    set(k: string, v: string): Promise<void>;
}

class ScopedKV {
    private readonly prefix: string;
    private readonly raw: RawKV;

    constructor(prefix: string, raw: RawKV) {
        this.prefix = prefix;
        this.raw = raw;
    }

    async getJson<T>(key: string): Promise<T | null> {
        // 读带前缀的键并 JSON.parse
        return null;
    }

    async setJson<T>(key: string, val: T): Promise<void> {
        // 写入带前缀的键并 JSON.stringify
    }
}`,
      referenceCode: `interface RawKV {
    get(k: string): Promise<string | null>;
    set(k: string, v: string): Promise<void>;
}

class ScopedKV {
    private readonly prefix: string;
    private readonly raw: RawKV;

    constructor(prefix: string, raw: RawKV) {
        this.prefix = prefix;
        this.raw = raw;
    }

    async getJson<T>(key: string): Promise<T | null> {
        const text = await this.raw.get(\`\${this.prefix}:\${key}\`);
        return text === null ? null : (JSON.parse(text) as T);
    }

    async setJson<T>(key: string, val: T): Promise<void> {
        await this.raw.set(\`\${this.prefix}:\${key}\`, JSON.stringify(val));
    }
}`,
      testLabels: ["写入读取带前缀键", "读取不存在键返回 null"],
      harness: `function __rep(idx: number, ok: boolean, actual: string, exp: string): void {
  if (ok) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const backing = new Map<string, string>();
const raw: RawKV = {
  async get(k) { return backing.get(k) ?? null; },
  async set(k, v) { backing.set(k, v); }
};
const kv = new ScopedKV("app1", raw);
await kv.setJson("cfg", { chain: 1 });
const got = await kv.getJson<{ chain: number }>("cfg");
__rep(0, backing.has("app1:cfg") && got?.chain === 1, String(got?.chain), "1");
const missing = await kv.getJson("none");
__rep(1, missing === null, String(missing), "null");`,
      explanation: "用适配器包装命名空间前缀与序列化，各端底层存储不需要关心 JSON 细节。"
    },
    {
      id: "ts-ch11-p2",
      type: "code",
      title: "跨端多网关降级调度器",
      desc: "编写异步函数 <code>fetchAcrossGateways&lt;T&gt;(gateways: readonly string[], fetcher: (baseUrl: string) => Promise&lt;T&gt;): Promise&lt;{ gateway: string; data: T }&gt;</code>：按顺序依次尝试各个网关，返回第一个成功的 <code>{ gateway, data }</code>；若全部失败，抛出 <code>Error(\"all gateways failed\")</code>。",
      starterCode: `async function fetchAcrossGateways<T>(
    gateways: readonly string[],
    fetcher: (baseUrl: string) => Promise<T>
): Promise<{ gateway: string; data: T }> {
    // 顺序容灾降级
    throw new Error("all gateways failed");
}`,
      referenceCode: `async function fetchAcrossGateways<T>(
    gateways: readonly string[],
    fetcher: (baseUrl: string) => Promise<T>
): Promise<{ gateway: string; data: T }> {
    for (const gw of gateways) {
        try {
            const data = await fetcher(gw);
            return { gateway: gw, data };
        } catch {
            continue;
        }
    }
    throw new Error("all gateways failed");
}`,
      testLabels: ["主网关挂了切备网关", "全挂抛出指定错误"],
      harness: `function __rep(idx: number, ok: boolean, actual: string, exp: string): void {
  if (ok) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const r0 = await fetchAcrossGateways(["https://g1", "https://g2"], async (u) => {
  if (u.endsWith("g1")) throw new Error("502");
  return 200;
});
__rep(0, r0.gateway === "https://g2" && r0.data === 200, JSON.stringify(r0), "g2:200");
let errMsg = "";
try {
  await fetchAcrossGateways(["https://g1"], async () => { throw new Error("down"); });
} catch (e) {
  errMsg = e instanceof Error ? e.message : "";
}
__rep(1, errMsg === "all gateways failed", errMsg, "all gateways failed");`,
      explanation: "跨端客户端常见策略：在纯逻辑层串联多网关顺位降级，不依赖平台网络实现细节。"
    }
  ]
};
