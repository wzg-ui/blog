window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch7",
  chapterNum: "第 7 章",
  prev: { dir: "ch6", label: "第 6 章 · 泛型、Trait 与账本" },
  next: { dir: "ch8", label: "第 8 章 · 模块与标准 Trait" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "在 Rust 实际项目里，很少写 C++ 式的下标循环，几乎都是闭包 + 迭代器链式流水线（而且编译器能把它们优化到和手写裸循环一样快，所谓零成本抽象）。",
      blocks: [
        { type: "cards", items: [
          { icon: "|x|", title: "闭包与三种捕获", desc: "Fn（只读借用）、FnMut（可变借用）、FnOnce（移交所有权），加上 move 强制把外部变量带走。" },
          { icon: "iter", title: "惰性迭代器链", desc: "iter() 借用、iter_mut() 原地改、into_iter() 消耗拿走；在调用 collect/sum 前不会真正执行。" },
          { icon: "match", title: "匹配守卫与范围", desc: "match 分支支持 1..=10 区间与 if 守卫条件，解构嵌套结构体一眼看穿。" }
        ]},
        { type: "ol", items: [
          "<strong>7.1 闭包捕获与 Fn / FnMut / FnOnce</strong>",
          "<strong>7.2 三种迭代方式与链式变换</strong>",
          "<strong>7.3 模式匹配进阶：范围、守卫与解构</strong>",
          "<strong>7.4 常见编译错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "closures",
      title: "7.1 闭包捕获与 Fn / FnMut / FnOnce",
      lead: "Rust 根据闭包内部怎么用外部变量，自动决定它实现哪几种 Trait；多线程 spawn 则常需要写 move 把变量所有权转移进闭包。",
      blocks: [
        { type: "table", headers: ["Trait", "对捕获环境的操作", "调用次数"], rows: [
          ["<code>Fn</code>", "只读借用环境变量", "可多次调用"],
          ["<code>FnMut</code>", "修改捕获到的 <code>mut</code> 变量", "可多次调用（闭包绑定本身需 <code>mut</code>）"],
          ["<code>FnOnce</code>", "把捕获的值移走消耗掉", "最多只能调用 1 次"]
        ]},
        { type: "code", name: "ch7_closures.rs", code: `fn apply_twice<F: Fn(u64) -> u64>(x: u64, f: F) -> u64 {
    f(f(x))
}

fn main() {
    let fee_rate = 2u64;
    let add_fee = |v: u64| v + fee_rate; // 只读捕获 fee_rate -> Fn
    println!("twice: {}", apply_twice(10, add_fee));

    let mut count = 0;
    let mut bump = || {
        count += 1; // 可变捕获 -> FnMut
    };
    bump();
    bump();
    println!("count: {}", count);

    let name = String::from("0xAlice");
    let consume = move || format!("owned: {}", name); // move 强行带走所有权
    println!("{}", consume());
}`, expected: "twice: 14\ncount: 2\nowned: 0xAlice" }
      ]
    },
    {
      id: "iterators",
      title: "7.2 三种迭代与链式变换",
      lead: "记住三条口诀：iter() 给你 &T，iter_mut() 给你 &mut T，into_iter() 直接把 T 的所有权拆出来给你。",
      blocks: [
        { type: "code", name: "ch7_iterators.rs", code: `fn main() {
    let txs = vec![10u64, 55, 20, 80, 5];

    // 惰性链：过滤 >= 20 -> 每笔翻倍 -> 收进新 Vec
    let big_doubled: Vec<u64> = txs
        .iter()
        .copied()
        .filter(|&v| v >= 20)
        .map(|v| v * 2)
        .collect();

    let total: u64 = big_doubled.iter().sum();
    let max_val = txs.iter().copied().fold(0u64, |acc, x| acc.max(x));

    println!("filtered={:?}, sum={}, max={}", big_doubled, total, max_val);
}`, expected: "filtered=[110, 40, 160], sum=310, max=80" },
        { type: "tip", kind: "warn", title: "迭代器是惰性的", body: "只写 <code>v.iter().map(|x| println!(\"{}\", x));</code> 什么都不会打印，必须接上 <code>.collect()</code>、<code>.for_each(...)</code> 或 <code>for</code> 循环消费它。" }
      ]
    },
    {
      id: "patterns",
      title: "7.3 模式匹配进阶：范围、守卫与解构",
      lead: "match 可以同时匹配多个值（1 | 2）、区间（1..=10），还能在分支后跟 if 守卫做进一步条件筛选。",
      blocks: [
        { type: "code", name: "ch7_match_guards.rs", code: `fn classify_tx(amount: u64, is_vip: bool) -> &'static str {
    match amount {
        0 => "empty",
        1..=99 if is_vip => "vip-micro",
        1..=99 => "micro",
        100..=1000 => "normal",
        _ => "whale",
    }
}

fn main() {
    println!("{} | {} | {}", classify_tx(50, true), classify_tx(50, false), classify_tx(5000, false));
}`, expected: "vip-micro | micro | whale" }
      ]
    },
    {
      id: "pitfalls",
      title: "7.4 常见编译错误",
      lead: "闭包和迭代器常见问题。",
      blocks: [
        { type: "table", headers: ["现象", "原因", "改法"], rows: [
          ["<code>collect()</code> 报「type annotations needed」", "<code>collect</code> 太泛型了，编译器不知道你要收成 Vec 还是 HashSet", "写成 <code>let v: Vec&lt;_&gt; = ...collect();</code> 或涡轮鱼 <code>.collect::&lt;Vec&lt;_&gt;&gt;()</code>"],
          ["<code>FnMut</code> 闭包调用报错", "变量绑定时忘了加 <code>mut</code>", "<code>let mut f = || { ... };</code>"],
          ["<code>for x in vec</code> 后再次用 <code>vec</code> 报 E0382", "<code>for x in vec</code> 默认调用 <code>into_iter()</code> 消耗掉整个 Vec", "只想借用浏览请写 <code>for x in &amp;vec</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习闭包 Fn/FnMut/FnOnce、迭代器组合与 match 守卫。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch7-c1",
      type: "chooser",
      title: "for x in &vec 与 for x in vec 的区别",
      desc: "以下哪种循环写法会在循环结束后把 <code>vec</code> 的所有权消耗掉（之后不可再用）？",
      options: [
        "<code>for x in &amp;vec</code>",
        "<code>for x in vec.iter()</code>",
        "<code>for x in vec</code>",
        "<code>for x in &amp;mut vec</code>"
      ],
      answer: 2,
      explanation: "<code>for x in vec</code> 默认调用 <code>vec.into_iter()</code>，会把容器移走消耗掉。"
    },
    {
      id: "rust-ch7-c2",
      type: "chooser",
      title: "闭包的三种 Trait 层次",
      desc: "一个只读取外部只读引用、不修改也不移走任何变量的闭包，它自动实现了：",
      options: [
        "仅 <code>FnOnce</code>",
        "<code>FnOnce</code>、<code>FnMut</code> 和 <code>Fn</code> 三者都实现",
        "仅 <code>FnMut</code>",
        "都不实现"
      ],
      answer: 1,
      explanation: "只要能按 <code>Fn</code> 多次只读调用，就天然也能满足只读改或只调用一次的更宽松要求。"
    },
    {
      id: "rust-ch7-c3",
      type: "chooser",
      title: "move 关键字的作用",
      desc: "在闭包前面写 <code>move || { ... }</code> 是为了：",
      options: [
        "把闭包变成异步函数",
        "强制闭包获取其内部使用到的外部变量的所有权（哪怕本来只需借用）",
        "关闭编译器类型检查",
        "把代码移动到大顶堆上"
      ],
      answer: 1,
      explanation: "常用于跨线程 <code>thread::spawn</code>，确保新线程拥有独立数据寿命。"
    },
    {
      id: "rust-ch7-c4",
      type: "chooser",
      title: "解决 collect() 类型推断失败",
      desc: "当编译器提示 <code>consider giving `res` an explicit type</code> 时，正确写法是：",
      options: [
        "<code>let res = iter.collect().unwrap();</code>",
        "<code>let res: Vec&lt;_&gt; = iter.collect();</code> 或 <code>.collect::&lt;Vec&lt;_&gt;&gt;()</code>",
        "<code>let res = iter.to_vec();</code>",
        "加一个分号"
      ],
      answer: 1,
      explanation: "给接收变量标出目标集合类型或使用涡轮鱼语法指定 <code>Vec&lt;_&gt;</code>。"
    },
    {
      id: "rust-ch7-f1",
      type: "fill",
      title: "用涡轮鱼指定 collect 目标集合",
      desc: "把过滤后的元素收集成 <code>Vec&lt;u64&gt;</code>：",
      question: `let out = nums.iter().copied().filter(|&n| n > 10).___::<Vec<u64>>();`,
      blanks: ["collect"],
      explanation: "<code>.collect::&lt;Vec&lt;u64&gt;&gt;()</code> 显式指明收集容器类型。"
    },
    {
      id: "rust-ch7-f2",
      type: "fill",
      title: "强制闭包移交环境变量所有权",
      desc: "让闭包拿走 <code>label</code> 的所有权：",
      question: `let label = String::from("worker-1");\nlet task = ___ || println!("{}", label);`,
      blanks: ["move"],
      explanation: "闭包参数列表前加 <code>move</code> 关键字。"
    },
    {
      id: "rust-ch7-f3",
      type: "fill",
      title: "补全 match 范围与守卫",
      desc: "匹配 <code>1..=100</code> 且为偶数的数字：",
      question: `match val {\n    1..=100 ___ val % 2 == 0 => "small-even",\n    _ => "other",\n}`,
      blanks: ["if"],
      explanation: "match 模式后面紧跟 <code>if 条件</code> 称为匹配守卫（Match Guard）。"
    },
    {
      id: "rust-ch7-p1",
      type: "code",
      title: "用迭代器链过滤、映射并求和",
      desc: "请用迭代器方法编写函数 <code>sum_discounted_above(prices: &[u64], min_price: u64) -> u64</code>：只保留大于等于 <code>min_price</code> 的价格，每项乘以 2 后求和返回。",
      starterCode: `fn sum_discounted_above(prices: &[u64], min_price: u64) -> u64 {
    // 使用 iter().copied().filter(...).map(...).sum()
    0
}`,
      referenceCode: `fn sum_discounted_above(prices: &[u64], min_price: u64) -> u64 {
    prices
        .iter()
        .copied()
        .filter(|&p| p >= min_price)
        .map(|p| p * 2)
        .sum()
}`,
      testLabels: ["[10, 30, 50], min=25", "空切片"],
      harness: `fn __rep(idx: usize, actual: u64, exp: u64) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    __rep(0, sum_discounted_above(&[10, 30, 50], 25), 160);
    __rep(1, sum_discounted_above(&[], 10), 0);
}`,
      explanation: "链式迭代器写法清晰无中间数组分配，<code>.sum()</code> 根据返回类型 <code>u64</code> 自动完成聚合。"
    },
    {
      id: "rust-ch7-p2",
      type: "code",
      title: "接受泛型 FnMut 闭包做就地统计",
      desc: "编写函数 <code>for_each_positive<F>(nums: &[i64], mut visit: F) where F: FnMut(i64)</code>：依次遍历 <code>nums</code>，每当元素 <code>&gt; 0</code> 时调用 <code>visit(n)</code>。",
      starterCode: `fn for_each_positive<F>(nums: &[i64], mut visit: F)
where
    F: FnMut(i64),
{
    // 遍历并在 > 0 时回调 visit
}`,
      referenceCode: `fn for_each_positive<F>(nums: &[i64], mut visit: F)
where
    F: FnMut(i64),
{
    for &n in nums {
        if n > 0 {
            visit(n);
        }
    }
}`,
      testLabels: ["统计正数个数与和", "全负数"],
      harness: `fn __rep(idx: usize, actual: String, exp: &str) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let mut sum = 0;
    let mut cnt = 0;
    for_each_positive(&[-3, 10, 0, 5, -1], |x| { sum += x; cnt += 1; });
    __rep(0, format!("{},{}", cnt, sum), "2,15");

    let mut cnt2 = 0;
    for_each_positive(&[-1, -2], |_| { cnt2 += 1; });
    __rep(1, cnt2.to_string(), "0");
}`,
      explanation: "把回调约束为 <code>FnMut(i64)</code> 且形参标为 <code>mut visit</code>，调用方就能在闭包里累加外部状态。"
    }
  ]
};
