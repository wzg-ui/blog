window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch4",
  chapterNum: "第 4 章",
  prev: { dir: "ch3", label: "第 3 章 · 引用与借用" },
  next: { dir: "ch5", label: "第 5 章 · 错误处理与集合" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "Rust 没有 class 和继承，数据和行为拆得干干净净：字段放 struct，方法放 impl 块；而它的 enum 比 C++ 强得多——每个枚举成员都能直接附带自己的数据，配合 match 必须穷举所有情况。",
      blocks: [
        { type: "cards", items: [
          { icon: "impl", title: "struct + impl", desc: "用 struct 声明数据结构，用 impl 块挂上构造函数（关联函数）和实例方法（&self / &mut self）。" },
          { icon: "enum", title: "带数据的枚举", desc: "等价于 TypeScript 里的判别联合，一个类型里可以同时装 Transfer、Approve 或 Idle 几种形态。" },
          { icon: "match", title: "match 穷举与 if let", desc: "编译器强制你覆盖 enum 的每一种可能，漏写分支直接不给过编译。" }
        ]},
        { type: "ol", items: [
          "<strong>4.1 struct 定义与 impl 方法</strong>",
          "<strong>4.2 携带数据的 enum 枚举</strong>",
          "<strong>4.3 match 穷举匹配与 if let 简写</strong>",
          "<strong>4.4 常见编译错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "structs",
      title: "4.1 struct 定义与 impl 方法",
      lead: "注意 impl 方法的第一个参数：&self 只读看字段，&mut self 修改自身字段，不写 self 的叫关联函数（比如 Account::new，相当于静态构造器）。",
      blocks: [
        { type: "syntax", html: `<span class="kw">struct</span> <span class="ty">Wallet</span> { owner: <span class="ty">String</span>, balance: <span class="ty">u64</span> }\n<span class="kw">impl</span> <span class="ty">Wallet</span> {\n    <span class="kw">fn</span> <span class="var">new</span>(owner: <span class="ty">String</span>, balance: <span class="ty">u64</span>) -&gt; <span class="ty">Self</span> { <span class="ty">Self</span> { owner, balance } }\n    <span class="kw">fn</span> <span class="var">deposit</span>(&amp;<span class="kw">mut</span> <span class="kw">self</span>, v: <span class="ty">u64</span>) { <span class="kw">self</span>.balance += v; }\n}` },
        { type: "code", name: "ch4_struct_impl.rs", code: `struct Account {
    owner: String,
    balance: u64,
}

impl Account {
    fn new(owner: &str, initial: u64) -> Self {
        Self {
            owner: owner.to_string(),
            balance: initial,
        }
    }

    fn deposit(&mut self, amount: u64) {
        self.balance += amount;
    }

    fn info(&self) -> String {
        format!("{}: {}", self.owner, self.balance)
    }
}

fn main() {
    let mut acc = Account::new("0xAlice", 100);
    acc.deposit(250);
    println!("{}", acc.info());
}`, expected: "0xAlice: 350" },
        { type: "h2", text: "派生宏 #[derive(...)] 与元组结构体" },
        { type: "code", name: "ch4_derive_tuple_struct.rs", code: `#[derive(Debug, Clone, PartialEq)]
struct Wei(u64);

fn main() {
    let a = Wei(500);
    let b = a.clone();
    println!("{:?}, equal={}", a, a == b);
}`, expected: "Wei(500), equal=true" }
      ]
    },
    {
      id: "enums",
      title: "4.2 携带数据的 enum 枚举",
      lead: "在 C++ 里 enum 只是整数别名；在 Rust 里，enum 的每个变体可以像小结构体一样打包各自不同的字段。",
      blocks: [
        { type: "code", name: "ch4_enum_data.rs", code: `enum ChainEvent {
    Deposit { user: String, amount: u64 },
    Withdraw(u64),
    Paused,
}

fn handle(ev: &ChainEvent) -> String {
    match ev {
        ChainEvent::Deposit { user, amount } => format!("+{} from {}", amount, user),
        ChainEvent::Withdraw(v) => format!("-{}", v),
        ChainEvent::Paused => String::from("paused"),
    }
}

fn main() {
    let e1 = ChainEvent::Deposit { user: String::from("0xA"), amount: 500 };
    let e2 = ChainEvent::Withdraw(120);
    let e3 = ChainEvent::Paused;
    println!("{} | {} | {}", handle(&e1), handle(&e2), handle(&e3));
}`, expected: "+500 from 0xA | -120 | paused" }
      ]
    },
    {
      id: "match-flow",
      title: "4.3 match 穷举匹配与 if let",
      lead: "match 同样是个表达式，每个分支产出同样类型的值。如果几十个变体里你只关心其中一种，用 if let 省掉多余的 _ => ()。",
      blocks: [
        { type: "code", name: "ch4_match_if_let.rs", code: `#[allow(dead_code)]
enum Status {
    Pending,
    Confirmed(u64),
    Failed(String),
}

fn main() {
    let s1 = Status::Confirmed(21450000);
    let s2 = Status::Failed(String::from("out of gas"));

    // match 必须覆盖全部 3 种状态
    let msg = match &s2 {
        Status::Pending => String::from("wait"),
        Status::Confirmed(h) => format!("block #{}", h),
        Status::Failed(reason) => format!("err: {}", reason),
    };
    println!("{}", msg);

    // 只关心 Confirmed 这一种时用 if let
    if let Status::Confirmed(height) = s1 {
        println!("已上链高度: {}", height);
    }

    // 搭配弹出队列循环使用 while let
    let mut stack = vec![10, 20, 30];
    let mut sum = 0;
    while let Some(top) = stack.pop() {
        sum += top;
    }
    println!("出栈求和: {}", sum);
}`, expected: "err: out of gas\n已上链高度: 21450000\n出栈求和: 60" }
      ]
    },
    {
      id: "pitfalls",
      title: "4.4 常见编译错误",
      lead: "结构体与枚举匹配常见问题。",
      blocks: [
        { type: "table", headers: ["报错现象", "原因", "怎么改"], rows: [
          ["<code>E0004: non-exhaustive patterns</code>", "<code>match</code> 漏掉了某个枚举成员", "补全分支，或用 <code>_ => ...</code> 兜底"],
          ["调用 <code>&amp;mut self</code> 方法报错", "声明变量时忘了加 <code>mut</code>", "<code>let mut obj = ...;</code>"],
          ["在 <code>match</code> 中顺手把枚举内部的 String Move 走了", "匹配 <code>match ev</code> 而非 <code>match &amp;ev</code>", "对引用做 match 或在模式里用 <code>ref</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习 struct/impl、enum 携带数据与 match 匹配。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch4-c1",
      type: "chooser",
      title: "方法的 &self 与 &mut self",
      desc: "定义一个不需要修改字段、只读取并打印钱包余额的方法，第一个参数应该写成：",
      options: [
        "<code>self</code>",
        "<code>&amp;self</code>",
        "<code>&amp;mut self</code>",
        "<code>mut self</code>"
      ],
      answer: 1,
      explanation: "只读方法用 <code>&amp;self</code>，既不拿走所有权也不需要调用方声明为 <code>mut</code>。"
    },
    {
      id: "rust-ch4-c2",
      type: "chooser",
      title: "Rust 与 C++ 枚举的最大区别",
      desc: "下列对 Rust <code>enum</code> 描述正确的是：",
      options: [
        "每个枚举成员只能是整数常量",
        "同一个枚举的不同成员可以分别携带不同类型和数量的数据",
        "枚举不能拥有 <code>impl</code> 方法",
        "匹配枚举时可以随便漏掉几个成员不处理"
      ],
      answer: 1,
      explanation: "Rust 枚举是代数数据类型，成员可各自携带字段，并且支持 <code>impl</code> 与强制 <code>match</code> 穷举。"
    },
    {
      id: "rust-ch4-c3",
      type: "chooser",
      title: "关联函数与实例方法的区分",
      desc: "像 <code>Ledger::new()</code> 这样通过 <code>::</code> 调用而非 <code>.</code> 调用的函数，特点是：",
      options: [
        "第一个参数必须叫 <code>this</code>",
        "参数列表里没有 <code>self</code>",
        "只能在 <code>main</code> 里调用",
        "返回值一定是 <code>()</code>"
      ],
      answer: 1,
      explanation: "<code>impl</code> 中不含 <code>self</code> 的函数叫关联函数，用 <code>类型::函数名()</code> 调用。"
    },
    {
      id: "rust-ch4-c4",
      type: "chooser",
      title: "什么时候适合用 if let",
      desc: "面对有 5 个成员的枚举，你只想处理其中 1 个成员，其他 4 个什么都不做，最简洁的写法是：",
      options: [
        "写一个完整 <code>match</code> 加 4 行空分支",
        "<code>if let Enum::Variant(x) = val { ... }</code>",
        "使用 <code>while true</code>",
        "先转成字符串再用 <code>if</code>"
      ],
      answer: 1,
      explanation: "<code>if let</code> 是只匹配单一模式的语法糖。"
    },
    {
      id: "rust-ch4-f1",
      type: "fill",
      title: "补全 impl 里的可读可写方法",
      desc: "<code>get</code> 只读返回计数，<code>inc</code> 修改计数：",
      question: `struct Counter { n: u64 }\nimpl Counter {\n    fn get(___) -> u64 { self.n }\n    fn inc(___) { self.n += 1; }\n}`,
      blanks: ["&self", "&mut self"],
      explanation: "只读方法用 <code>&amp;self</code>，修改自身字段用 <code>&amp;mut self</code>。"
    },
    {
      id: "rust-ch4-f2",
      type: "fill",
      title: "补全 match 通配分支",
      desc: "处理 <code>u8</code> 的 1 和 2，其余全部走兜底分支：",
      question: `let label = match code {\n    1 => "ok",\n    2 => "warn",\n    ___ => "other",\n};`,
      blanks: ["_"],
      explanation: "下划线 <code>_</code> 是通配模式，匹配其余所有未列出的情况。"
    },
    {
      id: "rust-ch4-f3",
      type: "fill",
      title: "用 if let 解构枚举",
      desc: "仅在 <code>msg</code> 是 <code>Packet::Text(s)</code> 时打印：",
      question: `___ Packet::Text(s) = msg {\n    println!("{}", s);\n}`,
      blanks: ["if let"],
      explanation: "语法为 <code>if let 模式 = 值 { ... }</code>。"
    },
    {
      id: "rust-ch4-p1",
      type: "code",
      title: "用 struct + impl 实现简单钱包计数器",
      desc: "请实现结构体 <code>Vault { balance: u64 }</code> 及它的三个方法：<code>Vault::new(init: u64) -> Self</code>、<code>deposit(&mut self, v: u64)</code> 和 <code>withdraw(&mut self, v: u64) -> bool</code>（余额不足返回 <code>false</code>，足够则扣减并返回 <code>true</code>）。",
      starterCode: `struct Vault {
    balance: u64,
}

impl Vault {
    fn new(init: u64) -> Self {
        Self { balance: init }
    }

    fn deposit(&mut self, v: u64) {
        // 充值
    }

    fn withdraw(&mut self, v: u64) -> bool {
        // 提现校验与扣减
        false
    }
}`,
      referenceCode: `struct Vault {
    balance: u64,
}

impl Vault {
    fn new(init: u64) -> Self {
        Self { balance: init }
    }

    fn deposit(&mut self, v: u64) {
        self.balance += v;
    }

    fn withdraw(&mut self, v: u64) -> bool {
        if self.balance < v {
            return false;
        }
        self.balance -= v;
        true
    }
}`,
      testLabels: ["充值后取款", "超额取款拒绝"],
      harness: `fn __rep(idx: usize, ok: bool, actual: String, exp: &str) {
    if ok { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let mut v = Vault::new(100);
    v.deposit(50);
    let ok0 = v.withdraw(80);
    __rep(0, ok0 && v.balance == 70, format!("{},{}", ok0, v.balance), "true,70");
    let ok1 = v.withdraw(100);
    __rep(1, !ok1 && v.balance == 70, format!("{},{}", ok1, v.balance), "false,70");
}`,
      explanation: "<code>impl</code> 块里清晰区分了构造器 <code>new</code> 与修改状态的 <code>&amp;mut self</code> 方法。"
    },
    {
      id: "rust-ch4-p2",
      type: "code",
      title: "用 enum + match 计算多类手续费",
      desc: "已定义枚举 <code>enum TxKind { Transfer(u64), Swap { units: u64, rate: u64 }, Free }</code>。请实现 <code>calc_fee(kind: &TxKind) -> u64</code>：<code>Transfer(fee)</code> 返回 <code>fee</code>，<code>Swap</code> 返回 <code>units * rate</code>，<code>Free</code> 返回 <code>0</code>。",
      starterCode: `enum TxKind {
    Transfer(u64),
    Swap { units: u64, rate: u64 },
    Free,
}

fn calc_fee(kind: &TxKind) -> u64 {
    // 使用 match 解构三种变体
    0
}`,
      referenceCode: `enum TxKind {
    Transfer(u64),
    Swap { units: u64, rate: u64 },
    Free,
}

fn calc_fee(kind: &TxKind) -> u64 {
    match kind {
        TxKind::Transfer(fee) => *fee,
        TxKind::Swap { units, rate } => units * rate,
        TxKind::Free => 0,
    }
}`,
      testLabels: ["Transfer(25)", "Swap(100, 3)", "Free"],
      harness: `fn __rep(idx: usize, actual: u64, exp: u64) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    __rep(0, calc_fee(&TxKind::Transfer(25)), 25);
    __rep(1, calc_fee(&TxKind::Swap { units: 100, rate: 3 }), 300);
    __rep(2, calc_fee(&TxKind::Free), 0);
}`,
      explanation: "因为 <code>kind</code> 是借用 <code>&amp;TxKind</code>，模式匹配出的 <code>fee</code> 类型是 <code>&amp;u64</code>，加个 <code>*</code> 即可解引用（或者直接写 <code>*units * *rate</code> / Rust 隐式乘法解引用）。"
    }
  ]
};
