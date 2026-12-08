window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch2",
  chapterNum: "第 2 章",
  prev: { dir: "ch1", label: "第 1 章 · 基础类型与 bigint" },
  next: { dir: "ch3", label: "第 3 章 · 联合类型与收窄" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "写网页和对接钱包时，最怕把参数对象字段拼错或者把普通字符串当钱包地址传进去。这一章用函数类型、interface、type 和模板字面量把格式卡死。",
      blocks: [
        { type: "cards", items: [
          { icon: "fn()", title: "函数参数与返回值", desc: "标清楚输入参数、可选参数与返回值类型，调用方少传字段立刻红线。" },
          { icon: "{}", title: "interface 与 type", desc: "给转账请求、交易回执这类结构化对象定契约，配合 readonly 和可选字段。" },
          { icon: "0x", title: "模板字面量类型", desc: "直接写出 `0x${string}`，让编译期替你拦住不带 0x 前缀的假地址。" }
        ]},
        { type: "ol", items: [
          "<strong>2.1 函数类型、可选与默认参数</strong>",
          "<strong>2.2 interface 与 type 别名</strong>",
          "<strong>2.3 模板字面量类型与 0x 地址约束</strong>",
          "<strong>2.4 常见错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "functions",
      title: "2.1 函数类型、可选与默认参数",
      lead: "TS 要求函数参数必须标类型（strict 模式下不许隐式 any）；返回值多数能自动推断，但公开函数建议写出来。",
      blocks: [
        { type: "syntax", html: `<span class="kw">function</span> <span class="var">calcFee</span>(<span class="var">gas</span>: <span class="ty">bigint</span>, <span class="var">tip</span>: <span class="ty">bigint</span> = 0n, <span class="var">note</span>?: <span class="ty">string</span>): <span class="ty">bigint</span> {\n  <span class="kw">return</span> gas + tip;\n}` },
        { type: "ul", items: [
          "<code>tip: bigint = 0n</code>：带默认值的参数，不传时自动用 <code>0n</code>。",
          "<code>note?: string</code>：可选参数，在函数体内它的类型其实是 <code>string | undefined</code>。",
          "<code>...fees: bigint[]</code>：剩余参数（Rest Parameters），把任意多个实参收进数组。",
          "函数也可以作为参数传入（回调），写成 <code>(x: number) => string</code>。"
        ]},
        { type: "code", name: "ch2_functions.ts", code: `function formatAmount(amount: bigint, symbol = "ETH", decimals?: number): string {
    const dec = decimals ?? 18;
    return \`\${amount} \${symbol} (decimals=\${dec})\`;
}

function sumFees(...fees: bigint[]): bigint {
    return fees.reduce((acc, f) => acc + f, 0n);
}

const applyFee = (base: number, rate: (n: number) => number): number => {
    return base + rate(base);
};

console.log(formatAmount(2n));
console.log(formatAmount(500n, "USDT", 6));
console.log("总手续费:", sumFees(10n, 25n, 5n));
console.log("含费总额:", applyFee(100, (x) => x * 0.03));`, expected: "2 ETH (decimals=18)\n500 USDT (decimals=6)\n总手续费: 40\n含费总额: 103" }
      ]
    },
    {
      id: "interfaces",
      title: "2.2 interface 与 type 别名",
      lead: "当需要反复传一个包含好几个字段的对象（比如一笔转账请求），用 interface 或 type 给它定一张「字段清单」。",
      blocks: [
        { type: "h2", text: "interface 定义对象结构" },
        { type: "syntax", html: `<span class="kw">interface</span> <span class="ty">TransferReq</span> {\n  <span class="kw">readonly</span> to: <span class="ty">string</span>;\n  amount: <span class="ty">bigint</span>;\n  memo?: <span class="ty">string</span>;\n}` },
        { type: "code", name: "ch2_interface.ts", code: `interface TransferReq {
    readonly from: string;
    to: string;
    amount: bigint;
    memo?: string;
}

function previewTx(req: TransferReq): string {
    const note = req.memo ? \` [\${req.memo}]\` : "";
    return \`\${req.from} -> \${req.to}: \${req.amount}\${note}\`;
}

const tx: TransferReq = {
    from: "0xAlice",
    to: "0xBob",
    amount: 500n
};
console.log(previewTx(tx));
console.log(previewTx({ from: "0xA", to: "0xB", amount: 10n, memo: "午饭" }));`, expected: "0xAlice -> 0xBob: 500\n0xA -> 0xB: 10 [午饭]" },
        { type: "h2", text: "接口继承（extends）与交叉类型（&）" },
        { type: "code", name: "ch2_extends_intersection.ts", code: `interface BaseTx {
    readonly chainId: number;
    from: string;
}

interface SignedTx extends BaseTx {
    signature: string;
}

type WithTimestamp = { createdAt: number };
type StampedTx = SignedTx & WithTimestamp;

const item: StampedTx = {
    chainId: 1,
    from: "0xAlice",
    signature: "0xsig",
    createdAt: 1700000000
};
console.log(item.chainId, item.from, item.createdAt);`, expected: "1 0xAlice 1700000000" },
        { type: "h2", text: "interface 和 type 的区别" },
        { type: "table", headers: ["特性", "interface", "type"], rows: [
          ["描述对象结构", "支持（最常用）", "支持"],
          ["继承 / 组合", "<code>interface B extends A</code>", "<code>type B = A & { ... }</code>"],
          ["联合类型 / 元组 / 模板字符串", "不支持", "<strong>必须用 type</strong>"],
          ["同名自动合并", "会合并声明", "报错重复定义"]
        ]}
      ]
    },
    {
      id: "template-literal",
      title: "2.3 模板字面量类型与 0x 地址约束",
      lead: "这是博客里写小狐狸钱包转账代码时用过的第一行技巧：用字符串模板语法直接拼出一个类型规则。",
      blocks: [
        { type: "syntax", html: `<span class="kw">type</span> <span class="ty">Address</span> = <span class="ty">\`0x\${string}\`</span>;\n<span class="kw">type</span> <span class="ty">ChainEvent</span> = <span class="ty">\`on\${Capitalize&lt;"transfer" | "approve"&gt;}\`</span>;` },
        { type: "p", html: "<code>`0x${string}`</code> 的意思是：<strong>凡是这个类型的值，必须是字符串，而且必须以 <code>0x</code> 开头</strong>。传 <code>\"1234\"</code> 进去在编译期就直接拦下。" },
        { type: "code", name: "ch2_address_type.ts", code: `type Address = \`0x\${string}\`;

interface TxPayload {
    to: Address;
    value: bigint;
}

function buildPayload(to: Address, value: bigint): TxPayload {
    if (value <= 0n) {
        throw new Error("amount must be positive");
    }
    return { to, value };
}

const p = buildPayload("0x71C7656EC7ab88b098defB751B7401B5f6d8976F", 100n);
console.log("to:", p.to);
console.log("value:", p.value);`, expected: "to: 0x71C7656EC7ab88b098defB751B7401B5f6d8976F\nvalue: 100" },
        { type: "tip", kind: "info", title: "编译期约束 vs 运行时校验", body: "<code>`0x${string}`</code> 只能在写代码时拦住写死的错误字符串；如果地址是用户在网页输入框里临时填的，仍要在运行时用正则或校验函数检查长度和字符是否合法。" }
      ]
    },
    {
      id: "pitfalls",
      title: "2.4 常见错误汇总",
      lead: "写接口与函数签名时常见的四类报错。",
      blocks: [
        { type: "table", headers: ["报错现象", "原因", "改法"], rows: [
          ["TS2345 类型不兼容", "把普通 <code>string</code> 传给 <code>Address</code>", "确保值以 <code>0x</code> 开头或经过类型守卫校验"],
          ["TS2741 缺少必选属性", "创建对象漏写了非可选字段", "补齐字段，或在 interface 中改为 <code>field?: T</code>"],
          ["TS2532 对象可能为 undefined", "直接对可选属性调用方法（如 <code>req.memo.trim()</code>）", "写成 <code>req.memo?.trim()</code> 或先判断"],
          ["TS2540 只读属性不能修改", "给 <code>readonly</code> 字段重新赋值", "在构造新对象时替换，不要原地赋值"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习函数签名、interface 可选/只读与模板字面量类型。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch2-c1",
      type: "chooser",
      title: "模板字面量类型匹配",
      desc: "已知 <code>type Address = `0x${string}`;</code>，下列哪个赋值可以编译通过？",
      options: [
        "<code>const a: Address = \"71C765\";</code>",
        "<code>const a: Address = \"0X71C7\";</code>",
        "<code>const a: Address = \"0xabc123\";</code>",
        "<code>const a: Address = 0x123;</code>"
      ],
      answer: 2,
      explanation: "大小写敏感，必须是以小写 <code>0x</code> 开头的字符串。"
    },
    {
      id: "ts-ch2-c2",
      type: "chooser",
      title: "可选属性的实际类型",
      desc: "在 <code>interface User { name: string; age?: number; }</code> 中，读取 <code>user.age</code> 得到的类型是：",
      options: [
        "<code>number</code>",
        "<code>number | null</code>",
        "<code>number | undefined</code>",
        "<code>never</code>"
      ],
      answer: 2,
      explanation: "可选属性 <code>?</code> 等价于允许该属性缺省或值为 <code>undefined</code>。"
    },
    {
      id: "ts-ch2-c3",
      type: "chooser",
      title: "什么时候必须用 type",
      desc: "下列哪种场景无法用 <code>interface</code> 直接写，必须使用 <code>type</code>？",
      options: [
        "定义含有三个字段的用户对象",
        "给字符串联合 <code>\"pending\" | \"confirmed\"</code> 起别名",
        "继承另一个对象接口并增加一个字段",
        "声明只读属性"
      ],
      answer: 1,
      explanation: "<code>interface</code> 只能描述对象或函数结构，联合类型与基本类型别名必须用 <code>type</code>。"
    },
    {
      id: "ts-ch2-c4",
      type: "chooser",
      title: "空值合并运算符 ??",
      desc: "假设 <code>const tip = 0;</code>，那么 <code>tip ?? 10</code> 与 <code>tip || 10</code> 的结果分别是：",
      options: [
        "<code>0</code> 和 <code>10</code>",
        "<code>10</code> 和 <code>10</code>",
        "<code>0</code> 和 <code>0</code>",
        "<code>10</code> 和 <code>0</code>"
      ],
      answer: 0,
      explanation: "<code>??</code> 只在左侧是 <code>null</code> 或 <code>undefined</code> 时才回退右侧；<code>0</code> 会保留。"
    },
    {
      id: "ts-ch2-f1",
      type: "fill",
      title: "定义只读和可选字段",
      desc: "补全交易回执接口：<code>txHash</code> 只读，<code>blockNumber</code> 可选：",
      question: `interface Receipt {\n  ___ txHash: string;\n  blockNumber___ number;\n}`,
      blanks: ["readonly", "?:"],
      explanation: "只读用 <code>readonly</code>，可选属性在属性名后加 <code>?:</code>。"
    },
    {
      id: "ts-ch2-f2",
      type: "fill",
      title: "限制网络事件名格式",
      desc: "用模板字面量类型限定事件名必须以 <code>eth_</code> 开头：",
      question: `type RpcMethod = ___;`,
      blanks: ["`eth_${string}`"],
      explanation: "模板字面量类型写法为 <code>`eth_${string}`</code>。"
    },
    {
      id: "ts-ch2-f3",
      type: "fill",
      title: "回调函数类型注解",
      desc: "声明一个接收两个 <code>number</code>、返回 <code>boolean</code> 的比较函数类型：",
      question: `type Comparator = (a: number, b: number) ___ boolean;`,
      blanks: ["=>"],
      explanation: "TS 函数类型签名使用胖箭头 <code>=></code> 连接参数列表和返回类型。"
    },
    {
      id: "ts-ch2-p1",
      type: "code",
      title: "创建带默认 gasPrice 的转账负载",
      desc: "已声明 <code>type Address = `0x${string}`;</code> 与 <code>interface TransferInput { to: Address; amount: bigint; gasPrice?: bigint; }</code>，请编写函数 <code>normalizeTx(input: TransferInput): { to: Address; amount: bigint; gasPrice: bigint }</code>：若未传 <code>gasPrice</code>，默认填 <code>20n</code>；若 <code>amount <= 0n</code> 抛出 <code>Error(\"invalid amount\")</code>。",
      starterCode: `type Address = \`0x\${string}\`;

interface TransferInput {
    to: Address;
    amount: bigint;
    gasPrice?: bigint;
}

function normalizeTx(input: TransferInput): { to: Address; amount: bigint; gasPrice: bigint } {
    // 补充校验与默认值
    return { to: input.to, amount: input.amount, gasPrice: 20n };
}`,
      referenceCode: `type Address = \`0x\${string}\`;

interface TransferInput {
    to: Address;
    amount: bigint;
    gasPrice?: bigint;
}

function normalizeTx(input: TransferInput): { to: Address; amount: bigint; gasPrice: bigint } {
    if (input.amount <= 0n) {
        throw new Error("invalid amount");
    }
    return {
        to: input.to,
        amount: input.amount,
        gasPrice: input.gasPrice ?? 20n,
    };
}`,
      testLabels: ["默认 gasPrice", "显式 gasPrice=35n", "amount=0n 抛错"],
      harness: `function __rep(idx: number, ok: boolean, actual: string, exp: string): void {
  if (ok) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const r0 = normalizeTx({ to: "0xabc", amount: 100n });
__rep(0, r0.to === "0xabc" && r0.amount === 100n && r0.gasPrice === 20n, r0.gasPrice.toString(), "20");
const r1 = normalizeTx({ to: "0xdef", amount: 50n, gasPrice: 35n });
__rep(1, r1.gasPrice === 35n, r1.gasPrice.toString(), "35");
let threw = false;
try { normalizeTx({ to: "0x1", amount: 0n }); } catch (e) { threw = e instanceof Error && e.message === "invalid amount"; }
__rep(2, threw, threw ? "threw" : "no-throw", "threw");`,
      explanation: "使用 <code>input.gasPrice ?? 20n</code> 处理可选默认值（注意不能用 <code>||</code>，因为 <code>0n</code> 也应保留）。"
    },
    {
      id: "ts-ch2-p2",
      type: "code",
      title: "带前缀校验的地址缩写工具",
      desc: "请编写函数 <code>shortAddr(addr: `0x${string}`): string</code>：如果地址长度小于等于 10 原样返回；否则返回「前 6 个字符 + <code>...</code> + 后 4 个字符」（如 <code>0x1234...abcd</code>）。",
      starterCode: `function shortAddr(addr: \`0x\${string}\`): string {
    // 返回缩写结果
    return addr;
}`,
      referenceCode: `function shortAddr(addr: \`0x\${string}\`): string {
    if (addr.length <= 10) {
        return addr;
    }
    return addr.slice(0, 6) + "..." + addr.slice(-4);
}`,
      testLabels: ["长地址缩写", "短地址原样返回", "刚好10位原样"],
      harness: `function __rep(idx: number, actual: string, exp: string): void {
  if (actual === exp) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
__rep(0, shortAddr("0x1234567890abcdef"), "0x1234...cdef");
__rep(1, shortAddr("0x1234"), "0x1234");
__rep(2, shortAddr("0x12345678"), "0x12345678");`,
      explanation: "<code>addr.slice(0, 6)</code> 取前 6 位，<code>addr.slice(-4)</code> 取末尾 4 位。"
    }
  ]
};
