window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch4",
  chapterNum: "第 4 章",
  prev: { dir: "ch3", label: "第 3 章 · 联合类型与收窄" },
  next: { dir: "ch5", label: "第 5 章 · Promise 与异步" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "泛型相当于把「类型」也当成函数参数来传，写一次逻辑就能安全适配各种数据，不用退化成 any；工具类型则能从已有接口快速派生出编辑表单、映射表等变体。",
      blocks: [
        { type: "cards", items: [
          { icon: "<T>", title: "泛型函数与接口", desc: "像 C++ 模板一样保留输入与输出的关联类型，传入什么就精准推回什么。" },
          { icon: "extends", title: "泛型约束与 keyof", desc: "规定传入的类型必须带 id、或者只能取对象上真实存在的键名。" },
          { icon: "Pick", title: "常用内置工具类型", desc: "Partial、Pick、Omit、Record，避免为了微调字段重复复制粘贴接口。" }
        ]},
        { type: "ol", items: [
          "<strong>4.1 泛型函数与类型推断</strong>",
          "<strong>4.2 泛型约束（extends）与 keyof 交互演示</strong>",
          "<strong>4.3 实用工具类型：Partial / Pick / Omit / Record</strong>",
          "<strong>4.4 常见错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "generics",
      title: "4.1 泛型函数与类型推断",
      lead: "如果把参数和返回值都写成 any，写完出来就丢了字段提示；用类型变量 <T> 就能把输入类型原封不动传到输出。",
      blocks: [
        { type: "syntax", html: `<span class="kw">function</span> <span class="var">wrapResult</span>&lt;<span class="ty">T</span>&gt;(<span class="var">data</span>: <span class="ty">T</span>): { ok: <span class="ty">true</span>; data: <span class="ty">T</span> } {\n  <span class="kw">return</span> { ok: <span class="kw">true</span>, data };\n}` },
        { type: "code", name: "ch4_generics_basic.ts", code: `interface ApiRes<T = string> {
    ok: boolean;
    data: T;
}

function makeOk<T>(data: T): ApiRes<T> {
    return { ok: true, data };
}

const r0: ApiRes = { ok: true, data: "默认泛型为 string" };
const r1 = makeOk(42);
const r2 = makeOk({ hash: "0xabc", fee: 21000n });
console.log(r0.data, r1.data + 8, r2.data.hash);`, expected: "默认泛型为 string 50 0xabc" },
        { type: "tip", kind: "info", title: "C++ 模板对比", body: "和 C++ 不同，TS 泛型只在编译期做类型擦除检查，不会为每个类型生成多份二进制代码；也不允许在泛型内部直接写 <code>new T()</code>（运行时 <code>T</code> 已经不存在）。" }
      ]
    },
    {
      id: "constraints",
      title: "4.2 泛型约束与交互演示",
      lead: "有时候泛型不能「什么都能传」，比如要读对象的某个属性或者 length，就得用 extends 划出底线。",
      blocks: [
        { type: "stepAnim",
          id: "ts-generic-anim",
          title: "泛型约束与 keyof 查找追踪",
          sub: "观察 T 和 K extends keyof T 如何绑定并拦截拼错的字段名",
          scenarios: [
            {
              label: "合法读取对象字段",
              codeLines: [
                "function pickField<T, K extends keyof T>(obj: T, key: K): T[K] {",
                "  return obj[key];",
                "}",
                "const tx = { hash: '0x123', nonce: 7 };",
                "const n = pickField(tx, 'nonce');"
              ],
              steps: [
                {
                  hl: 4,
                  desc: "推断出 <code>tx</code> 的类型为 <code>{ hash: string; nonce: number }</code>。",
                  states: [
                    { name: "tx 类型", badge: "推断完成", value: "{ hash: string; nonce: number }", status: "active" },
                    { name: "keyof typeof tx", badge: "合法键联合", value: "'hash' | 'nonce'", status: "normal" }
                  ]
                },
                {
                  hl: 5,
                  desc: "调用 <code>pickField(tx, 'nonce')</code> 时，编译器分别绑定 <code>T</code> 与 <code>K</code>，并校验 <code>'nonce'</code> 是否属于 <code>keyof T</code>。",
                  states: [
                    { name: "T 绑定为", badge: "类型参数", value: "{ hash: string; nonce: number }", status: "active" },
                    { name: "K 绑定为", badge: "通过 extends 校验", value: "'nonce'", status: "ok" }
                  ]
                },
                {
                  hl: 2,
                  desc: "返回类型 <code>T[K]</code> 查表算出就是 <code>number</code>，所以变量 <code>n</code> 自动获得精确类型 <code>number</code>。",
                  states: [
                    { name: "返回值类型 T[K]", badge: "索引访问类型", value: "number", status: "ok" },
                    { name: "n 的运行值", badge: "7", value: "7", status: "ok" }
                  ]
                }
              ]
            },
            {
              label: "拼错字段名时编译报错",
              codeLines: [
                "function pickField<T, K extends keyof T>(obj: T, key: K): T[K] {",
                "  return obj[key];",
                "}",
                "const tx = { hash: '0x123', nonce: 7 };",
                "const bad = pickField(tx, 'nonc'); // 少打一个 e"
              ],
              steps: [
                {
                  hl: 4,
                  desc: "同样推导出 <code>keyof T</code> 为 <code>'hash' | 'nonce'</code>。",
                  states: [
                    { name: "允许的 K 集合", badge: "keyof T", value: "'hash' | 'nonce'", status: "normal" }
                  ]
                },
                {
                  hl: 5,
                  isError: true,
                  desc: "传入 <code>'nonc'</code> 不满足 <code>K extends 'hash' | 'nonce'</code>，编译期立刻拦截 TS2345！",
                  states: [
                    { name: "传入 key", badge: "TS2345 拦截", value: "'nonc' 不能赋给 'hash' | 'nonce'", status: "error" }
                  ]
                }
              ]
            }
          ]
        },
        { type: "code", name: "ch4_keyof_constraint.ts", code: `function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
    return obj[key];
}

const token = { symbol: "ETH", decimals: 18 };
const sym = getProp(token, "symbol");
const dec = getProp(token, "decimals");
console.log(sym, dec + 0);`, expected: "ETH 18" }
      ]
    },
    {
      id: "utility-types",
      title: "4.3 常用内置工具类型",
      lead: "日常写页面状态、更新补丁、字典映射，下面四个内置工具类型用得最多。",
      blocks: [
        { type: "table", headers: ["工具类型", "效果", "典型用途"], rows: [
          ["<code>Partial&lt;T&gt;</code>", "所有属性变成可选", "更新局部配置、草稿表单"],
          ["<code>Pick&lt;T, K&gt;</code>", "只挑选其中几个字段", "列表卡片只需要部分字段"],
          ["<code>Omit&lt;T, K&gt;</code>", "剔除指定字段", "创建数据时去掉自动生成的 <code>id</code>"],
          ["<code>Record&lt;K, V&gt;</code>", "键为 K、值为 V 的字典对象", "按币种符号存余额表"]
        ]},
        { type: "code", name: "ch4_utility_types.ts", code: `interface WalletConfig {
    chainId: number;
    rpcUrl: string;
    label: string;
}

type WalletPatch = Partial<WalletConfig>;
type WalletBadge = Pick<WalletConfig, "chainId" | "label">;
type BalanceMap = Record<"ETH" | "USDT", bigint>;

const patch: WalletPatch = { label: "主力钱包" };
const badge: WalletBadge = { chainId: 1, label: "主网" };
const balances: BalanceMap = { ETH: 2n, USDT: 500n };

console.log(patch.label, badge.chainId, balances.USDT);`, expected: "主力钱包 1 500" }
      ]
    },
    {
      id: "pitfalls",
      title: "4.4 常见错误汇总",
      lead: "泛型和工具类型踩坑备忘。",
      blocks: [
        { type: "table", headers: ["误区", "原因", "改法"], rows: [
          ["在泛型函数内直接写 <code>x.length</code>", "未加约束时 <code>T</code> 可能没有 <code>length</code>", "写 <code>&lt;T extends { length: number }&gt;</code>"],
          ["<code>Record&lt;string, number&gt;</code> 访问键未判空", "用普通 <code>string</code> 作键时查不存在的键得到 <code>undefined</code>", "先 <code>in</code> 判断或用 <code>Map</code> 配合 <code>?? 0</code>"],
          ["在 <code>.tsx</code> 中写单字母泛型报错", "<code>&lt;T&gt;</code> 会被 JSX 解析成标签", "写成 <code>&lt;T,&gt;</code> 或 <code>&lt;T extends unknown&gt;</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习泛型函数、keyof 约束与工具类型。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch4-c1",
      type: "chooser",
      title: "Partial<T> 的作用",
      desc: "给定 <code>interface User { id: number; name: string; }</code>，<code>Partial&lt;User&gt;</code> 等价于：",
      options: [
        "<code>{ readonly id: number; readonly name: string }</code>",
        "<code>{ id?: number; name?: string }</code>",
        "<code>{ id: number }</code>",
        "<code>Record&lt;string, User&gt;</code>"
      ],
      answer: 1,
      explanation: "<code>Partial&lt;T&gt;</code> 会把 <code>T</code> 的每个属性都加上可选修饰 <code>?</code>。"
    },
    {
      id: "ts-ch4-c2",
      type: "chooser",
      title: "keyof 操作符的结果",
      desc: "已知 <code>type Coin = { symbol: string; price: number; };</code>，那么 <code>keyof Coin</code> 的类型是：",
      options: [
        "<code>string</code>",
        "<code>string[]</code>",
        "<code>\"symbol\" | \"price\"</code>",
        "<code>string | number</code>"
      ],
      answer: 2,
      explanation: "<code>keyof T</code> 提取对象类型所有键名构成的字面量联合类型。"
    },
    {
      id: "ts-ch4-c3",
      type: "chooser",
      title: "从接口剔除自动字段",
      desc: "新增一条交易记录时还不知道 <code>id</code>，想从 <code>TxRecord</code>（含 id/to/amount）去掉 <code>id</code>，应写：",
      options: [
        "<code>Pick&lt;TxRecord, \"id\"&gt;</code>",
        "<code>Omit&lt;TxRecord, \"id\"&gt;</code>",
        "<code>Exclude&lt;TxRecord, \"id\"&gt;</code>",
        "<code>Readonly&lt;TxRecord&gt;</code>"
      ],
      answer: 1,
      explanation: "<code>Omit&lt;T, K&gt;</code> 用于从对象类型中排除指定属性。"
    },
    {
      id: "ts-ch4-c4",
      type: "chooser",
      title: "泛型约束语法",
      desc: "要求泛型参数 <code>T</code> 必须至少包含 <code>id: number</code> 属性，应如何声明函数？",
      options: [
        "<code>function f&lt;T implements { id: number }&gt;(x: T)</code>",
        "<code>function f&lt;T extends { id: number }&gt;(x: T)</code>",
        "<code>function f&lt;T: { id: number }&gt;(x: T)</code>",
        "<code>function f&lt;T = { id: number }&gt;(x: T)</code>"
      ],
      answer: 1,
      explanation: "TS 中泛型约束统一使用关键字 <code>extends</code>。"
    },
    {
      id: "ts-ch4-f1",
      type: "fill",
      title: "补全泛型首元素函数",
      desc: "编写返回数组第一个元素或 <code>undefined</code> 的泛型函数：",
      question: `function first<___>(arr: readonly ___[]): T | undefined {\n  return arr[0];\n}`,
      blanks: ["T", "T"],
      explanation: "在函数名后声明 <code>&lt;T&gt;</code>，并在参数中使用 <code>readonly T[]</code>。"
    },
    {
      id: "ts-ch4-f2",
      type: "fill",
      title: "用 Record 定义链名映射",
      desc: "创建一个以链 ID 字符串 <code>\"1\" | \"56\"</code> 为键、链名称为值的对象类型：",
      question: `type ChainNames = ___<"1" | "56", string>;`,
      blanks: ["Record"],
      explanation: "<code>Record&lt;K, V&gt;</code> 用于构造键值对映射对象。"
    },
    {
      id: "ts-ch4-f3",
      type: "fill",
      title: "补全 Pick 提取字段",
      desc: "从 <code>Tx</code> 中仅挑选 <code>to</code> 和 <code>amount</code> 两个字段：",
      question: `interface Tx { hash: string; to: string; amount: bigint; }\ntype TxSummary = ___<Tx, "to" | "amount">;`,
      blanks: ["Pick"],
      explanation: "<code>Pick&lt;T, K&gt;</code> 从对象类型中挑出指定键名集合。"
    },
    {
      id: "ts-ch4-p1",
      type: "code",
      title: "实现泛型按键分组计数（Map）",
      desc: "编写泛型函数 <code>countByKey&lt;T, K extends keyof T&gt;(items: readonly T[], key: K): Map&lt;T[K], number&gt;</code>，统计每个属性值出现的次数。",
      starterCode: `function countByKey<T, K extends keyof T>(items: readonly T[], key: K): Map<T[K], number> {
    const counts = new Map<T[K], number>();
    // 遍历统计
    return counts;
}`,
      referenceCode: `function countByKey<T, K extends keyof T>(items: readonly T[], key: K): Map<T[K], number> {
    const counts = new Map<T[K], number>();
    for (const item of items) {
        const val = item[key];
        counts.set(val, (counts.get(val) ?? 0) + 1);
    }
    return counts;
}`,
      testLabels: ["按 token 分组", "空数组"],
      harness: `function __rep(idx: number, ok: boolean, actual: string, exp: string): void {
  if (ok) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const data = [{ token: "ETH", v: 1 }, { token: "USDT", v: 2 }, { token: "ETH", v: 3 }];
const m = countByKey(data, "token");
__rep(0, m.get("ETH") === 2 && m.get("USDT") === 1, \`ETH=\${m.get("ETH")},USDT=\${m.get("USDT")}\`, "ETH=2,USDT=1");
const empty = countByKey([] as Array<{ token: string }>, "token");
__rep(1, empty.size === 0, String(empty.size), "0");`,
      explanation: "注意使用 <code>counts.get(val) ?? 0</code> 安全兜底缺失键。"
    },
    {
      id: "ts-ch4-p2",
      type: "code",
      title: "使用 Partial 更新不可变配置",
      desc: "已定义 <code>interface NodeCfg { url: string; timeoutMs: number; retries: number; }</code>，请编写函数 <code>mergeConfig(base: NodeCfg, patch: Partial&lt;NodeCfg&gt;): NodeCfg</code> 返回合并后的新对象（不能修改原 <code>base</code>）。",
      starterCode: `interface NodeCfg {
    url: string;
    timeoutMs: number;
    retries: number;
}

function mergeConfig(base: NodeCfg, patch: Partial<NodeCfg>): NodeCfg {
    // 返回新配置对象
    return base;
}`,
      referenceCode: `interface NodeCfg {
    url: string;
    timeoutMs: number;
    retries: number;
}

function mergeConfig(base: NodeCfg, patch: Partial<NodeCfg>): NodeCfg {
    return {
        url: patch.url ?? base.url,
        timeoutMs: patch.timeoutMs ?? base.timeoutMs,
        retries: patch.retries ?? base.retries,
    };
}`,
      testLabels: ["仅覆盖 timeoutMs", "空补丁不改原对象", "覆盖 retries=0"],
      harness: `function __rep(idx: number, ok: boolean, actual: string, exp: string): void {
  if (ok) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const base: NodeCfg = { url: "https://rpc.example", timeoutMs: 3000, retries: 2 };
const c0 = mergeConfig(base, { timeoutMs: 5000 });
__rep(0, c0.url === base.url && c0.timeoutMs === 5000 && base.timeoutMs === 3000, JSON.stringify(c0), "timeoutMs=5000");
const c1 = mergeConfig(base, {});
__rep(1, c1 !== base && c1.retries === 2, "cloned", "cloned");
const c2 = mergeConfig(base, { retries: 0 });
__rep(2, c2.retries === 0, String(c2.retries), "0");`,
      explanation: "用 <code>??</code> 而不是 <code>||</code>，这样 <code>retries: 0</code> 也能正确覆盖原值（也可以直接对象展开 <code>{ ...base, ...patch }</code>，但若补丁显式传 <code>undefined</code> 则逐字段 <code>??</code> 更稳）。"
    }
  ]
};
