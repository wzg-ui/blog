/* ============================================================
 * exercises.js  第8章 Python 面向对象程序设计 练习题
 * 类型：chooser（选择）/ fill（填空）/ code（编程，含 SVG 流程图）
 * ============================================================ */

/* ---------- SVG 流程图通用定义（箭头 marker） ---------- */
function defs(id) {
  return `<defs>
    <marker id="ar-${id}" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,6 L9,3 z" fill="#64748b"/>
    </marker>
  </defs>`;
}
/** 竖向箭头 */
function ar(id, x, y1, y2) {
  return `<path d="M${x},${y1} L${x},${y2}" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-${id})"/>`;
}
/** 开始/结束 椭圆 */
function oval(cx, cy, label, fill) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="62" ry="24" fill="${fill}"/>
    <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14">${label}</text>`;
}
/** 处理矩形 */
function proc(x, y, w, h, label) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#306898"/>
    <text x="${x + w/2}" y="${y + h/2 + 5}" text-anchor="middle" font-size="13">${label}</text>`;
}
/** 输入/输出 平行四边形 */
function io(x, y, w, h, label) {
  const sk = 18;
  return `<polygon points="${x+sk},${y} ${x+w},${y} ${x+w-sk},${y+h} ${x},${y+h}" fill="#f59e0b"/>
    <text x="${x + w/2}" y="${y + h/2 + 5}" text-anchor="middle" font-size="13">${label}</text>`;
}
/** 判断菱形 */
function dec(cx, cy, label) {
  return `<polygon points="${cx},${cy-40} ${cx+110},${cy} ${cx},${cy+40} ${cx-110},${cy}" fill="#7c3aed"/>
    <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13">${label}</text>`;
}

/* ============================================================
 * 编程题流程图（每题一个）
 * ============================================================ */

/* 图1：定义类并创建对象 */
const FLOW_P1 = {
  title: '流程图：定义 Student 类并逐行创建对象',
  viewBox: '0 0 560 560',
  maxWidth: 600,
  svg: `
    ${defs('p1')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p1', 280, 54, 84)}
    ${io(160, 84, 240, 44, '读入一行 姓名,年龄')}
    ${ar('p1', 280, 128, 168)}
    ${dec(280, 210, '还有数据?')}
    <text x="290" y="278" font-size="12" fill="#64748b">是</text>
    <text x="398" y="202" font-size="12" fill="#64748b">否</text>
    ${ar('p1', 280, 250, 286)}
    ${proc(140, 286, 280, 44, 'stu = Student(name, age)')}
    ${ar('p1', 280, 330, 360)}
    ${proc(160, 360, 240, 44, 'stu.info() 打印')}
    <path d="M160,382 L60,382 L60,148 L280,148" stroke="#64748b" stroke-width="2" fill="none"/>
    <path d="M390,210 L490,210 L490,430 L280,430" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p1)"/>
    ${ar('p1', 280, 430, 486)}
    ${oval(280, 510, '结束', '#dc2626')}
  `
};

/* 图2：类变量统计对象个数 */
const FLOW_P2 = {
  title: '流程图：用类变量统计创建了多少个对象',
  viewBox: '0 0 560 540',
  maxWidth: 600,
  svg: `
    ${defs('p2')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p2', 280, 54, 84)}
    ${proc(150, 84, 260, 44, 'count = 0（类变量）')}
    ${ar('p2', 280, 128, 158)}
    ${io(160, 158, 240, 44, '逐行读取 data.txt')}
    ${ar('p2', 280, 202, 232)}
    ${proc(140, 232, 280, 44, '创建 Student(name) 对象')}
    ${ar('p2', 280, 276, 306)}
    ${proc(150, 306, 260, 44, 'count += 1')}
    ${ar('p2', 280, 350, 386)}
    ${io(170, 386, 220, 44, '输出 count')}
    <path d="M410,328 L490,328 L490,215 L280,215" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p2', 280, 430, 460)}
    ${oval(280, 500, '结束', '#dc2626')}
  `
};

