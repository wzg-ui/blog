window.COURSE_CHAPTER = {
  lang: "rust",
  chapterKey: "rust-ch10",
  chapterNum: "第 10 章",
  prev: { dir: "ch9", label: "第 9 章 · 智能指针与字节编解码" },
  next: { dir: "ch11", label: "第 11 章 · 线程、通道与并发" },
  sections: [
    {
      id: "intro",
      title: "本章导览",
      lead: "为什么以太坊、BNB Chain、Solana 这些 24 小时连公网的节点程序偏爱 Go 和 Rust？因为网络编程的本质就是跟字节流打交道：解析 IP 端口、处理 TCP 粘包半包、稳健地解析 HTTP/P2P 协议头而不产生缓冲区溢出。",
      blocks: [
        { type: "cards", items: [
          { icon: "IP", title: "std::net 地址解析", desc: "IpAddr / SocketAddr 原生强类型解析 IPv4 与 IPv6，非法端口直接返回 Err 而不是静默放行。" },
          { icon: "I/O", title: "Read / Write 与 Cursor", desc: "TcpStream 和内存缓冲 Vec<u8>（通过 Cursor）共用同一套 Read / Write Trait，业务协议不依赖真实网卡即可测试。" },
          { icon: "📦", title: "长度前缀分帧（防粘包）", desc: "TCP 是无边界字节流，写网络协议必须靠「2/4 字节长度头 + 载荷」把消息切成一帧一帧。" }
        ]},
        { type: "ol", items: [
          "<strong>10.1 SocketAddr 地址解析与校验</strong>",
          "<strong>10.2 Read / Write 流抽象与 Cursor 内存模拟</strong>",
          "<strong>10.3 二进制帧编解码与粘包 / 半包处理</strong>",
          "<strong>10.4 常见网络层坑点</strong>",
          "<strong>练习题</strong>：共 9 题"
        ]}
      ]
    },
    {
      id: "net-addr",
      title: "10.1 SocketAddr 地址解析与校验",
      lead: "在节点程序配置里拿到用户填的 P2P 节点地址 \"127.0.0.1:30303\"，直接 .parse::<SocketAddr>() 就能分离出 IP、端口和是否回环地址。",
      blocks: [
        { type: "code", name: "ch10_socket_addr.rs", code: `use std::net::SocketAddr;

fn main() {
    let inputs = ["127.0.0.1:8545", "[::1]:30303", "bad:99999"];
    for s in inputs {
        match s.parse::<SocketAddr>() {
            Ok(addr) => println!("{} => ip={}, port={}, loopback={}",
                s, addr.ip(), addr.port(), addr.ip().is_loopback()),
            Err(_) => println!("{} => invalid address", s),
        }
    }
}`, expected: "127.0.0.1:8545 => ip=127.0.0.1, port=8545, loopback=true\n[::1]:30303 => ip=::1, port=30303, loopback=true\nbad:99999 => invalid address" }
      ]
    },
    {
      id: "io-traits",
      title: "10.2 Read / Write 流抽象与 Cursor 模拟",
      lead: "写协议编解码函数时，参数写 W: Write 或 R: Read 而不是写死 TcpStream。线上跑时传入真 TCP 连接，单测时传入 Cursor<&[u8]> 或 Vec<u8>，零改动跑通。",
      blocks: [
        { type: "code", name: "ch10_io_cursor.rs", code: `use std::io::{self, Cursor, Read, Write};

fn write_frame<W: Write>(w: &mut W, payload: &[u8]) -> io::Result<()> {
    let len = payload.len() as u16;
    w.write_all(&len.to_be_bytes())?;
    w.write_all(payload)?;
    Ok(())
}

fn read_frame<R: Read>(r: &mut R) -> io::Result<Vec<u8>> {
    let mut head = [0u8; 2];
    r.read_exact(&mut head)?;
    let len = u16::from_be_bytes(head) as usize;
    let mut buf = vec![0u8; len];
    r.read_exact(&mut buf)?;
    Ok(buf)
}

fn main() {
    let mut wire = Vec::new();
    write_frame(&mut wire, b"PING").unwrap();
    write_frame(&mut wire, b"BLOCK#100").unwrap();

    let mut reader = Cursor::new(&wire);
    let f1 = read_frame(&mut reader).unwrap();
    let f2 = read_frame(&mut reader).unwrap();
    println!("f1={}, f2={}", String::from_utf8_lossy(&f1), String::from_utf8_lossy(&f2));
}`, expected: "f1=PING, f2=BLOCK#100" },
        { type: "tip", kind: "warn", title: "用 write_all / read_exact，别直接用 write / read", body: "底层的 <code>read()</code> 和 <code>write()</code> 允许只读写一半字节就提前返回（短读/短写）。协议层必须用 <code>read_exact</code> / <code>write_all</code> 保证读足或写完所有字节。" }
      ]
    },
    {
      id: "framing",
      title: "10.3 粘包半包拆包器与文本请求解析",
      lead: "真实 TCP 一次可能把两条消息粘在一起发过来（粘包），也可能一条消息分两次才收齐（半包）。用缓冲区 + 循环判长度，就能把任意切分的字节流拆成完整帧。",
      blocks: [
        { type: "code", name: "ch10_sticky_packet.rs", code: `struct FrameDecoder {
    buf: Vec<u8>,
}

impl FrameDecoder {
    fn new() -> Self {
        Self { buf: Vec::new() }
    }

    fn feed(&mut self, chunk: &[u8]) -> Vec<Vec<u8>> {
        self.buf.extend_from_slice(chunk);
        let mut frames = Vec::new();
        while self.buf.len() >= 2 {
            let len = u16::from_be_bytes([self.buf[0], self.buf[1]]) as usize;
            if self.buf.len() < 2 + len {
                break; // 半包：等下一批字节凑齐
            }
            let payload = self.buf[2..2 + len].to_vec();
            self.buf.drain(..2 + len);
            frames.push(payload);
        }
        frames
    }
}

fn main() {
    let mut dec = FrameDecoder::new();
    // 构造两帧并故意从中间切开（先半包，再粘包）
    let mut raw = Vec::new();
    raw.extend_from_slice(&2u16.to_be_bytes());
    raw.extend_from_slice(b"HI");
    raw.extend_from_slice(&3u16.to_be_bytes());
    raw.extend_from_slice(b"ETH");

    let out1 = dec.feed(&raw[..3]); // 半包 + 1字节
    let out2 = dec.feed(&raw[3..]); // 补齐第一帧 + 完整第二帧
    println!("第一次出帧数: {}, 第二次出帧数: {}", out1.len(), out2.len());
    println!("内容: {}, {}", String::from_utf8_lossy(&out2[0]), String::from_utf8_lossy(&out2[1]));
}`, expected: "第一次出帧数: 0, 第二次出帧数: 2\n内容: HI, ETH" }
      ]
    },
    {
      id: "pitfalls",
      title: "10.4 常见网络层坑点",
      lead: "编写网络与协议服务常见陷阱。",
      blocks: [
        { type: "table", headers: ["陷阱", "后果", "防法"], rows: [
          ["直接拿 <code>TcpStream::read</code> 当完整一条消息", "TCP 粘包或半包时消息被截断或粘连", "必须做长度前缀或分隔符分帧缓冲（<code>FrameDecoder</code>）"],
          ["不限制帧长度上限", "恶意客户端发一个 4GB 长度头直接把服务器 OOM 内存打爆", "读取到 <code>len</code> 后先校验 <code>if len > MAX_FRAME_SIZE { return Err(...); }</code>"],
          ["同步阻塞读无限等待", "慢连接长期占死线程池", "真实服务需调用 <code>set_read_timeout</code> 或使用 Tokio 异步 I/O"]
        ]}
      ]
    },
    {
      id: "exercises",
      title: "练习题",
      lead: "共 9 道题：练习 SocketAddr、Read/Write 流、长度分帧与 HTTP 请求行解析。",
      isExercise: true
    }
  ],
  exercises: [
    {
      id: "rust-ch10-c1",
      type: "chooser",
      title: "为什么 TCP 收发必须写分帧协议",
      desc: "发端连续调用两次 <code>stream.write_all</code> 发送 \"AA\" 和 \"BBB\"，收端一次 <code>read</code> 可能会收到什么？",
      options: [
        "严格保证第一次收到 \"AA\"、第二次收到 \"BBB\"",
        "可能一次收到 \"AABBB\"（粘包），也可能只收到 \"A\"（半包），因为 TCP 是无边界字节流",
        "只可能收到 \"AA\"",
        "自动按 JSON 换行拆分"
      ],
      answer: 1,
      explanation: "TCP 不保留应用层的发送边界，必须由应用层自己定分隔符或长度头。"
    },
    {
      id: "rust-ch10-c2",
      type: "chooser",
      title: "read_exact 与 read 的区别",
      desc: "读取固定 4 字节协议头时应该调用 <code>r.read_exact(&mut buf)</code> 而不是 <code>r.read(&mut buf)</code>，原因是：",
      options: [
        "<code>read_exact</code> 会循环读直到填满整个 <code>buf</code> 或遇到 EOF 报错，不会出现只读到半截头部就返回的情况",
        "<code>read_exact</code> 会自动把字节转成 JSON",
        "<code>read</code> 只能读文本不能读二进制",
        "<code>read_exact</code> 不需要 <code>mut</code>"
      ],
      answer: 0,
      explanation: "<code>read</code> 允许返回小于缓冲区长度的字节数；<code>read_exact</code> 保证读足全部字节。"
    },
    {
      id: "rust-ch10-c3",
      type: "chooser",
      title: "协议帧头长度上限检查的意义",
      desc: "解析网络数据包长度头 <code>let len = u32::from_be_bytes(head) as usize;</code> 后，在执行 <code>vec![0u8; len]</code> 之前必须校验：",
      options: [
        "<code>len</code> 是否为偶数",
        "<code>len &lt;= MAX_FRAME_LEN</code>，防止恶意包发超大长度直接导致内存耗尽（OOM）",
        "<code>len</code> 是否等于 8",
        "不用校验，Rust 会自动拦截"
      ],
      answer: 1,
      explanation: "不对长度做上限校验是网络服务最常见的拒绝服务（DoS）漏洞之一。"
    },
    {
      id: "rust-ch10-c4",
      type: "chooser",
      title: "基于 Read / Write Trait 编写协议的好处",
      desc: "把协议编解码函数参数写成泛型 <code>R: std::io::Read</code> 而不是写死 <code>&mut TcpStream</code>，主要好处是：",
      options: [
        "编译更快",
        "测试时可以直接传入内存 <code>std::io::Cursor</code> 跑通所有边界用例，无需真起 TCP 端口",
        "支持 UDP 多播",
        "省去 <code>Result</code> 返回值"
      ],
      answer: 1,
      explanation: "面向抽象 I/O Trait 编程让协议解析逻辑和底层传输彻底解耦。"
    },
    {
      id: "rust-ch10-f1",
      type: "fill",
      title: "用 SocketAddr 解析字符串地址",
      desc: "把字符串解析成包含 IP 与端口的 <code>SocketAddr</code>：",
      question: `use std::net::SocketAddr;\nlet addr: SocketAddr = "127.0.0.1:8080".___().unwrap();`,
      blanks: ["parse"],
      explanation: "<code>SocketAddr</code> 实现了 <code>FromStr</code>，直接调用 <code>.parse()</code>。"
    },
    {
      id: "rust-ch10-f2",
      type: "fill",
      title: "保证读足指定字节数",
      desc: "从实现了 <code>Read</code> 的流中读满 4 字节头部：",
      question: `let mut hdr = [0u8; 4];\nstream.___(&mut hdr)?;`,
      blanks: ["read_exact"],
      explanation: "固定大小读取使用 <code>read_exact</code>。"
    },
    {
      id: "rust-ch10-f3",
      type: "fill",
      title: "用 Cursor 在内存中模拟网络流",
      desc: "把字节切片 <code>bytes: &[u8]</code> 包装成实现 <code>Read</code> 的游标：",
      question: `use std::io::Cursor;\nlet mut reader = Cursor::___(bytes);`,
      blanks: ["new"],
      explanation: "<code>Cursor::new(slice)</code> 为内存缓冲区提供 <code>Read</code>/<code>Seek</code> 实现。"
    },
    {
      id: "rust-ch10-p1",
      type: "code",
      title: "实现带最大长度保护的流帧解码器",
      desc: "请编写函数 <code>read_limited_frame<R: Read>(r: &mut R, max_len: usize) -> Result<Vec<u8>, &'static str></code>：先调用 <code>r.read_exact(&mut head)</code> 读 2 字节大端长度 <code>len</code>（读取失败返回 <code>Err(\"eof\")</code>）；如果 <code>len &gt; max_len</code> 返回 <code>Err(\"frame too large\")</code>；最后读足 <code>len</code> 字节载荷并返回 <code>Ok(buf)</code>（读取不足返回 <code>Err(\"eof\")</code>）。",
      starterCode: `use std::io::Read;

fn read_limited_frame<R: Read>(r: &mut R, max_len: usize) -> Result<Vec<u8>, &'static str> {
    // 读 2 字节大端长度 -> 校验上限 -> 读足载荷
    Err("todo")
}`,
      referenceCode: `use std::io::Read;

fn read_limited_frame<R: Read>(r: &mut R, max_len: usize) -> Result<Vec<u8>, &'static str> {
    let mut head = [0u8; 2];
    r.read_exact(&mut head).map_err(|_| "eof")?;
    let len = u16::from_be_bytes(head) as usize;
    if len > max_len {
        return Err("frame too large");
    }
    let mut buf = vec![0u8; len];
    r.read_exact(&mut buf).map_err(|_| "eof")?;
    Ok(buf)
}`,
      testLabels: ["正常读帧", "超限长度拦截", "载荷半包返回 eof"],
      harness: `use std::io::Cursor;
fn __rep(idx: usize, ok: bool, actual: String, exp: &str) {
    if ok { println!("@@CASE_PASS:{}:{}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{}|{}", idx, exp, actual); }
}
fn main() {
    let ok_bytes = [0x00, 0x03, b'B', b'T', b'C'];
    let r0 = read_limited_frame(&mut Cursor::new(&ok_bytes), 16);
    __rep(0, r0 == Ok(b"BTC".to_vec()), format!("{:?}", r0), "Ok(BTC)");

    let big_bytes = [0x01, 0x00, 0x00]; // len = 256
    let r1 = read_limited_frame(&mut Cursor::new(&big_bytes), 64);
    __rep(1, r1 == Err("frame too large"), format!("{:?}", r1), "Err(too large)");

    let short_bytes = [0x00, 0x05, b'A'];
    let r2 = read_limited_frame(&mut Cursor::new(&short_bytes), 16);
    __rep(2, r2 == Err("eof"), format!("{:?}", r2), "Err(eof)");
}`,
      explanation: "用 <code>map_err(|_| \"eof\")?</code> 映射底层 <code>io::Error</code>，并在分配 <code>vec![0u8; len]</code> 前先拦住超大长度。"
    },
    {
      id: "rust-ch10-p2",
      type: "code",
      title: "解析简易 HTTP 请求行",
      desc: "编写函数 <code>parse_request_line(line: &str) -> Option<(&str, &str)></code>：按空白拆分请求行（如 <code>\"GET /api/rust-run HTTP/1.1\"</code>），当且仅当恰好由 3 部分组成且第 3 部分以 <code>\"HTTP/\"</code> 开头时，返回 <code>Some((method, path))</code>，否则返回 <code>None</code>。",
      starterCode: `fn parse_request_line(line: &str) -> Option<(&str, &str)> {
    // 使用 split_whitespace() 拆解并校验 3 段
    None
}`,
      referenceCode: `fn parse_request_line(line: &str) -> Option<(&str, &str)> {
    let mut parts = line.split_whitespace();
    let method = parts.next()?;
    let path = parts.next()?;
    let version = parts.next()?;
    if parts.next().is_some() || !version.starts_with("HTTP/") {
        return None;
    }
    Some((method, path))
}`,
      testLabels: ["合法 GET 请求", "多余段非法", "缺少版本号非法"],
      harness: `fn __rep(idx: usize, actual: Option<(&str, &str)>, exp: Option<(&str, &str)>) {
    if actual == exp { println!("@@CASE_PASS:{}:{:?}", idx, actual); }
    else { println!("@@CASE_FAIL:{}:{:?}|{:?}", idx, exp, actual); }
}
fn main() {
    __rep(0, parse_request_line("POST /api/rust-run HTTP/1.1"), Some(("POST", "/api/rust-run")));
    __rep(1, parse_request_line("GET /a HTTP/1.1 EXTRA"), None);
    __rep(2, parse_request_line("GET /a"), None);
}`,
      explanation: "利用 <code>Option</code> 的 <code>?</code> 运算符可以极其简洁地按顺序取出 3 个字段并在任一步缺省时返回 <code>None</code>。"
    }
  ]
};
