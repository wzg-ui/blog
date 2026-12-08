window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch11",
  chapterNum: "第 11 章",
  prev: { dir: "ch10", label: "第 10 章 · 网络 I/O 与协议分包" },
  next: null,
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "Rust 最硬核的招牌叫「无畏并发（Fearless Concurrency）」：在 C++ 里忘加锁或跨线程乱共享指针只能靠线上崩了再排查，而 Rust 靠 Send / Sync 和 Arc<Mutex<T>> 在编译阶段直接把数据竞争拦死。",
      blocks: [
        { type: "cards", items: [
          { icon: "⚡", title: "thread::spawn + move", desc: "启动系统线程时强制闭包通过 move 接管数据所有权，杜绝悬垂线程访问已销毁的栈变量。" },
          { icon: "mpsc", title: "消息传递通道", desc: "多个线程拿着 tx.clone() 并发往通道里丢任务，单个接收端 rx 顺序汇总结果，彻底免锁。" },
          { icon: "🔒", title: "Arc<Mutex<T>>", desc: "把数据和锁死死绑在一起！不调用 .lock() 根本拿不到里面的数据，想忘加锁都写不出来。" }
        ]},
        { type: "ol", items: [
          "<strong>11.1 启动线程与 mpsc 消息通道</strong>",
          "<strong>11.2 Arc<Mutex<T>> 共享状态与交互演示</strong>",
          "<strong>11.3 Send / Sync 并发安全标记与 async Future 原理</strong>",
          "<strong>11.4 常见并发坑点</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "threads-mpsc",
      title: "11.1 启动线程与 mpsc 消息通道",
      lead: "mpsc 全称 Multi-Producer, Single-Consumer（多生产者单消费者），跟 Go 的 channel 思路非常像，但靠类型系统保证放进去的值所有权也一并移交。",
      blocks: [
        { type: "code", name: "ch11_thread_mpsc.rs", code: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    let mut handles = Vec::new();

    for worker_id in 1..=3u64 {
        let tx_clone = tx.clone();
        handles.push(thread::spawn(move || {
            tx_clone.send(worker_id * 10).unwrap();
        }));
    }
    drop(tx); // 必须释放原始 tx，否则 rx 迭代不知道什么时候结束

    let mut sum = 0;
    for val in rx {
        sum += val;
    }
    for h in handles {
        h.join().unwrap();
    }
    println!("通道汇总总和: {}", sum);
}`, expected: "通道汇总总和: 60" }
      ]
    },
    {
      id: "arc-mutex",
      title: "11.2 Arc<Mutex<T>> 与加锁交互步进演示",
      lead: "记住 Rust 与 C++ 互斥锁最大的区别：C++ 是「声明一个锁，再自己记得锁住某个变量」；Rust 是「Mutex<T> 把数据 T 装进保险箱，必须拿钥匙 lock() 才打得开，出了作用域自动上锁」。",
      blocks: [
        { type: "stepAnim",
          id: "rust-mutex-anim",
          title: "多线程 Arc<Mutex<u64>> 独占加锁追踪",
          sub: "观察为什么非得 Arc + Mutex 搭档，以及 MutexGuard 离开作用域自动解锁",
          scenarios: [
            {
              label: "两线程安全累加计数器",
              codeLines: [
                "let counter = Arc::new(Mutex::new(0u64));",
                "let c1 = Arc::clone(&counter);",
                "thread::spawn(move || {",
                "  let mut guard = c1.lock().unwrap();",
                "  *guard += 10;",
                "}); // guard 在此处 Drop 自动解锁"
              ],
              steps: [
                {
                  hl: 1,
                  desc: "<code>Arc</code> 提供多线程原子引用计数共享所有权；<code>Mutex</code> 把数值 <code>0</code> 保护在内部。",
                  states: [
                    { name: "Arc 计数", badge: "原子计数 = 1", value: "Mutex(0)", status: "active" },
                    { name: "锁状态", badge: "空闲", value: "未锁定", status: "ok" }
                  ]
                },
                {
                  hl: [2, 3],
                  desc: "克隆出 <code>c1</code>（原子计数变为 2）并 <code>move</code> 进子线程。",
                  states: [
                    { name: "Arc 计数", badge: "原子计数 = 2", value: "主线程 + 子线程", status: "borrowed" }
                  ]
                },
                {
                  hl: [4, 5],
                  desc: "调用 <code>c1.lock().unwrap()</code> 抢到互斥锁，返回一个智能指针 <code>MutexGuard</code>；其他线程此时调用 <code>lock()</code> 会阻塞等待。",
                  states: [
                    { name: "guard (MutexGuard)", badge: "独占锁持有中", value: "*guard += 10 -> 10", status: "mut" }
                  ]
                },
                {
                  hl: 6,
                  desc: "离开闭包右大括号时 <code>guard</code> 自动 Drop 并释放互斥锁——哪怕中途 panic 了也不会死锁忘记放锁！",
                  states: [
                    { name: "锁状态", badge: "自动解锁", value: "Mutex(10)", status: "ok" }
                  ]
                }
              ]
            },
            {
              label: "死锁警告：同一线程连续拿两次锁",
              codeLines: [
                "let data = Mutex::new(10);",
                "let g1 = data.lock().unwrap();",
                "// 未释放 g1 就再次申请同一把锁 -> 永久阻塞死锁！",
                "let g2 = data.lock().unwrap();"
              ],
              steps: [
                {
                  hl: 2,
                  desc: "当前线程已经拿到了 <code>g1</code> 锁，并且还没离开作用域。",
                  states: [
                    { name: "g1", badge: "持有中", value: "阻塞其他所有 lock()", status: "mut" }
                  ]
                },
                {
                  hl: 4,
                  isError: true,
                  desc: "同一线程再次调用 <code>data.lock()</code> 等待自己释放 <code>g1</code>，程序立刻永久卡死！牢记<strong>持锁区间越短越好，必要时手动 drop(g1) 再锁第二次</strong>。",
                  states: [
                    { name: "g2 = data.lock()", badge: "自死锁卡死", value: "永久等待 g1 释放", status: "error" }
                  ]
                }
              ]
            }
          ]
        },
        { type: "code", name: "ch11_arc_mutex.rs", code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0u64));
    let mut handles = Vec::new();

    for _ in 0..4 {
        let c = Arc::clone(&counter);
        handles.push(thread::spawn(move || {
            let mut num = c.lock().unwrap();
            *num += 25;
        }));
    }

    for h in handles {
        h.join().unwrap();
    }
    println!("最终计数: {}", *counter.lock().unwrap());
}`, expected: "最终计数: 100" }
      ]
    },
    {
      id: "send-sync-async",
      title: "11.3 Send / Sync 与异步 Future 原理",
      lead: "标准库里不需要手动去实现 Send 或 Sync，编译器会自动推导：凡是跨线程传的必须满足 Send（如 Arc、i32、String），而像 Rc 这类非原子类型不是 Send，一放进 thread::spawn 直接报错。",
      blocks: [
        { type: "table", headers: ["概念", "含义", "典型示例 / 反例"], rows: [
          ["<code>Send</code>", "所有权可以安全转移给另一个线程", "<code>String</code> / <code>Arc&lt;T&gt;</code> 是 Send；<code>Rc&lt;T&gt;</code> 不是"],
          ["<code>Sync</code>", "可以通过 <code>&amp;T</code> 安全被多个线程同时只读共享", "<code>Mutex&lt;T&gt;</code> / <code>i32</code> 是 Sync；<code>RefCell&lt;T&gt;</code> 不是"],
          ["<code>async / await</code>", "Rust 的 <code>async fn</code> 会编译成一个零堆分配的 <code>Future</code> 状态机，不自带运行时", "需要外部执行器（如 <code>tokio</code>）去不断 <code>poll</code> 它直到返回 <code>Poll::Ready</code>"]
        ]},
        { type: "tip", kind: "info", title: "和 TypeScript / Go 异步模型对比", body: "TypeScript 浏览器自带事件循环，写 <code>async</code> 调用就会立刻开跑；而 Rust 的 <code>Future</code> 是<strong>惰性状态机</strong>——只调用 <code>let f = fetch();</code> 什么都不干，必须交给执行器 <code>.await</code> 推进它才会执行。" }
      ]
    },
    {
      id: "pitfalls",
      title: "11.4 常见并发坑点",
      lead: "写多线程代码高频踩坑备忘。",
      blocks: [
        { type: "table", headers: ["现象", "原因", "改法"], rows: [
          ["<code>for v in rx</code> 卡死不退出", "主线程手里的原始发送端 <code>tx</code> 忘了 <code>drop(tx)</code>", "克隆完传给子线程后，主线程必须 <code>drop(tx)</code>"],
          ["跨 <code>.await</code> 拿着 <code>std::sync::MutexGuard</code> 编译报错", "<code>MutexGuard</code> 不是 <code>Send</code>，异步任务挂起切换线程不安全", "进异步休眠前用花括号或 <code>drop(guard)</code> 放锁，或改用异步锁"],
          ["同一线程连续两次 <code>lock()</code> 死锁", "第一个 <code>MutexGuard</code> 还没释放就再锁", "缩小持锁作用域，写完立刻离开代码块"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：检验 thread/mpsc、Arc<Mutex>、Send/Sync 与 Future 原理。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch11-c1",
      type: "chooser",
      title: "为什么多线程共享可变数字要套两层 Arc<Mutex<T>>",
      desc: "<code>Arc</code> 和 <code>Mutex</code> 在 <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> 中分别负责什么？",
      options: [
        "<code>Arc</code> 负责原子引用计数让多个线程共同拥有它；<code>Mutex</code> 负责互斥加锁保证每次只有一个线程能读写里面的 <code>T</code>",
        "两者都只负责加锁",
        "<code>Arc</code> 负责排序，<code>Mutex</code> 负责网络通信",
        "只是为了好看，单写 <code>Mutex</code> 就能任意跨线程 clone"
      ],
      answer: 0,
      explanation: "共享所有权靠 <code>Arc</code>，内部互斥修改靠 <code>Mutex</code>。"
    },
    {
      id: "rust-ch11-c2",
      type: "chooser",
      title: "mpsc 通道接收端循环卡死不结束的常见原因",
      desc: "主线程写 <code>for msg in rx { ... }</code> 汇总全部子线程发来的消息，却一直卡住不往下走，最可能忘了做什么？",
      options: [
        "忘了调用 <code>rx.close()</code>",
        "主线程自己还留着一个未关闭的原始发送端 <code>tx</code>，没有 <code>drop(tx)</code>",
        "子线程太多",
        "通道不能传整数"
      ],
      answer: 1,
      explanation: "<code>rx</code> 只有等到<strong>所有</strong>发送端（含主线程持有的原始 <code>tx</code>）全被销毁后，循环才会退出。"
    },
    {
      id: "rust-ch11-c3",
      type: "chooser",
      title: "Send 与 Sync 标记 Trait",
      desc: "下面哪种类型<strong>无法</strong>直接发送给另一个线程（未实现 <code>Send</code>）？",
      options: [
        "<code>String</code>",
        "<code>Arc&lt;Mutex&lt;u64&gt;&gt;</code>",
        "<code>Rc&lt;RefCell&lt;u64&gt;&gt;</code>",
        "<code>Vec&lt;u64&gt;</code>"
      ],
      answer: 2,
      explanation: "<code>Rc</code> 和 <code>RefCell</code> 都是单线程非原子实现，未实现 <code>Send</code>/<code>Sync</code>。"
    },
    {
      id: "rust-ch11-c4",
      type: "chooser",
      title: "Rust async Future 与 JS Promise 的执行差异",
      desc: "定义一个 <code>async fn ping() { println!(\"go\"); }</code> 后，如果只执行 <code>let _f = ping();</code> 而不 <code>.await</code> 也不交给执行器：",
      options: [
        "立刻在后台线程打印 \"go\"",
        "什么都不会打印，因为 Rust 的 Future 是惰性的，需要被轮询（poll）才推进执行",
        "编译报错",
        "会阻塞主线程 1 秒"
      ],
      answer: 1,
      explanation: "Rust 的 <code>Future</code> 惰性执行，只生成状态机而不主动运行。"
    },
    {
      id: "rust-ch11-f1",
      type: "fill",
      title: "跨线程传递变量并等待子线程结束",
      desc: "把 <code>msg</code> 移入新线程并等待完成：",
      question: `let msg = String::from("ok");\nlet h = std::thread::spawn(___ || println!("{}", msg));\nh.___().unwrap();`,
      blanks: ["move", "join"],
      explanation: "闭包前加 <code>move</code> 移交所有权，外部调用句柄的 <code>.join()</code> 等待线程结束。"
    },
    {
      id: "rust-ch11-f2",
      type: "fill",
      title: "获取 Mutex 锁并修改内部数值",
      desc: "补全加锁与释放原始发送端：",
      question: `let mut num = counter.___().unwrap();\n*num += 1;`,
      blanks: ["lock"],
      explanation: "调用 <code>mutex.lock().unwrap()</code> 获取互斥守卫后解引用修改。"
    },
    {
      id: "rust-ch11-f3",
      type: "fill",
      title: "关闭通道原始发送端",
      desc: "克隆发送端给子线程后释放主线程的原始 <code>tx</code>：",
      question: `let (tx, rx) = std::sync::mpsc::channel();\nlet t1 = tx.clone();\n___(tx);`,
      blanks: ["drop"],
      explanation: "调用标准库全局函数 <code>drop(tx)</code> 提前销毁多余发送端。"
    },
    {
      id: "rust-ch11-p1",
      type: "code",
      title: "用 Arc<Mutex<Vec<u64>>> 多线程并发累加收集",
      desc: "请编写函数 <code>parallel_sum(chunks: Vec<Vec<u64>>) -> u64</code>：为每个非空子向量启一个线程计算该段之和，通过 <code>Arc&lt;Mutex&lt;u64&gt;&gt;</code> 汇总进总和并在等待全部线程结束后返回结果。",
      starterCode: `use std::sync::{Arc, Mutex};
use std::thread;

fn parallel_sum(chunks: Vec<Vec<u64>>) -> u64 {
    let total = Arc::new(Mutex::new(0u64));
    // 为每个 chunk 启线程求和并加进 total
    *total.lock().unwrap()
}`,
      referenceCode: `use std::sync::{Arc, Mutex};
use std::thread;

fn parallel_sum(chunks: Vec<Vec<u64>>) -> u64 {
    let total = Arc::new(Mutex::new(0u64));
    let mut handles = Vec::new();
    for chunk in chunks {
        let acc = Arc::clone(&total);
        handles.push(thread::spawn(move || {
            let local: u64 = chunk.iter().sum();
            let mut guard = acc.lock().unwrap();
            *guard += local;
        }));
    }
    for h in handles {
        h.join().unwrap();
    }
    let ans = *total.lock().unwrap();
    ans
}`,
      testLabels: ["三组并发求和", "空输入"],
      harness: `fn __rep(idx: usize, actual: u64, exp: u64) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    __rep(0, parallel_sum(vec![vec![1, 2, 3], vec![10, 20], vec![100]]), 136);
    __rep(1, parallel_sum(vec![]), 0);
}`,
      explanation: "先在线程内部算出局部和 <code>local</code>，再加锁累加一次，大幅缩短持锁时间。"
    },
    {
      id: "rust-ch11-p2",
      type: "code",
      title: "用 mpsc 通道做并发任务流水线",
      desc: "编写函数 <code>parallel_squares(nums: Vec<u64>) -> u64</code>：为 <code>nums</code> 中的每个数启一个线程计算平方并通过 <code>mpsc</code> 通道发回主线程，主线程收齐后返回所有平方之和。",
      starterCode: `use std::sync::mpsc;
use std::thread;

fn parallel_squares(nums: Vec<u64>) -> u64 {
    let (tx, rx) = mpsc::channel();
    // 启线程发平方，drop(tx) 后汇总 rx
    0
}`,
      referenceCode: `use std::sync::mpsc;
use std::thread;

fn parallel_squares(nums: Vec<u64>) -> u64 {
    let (tx, rx) = mpsc::channel();
    let mut handles = Vec::new();
    for n in nums {
        let sender = tx.clone();
        handles.push(thread::spawn(move || {
            sender.send(n * n).unwrap();
        }));
    }
    drop(tx);
    let mut total = 0;
    for sq in rx {
        total += sq;
    }
    for h in handles {
        h.join().unwrap();
    }
    total
}`,
      testLabels: ["[2, 3, 4] 平方和", "空列表"],
      harness: `fn __rep(idx: usize, actual: u64, exp: u64) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    __rep(0, parallel_squares(vec![2, 3, 4]), 29);
    __rep(1, parallel_squares(vec![]), 0);
}`,
      explanation: "记得在收集 <code>for sq in rx</code> 之前必须 <code>drop(tx)</code>，否则通道不会关闭。"
    }
  ]
};
