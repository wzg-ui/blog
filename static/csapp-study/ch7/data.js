window.COURSE_CHAPTER = {
  "lang": "cpp",
  "chapterKey": "csapp-ch7",
  "chapterNum": "CSAPP · 第 7 章",
  "title": "链接（ELF 符号解析与重定位）",
  "prev": {
    "dir": "ch6",
    "label": "第 6 章 · 存储器层次结构与高速缓存"
  },
  "next": {
    "dir": "ch8",
    "label": "第 8 章 · 异常控制流（ECF 与信号屏蔽）"
  },
  "sections": [
    {
      "id": "elf-symbols",
      "title": "ELF 强弱符号三条规则与静态库扫描陷阱",
      "lead": "函数与已初始化全局变量是强符号；未初始化全局变量（C 习惯）是弱符号。静态库顺序必须把依赖者放前、被依赖库放后。",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "符号冲突组合",
            "链接器裁决",
            "工程事故"
          ],
          "rows": [
            [
              "强 + 强",
              "直接链接报错 <code>multiple definition</code>",
              "头文件中忘了给全局变量加 <code>inline</code>"
            ],
            [
              "强 + 弱",
              "选择强符号（静默丢弃弱定义）",
              "一个文件写了 <code>double x;</code>，另一文件写了 <code>int x=1;</code> 造成静默写坏相邻内存！"
            ],
            [
              "弱 + 弱",
              "任选其一",
              "开启 <code>-fno-common</code>（GCC 10+ 默认）直接拦截"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch7_symres_reloc.cpp",
          "code": "#include <cstdint>\n#include <iostream>\n#include <string>\n#include <unordered_map>\n#include <vector>\n\nenum class SymKind { UNDEF, WEAK, STRONG };\nstruct ObjSym { std::string name; SymKind kind; int val; };\n\nint main() {\n    // 1. 强弱符号解析模拟\n    std::vector<ObjSym> inputs{\n        {\"x\", SymKind::WEAK, 0},\n        {\"x\", SymKind::STRONG, 42},\n        {\"fn\", SymKind::STRONG, 100}\n    };\n    std::unordered_map<std::string, ObjSym> tbl;\n    for (const auto& s : inputs) {\n        auto it = tbl.find(s.name);\n        if (it == tbl.end() || (it->second.kind == SymKind::WEAK && s.kind == SymKind::STRONG)) {\n            tbl[s.name] = s;\n        }\n    }\n\n    // 2. R_X86_64_PC32 重定位修补模拟: *refptr = (unsigned)(ADDR(s) + r.addend - ADDR(r))\n    uint64_t addr_section = 0x401000;\n    uint64_t r_offset = 0x10;\n    int64_t r_addend = -4;\n    uint64_t addr_sym = 0x401050;\n    uint64_t addr_ref = addr_section + r_offset;\n    int32_t patch = static_cast<int32_t>(static_cast<int64_t>(addr_sym) + r_addend - static_cast<int64_t>(addr_ref));\n\n    std::cout << \"x=\" << tbl[\"x\"].val << \" pc32_patch=\" << patch << '\\n';\n    return 0;\n}",
          "expected": "x=42 pc32_patch=60"
        }
      ]
    },
    {
      "id": "pic-got-plt",
      "title": "动态共享库与 PIC（位置无关代码）",
      "lead": "代码段只读且要被多进程共享物理页，因此靠 GOT（全局偏移量表）存放可变地址，靠 PLT 延迟绑定（Lazy Binding）按需解析外部函数。",
      "blocks": [
        {
          "type": "code",
          "name": "csapp_ch7_static_lib_scan.cpp",
          "code": "#include <iostream>\n#include <set>\n#include <string>\n#include <vector>\n\nstruct Archive {\n    std::string lib_name;\n    std::vector<std::string> defines;\n    std::vector<std::string> needs;\n};\n\nint resolve_libs(const std::vector<std::string>& initial_undef, const std::vector<Archive>& libs) {\n    std::set<std::string> D{\"main\"}, U(initial_undef.begin(), initial_undef.end());\n    for (const auto& lib : libs) {\n        // 仅当静态库中有成员定义了 U 里的符号时才提取该成员\n        bool used = false;\n        for (const auto& def : lib.defines) {\n            if (U.count(def)) { used = true; break; }\n        }\n        if (used) {\n            for (const auto& def : lib.defines) { U.erase(def); D.insert(def); }\n            for (const auto& req : lib.needs) { if (!D.count(req)) U.insert(req); }\n        }\n    }\n    return static_cast<int>(U.size()); // 剩余未解析符号数（0 表示成功）\n}\n\nint main() {\n    // libx 依赖 liby：正确顺序 libx -> liby 应剩余 0，反序则会剩余未定义符号\n    std::vector<Archive> good{{\"libx.a\", {\"foo\"}, {\"bar\"}}, {\"liby.a\", {\"bar\"}, {}}};\n    std::vector<Archive> bad{{\"liby.a\", {\"bar\"}, {}}, {\"libx.a\", {\"foo\"}, {\"bar\"}}};\n    std::cout << \"good_undef=\" << resolve_libs({\"foo\"}, good)\n              << \" bad_undef=\" << resolve_libs({\"foo\"}, bad) << '\\n';\n    return 0;\n}",
          "expected": "good_undef=0 bad_undef=1"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 7 章避坑总结",
      "lead": "链接阶段最折磨人的两个经典故障。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "静态库链接顺序放反导致 undefined reference",
          "body": "<code>ld main.o -ly -lx</code>（其中 <code>libx.a</code> 依赖 <code>liby.a</code>）会失败！静态链接器默认从左到右只扫描一次，遇到 <code>liby.a</code> 时还没有人需要它。务必保持依赖者在前、被依赖库在后。"
        },
        {
          "type": "tip",
          "kind": "warn",
          "title": "忘记用 extern \"C\" 导致 C++ 链接不到 C 库符号",
          "body": "C++ 会进行函数名修饰（Name Mangling），不加 <code>extern \"C\"</code> 就会在链接阶段找不到 C 静态库里的原始符号。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线编译判题编程题，全部通过即掌握本章底层原理与 C++ 仿真实现。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "csapp-ch7-q1",
      "type": "chooser",
      "title": "文件 A 定义了未初始化的 `int g;`，文件 B 定义了 `int g = 5;`，传统 C 规则（-fcommon）下链接器会？",
      "options": [
        "报错退出",
        "判定 A 为弱符号、B 为强符号，选择 B（g=5）并合并为一个实体",
        "保留两个独立变量",
        "选择 A"
      ],
      "answer": 1,
      "explanation": "规则 2：若有一个强符号和多个弱符号，选择强符号。这也是 GCC 10+ 改用 -fno-common 直接报重定义以防止跨类型写坏内存的原因。"
    },
    {
      "id": "csapp-ch7-q2",
      "type": "chooser",
      "title": "如果 foo.c 调用了 libx.a，libx.a 又调用了 libmath.a 中的函数，正确命令行链接顺序应写？",
      "options": [
        "gcc libmath.a libx.a foo.o",
        "gcc foo.o libx.a libmath.a",
        "gcc libx.a foo.o libmath.a",
        "顺序完全无关"
      ],
      "answer": 1,
      "explanation": "链接器维护集合 E、U、D 从左到右单趟扫描，调用方必须排在提供定义的库前面。"
    },
    {
      "id": "csapp-ch7-q3",
      "type": "chooser",
      "title": "ELF 目标文件中 `.bss` 节（未初始化/零初始化全局数据）在磁盘上的实际体积是？",
      "options": [
        "等于所有数组大小之和",
        "几乎为 0 字节（仅占位符记录大小，加载时由内核清零）",
        "等于代码段大小",
        "至少 4MB"
      ],
      "answer": 1,
      "explanation": "BSS = Better Save Space，全零数据不需要浪费磁盘镜像空间。"
    },
    {
      "id": "csapp-ch7-q4",
      "type": "chooser",
      "title": "动态链接库开启 -fPIC（位置无关代码）后，访问全局变量与外部函数借助哪两张可写表完成重定位？",
      "options": [
        ".bss 与 .rodata",
        "GOT（全局偏移量表）与 PLT（过程链接表）",
        "TLB 与 页表",
        "栈帧与堆"
      ],
      "answer": 1,
      "explanation": "代码段始终保持与加载基址恒定距离从而无需修改即可跨进程共享，所有真实地址放在每进程独有的数据段 GOT 中。"
    },
    {
      "id": "csapp-ch7-f1",
      "type": "fill",
      "title": "PC 相对重定位 R_X86_64_PC32 计算公式中写入位置的数值公式",
      "code": "int32_t patch = static_cast<int32_t>(addr_sym + addend - ____);",
      "blanks": [
        {
          "answer": "addr_ref",
          "accepts": [
            "addr_ref",
            "refaddr"
          ]
        }
      ],
      "explanation": "PC 相对偏移 = 目标地址 + addend - 引用处自身运行时地址。"
    },
    {
      "id": "csapp-ch7-f2",
      "type": "fill",
      "title": "存放已初始化非零全局/静态变量的 ELF 节区名",
      "code": "// ELF initialized global variables live in section ____",
      "blanks": [
        {
          "answer": ".data",
          "accepts": [
            ".data",
            "data"
          ]
        }
      ],
      "explanation": ".data 放已初始化全局与静态变量；.bss 放零初始化变量；.rodata 放只读常量。"
    },
    {
      "id": "csapp-ch7-f3",
      "type": "fill",
      "title": "延迟绑定（Lazy Binding）首次调用共享库函数时通过哪张跳转表触发动态解析器",
      "code": "// Procedure Linkage Table: ____",
      "blanks": [
        {
          "answer": "PLT",
          "accepts": [
            "PLT",
            "plt"
          ]
        }
      ],
      "explanation": "PLT[0] 调用动态链接器 _dl_runtime_resolve 回填 GOT 表项，之后再次调用直接 O(1) 跳转。"
    },
    {
      "id": "csapp-ch7-c1",
      "type": "code",
      "title": "实现 ELF 强弱符号链接解析器（检测多重强符号冲突）",
      "desc": "给定符号输入列表 <code>struct SymEntry { std::string name; bool strong; int val; };</code>，实现 <code>int resolve_symbol_table(const std::vector&lt;SymEntry&gt;&amp; syms, std::string target)</code>：遵循 CSAPP 三条规则：遇到两个同名 <code>strong</code> 符号直接返回 <code>-1</code>（链接错误）；强压弱选强；弱遇弱保留先出现的。最终返回 <code>target</code> 的解析值（未找到返回 <code>-2</code>）。",
      "starterCode": "#include <string>\n#include <vector>\n\nstruct SymEntry { std::string name; bool strong; int val; };\n\nint resolve_symbol_table(const std::vector<SymEntry>& syms, const std::string& target) {\n    return -2;\n}",
      "solution": "#include <string>\n#include <unordered_map>\n#include <vector>\n\nstruct SymEntry { std::string name; bool strong; int val; };\n\nint resolve_symbol_table(const std::vector<SymEntry>& syms, const std::string& target) {\n    std::unordered_map<std::string, SymEntry> tbl;\n    for (const auto& s : syms) {\n        auto it = tbl.find(s.name);\n        if (it == tbl.end()) {\n            tbl.emplace(s.name, s);\n        } else {\n            if (it->second.strong && s.strong) return -1;\n            if (!it->second.strong && s.strong) it->second = s;\n        }\n    }\n    auto it = tbl.find(target);\n    return it == tbl.end() ? -2 : it->second.val;\n}",
      "harness": "#include <iostream>\nint main() {\n    int r0 = resolve_symbol_table({{\"g\",false,0},{\"g\",true,99}}, \"g\");\n    int r1 = resolve_symbol_table({{\"g\",true,1},{\"g\",true,2}}, \"g\");\n    int r2 = resolve_symbol_table({{\"g\",false,7},{\"g\",false,8}}, \"g\");\n    std::cout << (r0 == 99 ? \"@@CASE_PASS:0:99\" : \"@@CASE_FAIL:0:99|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == -1 ? \"@@CASE_PASS:1:-1\" : \"@@CASE_FAIL:1:-1|\" + std::to_string(r1)) << \"\\n\";\n    std::cout << (r2 == 7 ? \"@@CASE_PASS:2:7\" : \"@@CASE_FAIL:2:7|\" + std::to_string(r2)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "弱+强 -> 强胜(99)",
        "强+强 -> 重定义冲突(-1)",
        "弱+弱 -> 保留前者(7)"
      ],
      "explanation": "精准还原 CSAPP 7.6 强弱符号裁决状态机。"
    },
    {
      "id": "csapp-ch7-c2",
      "type": "code",
      "title": "实现 ELF 重定位条目的 R_X86_64_PC32 与 R_X86_64_32 地址修补",
      "desc": "实现 <code>int64_t compute_reloc(bool is_pc32, uint64_t addr_ref, uint64_t addr_sym, int64_t addend)</code>：若 <code>is_pc32</code> 为真返回 <code>addr_sym + addend - addr_ref</code>；否则（绝对 32 位重定位）返回 <code>addr_sym + addend</code>。",
      "starterCode": "#include <cstdint>\n\nint64_t compute_reloc(bool is_pc32, uint64_t addr_ref, uint64_t addr_sym, int64_t addend) {\n    return 0;\n}",
      "solution": "#include <cstdint>\n\nint64_t compute_reloc(bool is_pc32, uint64_t addr_ref, uint64_t addr_sym, int64_t addend) {\n    int64_t base = static_cast<int64_t>(addr_sym) + addend;\n    return is_pc32 ? (base - static_cast<int64_t>(addr_ref)) : base;\n}",
      "harness": "#include <iostream>\nint main() {\n    int64_t r0 = compute_reloc(true, 0x4004e8, 0x4004f8, -4); // 0x4004f8 - 4 - 0x4004e8 = 12\n    int64_t r1 = compute_reloc(false, 0x4004d0, 0x601020, 0);\n    std::cout << (r0 == 12 ? \"@@CASE_PASS:0:12\" : \"@@CASE_FAIL:0:12|\" + std::to_string(r0)) << \"\\n\";\n    std::cout << (r1 == 0x601020 ? \"@@CASE_PASS:1:0x601020\" : \"@@CASE_FAIL:1:0x601020|\" + std::to_string(r1)) << \"\\n\";\n    return 0;\n}",
      "testLabels": [
        "PC32 相对跳转修补 -> 12",
        "32位绝对地址修补 -> 0x601020"
      ],
      "explanation": "R_X86_64_PC32 令 call/jmp 相对于下一条指令偏移（故 addend 通常为 -4）。"
    }
  ]
};
