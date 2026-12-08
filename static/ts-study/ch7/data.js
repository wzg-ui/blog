window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch7",
  chapterNum: "第 7 章",
  prev: { dir: "ch6", label: "第 6 章 · 类与交易实战" },
  next: { dir: "ch8", label: "第 8 章 · 模块与进阶类型" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "实际写 TS 业务代码时，每天写得最多的不是手写 for 下标，而是解构、展开运算符、Map/Set、数组链式变换，以及用 as const 替代笨重的 enum。",
      blocks: [
        { type: "cards", items: [
          { icon: "{ }", title: "解构与不可变展开", desc: "一行从对象或数组里把需要的字段拆出来，用 { ...old, key: val } 生成新状态，绝不原地污染。" },
          { icon: "Map", title: "Map / Set 与高阶流水线", desc: "用 Set 去重、Map 做字典计数，配合 map/filter/reduce 与类型谓词收窄过滤结果。" },
          { icon: "const", title: "as const 常量断言", desc: "把数组或配置对象锁成深度只读字面量，再直接从值里反推出联合类型，比 enum 更轻量。" }
        ]},
        { type: "ol", items: [
          "<strong>7.1 解构赋值、重命名与展开更新</strong>",
          "<strong>7.2 Map、Set 与数组类型谓词过滤</strong>",
          "<strong>7.3 enum vs as const 常量断言</strong>",
          "<strong>7.4 常见错误汇总</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "destructuring",
      title: "7.1 解构赋值、重命名与展开更新",
      lead: "解构时别在冒号后面写类型注解——对象解构里的冒号是「起别名」，整个对象类型要写在花括号外面。",
      blocks: [
        { type: "syntax", html: `<span class="kw">const</span> { <span class="var">to</span>: <span class="var">receiver</span>, <span class="var">gas</span> = 21000 }: { to: <span class="ty">string</span>; gas?: <span class="ty">number</span> } = req;` },
        { type: "code", name: "ch7_destructure_spread.ts", code: `interface Profile {
    name: string;
    theme?: string;
    tags: readonly string[];
}

const base: Profile = { name: "Alice", tags: ["web", "ts"] };
const { name: userName, theme = "light" } = base;

// 不可变更新对象与数组（React / 状态管理最常见写法）
const updated: Profile = {
    ...base,
    theme: "dark",
    tags: [...base.tags, "rust"],
};

console.log(userName, theme, "新旧 tags 长度:", updated.tags.length, base.tags.length);`, expected: "Alice light 新旧 tags 长度: 3 2" },
        { type: "tip", kind: "warn", title: "浅拷贝注意嵌套引用", body: "<code>{ ...obj }</code> 只拷贝第一层属性；如果里面还嵌套了数组或子对象，改动子属性时必须像上面 <code>tags: [...base.tags, \"rust\"]</code> 一样单独展开那一层。" }
      ]
    },
    {
      id: "collections-pipeline",
      title: "7.2 Map、Set 与数组类型谓词过滤",
      lead: "用 arr.filter(x => x !== null) 过滤后，老写法 TS 有时仍觉得里面可能含 null；把回调写成类型谓词 (x): x is T 就能干脆利落地把类型收窄下来。",
      blocks: [
        { type: "code", name: "ch7_collections_filter.ts", code: `const rawTags = ["ETH", "USDT", "ETH", "SOL", "USDT"];
const uniqueTags = Array.from(new Set(rawTags));

const scores = new Map<string, number>([
    ["ETH", 95],
    ["SOL", 88],
]);
scores.set("BTC", 99);

const inputs: Array<string | null> = ["0x1", null, "0x2", null];
const validAddrs = inputs.filter((x): x is string => x !== null);

console.log("去重:", uniqueTags.join(","));
console.log("BTC分:", scores.get("BTC"), "有效地址数:", validAddrs.length);`, expected: "去重: ETH,USDT,SOL\nBTC分: 99 有效地址数: 2" }
      ]
    },
    {
      id: "as-const",
      title: "7.3 enum vs as const 常量断言",
      lead: "传统 TS enum 会额外编译出运行时双向对象；现代 TS 工程更流行直接写一个普通对象加 as const，既能当值遍历，又能用 typeof 反推联合类型。",
      blocks: [
        { type: "syntax", html: `<span class="kw">const</span> <span class="var">CHAINS</span> = [<span class="ty">"ETH"</span>, <span class="ty">"BNB"</span>, <span class="ty">"SOL"</span>] <span class="kw">as const</span>;\n<span class="kw">type</span> <span class="ty">Chain</span> = (<span class="kw">typeof</span> CHAINS)[<span class="ty">number</span>];  <span class="cmt">// "ETH" | "BNB" | "SOL"</span>` },
        { type: "code", name: "ch7_as_const.ts", code: `const ORDER_STATUS = {
    Pending: "PENDING",
    Paid: "PAID",
    Cancelled: "CANCELLED",
} as const;

type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

function canCancel(st: OrderStatus): boolean {
    return st === ORDER_STATUS.Pending;
}

console.log(canCancel("PENDING"), canCancel("PAID"));`, expected: "true false" }
      ]
    },
    {
      id: "pitfalls",
      title: "7.4 常见错误汇总",
      lead: "解构、过滤与常量断言常见报错。",
      blocks: [
        { type: "table", headers: ["问题", "错误写法", "正确写法"], rows: [
          ["解构冒号当成写类型", "<code>const { a: string } = obj;</code>", "<code>const { a }: { a: string } = obj;</code>"],
          ["<code>as const</code> 对象再改值", "<code>const cfg = { port: 80 } as const; cfg.port = 81;</code>", "它已变成深度 <code>readonly</code>，需要新对象请展开拷贝"],
          ["<code>Object.keys(obj)</code> 拿不到联合键", "<code>Object.keys</code> 为安全起见返回 <code>string[]</code>", "用 <code>for (const k of Object.keys(obj) as Array&lt;keyof typeof obj&gt;)</code> 或用 <code>Map</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习解构展开、Set/Map、类型谓词过滤与 as const。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch7-c1",
      type: "chooser",
      title: "对象解构里的冒号语义",
      desc: "代码 <code>const { id: userId } = user;</code> 在 TypeScript 中的真实含义是：",
      options: [
        "声明 <code>id</code> 的类型为 <code>userId</code>",
        "把 <code>user.id</code> 解构出来并重命名为局部变量 <code>userId</code>",
        "把 <code>userId</code> 赋值给 <code>user.id</code>",
        "语法错误"
      ],
      answer: 1,
      explanation: "对象解构内部的冒号是重命名语法；类型标注必须写在整个解构模式外面的冒号后面。"
    },
    {
      id: "ts-ch7-c2",
      type: "chooser",
      title: "从 as const 数组提取元素联合类型",
      desc: "已知 <code>const ROLES = [\"admin\", \"user\", \"guest\"] as const;</code>，怎样得到联合类型 <code>\"admin\" | \"user\" | \"guest\"</code>？",
      options: [
        "<code>keyof typeof ROLES</code>",
        "<code>(typeof ROLES)[number]</code>",
        "<code>ReturnType&lt;typeof ROLES&gt;</code>",
        "<code>ROLES[string]</code>"
      ],
      answer: 1,
      explanation: "元组类型用 <code>[number]</code> 索引访问即可拿到所有元素的联合类型。"
    },
    {
      id: "ts-ch7-c3",
      type: "chooser",
      title: "数组去重最快方式",
      desc: "把字符串数组 <code>items</code> 去重且保持原始出现顺序，标准现代写法是：",
      options: [
        "<code>Array.from(new Set(items))</code>",
        "<code>items.sort()</code>",
        "<code>new Map(items)</code>",
        "<code>items.join(\",\")</code>"
      ],
      answer: 0,
      explanation: "JS/TS 的 <code>Set</code> 按插入顺序保序且自动去重。"
    },
    {
      id: "ts-ch7-c4",
      type: "chooser",
      title: "不可变更新嵌套字段",
      desc: "要给 <code>state = { user: { name: \"A\" }, count: 1 }</code> 更新 <code>name</code> 而不改动原 <code>state</code> 与原 <code>state.user</code>，应写：",
      options: [
        "<code>const next = { ...state }; next.user.name = \"B\";</code>",
        "<code>const next = { ...state, user: { ...state.user, name: \"B\" } };</code>",
        "<code>Object.assign(state, { user: { name: \"B\" } });</code>",
        "<code>state.user.name = \"B\";</code>"
      ],
      answer: 1,
      explanation: "展开运算符是浅拷贝，修改嵌套对象 <code>user</code> 时需要连同 <code>user</code> 一起展开。"
    },
    {
      id: "ts-ch7-f1",
      type: "fill",
      title: "补全常量断言与键值类型推导",
      desc: "锁定枚举字典并推导出所有值的联合类型：",
      question: `const MODES = { Fast: "fast", Safe: "safe" } ___;\ntype ModeVal = (___ MODES)[keyof typeof MODES];`,
      blanks: ["as const", "typeof"],
      explanation: "用 <code>as const</code> 锁定字面量，再通过 <code>typeof</code> 获取常量对象的静态类型。"
    },
    {
      id: "ts-ch7-f2",
      type: "fill",
      title: "用类型谓词过滤掉 undefined",
      desc: "使过滤后的数组类型收窄为 <code>number[]</code>：",
      question: `const nums = [1, undefined, 3].filter((v): v ___ number => v !== undefined);`,
      blanks: ["is"],
      explanation: "在回调函数返回值处写 <code>v is number</code> 让 <code>filter</code> 产出精确类型。"
    },
    {
      id: "ts-ch7-f3",
      type: "fill",
      title: "对象解构带默认值与重命名",
      desc: "解构 <code>page</code> 重命名为 <code>pageNum</code>，未传时默认 <code>1</code>：",
      question: `function load(opts: { page?: number }) {\n  const { page___ pageNum = 1 } = opts;\n  return pageNum;\n}`,
      blanks: [":"],
      explanation: "先用 <code>page: pageNum</code> 重命名，再紧跟 <code>= 1</code> 指定默认值。"
    },
    {
      id: "ts-ch7-p1",
      type: "code",
      title: "不可变更新购物车项（只增不改原数组）",
      desc: "已定义 <code>interface CartItem { sku: string; qty: number; }</code>。请编写函数 <code>upsertItem(list: readonly CartItem[], sku: string, delta: number): CartItem[]</code>：若列表中已有该 <code>sku</code>，则返回一个新数组，其中对应项的 <code>qty</code> 增加 <code>delta</code>（不能直接修改原对象）；若没有，在末尾追加 <code>{ sku, qty: delta }</code>。",
      starterCode: `interface CartItem {
    sku: string;
    qty: number;
}

function upsertItem(list: readonly CartItem[], sku: string, delta: number): CartItem[] {
    // 不可变返回新数组
    return [];
}`,
      referenceCode: `interface CartItem {
    sku: string;
    qty: number;
}

function upsertItem(list: readonly CartItem[], sku: string, delta: number): CartItem[] {
    const exists = list.some((item) => item.sku === sku);
    if (!exists) {
        return [...list, { sku, qty: delta }];
    }
    return list.map((item) =>
        item.sku === sku ? { ...item, qty: item.qty + delta } : item
    );
}`,
      testLabels: ["新增 sku", "累加已有 sku 且不改原数据"],
      harness: `function __rep(idx: number, ok: boolean, actual: string, exp: string): void {
  if (ok) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const init: readonly CartItem[] = [{ sku: "A", qty: 1 }];
const n0 = upsertItem(init, "B", 2);
__rep(0, n0.length === 2 && init.length === 1 && n0[1].qty === 2, JSON.stringify(n0), "len=2");
const n1 = upsertItem(n0, "A", 3);
__rep(1, n1[0].qty === 4 && n0[0].qty === 1, JSON.stringify(n1), "A=4,orig=1");`,
      explanation: "用 <code>map</code> 返回新对象 <code>{ ...item, qty: item.qty + delta }</code> 即可保持不可变。"
    },
    {
      id: "ts-ch7-p2",
      type: "code",
      title: "清理去重并过滤非空标签",
      desc: "编写函数 <code>cleanTags(raw: readonly (string | null | undefined)[]): string[]</code>：过滤掉空值和 <code>trim()</code> 后为空串的项，全部转为小写后去重并返回（保持首次出现的顺序）。",
      starterCode: `function cleanTags(raw: readonly (string | null | undefined)[]): string[] {
    // 过滤、trim、转小写并利用 Set 去重
    return [];
}`,
      referenceCode: `function cleanTags(raw: readonly (string | null | undefined)[]): string[] {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of raw) {
        if (typeof item !== "string") continue;
        const norm = item.trim().toLowerCase();
        if (norm.length === 0 || seen.has(norm)) continue;
        seen.add(norm);
        out.push(norm);
    }
    return out;
}`,
      testLabels: ["去重并规范化大小写空格", "全空返回空数组"],
      harness: `function __rep(idx: number, actual: unknown, exp: unknown): void {
  const a = JSON.stringify(actual), e = JSON.stringify(exp);
  if (a === e) console.log("@@CASE_PASS:" + idx + ":" + a);
  else console.log("@@CASE_FAIL:" + idx + ":" + e + "|" + a);
}
__rep(0, cleanTags([" ETH ", null, "eth", "  ", undefined, "Rust"]), ["eth", "rust"]);
__rep(1, cleanTags([null, "   ", undefined]), []);`,
      explanation: "用 <code>Set</code> 记录已出现的规范化小写字符串即可实现保序去重。"
    }
  ]
};