/* 图3：继承与方法重写 */
const FLOW_P3 = {
  title: '流程图：Animal 父类 + Dog / Cat 子类重写 speak()',
  viewBox: '0 0 560 590',
  maxWidth: 600,
  svg: `
    ${defs('p3')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p3', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入 类型,名字')}
    ${ar('p3', 280, 128, 168)}
    ${dec(280, 210, '类型 == "dog"?')}
    <text x="360" y="200" font-size="12" fill="#64748b">是</text>
    <text x="400" y="252" font-size="12" fill="#64748b">否</text>
    <path d="M170,210 L100,210 L100,300" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p3)"/>
    ${proc(20, 300, 160, 48, 'Dog(name).speak()')}
    ${ar('p3', 100, 348, 378)}
    ${io(20, 378, 160, 44, '输出 汪汪')}
    <path d="M390,210 L460,210 L460,300" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p3)"/>
    ${proc(380, 300, 160, 48, 'Cat(name).speak()')}
    ${ar('p3', 460, 348, 378)}
    ${io(380, 378, 160, 44, '输出 喵喵')}
    ${ar('p3', 100, 422, 470)}
    ${ar('p3', 460, 422, 470)}
    <path d="M100,470 L460,470" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p3', 280, 470, 516)}
    ${oval(280, 550, '结束', '#dc2626')}
  `
};

/* 图4：多态 */
const FLOW_P4 = {
  title: '流程图：多态 —— 同一函数处理不同图形对象',
  viewBox: '0 0 560 720',
  maxWidth: 600,
  svg: `
    ${defs('p4')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p4', 280, 54, 84)}
    ${io(150, 84, 260, 44, '读入一行')}
    ${ar('p4', 280, 128, 168)}
    ${dec(280, 210, '是 rect?')}
    <text x="352" y="200" font-size="12" fill="#64748b">是</text>
    <text x="392" y="252" font-size="12" fill="#64748b">否</text>
    <path d="M170,210 L100,210 L100,300" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p4)"/>
    ${proc(20, 300, 160, 48, 'Rectangle(w, h)')}
    <path d="M390,210 L460,210 L460,300" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p4)"/>
    ${proc(380, 300, 160, 48, 'Square(a)')}
    ${ar('p4', 100, 348, 390)}
    ${ar('p4', 460, 348, 390)}
    <path d="M100,390 L460,390" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p4', 280, 390, 416)}
    ${proc(140, 416, 280, 44, 'print_area(shape) 统一调用')}
    ${ar('p4', 280, 460, 490)}
    ${proc(150, 490, 260, 44, 'shape.area() 计算面积')}
    ${ar('p4', 280, 534, 564)}
    ${io(170, 564, 220, 44, '输出面积')}
    ${ar('p4', 280, 608, 638)}
    ${oval(280, 672, '结束', '#dc2626')}
  `
};

/* 图5：综合应用（封装 + 分支） */
const FLOW_P5 = {
  title: '流程图：银行账户 —— 存款 / 取款与私有属性',
  viewBox: '0 0 560 620',
  maxWidth: 600,
  svg: `
    ${defs('p5')}
    ${oval(280, 30, '开始', '#16a34a')}
    ${ar('p5', 280, 54, 84)}
    ${proc(140, 84, 280, 44, 'acc = BankAccount(1000)')}
    ${ar('p5', 280, 128, 158)}
    ${io(150, 158, 260, 44, '逐行读 操作,金额')}
    ${ar('p5', 280, 202, 232)}
    ${dec(280, 272, '操作 == "d"?')}
    <text x="360" y="262" font-size="12" fill="#64748b">是</text>
    <text x="400" y="314" font-size="12" fill="#64748b">否</text>
    <path d="M170,272 L120,272 L120,340" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p5)"/>
    ${proc(20, 340, 200, 48, 'deposit(金额) 存款')}
    <path d="M390,272 L440,272 L440,340" stroke="#64748b" stroke-width="2" fill="none" marker-end="url(#ar-p5)"/>
    ${proc(340, 340, 200, 48, 'withdraw(金额) 取款')}
    ${ar('p5', 120, 388, 440)}
    ${ar('p5', 440, 388, 440)}
    <path d="M120,440 L440,440" stroke="#64748b" stroke-width="2" fill="none"/>
    ${ar('p5', 280, 440, 468)}
    ${io(150, 468, 260, 44, '输出 get_balance()')}
    ${ar('p5', 280, 512, 542)}
    ${oval(280, 576, '结束', '#dc2626')}
  `
};

