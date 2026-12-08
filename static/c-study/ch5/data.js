window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch5",
  "chapterNum": "第 5 章",
  "title": "堆分配、goto cleanup 与 Arena 模式",
  "prev": {
    "dir": "ch4",
    "label": "第 4 章 · 结构体与内存布局"
  },
  "next": {
    "dir": "ch6",
    "label": "第 6 章 · 字符串、内存操作与 BufView"
  },
  "sections": [
    {
      "id": "heap-discipline",
      "title": "堆分配铁律与 realloc 安全模板",
      "lead": "永远用 sizeof(*p) 而不是写死类型名，永远不要直接覆盖 realloc 的旧指针。",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "c-cleanup-anim",
          "title": "单出口 goto cleanup：逆序释放与 NULL 安全",
          "sub": "观察初始化 2 步后第 3 步失败时，如何沿唯一 cleanup 链安全收尾",
          "scenarios": [
            {
              "label": "中间步失败回滚",
              "codeLines": [
                "int rc = -1;",
                "uint8_t *a = malloc(64), *b = NULL;",
                "if (!a) goto cleanup;",
                "b = calloc(16, 4); if (!b) goto cleanup;",
                "/* 步骤 3 模拟失败: */ goto cleanup;",
                "cleanup:",
                "  free(b); // free(NULL) 是标准空操作",
                "  free(a);",
                "  return rc;"
              ],
              "steps": [
                {
                  "hl": 2,
                  "desc": "第一步在开头把后续资源变量 <code>b</code> 提前置 <code>NULL</code>，保证任意时刻跳到 cleanup 都不会释放野指针。",
                  "states": [
                    {
                      "name": "a",
                      "badge": "已分配",
                      "value": "0x2000 (64B)",
                      "status": "ok"
                    },
                    {
                      "name": "b",
                      "badge": "哨兵",
                      "value": "NULL",
                      "status": "active"
                    }
                  ]
                },
                {
                  "hl": 4,
                  "desc": "<code>calloc</code> 分配并清零。<code>b</code> 现在指向新堆块 <code>0x3000</code>。",
                  "states": [
                    {
                      "name": "a",
                      "badge": "0x2000",
                      "value": "有效",
                      "status": "ok"
                    },
                    {
                      "name": "b",
                      "badge": "0x3000",
                      "value": "64B zeroed",
                      "status": "ok"
                    }
                  ]
                },
                {
                  "hl": 5,
                  "desc": "模拟中途校验失败，直接 <code>goto cleanup</code>，无需到处复制粘贴 <code>free</code>。",
                  "states": [
                    {
                      "name": "rc",
                      "badge": "错误码",
                      "value": "-1",
                      "status": "warn"
                    },
                    {
                      "name": "跳转目标",
                      "badge": "cleanup",
                      "value": "统一释放",
                      "status": "active"
                    }
                  ]
                },
                {
                  "hl": 7,
                  "desc": "逆序释放 <code>free(b); free(a);</code>。C 标准 guarantees <code>free(NULL)</code> 完全合法无副作用。",
                  "states": [
                    {
                      "name": "b / a",
                      "badge": "已释放",
                      "value": "0 泄漏",
                      "status": "ok"
                    },
                    {
                      "name": "返回值",
                      "badge": "-1",
                      "value": "干净失败",
                      "status": "ok"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "code",
          "name": "ch5_realloc_safe.c",
          "code": "#include <stdint.h>\n#include <stdio.h>\n#include <stdlib.h>\n\nstatic int grow_buf(int32_t **ptr, size_t *cap, size_t new_cap) {\n    if (new_cap > SIZE_MAX / sizeof(**ptr)) return -1;\n    int32_t *tmp = realloc(*ptr, new_cap * sizeof(**ptr));\n    if (!tmp) return -1; // 原 *ptr 仍有效，未丢失！\n    *ptr = tmp;\n    *cap = new_cap;\n    return 0;\n}\n\nint main(void) {\n    size_t cap = 2;\n    int32_t *arr = calloc(cap, sizeof(*arr));\n    if (!arr) return 1;\n    arr[0] = 7; arr[1] = 11;\n    if (grow_buf(&arr, &cap, 4) == 0) {\n        arr[2] = 13; arr[3] = 17;\n        printf(\"cap=%zu vals=%d,%d,%d,%d\\n\", cap, arr[0], arr[1], arr[2], arr[3]);\n    }\n    free(arr);\n    return 0;\n}",
          "expected": "cap=4 vals=7,11,13,17"
        }
      ]
    },
    {
      "id": "arena-pattern",
      "title": "Arena（线性分配器）：批量分配，一次清空",
      "lead": "请求处理、语法解析或单帧渲染中成百上千次小对象分配，交给一个 Arena 统一回收。",
      "blocks": [
        {
          "type": "code",
          "name": "ch5_arena.c",
          "code": "#include <stddef.h>\n#include <stdint.h>\n#include <stdio.h>\n#include <string.h>\n\ntypedef struct {\n    uint8_t *base;\n    size_t cap;\n    size_t used;\n} Arena;\n\nstatic void *arena_alloc(Arena *a, size_t size, size_t align) {\n    size_t mask = align - 1;\n    size_t aligned = (a->used + mask) & ~mask;\n    if (aligned > a->cap || size > a->cap - aligned) return NULL;\n    void *p = a->base + aligned;\n    a->used = aligned + size;\n    return p;\n}\n\nint main(void) {\n    uint8_t backing[128];\n    Arena a = { .base = backing, .cap = sizeof(backing), .used = 0 };\n    char *s = arena_alloc(&a, 6, 1);\n    uint64_t *num = arena_alloc(&a, sizeof(*num), 8);\n    if (s && num) {\n        memcpy(s, \"arena\", 6);\n        *num = 2026ULL;\n        printf(\"s=%s num=%llu used=%zu\\n\", s, (unsigned long long)*num, a.used);\n    }\n    return 0;\n}",
          "expected": "s=arena num=2026 used=16"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "Use-After-Free、Double-Free 与 0 字节分配陷阱。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "三大内存灾难",
          "body": "① <code>p = realloc(p, n);</code> 失败返回 NULL 时把旧指针冲掉直接泄露；② <code>free(p)</code> 后未立即置 <code>p = NULL</code> 导致后续 Double-Free；③ 计算 <code>n * sizeof(*p)</code> 前不做乘法溢出检查（Integer Overflow to Heap Buffer Overflow）。"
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
      "id": "c-ch5-e1",
      "type": "chooser",
      "title": "realloc 正确接返回值方式",
      "desc": "调用 <code>realloc(p, new_sz)</code> 失败返回 <code>NULL</code> 时，原指针 <code>p</code> 指向的旧块会怎样？",
      "options": [
        "已被自动 free",
        "依然保持有效且未移动，必须用临时变量接返回值防止丢指针",
        "变成不可读状态",
        "长度自动归零"
      ],
      "answer": 1,
      "explanation": "realloc 失败不释放原内存；直接写 p = realloc(p, ...) 会覆盖掉唯一地址导致泄漏。"
    },
    {
      "id": "c-ch5-e2",
      "type": "chooser",
      "title": "malloc 与 calloc 的关键区别",
      "desc": "相比于 <code>malloc(n * sz)</code>，<code>calloc(n, sz)</code> 有哪两个重要特性？",
      "options": [
        "更快且在栈上分配",
        "会检查 n * sz 是否乘法溢出，并将分配的内存全字节清零",
        "不需要调用 free",
        "只用于浮点数"
      ],
      "answer": 1,
      "explanation": "calloc 负责安全计算总字节数并对整块内存清零。"
    },
    {
      "id": "c-ch5-e3",
      "type": "chooser",
      "title": "free(NULL) 的标准行为",
      "desc": "在 C17 标准库中，对一个值为 <code>NULL</code> 的指针调用 <code>free(NULL)</code> 会发生什么？",
      "options": [
        "触发段错误",
        "未定义行为",
        "标准保证什么也不做（安全无操作）",
        "触发 SIGABRT"
      ],
      "answer": 2,
      "explanation": "利用 free(NULL) 安全无操作特性，是编写单出口 goto cleanup 的基础。"
    },
    {
      "id": "c-ch5-e4",
      "type": "chooser",
      "title": "Arena 内存池适用场景",
      "desc": "为什么编译前端、HTTP 请求上下文广泛采用 Arena 分配器？",
      "options": [
        "可以随时单独释放中间任意对象",
        "将成百上千次分配合并为顺序指针碰撞，结束时 O(1) 一次性归零或释放",
        "内置垃圾回收",
        "无需对齐检查"
      ],
      "answer": 1,
      "explanation": "Arena 以放弃单对象单独释放为代价，换取极低分配延迟与零内存泄漏风险。"
    },
    {
      "id": "c-ch5-e5",
      "type": "fill",
      "title": "与变量类型绑定的安全分配写法",
      "desc": "用解引用目标表达式取代手写类型名。",
      "question": "struct Node *p = malloc(n * ___);",
      "blanks": [
        "sizeof(*p)"
      ],
      "explanation": "即使以后重构改变了 p 的类型，sizeof(*p) 依然准确。"
    },
    {
      "id": "c-ch5-e6",
      "type": "fill",
      "title": "2 的幂次向下/向上对齐公式",
      "desc": "align 为 2 的幂时，将 offset 向上对齐到 align 倍数的标准位运算是 (offset + mask) & ___。",
      "question": "size_t mask = align - 1;\nsize_t aligned = (offset + mask) & ___;",
      "blanks": [
        "~mask",
        "~(align - 1)"
      ],
      "explanation": "把低 log2(align) 位置零即得到不小于 offset 的最小对齐偏移。"
    },
    {
      "id": "c-ch5-e7",
      "type": "fill",
      "title": "分配前防止 size_t 乘法回绕",
      "desc": "判断 n * elem_sz 是否大于 SIZE_MAX 而不产生溢出。",
      "question": "if (elem_sz != 0 && n > ___ / elem_sz) return NULL;",
      "blanks": [
        "SIZE_MAX"
      ],
      "explanation": "用除法检测乘法上限是 C/C++ 防溢出标准做法。"
    },
    {
      "id": "c-ch5-c1",
      "type": "code",
      "title": "实现安全零拷贝扩容函数",
      "desc": "实现 <code>bool safe_realloc_u32(uint32_t **buf, size_t *cap, size_t new_cap)</code>：先检验 <code>new_cap &lt;= SIZE_MAX / sizeof(uint32_t)</code>；若 <code>realloc</code> 成功则更新 <code>*buf</code> 和 <code>*cap</code> 并返回 <code>true</code>，否则保留原指针不变返回 <code>false</code>。",
      "starterCode": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n#include <stdlib.h>\n\nbool safe_realloc_u32(uint32_t **buf, size_t *cap, size_t new_cap) {\n    (void)buf; (void)cap; (void)new_cap;\n    return false;\n}",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n#include <stdlib.h>\n\nbool safe_realloc_u32(uint32_t **buf, size_t *cap, size_t new_cap) {\n    if (!buf || !cap || new_cap == 0) return false;\n    if (new_cap > SIZE_MAX / sizeof(uint32_t)) return false;\n    uint32_t *next = realloc(*buf, new_cap * sizeof(uint32_t));\n    if (!next) return false;\n    *buf = next;\n    *cap = new_cap;\n    return true;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    size_t cap = 2;\n    uint32_t *p = calloc(cap, sizeof(uint32_t));\n    p[0] = 10; p[1] = 20;\n    bool ok0 = safe_realloc_u32(&p, &cap, 6) && cap == 6 && p[0] == 10 && p[1] == 20;\n    printf(\"%s:0:%zu,%u\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", cap, p[1]);\n    bool ok1 = !safe_realloc_u32(&p, &cap, SIZE_MAX) && cap == 6 && p != NULL;\n    printf(\"%s:1:%zu\\n\", ok1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", cap);\n    free(p);\n    return 0;\n}",
      "testLabels": [
        "正常扩容并保留旧数据",
        "超限保护不破坏原指针"
      ],
      "explanation": "SIZE_MAX / sizeof(uint32_t) 拦截溢出，tmp 变量保护原指针。"
    },
    {
      "id": "c-ch5-c2",
      "type": "code",
      "title": "在静态缓冲上实现对齐 Arena 分配器",
      "desc": "已知 <code>struct Arena { uint8_t *base; size_t cap; size_t used; };</code>，请实现 <code>void *arena_push(struct Arena *a, size_t size, size_t align)</code>：<code>align</code> 保证为 2 的幂，将 <code>used</code> 向上对齐后检查剩余空间，足够则前进并返回切片地址，否则返回 <code>NULL</code>。",
      "starterCode": "#include <stddef.h>\n#include <stdint.h>\n\nstruct Arena {\n    uint8_t *base;\n    size_t cap;\n    size_t used;\n};\n\nvoid *arena_push(struct Arena *a, size_t size, size_t align) {\n    (void)a; (void)size; (void)align;\n    return NULL;\n}",
      "solution": "#include <stddef.h>\n#include <stdint.h>\n\nstruct Arena {\n    uint8_t *base;\n    size_t cap;\n    size_t used;\n};\n\nvoid *arena_push(struct Arena *a, size_t size, size_t align) {\n    if (!a || align == 0 || (align & (align - 1)) != 0) return NULL;\n    size_t mask = align - 1;\n    if (a->used > SIZE_MAX - mask) return NULL;\n    size_t start = (a->used + mask) & ~mask;\n    if (start > a->cap || size > a->cap - start) return NULL;\n    void *ptr = a->base + start;\n    a->used = start + size;\n    return ptr;\n}",
      "harness": "#include <stdio.h>\nint main(void) {\n    uint8_t mem[32];\n    struct Arena a = { mem, sizeof(mem), 0 };\n    void *p0 = arena_push(&a, 3, 1);\n    void *p1 = arena_push(&a, 8, 8);\n    int ok0 = p0 == mem && p1 == mem + 8 && a.used == 16;\n    printf(\"%s:0:%zu\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", a.used);\n    void *p2 = arena_push(&a, 24, 8);\n    int ok1 = (p2 == NULL && a.used == 16);\n    printf(\"%s:1:%s\\n\", ok1 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", p2 ? \"non-null\" : \"NULL\");\n    return 0;\n}",
      "testLabels": [
        "1B+8B 对齐分配偏移正确",
        "空间不足安全返回 NULL 且不脏化 used"
      ],
      "explanation": "检查 align 为 2 的幂并用减法检测容量（start > cap || size > cap - start），彻底避免加法回绕。"
    }
  ]
};
