window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch6",
  chapterNum: "第 6 章",
  prev: { dir: "ch5", label: "第 5 章 · 错误处理与集合" },
  next: { dir: "ch7", label: "第 7 章 · 闭包与迭代器" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "最后一章收尾 Rust 的三个核心抽象能力：泛型、Trait（行为契约）与基础生命周期标注，然后亲手写出博客《区块链里的那些事（一）》里的完整 Ledger 账本结构体。",
      blocks: [
        { type: "cards", items: [
          { icon: "Trait", title: "Trait 行为契约", desc: "类似 TS 的 interface 或 C++ 抽象基类，但可以在不改原结构体源码的情况下事后为其实现 Trait。" },
          { icon: "'a", title: "生命周期标注", desc: "当函数接收多个引用又返回一个引用时，用 'a 告诉编译器返回值跟谁活得一样久。" },
          { icon: "Ledger", title: "账本实战收官", desc: "结合 HashMap、&mut self、Result 与 ? 实现完整的转账与异常处理。" }
        ]},
        { type: "ol", items: [
          "<strong>6.1 Trait 定义、实现与泛型约束</strong>",
          "<strong>6.2 什么时候必须写生命周期 'a</strong>",
          "<strong>6.3 综合示例：完整 Ledger 账本</strong>",
          "<strong>6.4 常见错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "traits",
      title: "6.1 Trait 定义、实现与泛型约束",
      lead: "和 C++ 虚函数不同，Rust 泛型默认走编译期单态化（Monomorphization），零运行时虚表开销；用 where 或 : Trait 就能限定传入类型必须具备某种能力。",
      blocks: [
        { type: "syntax", html: `<span class="kw">trait</span> <span class="ty">FeeCalc</span> { <span class="kw">fn</span> <span class="var">fee</span>(&amp;<span class="kw">self</span>) -&gt; <span class="ty">u64</span>; }\n<span class="kw">fn</span> <span class="var">print_fee</span>&lt;<span class="ty">T: FeeCalc</span>&gt;(item: &amp;<span class="ty">T</span>) { println!(<span class="ty">"{}"</span>, item.fee()); }` },
        { type: "code", name: "ch6_trait_generic.rs", code: `trait Describable {
    fn summary(&self) -> String;
}

struct EthTx {
    to: String,
    wei: u64,
}

impl Describable for EthTx {
    fn summary(&self) -> String {
        format!("ETH -> {} ({} wei)", self.to, self.wei)
    }
}

fn log_item<T: Describable>(item: &T) {
    println!("[LOG] {}", item.summary());
}

fn main() {
    let tx = EthTx { to: String::from("0xUniswap"), wei: 500 };
    log_item(&tx);
}`, expected: "[LOG] ETH -> 0xUniswap (500 wei)" }
      ]
    },
    {
      id: "lifetimes",
      title: "6.2 什么时候必须写生命周期 'a",
      lead: "平时写单个引用参数（fn f(s: &str) -> &str）编译器能自己猜出来；只有函数「接收两个或以上引用，并返回一个引用」时，编译器才不知道返回的是哪一个，需要写 'a 标明。",
      blocks: [
        { type: "code", name: "ch6_lifetime.rs", code: `fn pick_longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    let s1 = String::from("0x1234");
    let s2 = String::from("0x1234567890");
    println!("较长地址: {}", pick_longer(&s1, &s2));
}`, expected: "较长地址: 0x1234567890" },
        { type: "tip", kind: "info", title: "'a 不会延长任何变量的寿命", body: "生命周期标注只是向编译器<strong>描述</strong>几个引用之间的存活约束关系（返回值的有效时间不超过两个输入里较短的那个），并不会改变任何内存分配。" }
      ]
    },
    {
      id: "capstone",
      title: "6.3 综合示例：完整 Ledger 账本",
      lead: "把博客里贴过的 Rust Ledger 代码补成完整可运行的模块（包含充值、转账、余额查询和错误断言）。",
      blocks: [
        { type: "code", name: "ch6_ledger_capstone.rs", code: `use std::collections::HashMap;

struct Ledger {
    balances: HashMap<String, u64>,
}

impl Ledger {
    fn new() -> Self {
        Self { balances: HashMap::new() }
    }

    fn mint(&mut self, account: &str, amount: u64) {
        *self.balances.entry(account.to_string()).or_insert(0) += amount;
    }

    fn transfer(&mut self, from: &str, to: &str, amount: u64) -> Result<(), &'static str> {
        let from_bal = self.balances.get_mut(from).ok_or("sender not found")?;
        if *from_bal < amount {
            return Err("insufficient");
        }
        *from_bal -= amount;
        *self.balances.entry(to.to_string()).or_insert(0) += amount;
        Ok(())
    }

    fn balance_of(&self, account: &str) -> u64 {
        self.balances.get(account).copied().unwrap_or(0)
    }
}

fn main() {
    let mut ledger = Ledger::new();
    ledger.mint("0xAlice", 1000);
    println!("转账结果: {:?}", ledger.transfer("0xAlice", "0xBob", 350));
    println!("超额测试: {:?}", ledger.transfer("0xAlice", "0xBob", 900));
    println!("Alice={}, Bob={}", ledger.balance_of("0xAlice"), ledger.balance_of("0xBob"));
}`, expected: "转账结果: Ok(())\n超额测试: Err(\"insufficient\")\nAlice=650, Bob=350" }
      ]
    },
    {
      id: "pitfalls",
      title: "6.4 常见错误汇总",
      lead: "泛型、Trait 与生命周期常见问题。",
      blocks: [
        { type: "table", headers: ["问题", "原因", "怎么改"], rows: [
          ["孤儿规则报错（E0117）", "不能在当前包里为外部 Trait 实现外部类型（如为 <code>Vec</code> 实现 <code>Display</code>）", "用元组结构体包一层 <code>struct MyVec(Vec&lt;u64&gt;);</code> 再实现"],
          ["<code>impl Trait</code> vs <code>dyn Trait</code>", "集合里要混装不同结构体时，编译期静态分发 <code>Vec&lt;impl Trait&gt;</code> 装不下", "改用动态分发特征对象 <code>Vec&lt;Box&lt;dyn Trait&gt;&gt;</code>"],
          ["<code>E0106: missing lifetime specifier</code>", "函数接收多个引用又返回一个引用", "显式加 <code>&lt;'a&gt;</code> 标明输入输出引用关系"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：检验 Trait、生命周期与完整账本编写。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch6-c1",
      type: "chooser",
      title: "为自定义结构体实现 Trait 的正确语法",
      desc: "要把 Trait <code>Printable</code> 实现给结构体 <code>Block</code>，语法是：",
      options: [
        "<code>struct Block implements Printable</code>",
        "<code>impl Printable for Block { ... }</code>",
        "<code>impl Block : Printable { ... }</code>",
        "<code>trait Printable for Block { ... }</code>"
      ],
      answer: 1,
      explanation: "固定语法是 <code>impl TraitName for TypeName { ... }</code>。"
    },
    {
      id: "rust-ch6-c2",
      type: "chooser",
      title: "什么时候必须手写生命周期标注 'a",
      desc: "以下哪个函数签名最可能需要手写生命周期参数 <code>'a</code> 才能通过编译？",
      options: [
        "<code>fn len(s: &amp;str) -&gt; usize</code>",
        "<code>fn first(s: &amp;str) -&gt; &amp;str</code>",
        "<code>fn choose(a: &amp;str, b: &amp;str) -&gt; &amp;str</code>",
        "<code>fn add(a: u64, b: u64) -&gt; u64</code>"
      ],
      answer: 2,
      explanation: "存在多个输入引用且返回引用时，编译器无法靠省略规则判断返回值绑定到哪一个输入，需要显式写 <code>'a</code>。"
    },
    {
      id: "rust-ch6-c3",
      type: "chooser",
      title: "derive 派生宏的常见用途",
      desc: "在结构体上面写 <code>#[derive(Debug, Clone, PartialEq)]</code> 可以：",
      options: [
        "把结构体编译成异步函数",
        "让编译器自动生成调试打印（<code>{:?}</code>）、深拷贝（<code>.clone()</code>）与判等（<code>==</code>）实现",
        "关闭借用检查器",
        "自动生成网络 API"
      ],
      answer: 1,
      explanation: "<code>#[derive(...)]</code> 自动为结构体生成常见标准 Trait 的默认实现。"
    },
    {
      id: "rust-ch6-c4",
      type: "chooser",
      title: "Trait 约束写法",
      desc: "想让泛型函数 <code>fn show&lt;T&gt;(x: &amp;T)</code> 只接受实现了 <code>Display</code> 的类型，下面哪种写法正确？",
      options: [
        "<code>fn show&lt;T: Display&gt;(x: &amp;T)</code>",
        "<code>fn show&lt;T extends Display&gt;(x: &amp;T)</code>",
        "<code>fn show&lt;T implements Display&gt;(x: &amp;T)</code>",
        "<code>fn show&lt;T == Display&gt;(x: &amp;T)</code>"
      ],
      answer: 0,
      explanation: "Rust 泛型 Trait Bound 使用冒号 <code>T: TraitName</code>（或配合 <code>where T: TraitName</code>）。"
    },
    {
      id: "rust-ch6-f1",
      type: "fill",
      title: "补全 Trait 实现语法",
      desc: "为 <code>Token</code> 实现 <code>Named</code> Trait：",
      question: `trait Named { fn name(&self) -> &str; }\nstruct Token { sym: String }\nimpl Named ___ Token {\n    fn name(&self) -> &str { &self.sym }\n}`,
      blanks: ["for"],
      explanation: "语法为 <code>impl Trait for Struct</code>。"
    },
    {
      id: "rust-ch6-f2",
      type: "fill",
      title: "补全双输入引用函数的生命周期",
      desc: "返回两个切片中长度较短的那个引用：",
      question: `fn shorter<___>(a: &'a str, b: &'a str) -> &___ str {\n    if a.len() <= b.len() { a } else { b }\n}`,
      blanks: ["'a", "'a"],
      explanation: "在函数名后声明 <code>&lt;'a&gt;</code>，并把相关输入与输出引用标为 <code>&amp;'a str</code>。"
    },
    {
      id: "rust-ch6-f3",
      type: "fill",
      title: "泛型约束使用 where",
      desc: "用 <code>where</code> 子句约束泛型 <code>T</code> 必须同时实现 <code>Clone</code> 和 <code>PartialEq</code>：",
      question: `fn same<T>(a: &T, b: &T) -> bool\n___ T: Clone + PartialEq {\n    a == b\n}`,
      blanks: ["where"],
      explanation: "多个 Trait 约束可以用 <code>+</code> 串联并放到函数签名末尾的 <code>where</code> 子句。"
    },
    {
      id: "rust-ch6-p1",
      type: "code",
      title: "实现 FeePolicy Trait 与泛型汇总",
      desc: "已定义 <code>trait FeePolicy { fn fee(&self) -> u64; }</code> 与 <code>struct FlatFee(u64);</code>。请为 <code>FlatFee</code> 实现 <code>FeePolicy</code>，并编写泛型函数 <code>total_fee&lt;T: FeePolicy&gt;(items: &[T]) -> u64</code> 返回所有元素的 <code>fee()</code> 之和。",
      starterCode: `trait FeePolicy {
    fn fee(&self) -> u64;
}

struct FlatFee(u64);

// 1. 为 FlatFee 实现 FeePolicy

// 2. 实现 total_fee<T: FeePolicy>(items: &[T]) -> u64
fn total_fee<T: FeePolicy>(items: &[T]) -> u64 {
    0
}`,
      referenceCode: `trait FeePolicy {
    fn fee(&self) -> u64;
}

struct FlatFee(u64);

impl FeePolicy for FlatFee {
    fn fee(&self) -> u64 {
        self.0
    }
}

fn total_fee<T: FeePolicy>(items: &[T]) -> u64 {
    let mut sum = 0;
    for item in items {
        sum += item.fee();
    }
    sum
}`,
      testLabels: ["[10, 25, 15]", "空数组"],
      harness: `fn __rep(idx: usize, actual: u64, exp: u64) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let list = [FlatFee(10), FlatFee(25), FlatFee(15)];
    __rep(0, total_fee(&list), 50);
    let empty: [FlatFee; 0] = [];
    __rep(1, total_fee(&empty), 0);
}`,
      explanation: "<code>FlatFee(u64)</code> 是元组结构体，通过 <code>self.0</code> 访问内部数字。"
    },
    {
      id: "rust-ch6-p2",
      type: "code",
      title: "收官实战：实现完整 Ledger::transfer",
      desc: "补全 <code>Ledger</code> 中的 <code>transfer(&mut self, from: &str, to: &str, amount: u64) -> Result<(), &'static str></code>：若 <code>from</code> 不在账本返回 <code>Err(\"sender not found\")</code>；若余额小于 <code>amount</code> 返回 <code>Err(\"insufficient\")</code>；若 <code>from == to</code> 可先拦截或正常完成扣减，确保 <code>from</code> 扣减 <code>amount</code>、<code>to</code> 增加 <code>amount</code> 并返回 <code>Ok(())</code>。",
      starterCode: `use std::collections::HashMap;

struct Ledger {
    balances: HashMap<String, u64>,
}

impl Ledger {
    fn new() -> Self {
        Self { balances: HashMap::new() }
    }

    fn mint(&mut self, who: &str, amount: u64) {
        *self.balances.entry(who.to_string()).or_insert(0) += amount;
    }

    fn transfer(&mut self, from: &str, to: &str, amount: u64) -> Result<(), &'static str> {
        // 校验付款人、扣减并给收款人入账
        Err("todo")
    }
}`,
      referenceCode: `use std::collections::HashMap;

struct Ledger {
    balances: HashMap<String, u64>,
}

impl Ledger {
    fn new() -> Self {
        Self { balances: HashMap::new() }
    }

    fn mint(&mut self, who: &str, amount: u64) {
        *self.balances.entry(who.to_string()).or_insert(0) += amount;
    }

    fn transfer(&mut self, from: &str, to: &str, amount: u64) -> Result<(), &'static str> {
        let from_bal = self.balances.get_mut(from).ok_or("sender not found")?;
        if *from_bal < amount {
            return Err("insufficient");
        }
        *from_bal -= amount;
        *self.balances.entry(to.to_string()).or_insert(0) += amount;
        Ok(())
    }
}`,
      testLabels: ["正常转账", "查无付款人", "余额不足"],
      harness: `fn __rep(idx: usize, ok: bool, actual: String, exp: &str) {
    if ok { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let mut l = Ledger::new();
    l.mint("0xA", 500);
    let r0 = l.transfer("0xA", "0xB", 200);
    let a = l.balances.get("0xA").copied().unwrap_or(0);
    let b = l.balances.get("0xB").copied().unwrap_or(0);
    __rep(0, r0 == Ok(()) && a == 300 && b == 200, format!("{:?},{},{}", r0, a, b), "Ok(()),300,200");
    let r1 = l.transfer("0xNone", "0xB", 10);
    __rep(1, r1 == Err("sender not found"), format!("{:?}", r1), r#"Err("sender not found")"#);
    let r2 = l.transfer("0xA", "0xB", 999);
    __rep(2, r2 == Err("insufficient"), format!("{:?}", r2), r#"Err("insufficient")"#);
}`,
      explanation: "先把 <code>from_bal</code> 改完，NLL 立刻结束第一次可变借用，下一行才能再次调用 <code>self.balances.entry(...)</code>！"
    }
  ]
};