/* ============================================================
 * 练习题数据
 * ============================================================ */
window.EXERCISES = [
  /* ---------- 选择题 ---------- */
  {
    id: 'c1', type: 'chooser',
    title: '在 Python 中，定义一个类使用的关键字是？',
    desc: '回忆类的创建语法。',
    options: ['def', 'class', 'object', 'self'],
    answer: 1,
    explanation: '定义类用 <code>class 类名:</code>；<code>def</code> 用来定义函数/方法。'
  },
  {
    id: 'c2', type: 'chooser',
    title: '实例方法的第一个参数通常是？',
    desc: '它代表调用该方法的实例对象本身。',
    options: ['cls', 'self', 'this', 'object'],
    answer: 1,
    explanation: '实例方法第一个参数是 <code>self</code>（代表实例本身），调用时由解释器自动传入，不用手动写。'
  },
  {
    id: 'c3', type: 'chooser',
    title: '创建对象时会被自动调用的方法是？',
    desc: '它负责初始化对象的属性。',
    options: ['__del__', '__init__', '__str__', '__call__'],
    answer: 1,
    explanation: '<code>__init__</code> 是构造（初始化）方法，创建实例时自动调用；没定义时 Python 会提供默认的无参构造。'
  },
  {
    id: 'c4', type: 'chooser',
    title: '关于「类变量」，下列说法正确的是？',
    desc: '对比类变量与成员变量（实例属性）的归属。',
    options: ['每个实例对象各有一份', '属于类本身，被所有实例共享', '只能通过实例对象访问', '定义后不能修改'],
    answer: 1,
    explanation: '类变量在类内部、方法外部定义，<strong>属于类本身，被所有实例共享</strong>，通过类名或实例都能访问。'
  },
  {
    id: 'c5', type: 'chooser',
    title: '类方法（@classmethod）的第一个参数通常是？',
    desc: '它代表类本身。',
    options: ['self', 'cls', '没有参数', 'this'],
    answer: 1,
    explanation: '类方法第一个参数是 <code>cls</code>（代表类本身），通过它可访问和修改类属性。'
  },
  {
    id: 'c6', type: 'chooser',
    title: '静态方法（@staticmethod）最显著的特点是？',
    desc: '它既不依赖实例，也不依赖类。',
    options: ['第一个参数必须是 self', '第一个参数必须是 cls', '没有自动传入的 self 或 cls', '只能通过实例调用'],
    answer: 2,
    explanation: '静态方法没有默认的 <code>self</code> 或 <code>cls</code>，更像定义在类命名空间下的普通函数，通过类名或实例都能调用。'
  },
  {
    id: 'c7', type: 'chooser',
    title: '让 Dog 类单继承 Animal 类，正确的写法是？',
    desc: '把父类名放进子类名后面的括号里。',
    options: ['class Dog: Animal', 'class Dog(Animal):', 'class Dog extends Animal:', 'class Dog inherit Animal:'],
    answer: 1,
    explanation: '单继承语法：<code>class 子类(父类):</code>，即 <code>class Dog(Animal):</code>。'
  },
  {
    id: 'c8', type: 'chooser',
    title: '子类重写了父类的方法后，用子类对象调用该方法，执行的是？',
    desc: '这就是「方法重写」的效果。',
    options: ['父类的版本', '子类的版本', '父类和子类各执行一次', '直接报错'],
    answer: 1,
    explanation: '重写后，子类对象调用同名方法执行的是<strong>子类重写后的版本</strong>，这也是多态的基础。'
  },
  {
    id: 'c9', type: 'chooser',
    title: '对于以双下划线开头的属性 self.__balance，下列说法正确的是？',
    desc: '这与 Python 的名称改写机制有关。',
    options: ['真正无法从外部访问', '会被改名为 _类名__balance', '会被自动删除', '完全等价于 balance'],
    answer: 1,
    explanation: '双下划线属性触发<strong>名称改写</strong>：<code>self.__balance</code> 实际变成 <code>self._类名__balance</code>。它不是强制封锁，而是防止误用和子类命名冲突。'
  },

  /* ---------- 填空题 ---------- */
  {
    id: 'f1', type: 'fill',
    title: '定义一个类',
    desc: '在横线处填入关键字。',
    question: '___ Student:          # 定义一个名为 Student 的类\n    name = "Jack"',
    blanks: ['class'],
    explanation: '定义类用关键字 <code>class</code>，类名首字母一般大写。'
  },
  {
    id: 'f2', type: 'fill',
    title: '定义构造方法',
    desc: '创建对象时自动调用的初始化方法叫什么？',
    question: 'class Student:\n    def ___(self, name):\n        self.name = name',
    blanks: ['__init__'],
    explanation: '构造（初始化）方法是 <code>__init__</code>，注意前后各两个下划线。'
  },
  {
    id: 'f3', type: 'fill',
    title: '子类调用父类的构造方法',
    desc: '推荐用哪个函数来调用父类方法？',
    question: 'class Cat(Animal):\n    def __init__(self, name, color):\n        ___.__init__(name)      # 调用父类构造方法\n        self.color = color',
    blanks: ['super()'],
    explanation: '用 <code>super().__init__(...)</code> 调用父类构造方法，能确保父类属性被正确初始化。'
  },
  {
    id: 'f4', type: 'fill',
    title: '定义类方法的装饰器',
    desc: '第一个参数为 cls 的方法，需要用哪个装饰器？',
    question: 'class Student:\n    @___\n    def count(cls):\n        cls.num += 1',
    blanks: ['classmethod'],
    explanation: '类方法用 <code>@classmethod</code> 装饰，第一个参数是 <code>cls</code>。'
  },
  {
    id: 'f5', type: 'fill',
    title: '判断对象是否是某个类的实例',
    desc: '这个内置函数会连同子类一起判断。',
    question: 'd = Dog()\nprint(___(d, Animal))     # 子类对象也是父类的实例',
    blanks: ['isinstance'],
    explanation: '用内置函数 <code>isinstance(对象, 类)</code> 判断类型，它会连同子类一起认；判断类之间继承关系用 <code>issubclass()</code>。'
  },

  /* ---------- 编程题（含流程图） ---------- */
  {
    id: 'p1', type: 'code',
    title: '定义类并创建对象',
    desc: 'data.txt 每行是「姓名,年龄」。请定义 Student 类（构造方法接收 name、age 并存为实例属性，方法 info() 打印「姓名:xxx,年龄:yy」），然后逐行读取、创建对象并调用 info()。',
    starterCode:
`# data.txt 每行是 "姓名,年龄"
class Student:
    def __init__(self, name, age):
        self.name = name          # 实例属性
        self.age = age
    def info(self):
        print("姓名:{},年龄:{}".format(self.name, self.age))

with open('data.txt', encoding='utf-8') as f:
    for line in f:
        line = line.strip()
        if not line:
            continue
        name, age = line.split(',')
        stu = Student(name, age)   # 创建对象
        stu.info()                 # 调用方法`,
    flow: FLOW_P1,
    tests: [
      { files: { 'data.txt': '张三,20\n李四,22\n' }, expected: '姓名:张三,年龄:20\n姓名:李四,年龄:22' },
      { files: { 'data.txt': '王五,19\n' }, expected: '姓名:王五,年龄:19' }
    ]
  },
  {
    id: 'p2', type: 'code',
    title: '用类变量统计对象个数',
    desc: '为 Student 类增加一个类变量 count，每创建一个对象就加 1；再定义一个类方法 get_count() 返回它。读取 data.txt（每行一个名字），各创建一个对象，最后打印一共创建了多少个。',
    starterCode:
`# data.txt 每行是一个名字
class Student:
    count = 0                       # 类变量，所有实例共享

    def __init__(self, name):
        self.name = name            # 成员变量
        Student.count += 1          # 每创建一个对象，类变量 +1

    @classmethod
    def get_count(cls):             # 类方法
        return cls.count

with open('data.txt', encoding='utf-8') as f:
    for line in f:
        line = line.strip()
        if line:
            Student(line)           # 创建对象

print(Student.get_count())          # 输出对象总数`,
    flow: FLOW_P2,
    tests: [
      { files: { 'data.txt': '小明\n小红\n小刚\n' }, expected: '3' },
      { files: { 'data.txt': 'a\nb\nc\nd\ne\n' }, expected: '5' }
    ]
  },
  {
    id: 'p3', type: 'code',
    title: '继承与方法重写',
    desc: '定义父类 Animal（__init__ 保存 name，方法 speak() 打印「名字:...」）；定义子类 Dog(Animal) 重写 speak() 打印「名字:汪汪」，子类 Cat(Animal) 重写 speak() 打印「名字:喵喵」。读取 data.txt，每行是「类型,名字」（类型为 dog 或 cat），创建对应对象并调用 speak()。',
    starterCode:
`class Animal:
    def __init__(self, name):
        self.name = name
    def speak(self):
        print(self.name + ":...")

class Dog(Animal):
    def speak(self):                 # 重写父类方法
        print(self.name + ":汪汪")

class Cat(Animal):
    def speak(self):                 # 重写父类方法
        print(self.name + ":喵喵")

with open('data.txt', encoding='utf-8') as f:
    for line in f:
        line = line.strip()
        if not line:
            continue
        kind, name = line.split(',')
        if kind == 'dog':
            Dog(name).speak()
        else:
            Cat(name).speak()`,
    flow: FLOW_P3,
    tests: [
      { files: { 'data.txt': 'dog,旺财\ncat,咪咪\n' }, expected: '旺财:汪汪\n咪咪:喵喵' },
      { files: { 'data.txt': 'cat,小白\ndog,大黄\ncat,花卷\n' }, expected: '小白:喵喵\n大黄:汪汪\n花卷:喵喵' }
    ]
  },
  {
    id: 'p4', type: 'code',
    title: '多态：同一函数处理不同对象',
    desc: '定义父类 Shape（方法 area() 返回 0）；子类 Rectangle(Shape)（__init__ 接收 w、h，重写 area() 返回 w*h）；子类 Square(Rectangle)（__init__ 接收边长 a，用 super().__init__(a, a)）。再定义函数 print_area(shape) 打印 shape.area()。读取 data.txt，每行是「rect,宽,高」或「square,边长」，创建对象传给 print_area。',
    starterCode:
`class Shape:
    def area(self):
        return 0

class Rectangle(Shape):
    def __init__(self, w, h):
        self.w = w
        self.h = h
    def area(self):                  # 重写
        return self.w * self.h

class Square(Rectangle):
    def __init__(self, a):
        super().__init__(a, a)       # 正方形是特殊的长方形

def print_area(shape):               # 统一接口
    print(shape.area())

with open('data.txt', encoding='utf-8') as f:
    for line in f:
        line = line.strip()
        if not line:
            continue
        parts = line.split(',')
        if parts[0] == 'rect':
            print_area(Rectangle(int(parts[1]), int(parts[2])))
        else:
            print_area(Square(int(parts[1])))`,
    flow: FLOW_P4,
    tests: [
      { files: { 'data.txt': 'rect,3,4\nsquare,5\n' }, expected: '12\n25' },
      { files: { 'data.txt': 'square,2\nrect,10,10\nsquare,6\n' }, expected: '4\n100\n36' }
    ]
  },
  {
    id: 'p5', type: 'code',
    title: '综合：银行账户（封装）',
    desc: '定义 BankAccount 类：私有属性 __balance（初始余额）；deposit(amount) 存款；withdraw(amount) 取款（余额不足时打印「余额不足」且不扣款）；get_balance() 返回余额。初始余额 1000，读取 data.txt，每行是「d,金额」（存）或「w,金额」（取），依次操作，最后打印余额。',
    starterCode:
`class BankAccount:
    def __init__(self, balance):
        self.__balance = balance          # 私有属性（双下划线）

    def deposit(self, amount):            # 存款
        self.__balance += amount

    def withdraw(self, amount):           # 取款
        if amount <= self.__balance:
            self.__balance -= amount
        else:
            print("余额不足")

    def get_balance(self):                # 对外接口
        return self.__balance

acc = BankAccount(1000)
with open('data.txt', encoding='utf-8') as f:
    for line in f:
        line = line.strip()
        if not line:
            continue
        op, amt = line.split(',')
        amt = int(amt)
        if op == 'd':
            acc.deposit(amt)
        else:
            acc.withdraw(amt)

print(acc.get_balance())`,
    flow: FLOW_P5,
    tests: [
      { files: { 'data.txt': 'd,500\nw,200\n' }, expected: '1300' },
      { files: { 'data.txt': 'w,5000\n' }, expected: '余额不足\n1000' }
    ]
  }
];
