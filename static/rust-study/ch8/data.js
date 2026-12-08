window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch8",
  chapterNum: "第 8 章",
  prev: { dir: "ch7", label: "第 7 章 · 闭包与迭代器" },
  next: { dir: "ch9", label: "第 9 章 · 智能指针与字节编解码" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "写大一点的 Rust 工程时，需要靠 mod / pub / use 划分模块边界，用标准库 Trait（Display / Default / From）让类型更好用，并把底层错误通过 From 自动转换成统一业务错误。",
      blocks: [
        { type: "cards", items: [
          { icon: "pub", title: "模块与可见性", desc: "模块内部默认全部私有（private），对外暴露必须显式加 pub 或 pub(crate)。" },
          { icon: "From", title: "From / Into 与 Display", desc: "实现 Display 就能用 {} 打印；实现 From 后，底层错误遇到 ? 会自动转换上来。" },
          { icon: "test", title: "内建单元测试", desc: "不用装第三方框架，直接在源码文件末尾写 #[cfg(test)] 模块配合 assert_eq! 即可测试。" }
        ]},
        { type: "ol", items: [
          "<strong>8.1 模块系统：mod / pub / use</strong>",
          "<strong>8.2 标准 Trait：Display、Default 与 From/Into</strong>",
          "<strong>8.3 自定义错误枚举与 ? 自动转换</strong>",
          "<strong>8.4 常见编译错误</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "modules",
      title: "8.1 模块系统：mod / pub / use",
      lead: "在 Rust 里，哪怕结构体加了 pub，它里面的字段默认依然是私有的！这样既能公开类型，又能强制外部只能通过构造函数创建对象。",
      blocks: [
        { type: "code", name: "ch8_modules.rs", code: `mod wallet {
    pub struct Account {
        owner: String, // 私有字段，外部不能直接改
        pub balance: u64,
    }

    impl Account {
        pub fn new(owner: &str, balance: u64) -> Self {
            Self { owner: owner.to_string(), balance }
        }
        pub fn owner(&self) -> &str {
            &self.owner
        }
    }
}

use wallet::Account;

fn main() {
    let acc = Account::new("0xAlice", 500);
    println!("owner={}, bal={}", acc.owner(), acc.balance);
}`, expected: "owner=0xAlice, bal=500" }
      ]
    },
    {
      id: "std-traits",
      title: "8.2 标准 Trait：Display、Default 与 From/Into",
      lead: "实现 From<A> for B 后，Rust 会自动免费赠送你对应的 B::from(a) 以及 a.into()，无需再手写 Into。",
      blocks: [
        { type: "code", name: "ch8_std_traits.rs", code: `use std::fmt;

#[derive(Default, Debug)]
struct NodeConfig {
    port: u16,
    max_peers: usize,
}

struct Wei(u128);

impl fmt::Display for Wei {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} wei", self.0)
    }
}

impl From<u64> for Wei {
    fn from(v: u64) -> Self {
        Self(v as u128)
    }
}

fn main() {
    let cfg = NodeConfig { port: 8545, ..NodeConfig::default() };
    let w: Wei = 21_000u64.into();
    println!("display={}, port={}, peers={}", w, cfg.port, cfg.max_peers);
}`, expected: "display=21000 wei, port=8545, peers=0" }
      ]
    },
    {
      id: "custom-error",
      title: "8.3 自定义错误枚举与 ? 自动转换",
      lead: "在一个函数里既要解析数字（ParseIntError）又要校验业务规则（自定义错误），只要为自定义错误实现 From<ParseIntError>，两个步骤都能直接用 ? 一路传播！",
      blocks: [
        { type: "code", name: "ch8_from_error.rs", code: `use std::fmt;
use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
enum TxParseError {
    BadNumber,
    ZeroAmount,
}

impl fmt::Display for TxParseError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            TxParseError::BadNumber => write!(f, "invalid integer"),
            TxParseError::ZeroAmount => write!(f, "amount must be > 0"),
        }
    }
}

impl From<ParseIntError> for TxParseError {
    fn from(_: ParseIntError) -> Self {
        TxParseError::BadNumber
    }
}

fn parse_positive(s: &str) -> Result<u64, TxParseError> {
    let n: u64 = s.trim().parse()?; // 自动把 ParseIntError 转成 TxParseError::BadNumber
    if n == 0 {
        return Err(TxParseError::ZeroAmount);
    }
    Ok(n)
}

fn main() {
    println!("100 => {:?}", parse_positive("100"));
    println!("0 => {:?}", parse_positive("0"));
    println!("xyz => {}", parse_positive("xyz").unwrap_err());
}`, expected: "100 => Ok(100)\n0 => Err(ZeroAmount)\nxyz => invalid integer" }
      ]
    },
    {
      id: "pitfalls",
      title: "8.4 常见错误汇总",
      lead: "模块和标准 Trait 常见踩坑。",
      blocks: [
        { type: "table", headers: ["问题", "原因", "改法"], rows: [
          ["外部创建 <code>pub struct</code> 报私有字段错误", "字段没有单独标 <code>pub</code>", "提供 <code>pub fn new(...)</code> 构造器或把需要的字段加 <code>pub</code>"],
          ["<code>From</code> 和 <code>Into</code> 同时手写报错冲突", "标准库已为所有 <code>From&lt;T&gt;</code> 自动实现 <code>Into</code>", "永远只实现 <code>From</code> 即可"],
          ["<code>?</code> 传播两种不同错误报错", "函数返回单一错误枚举，但未实现 <code>From&lt;底层错误&gt;</code>", "为自定义错误 <code>impl From&lt;OtherErr&gt;</code>"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习模块可见性、Display/Default/From 实现与自定义错误转换。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch8-c1",
      type: "chooser",
      title: "Rust 模块默认可见性",
      desc: "在 <code>mod inner { struct Item { pub id: u64 } }</code> 中，外部模块能访问 <code>Item</code> 吗？",
      options: [
        "可以，因为字段 id 是 pub",
        "不能，因为 <code>struct Item</code> 本身默认是私有的",
        "只有 <code>main</code> 函数能访问",
        "自动变成公开"
      ],
      answer: 1,
      explanation: "模块内的结构体、函数和字段默认都是私有的，想对外开放必须显式加 <code>pub</code>。"
    },
    {
      id: "rust-ch8-c2",
      type: "chooser",
      title: "From 与 Into 的实现原则",
      desc: "当你想让类型 <code>B</code> 能从类型 <code>A</code> 无损转换而来时，通常应当手写哪一个 Trait？",
      options: [
        "只实现 <code>Into&lt;B&gt; for A</code>",
        "只实现 <code>From&lt;A&gt; for B</code>（<code>Into</code> 会由标准库自动附赠）",
        "两个必须同时手写",
        "用 <code>Clone</code> 代替"
      ],
      answer: 1,
      explanation: "实现 <code>From</code> 后自动获得双向对应的 <code>into()</code> 和 <code>?</code> 错误转换能力。"
    },
    {
      id: "rust-ch8-c3",
      type: "chooser",
      title: "Display 与 Debug 的区别",
      desc: "在格式化输出时，<code>println!(\"{}\", x)</code> 与 <code>println!(\"{:?}\", x)</code> 分别依赖哪个 Trait？",
      options: [
        "两者都依赖 <code>Debug</code>",
        "<code>{}</code> 依赖面向用户的 <code>fmt::Display</code>，<code>{:?}</code> 依赖开发者调试用的 <code>fmt::Debug</code>",
        "两者都依赖 <code>Display</code>",
        "<code>{}</code> 依赖 <code>Default</code>"
      ],
      answer: 1,
      explanation: "<code>Debug</code> 可以直接用 <code>#[derive(Debug)]</code> 生成，<code>Display</code> 则需要手动定制面向用户的友好格式。"
    },
    {
      id: "rust-ch8-c4",
      type: "chooser",
      title: "结构体局部字段使用 Default",
      desc: "写 <code>let cfg = Config { port: 8080, ..Config::default() };</code> 表示：",
      options: [
        "报错语法错误",
        "只覆盖 <code>port</code>，其余未写出来的字段全部取 <code>Config::default()</code> 的默认值",
        "把 <code>port</code> 重置为 0",
        "深拷贝另一个对象"
      ],
      answer: 1,
      explanation: "结构体更新语法 <code>..Default::default()</code> 是配置对象初始化的惯用写法。"
    },
    {
      id: "rust-ch8-f1",
      type: "fill",
      title: "公开模块内的函数并引入当前作用域",
      desc: "补全 <code>pub</code> 和 <code>use</code>：",
      question: `mod math {\n    ___ fn add(a: u64, b: u64) -> u64 { a + b }\n}\n___ math::add;`,
      blanks: ["pub", "use"],
      explanation: "用 <code>pub</code> 暴露函数，再用 <code>use</code> 导入。"
    },
    {
      id: "rust-ch8-f2",
      type: "fill",
      title: "派生默认与调试 Trait",
      desc: "让结构体自动支持 <code>{:?}</code> 和 <code>::default()</code>：",
      question: `#[___(Debug, ___)]\nstruct Opts { retries: u32 }`,
      blanks: ["derive", "Default"],
      explanation: "使用 <code>#[derive(Debug, Default)]</code>。"
    },
    {
      id: "rust-ch8-f3",
      type: "fill",
      title: "实现错误自动转换 Trait",
      desc: "让 <code>ParseIntError</code> 能被 <code>?</code> 自动转为 <code>MyErr</code>：",
      question: `impl ___<std::num::ParseIntError> for MyErr {\n    fn ___(e: std::num::ParseIntError) -> Self { MyErr::Parse(e) }\n}`,
      blanks: ["From", "from"],
      explanation: "实现 <code>From&lt;SourceErr&gt;</code> 及其关联函数 <code>from</code>。"
    },
    {
      id: "rust-ch8-p1",
      type: "code",
      title: "实现 Display 与 From<u64> 的 TokenAmount",
      desc: "已定义元组结构体 <code>struct TokenAmount(u64);</code>。请为它实现：1）<code>From&lt;u64&gt; for TokenAmount</code>；2）<code>std::fmt::Display</code>（格式化为 <code>\"<数量> TOKEN\"</code>，如 <code>\"500 TOKEN\"</code>）。",
      starterCode: `use std::fmt;

struct TokenAmount(u64);

// 实现 From<u64> 与 fmt::Display`,
      referenceCode: `use std::fmt;

struct TokenAmount(u64);

impl From<u64> for TokenAmount {
    fn from(v: u64) -> Self {
        Self(v)
    }
}

impl fmt::Display for TokenAmount {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} TOKEN", self.0)
    }
}`,
      testLabels: ["From::from + Display", "into() + format!"],
      harness: `fn __rep(idx: usize, actual: String, exp: &str) {
    if actual == exp { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let a = TokenAmount::from(500);
    __rep(0, format!("{}", a), "500 TOKEN");
    let b: TokenAmount = 12u64.into();
    __rep(1, b.to_string(), "12 TOKEN");
}`,
      explanation: "实现 <code>fmt::Display</code> 后同时自动解锁 <code>format!(\"{}\")</code> 与 <code>.to_string()</code>。"
    },
    {
      id: "rust-ch8-p2",
      type: "code",
      title: "用 From 实现多错误源统一 ? 传播",
      desc: "已定义 <code>#[derive(Debug, PartialEq)] enum ConfigError { Empty, InvalidNum }</code>。请实现 <code>From&lt;std::num::ParseIntError&gt; for ConfigError</code>（转为 <code>InvalidNum</code>），并编写 <code>parse_port(s: &str) -> Result<u16, ConfigError></code>：若 <code>s.trim()</code> 为空返回 <code>Err(ConfigError::Empty)</code>，否则用 <code>.parse::&lt;u16&gt;()?</code> 解析并返回。",
      starterCode: `use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
enum ConfigError {
    Empty,
    InvalidNum,
}

// 1. impl From<ParseIntError> for ConfigError

fn parse_port(s: &str) -> Result<u16, ConfigError> {
    // 2. 判空并使用 ? 传播解析错误
    Err(ConfigError::Empty)
}`,
      referenceCode: `use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
enum ConfigError {
    Empty,
    InvalidNum,
}

impl From<ParseIntError> for ConfigError {
    fn from(_: ParseIntError) -> Self {
        ConfigError::InvalidNum
    }
}

fn parse_port(s: &str) -> Result<u16, ConfigError> {
    let trimmed = s.trim();
    if trimmed.is_empty() {
        return Err(ConfigError::Empty);
    }
    let port: u16 = trimmed.parse()?;
    Ok(port)
}`,
      testLabels: ["正常 8080", "空串 Empty", "非法 abc"],
      harness: `fn __rep(idx: usize, ok: bool, actual: String, exp: &str) {
    if ok { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let r0 = parse_port(" 8080 ");
    __rep(0, r0 == Ok(8080), format!("{:?}", r0), "Ok(8080)");
    let r1 = parse_port("   ");
    __rep(1, r1 == Err(ConfigError::Empty), format!("{:?}", r1), "Err(Empty)");
    let r2 = parse_port("abc");
    __rep(2, r2 == Err(ConfigError::InvalidNum), format!("{:?}", r2), "Err(InvalidNum)");
}`,
      explanation: "在 <code>trimmed.parse()?</code> 处，<code>?</code> 自动查找 <code>From&lt;ParseIntError&gt; for ConfigError</code> 完成错误映射。"
    }
  ]
};
