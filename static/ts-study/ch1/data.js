window.COURSE_CHAPTER = {
  lang: "ts",
  chapterKey: "ts-ch1",
  chapterNum: "第 1 章",
  prev: null,
  next: { dir: "ch2", label: "第 2 章 · 函数与接口" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "把 TypeScript 看成「运行前先做一次静态类型体检的 JavaScript」。本章掌握原始类型、自动推断、数组元组，以及处理链上金额必用的 bigint。",
      blocks: [
        { type: "h2", text: "为什么浏览器和链上前端普遍用 TS" },
        { type: "cards", items: [
          { icon: "JS+", title: "完全兼容 JS", desc: "合法的 JS 语法基本都能写进 TS；写完经编译器擦除类型后，最终仍跑在浏览器或 Node 里。" },
          { icon: "静态", title: "运行前拦错", desc: "拼错属性名、把字符串当数字相加，在打包前就会被红线拦住，不用等用户点按钮才报错。" },
          { icon: "n", title: "bigint 保精度", desc: "普通 number 超过 2^53 - 1 会算丢尾数，而链上 Wei / Satoshi 动辄十几位，必须上 bigint。" }
        ]},
        { type: "h2", text: "本章目录" },
        { type: "ol", items: [
          "<strong>1.1 原始类型与 let / const</strong>：number、string、boolean 与推断",
          "<strong>1.2 数组、元组与只读</strong>：number[]、[string, number] 与 readonly",
          "<strong>1.3 大整数 bigint 与精度陷阱</strong>：为什么转账金额后面要带 n",
          "<strong>1.4 常见错误</strong>：隐式 any、number 与 bigint 混算",
          "<strong>练习题</strong>：单选 4 + 填空 3 + 编程 2（共 9 题）"
        ]}
      ]
    },
    {
      id: "primitives",
      title: "1.1 原始类型与推断",
      lead: "变量声明后，要么手动标类型，要么让 TS 根据初始值自动推断。写过 C++ 的话，把「类型写在变量名后面 + 冒号」即可。",
      blocks: [
        { type: "h2", text: "三种最常用的原始类型" },
        { type: "syntax", html: `<span class="kw">let</span> <span class="var">gasPrice</span>: <span class="ty">number</span> = 25;\n<span class="kw">const</span> <span class="var">symbol</span>: <span class="ty">string</span> = <span class="ty">"ETH"</span>;\n<span class="kw">let</span> <span class="var">confirmed</span>: <span class="ty">boolean</span> = <span class="kw">true</span>;` },
        { type: "p", html: "只要赋了初始值，TS 通常能<strong>自动推断类型</strong>，不需要每行都写冒号；但当你先声明暂不赋值，或者要限制严格常量时，必须显式标出来。" },
        { type: "code", name: "ch1_primitives.ts", code: `let blockHeight: number = 21450000;
const chainName = "Ethereum"; // 自动推断为字面量 "Ethereum"
let isSynced = true;

console.log(chainName, blockHeight, isSynced);`, expected: "Ethereum 21450000 true" },
        { type: "h2", text: "null、undefined、void 与 never" },
        { type: "table", headers: ["类型", "含义", "常见位置"], rows: [
          ["<code>undefined</code>", "属性未赋值 / 可选参数没传", "<code>memo?: string</code> 实际类型是 <code>string | undefined</code>"],
          ["<code>null</code>", "刻意表示「空值」", "JSON 数据、查无记录返回值"],
          ["<code>void</code>", "函数执行完没有有意义的返回值", "事件回调、打印日志函数"],
          ["<code>never</code>", "永远不会正常返回（抛异常或死循环）", "<code>throw</code> 辅助函数、穷举兜底"]
        ]},
        { type: "code", name: "ch1_null_void.ts", code: `function logGas(gas: number | undefined): void {
    console.log("gas:", gas ?? 21000);
}

logGas(undefined);
logGas(30000);`, expected: "gas: 21000\ngas: 30000" },
        { type: "tip", kind: "warn", title: "不要随便写 any", body: "<code>any</code> 会直接关掉类型检查，等于退回裸 JS。真不确定外部数据长什么样时，后面第 3 章会学用更安全的 <code>unknown</code>。" },
        { type: "h2", text: "试试让编译器抓错" },
        { type: "p", html: "下面这段代码里故意留了一处正常计算，你可以试着把 <code>amount = 100</code> 改成 <code>amount = \"100\"</code> 再点运行，看 TS 编译器会报什么错。" },
        { type: "code", name: "ch1_infer_check.ts", code: `let amount = 100;
amount = amount + 50;
console.log("总计:", amount);`, expected: "总计: 150" }
      ]
    },
    {
      id: "collections",
      title: "1.2 数组、元组与只读",
      lead: "数组长度可变且元素同类型；元组（Tuple）长度和每个位置的类型都固定，很适合返回「一对值」。",
      blocks: [
        { type: "h2", text: "数组两种写法" },
        { type: "syntax", html: `<span class="kw">const</span> <span class="var">fees</span>: <span class="ty">number[]</span> = [12, 18, 25];\n<span class="kw">const</span> <span class="var">tokens</span>: <span class="ty">Array&lt;string&gt;</span> = [<span class="ty">"ETH"</span>, <span class="ty">"USDT"</span>];\n<span class="kw">const</span> <span class="var">frozen</span>: <span class="kw">readonly</span> <span class="ty">number[]</span> = [1, 2, 3];` },
        { type: "h2", text: "元组：固定槽位的多类型组合" },
        { type: "p", html: "比如把一条代币记录记成 <code>[代码, 精度小数位]</code>：第一位必须是 <code>string</code>，第二位必须是 <code>number</code>，多写少写或者顺序写反都会报错。" },
        { type: "code", name: "ch1_array_tuple.ts", code: `const prices: number[] = [3100, 3250, 3190];
const pair: [string, number] = ["USDT", 6];

const avg = prices.reduce((acc, p) => acc + p, 0) / prices.length;
console.log(pair[0], "decimals:", pair[1], "avg:", avg);`, expected: "USDT decimals: 6 avg: 3180" },
        { type: "tip", kind: "info", title: "readonly 防止误改", body: "给数组加上 <code>readonly</code> 后，<code>push</code> / <code>pop</code> 会直接编译报错，能防止函数顺手把传入的配置改乱。" }
      ]
    },
    {
      id: "bigint",
      title: "1.3 大整数 bigint 与精度陷阱",
      lead: "JavaScript 里所有 number 底层都是 IEEE-754 双精度浮点数，最大安全整数只有 9007199254740991（约 9×10^15）。而以太坊 1 ETH = 10^18 Wei，一算就会丢精度。",
      blocks: [
        { type: "h2", text: "亲眼看看 number 算丢尾数" },
        { type: "code", name: "ch1_precision.ts", code: `// 普通 number 超过 MAX_SAFE_INTEGER 会丢精度
const unsafeA = 9007199254740992;
const unsafeB = 9007199254740993;
console.log("number 相等吗:", unsafeA === unsafeB);

// 加上 n 后变成 bigint，精确到个位
const safeA = 9007199254740992n;
const safeB = 9007199254740993n;
console.log("bigint 相等吗:", safeA === safeB);
console.log("1 ETH in Wei:", 1000000000000000000n);`, expected: "number 相等吗: true\nbigint 相等吗: false\n1 ETH in Wei: 1000000000000000000" },
        { type: "h2", text: "bigint 语法要点" },
        { type: "ul", items: [
          "字面量末尾加 <code>n</code>（如 <code>0n</code>、<code>1000n</code>），或用 <code>BigInt(\"1000\")</code> 从字符串转换。",
          "<strong>不能直接和 number 混算</strong>：<code>10n + 2</code> 会报错，必须写成 <code>10n + 2n</code> 或 <code>10n + BigInt(2)</code>。",
          "<code>bigint</code> 除法会向零截断成整数（没有小数部分），例如 <code>7n / 2n === 3n</code>。"
        ]},
        { type: "code", name: "ch1_bigint_ops.ts", code: `const balanceWei = 2500000000000000000n; // 2.5 ETH
const feeWei = 21000n * 30000000000n;     // 21000 gas * 30 gwei
const leftWei = balanceWei - feeWei;
const wholeEth = leftWei / 1000000000000000000n;
console.log("剩余 Wei:", leftWei);
console.log("整 ETH:", wholeEth);`, expected: "剩余 Wei: 2499370000000000000\n整 ETH: 2" }
      ]
    },
    {
      id: "pitfalls",
      title: "1.4 常见错误汇总",
      lead: "把初学者写 TS 前几天最常遇见的编译错误先看一遍，碰到红线一眼就能定位。",
      blocks: [
        { type: "table", headers: ["报错现象", "典型错误代码", "正确改法"], rows: [
          ["TS2322 类型不匹配", "<code>let n: number = \"10\";</code>", "先 <code>Number(\"10\")</code> 或改类型为 <code>string</code>"],
          ["TS2365 不能混算", "<code>100n + 1</code>", "统一成 <code>100n + 1n</code> 或 <code>100n + BigInt(1)</code>"],
          ["TS2540 只读不可改", "<code>const xs: readonly number[] = [1]; xs.push(2);</code>", "改用 <code>[...xs, 2]</code> 拷贝新数组"],
          ["TS7005 隐式 any", "<code>let x; x = 1; x = \"a\";</code>", "显式标出类型 <code>let x: number;</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：检验原始类型、元组和 bigint 的掌握情况。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "ts-ch1-c1",
      type: "chooser",
      title: "TS 中最安全的大整数写法",
      desc: "表示以太坊上 100 个最小单位（Wei）时，哪种声明不会有浮点精度损失？",
      options: [
        "<code>const x: number = 100;</code>",
        "<code>const x: bigint = 100n;</code>",
        "<code>const x: float = 100.0;</code>",
        "<code>const x: any = \"100\";</code>"
      ],
      answer: 1,
      explanation: "大整数在 TS/JS 中使用 <code>bigint</code> 类型，字面量末尾带 <code>n</code>。"
    },
    {
      id: "ts-ch1-c2",
      type: "chooser",
      title: "元组类型限制",
      desc: "已知 <code>let item: [string, number] = [\"ETH\", 18];</code>，下列哪一行会触发 TS 编译错误？",
      options: [
        "<code>item = [\"BTC\", 8];</code>",
        "<code>item[1] = 6;</code>",
        "<code>item = [18, \"ETH\"];</code>",
        "<code>const sym = item[0];</code>"
      ],
      answer: 2,
      explanation: "元组按位置卡死类型：第 0 位必须是 <code>string</code>，第 1 位必须是 <code>number</code>，交换顺序会报 TS2322。"
    },
    {
      id: "ts-ch1-c3",
      type: "chooser",
      title: "bigint 与 number 运算",
      desc: "<code>const res = 15n / 4n;</code> 执行后 <code>res</code> 的值和类型分别是：",
      options: [
        "<code>3.75</code>（number）",
        "<code>3n</code>（bigint）",
        "<code>4n</code>（bigint）",
        "编译直接报错"
      ],
      answer: 1,
      explanation: "<code>bigint</code> 的除法会向零截断小数部分，<code>15n / 4n</code> 结果为 <code>3n</code>。"
    },
    {
      id: "ts-ch1-c4",
      type: "chooser",
      title: "readonly 数组的作用",
      desc: "给参数写 <code>items: readonly number[]</code> 的主要目的是：",
      options: [
        "让数组运行速度变快十倍",
        "限制数组长度最多为 10",
        "禁止函数内部通过 push/pop/下标赋值修改原数组",
        "自动把元素转成 bigint"
      ],
      answer: 2,
      explanation: "<code>readonly</code> 在编译期禁止一切会原地修改数组内容的操作，避免误改外部传入数据。"
    },
    {
      id: "ts-ch1-f1",
      type: "fill",
      title: "补全类型标注与大整数字面量",
      desc: "声明一个不可修改的代币名称和最小单位余额：",
      question: `const token: ___ = "USDT";\nconst rawAmount: ___ = 5000000___;`,
      blanks: ["string", "bigint", "n"],
      explanation: "文本类型为 <code>string</code>，大整数类型为 <code>bigint</code> 且字面量结尾带 <code>n</code>。"
    },
    {
      id: "ts-ch1-f2",
      type: "fill",
      title: "补全元组声明",
      desc: "定义一个表示「交易状态码与回执说明」的元组类型：",
      question: `const receipt: [___, ___] = [1, "confirmed"];`,
      blanks: ["number", "string"],
      explanation: "第一位是数字 <code>1</code>（<code>number</code>），第二位是字符串（<code>string</code>）。"
    },
    {
      id: "ts-ch1-f3",
      type: "fill",
      title: "number 转 bigint 参与运算",
      desc: "把普通数字 <code>gasLimit</code> 转成 <code>bigint</code> 后再与 <code>gasPrice</code> 相乘：",
      question: `const gasLimit = 21000;\nconst gasPrice = 30n;\nconst cost = ___(gasLimit) * gasPrice;`,
      blanks: ["BigInt"],
      explanation: "使用内置构造转换函数 <code>BigInt(n)</code> 把 <code>number</code> 转成 <code>bigint</code>。"
    },
    {
      id: "ts-ch1-p1",
      type: "code",
      title: "计算手续费后的净额（bigint）",
      desc: "请编写函数 <code>netAfterFee(gross: bigint, fee: bigint): bigint</code>：如果 <code>gross <= fee</code> 返回 <code>0n</code>，否则返回 <code>gross - fee</code>。",
      starterCode: `function netAfterFee(gross: bigint, fee: bigint): bigint {
    // 在此补充实现
    return 0n;
}`,
      referenceCode: `function netAfterFee(gross: bigint, fee: bigint): bigint {
    if (gross <= fee) {
        return 0n;
    }
    return gross - fee;
}`,
      testLabels: ["1000n, 300n", "200n, 200n", "50n, 100n", "1000000000000000000n, 21000n"],
      harness: `function __check(idx: number, actual: bigint, expected: bigint): void {
  if (actual === expected) console.log("@@CASE_PASS:" + idx + ":" + actual.toString() + "n");
  else console.log("@@CASE_FAIL:" + idx + ":" + expected.toString() + "n|" + actual.toString() + "n");
}
__check(0, netAfterFee(1000n, 300n), 700n);
__check(1, netAfterFee(200n, 200n), 0n);
__check(2, netAfterFee(50n, 100n), 0n);
__check(3, netAfterFee(1000000000000000000n, 21000n), 999999999999979000n);`,
      explanation: "注意 <code>bigint</code> 的比较和减法都必须使用 <code>0n</code> 等大整数字面量。"
    },
    {
      id: "ts-ch1-p2",
      type: "code",
      title: "筛选高价并统计元组摘要",
      desc: "请编写函数 <code>summarizeAbove(prices: readonly number[], minPrice: number): [number, number]</code>，返回 <code>[满足大于等于 minPrice 的个数, 这些满足条件的价格之和]</code>。",
      starterCode: `function summarizeAbove(prices: readonly number[], minPrice: number): [number, number] {
    // 返回 [个数, 总和]
    return [0, 0];
}`,
      referenceCode: `function summarizeAbove(prices: readonly number[], minPrice: number): [number, number] {
    let count = 0;
    let sum = 0;
    for (const p of prices) {
        if (p >= minPrice) {
            count += 1;
            sum += p;
        }
    }
    return [count, sum];
}`,
      testLabels: ["[10, 25, 30, 5], 20", "[1, 2, 3], 10", "[100, 100], 100"],
      harness: `function __checkTuple(idx: number, actual: [number, number], expected: [number, number]): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) console.log("@@CASE_PASS:" + idx + ":" + a);
  else console.log("@@CASE_FAIL:" + idx + ":" + e + "|" + a);
}
__checkTuple(0, summarizeAbove([10, 25, 30, 5], 20), [2, 55]);
__checkTuple(1, summarizeAbove([1, 2, 3], 10), [0, 0]);
__checkTuple(2, summarizeAbove([100, 100], 100), [2, 200]);`,
      explanation: "参数标为 <code>readonly number[]</code>，遍历后返回固定两项的元组 <code>[number, number]</code>。"
    }
  ]
};
