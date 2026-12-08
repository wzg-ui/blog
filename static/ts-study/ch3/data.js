window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch3",
  chapterNum: "第 3 章",
  prev: { dir: "ch2", label: "第 2 章 · 函数与接口" },
  next: { dir: "ch4", label: "第 4 章 · 泛型与工具类型" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "联合类型让一个变量可以装多种候选形态，而类型收窄（Narrowing）则让编译器沿着 if / switch 分支自动推断「此时此刻它只可能是哪一种」。",
      blocks: [
        { type: "cards", items: [
          { icon: "A|B", title: "联合与字面量", desc: "用竖线把合法状态钉死，如 \"pending\" | \"success\" | \"failed\"，绝不会出现拼写错别字。" },
          { icon: "if", title: "类型收窄守卫", desc: "通过 typeof、in、判别标签或自定义 is 守卫，让编译器在分支内精准解锁专属属性。" },
          { icon: "never", title: "穷举漏网检查", desc: "给 switch 的 default 分支兜一个 never 变量，以后多加一种状态没处理时编译直接提醒。" }
        ]},
        { type: "ol", items: [
          "<strong>3.1 联合类型与字面量类型</strong>",
          "<strong>3.2 类型收窄：typeof / in / unknown</strong>",
          "<strong>3.3 判别联合与交互步进演示</strong>",
          "<strong>3.4 常见错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "unions",
      title: "3.1 联合类型与字面量类型",
      lead: "在 JS 里大家常拿字符串代表状态，一不小心把 \"confirmed\" 拼成 \"comfirmed\" 也没人管。TS 把具体字符串直接当类型。",
      blocks: [
        { type: "syntax", html: `<span class="kw">type</span> <span class="ty">TxStatus</span> = <span class="ty">"pending"</span> | <span class="ty">"confirmed"</span> | <span class="ty">"reverted"</span>;\n<span class="kw">type</span> <span class="ty">ChainId</span> = 1 | 56 | 137;` },
        { type: "code", name: "ch3_union_literal.ts", code: `type TxStatus = "pending" | "confirmed" | "reverted";

function statusLabel(st: TxStatus): string {
    switch (st) {
        case "pending":
            return "打包中";
        case "confirmed":
            return "已上链";
        case "reverted":
            return "执行回滚";
    }
}

console.log(statusLabel("pending"));
console.log(statusLabel("confirmed"));`, expected: "打包中\n已上链" }
      ]
    },
    {
      id: "narrowing",
      title: "3.2 类型收窄：typeof / in / unknown",
      lead: "收到未知数据时，不要用 any 跳过检查，改用 unknown，再靠 if 判断一步步缩小它的范围。",
      blocks: [
        { type: "h2", text: "四种常见收窄手段" },
        { type: "table", headers: ["写法", "适用场景", "分支内收窄效果"], rows: [
          ["<code>typeof x === \"string\"</code>", "原始类型区分", "<code>x</code> 变为 <code>string</code>"],
          ["<code>Array.isArray(x)</code>", "区分数组与普通对象", "<code>x</code> 变为数组"],
          ["<code>\"txHash\" in obj</code>", "对象成员区分", "<code>obj</code> 收窄为包含 <code>txHash</code> 的分支"],
          ["<code>function isX(v: unknown): v is X</code>", "自定义类型谓词", "条件为真时外部直接认定为 <code>X</code>"]
        ]},
        { type: "code", name: "ch3_narrowing.ts", code: `function parseGas(raw: number | string): bigint {
    if (typeof raw === "number") {
        return BigInt(Math.floor(raw));
    }
    // 走到这里，TS 已经确定 raw 只能是 string
    return BigInt(raw.trim());
}

function isEthAddr(v: unknown): v is \`0x\${string}\` {
    return typeof v === "string" && v.startsWith("0x") && v.length >= 4;
}

const sample: unknown = "0xAbC1";
console.log(parseGas(25.9), parseGas(" 42 "));
console.log("是否合法:", isEthAddr(sample) ? sample.toLowerCase() : "非法");`, expected: "25 42\n是否合法: 0xabc1" },
        { type: "h2", text: "in 操作符与 instanceof 收窄" },
        { type: "code", name: "ch3_in_instanceof.ts", code: `type WalletRes = { hash: string } | { reason: string };

function printRes(res: WalletRes | Error): void {
    if (res instanceof Error) {
        console.log("Error:", res.message);
        return;
    }
    if ("hash" in res) {
        console.log("Sent:", res.hash);
    } else {
        console.log("Denied:", res.reason);
    }
}

printRes({ hash: "0x999" });
printRes({ reason: "rejected" });
printRes(new Error("timeout"));`, expected: "Sent: 0x999\nDenied: rejected\nError: timeout" }
      ]
    },
    {
      id: "discriminated",
      title: "3.3 判别联合与交互步进演示",
      lead: "给联合里的每个对象加一个同名的固定标签字段（比如 kind），TS 就能只凭一次 switch / if 拆出完全不同的字段集合。",
      blocks: [
        { type: "stepAnim",
          id: "ts-narrow-anim",
          title: "判别联合类型收窄追踪",
          sub: "观察变量 p 的编译期推断类型如何沿分支逐行收缩",
          scenarios: [
            {
              label: "正常处理全部分支",
              codeLines: [
                "type Pay = { kind: 'eth'; wei: bigint } | { kind: 'card'; last4: string };",
                "function describe(p: Pay): string {",
                "  if (p.kind === 'eth') {",
                "    return 'ETH: ' + p.wei.toString();",
                "  }",
                "  return 'Card: ****' + p.last4;",
                "}"
              ],
              steps: [
                {
                  hl: 2,
                  desc: "进入函数时，<code>p</code> 的类型是完整的联合类型 <code>EthPay | CardPay</code>，此时不能直接读 <code>p.wei</code> 或 <code>p.last4</code>。",
                  states: [
                    { name: "p (参数)", badge: "联合未收窄", value: "{ kind: 'eth'; wei: bigint } | { kind: 'card'; last4: string }", status: "active" },
                    { name: "可用公共字段", badge: "仅交集", value: "p.kind", status: "normal" }
                  ]
                },
                {
                  hl: 3,
                  desc: "检查判别标签 <code>p.kind === 'eth'</code>：因为两个候选类型的 <code>kind</code> 字面量互不重叠，编译器立刻把分支内部锁定。",
                  states: [
                    { name: "条件判断", badge: "Type Guard", value: "p.kind === 'eth'", status: "mut" },
                    { name: "剩余分支候选", badge: "仅剩 1 项", value: "{ kind: 'eth'; wei: bigint }", status: "active" }
                  ]
                },
                {
                  hl: 4,
                  desc: "在 <code>if</code> 块内部，<code>p</code> 已收窄为 <code>{ kind: 'eth'; wei: bigint }</code>，安全访问 <code>p.wei</code>。",
                  states: [
                    { name: "p (if 分支内)", badge: "已收窄", value: "{ kind: 'eth'; wei: bigint }", status: "ok" },
                    { name: "返回类型检查", badge: "string", value: "'ETH: ' + p.wei.toString()", status: "ok" }
                  ]
                },
                {
                  hl: 6,
                  desc: "因为前面已经 <code>return</code> 了 <code>'eth'</code> 分支，走到第 6 行时 <code>p</code> 被自动排除为只剩 <code>CardPay</code>，访问 <code>p.last4</code> 完全合法。",
                  states: [
                    { name: "p (剩余流分析)", badge: "自动收窄", value: "{ kind: 'card'; last4: string }", status: "ok" },
                    { name: "未覆盖分支", badge: "never", value: "无遗漏", status: "ok" }
                  ]
                }
              ]
            },
            {
              label: "新增分支后靠 never 抓漏",
              codeLines: [
                "type Pay = { kind: 'eth'; wei: bigint } | { kind: 'card'; last4: string } | { kind: 'usdt'; net: string };",
                "function describe(p: Pay): string {",
                "  switch (p.kind) {",
                "    case 'eth': return 'ETH';",
                "    case 'card': return 'Card';",
                "    default: const _x: never = p; return _x;",
                "  }",
                "}"
              ],
              steps: [
                {
                  hl: 1,
                  desc: "团队后来在联合里新加了一种支付方式 <code>{ kind: 'usdt'; net: string }</code>，但忘了同步更新 <code>describe</code> 函数。",
                  states: [
                    { name: "Pay 联合", badge: "3 个变体", value: "'eth' | 'card' | 'usdt'", status: "active" }
                  ]
                },
                {
                  hl: [4, 5],
                  desc: "<code>switch</code> 只处理了 <code>'eth'</code> 和 <code>'card'</code>，落入 <code>default</code> 时，<code>p</code> 还剩下一个未处理变体。",
                  states: [
                    { name: "p (进入 default)", badge: "剩余类型", value: "{ kind: 'usdt'; net: string }", status: "mut" }
                  ]
                },
                {
                  hl: 6,
                  isError: true,
                  desc: "尝试把剩余的 <code>p</code> 赋值给 <code>never</code> 时立刻触发编译报错（TS2322），迫使你在上线前补全 <code>case 'usdt'</code>！",
                  states: [
                    { name: "const _x: never = p", badge: "TS2322 编译拦住", value: "不能将类型 { kind: 'usdt'; net: string } 分配给 never", status: "error" }
                  ]
                }
              ]
            }
          ]
        },
        { type: "code", name: "ch3_discriminated.ts", code: `type ChainAction =
    | { kind: "transfer"; to: string; amount: bigint }
    | { kind: "approve"; spender: string; limit: bigint };

function summarize(act: ChainAction): string {
    switch (act.kind) {
        case "transfer":
            return \`转账 \${act.amount} 给 \${act.to}\`;
        case "approve":
            return \`授权 \${act.spender} 额度 \${act.limit}\`;
        default: {
            const _exhaustive: never = act;
            return _exhaustive;
        }
    }
}

console.log(summarize({ kind: "transfer", to: "0xBob", amount: 50n }));
console.log(summarize({ kind: "approve", spender: "0xUniswap", limit: 1000n }));`, expected: "转账 50 给 0xBob\n授权 0xUniswap 额度 1000" }
      ]
    },
    {
      id: "pitfalls",
      title: "3.4 常见错误汇总",
      lead: "联合类型收窄时常见的几个陷阱。",
      blocks: [
        { type: "table", headers: ["问题", "错误原因", "正确做法"], rows: [
          ["TS2339 属性不存在", "没有收窄直接访问某一个变体的属性", "先判断 <code>typeof</code> / <code>in</code> 或判别标签 <code>kind</code>"],
          ["<code>typeof null === \"object\"</code>", "JS 历史遗留：null 的 typeof 也是 object", "判对象前先加 <code>v !== null && typeof v === \"object\"</code>"],
          ["回调函数里收窄失效", "在外部变量收窄后，在异步回调内部 TS 认为外部变量可能被重赋值", "先存进局部 <code>const local = x;</code> 再用"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习联合类型、收窄守卫与 never 穷举检查。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch3-c1",
      type: "chooser",
      title: "判别联合的关键特征",
      desc: "为了让 TS 在 <code>switch</code> 中自动识别对象属于联合中的哪一个分支，最推荐给所有成员加上什么？",
      options: [
        "共同的可选数值字段",
        "同名的字面量标签字段（如 <code>kind: \"a\" | \"b\"</code>）",
        "都继承同一个空基类",
        "都写上 <code>as any</code>"
      ],
      answer: 1,
      explanation: "判别联合（Discriminated Union）依赖各成员拥有共同且字面量互不重叠的标签属性。"
    },
    {
      id: "ts-ch3-c2",
      type: "chooser",
      title: "unknown 与 any 的核心区别",
      desc: "关于 <code>unknown</code> 和 <code>any</code>，下列说法正确的是：",
      options: [
        "两者完全等价，只是名字不同",
        "<code>unknown</code> 可以直接调用 <code>.toFixed()</code> 而无需检查",
        "<code>unknown</code> 在使用具体属性或方法前，必须先通过类型收窄确认其类型",
        "<code>any</code> 只能在函数返回值里用"
      ],
      answer: 2,
      explanation: "<code>unknown</code> 是类型安全的顶层类型，必须先收窄再使用。"
    },
    {
      id: "ts-ch3-c3",
      type: "chooser",
      title: "typeof 检查的坑",
      desc: "如果 <code>val</code> 的值恰好是 <code>null</code>，表达式 <code>typeof val</code> 返回：",
      options: [
        "<code>\"null\"</code>",
        "<code>\"undefined\"</code>",
        "<code>\"object\"</code>",
        "<code>\"never\"</code>"
      ],
      answer: 2,
      explanation: "JavaScript 中 <code>typeof null === \"object\"</code>，判对象前要先排除 <code>null</code>。"
    },
    {
      id: "ts-ch3-c4",
      type: "chooser",
      title: "never 在穷举中的作用",
      desc: "在 <code>switch</code> 的 <code>default</code> 中写 <code>const check: never = action;</code> 是为了：",
      options: [
        "运行时抛出自定义异常",
        "让代码运行更快",
        "如果将来新增了联合变体却忘了写对应 case，在编译阶段立刻报错提示",
        "强制转成 string"
      ],
      answer: 2,
      explanation: "正常情况下所有变体处理完后到达 <code>default</code> 的类型就是 <code>never</code>；若漏掉某个分支则会报错。"
    },
    {
      id: "ts-ch3-f1",
      type: "fill",
      title: "补全类型谓词守卫",
      desc: "编写自定义守卫函数判断输入是否为字符串：",
      question: `function isStr(v: unknown): v ___ string {\n  return ___ v === "string";\n}`,
      blanks: ["is", "typeof"],
      explanation: "自定义类型守卫的返回类型签名写作 <code>param is Type</code>。"
    },
    {
      id: "ts-ch3-f2",
      type: "fill",
      title: "用 in 操作符收窄对象",
      desc: "区分 <code>{ hash: string }</code> 和 <code>{ error: string }</code>：",
      question: `type Res = { hash: string } | { error: string };\nfunction show(r: Res): string {\n  if ("hash" ___ r) return r.hash;\n  return r.error;\n}`,
      blanks: ["in"],
      explanation: "<code>\"prop\" in obj</code> 可用于检查属性是否存在从而收窄联合对象。"
    },
    {
      id: "ts-ch3-f3",
      type: "fill",
      title: "补全穷举保护",
      desc: "给 default 分支加上穷举类型检查：",
      question: `function assertNever(x: ___): ___ {\n  throw new Error("unexpected: " + x);\n}`,
      blanks: ["never", "never"],
      explanation: "传入参数标 <code>never</code> 保证不可达，抛错函数返回类型也标 <code>never</code>。"
    },
    {
      id: "ts-ch3-p1",
      type: "code",
      title: "解析未知格式的金额输入",
      desc: "请编写函数 <code>toWei(input: unknown): bigint</code>：如果 <code>typeof input === \"bigint\"</code> 直接返回；如果是 <code>number</code> 返回 <code>BigInt(Math.floor(input))</code>；如果是 <code>string</code> 且 <code>trim()</code> 后非空，尝试转 <code>BigInt(s)</code>；其他情况一律返回 <code>0n</code>。",
      starterCode: `function toWei(input: unknown): bigint {
    // 用 typeof 收窄后返回 bigint
    return 0n;
}`,
      referenceCode: `function toWei(input: unknown): bigint {
    if (typeof input === "bigint") {
        return input;
    }
    if (typeof input === "number") {
        return BigInt(Math.floor(input));
    }
    if (typeof input === "string") {
        const s = input.trim();
        if (s.length > 0) {
            return BigInt(s);
        }
    }
    return 0n;
}`,
      testLabels: ["123n", "45.9", "' 900 '", "null", "''"],
      harness: `function __rep(idx: number, actual: bigint, exp: bigint): void {
  if (actual === exp) console.log("@@CASE_PASS:" + idx + ":" + actual.toString() + "n");
  else console.log("@@CASE_FAIL:" + idx + ":" + exp.toString() + "n|" + actual.toString() + "n");
}
__rep(0, toWei(123n), 123n);
__rep(1, toWei(45.9), 45n);
__rep(2, toWei(" 900 "), 900n);
__rep(3, toWei(null), 0n);
__rep(4, toWei(""), 0n);`,
      explanation: "用 <code>typeof</code> 逐层把 <code>unknown</code> 收窄后再做转换。"
    },
    {
      id: "ts-ch3-p2",
      type: "code",
      title: "计算判别联合交易的净费用",
      desc: "已定义 <code>type FeeItem = { kind: \"flat\"; wei: bigint } | { kind: \"gas\"; units: bigint; price: bigint } | { kind: \"free\" };</code>。请实现 <code>calcItemFee(item: FeeItem): bigint</code>，分别返回固定费用、<code>units * price</code> 与 <code>0n</code>，并加上 <code>never</code> 穷举保护。",
      starterCode: `type FeeItem =
    | { kind: "flat"; wei: bigint }
    | { kind: "gas"; units: bigint; price: bigint }
    | { kind: "free" };

function calcItemFee(item: FeeItem): bigint {
    // 使用 switch 配合 never 穷举
    return 0n;
}`,
      referenceCode: `type FeeItem =
    | { kind: "flat"; wei: bigint }
    | { kind: "gas"; units: bigint; price: bigint }
    | { kind: "free" };

function calcItemFee(item: FeeItem): bigint {
    switch (item.kind) {
        case "flat":
            return item.wei;
        case "gas":
            return item.units * item.price;
        case "free":
            return 0n;
        default: {
            const _never: never = item;
            return _never;
        }
    }
}`,
      testLabels: ["flat 500n", "gas 21000n*10n", "free"],
      harness: `function __rep(idx: number, actual: bigint, exp: bigint): void {
  if (actual === exp) console.log("@@CASE_PASS:" + idx + ":" + actual.toString() + "n");
  else console.log("@@CASE_FAIL:" + idx + ":" + exp.toString() + "n|" + actual.toString() + "n");
}
__rep(0, calcItemFee({ kind: "flat", wei: 500n }), 500n);
__rep(1, calcItemFee({ kind: "gas", units: 21000n, price: 10n }), 210000n);
__rep(2, calcItemFee({ kind: "free" }), 0n);`,
      explanation: "按 <code>item.kind</code> 分支后，编译器会自动识别出每个分支里可用的不同字段。"
    }
  ]
};
