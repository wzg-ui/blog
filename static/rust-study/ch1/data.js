window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch1",
  chapterNum: "第 1 章",
  prev: null,
  next: { dir: "ch2", label: "第 2 章 · 所有权与 Move" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "如果你写过 C++，看 Rust 会觉得既熟悉又反直觉：变量默认不准改、if 本身就是表达式、整数溢出在 Debug 模式下会直接拦截。",
      blocks: [
        { type: "cards", items: [
          { icon: "mut", title: "默认只读 + 显式 mut", desc: "let 绑定的变量默认不可变，想改值必须明确写 let mut，一眼看穿谁会改数据。" },
          { icon: "=>", title: "一切皆表达式", desc: "if / loop / 代码块末尾不写分号就能直接作为返回值赋给变量，不用三元运算符 ?:。" },
          { icon: "u64", title: "严密标量与整数防溢", desc: "u64 / i64 / usize 分得清清楚楚，不同位宽不自动隐式转换，防止隐式截断丢数。" }
        ]},
        { type: "ol", items: [
          "<strong>1.1 let、mut 与遮蔽（Shadowing）</strong>",
          "<strong>1.2 整数位宽、元组与数组</strong>",
          "<strong>1.3 函数与表达式控制流</strong>",
          "<strong>1.4 常见编译错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "mutability",
      title: "1.1 let、mut 与遮蔽",
      lead: "Rust 把「写死不动」设为默认态，这跟高并发、记账场景里防止误改余额的习惯高度一致。",
      blocks: [
        { type: "syntax", html: `<span class="kw">let</span> <span class="var">x</span> = 5;        <span class="cmt">// 不可变，之后写 x = 6 会编译报错</span>\n<span class="kw">let mut</span> <span class="var">y</span> = 5;    <span class="cmt">// 显式允许修改</span>\n<span class="kw">const</span> <span class="var">MAX_GAS</span>: <span class="ty">u64</span> = 30_000_000;` },
        { type: "p", html: "<strong>遮蔽（Shadowing）</strong>允许你用同一个名字写新的 <code>let</code>，甚至顺便把类型也改掉（例如先把字符串 <code>\"100\"</code> 遮蔽成整数 <code>100</code>），而不必起 <code>amount_str</code>、<code>amount_num</code> 一堆名字。" },
        { type: "code", name: "ch1_mut_shadow.rs", code: `fn main() {
    let fee = 21_000;
    let mut balance: u64 = 100_000;
    balance -= fee;

    // 遮蔽：同一个名字可以重绑甚至换类型
    let label = "42";
    let label: u64 = label.trim().parse().unwrap();

    println!("balance={}, parsed={}", balance, label + 8);
}`, expected: "balance=79000, parsed=50" }
      ]
    },
    {
      id: "types",
      title: "1.2 整数位宽、元组与数组",
      lead: "在节点和账本程序里，金额绝不用浮点数，而是用 u64 或 u128；数字中间还能加下划线方便数位数。",
      blocks: [
        { type: "table", headers: ["类型", "含义", "常见用途"], rows: [
          ["<code>u64</code> / <code>u128</code>", "64 / 128 位无符号整数", "金额、高度、时间戳、Gas"],
          ["<code>i64</code>", "64 位有符号整数", "差值、温度、损益"],
          ["<code>usize</code>", "与系统指针同宽的无符号整数", "数组/切片下标与长度"],
          ["<code>(A, B)</code> / <code>[T; N]</code>", "固定长度元组与定长数组", "返回多值、固定缓冲区"]
        ]},
        { type: "code", name: "ch1_scalars_tuple.rs", code: `fn main() {
    let gas_limit: u64 = 21_000;
    let gas_price: u64 = 15;
    let total_fee = gas_limit * gas_price;

    let pair: (&str, u8) = ("USDT", 6);
    let arr: [u32; 3] = [10, 20, 30];

    println!("fee={}, coin={}, arr_sum={}", total_fee, pair.0, arr[0] + arr[1] + arr[2]);
}`, expected: "fee=315000, coin=USDT, arr_sum=60" },
        { type: "code", name: "ch1_checked_math.rs", code: `fn main() {
    let max_u8: u8 = 250;
    println!("checked_add(10): {:?}", max_u8.checked_add(10));
    println!("saturating_sub: {}", 30u64.saturating_sub(80));
} `, expected: "checked_add(10): None\nsaturating_sub: 0" },
        { type: "tip", kind: "warn", title: "不会自动混算不同位宽", body: "<code>let a: u32 = 5; let b: u64 = 10; a + b</code> 会直接报错，必须显式写 <code>(a as u64) + b</code>。" }
      ]
    },
    {
      id: "expressions",
      title: "1.3 函数与表达式控制流",
      lead: "Rust 区分「语句（带分号，不产值）」和「表达式（不带分号，产出一个值）」。函数最后一行不写分号就是返回值。",
      blocks: [
        { type: "syntax", html: `<span class="kw">fn</span> <span class="var">max_u64</span>(<span class="var">a</span>: <span class="ty">u64</span>, <span class="var">b</span>: <span class="ty">u64</span>) -&gt; <span class="ty">u64</span> {\n    <span class="kw">if</span> a &gt; b { a } <span class="kw">else</span> { b }  <span class="cmt">// 没有分号，直接返回表达式结果</span>\n}` },
        { type: "p", html: "循环有三种：<code>loop</code>（可带返回值跳出 <code>break val;</code>）、<code>while</code> 和 <code>for x in 1..=5</code>（<code>..</code> 不含右端，<code>..=</code> 含右端）。嵌套循环时可以用循环标签 <code>'outer: loop</code> 直接跳出外层循环。" },
        { type: "code", name: "ch1_expr_flow.rs", code: `fn classify_fee(gas: u64) -> &'static str {
    if gas < 21_000 {
        "too-low"
    } else if gas <= 100_000 {
        "normal"
    } else {
        "heavy"
    }
}

fn main() {
    let mut sum = 0;
    for i in 1..=5 {
        sum += i;
    }

    let mut cnt = 0;
    let stopped = loop {
        cnt += 1;
        if cnt == 4 {
            break cnt * 10;
        }
    };

    println!("tag={}, sum={}, stopped={}", classify_fee(50_000), sum, stopped);
}`, expected: "tag=normal, sum=15, stopped=40" }
      ]
    },
    {
      id: "pitfalls",
      title: "1.4 常见编译错误",
      lead: "写前几段 Rust 时最容易撞上的四类红线。",
      blocks: [
        { type: "table", headers: ["报错代码", "常见原因", "怎么改"], rows: [
          ["<code>E0384</code>", "给没写 <code>mut</code> 的变量再次赋值", "改成 <code>let mut x = ...;</code>"],
          ["<code>E0308</code>", "函数末尾多写了分号 <code>;</code> 变成返回 <code>()</code>", "去掉最后一行返回值表达式末尾的分号"],
          ["<code>E0308</code> (if)", "<code>if</code> 和 <code>else</code> 分支返回类型不同", "统一两个分支的类型"],
          ["<code>E0277</code>", "<code>println!(x)</code> 没加格式占位符", "写成 <code>println!(\"{}\", x)</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习 mut、位宽转换、表达式返回值与循环。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch1-c1",
      type: "chooser",
      title: "默认不可变规则",
      desc: "执行 <code>let a = 10; a = 20;</code> 时会发生什么？",
      options: [
        "正常输出 20",
        "编译期报错（E0384），因为未使用 mut 声明",
        "运行时 Panic",
        "自动把 a 变成字符串"
      ],
      answer: 1,
      explanation: "Rust 变量默认不可变，需要修改必须写 <code>let mut a = 10;</code>。"
    },
    {
      id: "rust-ch1-c2",
      type: "chooser",
      title: "函数末尾分号的坑",
      desc: "已知 <code>fn add(a: i32, b: i32) -> i32 { a + b; }</code>，编译器会报什么错？",
      options: [
        "没有错误，正常返回 a + b",
        "报错期望返回 i32，实际返回了单元类型 ()",
        "报错变量未初始化",
        "报错栈溢出"
      ],
      answer: 1,
      explanation: "加上分号后变成语句，函数体默认产出的就是空元组 <code>()</code>，与声明的 <code>-> i32</code> 冲突。"
    },
    {
      id: "rust-ch1-c3",
      type: "chooser",
      title: "闭区间语法",
      desc: "以下哪个范围写法在 <code>for i in ...</code> 中会包含整数 1 到 5（含 5）？",
      options: [
        "<code>1..5</code>",
        "<code>1..=5</code>",
        "<code>range(1, 5)</code>",
        "<code>1:5</code>"
      ],
      answer: 1,
      explanation: "<code>1..5</code> 不含右边界 5，<code>1..=5</code> 才是闭区间。"
    },
    {
      id: "rust-ch1-c4",
      type: "chooser",
      title: "if 作为表达式",
      desc: "<code>let x = if true { 10 } else { 20 };</code> 执行后 <code>x</code> 的值是：",
      options: [
        "<code>true</code>",
        "<code>10</code>",
        "<code>()</code>",
        "语法错误"
      ],
      answer: 1,
      explanation: "Rust 的 <code>if / else</code> 本身是表达式，可以直接产出值并赋给变量。"
    },
    {
      id: "rust-ch1-f1",
      type: "fill",
      title: "声明可修改的余额变量",
      desc: "让 <code>bal</code> 能够在下一行扣减：",
      question: `let ___ bal: u64 = 500;\nbal -= 120;`,
      blanks: ["mut"],
      explanation: "修改变量必须在 <code>let</code> 后面加 <code>mut</code>。"
    },
    {
      id: "rust-ch1-f2",
      type: "fill",
      title: "显式返回或省略分号",
      desc: "补全计算平方并返回 <code>u64</code> 的函数：",
      question: `fn square(n: u64) ___ u64 {\n    n * n\n}`,
      blanks: ["->"],
      explanation: "函数返回类型在参数列表后用 <code>-></code> 声明。"
    },
    {
      id: "rust-ch1-f3",
      type: "fill",
      title: "用 loop 带值跳出",
      desc: "让 <code>loop</code> 在条件满足时返回 <code>99</code>：",
      question: `let ans = loop {\n    ___ 99;\n};`,
      blanks: ["break"],
      explanation: "Rust 里只有 <code>loop</code> 支持用 <code>break 值;</code> 返回结果。"
    },
    {
      id: "rust-ch1-p1",
      type: "code",
      title: "实现带饱和扣减的费用计算",
      desc: "请编写函数 <code>deduct(balance: u64, cost: u64) -> u64</code>：如果 <code>balance <= cost</code> 返回 <code>0</code>，否则返回 <code>balance - cost</code>（不要发生无符号整数下溢）。",
      starterCode: `fn deduct(balance: u64, cost: u64) -> u64 {
    // 使用 if/else 表达式返回剩余金额
    0
}`,
      referenceCode: `fn deduct(balance: u64, cost: u64) -> u64 {
    if balance <= cost {
        0
    } else {
        balance - cost
    }
}`,
      testLabels: ["500, 120", "100, 100", "30, 80"],
      harness: `fn __rep(idx: usize, actual: u64, exp: u64) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    __rep(0, deduct(500, 120), 380);
    __rep(1, deduct(100, 100), 0);
    __rep(2, deduct(30, 80), 0);
}`,
      explanation: "<code>u64</code> 在 Debug 模式下如果下溢减成负数会直接 panic，因此要先做大小比较或使用 <code>balance.saturating_sub(cost)</code>。"
    },
    {
      id: "rust-ch1-p2",
      type: "code",
      title: "累加 1 到 n 之间的偶数和",
      desc: "请编写函数 <code>sum_evens(n: u64) -> u64</code>，计算 <code>1..=n</code> 之间所有偶数的总和。",
      starterCode: `fn sum_evens(n: u64) -> u64 {
    let mut total = 0;
    // 用 for i in 1..=n 累加偶数
    total
}`,
      referenceCode: `fn sum_evens(n: u64) -> u64 {
    let mut total = 0;
    for i in 1..=n {
        if i % 2 == 0 {
            total += i;
        }
    }
    total
}`,
      testLabels: ["n=6", "n=1", "n=10"],
      harness: `fn __rep(idx: usize, actual: u64, exp: u64) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    __rep(0, sum_evens(6), 12);
    __rep(1, sum_evens(1), 0);
    __rep(2, sum_evens(10), 30);
}`,
      explanation: "闭区间 <code>1..=n</code> 能确保 <code>n</code> 本身如果是偶数也会被包含进去。"
    }
  ]
};
