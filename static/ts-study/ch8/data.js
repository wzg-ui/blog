window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch8",
  chapterNum: "第 8 章",
  prev: { dir: "ch7", label: "第 7 章 · 解构与集合" },
  next: { dir: "ch9", label: "第 9 章 · 交互状态机与事件总线" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "从单个文件走向中大型工程，你需要搞懂模块导入导出（尤其是 import type）、进阶类型体操里的条件类型与 infer、satisfies 关键字，以及 .d.ts 和 tsconfig.json 在管什么。",
      blocks: [
        { type: "cards", items: [
          { icon: "import", title: "ESM 模块与 import type", desc: "用 import type 只引入类型定义，打包成 JS 时会被整行擦除，零运行时体积也防循环引用。" },
          { icon: "infer", title: "条件类型、infer 与映射", desc: "让类型系统做一次「模式匹配」，自动提取数组元素类型或函数返回值类型。" },
          { icon: "tsconfig", title: "satisfies 与工程配置", desc: "satisfies 既验证配置符合契约，又不会把字面量类型抹宽；顺带理清 strict 与 .d.ts。" }
        ]},
        { type: "ol", items: [
          "<strong>8.1 模块化与 import type</strong>",
          "<strong>8.2 条件类型、infer 与映射类型</strong>",
          "<strong>8.3 satisfies 与 .d.ts / tsconfig 要点</strong>",
          "<strong>8.4 常见错误汇总</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "modules",
      title: "8.1 模块化与 import type",
      lead: "一个文件只要顶层写了 import 或 export，TS 就把它当成独立模块（不再污染全局命名空间）。引入纯接口或 type 别名时，强烈建议加上 type 修饰。",
      blocks: [
        { type: "syntax", html: `<span class="kw">import type</span> { TransferReq } <span class="kw">from</span> <span class="ty">"./types"</span>;\n<span class="kw">import</span> { sendTx, <span class="kw">type</span> TxReceipt } <span class="kw">from</span> <span class="ty">"./wallet"</span>;\n<span class="kw">export type</span> { TransferReq };` },
        { type: "tip", kind: "info", title: "为什么分清 import 和 import type", body: "某些打包工具（如 Vite / esbuild）每次只单独翻译一个文件。如果写 <code>import { SomeInterface }</code> 却没写 <code>type</code>，打包器不知道它只是个类型，可能会在产物里留下无效导入导致运行时报错。" }
      ]
    },
    {
      id: "type-level",
      title: "8.2 条件类型、infer 与映射类型",
      lead: "条件类型长得跟三元运算符一模一样：T extends U ? X : Y；再搭配 infer 就能把嵌套在泛型里的内部类型「抓」出来。",
      blocks: [
        { type: "syntax", html: `<span class="kw">type</span> <span class="ty">UnwrapArray</span>&lt;<span class="ty">T</span>&gt; = <span class="ty">T</span> <span class="kw">extends</span> <span class="kw">readonly</span> (<span class="kw">infer</span> <span class="ty">E</span>)[] ? <span class="ty">E</span> : <span class="ty">T</span>;\n<span class="kw">type</span> <span class="ty">Flags</span>&lt;<span class="ty">T</span>&gt; = { [<span class="ty">K</span> <span class="kw">in</span> <span class="kw">keyof</span> <span class="ty">T</span>]: <span class="ty">boolean</span> };` },
        { type: "code", name: "ch8_conditional_infer.ts", code: `type ElementOf<T> = T extends readonly (infer E)[] ? E : T;
type Nullable<T> = { [K in keyof T]: T[K] | null };

interface Order {
    id: string;
    total: number;
}

type TagItem = ElementOf<readonly ["hot", "new"]>; // "hot" | "new"
type DraftOrder = Nullable<Order>;

const t: TagItem = "hot";
const d: DraftOrder = { id: "ord_1", total: null };
console.log(t, d.id, d.total);`, expected: "hot ord_1 null" },
        { type: "tip", kind: "info", title: "分布式条件类型提醒", body: "当 <code>T</code> 是联合类型（比如 <code>\"a\" | \"b\"</code>）且写在裸类型参数位置时，条件类型会自动拆成每个成员分别判断再合并。不想被拆开时可以用方括号包一下：<code>[T] extends [U]</code>。" }
      ]
    },
    {
      id: "satisfies-dts",
      title: "8.3 satisfies 与 .d.ts / tsconfig 要点",
      lead: "写配置对象时，写 : Config 会丢掉具体字面量提示；改用 satisfies Config 既能检查拼写，又保留精确推断。",
      blocks: [
        { type: "code", name: "ch8_satisfies.ts", code: `type RouteMap = Record<string, { path: string; auth: boolean }>;

const ROUTES = {
    home: { path: "/", auth: false },
    tsCourse: { path: "/ts-study/", auth: true },
} satisfies RouteMap;

// 如果上面写成 const ROUTES: RouteMap = ...，这里 ROUTES.tsCourse 就不会有精确键名自动补全
console.log(ROUTES.tsCourse.path, ROUTES.home.auth);`, expected: "/ts-study/ false" },
        { type: "table", headers: ["配置 / 文件", "核心作用", "推荐值"], rows: [
          ["<code>tsconfig: strict</code>", "总开关，启用严格空值、严格函数类型与禁隐式 any", "<code>true</code>（新项目必开）"],
          ["<code>tsconfig: noUncheckedIndexedAccess</code>", "数组/字典按索引取值自动带 <code>| undefined</code>", "<code>true</code>（大幅减少越界崩溃）"],
          ["<code>tsconfig: verbatimModuleSyntax</code>", "强制显式写 <code>import type</code>", "<code>true</code>（配合现代打包器）"],
          ["<code>xxx.d.ts</code> 声明文件", "给纯 JS 库或全局变量（如 <code>declare const VERSION: string;</code>）补类型描述", "只放类型与 <code>declare</code>，不放可执行代码"]
        ]}
      ]
    },
    {
      id: "pitfalls",
      title: "8.4 常见错误汇总",
      lead: "工程化与进阶类型常见误区。",
      blocks: [
        { type: "table", headers: ["问题", "原因", "怎么改"], rows: [
          ["<code>.d.ts</code> 里写了函数实现报错", "声明文件只描述签名，不能含运行时代码", "把实现放回 <code>.ts</code>，<code>.d.ts</code> 只写 <code>declare function ...</code>"],
          ["用 <code>as Config</code> 强转绕过了漏字段检查", "<code>as</code> 是强制断言，可能掩盖少写字段的 bug", "优先使用 <code>satisfies Config</code> 做非破坏性校验"],
          ["条件类型把联合类型拆散了", "裸泛型参数触发分布特性", "改写为 <code>[T] extends [U]</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习 import type、条件类型 infer、映射类型与 satisfies。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch8-c1",
      type: "chooser",
      title: "import type 的作用",
      desc: "写 <code>import type { User } from \"./user\";</code> 相比普通 <code>import</code> 有什么优势？",
      options: [
        "允许在代码里写 <code>new User()</code>",
        "告诉编译器和打包器这只是纯类型，编译成 JS 时会整行擦除，零运行时依赖也避免循环引用",
        "可以把 JS 库自动转成 TS",
        "运行期加快解析速度"
      ],
      answer: 1,
      explanation: "<code>import type</code> 在编译后完全消失，安全用于纯类型引用。"
    },
    {
      id: "ts-ch8-c2",
      type: "chooser",
      title: "satisfies 与冒号标注的区别",
      desc: "用 <code>const cfg = { port: 3000, mode: \"dev\" } satisfies Record&lt;string, string | number&gt;;</code> 后，读取 <code>cfg.port</code> 的推断类型是：",
      options: [
        "<code>string | number</code>",
        "<code>3000</code>（或精确字面量/number，不会退化成 string | number）",
        "<code>any</code>",
        "<code>unknown</code>"
      ],
      answer: 1,
      explanation: "<code>satisfies</code> 只做合规检查而不抹宽原有精确类型，所以 <code>cfg.port.toFixed()</code> 可以直接调用。"
    },
    {
      id: "ts-ch8-c3",
      type: "chooser",
      title: "infer 关键字能出现在哪里",
      desc: "TypeScript 中的 <code>infer</code> 关键字只能写在：",
      options: [
        "普通函数的 <code>if</code> 语句里",
        "条件类型的 <code>extends</code> 子句右侧（如 <code>T extends Promise&lt;infer U&gt; ? U : T</code>）",
        "<code>class</code> 构造器内部",
        "<code>.json</code> 配置文件里"
      ],
      answer: 1,
      explanation: "<code>infer</code> 专门用于在条件类型的 <code>extends</code> 分支中声明待推导的类型变量。"
    },
    {
      id: "ts-ch8-c4",
      type: "chooser",
      title: ".d.ts 文件的定位",
      desc: "关于类型声明文件 <code>global.d.ts</code>，以下说法正确的是：",
      options: [
        "里面可以写具体的 <code>console.log</code> 实现逻辑",
        "只用来声明全局变量、模块或纯 JS 库的类型签名，不产出运行时 JS 代码",
        "必须用 <code>rustc</code> 编译",
        "不能使用 <code>interface</code>"
      ],
      answer: 1,
      explanation: "<code>.d.ts</code> 是纯声明文件，只能放类型声明和 <code>declare</code>。"
    },
    {
      id: "ts-ch8-f1",
      type: "fill",
      title: "提取 Promise 内部类型",
      desc: "利用条件类型与 <code>infer</code> 手写简化版 <code>MyAwaited&lt;T&gt;</code>：",
      question: `type MyAwaited<T> = T ___ Promise<___ U> ? U : T;`,
      blanks: ["extends", "infer"],
      explanation: "条件类型固定搭配为 <code>T extends 模式&lt;infer U&gt; ? U : T</code>。"
    },
    {
      id: "ts-ch8-f2",
      type: "fill",
      title: "用 satisfies 校验常量对象",
      desc: "检查配色表满足字典约束同时保留键名提示：",
      question: `const COLORS = { ok: "#16a34a", err: "#dc2626" } ___ Record<"ok" | "err", string>;`,
      blanks: ["satisfies"],
      explanation: "<code>satisfies</code> 兼顾接口校验与字面量精确推导。"
    },
    {
      id: "ts-ch8-f3",
      type: "fill",
      title: "把对象所有键映射成只读",
      desc: "补全映射类型实现 <code>MyReadonly&lt;T&gt;</code>：",
      question: `type MyReadonly<T> = {\n  ___ [K in ___ T]: T[K];\n};`,
      blanks: ["readonly", "keyof"],
      explanation: "遍历对象键使用 <code>[K in keyof T]</code>，前面加 <code>readonly</code>。"
    },
    {
      id: "ts-ch8-p1",
      type: "code",
      title: "实现带映射类型的字段只读冻结工具",
      desc: "请定义映射类型 <code>DeepFlags&lt;T&gt;</code> 把对象 <code>T</code> 的每个键映射为 <code>boolean</code>，并实现函数 <code>buildFlags&lt;T extends object&gt;(obj: T, activeKeys: readonly (keyof T)[]): DeepFlags&lt;T&gt;</code>：生成一个对象，<code>activeKeys</code> 里包含的键设为 <code>true</code>，其余键设为 <code>false</code>。",
      starterCode: `type DeepFlags<T> = { [K in keyof T]: boolean };

function buildFlags<T extends object>(obj: T, activeKeys: readonly (keyof T)[]): DeepFlags<T> {
    // 遍历 Object.keys(obj) 构造结果对象
    return {} as DeepFlags<T>;
}`,
      referenceCode: `type DeepFlags<T> = { [K in keyof T]: boolean };

function buildFlags<T extends object>(obj: T, activeKeys: readonly (keyof T)[]): DeepFlags<T> {
    const activeSet = new Set<PropertyKey>(activeKeys);
    const out = {} as DeepFlags<T>;
    for (const k of Object.keys(obj) as Array<keyof T>) {
        out[k] = activeSet.has(k);
    }
    return out;
}`,
      testLabels: ["部分激活", "全部未激活"],
      harness: `function __rep(idx: number, actual: unknown, exp: unknown): void {
  const a = JSON.stringify(actual), e = JSON.stringify(exp);
  if (a === e) console.log("@@CASE_PASS:" + idx + ":" + a);
  else console.log("@@CASE_FAIL:" + idx + ":" + e + "|" + a);
}
const sample = { name: "x", age: 18, vip: true };
__rep(0, buildFlags(sample, ["name", "vip"]), { name: true, age: false, vip: true });
__rep(1, buildFlags(sample, []), { name: false, age: false, vip: false });`,
      explanation: "<code>Object.keys</code> 返回 <code>string[]</code>，在函数内部先用 <code>as Array&lt;keyof T&gt;</code> 收窄键名后再填入 <code>DeepFlags&lt;T&gt;</code>。"
    },
    {
      id: "ts-ch8-p2",
      type: "code",
      title: "使用 satisfies 校验并查询多环境配置",
      desc: "已定义 <code>interface EnvEntry { url: string; timeoutMs: number; }</code>。请声明满足 <code>Record&lt;\"dev\" | \"prod\", EnvEntry&gt;</code> 的常量 <code>ENV_TABLE</code>（用 <code>satisfies</code>，其中 dev 的 timeoutMs 为 5000，prod 为 2000），并实现 <code>getTimeout(env: keyof typeof ENV_TABLE): number</code> 返回对应超时时间。",
      starterCode: `interface EnvEntry {
    url: string;
    timeoutMs: number;
}

// 1. 定义 const ENV_TABLE = { ... } satisfies Record<"dev" | "prod", EnvEntry>;

function getTimeout(env: "dev" | "prod"): number {
    return 0;
}`,
      referenceCode: `interface EnvEntry {
    url: string;
    timeoutMs: number;
}

const ENV_TABLE = {
    dev: { url: "http://localhost:8787", timeoutMs: 5000 },
    prod: { url: "https://blog.piemm.net", timeoutMs: 2000 },
} satisfies Record<"dev" | "prod", EnvEntry>;

function getTimeout(env: keyof typeof ENV_TABLE): number {
    return ENV_TABLE[env].timeoutMs;
}`,
      testLabels: ["dev=5000", "prod=2000"],
      harness: `function __rep(idx: number, actual: number, exp: number): void {
  if (actual === exp) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
__rep(0, getTimeout("dev"), 5000);
__rep(1, getTimeout("prod"), 2000);`,
      explanation: "用 <code>satisfies</code> 校验结构后，<code>keyof typeof ENV_TABLE</code> 依然保留精确的 <code>\"dev\" | \"prod\"</code>。"
    }
  ]
};
