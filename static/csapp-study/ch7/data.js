window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "csapp-ch7",
  "chapterNum": "CSAPP · 第 7 章",
  "title": "链接（ELF 符号解析与重定位）",
  "prev": {
    "dir": "ch6",
    "label": "第 6 章 · 存储器层次结构与高速缓存"
  },
  "next": {
    "dir": "ch8",
    "label": "第 8 章 · 异常控制流（ECF、进程与信号）"
  },
  "sections": [
    {
      "id": "elf-symbols",
      "title": "ELF 强弱符号三条规则与重定位计算",
      "lead": "C 中已初始化全局变量与函数是强符号，未初始化全局变量是弱符号（现代 GCC 默认 -fno-common 拦截弱冲突）。",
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
              "头文件中忘了给全局变量加 <code>extern</code>"
            ],
            [
              "强 + 弱",
              "选择强符号（丢弃弱定义）",
              "跨文件同名不同类型造成越界写内存"
            ],
            [
              "弱 + 弱",
              "任选其一（-fcommon 下）",
              "开启 <code>-fno-common</code> 直接报错"
            ]
          ]
        },
        {
          "type": "code",
          "name": "csapp_ch7_symres_reloc.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n#include <string.h>\n\nenum SymKind { SYM_UNDEF, SYM_WEAK, SYM_STRONG };\ntypedef struct { char name[16]; enum SymKind kind; int val; } ObjSym;\n\nint main(void) {\n    ObjSym inputs[3] = {\n        {\"x\", SYM_WEAK, 0},\n        {\"x\", SYM_STRONG, 42},\n        {\"fn\", SYM_STRONG, 100}\n    };\n    ObjSym tbl[8];\n    size_t tbl_len = 0;\n    for (size_t i = 0; i < 3; i++) {\n        size_t found = tbl_len;\n        for (size_t j = 0; j < tbl_len; j++) {\n            if (strcmp(tbl[j].name, inputs[i].name) == 0) { found = j; break; }\n        }\n        if (found == tbl_len) tbl[tbl_len++] = inputs[i];\n        else if (tbl[found].kind == SYM_WEAK && inputs[i].kind == SYM_STRONG) tbl[found] = inputs[i];\n    }\n\n    uint64_t addr_ref = 0x401000ULL + 0x10ULL;\n    uint64_t addr_sym = 0x401050ULL;\n    int64_t addend = -4;\n    int32_t patch = (int32_t)((int64_t)addr_sym + addend - (int64_t)addr_ref);\n\n    printf(\"x=%d pc32_patch=%d\\n\", tbl[0].val, patch);\n    return 0;\n}",
          "expected": "x=42 pc32_patch=60"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "CSAPP 第 7 章避坑总结",
      "lead": "链接阶段最折磨人的故障。",
      "blocks": [
        {
          "type": "tip",
          "kind": "danger",
          "title": "静态库链接顺序放反导致 undefined reference",
          "body": "若 <code>libx.a</code> 依赖 <code>liby.a</code>，命令行必须把依赖者放左、被依赖放右（<code>ld main.o -lx -ly</code>）。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线 C17 编译判题编程题，全部通过即掌握本章底层原理与 C 仿真实现。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "csapp-ch7-q1",
      "type": "chooser",
      "title": "强弱符号裁决",
      "desc": "文件 A 写 <code>int g;</code>，文件 B 写 <code>int g = 5;</code>，在 <code>-fcommon</code> 下链接器怎么选？",
      "options": [
        "报错退出",
        "选强符号 B(g=5)",
        "保留两个 g",
        "选 A"
      ],
      "answer": 1,
      "explanation": "强压弱，未初始化全局符号会被强符号覆盖。"
    },
    {
      "id": "csapp-ch7-q2",
      "type": "chooser",
      "title": "静态库链接顺序",
      "desc": "foo.o 调用 libx.a，libx.a 又调用 libmath.a，正确 gcc 顺序是？",
      "options": [
        "gcc libmath.a libx.a foo.o",
        "gcc foo.o libx.a libmath.a",
        "gcc libx.a foo.o libmath.a",
        "任意顺序"
      ],
      "answer": 1,
      "explanation": "链接器单趟从左到右解析未定义集合 U，提供方必须排在引用方右侧。"
    },
    {
      "id": "csapp-ch7-q3",
      "type": "chooser",
      "title": "ELF .bss 节在磁盘体积",
      "desc": "ELF 目标文件中 <code>.bss</code> 节在磁盘文件上占据实际字节数？",
      "options": [
        "等于数组总大小",
        "0 字节（只记录长度占位）",
        "代码段大小",
        "至少 4KB"
      ],
      "answer": 1,
      "explanation": "Better Save Space：未初始化/零初始化全局数据加载时再统一零填充。"
    },
    {
      "id": "csapp-ch7-q4",
      "type": "chooser",
      "title": "PIC 动态库支撑表",
      "desc": "共享库开启 <code>-fPIC</code> 后依赖哪两张表完成跨进程只读代码共享与延迟绑定？",
      "options": [
        ".bss 与 .rodata",
        "GOT（全局偏移量表）与 PLT（过程链接表）",
        "TLB 与 页表",
        "栈与堆"
      ],
      "answer": 1,
      "explanation": "可变地址放在各自私有数据段 GOT 中，通过 PLT 完成 Lazy Binding。"
    },
    {
      "id": "csapp-ch7-f1",
      "type": "fill",
      "title": "PC32 相对重定位减数",
      "desc": "R_X86_64_PC32 修补计算公式中减去引用处运行时地址。",
      "question": "int32_t patch = (int32_t)(addr_sym + addend - ___);",
      "blanks": [
        "addr_ref",
        "refaddr"
      ],
      "explanation": "PC 相对偏移 = 目标地址 + addend - 引用位置运行时地址。"
    },
    {
      "id": "csapp-ch7-f2",
      "type": "fill",
      "title": "已初始化非零全局变量节名",
      "desc": "ELF 中存放已初始化非零全局变量与静态变量的节名是？",
      "question": "// Section for initialized globals: ___",
      "blanks": [
        ".data",
        "data"
      ],
      "explanation": ".data 存放非零初始化可写全局数据。"
    },
    {
      "id": "csapp-ch7-f3",
      "type": "fill",
      "title": "过程链接表缩写",
      "desc": "延迟绑定跳转表 Procedure Linkage Table 的标准缩写是？",
      "question": "// Lazy binding table: ___",
      "blanks": [
        "PLT",
        "plt"
      ],
      "explanation": "PLT 配合 GOT 在首次函数调用时解析实际地址。"
    },
    {
      "id": "csapp-ch7-c1",
      "type": "code",
      "title": "实现 ELF 强弱符号链接解析器（C17）",
      "desc": "给定 <code>struct SymEntry { const char *name; bool strong; int val; };</code> 数组，实现 <code>int resolve_symbol_table(const struct SymEntry *syms, size_t n, const char *target)</code>：遇到同名双 strong 返回 <code>-1</code>；强压弱选强；双弱保留前者；返回 <code>target</code> 值（无匹配返回 <code>-2</code>）。",
      "starterCode": "#include <stdbool.h>\n#include <stddef.h>\n\nstruct SymEntry { const char *name; bool strong; int val; };\n\nint resolve_symbol_table(const struct SymEntry *syms, size_t n, const char *target) {\n    (void)syms; (void)n; (void)target;\n    return -2;\n}",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n#include <string.h>\n\nstruct SymEntry { const char *name; bool strong; int val; };\n\nint resolve_symbol_table(const struct SymEntry *syms, size_t n, const char *target) {\n    struct SymEntry tbl[64];\n    size_t len = 0;\n    for (size_t i = 0; i < n; i++) {\n        size_t pos = len;\n        for (size_t j = 0; j < len; j++) {\n            if (strcmp(tbl[j].name, syms[i].name) == 0) { pos = j; break; }\n        }\n        if (pos == len) {\n            if (len < 64) tbl[len++] = syms[i];\n        } else {\n            if (tbl[pos].strong && syms[i].strong) return -1;\n            if (!tbl[pos].strong && syms[i].strong) tbl[pos] = syms[i];\n        }\n    }\n    for (size_t j = 0; j < len; j++) {\n        if (strcmp(tbl[j].name, target) == 0) return tbl[j].val;\n    }\n    return -2;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    struct SymEntry s0[2] = {{\"g\",false,0},{\"g\",true,99}};\n    struct SymEntry s1[2] = {{\"g\",true,1},{\"g\",true,2}};\n    struct SymEntry s2[2] = {{\"g\",false,7},{\"g\",false,8}};\n    int r0 = resolve_symbol_table(s0, 2, \"g\");\n    int r1 = resolve_symbol_table(s1, 2, \"g\");\n    int r2 = resolve_symbol_table(s2, 2, \"g\");\n    printf(\"%s:0:%d\\n\", r0 == 99 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    printf(\"%s:1:%d\\n\", r1 == -1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    printf(\"%s:2:%d\\n\", r2 == 7 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r2);\n    return 0;\n}",
      "testLabels": [
        "弱+强 -> 99",
        "强+强 -> 冲突(-1)",
        "弱+弱 -> 保留前者(7)"
      ],
      "explanation": "精准还原 CSAPP 7.6 强弱符号裁决状态机。"
    },
    {
      "id": "csapp-ch7-c2",
      "type": "code",
      "title": "计算 R_X86_64_PC32 与绝对 32 位重定位修补值",
      "desc": "实现 <code>int64_t compute_reloc(bool is_pc32, uint64_t addr_ref, uint64_t addr_sym, int64_t addend)</code>：PC 相对返回 <code>addr_sym + addend - addr_ref</code>，绝对返回 <code>addr_sym + addend</code>。",
      "starterCode": "#include <stdbool.h>\n#include <stdint.h>\n\nint64_t compute_reloc(bool is_pc32, uint64_t addr_ref, uint64_t addr_sym, int64_t addend) {\n    (void)is_pc32; (void)addr_ref; (void)addr_sym; (void)addend;\n    return 0;\n}",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nint64_t compute_reloc(bool is_pc32, uint64_t addr_ref, uint64_t addr_sym, int64_t addend) {\n    int64_t base = (int64_t)addr_sym + addend;\n    return is_pc32 ? (base - (int64_t)addr_ref) : base;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    int64_t r0 = compute_reloc(true, 0x4004e8, 0x4004f8, -4);\n    int64_t r1 = compute_reloc(false, 0x4004d0, 0x601020, 0);\n    printf(\"%s:0:%lld\\n\", r0 == 12 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", (long long)r0);\n    printf(\"%s:1:0x%llx\\n\", r1 == 0x601020 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", (unsigned long long)r1);\n    return 0;\n}",
      "testLabels": [
        "PC32 -> 12",
        "R_X86_64_32 -> 0x601020"
      ],
      "explanation": "x86-64 下 callq 目标相对下条指令计算，故 addend 常见为 -4。"
    }
  ]
};
