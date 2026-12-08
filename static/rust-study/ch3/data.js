window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch3",
  chapterNum: "第 3 章",
  prev: { dir: "ch2", label: "第 2 章 · 所有权与 Move" },
  next: { dir: "ch4", label: "第 4 章 · 结构体与枚举" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "写链上节点程序时，全网账本几百 GB，不可能每次传参都拷贝或者移交所有权。借用（Borrowing）就像「读写锁」：只看账本允许大家一起看，改账本时只能一人独占。",
      blocks: [
        { type: "cards", items: [
          { icon: "&T", title: "不可变借用（共享读）", desc: "任意多个 &T 可以同时存在，大家只读不改，多线程/单线程都安全。" },
          { icon: "&mut T", title: "可变借用（独占写）", desc: "同一时间同一份数据最多只能有一个 &mut T，且不能和任何 &T 同时活跃。" },
          { icon: "&[T]", title: "切片（Slice）", desc: "&str 和 &[u64] 只是一段连续数据的「只读窗口引用」，不拥有内存。" }
        ]},
        { type: "ol", items: [
          "<strong>3.1 引用与借用两条铁律</strong>",
          "<strong>3.2 借用冲突与 NLL 步进演示</strong>",
          "<strong>3.3 字符串切片 &str 与数组切片 &[T]</strong>",
          "<strong>3.4 常见编译错误（E0502 / E0499 / E0106）</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "borrowing",
      title: "3.1 引用与借用两条铁律",
      lead: "记住这句话就能理解 80% 的 Rust 借用检查器：读读共享、读写互斥、写写互斥，而且借用的寿命绝对不能比原主人还长。",
      blocks: [
        { type: "syntax", html: `<span class="kw">fn</span> <span class="var">read_len</span>(<span class="var">s</span>: &amp;<span class="ty">String</span>) -&gt; <span class="ty">usize</span> { s.len() }      <span class="cmt">// 只读借用</span>\n<span class="kw">fn</span> <span class="var">add_wei</span>(<span class="var">b</span>: &amp;<span class="kw">mut</span> <span class="ty">u64</span>, <span class="var">v</span>: <span class="ty">u64</span>) { *b += v; }         <span class="cmt">// 可变借用，解引用 * 修改</span>` },
        { type: "code", name: "ch3_borrow_basic.rs", code: `fn calc_fee(addr: &str, amount: u64) -> u64 {
    if addr.starts_with("0x") { amount / 100 } else { amount / 50 }
}

fn credit(balance: &mut u64, amount: u64) {
    *balance += amount;
}

fn main() {
    let to = String::from("0xAlice");
    let r1 = &to;
    let r2 = &to; // 允许多个只读借用共存
    println!("r1={}, r2={}, fee={}", r1, r2, calc_fee(&to, 5000));

    let mut bal: u64 = 1000;
    credit(&mut bal, 250);
    println!("最新余额: {}", bal);
}`, expected: "r1=0xAlice, r2=0xAlice, fee=50\n最新余额: 1250" }
      ]
    },
    {
      id: "borrow-anim",
      title: "3.2 借用检查器步进演示",
      lead: "现代 Rust（NLL，非词法作用域生命周期）不是等到右大括号才放锁，只要一个引用「最后一次被用完」，它的借用锁立刻就释放了。",
      blocks: [
        { type: "stepAnim",
          id: "rust-borrow-anim",
          title: "借用读写锁与 NLL 生命周期追踪",
          sub: "观察何时触发 E0502 冲突，以及 NLL 如何自动解开冲突",
          scenarios: [
            {
              label: "读写分离（NLL 合法放行）",
              codeLines: [
                "fn main() {",
                "  let mut s = String::from(\"ETH\");",
                "  let r1 = &s;",
                "  let r2 = &s;",
                "  println!(\"{} {}\", r1, r2);",
                "  let w = &mut s;",
                "  w.push_str(\"-L2\");",
                "  println!(\"{}\", w);",
                "}"
              ],
              steps: [
                {
                  hl: [3, 4],
                  desc: "创建两个不可变引用 <code>r1</code>、<code>r2</code>。共享读锁可以叠加多个，完全合法。",
                  states: [
                    { name: "s (原始数据)", badge: "共享读锁 ×2", value: "\"ETH\"", status: "borrowed" },
                    { name: "r1, r2", badge: "&String 活跃", value: "指向 s", status: "borrowed" }
                  ]
                },
                {
                  hl: 5,
                  desc: "第 5 行打印完 <code>r1</code>、<code>r2</code> 后，后面代码再也没用到它俩——<strong>NLL 立刻结束 r1 和 r2 的读锁</strong>！",
                  states: [
                    { name: "r1, r2", badge: "已使用完毕（释放）", value: "生命周期结束", status: "moved" },
                    { name: "s 锁状态", badge: "空闲无锁", value: "可重新借用", status: "ok" }
                  ]
                },
                {
                  hl: [6, 7, 8],
                  desc: "第 6 行拿独占写锁 <code>w = &mut s</code> 顺利通过！改完打印出 <code>ETH-L2</code>。",
                  states: [
                    { name: "w", badge: "&mut String 独占锁", value: "\"ETH-L2\"", status: "mut" }
                  ]
                }
              ]
            },
            {
              label: "读锁未完就拿写锁（E0502 报错）",
              codeLines: [
                "fn main() {",
                "  let mut s = String::from(\"ETH\");",
                "  let r1 = &s;",
                "  let w = &mut s;",
                "  println!(\"{} {}\", r1, w);",
                "}"
              ],
              steps: [
                {
                  hl: 3,
                  desc: "先拿了一个只读借用 <code>r1 = &s</code>，注意第 5 行还会用到 <code>r1</code>，所以 <code>r1</code> 必须活到第 5 行。",
                  states: [
                    { name: "r1", badge: "&String 活跃中", value: "一直活到第 5 行", status: "borrowed" }
                  ]
                },
                {
                  hl: 4,
                  isError: true,
                  desc: "第 4 行在 <code>r1</code> 还活着的时候尝试拿 <code>&mut s</code>，读写锁冲突！编译器直接拦下 <strong>E0502: cannot borrow `s` as mutable because it is also borrowed as immutable</strong>。",
                  states: [
                    { name: "w = &mut s", badge: "E0502 读写冲突", value: "r1 尚未用完，禁止同时写", status: "error" }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "slices",
      title: "3.3 字符串切片 &str 与数组切片 &[T]",
      lead: "写函数接收字符串或数组时，尽量写 &str 和 &[T]，不要写死 &String 和 &Vec<T>——因为前者同时接得住字面量、完整容器和截取的子段。",
      blocks: [
        { type: "code", name: "ch3_slices.rs", code: `fn first_word(s: &str) -> &str {
    match s.find(' ') {
        Some(idx) => &s[..idx],
        None => s,
    }
}

fn sum_slice(nums: &[u64]) -> u64 {
    let mut total = 0;
    for &n in nums {
        total += n;
    }
    total
}

fn main() {
    let line = String::from("transfer 500 USDT");
    let vec = vec![10u64, 20, 30, 40];

    println!("首词: {}", first_word(&line));
    println!("字面量首词: {}", first_word("approve 100"));
    println!("中段求和: {}", sum_slice(&vec[1..3]));
}`, expected: "首词: transfer\n字面量首词: approve\n中段求和: 50" },
        { type: "h2", text: "可变切片 &mut [T] 原地修改" },
        { type: "code", name: "ch3_mut_slice.rs", code: `fn double_in_place(nums: &mut [u64]) {
    for n in nums.iter_mut() {
        *n *= 2;
    }
}

fn main() {
    let mut fees = [10u64, 30, 20, 40];
    double_in_place(&mut fees[1..3]); // 只把中间两项翻倍
    println!("{:?}", fees);
}`, expected: "[10, 60, 40, 40]" },
        { type: "tip", kind: "warn", title: "中文字符切片小心字节边界", body: "<code>&s[0..1]</code> 按<strong>字节</strong>而不是字符下标切。如果切在一个中文汉字中间会直接 panic；处理 UTF-8 文本通常用 <code>.chars()</code> 或 <code>.find()</code> 返回的索引。" }
      ]
    },
    {
      id: "pitfalls",
      title: "3.4 常见编译错误",
      lead: "借用检查器的常见报错速查。",
      blocks: [
        { type: "table", headers: ["报错代码", "触发原因", "怎么改"], rows: [
          ["<code>E0502</code>", "同时存在活跃的 <code>&amp;T</code> 和 <code>&amp;mut T</code>", "先把只读引用用完（打印完）再申请 <code>&amp;mut</code>"],
          ["<code>E0499</code>", "同一时刻申请了两个 <code>&amp;mut T</code>", "错开使用顺序，或用切片 <code>split_at_mut</code>"],
          ["<code>E0597</code> / 悬垂引用", "函数返回局部变量的引用 <code>&amp;local</code>", "直接返回拥有所有权的值 <code>String</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习共享/可变借用规则、切片与原地修改。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch3-c1",
      type: "chooser",
      title: "同一时刻最多几个可变借用",
      desc: "对于同一个变量 <code>x</code>，在同一作用域活跃期间，Rust 允许同时存在：",
      options: [
        "任意多个 <code>&amp;mut x</code>",
        "最多 1 个 <code>&amp;mut x</code>，且不能同时存在活跃的 <code>&amp;x</code>",
        "1 个 <code>&amp;mut x</code> 和 1 个 <code>&amp;x</code> 共存",
        "最多 2 个 <code>&amp;mut x</code>"
      ],
      answer: 1,
      explanation: "可变借用独占数据访问权，杜绝数据竞争。"
    },
    {
      id: "rust-ch3-c2",
      type: "chooser",
      title: "函数参数的最佳实践",
      desc: "一个只负责检查地址前缀的只读函数，参数类型写成哪个最通用？",
      options: [
        "<code>addr: String</code>",
        "<code>addr: &amp;String</code>",
        "<code>addr: &amp;str</code>",
        "<code>addr: &amp;mut String</code>"
      ],
      answer: 2,
      explanation: "<code>&amp;str</code> 既能接收字符串字面量，也能自动通过 Deref 强制转换接收 <code>&amp;String</code> 与字符串切片。"
    },
    {
      id: "rust-ch3-c3",
      type: "chooser",
      title: "悬垂引用防护",
      desc: "函数 <code>fn make() -> &amp;String { let s = String::from(\"hi\"); &amp;s }</code> 为何无法通过编译？",
      options: [
        "字符串太短",
        "<code>s</code> 在函数结束时就被销毁了，返回的引用将指向无效内存",
        "没有加 <code>mut</code>",
        "返回值必须用双引号"
      ],
      answer: 1,
      explanation: "Rust 在编译期杜绝返回局部变量的引用（悬垂指针），此时应直接返回 <code>String</code> 移交所有权。"
    },
    {
      id: "rust-ch3-c4",
      type: "chooser",
      title: "通过可变引用修改原始数值",
      desc: "已知 <code>fn inc(n: &amp;mut u64) { ... }</code>，函数体内要让原数加 1，应该写：",
      options: [
        "<code>n += 1;</code>",
        "<code>*n += 1;</code>",
        "<code>&amp;n += 1;</code>",
        "<code>let n = n + 1;</code>"
      ],
      answer: 1,
      explanation: "必须先用 <code>*n</code> 解引用拿到它指向的数值本身，才能做 <code>+= 1</code>。"
    },
    {
      id: "rust-ch3-f1",
      type: "fill",
      title: "补全只读和可变借用函数",
      desc: "只读统计长度，可变引用清空向量：",
      question: `fn count(v: ___ [u64]) -> usize { v.len() }\nfn reset(v: ___ Vec<u64>) { v.clear(); }`,
      blanks: ["&", "&mut"],
      explanation: "只读切片传 <code>&amp;[u64]</code>，需要清空原容器传 <code>&amp;mut Vec&lt;u64&gt;</code>。"
    },
    {
      id: "rust-ch3-f2",
      type: "fill",
      title: "补全解引用扣款",
      desc: "当余额足够时通过可变引用扣减：",
      question: `fn spend(bal: &mut u64, cost: u64) -> bool {\n    if *bal < cost { return false; }\n    ___ -= cost;\n    true\n}`,
      blanks: ["*bal"],
      explanation: "修改可变引用指向的原始值要写 <code>*bal -= cost;</code>。"
    },
    {
      id: "rust-ch3-f3",
      type: "fill",
      title: "截取切片范围",
      desc: "从数组 <code>arr</code> 中借用前 3 个元素作为切片：",
      question: `let arr = [10, 20, 30, 40];\nlet head: &[i32] = &arr[___];`,
      blanks: ["..3", "0..3"],
      explanation: "<code>&amp;arr[..3]</code> 或 <code>&amp;arr[0..3]</code> 借用前三个元素。"
    },
    {
      id: "rust-ch3-p1",
      type: "code",
      title: "借用互换与原地转账",
      desc: "请编写函数 <code>transfer_bal(from: &mut u64, to: &mut u64, amount: u64) -> bool</code>：如果 <code>*from < amount</code> 返回 <code>false</code>，否则从 <code>*from</code> 减去 <code>amount</code> 并加到 <code>*to</code>，返回 <code>true</code>。",
      starterCode: `fn transfer_bal(from: &mut u64, to: &mut u64, amount: u64) -> bool {
    // 校验余额后通过解引用完成扣款与入账
    false
}`,
      referenceCode: `fn transfer_bal(from: &mut u64, to: &mut u64, amount: u64) -> bool {
    if *from < amount {
        return false;
    }
    *from -= amount;
    *to += amount;
    true
}`,
      testLabels: ["够扣 500->100 转 200", "不够扣 50->100 转 200"],
      harness: `fn __rep(idx: usize, ok: bool, a: u64, b: u64, e_ok: bool, ea: u64, eb: u64) {
    if ok == e_ok && a == ea && b == eb {
        println!("@@CASE_PASS:{}:{},{},{}", idx, ok, a, b);
    } else {
        println!("@@CASE_FAIL:{}:{},{},{}|{},{},{}", idx, e_ok, ea, eb, ok, a, b);
    }
}
fn main() {
    let (mut a, mut b) = (500, 100);
    let ok0 = transfer_bal(&mut a, &mut b, 200);
    __rep(0, ok0, a, b, true, 300, 300);

    let (mut c, mut d) = (50, 100);
    let ok1 = transfer_bal(&mut c, &mut d, 200);
    __rep(1, ok1, c, d, false, 50, 100);
}`,
      explanation: "在调用侧，因为 <code>a</code> 和 <code>b</code> 是两个独立变量，Rust 允许同时把 <code>&amp;mut a</code> 和 <code>&amp;mut b</code> 传进函数。"
    },
    {
      id: "rust-ch3-p2",
      type: "code",
      title: "借用切片找最大值",
      desc: "请编写函数 <code>max_in_slice(nums: &[u64]) -> u64</code>，如果切片为空返回 <code>0</code>，否则返回切片里的最大元素（不要拿走所有权）。",
      starterCode: `fn max_in_slice(nums: &[u64]) -> u64 {
    // 遍历切片找出最大值
    0
}`,
      referenceCode: `fn max_in_slice(nums: &[u64]) -> u64 {
    let mut best = 0;
    for &n in nums {
        if n > best {
            best = n;
        }
    }
    best
}`,
      testLabels: ["[3, 99, 12]", "空切片 []", "[0, 7]"],
      harness: `fn __rep(idx: usize, actual: u64, exp: u64) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let v = vec![3, 99, 12];
    __rep(0, max_in_slice(&v), 99);
    __rep(1, max_in_slice(&[]), 0);
    __rep(2, max_in_slice(&[0, 7]), 7);
}`,
      explanation: "用 <code>for &n in nums</code> 直接解构出 <code>u64</code> 值，读取完不会影响原向量。"
    }
  ]
};
