window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch6",
  chapterNum: "第 6 章",
  prev: { dir: "ch5", label: "第 5 章 · Promise 与异步" },
  next: { dir: "ch7", label: "第 7 章 · 解构与集合操作" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "最后一章把前面学的全部串起来：用 class 封装一个带余额校验与日志记录的本地钱包连接器，并用严格的类型把 DApp 发起交易的完整流程写通。",
      blocks: [
        { type: "cards", items: [
          { icon: "class", title: "类与访问控制", desc: "public、private、readonly 让外部代码没法直接乱改内部状态或私钥字段。" },
          { icon: "Err", title: "自定义错误与断言", desc: "继承 Error 写出带错误码的异常，让前端能区分「余额不足」和「用户取消签名」。" },
          { icon: "DApp", title: "完整综合建模", desc: "把 Address、bigint、判别联合和 async/await 组合起来实现微型交易发送器。" }
        ]},
        { type: "ol", items: [
          "<strong>6.1 class 访问修饰符与 implements</strong>",
          "<strong>6.2 自定义错误类与状态返回</strong>",
          "<strong>6.3 综合示例：迷你钱包转账流水</strong>",
          "<strong>6.4 常见错误</strong>",
          "<strong>练习题</strong>：共 9 题（含实战大题）"
        ]}
      ]
    },
    {
      id: "classes",
      title: "6.1 class 访问修饰符与 implements",
      lead: "相比普通对象字面量，class 适合既有内部状态（比如非公开账户余额）又要暴露固定方法供页面调用的模块。",
      blocks: [
        { type: "syntax", html: `<span class="kw">class</span> <span class="ty">WalletClient</span> {\n  <span class="kw">private</span> balance: <span class="ty">bigint</span>;\n  <span class="kw">readonly</span> address: <span class="ty">\`0x\${string}\`</span>;\n  <span class="kw">constructor</span>(address: <span class="ty">\`0x\${string}\`</span>, initial: <span class="ty">bigint</span>) { ... }\n}` },
        { type: "code", name: "ch6_class_ledger.ts", code: `type Address = \`0x\${string}\`;

interface Signer {
    readonly address: Address;
    getBalance(): bigint;
}

class LocalSigner implements Signer {
    readonly address: Address;
    private balance: bigint;

    constructor(address: Address, initialBalance: bigint) {
        this.address = address;
        this.balance = initialBalance;
    }

    getBalance(): bigint {
        return this.balance;
    }

    send(to: Address, amount: bigint): string {
        if (amount <= 0n) throw new Error("amount must be > 0");
        if (this.balance < amount) throw new Error("insufficient");
        this.balance -= amount;
        return \`0xtx_\${this.address}_to_\${to}_\${amount}\`;
    }
}

const s = new LocalSigner("0xAlice", 1000n);
console.log(s.send("0xBob", 300n));
console.log("剩余:", s.getBalance());`, expected: "0xtx_0xAlice_to_0xBob_300\n剩余: 700" },
        { type: "tip", kind: "info", title: "private 是编译期保护", body: "TS 的 <code>private</code> 在编译成 JS 后就看不见了，主要是给开发时防误用；如果确实要运行时绝对私有，JS 原生支持 <code>#balance</code> 私有字段语法。" }
      ]
    },
    {
      id: "errors",
      title: "6.2 自定义错误与返回值建模",
      lead: "在前端业务里，除了 throw 异常，也很流行直接返回一个带 ok 标签的联合对象，像 Rust 的 Result 一样显式提醒调用方处理失败。",
      blocks: [
        { type: "code", name: "ch6_result_style.ts", code: `type TxResult =
    | { ok: true; hash: \`0x\${string}\` }
    | { ok: false; code: "USER_REJECTED" | "LOW_BALANCE"; reason: string };

async function tryBroadcast(allow: boolean, balance: bigint, amount: bigint): Promise<TxResult> {
    if (!allow) {
        return { ok: false, code: "USER_REJECTED", reason: "用户取消了签名" };
    }
    if (balance < amount) {
        return { ok: false, code: "LOW_BALANCE", reason: "余额不足" };
    }
    return { ok: true, hash: \`0xhash_\${amount}\` };
}

const r1 = await tryBroadcast(false, 100n, 50n);
const r2 = await tryBroadcast(true, 100n, 50n);
console.log(r1.ok ? r1.hash : r1.code);
console.log(r2.ok ? r2.hash : r2.code);`, expected: "USER_REJECTED\n0xhash_50" }
      ]
    },
    {
      id: "capstone",
      title: "6.3 综合示例：网页发起转账流水",
      lead: "把前五章的模板字面量类型、接口、bigint、class 和 async/await 合并成一条完整流程。",
      blocks: [
        { type: "code", name: "ch6_capstone.ts", code: `type Address = \`0x\${string}\`;

interface TransferReq {
    to: Address;
    amount: bigint;
    nonce?: number;
}

class MiniProvider {
    private nextNonce = 0;

    async submit(req: TransferReq): Promise<{ hash: Address; nonce: number }> {
        if (req.amount <= 0n) {
            throw new Error("amount must be positive");
        }
        const usedNonce = req.nonce ?? this.nextNonce++;
        return {
            hash: \`0x\${usedNonce}_\${req.amount}\`,
            nonce: usedNonce,
        };
    }
}

const provider = new MiniProvider();
console.log(await provider.submit({ to: "0xUniswap", amount: 500n }));
console.log(await provider.submit({ to: "0xBinance", amount: 200n }));`, expected: `{"hash":"0x0_500","nonce":0}\n{"hash":"0x1_200","nonce":1}` }
      ]
    },
    {
      id: "pitfalls",
      title: "6.4 常见错误汇总",
      lead: "用 class 封装业务组件时的常见陷阱。",
      blocks: [
        { type: "table", headers: ["问题", "表现", "正确做法"], rows: [
          ["解构或传出方法时 <code>this</code> 丢失", "把 <code>obj.method</code> 传给回调后内部 <code>this</code> 变成 <code>undefined</code>", "改用箭头函数方法 <code>send = () => { ... }</code> 或 <code>.bind(this)</code>"],
          ["把 <code>private</code> 当成运行期加密", "<code>private</code> 编译成 JS 后仍可被外部强读", "真需运行期隔离用原生私有字段 <code>#secret</code>"],
          ["<code>extends Error</code> 忘了调 <code>super(msg)</code>", "TS2377：访问 <code>this</code> 前必须先调用 super", "在构造器首行写 <code>super(msg)</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：综合检验类、访问权限、Result 风格联合与异步交易建模。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch6-c1",
      type: "chooser",
      title: "private 与 readonly 修饰符",
      desc: "希望类的 <code>address</code> 字段在构造完成后只读可看、<code>secret</code> 字段只能在类内部读取修改，应分别标注为：",
      options: [
        "<code>readonly</code> 和 <code>private</code>",
        "<code>const</code> 和 <code>let</code>",
        "<code>static</code> 和 <code>public</code>",
        "<code>protected</code> 和 <code>readonly</code>"
      ],
      answer: 0,
      explanation: "<code>readonly</code> 允许外部读但禁改；<code>private</code> 限制只能在当前类内部访问。"
    },
    {
      id: "ts-ch6-c2",
      type: "chooser",
      title: "class 实现接口的关键字",
      desc: "要求类 <code>EthWallet</code> 必须具备接口 <code>Signer</code> 规定的全部属性和方法，类声明应写：",
      options: [
        "<code>class EthWallet inherits Signer</code>",
        "<code>class EthWallet implements Signer</code>",
        "<code>class EthWallet : Signer</code>",
        "<code>class EthWallet typeof Signer</code>"
      ],
      answer: 1,
      explanation: "TS 中类实现接口使用 <code>implements</code> 关键字。"
    },
    {
      id: "ts-ch6-c3",
      type: "chooser",
      title: "Result 风格返回对象的优势",
      desc: "相比直接 <code>throw Error</code>，返回 <code>{ ok: true; value: T } | { ok: false; code: string }</code> 最主要的好处是：",
      options: [
        "让内存占用减少一半",
        "函数返回类型里直接写明了可能失败，调用方必须收窄 <code>res.ok</code> 才能取 <code>value</code>",
        "不需要再写 if 判断",
        "会自动重发三次网络请求"
      ],
      answer: 1,
      explanation: "异常在 TS 函数签名里是看不出来的，而联合返回类型能强迫调用方处理失败分支。"
    },
    {
      id: "ts-ch6-c4",
      type: "chooser",
      title: "自定义 Error 子类",
      desc: "当自定义类 <code>class RpcError extends Error</code> 时，构造器里需要写什么才能正确继承基类初始化？",
      options: [
        "<code>this.init(message);</code>",
        "<code>super(message);</code>",
        "<code>Error.call(message);</code>",
        "不需要写任何东西"
      ],
      answer: 1,
      explanation: "派生类构造函数中必须先调用 <code>super(...)</code> 才能访问 <code>this</code>。"
    },
    {
      id: "ts-ch6-f1",
      type: "fill",
      title: "补全类实现接口",
      desc: "让 <code>MemStore</code> 类实现 <code>Store</code> 接口并设置只读标签：",
      question: `interface Store { readonly name: string; }\nclass MemStore ___ Store {\n  ___ name: string;\n  constructor(name: string) { this.name = name; }\n}`,
      blanks: ["implements", "readonly"],
      explanation: "类实现接口用 <code>implements</code>，只读属性加 <code>readonly</code>。"
    },
    {
      id: "ts-ch6-f2",
      type: "fill",
      title: "补全继承 Error 的构造调用",
      desc: "自定义带错误码的钱包异常类：",
      question: `class WalletError extends Error {\n  constructor(public code: string, msg: string) {\n    ___(msg);\n  }\n}`,
      blanks: ["super"],
      explanation: "在子类构造器第一行调用 <code>super(msg)</code> 初始化父类 <code>Error</code>。"
    },
    {
      id: "ts-ch6-f3",
      type: "fill",
      title: "补全 Result 联合收窄判断",
      desc: "安全读取 <code>TxResult</code> 中的交易哈希或错误原因：",
      question: `type R = { ok: true; hash: string } | { ok: false; err: string };\nfunction format(r: R): string {\n  return r.___ ? r.hash : r.err;\n}`,
      blanks: ["ok"],
      explanation: "通过判别属性 <code>r.ok</code> 即可自动收窄为成功分支或失败分支。"
    },
    {
      id: "ts-ch6-p1",
      type: "code",
      title: "实现带余额保护的 Account 类",
      desc: "请实现类 <code>Account</code>：构造函数接收 <code>owner: `0x${string}`</code> 和 <code>initial: bigint</code>（存入私有字段）；提供 <code>balanceOf(): bigint</code> 与 <code>transferTo(target: Account, amount: bigint): boolean</code>（当 <code>amount > 0n</code> 且余额足够时扣减自己并增加对方余额返回 <code>true</code>，否则返回 <code>false</code>）。",
      starterCode: `class Account {
    readonly owner: \`0x\${string}\`;
    private balance: bigint;

    constructor(owner: \`0x\${string}\`, initial: bigint) {
        this.owner = owner;
        this.balance = initial;
    }

    balanceOf(): bigint {
        return this.balance;
    }

    transferTo(target: Account, amount: bigint): boolean {
        // 补充校验与转账逻辑
        return false;
    }
}`,
      referenceCode: `class Account {
    readonly owner: \`0x\${string}\`;
    private balance: bigint;

    constructor(owner: \`0x\${string}\`, initial: bigint) {
        this.owner = owner;
        this.balance = initial;
    }

    balanceOf(): bigint {
        return this.balance;
    }

    transferTo(target: Account, amount: bigint): boolean {
        if (amount <= 0n || this.balance < amount) {
            return false;
        }
        this.balance -= amount;
        target.balance += amount;
        return true;
    }
}`,
      testLabels: ["正常转账", "余额不足失败", "金额<=0失败"],
      harness: `function __rep(idx: number, ok: boolean, actual: string, exp: string): void {
  if (ok) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const a = new Account("0xA", 500n);
const b = new Account("0xB", 100n);
const ok0 = a.transferTo(b, 200n);
__rep(0, ok0 && a.balanceOf() === 300n && b.balanceOf() === 300n, \`\${ok0}:\${a.balanceOf()},\${b.balanceOf()}\`, "true:300,300");
const ok1 = a.transferTo(b, 400n);
__rep(1, !ok1 && a.balanceOf() === 300n, String(ok1), "false");
const ok2 = a.transferTo(b, 0n);
__rep(2, !ok2 && a.balanceOf() === 300n, String(ok2), "false");`,
      explanation: "同一类的不同实例之间在 TS 中可以直接访问彼此的 <code>private</code> 属性（如 <code>target.balance += amount</code>）。"
    },
    {
      id: "ts-ch6-p2",
      type: "code",
      title: "异步交易发送器（带 Result 返回）",
      desc: "已定义 <code>type SendRes = { ok: true; hash: `0x${string}` } | { ok: false; err: string };</code>。请编写异步函数 <code>dispatchTx(to: `0x${string}`, amount: bigint, rpc: (to: `0x${string}`, v: bigint) => Promise<`0x${string}`>): Promise<SendRes></code>：若 <code>amount <= 0n</code> 直接返回 <code>{ ok: false, err: \"invalid amount\" }</code>；否则调用 <code>await rpc(to, amount)</code>，成功返回 <code>{ ok: true, hash }</code>，若 <code>rpc</code> 抛错捕获后返回 <code>{ ok: false, err: msg }</code>。",
      starterCode: `type SendRes = { ok: true; hash: \`0x\${string}\` } | { ok: false; err: string };

async function dispatchTx(
    to: \`0x\${string}\`,
    amount: bigint,
    rpc: (to: \`0x\${string}\`, v: bigint) => Promise<\`0x\${string}\`>
): Promise<SendRes> {
    // 实现校验、异步调用与异常包装
    return { ok: false, err: "todo" };
}`,
      referenceCode: `type SendRes = { ok: true; hash: \`0x\${string}\` } | { ok: false; err: string };

async function dispatchTx(
    to: \`0x\${string}\`,
    amount: bigint,
    rpc: (to: \`0x\${string}\`, v: bigint) => Promise<\`0x\${string}\`>
): Promise<SendRes> {
    if (amount <= 0n) {
        return { ok: false, err: "invalid amount" };
    }
    try {
        const hash = await rpc(to, amount);
        return { ok: true, hash };
    } catch (e) {
        return { ok: false, err: e instanceof Error ? e.message : String(e) };
    }
}`,
      testLabels: ["成功返回 hash", "amount<=0 拦截", "RPC 抛错转 Result"],
      harness: `function __rep(idx: number, ok: boolean, actual: string, exp: string): void {
  if (ok) console.log("@@CASE_PASS:" + idx + ":" + actual);
  else console.log("@@CASE_FAIL:" + idx + ":" + exp + "|" + actual);
}
const r0 = await dispatchTx("0x1", 10n, async () => "0xdeadbeef");
__rep(0, r0.ok && r0.hash === "0xdeadbeef", JSON.stringify(r0), "ok:0xdeadbeef");
const r1 = await dispatchTx("0x1", 0n, async () => "0x1");
__rep(1, !r1.ok && r1.err === "invalid amount", JSON.stringify(r1), "invalid amount");
const r2 = await dispatchTx("0x1", 5n, async () => { throw new Error("nonce too low"); });
__rep(2, !r2.ok && r2.err === "nonce too low", JSON.stringify(r2), "nonce too low");`,
      explanation: "把底层可能 throw 的 RPC 调用收口为显式的 <code>SendRes</code> 联合，是前端/SDK 开发非常稳妥的模式。"
    }
  ]
};
