window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch9",
  chapterNum: "第 9 章",
  prev: { dir: "ch8", label: "第 8 章 · 模块与标准 Trait" },
  next: { dir: "ch10", label: "第 10 章 · 网络 I/O 与协议分包" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "这一章进入系统级编程核心：怎样用智能指针打破「单个所有者」和「编译期借用」的限制（同时不牺牲内存安全），以及怎样用大小端字节序和位运算精确操纵原始字节。",
      blocks: [
        { type: "cards", items: [
          { icon: "Box", title: "Box<T> 堆指针", desc: "像 C++ unique_ptr：独占堆内存，用于递归数据结构（如链表/AST）或避免大结构体栈拷贝。" },
          { icon: "Rc", title: "Rc<T> 与 RefCell<T>", desc: "Rc 允许单线程多个共享所有者（引用计数）；RefCell 把借用检查推迟到运行时动态执行。" },
          { icon: "0xFF", title: "大小端字节与位运算", desc: "网络和区块头全是字节流，用 to_be_bytes / from_be_bytes 和位掩码精确拆装整数。" }
        ]},
        { type: "ol", items: [
          "<strong>9.1 Box<T> 与递归类型</strong>",
          "<strong>9.2 Rc 与 RefCell 内部可变性（含交互演示）</strong>",
          "<strong>9.3 大小端字节序、位运算与 unsafe 边界</strong>",
          "<strong>9.4 常见系统层坑点</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "box-ptr",
      title: "9.1 Box<T> 与递归类型",
      lead: "结构体里直接嵌套自己（enum List { Cons(i32, List) }）大小是无穷大的，编译报错 E0072；用 Box 包一层变成固定大小的指针就能编译通过。",
      blocks: [
        { type: "code", name: "ch9_box_list.rs", code: `enum List {
    Cons(i32, Box<List>),
    Nil,
}

fn sum_list(node: &List) -> i32 {
    match node {
        List::Cons(v, next) => v + sum_list(next),
        List::Nil => 0,
    }
}

fn main() {
    let list = List::Cons(10, Box::new(List::Cons(20, Box::new(List::Nil))));
    println!("链表之和: {}, Box指针字节: {}", sum_list(&list), std::mem::size_of::<Box<List>>());
}`, expected: "链表之和: 30, Box指针字节: 8" }
      ]
    },
    {
      id: "rc-refcell",
      title: "9.2 Rc 与 RefCell 交互步进演示",
      lead: "图节点、共享缓存经常需要「多个地方共同拥有，而且其中某个地方要改里面的值」，单线程下标准组合就是 Rc<RefCell<T>>。",
      blocks: [
        { type: "stepAnim",
          id: "rust-rc-refcell-anim",
          title: "Rc 引用计数与 RefCell 运行时借用追踪",
          sub: "观察 Rc::clone 如何增减强引用计数，以及 RefCell 违反互斥规则时触发运行期 panic",
          scenarios: [
            {
              label: "正常共享修改（borrow_mut 释放后退出）",
              codeLines: [
                "let shared = Rc::new(RefCell::new(100));",
                "let a = Rc::clone(&shared);",
                "let b = Rc::clone(&shared);",
                "*a.borrow_mut() += 50;",
                "println!(\"{} {}\", b.borrow(), Rc::strong_count(&shared));"
              ],
              steps: [
                {
                  hl: 1,
                  desc: "创建 <code>Rc&lt;RefCell&lt;100&gt;&gt;</code>，堆上计数器初始化为 <code>strong_count = 1</code>。",
                  states: [
                    { name: "strong_count", badge: "引用计数", value: "1 (shared)", status: "active" },
                    { name: "内部值", badge: "RefCell 状态: 空闲", value: "100", status: "ok" }
                  ]
                },
                {
                  hl: [2, 3],
                  desc: "两次 <code>Rc::clone</code> 只增加整数引用计数，不深拷贝数据，<code>strong_count</code> 升为 <code>3</code>。",
                  states: [
                    { name: "strong_count", badge: "3 个所有者", value: "3 (shared, a, b)", status: "borrowed" }
                  ]
                },
                {
                  hl: 4,
                  desc: "<code>a.borrow_mut()</code> 在运行时拿到独占可变借用，把 <code>100</code> 改为 <code>150</code>；语句分号结束时临时 <code>RefMut</code> 立刻释放。",
                  states: [
                    { name: "a.borrow_mut()", badge: "临时写锁 → 已释放", value: "内部值变为 150", status: "mut" }
                  ]
                },
                {
                  hl: 5,
                  desc: "<code>b.borrow()</code> 拿到只读借用读取到最新值 <code>150</code>，三个指针共享同一份修改。",
                  states: [
                    { name: "输出", badge: "共享同步", value: "150 3", status: "ok" }
                  ]
                }
              ]
            },
            {
              label: "同一作用域双 borrow_mut（运行时 panic）",
              codeLines: [
                "let cell = RefCell::new(10);",
                "let mut w1 = cell.borrow_mut();",
                "let mut w2 = cell.borrow_mut(); // 运行期 panic!",
                "*w1 += 1; *w2 += 1;"
              ],
              steps: [
                {
                  hl: 2,
                  desc: "<code>w1</code> 拿到了 <code>RefCell</code> 的唯一写借用并一直握在手里没放。",
                  states: [
                    { name: "w1", badge: "借用状态: 活跃写入", value: "RefMut(10)", status: "mut" }
                  ]
                },
                {
                  hl: 3,
                  isError: true,
                  desc: "在 <code>w1</code> 还没释放时再次调 <code>borrow_mut()</code>：编译期看不出来，但 <code>RefCell</code> 会在运行时直接 <strong>panic: already borrowed</strong> 保住内存安全！",
                  states: [
                    { name: "w2 = cell.borrow_mut()", badge: "运行时 Panic", value: "already mutably borrowed", status: "error" }
                  ]
                }
              ]
            }
          ]
        },
        { type: "code", name: "ch9_rc_refcell.rs", code: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let pool = Rc::new(RefCell::new(vec![10u64, 20]));
    let writer = Rc::clone(&pool);
    let reader = Rc::clone(&pool);

    writer.borrow_mut().push(30);
    println!("len={}, count={}", reader.borrow().len(), Rc::strong_count(&pool));
}`, expected: "len=3, count=3" }
      ]
    },
    {
      id: "bytes-unsafe",
      title: "9.3 大小端字节、位运算与 unsafe 边界",
      lead: "系统与协议层必须精确把控字节顺序（网络协议几乎全用大端 Big-Endian）。另外了解 unsafe：它不是关掉借用检查器，只解锁解引用裸指针等 5 项特权，所有规则仍照常生效。",
      blocks: [
        { type: "code", name: "ch9_bytes_endian.rs", code: `fn main() {
    let val: u32 = 0x1234_5678;
    let be = val.to_be_bytes(); // 大端序：高位字节在前 [0x12, 0x34, 0x56, 0x78]
    let le = val.to_le_bytes(); // 小端序：低位字节在前 [0x78, 0x56, 0x34, 0x12]
    let restored = u32::from_be_bytes(be);

    // 位掩码提取标志位
    let flags: u8 = 0b0000_0101;
    let has_bit0 = (flags & 0b0001) != 0;
    let has_bit1 = (flags & 0b0010) != 0;

    println!("BE={:02x?}, LE={:02x?}, back={:#x}", be, le, restored);
    println!("bit0={}, bit1={}", has_bit0, has_bit1);
}`, expected: "BE=[12, 34, 56, 78], LE=[78, 56, 34, 12], back=0x12345678\nbit0=true, bit1=false" },
        { type: "tip", kind: "info", title: "unsafe 代码块的真实边界", body: "在 safe Rust 里拿原始指针 <code>let p = &amp;x as *const i32;</code> 本身甚至不需要 unsafe；只有<strong>解引用</strong>裸指针 <code>*p</code> 或调 C FFI 函数时才需要写 <code>unsafe { ... }</code>，借用检查器对普通引用依然严格检查。" }
      ]
    },
    {
      id: "pitfalls",
      title: "9.4 常见系统层坑点",
      lead: "系统级开发容易踩的坑。",
      blocks: [
        { type: "table", headers: ["问题", "表现", "解决思路"], rows: [
          ["<code>Rc&lt;T&gt;</code> 互相引用形成循环", "引用计数永远降不到 0，造成内存泄漏", "在反向边（如父节点指针）改用弱引用 <code>Weak&lt;T&gt;</code>"],
          ["<code>RefCell</code> 借用跨越语句导致 panic", "<code>let r = c.borrow(); c.borrow_mut();</code> 冲突", "把 <code>borrow()</code> 放进小花括号块内提前 Drop，或改用 <code>try_borrow_mut()</code>"],
          ["大小端序搞反", "x86 本机默认小端，发到网络协议未转大端导致长度解析成天文数字", "跨网字节一律显式用 <code>to_be_bytes()</code> / <code>from_be_bytes()</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习 Box、Rc/RefCell、大小端字节编解码与位操作。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch9-c1",
      type: "chooser",
      title: "Rc<T> 能否直接跨线程使用",
      desc: "尝试把 <code>Rc&lt;T&gt;</code> 发送给另一个 <code>std::thread::spawn</code> 线程时，会发生什么？",
      options: [
        "正常运行",
        "编译期直接报错，因为 <code>Rc</code> 使用非原子引用计数，没有实现 <code>Send / Sync</code>",
        "运行时自动加锁",
        "自动转为 <code>Box</code>"
      ],
      answer: 1,
      explanation: "<code>Rc</code> 是单线程专用；多线程共享所有权必须用原子引用计数 <code>Arc&lt;T&gt;</code>。"
    },
    {
      id: "rust-ch9-c2",
      type: "chooser",
      title: "RefCell<T> 与普通 &mut 的检查时机差异",
      desc: "使用 <code>RefCell&lt;T&gt;</code> 时，违背「读写互斥」规则会发生在：",
      options: [
        "编译器报错",
        "运行时触发 <code>panic</code>",
        "静默覆盖内存",
        "不发生任何事"
      ],
      answer: 1,
      explanation: "<code>RefCell</code> 将借用规则检查从编译期推迟到了运行期。"
    },
    {
      id: "rust-ch9-c3",
      type: "chooser",
      title: "大端序（Big-Endian）的字节排列",
      desc: "<code>0x1234u16.to_be_bytes()</code> 得到的两字节数组是：",
      options: [
        "<code>[0x34, 0x12]</code>",
        "<code>[0x12, 0x34]</code>",
        "<code>[0x00, 0x12]</code>",
        "取决于运行它的 CPU 架构"
      ],
      answer: 1,
      explanation: "大端序高位字节在前，且 <code>to_be_bytes</code> 在任何 CPU 架构上输出一致。"
    },
    {
      id: "rust-ch9-c4",
      type: "chooser",
      title: "unsafe 块不会关闭什么",
      desc: "进入 <code>unsafe { ... }</code> 代码块后，编译器仍然会强制执行哪项检查？",
      options: [
        "所有普通引用的所有权和生命周期借用检查",
        "禁止访问裸指针",
        "禁止调用外部 C 函数",
        "禁止使用可变静态变量"
      ],
      answer: 0,
      explanation: "<code>unsafe</code> 只额外允许 5 项底层操作，并不会关闭整个 Rust 的类型与借用检查器。"
    },
    {
      id: "rust-ch9-f1",
      type: "fill",
      title: "补全大端字节数组还原 u32",
      desc: "把 4 字节大端切片还原为 <code>u32</code>：",
      question: `let bytes: [u8; 4] = [0x00, 0x00, 0x01, 0x00];\nlet num = u32::___(bytes);`,
      blanks: ["from_be_bytes"],
      explanation: "使用 <code>u32::from_be_bytes(bytes)</code>，<code>from_le_bytes</code> 则是小端序。"
    },
    {
      id: "rust-ch9-f2",
      type: "fill",
      title: "使用 Rc 增加共享所有权计数",
      desc: "共享同一份堆指针而不深拷贝数据：",
      question: `let p1 = Rc::new(42);\nlet p2 = Rc::___(&p1);`,
      blanks: ["clone"],
      explanation: "规范写法是 <code>Rc::clone(&amp;p1)</code>，一眼看出只是轻量的计数加一。"
    },
    {
      id: "rust-ch9-f3",
      type: "fill",
      title: "对 RefCell 获取可变借用",
      desc: "通过共享引用修改 <code>RefCell</code> 内部的向量：",
      question: `let box_v = RefCell::new(vec![1]);\nbox_v.___().push(2);`,
      blanks: ["borrow_mut"],
      explanation: "读取用 <code>borrow()</code>，修改用 <code>borrow_mut()</code>。"
    },
    {
      id: "rust-ch9-p1",
      type: "code",
      title: "大端帧头编码与解码器",
      desc: "请编写两个函数：1）<code>encode_u16_be(val: u16) -> [u8; 2]</code> 返回大端两字节；2）<code>decode_u16_be(buf: &[u8]) -> Option<u16></code>：若 <code>buf.len() &lt; 2</code> 返回 <code>None</code>，否则读取前两字节按大端序还原为 <code>Some(u16)</code>。",
      starterCode: `fn encode_u16_be(val: u16) -> [u8; 2] {
    // 返回大端字节数组
    [0, 0]
}

fn decode_u16_be(buf: &[u8]) -> Option<u16> {
    // 校验长度 >= 2 后按大端解码
    None
}`,
      referenceCode: `fn encode_u16_be(val: u16) -> [u8; 2] {
    val.to_be_bytes()
}

fn decode_u16_be(buf: &[u8]) -> Option<u16> {
    if buf.len() < 2 {
        return None;
    }
    Some(u16::from_be_bytes([buf[0], buf[1]]))
}`,
      testLabels: ["编码 0x0102", "解码 [0x01, 0x02, 0xFF]", "过短切片 [0x01]"],
      harness: `fn __rep(idx: usize, ok: bool, actual: String, exp: &str) {
    if ok { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let b = encode_u16_be(0x0102);
    __rep(0, b == [0x01, 0x02], format!("{:?}", b), "[1, 2]");
    let d0 = decode_u16_be(&[0x01, 0x02, 0xFF]);
    __rep(1, d0 == Some(0x0102), format!("{:?}", d0), "Some(258)");
    let d1 = decode_u16_be(&[0x01]);
    __rep(2, d1 == None, format!("{:?}", d1), "None");
}`,
      explanation: "大端编解码直接利用原生 <code>to_be_bytes()</code> 与 <code>from_be_bytes()</code>，既安全又会被编译器优化为单条字节翻转指令。"
    },
    {
      id: "rust-ch9-p2",
      type: "code",
      title: "使用 Rc<RefCell> 共享日志队列",
      desc: "请编写结构体 <code>SharedLog { items: Rc<RefCell<Vec<String>>> }</code>：实现 <code>new() -> Self</code>、<code>clone_handle(&self) -> Self</code>（共享同一底层 Vec）、<code>push(&self, msg: &str)</code>（注意接收只读 <code>&amp;self</code> 也能追加）以及 <code>count(&self) -> usize</code>。",
      starterCode: `use std::cell::RefCell;
use std::rc::Rc;

struct SharedLog {
    items: Rc<RefCell<Vec<String>>>,
}

impl SharedLog {
    fn new() -> Self {
        Self { items: Rc::new(RefCell::new(Vec::new())) }
    }

    fn clone_handle(&self) -> Self {
        // 共享同一份堆内存句柄
        Self::new()
    }

    fn push(&self, msg: &str) {
        // 向内部 Vec 追加 msg
    }

    fn count(&self) -> usize {
        0
    }
}`,
      referenceCode: `use std::cell::RefCell;
use std::rc::Rc;

struct SharedLog {
    items: Rc<RefCell<Vec<String>>>,
}

impl SharedLog {
    fn new() -> Self {
        Self { items: Rc::new(RefCell::new(Vec::new())) }
    }

    fn clone_handle(&self) -> Self {
        Self { items: Rc::clone(&self.items) }
    }

    fn push(&self, msg: &str) {
        self.items.borrow_mut().push(msg.to_string());
    }

    fn count(&self) -> usize {
        self.items.borrow().len()
    }
}`,
      testLabels: ["多句柄共享写入同一日志", "读数量同步"],
      harness: `fn __rep(idx: usize, ok: bool, actual: String, exp: &str) {
    if ok { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let log_a = SharedLog::new();
    let log_b = log_a.clone_handle();
    log_a.push("boot");
    log_b.push("connected");
    __rep(0, log_a.count() == 2 && log_b.count() == 2, format!("{},{}", log_a.count(), log_b.count()), "2,2");
    __rep(1, log_b.items.borrow()[1] == "connected", log_b.items.borrow()[1].clone(), "connected");
}`,
      explanation: "注意 <code>push(&amp;self, ...)</code> 的签名没有写 <code>&amp;mut self</code>，正是依靠 <code>RefCell</code> 提供的内部可变性。"
    }
  ]
};
