window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch6",
  "chapterNum": "第 6 章",
  "title": "C 字符串、memmove 与显式长度缓冲区视图",
  "prev": {
    "dir": "ch5",
    "label": "第 5 章 · 动态内存与 Arena"
  },
  "next": {
    "dir": "ch7",
    "label": "第 7 章 · I/O、二进制编解码与错误契约"
  },
  "sections": [
    {
      "id": "safe-str-buf",
      "title": "snprintf 安全拼接与 memcpy / memmove 边界",
      "lead": "永远向函数同时传递缓冲区容量，用返回值探测是否被截断。",
      "blocks": [
        {
          "type": "p",
          "html": "<code>snprintf(dst, cap, fmt, ...)</code> 保证在 <code>cap &gt; 0</code> 时写入 NUL 结尾，且其返回值为<strong>「完整格式化本该需要写入的字符数（不含 NUL）」</strong>。所以只要 <code>n &lt; 0 || (size_t)n &gt;= cap</code>，就意味着发生了截断或格式错误。"
        },
        {
          "type": "code",
          "name": "ch6_safe_str.c",
          "code": "#include <stdio.h>\n#include <string.h>\n\nstatic volatile int g_demo_id = 123456;\n\nint main(void) {\n    char buf[10];\n    const char *svc = \"svc\";\n    int n = snprintf(buf, sizeof(buf), \"%s-%d\", svc, g_demo_id);\n    int truncated = (n < 0 || (size_t)n >= sizeof(buf));\n    printf(\"buf=[%s] need=%d truncated=%d\\n\", buf, n, truncated);\n\n    char shift[8] = \"abcdef\";\n    // 同一缓冲内区间重叠，必须用 memmove 而不是 memcpy！\n    memmove(shift + 2, shift, 4);\n    shift[6] = '\\0';\n    printf(\"memmove=[%s]\\n\", shift);\n    return 0;\n}",
          "expected": "buf=[svc-12345] need=10 truncated=1\nmemmove=[ababcd]"
        }
      ]
    },
    {
      "id": "strview",
      "title": "显式长度切片 StrView：零拷贝解析契约",
      "lead": "不依赖 '\\0' 结束，无需修改原缓冲区就能切片与匹配。",
      "blocks": [
        {
          "type": "code",
          "name": "ch6_strview.c",
          "code": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdio.h>\n#include <string.h>\n\ntypedef struct {\n    const char *ptr;\n    size_t len;\n} StrView;\n\nstatic bool sv_eq(StrView a, const char *lit) {\n    size_t n = strlen(lit);\n    return a.len == n && memcmp(a.ptr, lit, n) == 0;\n}\n\nint main(void) {\n    const char *raw = \"GET /health HTTP/1.1\";\n    StrView method = { raw, 3 };\n    StrView path   = { raw + 4, 7 };\n    printf(\"is_get=%d path=%.*s\\n\",\n           sv_eq(method, \"GET\"), (int)path.len, path.ptr);\n    return 0;\n}",
          "expected": "is_get=1 path=/health"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "strncpy 并不总是写末尾 NUL，而且它会把剩余空间全部填零造成 O(cap) 性能黑洞。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "禁止踩的三个字符串函数",
          "body": "① <code>gets</code>（C11 已废除）；② <code>strcpy / strcat / sprintf</code>（无边界）；③ <code>strncpy</code>（超长时结果不以 <code>'\\0'</code> 结尾）。改用 <code>snprintf(dst, cap, \"%s\", src)</code> 或显式校验长度后 <code>memcpy</code> 并补 <code>'\\0'</code>。"
        }
      ]
    },
    {
      "id": "exercises",
      "title": "本节练习",
      "lead": "4 道选择题 + 3 道填空题 + 2 道在线 C17 编译判题编程题，全部通过即掌握本章系统工程实践。",
      "isExercise": true
    }
  ],
  "exercises": [
    {
      "id": "c-ch6-e1",
      "type": "chooser",
      "title": "判断是否被 snprintf 截断",
      "desc": "当调用 <code>int n = snprintf(buf, sizeof(buf), ...);</code> 后，如何准确判断输出被截断或出错？",
      "options": [
        "n == 0",
        "n < 0 || (size_t)n >= sizeof(buf)",
        "strlen(buf) == 0",
        "n == sizeof(buf) - 1"
      ],
      "answer": 1,
      "explanation": "snprintf 返回理论上需要写的字符数（不含末尾 NUL），大于等于 cap 即说明结尾 NUL 把第 cap-1 位之后挤掉了。"
    },
    {
      "id": "c-ch6-e2",
      "type": "chooser",
      "title": "重叠内存拷贝",
      "desc": "要把同一数组的前 5 个字节右移 2 位（<code>buf + 2</code> 到 <code>buf + 7</code>），应该调用？",
      "options": [
        "memcpy",
        "memmove",
        "strcpy",
        "strncat"
      ],
      "answer": 1,
      "explanation": "memmove 保证在源与目标区间重叠时仍给出正确结果，memcpy 遇到重叠属于未定义行为。"
    },
    {
      "id": "c-ch6-e3",
      "type": "chooser",
      "title": "用 printf 打印非 NUL 结尾的切片",
      "desc": "给出 <code>const char *p</code> 与长度 <code>size_t len</code>，如何在不拷贝追加 '\\0' 的情况下安全打印？",
      "options": [
        "printf(\"%s\", p)",
        "printf(\"%.*s\", (int)len, p)",
        "printf(\"%zu%s\", len, p)",
        "puts(p)"
      ],
      "answer": 1,
      "explanation": "%.*s 通过紧随的 int 精度参数限制最多输出的字符数，完美适配非 NUL 切片。"
    },
    {
      "id": "c-ch6-e4",
      "type": "chooser",
      "title": "strncpy 经典缺陷",
      "desc": "当源串长度大于等于缓冲长度 n 时，<code>strncpy(dst, src, n)</code> 会留下什么隐患？",
      "options": [
        "立即抛出异常",
        "目标缓冲区 dst 末尾没有 '\\0' 终止符",
        "只复制前 n/2 个字节",
        "把 src 清空"
      ],
      "answer": 1,
      "explanation": "strncpy 在源长 >= n 时不会自动追加 NUL，后续调用 strlen/printf %s 会越界扫描。"
    },
    {
      "id": "c-ch6-e5",
      "type": "fill",
      "title": "按精确长度比较两段内存",
      "desc": "在两个切片长度相等时比较内容字节是否一致。",
      "question": "bool eq = (a.len == b.len) && (___(a.ptr, b.ptr, a.len) == 0);",
      "blanks": [
        "memcmp"
      ],
      "explanation": "memcmp 按精确字节长度比较，适合任意二进制与 StrView。"
    },
    {
      "id": "c-ch6-e6",
      "type": "fill",
      "title": "防止 sizeof 对字符串字面量与指针混淆",
      "desc": "对常量字符指针 const char *s = \"hello\"; 求字符长度应调用？",
      "question": "size_t len = ___(s);",
      "blanks": [
        "strlen"
      ],
      "explanation": "sizeof(s) 求的是指针本身 8 字节，strlen(s) 才是字符串长度 5。"
    },
    {
      "id": "c-ch6-e7",
      "type": "fill",
      "title": "字符串切片打印精度占位符",
      "desc": "补全格式占位符以按动态长度 (int)sv.len 打印 sv.ptr。",
      "question": "printf(\"[___]\\n\", (int)sv.len, sv.ptr);",
      "blanks": [
        "%.*s"
      ],
      "explanation": "星号表示从可变参数表中读取精度上限。"
    },
    {
      "id": "c-ch6-c1",
      "type": "code",
      "title": "安全有界拷贝并探测截断",
      "desc": "实现 <code>bool copy_cstr(char *dst, size_t dst_cap, const char *src)</code>：若 <code>dst_cap == 0</code> 或 <code>src</code> 长度大于等于 <code>dst_cap</code> 返回 <code>false</code>（但在 <code>dst_cap &gt; 0</code> 时仍需截断写入安全 NUL 结尾串）；完整拷贝时返回 <code>true</code>。",
      "starterCode": "#include <stdbool.h>\n#include <stddef.h>\n\nbool copy_cstr(char *dst, size_t dst_cap, const char *src) {\n    (void)dst; (void)dst_cap; (void)src;\n    return false;\n}",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n#include <string.h>\n\nbool copy_cstr(char *dst, size_t dst_cap, const char *src) {\n    if (!dst || dst_cap == 0 || !src) return false;\n    size_t len = strlen(src);\n    if (len < dst_cap) {\n        memcpy(dst, src, len + 1);\n        return true;\n    }\n    memcpy(dst, src, dst_cap - 1);\n    dst[dst_cap - 1] = '\\0';\n    return false;\n}",
      "harness": "#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char b[5];\n    bool ok0 = copy_cstr(b, sizeof(b), \"abc\") && strcmp(b, \"abc\") == 0;\n    printf(\"%s:0:%s\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b);\n    bool ok1 = !copy_cstr(b, sizeof(b), \"abcdef\") && strcmp(b, \"abcd\") == 0;\n    printf(\"%s:1:%s\\n\", ok1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b);\n    bool ok2 = !copy_cstr(b, 0, \"a\");\n    printf(\"%s:2:%s\\n\", ok2 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", ok2 ? \"cap0-ok\" : \"bad|cap0\");\n    return 0;\n}",
      "testLabels": [
        "完整拷贝",
        "超长安全截断加 NUL",
        "dst_cap=0 防护"
      ],
      "explanation": "先算 strlen(src)，再分别调用 memcpy 并保证 NUL 封口，比 strncpy 更安全也更高效。"
    },
    {
      "id": "c-ch6-c2",
      "type": "code",
      "title": "非拥有 StrView 去除首尾空白",
      "desc": "已知 <code>typedef struct { const char *ptr; size_t len; } StrView;</code>，实现 <code>StrView sv_trim(StrView s)</code>，跳过首尾的空格 <code>' '</code> 与 <code>'\\t'</code> 返回新切片（零分配）。",
      "starterCode": "#include <stddef.h>\n\ntypedef struct {\n    const char *ptr;\n    size_t len;\n} StrView;\n\nStrView sv_trim(StrView s) {\n    return s;\n}",
      "solution": "#include <stddef.h>\n\ntypedef struct {\n    const char *ptr;\n    size_t len;\n} StrView;\n\nStrView sv_trim(StrView s) {\n    while (s.len > 0 && (s.ptr[0] == ' ' || s.ptr[0] == '\\t')) {\n        s.ptr++;\n        s.len--;\n    }\n    while (s.len > 0 && (s.ptr[s.len - 1] == ' ' || s.ptr[s.len - 1] == '\\t')) {\n        s.len--;\n    }\n    return s;\n}",
      "harness": "#include <stdio.h>\n#include <string.h>\nint main(void) {\n    const char *raw = \"  \\t hello  \";\n    StrView r0 = sv_trim((StrView){ raw, strlen(raw) });\n    int ok0 = (r0.len == 5 && memcmp(r0.ptr, \"hello\", 5) == 0);\n    printf(\"%s:0:%.*s\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", (int)r0.len, r0.ptr);\n    StrView r1 = sv_trim((StrView){ \"   \", 3 });\n    printf(\"%s:1:%zu\\n\", r1.len == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1.len);\n    return 0;\n}",
      "testLabels": [
        "去除首尾空白得 hello",
        "全空白归零"
      ],
      "explanation": "通过收缩指针起点与 len，全程只做只读偏移计算。"
    }
  ]
};
