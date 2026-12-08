window.COURSE_CHAPTER = {
  "lang": "c",
  "chapterKey": "c-ch3",
  "chapterNum": "第 3 章",
  "title": "指针算术、数组退化与 const/restrict 契约",
  "prev": {
    "dir": "ch2",
    "label": "第 2 章 · 控制流、作用域与可变参数"
  },
  "next": {
    "dir": "ch4",
    "label": "第 4 章 · 结构体、对齐与灵活数组"
  },
  "sections": [
    {
      "id": "ptr-decay",
      "title": "数组退化例外、指针算术与 const 读法",
      "lead": "从右向左读指针声明；牢记 sizeof(arr) 与 &arr 是数组不会退化的两大场合。",
      "blocks": [
        {
          "type": "stepAnim",
          "id": "c-ptr-anim",
          "title": "指针算术按 sizeof(*p) 缩放与尾后哨兵",
          "sub": "观察 int32_t 数组（每元素 4 字节）上 p + i 的真实地址偏移与合法尾后指针 end",
          "scenarios": [
            {
              "label": "遍历求和",
              "codeLines": [
                "int32_t a[3] = {10, 20, 30}; // base = 0x1000",
                "const int32_t *p = a;",
                "const int32_t *end = a + 3;  // 允许构造但不允许解引用",
                "int32_t sum = 0;",
                "while (p < end) { sum += *p; p++; }"
              ],
              "steps": [
                {
                  "hl": 1,
                  "desc": "栈上分配连续 12 字节（3 个 int32_t）。<code>sizeof(a) == 12</code>，此刻未发生退化。",
                  "states": [
                    {
                      "name": "数组 a",
                      "badge": "12B",
                      "value": "[10, 20, 30] @ 0x1000",
                      "status": "active"
                    },
                    {
                      "name": "p",
                      "badge": "未赋值",
                      "value": "-",
                      "status": "dim"
                    }
                  ]
                },
                {
                  "hl": 2,
                  "desc": "<code>a</code> 退化为 <code>&a[0]</code>，指向 <code>0x1000</code>；加上 <code>const</code> 禁止通过 <code>p</code> 修改数组。",
                  "states": [
                    {
                      "name": "p",
                      "badge": "const int32_t*",
                      "value": "0x1000 (*p = 10)",
                      "status": "active"
                    },
                    {
                      "name": "end",
                      "badge": "待定",
                      "value": "-",
                      "status": "dim"
                    }
                  ]
                },
                {
                  "hl": 3,
                  "desc": "<code>a + 3</code> 步进 <code>3 * 4 = 12B</code>，得到尾后哨兵 <code>0x100C</code>。C 标准允许比较该地址，但解引用属于 UB。",
                  "states": [
                    {
                      "name": "p",
                      "badge": "0x1000",
                      "value": "*p = 10",
                      "status": "active"
                    },
                    {
                      "name": "end",
                      "badge": "one-past-end",
                      "value": "0x100C (不可解引用)",
                      "status": "warn"
                    }
                  ]
                },
                {
                  "hl": 5,
                  "desc": "最后一次 <code>p++</code> 后 <code>p == end</code>（0x100C），循环安全停止，<code>sum = 60</code>。",
                  "states": [
                    {
                      "name": "p == end",
                      "badge": "0x100C",
                      "value": "终止，未越界读取",
                      "status": "ok"
                    },
                    {
                      "name": "sum",
                      "badge": "结果",
                      "value": "60",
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
          "name": "ch3_decay_const.c",
          "code": "#include <stddef.h>\n#include <stdint.h>\n#include <stdio.h>\n\nstatic int32_t sum_span(const int32_t *p, size_t n) {\n    const int32_t *end = p + n;\n    int32_t acc = 0;\n    while (p < end) acc += *p++;\n    return acc;\n}\n\nint main(void) {\n    int32_t arr[4] = {2, 4, 6, 8};\n    printf(\"sizeof(arr)=%zu count=%zu sum=%d\\n\",\n           sizeof(arr), sizeof(arr) / sizeof(arr[0]),\n           sum_span(arr, 4));\n    return 0;\n}",
          "expected": "sizeof(arr)=16 count=4 sum=20"
        }
      ]
    },
    {
      "id": "restrict-contract",
      "title": "restrict：告诉编译器指针互不重叠",
      "lead": "C17 独有的核心优化契约——向优化器承诺两条指针指向不相交的内存区域。",
      "blocks": [
        {
          "type": "p",
          "html": "标准库函数原型 <code>void *memcpy(void *restrict dst, const void *restrict src, size_t n)</code> 用 <code>restrict</code> 声明 <code>dst</code> 与 <code>src</code> 不得重叠。开启 <code>-O2</code> 时编译器可借此免除每次迭代后的重载，放心向量化。"
        },
        {
          "type": "code",
          "name": "ch3_restrict.c",
          "code": "#include <stddef.h>\n#include <stdio.h>\n\nstatic void scale_add(size_t n, double k,\n                      double * restrict dst,\n                      const double * restrict src) {\n    for (size_t i = 0; i < n; i++) {\n        dst[i] += k * src[i];\n    }\n}\n\nint main(void) {\n    double a[3] = {1.0, 2.0, 3.0};\n    double b[3] = {10.0, 20.0, 30.0};\n    scale_add(3, 0.5, a, b);\n    printf(\"%.1f %.1f %.1f\\n\", a[0], a[1], a[2]);\n    return 0;\n}",
          "expected": "6.0 12.0 18.0"
        }
      ]
    },
    {
      "id": "pitfalls",
      "title": "工程踩坑与避雷指南",
      "lead": "函数参数里的数组声明其实就是指针！传数组形参 sizeof 会立刻退化成指针大小。",
      "blocks": [
        {
          "type": "tip",
          "kind": "warn",
          "title": "参数写 int a[10] 的假象",
          "body": "<code>void f(int a[10])</code> 在 C 里等价于 <code>void f(int *a)</code>，函数内 <code>sizeof(a)</code> 返回 8（64位指针字节数）而不是 40！务必把长度 <code>size_t n</code> 显式作为第二个参数传入。"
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
      "id": "c-ch3-e1",
      "type": "chooser",
      "title": "从右向左读 const 修饰",
      "desc": "下面哪个声明表示「指向常量的指针」（指针自身可以改指，但不能通过它改目标值）？",
      "options": [
        "int * const p",
        "const int * p",
        "const int * const p",
        "int const * const p"
      ],
      "answer": 1,
      "explanation": "const 在 * 左边修饰的是目标 int，在 * 右边修饰的才是指针变量 p 自身。"
    },
    {
      "id": "c-ch3-e2",
      "type": "chooser",
      "title": "参数位置 sizeof 陷阱",
      "desc": "64 位机器上定义 <code>size_t f(int buf[100]) { return sizeof(buf); }</code>，调用 <code>f(arr)</code> 的返回值是？",
      "options": [
        "400",
        "100",
        "8",
        "4"
      ],
      "answer": 2,
      "explanation": "函数形参位置的数组会被编译器静默改写为指针 int *buf，因此 sizeof(buf) 为指针大小 8。"
    },
    {
      "id": "c-ch3-e3",
      "type": "chooser",
      "title": "指针差值合法前提",
      "desc": "两指针 <code>p - q</code> 仅在什么情况下在 C17 中具有确定语义？",
      "options": [
        "任意两个 malloc 返回的地址之间",
        "指向同一个数组（含尾后一位）的同一元素类型指针之间",
        "任意栈变量之间",
        "转成 void * 后相减"
      ],
      "answer": 1,
      "explanation": "只有同一数组对象（或该数组尾后一位）的两个指针才可安全做差值运算，结果类型为 ptrdiff_t。"
    },
    {
      "id": "c-ch3-e4",
      "type": "chooser",
      "title": "restrict 的语义约束",
      "desc": "若函数签名使用了 <code>restrict</code> 指针形参，却在调用时传入同一块重叠数组，后果是？",
      "options": [
        "运行期自动降级为安全模式",
        "编译器一定会报错拒绝编译",
        "违反契约，属于未定义行为",
        "只影响调试速度"
      ],
      "answer": 2,
      "explanation": "restrict 是调用者向编译器做的“不重叠”承诺，违约属于未定义行为。"
    },
    {
      "id": "c-ch3-e5",
      "type": "fill",
      "title": "不可变字符内容（只读视图）",
      "desc": "填补只读字符串指针形参修饰，禁止函数内修改字节内容。",
      "question": "size_t count_spaces(___ char *s);",
      "blanks": [
        "const"
      ],
      "explanation": "只读指针参数加 const 是 C 工程接口的基本纪律。"
    },
    {
      "id": "c-ch3-e6",
      "type": "fill",
      "title": "互不重叠数组承诺关键字",
      "desc": "补全以下向量点乘函数中的标准关键字以允许自动向量化。",
      "question": "void add_vec(size_t n, int * ___ out, const int * ___ a);",
      "blanks": [
        "restrict",
        "restrict"
      ],
      "explanation": "restrict 是 C99/C17 原生关键字。"
    },
    {
      "id": "c-ch3-e7",
      "type": "fill",
      "title": "计算静态数组元素个数",
      "desc": "在未退化的作用域内计算静态数组 elems 的元素个数。",
      "question": "size_t n = sizeof(elems) / sizeof(___);",
      "blanks": [
        "elems[0]",
        "*elems"
      ],
      "explanation": "sizeof(elems) / sizeof(elems[0]) 在元素类型修改后仍能保持正确。"
    },
    {
      "id": "c-ch3-c1",
      "type": "code",
      "title": "纯指针区间统计满足条件的元素",
      "desc": "使用指针哨兵遍历区间 <code>[begin, end)</code>，实现 <code>size_t count_gt(const int32_t *begin, const int32_t *end, int32_t thresh)</code>，统计严格大于 <code>thresh</code> 的元素个数。",
      "starterCode": "#include <stddef.h>\n#include <stdint.h>\n\nsize_t count_gt(const int32_t *begin, const int32_t *end, int32_t thresh) {\n    (void)begin; (void)end; (void)thresh;\n    return 0;\n}",
      "solution": "#include <stddef.h>\n#include <stdint.h>\n\nsize_t count_gt(const int32_t *begin, const int32_t *end, int32_t thresh) {\n    size_t cnt = 0;\n    for (const int32_t *p = begin; p < end; p++) {\n        if (*p > thresh) cnt++;\n    }\n    return cnt;\n}",
      "harness": "#include <stdbool.h>\n#include <stdio.h>\nint main(void) {\n    int32_t a[5] = {-2, 5, 10, 3, 12};\n    size_t r0 = count_gt(a, a + 5, 4);\n    printf(\"%s:0:%zu\\n\", r0 == 3 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r0);\n    size_t r1 = count_gt(a, a, 0);\n    printf(\"%s:1:%zu\\n\", r1 == 0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", r1);\n    return 0;\n}",
      "testLabels": [
        "区间 [a, a+5) > 4 共 3 个",
        "空区间 [a, a) 返回 0"
      ],
      "explanation": "采用半开区间 [begin, end) 可自然处理空区间且不越界解引用尾后指针。"
    },
    {
      "id": "c-ch3-c2",
      "type": "code",
      "title": "原地双指针区间反转",
      "desc": "实现 <code>void reverse_i32(int32_t *arr, size_t n)</code>，用前后两个指针原地反转长度为 <code>n</code> 的数组。",
      "starterCode": "#include <stddef.h>\n#include <stdint.h>\n\nvoid reverse_i32(int32_t *arr, size_t n) {\n    (void)arr; (void)n;\n}",
      "solution": "#include <stddef.h>\n#include <stdint.h>\n\nvoid reverse_i32(int32_t *arr, size_t n) {\n    if (n < 2) return;\n    int32_t *l = arr;\n    int32_t *r = arr + (n - 1);\n    while (l < r) {\n        int32_t tmp = *l;\n        *l++ = *r;\n        *r-- = tmp;\n    }\n}",
      "harness": "#include <stdbool.h>\n#include <stdio.h>\nint main(void) {\n    int32_t a[4] = {1, 2, 3, 4};\n    reverse_i32(a, 4);\n    bool ok0 = a[0] == 4 && a[1] == 3 && a[2] == 2 && a[3] == 1;\n    printf(\"%s:0:%d,%d,%d,%d\\n\", ok0 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", a[0], a[1], a[2], a[3]);\n    int32_t b[1] = {9};\n    reverse_i32(b, 0);\n    reverse_i32(b, 1);\n    printf(\"%s:1:%d\\n\", b[0] == 9 ? \"@@CASE_PASS\" : \"@@CASE_FAIL\", b[0]);\n    return 0;\n}",
      "testLabels": [
        "4 元素反转",
        "n=0/1 边界安全"
      ],
      "explanation": "注意 n==0 时若直接算 arr + n - 1 会构造出非法的数组前越界指针，必须提前 guard n < 2！"
    }
  ]
};
