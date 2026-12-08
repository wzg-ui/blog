window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch2",
  chapterNum: "第 2 章",
  prev: { dir: "ch1", label: "第 1 章 · 变量与控制流" },
  next: { dir: "ch3", label: "第 3 章 · 引用与借用" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "这是 Rust 与 C++ / Python 差异最大的一道坎：没有垃圾回收（GC），也不用手动 free/delete，全靠编译期的「所有权」在作用域结束时自动销毁内存。",
      blocks: [
        { type: "cards", items: [
          { icon: "1人", title: "单一所有者", desc: "堆上的每一份数据在任意时刻只能有唯一一个所有者变量；变量离开花括号自动释放（Drop）。" },
          { icon: "Move", title: "赋值即移交", desc: "像 String 这类带堆内存的类型，let s2 = s1 不是深拷贝，而是把控制权移交（Move）给 s2，s1 立刻作废。" },
          { icon: "Copy", title: "纯栈标量可 Copy", desc: "u64、bool、固定标量元组等轻量类型实现了 Copy，赋值就是按位复制，旧变量还能继续用。" }
        ]},
        { type: "ol", items: [
          "<strong>2.1 三条所有权铁律</strong>",
          "<strong>2.2 Move vs Copy 与 Clone 交互演示</strong>",
          "<strong>2.3 函数传参也会转移所有权</strong>",
          "<strong>2.4 常见编译错误（E0382）</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "rules",
      title: "2.1 三条所有权铁律",
      lead: "在 C++ 里两个指针指向同一块堆内存，容易出现重复释放（double free）或悬垂指针；Rust 从源头上禁止「两个老板同时拥有同一份堆数据」。",
      blocks: [
        { type: "ol", items: [
          "Rust 中的每个值都有一个<strong>所有者（Owner）</strong>。",
          "同一时刻<strong>只能有一个</strong>所有者。",
          "当所有者离开作用域（右大括号 <code>}</code>）时，这个值会被自动释放（Drop）。"
        ]},
        { type: "code", name: "ch2_copy_vs_move.rs", code: `fn main() {
    // 1. 整数实现 Copy：拷贝值，两个变量都能用
    let a: u64 = 100;
    let b = a;
    println!("Copy: a={}, b={}", a, b);

    // 2. String 管理堆内存：Move 后原变量失效；要独立副本必须 clone()
    let s1 = String::from("0xAlice");
    let s2 = s1.clone();
    let s3 = s1; // s1 的所有权移交给了 s3
    println!("Clone & Move: s2={}, s3={}", s2, s3);
    // 这里如果再打印 s1 会报错 E0382: borrow of moved value
}`, expected: "Copy: a=100, b=100\nClone & Move: s2=0xAlice, s3=0xAlice" },
        { type: "h2", text: "局部作用域与部分移动（Partial Move）" },
        { type: "p", html: "如果把结构体里的某个 <code>String</code> 字段单独移走，没被移走的 <code>u64</code> 字段（Copy）依然能读，但整个结构体变量不能再整体使用。" },
        { type: "code", name: "ch2_partial_move.rs", code: `struct TxInfo {
    hash: String,
    nonce: u64,
}

fn main() {
    let tx = TxInfo { hash: String::from("0xabc"), nonce: 7 };
    let moved_hash = tx.hash; // 只移走了 hash
    println!("hash={}, nonce={}", moved_hash, tx.nonce);
}`, expected: "hash=0xabc, nonce=7" }
      ]
    },
    {
      id: "move-anim",
      title: "2.2 Move 与 Clone 交互步进演示",
      lead: "把 String 想成栈上的一张「门牌卡（指针 + 长度 + 容量）」加上堆里的一块字节数组。",
      blocks: [
        { type: "stepAnim",
          id: "rust-move-anim",
          title: "所有权 Move 与 E0382 拦截追踪",
          sub: "对比正常移交释放 vs Move 后误用触发编译器报错",
          scenarios: [
            {
              label: "Move 后改用新变量（合法）",
              codeLines: [
                "fn main() {",
                "  let s1 = String::from(\"ETH\");",
                "  let s2 = s1;",
                "  println!(\"{}\", s2);",
                "}"
              ],
              steps: [
                {
                  hl: 2,
                  desc: "在堆上分配 <code>\"ETH\"</code>，栈上变量 <code>s1</code> 持有指针，此时 <code>s1</code> 是唯一所有者。",
                  states: [
                    { name: "s1 (栈门牌)", badge: "Owner", value: "ptr -> Heap(\"ETH\")", status: "ok" }
                  ]
                },
                {
                  hl: 3,
                  desc: "执行 <code>let s2 = s1;</code>：只复制栈上的指针门牌给 <code>s2</code>，同时<strong>编译器将 s1 标记为失效（Moved）</strong>，防止将来两个变量各释放一次堆内存。",
                  states: [
                    { name: "s1", badge: "Moved (已作废)", value: "不可再读", status: "moved" },
                    { name: "s2 (栈门牌)", badge: "新 Owner", value: "ptr -> Heap(\"ETH\")", status: "ok" }
                  ]
                },
                {
                  hl: [4, 5],
                  desc: "打印 <code>s2</code> 正常输出；到达 <code>}</code> 时只有 <code>s2</code> 负责自动释放堆内存，零重复释放。",
                  states: [
                    { name: "s2", badge: "作用域结束 Drop", value: "释放 Heap(\"ETH\")", status: "active" }
                  ]
                }
              ]
            },
            {
              label: "Move 后继续用 s1（E0382 报错）",
              codeLines: [
                "fn main() {",
                "  let s1 = String::from(\"ETH\");",
                "  let s2 = s1;",
                "  println!(\"{} {}\", s1, s2);",
                "}"
              ],
              steps: [
                {
                  hl: 3,
                  desc: "<code>s1</code> 的所有权已经移交给了 <code>s2</code>。",
                  states: [
                    { name: "s1", badge: "Moved", value: "已失去控制权", status: "moved" },
                    { name: "s2", badge: "Owner", value: "ptr -> Heap(\"ETH\")", status: "ok" }
                  ]
                },
                {
                  hl: 4,
                  isError: true,
                  desc: "尝试在 <code>println!</code> 中再次读取 <code>s1</code>，编译期直接抛出 <strong>E0382: borrow of moved value: s1</strong>！解决办法：上一行改用 <code>s1.clone()</code>，或者下一章学改传引用 <code>&s1</code>。",
                  states: [
                    { name: "println!(..., s1)", badge: "E0382 编译拦住", value: "use of moved value: `s1`", status: "error" }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "fn-ownership",
      title: "2.3 函数传参也会转移所有权",
      lead: "把一个 String 直接按值传进函数，相当于把东西送给函数了，调用完函数它就被函数自己 Drop 掉了；除非函数把它作为返回值再还回来。",
      blocks: [
        { type: "code", name: "ch2_fn_transfer.rs", code: `fn append_tag(mut addr: String) -> String {
    addr.push_str(" [verified]");
    addr // 把所有权还给调用者
}

fn consume_num(n: u64) {
    println!("函数内使用 Copy 数值: {}", n);
}

fn main() {
    let raw = String::from("0x1234");
    let tagged = append_tag(raw);
    // raw 此时已移交，但 tagged 拿回了新的所有权
    println!("结果: {}", tagged);

    let x = 42u64;
    consume_num(x);
    println!("x 依然可用: {}", x);
}`, expected: "结果: 0x1234 [verified]\n函数内使用 Copy 数值: 42\nx 依然可用: 42" },
        { type: "tip", kind: "info", title: "每次传参都交出再还回来太麻烦了！", body: "你肯定也觉得写 <code>let tagged = append_tag(raw);</code> 很别扭。所以下一章的<strong>借用（&T / &mut T）</strong>才是日常传参的主力——只借给函数用一会儿，不交所有权。" }
      ]
    },
    {
      id: "pitfalls",
      title: "2.4 常见编译错误（E0382）",
      lead: "遇到「value moved here」时，记住三条出路。",
      blocks: [
        { type: "table", headers: ["场景", "报错提示", "三种标准改法"], rows: [
          ["赋值后用原变量", "<code>E0382: borrow of moved value</code>", "① <code>s1.clone()</code> 深拷贝 ② 只用新变量 ③ 改用引用 <code>&s1</code>"],
          ["循环里把 String 传给函数", "<code>value moved into function in previous iteration</code>", "把函数参数改为借用 <code>&str</code> 或每次传 <code>.clone()</code>"],
          ["部分移动（Partial Move）", "只移走了结构体某个非 Copy 字段", "未移走的其他 Copy 字段仍可用，但整个结构体不再完整"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：检验 Copy vs Move、Clone 与函数所有权移交。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch2-c1",
      type: "chooser",
      title: "以下哪种类型赋值时发生 Copy 而非 Move",
      desc: "执行 <code>let b = a;</code> 之后，下列哪种类型的 <code>a</code> 还能继续读取？",
      options: [
        "<code>String</code>",
        "<code>Vec&lt;u64&gt;</code>",
        "<code>(u64, bool)</code>",
        "包含 <code>String</code> 字段的结构体"
      ],
      answer: 2,
      explanation: "只有所有成员都实现了 <code>Copy</code> 的轻量类型（如 <code>(u64, bool)</code>）才支持自动复制；堆分配容器默认是 Move。"
    },
    {
      id: "rust-ch2-c2",
      type: "chooser",
      title: "E0382 错误的含义",
      desc: "编译器报 <code>error[E0382]: borrow of moved value: `tx`</code> 时，说明你做了什么？",
      options: [
        "忘记写分号",
        "<code>tx</code> 的所有权已经被移交给了别的变量或函数，但你又试图使用 <code>tx</code>",
        "数组下标越界",
        "没有开启 unsafe 块"
      ],
      answer: 1,
      explanation: "E0382 是最经典的所有权转移后误用报错。"
    },
    {
      id: "rust-ch2-c3",
      type: "chooser",
      title: "什么时候内存会被释放（Drop）",
      desc: "Rust 里用 <code>String::from(\"abc\")</code> 申请的堆内存在什么时候释放？",
      options: [
        "等后台垃圾回收线程定期扫描",
        "必须手写 <code>free(s)</code> 才会释放",
        "当当前拥有它的变量离开作用域右大括号 <code>}</code> 时自动释放",
        "程序完全退出时才一起释放"
      ],
      answer: 2,
      explanation: "Rust 采用编译期确定的 RAII 所有权释放机制，零 GC 开销。"
    },
    {
      id: "rust-ch2-c4",
      type: "chooser",
      title: "String::clone() 的行为",
      desc: "执行 <code>let s2 = s1.clone();</code> 后，内存里发生的事情是：",
      options: [
        "<code>s1</code> 失效，<code>s2</code> 接管原内存",
        "复制了一份新的堆内存数据，<code>s1</code> 和 <code>s2</code> 各自独立拥有一份，互不干扰",
        "两者共享同一份堆指针但计数加一",
        "编译报错"
      ],
      answer: 1,
      explanation: "<code>.clone()</code> 是显式的深拷贝操作，性能开销肉眼可见。"
    },
    {
      id: "rust-ch2-f1",
      type: "fill",
      title: "用 clone 保留原字符串所有权",
      desc: "使下面代码最后一行打印 <code>s1</code> 和 <code>s2</code> 均能编译通过：",
      question: `let s1 = String::from("Solana");\nlet s2 = s1.___();\nprintln!("{} {}", s1, s2);`,
      blanks: ["clone"],
      explanation: "显式调用 <code>.clone()</code> 复制堆数据，从而让 <code>s1</code> 保留原来的所有权。"
    },
    {
      id: "rust-ch2-f2",
      type: "fill",
      title: "让函数接收并归还所有权",
      desc: "补全函数签名，接管 <code>String</code> 后再还回去：",
      question: `fn add_prefix(s: String) ___ String {\n    format!("0x{}", s)\n}`,
      blanks: ["->"],
      explanation: "返回新构造或修改后的 <code>String</code> 即可把所有权归还给调用方。"
    },
    {
      id: "rust-ch2-f3",
      type: "fill",
      title: "声明可变所有权参数",
      desc: "在函数参数里直接原地向拿到的 <code>String</code> 末尾追加内容：",
      question: `fn push_dot(___ s: String) -> String {\n    s + "."\n}`,
      blanks: ["mut"],
      explanation: "参数绑定也可以加 <code>mut</code>（如果是直接 <code>s.push('.')</code> 必须加 <code>mut</code>；即便用 <code>+</code> 消耗 <code>s</code>，加 <code>mut</code> 也是允许修改绑定）。"
    },
    {
      id: "rust-ch2-p1",
      type: "code",
      title: "接管字符串并包装返回（Move 归还）",
      desc: "请编写函数 <code>wrap_addr(mut addr: String) -> String</code>：如果 <code>addr</code> 不以 <code>\"0x\"</code> 开头，返回 <code>format!(\"0x{}\", addr)</code>；否则原地返回 <code>addr</code>（提示：用 <code>addr.starts_with(\"0x\")</code>）。",
      starterCode: `fn wrap_addr(addr: String) -> String {
    // 补充判断逻辑并把 String 所有权返回
    addr
}`,
      referenceCode: `fn wrap_addr(addr: String) -> String {
    if addr.starts_with("0x") {
        addr
    } else {
        format!("0x{}", addr)
    }
}`,
      testLabels: ["缺少前缀", "已有 0x 前缀", "空字符串"],
      harness: `fn __rep(idx: usize, actual: String, exp: &str) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    __rep(0, wrap_addr(String::from("abc")), "0xabc");
    __rep(1, wrap_addr(String::from("0x123")), "0x123");
    __rep(2, wrap_addr(String::from("")), "0x");
}`,
      explanation: "如果已带 <code>0x</code> 直接把拿到的 <code>addr</code> 所有权退还，零额外内存分配。"
    },
    {
      id: "rust-ch2-p2",
      type: "code",
      title: "用 clone 构造独立双份记录",
      desc: "请编写函数 <code>duplicate_with_tag(base: String, tag: &str) -> (String, String)</code>，返回元组 <code>(原始 base, 拼上 tag 后的新字符串)</code>，不能丢失 <code>base</code> 的所有权。",
      starterCode: `fn duplicate_with_tag(base: String, tag: &str) -> (String, String) {
    // 使用 clone 或 format! 保留原始 base
    (String::new(), String::new())
}`,
      referenceCode: `fn duplicate_with_tag(base: String, tag: &str) -> (String, String) {
    let second = format!("{}{}", base, tag);
    (base, second)
}`,
      testLabels: ["(\"ETH\", \"-MAIN\")", "(\"USDT\", \"\")"],
      harness: `fn __rep(idx: usize, actual: (String, String), e0: &str, e1: &str) {
    if actual.0 == e0 && actual.1 == e1 {
        println!("@@CASE_PASS:{}:{},{}", idx, actual.0, actual.1);
    } else {
        println!("@@CASE_FAIL:{}:{},{}|{},{}", idx, e0, e1, actual.0, actual.1);
    }
}
fn main() {
    __rep(0, duplicate_with_tag(String::from("ETH"), "-MAIN"), "ETH", "ETH-MAIN");
    __rep(1, duplicate_with_tag(String::from("USDT"), ""), "USDT", "USDT");
}`,
      explanation: "<code>format!</code> 只读取了 <code>base</code>（自动借用），不会把 <code>base</code> 移走，之后还能把 <code>base</code> 原封不动放进返回元组。"
    }
  ]
};
