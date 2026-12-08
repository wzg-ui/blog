window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch5",
  chapterNum: "第 5 章",
  prev: { dir: "ch4", label: "第 4 章 · 结构体与枚举" },
  next: { dir: "ch6", label: "第 6 章 · 泛型、Trait 与账本实战" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "Rust 没有 null 空指针，也没有 try/catch 异常；所有「可能找不到」用 Option，所有「可能失败」用 Result，配合 ? 运算符一路往上冒泡。",
      blocks: [
        { type: "cards", items: [
          { icon: "Some?", title: "Option<T>", desc: "要么有值 Some(val)，要么没有 None，彻底消灭空指针崩溃。" },
          { icon: "Result", title: "Result<T, E>", desc: "要么成功 Ok(val)，要么失败 Err(err)，出错路径写进函数返回值。" },
          { icon: "Map", title: "Vec 与 HashMap", desc: "最常用的两个标准库堆集合；余额表 balances 就是靠 HashMap 记账的。" }
        ]},
        { type: "ol", items: [
          "<strong>5.1 Option<T> 与 Result<T, E></strong>",
          "<strong>5.2 ? 错误传播交互步进演示</strong>",
          "<strong>5.3 常用集合：Vec 与 HashMap</strong>",
          "<strong>5.4 常见编译错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "option-result",
      title: "5.1 Option<T> 与 Result<T, E>",
      lead: "在库和生产代码里尽量少写 .unwrap()（一旦是 None 或 Err 会直接让整个节点程序崩溃），应该用 match、unwrap_or、ok_or 或 ? 优雅处理。",
      blocks: [
        { type: "syntax", html: `<span class="kw">enum</span> <span class="ty">Option</span>&lt;<span class="ty">T</span>&gt;    { <span class="ty">Some</span>(<span class="ty">T</span>), <span class="ty">None</span> }\n<span class="kw">enum</span> <span class="ty">Result</span>&lt;<span class="ty">T</span>, <span class="ty">E</span>&gt; { <span class="ty">Ok</span>(<span class="ty">T</span>),   <span class="ty">Err</span>(<span class="ty">E</span>) }` },
        { type: "code", name: "ch5_option_result.rs", code: `fn parse_wei(s: &str) -> Result<u64, &'static str> {
    let val: u64 = s.trim().parse().map_err(|_| "invalid number")?;
    if val == 0 {
        return Err("amount must be positive");
    }
    Ok(val)
}

fn main() {
    let items = ["100", "0", "abc"];
    for s in items {
        match parse_wei(s) {
            Ok(v) => println!("{} => OK({})", s, v),
            Err(e) => println!("{} => ERR({})", s, e),
        }
    }
}`, expected: "100 => OK(100)\n0 => ERR(amount must be positive)\nabc => ERR(invalid number)" },
        { type: "h2", text: "Option 组合子：map / and_then / unwrap_or_else" },
        { type: "code", name: "ch5_combinators.rs", code: `fn parse_even(s: &str) -> Option<u64> {
    s.trim().parse::<u64>().ok().and_then(|n| if n % 2 == 0 { Some(n) } else { None })
}

fn main() {
    let a = parse_even(" 12 ").map(|v| v * 10).unwrap_or(0);
    let b = parse_even("7").unwrap_or_else(|| 99);
    println!("a={}, b={}", a, b);
}`, expected: "a=120, b=99" }
      ]
    },
    {
      id: "question-mark",
      title: "5.2 ? 错误传播交互步进演示",
      lead: "把博客里写过的 Ledger::transfer 那行 `.ok_or(\"sender not found\")?` 拆慢放给你看：遇到 Ok 解包继续，遇到 Err 当场提前返回。",
      blocks: [
        { type: "stepAnim",
          id: "rust-qmark-anim",
          title: "? 运算符传播与早退追踪",
          sub: "观察 Option 转 Result 以及 ? 如何在查无此人时立刻返回 Err",
          scenarios: [
            {
              label: "sender 存在且余额足够（Ok 路径）",
              codeLines: [
                "fn transfer(map: &mut HashMap<&str, u64>, from: &str, amt: u64) -> Result<u64, &'static str> {",
                "  let bal = map.get_mut(from).ok_or(\"sender not found\")?;",
                "  if *bal < amt { return Err(\"insufficient\"); }",
                "  *bal -= amt;",
                "  Ok(*bal)",
                "}"
              ],
              steps: [
                {
                  hl: 2,
                  desc: "<code>map.get_mut(\"Alice\")</code> 返回 <code>Some(&amp;mut 500)</code>；紧接着 <code>.ok_or(\"sender not found\")</code> 把它转成 <code>Ok(&amp;mut 500)</code>；末尾的 <code>?</code> 把里面的 <code>&amp;mut 500</code> 拆出来赋给 <code>bal</code>。",
                  states: [
                    { name: "get_mut(\"Alice\")", badge: "Some", value: "Some(&mut 500)", status: "active" },
                    { name: "? 解包结果 bal", badge: "继续往下", value: "&mut 500", status: "ok" }
                  ]
                },
                {
                  hl: [3, 4],
                  desc: "余额检查通过（500 >= 200），原地扣减 <code>*bal -= 200</code>。",
                  states: [
                    { name: "Alice 余额", badge: "已更新", value: "300", status: "mut" }
                  ]
                },
                {
                  hl: 5,
                  desc: "返回 <code>Ok(300)</code> 给调用者。",
                  states: [
                    { name: "函数返回值", badge: "Ok", value: "Ok(300)", status: "ok" }
                  ]
                }
              ]
            },
            {
              label: "sender 不存在（? 立刻早退）",
              codeLines: [
                "fn transfer(map: &mut HashMap<&str, u64>, from: &str, amt: u64) -> Result<u64, &'static str> {",
                "  let bal = map.get_mut(from).ok_or(\"sender not found\")?;",
                "  if *bal < amt { return Err(\"insufficient\"); }",
                "  *bal -= amt;",
                "  Ok(*bal)",
                "}"
              ],
              steps: [
                {
                  hl: 2,
                  desc: "在账本里查 <code>\"Unknown\"</code>，<code>map.get_mut</code> 返回 <code>None</code>。",
                  states: [
                    { name: "get_mut(\"Unknown\")", badge: "None", value: "查无此人", status: "moved" }
                  ]
                },
                {
                  hl: 2,
                  isError: true,
                  desc: "<code>.ok_or(\"sender not found\")</code> 把 <code>None</code> 变成 <code>Err(\"sender not found\")</code>；末尾的 <code>?</code> 发现是 <code>Err</code>，<strong>第 3–5 行全都不执行</strong>，直接把错误从函数里 return 出去！",
                  states: [
                    { name: "? 触发早退", badge: "提前返回", value: "Err(\"sender not found\")", status: "error" }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "collections",
      title: "5.3 常用集合：Vec 与 HashMap",
      lead: "HashMap 里最实用的一招是 entry(key).or_insert(0)：如果键不存在就先插个默认值 0，然后直接拿到可改引用 += amount，查和插一次搞定。",
      blocks: [
        { type: "code", name: "ch5_vec_hashmap.rs", code: `use std::collections::HashMap;

fn main() {
    let mut txs: Vec<u64> = vec![10, 20];
    txs.push(30);

    let mut balances: HashMap<String, u64> = HashMap::new();
    balances.insert(String::from("Alice"), 100);
    *balances.entry(String::from("Bob")).or_insert(0) += 45;
    *balances.entry(String::from("Alice")).or_insert(0) += 25;

    println!("tx_count={}, Alice={:?}, Bob={:?}, Carol={:?}",
        txs.len(),
        balances.get("Alice"),
        balances.get("Bob"),
        balances.get("Carol"));
}`, expected: "tx_count=3, Alice=Some(125), Bob=Some(45), Carol=None" }
      ]
    },
    {
      id: "pitfalls",
      title: "5.4 常见编译错误",
      lead: "Option / Result / 集合常见问题。",
      blocks: [
        { type: "table", headers: ["问题", "原因", "改法"], rows: [
          ["<code>E0277: the `?` operator can only be used in a function that returns `Result` or `Option`</code>", "在返回 <code>()</code> 的 <code>main()</code> 里直接写了 <code>?</code>", "给外层函数签名加上 <code>-> Result&lt;(), ...&gt;</code>，或用 <code>match</code>"],
          ["找不到 <code>HashMap</code>", "<code>HashMap</code> 不在默认 prelude 里", "文件顶部加上 <code>use std::collections::HashMap;</code>"],
          ["用 <code>map[key]</code> 键不存在直接 panic", "中括号索引找不到键会崩溃", "优先用 <code>map.get(key)</code> 返回 <code>Option</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习 Option、Result、? 传播和 HashMap。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch5-c1",
      type: "chooser",
      title: "? 运算符在 Result 上的语义",
      desc: "在一个返回 <code>Result&lt;u64, &amp;'static str&gt;</code> 的函数内执行 <code>let v = step()?;</code>，当 <code>step()</code> 返回 <code>Err(\"fail\")</code> 时：",
      options: [
        "程序立刻 panic 退出",
        "当前函数立刻停止后续代码，并将 <code>Err(\"fail\")</code> 返回给调用方",
        "<code>v</code> 被赋值为默认值 0 继续运行",
        "会跳过这一行不执行"
      ],
      answer: 1,
      explanation: "<code>?</code> 是早退传播运算符：<code>Ok</code> 解包赋值，<code>Err</code> 立刻返回。"
    },
    {
      id: "rust-ch5-c2",
      type: "chooser",
      title: "Option::ok_or 的作用",
      desc: "表达式 <code>opt.ok_or(\"missing\")</code> 会把 <code>Option&lt;T&gt;</code> 转换成什么？",
      options: [
        "直接解包成 <code>T</code>（如果是 None 就 panic）",
        "<code>Result&lt;T, &amp;str&gt;</code>：<code>Some(v)</code> 变 <code>Ok(v)</code>，<code>None</code> 变 <code>Err(\"missing\")</code>",
        "<code>bool</code>",
        "<code>String</code>"
      ],
      answer: 1,
      explanation: "这是在需要用 <code>?</code> 返回 <code>Result</code> 的函数里处理 <code>Option</code> 最常用的转换方法。"
    },
    {
      id: "rust-ch5-c3",
      type: "chooser",
      title: "HashMap 安全查键",
      desc: "从 <code>balances: HashMap&lt;String, u64&gt;</code> 中查询可能不存在的地址余额，如果不希望程序因查不到键而崩溃，应使用：",
      options: [
        "<code>balances[\"0xNone\"]</code>",
        "<code>balances.get(\"0xNone\")</code>",
        "<code>balances.unwrap(\"0xNone\")</code>",
        "<code>balances.find(\"0xNone\")</code>"
      ],
      answer: 1,
      explanation: "<code>.get()</code> 返回 <code>Option&lt;&amp;u64&gt;</code>，找不到返回 <code>None</code> 不会崩溃。"
    },
    {
      id: "rust-ch5-c4",
      type: "chooser",
      title: "entry().or_insert() 的返回值",
      desc: "语句 <code>*map.entry(\"Alice\".to_string()).or_insert(0) += 50;</code> 之所以前面带星号 <code>*</code>，是因为 <code>or_insert(0)</code> 返回了：",
      options: [
        "一个整数拷贝 <code>u64</code>",
        "指向该键对应值的可变引用 <code>&amp;mut u64</code>",
        "<code>Option&lt;u64&gt;</code>",
        "一个新的 <code>HashMap</code>"
      ],
      answer: 1,
      explanation: "<code>or_insert</code> 返回槽位的可变引用 <code>&amp;mut V</code>，解引用后可直接就地加减。"
    },
    {
      id: "rust-ch5-f1",
      type: "fill",
      title: "Option 转 Result 并传播错误",
      desc: "当 <code>scores.get(name)</code> 为 <code>None</code> 时，立刻返回错误 <code>\"not found\"</code>：",
      question: `fn lookup(scores: &HashMap<&str, u64>, name: &str) -> Result<u64, &'static str> {\n    let v = scores.get(name).___("not found")___;\n    Ok(*v)\n}`,
      blanks: ["ok_or", "?"],
      explanation: "用 <code>.ok_or(\"not found\")?</code> 把 <code>None</code> 转为 <code>Err</code> 并早退。"
    },
    {
      id: "rust-ch5-f2",
      type: "fill",
      title: "补全 Option 默认值兜底",
      desc: "当余额表里没有这个人时默认返回 <code>0</code>：",
      question: `let bal: u64 = map.get("Bob").copied().___(0);`,
      blanks: ["unwrap_or"],
      explanation: "<code>.unwrap_or(default)</code> 在为 <code>None</code> 时返回默认值。"
    },
    {
      id: "rust-ch5-f3",
      type: "fill",
      title: "向 HashMap 插入或累加",
      desc: "若没有该币种则初始化为 0，然后累加 <code>amt</code>：",
      question: `*totals.___(coin.to_string()).___(0) += amt;`,
      blanks: ["entry", "or_insert"],
      explanation: "标准写法是 <code>*map.entry(key).or_insert(0) += val;</code>。"
    },
    {
      id: "rust-ch5-p1",
      type: "code",
      title: "实现安全除法（返回 Result）",
      desc: "请编写函数 <code>safe_div(a: u64, b: u64) -> Result<u64, &'static str></code>：当 <code>b == 0</code> 返回 <code>Err(\"division by zero\")</code>，否则返回 <code>Ok(a / b)</code>。",
      starterCode: `fn safe_div(a: u64, b: u64) -> Result<u64, &'static str> {
    // 返回 Ok 或 Err
    Err("todo")
}`,
      referenceCode: `fn safe_div(a: u64, b: u64) -> Result<u64, &'static str> {
    if b == 0 {
        return Err("division by zero");
    }
    Ok(a / b)
}`,
      testLabels: ["100 / 4", "10 / 0"],
      harness: `fn __rep(idx: usize, actual: Result<u64, &'static str>, exp: Result<u64, &'static str>) {
    if actual == exp { println!("@@CASE_PASS:{}:{:?}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{:?}|{:?}", idx, exp, actual); }
}
fn main() {
    __rep(0, safe_div(100, 4), Ok(25));
    __rep(1, safe_div(10, 0), Err("division by zero"));
}`,
      explanation: "将除数为零的分支显式收口到 <code>Err(...)</code>，调用方必须处理失败。"
    },
    {
      id: "rust-ch5-p2",
      type: "code",
      title: "用 HashMap 汇总地址入账总额",
      desc: "请编写函数 <code>tally_deposits(logs: &[(&str, u64)]) -> HashMap<String, u64></code>：遍历切片里的每条 <code>(地址, 金额)</code> 记录，用 <code>entry(...).or_insert(0)</code> 累计每个地址的总金额。",
      starterCode: `use std::collections::HashMap;

fn tally_deposits(logs: &[(&str, u64)]) -> HashMap<String, u64> {
    let mut totals = HashMap::new();
    // 累计每个地址的总入账
    totals
}`,
      referenceCode: `use std::collections::HashMap;

fn tally_deposits(logs: &[(&str, u64)]) -> HashMap<String, u64> {
    let mut totals = HashMap::new();
    for &(addr, amt) in logs {
        *totals.entry(addr.to_string()).or_insert(0) += amt;
    }
    totals
}`,
      testLabels: ["合并重复地址", "空切片"],
      harness: `fn __rep(idx: usize, ok: bool, actual: String, exp: &str) {
    if ok { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let logs = [("0xA", 100), ("0xB", 50), ("0xA", 200)];
    let m = tally_deposits(&logs);
    let a = m.get("0xA").copied().unwrap_or(0);
    let b = m.get("0xB").copied().unwrap_or(0);
    __rep(0, a == 300 && b == 50, format!("0xA={},0xB={}", a, b), "0xA=300,0xB=50");
    let m1 = tally_deposits(&[]);
    __rep(1, m1.is_empty(), m1.len().to_string(), "0");
}`,
      explanation: "遍历 <code>&amp;[(&amp;str, u64)]</code> 用 <code>entry(addr.to_string()).or_insert(0)</code> 是 Rust 汇总统计的标准套路。"
    }
  ]
};
