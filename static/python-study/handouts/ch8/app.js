/* ============================================================
 * app.js  第8章 Python 面向对象程序设计
 *   内容渲染 + 代码运行 + 交互演示 + 流程图 + 练习评分
 * 依赖：exercises.js (window.EXERCISES) + Pyodide (window.loadPyodide)
 * ============================================================ */
(function () {
  'use strict';

  /* =========================================================
   * 1. 工具函数
   * ========================================================= */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const stripFinalNewline = (s) => s.endsWith('\n') ? s.slice(0, -1) : s;

  /* =========================================================
   * 2. 课程内容数据
   *    覆盖原 PPT 第 8 章 35 页：面向对象概述 / 类与对象 /
   *    类的组成 / 继承与多态 / 综合应用
   * ========================================================= */
  const SECTIONS = [
    /* ============= 0. 本章导览 ============= */
    {
      id: 'intro',
      title: '本章导览',
      eyebrow: '第 8 章',
      lead: '前面的章节里，程序由「变量 + 函数」组成，数据和处理数据的代码是分开的。面向对象（OOP）换了一种思路：把「数据」和「操作数据的代码」打包成一个整体——对象。本章从类与对象的创建讲起，逐步深入到构造方法、三种方法、继承、重写与多态，最后用综合案例把知识串起来。',
      blocks: [
        { type: 'h2', text: '本章知识地图' },
        { type: 'cards', items: [
          { icon: '🧭', title: '面向对象编程概述', desc: '什么是面向对象，面向过程与面向对象的区别，三大特性：封装、继承、多态。' },
          { icon: '🏗', title: '类与对象的创建', desc: 'class 定义类，用类名() 创建对象；类是模板，对象是实例。' },
          { icon: '🧩', title: '类的组成', desc: '构造方法 __init__、self 参数、成员变量与类变量、实例方法 / 类方法 / 静态方法。' },
          { icon: '🧬', title: '继承与多态', desc: '单继承、方法重写、super()、多继承与查找顺序，以及多态的实现。' },
          { icon: '🚗', title: '综合应用', desc: '用「交通工具」案例演示父类与子类的协作，并理解私有属性与封装。' }
        ]},
        { type: 'h2', text: '本页包含的内容' },
        { type: 'ol', items: [
          '<strong>8.1 面向对象编程概述</strong>：三大特性',
          '<strong>8.2 类与对象的创建</strong>：class 语法 + 实例化',
          '<strong>8.3 类的组成</strong>：__init__ / self / 成员变量与类变量 / 三种方法',
          '<strong>8.4 类的继承</strong>：单继承 + 方法重写 + 多继承',
          '<strong>8.5 类的多态</strong>：同一接口，不同表现',
          '<strong>8.6 综合应用</strong>：交通工具案例 + 私有属性',
          '<strong>8.7 本章小结</strong> + <strong>练习题</strong>'
        ]}
      ]
    },

    /* ============= 1. 面向对象编程概述 ============= */
    {
      id: 'oop_overview',
      title: '8.1 面向对象编程概述',
      eyebrow: '第 8 章',
      lead: '面向对象程序设计（Object-Oriented Programming，OOP）按照人们认识客观世界的思维方式，采用基于对象的概念建立问题模型，分析、设计和实现软件。',
      blocks: [
        { type: 'h2', text: '8.1.1 从「面向过程」到「面向对象」' },
        { type: 'p', html: '写程序时，我们关心的无非是两件事：<strong>数据</strong>（描述状态）和<strong>操作</strong>（改变状态）。<strong>面向过程</strong>把数据和处理数据的函数<em>分开</em>写；<strong>面向对象</strong>则把两者<em>打包</em>进同一个对象，谁的数据谁负责处理。' },
        { type: 'table', head: ['对比维度', '面向过程', '面向对象'], rows: [
          ['组织方式', '以「函数」为中心', '以「对象」为中心'],
          ['数据与操作', '分离，函数到处操作全局数据', '封装在一起，对象管理自己的数据'],
          ['代码复用', '靠函数调用', '靠继承与组合'],
          ['扩展性', '改动容易牵一发而动全身', '通过继承/重写扩展，影响面小'],
          ['典型例子', 'C 语言', 'Python、Java、C++']
        ]},
        { type: 'tip', kind: 'info', title: '一句话理解', body: '面向过程像<strong>「做菜的步骤」</strong>（先切菜、再下锅、再调味）；面向对象像<strong>「厨房里的角色」</strong>（厨师有名字、有技能，锅碗瓢盆各有自己的属性和行为）。' },
        { type: 'h2', text: '8.1.2 面向对象的三大特性' },
        { type: 'cards', items: [
          { icon: '📦', title: '封装性', desc: '把数据和方法包在类里，实现模块化和信息隐藏。对外只暴露必要的接口，有利于程序的可移植性与安全性。' },
          { icon: '🧬', title: '继承性', desc: '定义对象之间的层次关系，下层对象继承上层对象的特性，实现程序代码重用，减少冗余。' },
          { icon: '🎭', title: '多态性', desc: '同一操作作用于不同类型的对象时，根据运行时的实例类型选择不同的处理方式，提高程序的灵活性。' }
        ]},
        { type: 'p', html: '本章后续内容正是围绕这三点展开：<strong>8.2–8.3</strong> 讲类与对象的创建和组成（对应<strong>封装</strong>），<strong>8.4</strong> 讲继承与重写（对应<strong>继承</strong>），<strong>8.5</strong> 讲多态。' },
        { type: 'tip', kind: 'success', title: '为什么 Python 里一切皆对象', body: '其实你早就在用面向对象了——<code>"abc".upper()</code> 里的字符串是对象，<code>[1,2].append(3)</code> 里的列表也是对象。本章只是教你自己<strong>定义</strong>对象类型。' }
      ]
    },

    /* ============= 2. 类与对象的创建 ============= */
    {
      id: 'class_object',
      title: '8.2 类与对象的创建',
      eyebrow: '第 8 章',
      lead: '面向对象的核心就是：类、对象。类用来描述具有相同属性和方法的对象的集合；对象是类的实例。',
      blocks: [
        { type: 'h2', text: '8.2.1 类与对象的关系' },
        { type: 'p', html: '<strong>类（class）</strong>：用来描述具有相同属性和方法的对象的集合，它定义该集合中每个对象所共有的属性和方法。<br><strong>对象（object）</strong>：是类的实例。类与对象的关系就是<strong>抽象与具体</strong>的关系。' },
        { type: 'table', head: ['概念', '类比', '例子'], rows: [
          ['类', '图纸 / 模具 / 菜单上的菜名', 'Student 学生类、Car 汽车类'],
          ['对象', '按图纸造出的产品 / 端上桌的菜', 'lucy、tom 两个具体学生'],
          ['属性', '产品上的零件', 'name、age、color'],
          ['方法', '产品能做的事', 'speak()、run()']
        ]},
        { type: 'h2', text: '8.2.2 类的创建' },
        { type: 'syntax', html:
          '<span class="kw">class</span> 类名：<br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;属性1 = 值1<br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;……<br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;属性n = 值n<br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;<span class="kw">def</span> 方法1(self): ……<br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;……<br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;<span class="kw">def</span> 方法m(self): ……' },
        { type: 'tip', kind: 'warn', title: '四点说明', body:
          '① <strong>属性</strong>：对应相应的变量；<br>' +
          '② <strong>方法</strong>：对应相应的函数；<br>' +
          '③ <strong>类体像定义函数一样，使用缩进</strong>；<br>' +
          '④ <strong>类名的首字母一般要大写</strong>（如 Student、Car），这是约定俗成的规范。' },
        { type: 'h2', text: '【例 8.1】定义第一个类' },
        { type: 'p', html: '下面定义一个 <code>Student</code> 类，包含两个类属性 <code>name</code>、<code>age</code> 和一个实例方法 <code>speak()</code>。点击「运行」看看效果：' },
        { type: 'code', name: 'ex8_1.py', stdCode:
`class Student:
    name = 'Jack'      # 定义属性（类属性）
    age = 18

    def speak(self):   # 定义方法，第一个参数必须是 self
        print('name: ' + self.name)
        print('age: ' + str(self.age))
`, expected: '' },
        { type: 'h2', text: '8.2.3 对象的创建与使用' },
        { type: 'p', html: '创建对象的语法：<code>对象名 = 类名(参数)</code>。创建出来的对象就可以用「<code>对象.属性</code>」「<code>对象.方法()</code>」来访问。' },
        { type: 'code', name: 'ex8_1_use.py', stdCode:
`class Student:
    name = 'Jack'
    age = 18
    def speak(self):
        print('name: ' + self.name)
        print('age: ' + str(self.age))

lucy = Student()      # 创建类 Student 的一个对象 lucy
lucy.speak()          # 对象调用方法
print('---')
tom = Student()       # 再创建一个对象 tom
tom.name = 'Tom'      # 修改 tom 自己的 name
tom.speak()           # lucy 不受影响
lucy.speak()`, expected: 'name: Jack\nage: 18\n---\nname: Tom\nage: 18\nname: Jack\nage: 18' },
        { type: 'tip', kind: 'info', title: '类是模板，对象是产品', body: '同一个类可以造出无数个对象，每个对象<strong>各自独立</strong>地保存自己的属性。上面的例子里改了 <code>tom.name</code>，<code>lucy</code> 完全不受影响。' },
        { type: 'widget', widget: 'instantiate', title: '交互演示：从「类」到「对象」', sub: '点按钮创建对象，试试修改某个对象的属性' },
        { type: 'h2', text: '8.2.4 属性与方法的访问' },
        { type: 'table', head: ['操作', '写法', '说明'], rows: [
          ['读取属性', 'obj.attr', '取出对象自己的属性值'],
          ['修改属性', 'obj.attr = 新值', '只改这个对象，不影响别的对象'],
          ['调用方法', 'obj.method()', '括号里不用传 self，解释器自动传入'],
          ['动态加属性', 'obj.newattr = 值', 'Python 允许给单个对象临时加属性（不推荐滥用）']
        ]}
      ]
    },

    /* ============= 3. 类的组成 ============= */
    {
      id: 'class_members',
      title: '8.3 类的组成',
      eyebrow: '第 8 章',
      lead: '一个类里可以放很多东西：构造方法 __init__、代表实例本身的 self、成员变量与类变量，以及实例方法 / 类方法 / 静态方法。把它们分清楚，是写好面向对象代码的关键。',
      blocks: [
        { type: 'h2', text: '8.3.1 构造方法 __init__' },
        { type: 'p', html: '在 Python 中，构造函数通过类中的一个特殊方法 <code>__init__</code> 来定义，它定义了对象在创建时的初始化行为，所以也称为<strong>初始化方法</strong>。创建类的新实例时<strong>自动调用</strong>，无需手动执行。根据是否需要外部传入参数，可分为两类：' },
        { type: 'table', head: ['类型', '特点', '适用场景'], rows: [
          ['有参构造', '创建对象时必须提供参数，按传入值动态设置初始状态', '属性值因对象而异，灵活性更高'],
          ['无参构造', '创建对象时不需要传参，通常为属性设置固定的默认值', '所有对象初始状态相同']
        ]},
        { type: 'tip', kind: 'info', title: '没写 __init__ 会怎样？', body: '如果类中没有定义 <code>__init__</code> 方法，Python 会<strong>自动提供一个默认的无参构造函数</strong>，所以你仍然可以 <code>obj = 类名()</code> 创建对象，只是不会做任何初始化。' },
        { type: 'h2', text: '8.3.2 self 参数' },
        { type: 'p', html: '<code>self</code> 表示<strong>类的实例对象本身</strong>，用于对对象自身的引用。它是所有<strong>实例方法的第一个参数</strong>，用于在方法内部访问和操作该实例的属性和方法。调用时 Python 解释器会自动传入这个参数，<strong>开发者无需手动提供</strong>。' },
        { type: 'code', name: 'self_demo.py', stdCode:
`class Student:
    def __init__(self, name, age):   # 构造方法，包含 self
        self.name = name             # 通过 self 访问属性
        self.age = age
    def speak(self):                 # 实例方法，包含 self
        print('name: ' + self.name)
        print('age: ' + str(self.age))

per = Student('Alice', 18)   # 自动调用 __init__，self 自动指向 per
per.speak()
# 其实等价于：Student.speak(per)  —— self 被自动填成 per
Student.speak(per)`, expected: 'name: Alice\nage: 18\nname: Alice\nage: 18' },
        { type: 'tip', kind: 'warn', title: 'self 不是关键字', body: '<code>self</code> 只是一个<strong>约定俗成的名字</strong>（你写成 <code>this</code> 也能跑，但没人这么写）。记住：<strong>第一个参数 = 实例本身</strong>，调用时不用传。' },
        { type: 'h2', text: '8.3.3 成员变量与类变量' },
        { type: 'p', html: '类中的变量分两种：' },
        { type: 'table', head: ['类型', '定义位置', '归属', '访问方式'], rows: [
          ['成员变量（实例属性）', '构造方法 __init__ 中，通过 self 引用', '每个实例对象独有', '只能通过实例对象访问'],
          ['类变量（类属性）', '类内部、方法外部直接定义', '属于类本身，被所有实例共享', '类名或实例对象都能访问']
        ]},
        { type: 'code', name: 'ex8_4.py', stdCode:
`class Animal:
    n = 0                      # n 为类变量（类属性），所有实例共享

    def __init__(self, name, color):
        self.name = name       # 成员变量（实例属性），每个对象独有
        self.color = color

    def show(self):
        print("名字:{},颜色:{},数:{}".format(self.name, self.color, Animal.n))

ani1 = Animal("fish", "white")
ani2 = Animal("bird", "green")
Animal.n = 2                   # 修改类属性（推荐通过类名修改）
ani1.show()
ani2.show()`, expected: '名字:fish,颜色:white,数:2\n名字:bird,颜色:green,数:2' },
        { type: 'tip', kind: 'danger', title: '避坑：可变类变量会被所有实例共享', body:
          '类变量是<strong>共享</strong>的。如果类变量是<strong>列表、字典这类可变对象</strong>，某个实例改了它，所有实例都会跟着变——这几乎总不是你想要的结果。' },
        { type: 'code', name: 'trap_shared.py', stdCode:
`class Dog:
    tricks = []                # 类属性（可变对象，所有实例共享！）
    def add_trick(self, t):
        self.tricks.append(t)

d1 = Dog()
d2 = Dog()
d1.add_trick("打滚")
d2.add_trick("接飞盘")
print(d1.tricks)   # 意外：d1 竟然也会"接飞盘"
print(d2.tricks)
# 正确做法：把可变属性放进 __init__ 里
class Dog2:
    def __init__(self):
        self.tricks = []       # 每个实例各自一份
d3 = Dog2(); d4 = Dog2()
d3.tricks.append("打滚")
d4.tricks.append("接飞盘")
print(d3.tricks)   # ['打滚']
print(d4.tricks)   # ['接飞盘']`, expected: "['打滚', '接飞盘']\n['打滚', '接飞盘']\n['打滚']\n['接飞盘']" },
        { type: 'h2', text: '8.3.4 实例方法、类方法与静态方法' },
        { type: 'p', html: '类里的方法按「绑定对象」分成三种。先看一张交互对比表，点击标签切换：' },
        { type: 'widget', widget: 'methods', title: '交互演示：三种方法对比', sub: '点击标签切换查看定义、参数与调用方式' },
        { type: 'h3', text: '1. 实例方法（最常用）' },
        { type: 'p', html: '与具体实例绑定，第一个参数必须是 <code>self</code>，代表调用该方法的实例对象本身，<strong>必须通过实例对象调用</strong>。' },
        { type: 'code', name: 'ex8_5.py', stdCode:
`class Student:
    def __init__(self, name):    # 构造方法也属于实例方法
        self.name = name
    def say(self):               # say 实例方法
        print(self.name + " 正在调用 say() 实例方法")

stud = Student("小明")
stud.say()      # 必须通过实例对象来调用`, expected: '小明 正在调用 say() 实例方法' },
        { type: 'h3', text: '2. 类方法 @classmethod' },
        { type: 'p', html: '与类本身绑定，用 <code>@classmethod</code> 装饰，第一个参数必须是 <code>cls</code>（代表类本身）。通过 <code>cls</code> 可以访问和修改类属性。可以<strong>通过类名直接调用，也可以通过实例调用</strong>。' },
        { type: 'code', name: 'ex8_6.py', stdCode:
`class Student:
    num = 0                    # 类属性
    def __init__(self, name):
        self.name = name

    @classmethod               # 类方法装饰器
    def class_method(cls):     # 第一个参数是 cls（类本身）
        cls.num += 1           # 通过 cls 访问并修改类属性
        print("类属性 num =", cls.num)

Student.class_method()         # 通过类名调用
Student.class_method()
s = Student("小红")
s.class_method()               # 通过实例调用也可以`, expected: '类属性 num = 1\n类属性 num = 2\n类属性 num = 3' },
        { type: 'h3', text: '3. 静态方法 @staticmethod' },
        { type: 'p', html: '既不依赖实例，也不依赖类本身，更像是定义在类命名空间下的一个<strong>普通函数</strong>。用 <code>@staticmethod</code> 装饰，<strong>没有默认的 self 或 cls 参数</strong>，调用时 Python 不会自动传递任何隐含参数。' },
        { type: 'code', name: 'ex8_7.py', stdCode:
`class MathOperations:
    @staticmethod
    def add(a, b):        # 静态方法：没有 self / cls
        return a + b      # 不访问任何类或实例属性

print(MathOperations.add(4, 5))   # 通过类名调用
m = MathOperations()
print(m.add(10, 20))              # 通过实例调用也可以`, expected: '9\n30' },
        { type: 'tip', kind: 'success', title: '怎么选？', body: '需要访问<strong>实例属性</strong> → 用<strong>实例方法</strong>；需要访问/修改<strong>类属性</strong>，或想写一个「备用构造器」→ 用<strong>类方法</strong>；逻辑上属于这个类、但<strong>既不用实例也不用类属性</strong>的工具函数 → 用<strong>静态方法</strong>（有助于代码组织和可读性）。' },
        { type: 'table', head: ['方法类型', '装饰器', '第一个参数', '调用方式', '能访问什么'], rows: [
          ['实例方法', '无', 'self', '实例.方法()', '实例属性 + 类属性'],
          ['类方法', '@classmethod', 'cls', '类.方法() 或 实例.方法()', '类属性（不能访问实例属性）'],
          ['静态方法', '@staticmethod', '无', '类.方法() 或 实例.方法()', '只能靠参数传入，两者都不自动访问']
        ]}
      ]
    },

    /* ============= 4. 类的继承 ============= */
    {
      id: 'inheritance',
      title: '8.4 类的继承',
      eyebrow: '第 8 章',
      lead: '继承是面向对象的核心特性之一：一个类（子类/派生类）可以继承另一个类（父类/基类/超类）的属性和方法，从而实现代码的重用和扩展。',
      blocks: [
        { type: 'h2', text: '8.4.1 什么是继承' },
        { type: 'p', html: '继承允许子类复用父类的属性和方法，并在此基础上<strong>新增</strong>或<strong>改写</strong>，极大地减少了代码冗余，提高了程序的可维护性和可扩展性。实现方式很简单：定义子类时，把父类名放进子类名后面的括号里。一个类可以继承一个或多个父类，分别对应<strong>单继承</strong>和<strong>多继承</strong>。' },
        { type: 'table', head: ['术语', '别名', '说明'], rows: [
          ['子类', '派生类 Derived', '继承别人的类，写子类名(父类名)'],
          ['父类', '基类 / 超类 Base / Super', '被继承的类'],
          ['单继承', '—', '只继承一个父类'],
          ['多继承', '—', '同时继承多个父类']
        ]},
        { type: 'h2', text: '8.4.2 单继承' },
        { type: 'syntax', html: '<span class="kw">class</span> SubClass(BaseClass):<br>&nbsp;&nbsp;&nbsp;&nbsp;<span class="cmt"># 类体定义部分</span>' },
        { type: 'p', html: '子类可以继承父类的<strong>公有属性和方法</strong>，同时可以定义新的属性和方法。' },
        { type: 'code', name: 'ex8_8.py', stdCode:
`# 父类
class Animal:
    def __init__(self, name):
        self.name = name
    def eat(self):
        print(self.name + " 在吃东西")

# 子类：Dog 单继承自 Animal
class Dog(Animal):
    def dark(self):          # 子类定义自己的方法
        print("汪汪叫")

dog1 = Dog("大花")
dog1.eat()       # 继承自父类的 eat 方法
dog1.dark()      # 子类自己的方法
print(dog1.name) # 继承自父类的 name 属性`, expected: '大花 在吃东西\n汪汪叫\n大花' },
        { type: 'tip', kind: 'info', title: '继承到了什么？', body: '<code>Dog</code> 类继承了 <code>Animal</code> 类，就自动拥有了 <code>Animal</code> 的 <code>__init__</code> 方法、<code>eat</code> 方法和 <code>name</code> 属性，不用重复写一遍。' },
        { type: 'widget', widget: 'inherit', title: '交互演示：继承关系', sub: '点击类名查看它继承了什么、拥有哪些方法' },
        { type: 'h2', text: '8.4.3 方法重写与 super()' },
        { type: 'p', html: '子类可以定义与父类<strong>同名</strong>的方法，从而覆盖父类的实现，这称为<strong>方法重写</strong>，是实现多态的关键。如果需要在子类中<strong>扩展</strong>而非完全替换父类方法，可以在子类方法中用 <code>super().method()</code> 先调用父类方法，再添加子类逻辑。' },
        { type: 'p', html: '当子类定义了 <code>__init__</code> 时，它会<strong>覆盖</strong>父类的 <code>__init__</code>。为了确保父类的属性被正确初始化，子类需要<strong>显式调用父类构造函数</strong>——推荐用 <code>super().__init__(...)</code>。' },
        { type: 'code', name: 'ex8_9.py', stdCode:
`class Animal:
    def __init__(self, name):
        self.name = name
    def eat(self):
        print("吃")

class Cat(Animal):
    def __init__(self, name, color):
        super().__init__(name)     # 调用父类的 __init__ 方法
        self.color = color         # 子类特有属性
    def eat(self):                 # 重写（覆盖）父类的 eat 方法
        print(self.name + " 猫吃鱼！")
    def dark(self):
        print("喵喵叫")

c = Cat("咪咪", "白色")
c.eat()                  # 调用的是重写后的 eat
c.dark()
print(c.name, c.color)   # name 来自父类初始化，color 来自子类`, expected: '咪咪 猫吃鱼！\n喵喵叫\n咪咪 白色' },
        { type: 'tip', kind: 'warn', title: '重写 vs 扩展', body: '想<strong>完全替换</strong>父类行为 → 直接定义同名方法；想<strong>在父类基础上补充</strong> → 用 <code>super().方法名()</code> 先调用父类版本。忘了 <code>super().__init__()</code> 会导致父类属性没被初始化，是新手高频错误。' },
        { type: 'h2', text: '8.4.4 多继承' },
        { type: 'syntax', html: '<span class="kw">class</span> SubClass(BaseClass1, BaseClass2, ...):<br>&nbsp;&nbsp;&nbsp;&nbsp;<span class="cmt"># 类体定义部分</span>' },
        { type: 'p', html: '多继承中子类调用特定父类的构造函数，要<strong>直接使用父类名</strong>：<code>Parent.__init__(self, ...)</code>。这种方式与继承无关，访问的是类的函数，<strong>没有自动传值的效果</strong>（所以要手动传 <code>self</code>）。' },
        { type: 'code', name: 'ex8_10.py', stdCode:
`class Human:
    def __init__(self, sex):
        self.sex = sex
    def p(self):
        print("这是 Human 的方法")

class Person:
    def __init__(self, name):
        self.name = name
    def p(self):
        print("这是 Person 的方法")
    def person(self):
        print("这是 Person 特有的方法")

# 多继承
class Student(Human, Person):
    def __init__(self, name, sex, age):
        # 调用某父类构造方法：父类名.__init__(self, ...)
        Human.__init__(self, sex)
        Person.__init__(self, name)
        self.age = age

stu = Student("Tom", "Male", 18)
print(stu.name, stu.sex, stu.age)
stu.p()        # Human 和 Person 都有 p()，取第一个父类 Human 的
stu.person()`, expected: 'Tom Male 18\n这是 Human 的方法\n这是 Person 特有的方法' },
        { type: 'h2', text: '8.4.5 属性和方法的查找顺序（MRO）' },
        { type: 'p', html: '当一个子类继承了多个父类，而多个父类又有同名方法时，Python 需要一套规则决定「先找谁」。这个顺序叫 <strong>方法解析顺序（MRO，Method Resolution Order）</strong>。' },
        { type: 'p', html: '在 Python 3 中，查找采用 <strong>C3 线性化</strong>算法，可以通俗地理解为「<strong>先近后远、先左后右</strong>」：先找子类自己，再按继承列表从左到右找直接父类，然后才继续向上找更远的祖先。这与旧式「深度优先」不同——<strong>不会一头扎进第一个父类的祖先，而是先把自己其余的直接父类看完</strong>。' },
        { type: 'code', name: 'mro_demo.py', stdCode:
`class D:
    def who(self): print("D")
class B(D): pass
class C(D): pass
class A(B, C): pass

print([c.__name__ for c in A.__mro__])   # 查看查找顺序
a = A()
a.who()   # A→B→C→D，B 里没有 who，就继续找 C，最后才到 D`, expected: "['A', 'B', 'C', 'D', 'object']\nD" },
        { type: 'tip', kind: 'info', title: '实用技巧', body: '用 <code>类名.__mro__</code> 或 <code>类名.mro()</code> 可以直接查看查找顺序。<code>object</code> 是所有类的最终祖先——Python 3 中所有类默认都继承 <code>object</code>（即新式类）。' }
      ]
    },

    /* ============= 5. 类的多态 ============= */
    {
      id: 'polymorphism',
      title: '8.5 类的多态',
      eyebrow: '第 8 章',
      lead: '多态性是面向对象编程的四大基本原则之一（与封装、继承、抽象并列）。它指同一种操作作用于不同类的对象时，可以产生不同的行为结果。',
      blocks: [
        { type: 'h2', text: '8.5.1 什么是多态' },
        { type: 'p', html: '多态允许程序通过<strong>统一的接口</strong>处理不同类型的对象，从而提高代码的灵活性、可扩展性和可维护性。<strong>继承父类并重写父类方法</strong>是最常见的多态实现方式：定义一个基类（父类）和多个子类，子类继承父类并重写父类的方法，从而实现不同的行为表现。' },
        { type: 'h2', text: '【例 8.11】多态示例' },
        { type: 'code', name: 'ex8_11.py', stdCode:
`class Animal(object):
    def eat(self):
        print('吃东西')

class Dog(Animal):
    def eat(self):
        """重写父类方法"""
        print('啃骨头')

class Cat(Animal):
    def eat(self):
        """重写父类方法"""
        print('吃小鱼')

# 定义一个统一的函数，接收任意 Animal 及其子类对象
def func(temp):
    temp.eat()

d = Dog()
c = Cat()
func(d)   # 传 Dog 对象 → 啃骨头
func(c)   # 传 Cat 对象 → 吃小鱼`, expected: '啃骨头\n吃小鱼' },
        { type: 'widget', widget: 'poly', title: '交互演示：多态', sub: '同一个函数 func(temp)，传入不同对象' },
        { type: 'tip', kind: 'success', title: '多态的本质', body: '变量 <code>temp</code> 在执行同一个 <code>eat()</code> 时，由于它实际指向<strong>不同的类实例对象</strong>，<code>temp.eat()</code> 调用的并不是同一个类中的 <code>eat()</code> 方法。同一个「动作」，不同对象有不同「表现」——这就是多态。' },
        { type: 'table', head: ['实现多态的前提', '说明'], rows: [
          ['有继承关系', '子类必须继承自同一个父类（如 Dog、Cat 都继承 Animal）'],
          ['有方法重写', '子类重写了父类的同名方法，各自实现不同的行为'],
          ['用统一接口调用', '调用方只认「父类接口」（如 temp.eat()），不关心具体是哪个子类']
        ]}
      ]
    },

    /* ============= 6. 综合应用 ============= */
    {
      id: 'application',
      title: '8.6 面向对象编程的综合应用',
      eyebrow: '第 8 章',
      lead: '把前面学的类、构造方法、继承、重写、私有属性综合起来，做一个「交通工具」的小例子。',
      blocks: [
        { type: 'h2', text: '【例 8.12】交通工具' },
        { type: 'p', html: '<strong>需求：</strong><br>' +
          '① 定义一个父类 <code>Vehicles</code>（交通工具）：属性 <code>brand</code>（商标）、<code>color</code>（颜色）；方法 <code>run</code>（行驶）、<code>showInfo</code>（显示信息），并编写构造方法初始化属性。<br>' +
          '② 定义子类 <code>Car</code>（小汽车）继承 <code>Vehicles</code>：增加 <code>seats</code>（座位）属性，增加方法 <code>showCar</code>，并编写构造方法。<br>' +
          '③ 定义子类 <code>Truck</code>（卡车）继承 <code>Vehicles</code>：增加 <code>load</code>（载重）属性，增加方法 <code>showTruck</code>，并编写构造方法。' },
        { type: 'code', name: 'ex8_12.py', stdCode:
`# 父类
class Vehicles:
    def __init__(self, brand, color):
        self.brand = brand
        self.color = color
    def run(self):
        print("我已经开动了")
    def showinfo(self):
        print(self.brand, self.color)

# 子类：小汽车
class Car(Vehicles):
    def __init__(self, brand, color, seats):
        super().__init__(brand, color)   # 调用父类构造函数
        self.__seats = seats             # 私有属性（双下划线开头）
    def showcar(self):
        self.showinfo()                  # 直接复用父类的方法
        print(self.__seats)

# 子类：卡车
class Truck(Vehicles):
    def __init__(self, brand, color, load):
        super().__init__(brand, color)   # 调用父类构造函数
        self.__load = load
    def showTruck(self):
        self.showinfo()
        print(self.__load)

# 创建对象测试
c = Car("雪佛兰", "黑色", 5)
c.run()
c.showcar()
t = Truck("东风", "红色", 500)
t.run()
t.showTruck()`, expected: '我已经开动了\n雪佛兰 黑色\n5\n我已经开动了\n东风 红色\n500' },
        { type: 'tip', kind: 'info', title: '本例的三大特性', body: '<strong>封装</strong>：<code>seats</code>、<code>load</code> 用双下划线设为私有，外部不能随意改；<strong>继承</strong>：<code>Car</code>、<code>Truck</code> 都继承 <code>Vehicles</code>，复用 <code>run</code> / <code>showinfo</code>；<strong>多态</strong>：不同的子类对「显示信息」有各自的扩展。' },
        { type: 'h2', text: '8.6.1 封装与私有属性' },
        { type: 'p', html: 'Python 没有严格的 private 关键字，但提供了<strong>命名约定</strong>来实现封装：' },
        { type: 'table', head: ['写法', '含义', '外部能直接访问吗'], rows: [
          ['name', '公有属性', '能'],
          ['_name', '单下划线：内部使用，约定「别碰」', '能（只是约定）'],
          ['__name', '双下划线：私有属性，触发名称改写', '不能（会被改名）'],
          ['__name__', '系统保留的特殊名字（如 __init__）', '不适用']
        ]},
        { type: 'p', html: '双下划线属性会被 Python <strong>名称改写（name mangling）</strong>：<code>self.__seats</code> 实际变成 <code>self._Car__seats</code>。所以外部用 <code>c.__seats</code> 会报 <code>AttributeError</code>，但用 <code>c._Car__seats</code> 仍能访问——它<strong>不是强制封锁，而是防止误用和子类命名冲突</strong>。' },
        { type: 'widget', widget: 'encapsulation', title: '交互演示：私有属性与名称改写', sub: '试试改类名和属性名，看它变成了什么' },
        { type: 'h2', text: '8.6.2 类型判断：isinstance 与 issubclass' },
        { type: 'p', html: '处理继承体系时，常需要判断「这个对象是不是某种类型」。用 <code>isinstance(对象, 类)</code> 判断实例，用 <code>issubclass(子类, 父类)</code> 判断类之间的继承关系。注意：<strong>子类对象也是父类的实例</strong>。' },
        { type: 'code', name: 'isinstance_demo.py', stdCode:
`class Animal: pass
class Dog(Animal): pass

d = Dog()
print(isinstance(d, Dog))       # 是 Dog 的实例
print(isinstance(d, Animal))    # 也是 Animal 的实例（继承关系）
print(isinstance(d, object))    # 一切皆对象
print(issubclass(Dog, Animal))  # Dog 是 Animal 的子类
print(type(d).__name__)         # 精确类型名`, expected: 'True\nTrue\nTrue\nTrue\nDog' },
        { type: 'tip', kind: 'success', title: '为什么推荐 isinstance 而不是 type', body: '<code>type(x) == Dog</code> 只认<strong>精确类型</strong>；而 <code>isinstance(x, Dog)</code> 会<strong>连同子类一起认</strong>，更符合多态的思想，也更健壮。' }
      ]
    },

    /* ============= 7. 小结 ============= */
    {
      id: 'summary',
      title: '8.7 本章小结',
      eyebrow: '第 8 章',
      lead: '回顾本章核心知识点，然后进入练习题。',
      blocks: [
        { type: 'h2', text: '本章要点' },
        { type: 'ul', items: [
          '<strong>面向对象三大特性</strong>：封装（模块化 + 信息隐藏）、继承（代码重用）、多态（统一接口，多种表现）。',
          '<strong>类与对象</strong>：<code>class 类名:</code> 定义类，<code>对象 = 类名(参数)</code> 创建实例；类是模板，对象是具体产品。',
          '<strong>构造方法 __init__</strong>：创建对象时自动调用，有参构造用于动态初始化；没写则用默认无参构造。',
          '<strong>self 参数</strong>：实例方法第一个参数，代表实例本身，调用时自动传入，无需手动写。',
          '<strong>成员变量 vs 类变量</strong>：成员变量在 <code>__init__</code> 中用 <code>self</code> 定义，每个实例独有；类变量在方法外定义，所有实例共享。',
          '<strong>三种方法</strong>：实例方法（self）、类方法（@classmethod + cls）、静态方法（@staticmethod，无默认参数）。',
          '<strong>继承</strong>：单继承 <code>class 子类(父类):</code>；方法重写覆盖父类同名方法；用 <code>super().__init__()</code> 调用父类构造；多继承用 <code>父类名.__init__(self, ...)</code>。',
          '<strong>MRO</strong>：Python 3 用 C3 线性化，<code>类名.__mro__</code> 可查看查找顺序，最终都到 <code>object</code>。',
          '<strong>多态</strong>：继承 + 重写 + 统一接口，同一函数处理不同对象产生不同行为。',
          '<strong>封装</strong>：<code>__name</code> 双下划线私有属性触发名称改写，配合方法对外提供访问接口。'
        ]},
        { type: 'tip', kind: 'success', title: '易错速记', body:
          '① 实例方法忘写 <code>self</code> → 调用时报参数错误；<br>' +
          '② 子类写了 <code>__init__</code> 却忘了 <code>super().__init__()</code> → 父类属性没初始化；<br>' +
          '③ 类变量用可变对象（列表/字典）→ 被所有实例共享，应放进 <code>__init__</code>；<br>' +
          '④ 多继承直接 <code>Parent.__init__(self, ...)</code> 时<strong>必须手动传 self</strong>；<br>' +
          '⑤ 私有属性 <code>__x</code> 外部访问要用改写后的 <code>_类名__x</code>（但不推荐依赖它）；<br>' +
          '⑥ 判断类型优先用 <code>isinstance</code> 而非 <code>type(...) ==</code>。' },
        { type: 'divider' }
      ]
    },

    /* ============= 8. 练习题 ============= */
    {
      id: 'exercises',
      isExercise: true,
      title: '练习题',
      eyebrow: '第 8 章',
      lead: '巩固本章知识：选择题考查概念，填空题考查语法，编程题在浏览器里真实运行 Python 并自动评分（每题配有解题流程图）。'
    }
  ];

  /* =========================================================
   * 3. Block 渲染器
   * ========================================================= */
  const renderers = {
    h2: (b) => `<h2 class="h2">${b.text}</h2>`,
    h3: (b) => `<h3 class="h3">${b.text}</h3>`,
    p: (b) => `<p>${b.html}</p>`,
    syntax: (b) => `<pre class="syntax">${b.html}</pre>`,
    tip: (b) => {
      const label = { info: '提示', warn: '注意', danger: '避坑', success: '建议' }[b.kind] || '提示';
      return `<div class="tip tip-${b.kind}">
        <div class="tip-title">${label}：${b.title || ''}</div>
        <div>${b.body}</div>
      </div>`;
    },
    cards: (b) => {
      const items = b.items.map(it => `
        <div class="card">
          <div class="card-icon">${it.icon || '◆'}</div>
          <div class="card-title">${it.title}</div>
          <div class="card-desc">${it.desc}</div>
        </div>`).join('');
      return `<div class="cards">${items}</div>`;
    },
    ul: (b) => `<ul>${b.items.map(i => `<li>${i}</li>`).join('')}</ul>`,
    ol: (b) => `<ol>${b.items.map(i => `<li>${i}</li>`).join('')}</ol>`,
    table: (b) => {
      const head = b.head.map(h => `<th>${h}</th>`).join('');
      const rows = b.rows.map(r =>
        `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    },
    code: (b) => renderCodeBlock(b),
    flow: (b) => renderFlow(b),
    widget: (b) => renderWidget(b),
    divider: () => `<hr style="border:none;border-top:1px dashed var(--border);margin:24px 0;">`
  };

  function renderBlocks(blocks) {
    return blocks.map(b => {
      const r = renderers[b.type];
      if (!r) return '';
      return r(b);
    }).join('');
  }

  /* =========================================================
   * 4. 代码块组件（可编辑、可运行）
   * ========================================================= */
  let codeBlockSeq = 0;
  function renderCodeBlock(b) {
    const id = `code-${++codeBlockSeq}`;
    const stdinAttr = (b.stdin != null) ? ` data-stdin="${esc(JSON.stringify(b.stdin))}"` : '';
    const rows = (b.stdCode.split('\n').length + 1);
    return `
      <div class="code-block" data-code-id="${id}"${stdinAttr}>
        <div class="code-head">
          <span class="code-name">${b.name || 'untitled.py'}</span>
          <div class="code-actions">
            <button class="btn btn-ghost btn-reset" title="恢复原始代码">↺ 重置</button>
            <button class="btn btn-primary btn-run" title="运行这段代码">▶ 运行</button>
          </div>
        </div>
        <textarea class="code-textarea" spellcheck="false" rows="${rows}">${esc(b.stdCode)}</textarea>
        <div class="code-output"></div>
        ${b.expected ? `<div class="expected"><strong>预期输出：</strong>${esc(b.expected)}</div>` : ''}
      </div>`;
  }

  /* =========================================================
   * 4b. 流程图组件（可折叠）
   * ========================================================= */
  let flowSeq = 0;
  function renderFlow(b) {
    const id = `flow-${++flowSeq}`;
    const collapsed = !!b.collapsed;
    return `
      <div class="flow-wrap${collapsed ? ' is-collapsed' : ''}" data-flow-id="${id}">
        <div class="flow-head" data-flow-toggle="${id}">
          <span class="flow-title">${b.title || '流程图'}</span>
          <span class="flow-toggle"><span class="flow-arrow">▼</span> 点击${collapsed ? '展开' : '收起'}</span>
        </div>
        <div class="flow-body">
          <svg class="flow-svg" viewBox="${b.viewBox || '0 0 560 400'}" width="100%" style="max-width:${b.maxWidth || 620}px;height:auto;display:block;margin:0 auto;">
            ${b.svg}
          </svg>
        </div>
        <div class="flow-legend">
          <span><i class="lg-start"></i>开始/结束</span>
          <span><i class="lg-proc"></i>处理步骤</span>
          <span><i class="lg-io"></i>输入/输出</span>
          <span><i class="lg-dec"></i>判断</span>
        </div>
      </div>`;
  }

  function attachFlowEvents(root) {
    $$('.flow-wrap', root).forEach(wrap => {
      const head = $('.flow-head', wrap);
      const toggle = $('.flow-toggle', wrap);
      if (!head || head.dataset.bound) return;
      head.dataset.bound = '1';
      head.addEventListener('click', () => {
        const collapsed = wrap.classList.toggle('is-collapsed');
        if (toggle) {
          toggle.innerHTML = `<span class="flow-arrow">▼</span> 点击${collapsed ? '展开' : '收起'}`;
        }
      });
    });
  }

  /* =========================================================
   * 5. 交互演示组件（WIDGETS）
   * ========================================================= */
  function renderWidget(b) {
    const w = WIDGETS[b.widget];
    if (!w) return '';
    return `
      <div class="widget" data-widget="${b.widget}">
        <div class="widget-head">
          <span class="widget-badge">交互演示</span>
          <span class="widget-title">${b.title || ''}</span>
          ${b.sub ? `<span class="widget-sub">${b.sub}</span>` : ''}
        </div>
        <div class="widget-body">${w.html(b)}</div>
      </div>`;
  }

  const WIDGETS = {
    /* --- 类与对象实例化 --- */
    instantiate: {
      html: () => `
        <div class="oop-inst">
          <div class="oop-blueprint">
            <div class="oop-col-title">类（模板 / 图纸）</div>
            <div class="oop-cls-box">
              <div class="oop-cls-name">Student</div>
              <div class="oop-cls-body">
                <span class="k">def</span> __init__(self, name, age):<br>
                &nbsp;&nbsp;&nbsp;&nbsp;self.name = name<br>
                &nbsp;&nbsp;&nbsp;&nbsp;self.age = age<br>
                <span class="k">def</span> speak(self): ...
              </div>
            </div>
          </div>
          <div class="oop-instances">
            <div class="oop-col-title">对象（实例）</div>
            <div class="oop-inst-list" data-inst-list>
              <div class="oop-inst-empty">还没有对象，点下面的按钮创建 →</div>
            </div>
          </div>
        </div>
        <div class="widget-ctrl">
          <button class="btn btn-primary" data-inst-add>＋ 创建对象 Student(...)</button>
          <button class="btn btn-ghost" data-inst-clear>清空</button>
        </div>
        <div class="widget-note">每点一次就按「图纸」造出一个新对象，它们<strong>各自独立</strong>地保存自己的属性。点某张卡片上的「改名」按钮，只会改那一个对象，其它对象不受影响。</div>`,
      init: (root) => {
        const list = root.querySelector('[data-inst-list]');
        const addBtn = root.querySelector('[data-inst-add]');
        const clearBtn = root.querySelector('[data-inst-clear]');
        const pool = ['Alice', 'Bob', 'Cindy', 'David', 'Eve', 'Frank', 'Grace', 'Henry'];
        let insts = [];
        let seq = 0;
        function draw() {
          if (!insts.length) {
            list.innerHTML = '<div class="oop-inst-empty">还没有对象，点下面的按钮创建 →</div>';
            return;
          }
          list.innerHTML = insts.map((o, i) => `
            <div class="oop-inst-card">
              <span class="id">${o.var}</span> = Student(name=<b>'${o.name}'</b>, age=<b>${o.age}</b>)<br>
              <span class="attr">${o.var}.name = '${o.name}' &nbsp; ${o.var}.age = ${o.age}</span><br>
              <button class="btn btn-ghost" style="margin-top:6px;padding:2px 9px;font-size:11.5px;" data-rename="${i}">改 ${o.var}.name</button>
            </div>`).join('');
        }
        addBtn.addEventListener('click', () => {
          seq += 1;
          insts.push({
            var: 's' + seq,
            name: pool[(seq - 1) % pool.length],
            age: 17 + (seq % 5)
          });
          draw();
        });
        clearBtn.addEventListener('click', () => { insts = []; seq = 0; draw(); });
        list.addEventListener('click', (ev) => {
          const btn = ev.target.closest('[data-rename]');
          if (!btn) return;
          const i = parseInt(btn.dataset.rename);
          const o = insts[i];
          const next = pool[(pool.indexOf(o.name) + 1) % pool.length];
          o.name = next;
          draw();
        });
        draw();
      }
    },

    /* --- 三种方法对比 --- */
    methods: {
      html: () => {
        const panels = [
          {
            label: '实例方法',
            body: `
              <table><thead><tr><th>项目</th><th>说明</th></tr></thead><tbody>
                <tr><td>装饰器</td><td>无</td></tr>
                <tr><td>第一个参数</td><td><code>self</code>（实例本身）</td></tr>
                <tr><td>调用方式</td><td><strong>必须</strong>通过实例对象：<code>obj.method()</code></td></tr>
                <tr><td>能访问</td><td>实例属性 + 类属性</td></tr>
              </tbody></table>
              <pre class="syntax">class Student:
    def __init__(self, name):
        self.name = name
    def say(self):               <span class="cmt"># 实例方法</span>
        print(self.name + " 在说话")

s = Student("小明")
s.say()</pre>`
          },
          {
            label: '类方法 @classmethod',
            body: `
              <table><thead><tr><th>项目</th><th>说明</th></tr></thead><tbody>
                <tr><td>装饰器</td><td><code>@classmethod</code></td></tr>
                <tr><td>第一个参数</td><td><code>cls</code>（类本身）</td></tr>
                <tr><td>调用方式</td><td>类名或实例都行：<code>类.method()</code></td></tr>
                <tr><td>能访问</td><td>类属性（不能访问实例属性）</td></tr>
              </tbody></table>
              <pre class="syntax">class Student:
    num = 0
    @classmethod
    def count(cls):              <span class="cmt"># 类方法</span>
        cls.num += 1
        print(cls.num)

Student.count()   <span class="cmt"># 类名调用</span></pre>`
          },
          {
            label: '静态方法 @staticmethod',
            body: `
              <table><thead><tr><th>项目</th><th>说明</th></tr></thead><tbody>
                <tr><td>装饰器</td><td><code>@staticmethod</code></td></tr>
                <tr><td>第一个参数</td><td>无（没有 self / cls）</td></tr>
                <tr><td>调用方式</td><td>类名或实例都行：<code>类.method()</code></td></tr>
                <tr><td>能访问</td><td>两者都不自动访问，只能靠参数传入</td></tr>
              </tbody></table>
              <pre class="syntax">class MathOps:
    @staticmethod
    def add(a, b):               <span class="cmt"># 静态方法</span>
        return a + b

print(MathOps.add(4, 5))</pre>`
          }
        ];
        return `
          <div class="oop-tabs">
            ${panels.map((p, i) => `<button class="oop-tab${i === 0 ? ' is-active' : ''}" data-tab="${i}">${p.label}</button>`).join('')}
          </div>
          ${panels.map((p, i) => `<div class="oop-tab-panel${i === 0 ? ' is-active' : ''}" data-panel="${i}">${p.body}</div>`).join('')}
          <div class="widget-note">一句话记：<strong>要实例用实例方法，要类用类方法，都不要用静态方法</strong>。三者在「能访问什么」上差别最大。</div>`;
      },
      init: (root) => {
        const tabs = root.querySelectorAll('.oop-tab');
        const panels = root.querySelectorAll('.oop-tab-panel');
        tabs.forEach(t => t.addEventListener('click', () => {
          const i = t.dataset.tab;
          tabs.forEach(x => x.classList.toggle('is-active', x === t));
          panels.forEach(p => p.classList.toggle('is-active', p.dataset.panel === i));
        }));
      }
    },

    /* --- 继承关系可视化 --- */
    inherit: {
      html: () => `
        <div class="oop-chain">
          <div class="oop-node is-hi" data-node="Animal">Animal（父类）</div>
          <div class="oop-arrow-down">↓ 继承</div>
          <div style="display:flex;gap:40px;align-items:center;">
            <div class="oop-node is-child" data-node="Dog">Dog（子类）</div>
            <div class="oop-node is-child" data-node="Cat">Cat（子类）</div>
          </div>
        </div>
        <div class="oop-mro" data-inherit-desc></div>
        <div class="widget-note">Dog 和 Cat 都继承自 Animal，于是<strong>自动拥有</strong>父类的 <code>__init__</code>、<code>eat</code> 和 <code>name</code>；它们又各自<strong>新增</strong>或<strong>重写</strong>了自己的方法。点击类名看详情。</div>`,
      init: (root) => {
        const desc = root.querySelector('[data-inherit-desc]');
        const info = {
          Animal: {
            hi: 'Animal（父类 / 基类）',
            text: '定义：<br>&nbsp;&nbsp;<b>def __init__(self, name)</b> → 保存 name<br>&nbsp;&nbsp;<b>def eat(self)</b> → 打印「吃东西」<br>它是整个继承体系的根，被 Dog、Cat 复用。'
          },
          Dog: {
            hi: 'Dog（子类，继承 Animal）',
            text: '继承自：<b>Animal</b>，自动拥有 __init__ / eat / name。<br>自己新增：<b>def dark(self)</b> → 打印「汪汪叫」。<br>MRO：<b>Dog → Animal → object</b>'
          },
          Cat: {
            hi: 'Cat（子类，继承 Animal）',
            text: '继承自：<b>Animal</b>。<br>自己新增：<b>def dark(self)</b> → 打印「喵喵叫」。<br>还可<strong>重写</strong> eat() 变成「猫吃鱼」，这就是多态的基础。<br>MRO：<b>Cat → Animal → object</b>'
          }
        };
        function show(key) {
          const d = info[key];
          desc.innerHTML = `<b>${d.hi}</b><br>${d.text}`;
        }
        root.querySelectorAll('.oop-node').forEach(n => {
          n.addEventListener('click', () => {
            root.querySelectorAll('.oop-node').forEach(x => x.classList.remove('is-hi'));
            n.classList.add('is-hi');
            show(n.dataset.node);
          });
        });
        show('Animal');
      }
    },

    /* --- 多态演示 --- */
    poly: {
      html: () => `
        <div class="oop-poly-objs">
          <button class="oop-obj-btn is-active" data-obj="0">
            <span class="em">🐶</span><span class="nm">Dog 对象 d</span><span class="pa">Dog()</span>
          </button>
          <button class="oop-obj-btn" data-obj="1">
            <span class="em">🐱</span><span class="nm">Cat 对象 c</span><span class="pa">Cat()</span>
          </button>
        </div>
        <pre class="syntax" style="margin-top:0;">def func(temp):      <span class="cmt"># 同一个函数</span>
    temp.eat()       <span class="cmt"># 调用同一个方法名</span></pre>
        <div class="oop-poly-out" data-poly-out></div>
        <div class="widget-note">选一个对象，就相当于把它传进 <code>func(temp)</code>。<strong>同一个函数、同一行 <code>temp.eat()</code></strong>，因为传入的对象不同，输出也不同——这就是多态。</div>`,
      init: (root) => {
        const out = root.querySelector('[data-poly-out]');
        const objs = [
          { name: 'd', cls: 'Dog', res: '啃骨头' },
          { name: 'c', cls: 'Cat', res: '吃小鱼' }
        ];
        function run(i) {
          const o = objs[i];
          out.innerHTML =
            `<span class="prompt">>>> </span>func(${o.name})   <span class="prompt"># ${o.name} 是 ${o.cls} 的对象</span>\n` +
            `<span class="prompt"># 实际执行 ${o.name}.eat()</span>\n` +
            `<span class="res">${o.res}</span>`;
        }
        root.querySelectorAll('.oop-obj-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            root.querySelectorAll('.oop-obj-btn').forEach(b => b.classList.remove('is-active'));
            btn.classList.add('is-active');
            run(parseInt(btn.dataset.obj));
          });
        });
        run(0);
      }
    },

    /* --- 私有属性与名称改写 --- */
    encapsulation: {
      html: () => `
        <div class="oop-enc-cards">
          <div class="oop-enc-card ok">
            <h4>✅ 推荐：通过方法访问</h4>
            <code>c.showcar()</code> 内部使用 <code>self.__seats</code>，正常输出座位数。
          </div>
          <div class="oop-enc-card no">
            <h4>❌ 外部直接访问会报错</h4>
            <code>c.__seats</code> → <code>AttributeError: 'Car' object has no attribute '__seats'</code>
          </div>
        </div>
        <div class="widget-ctrl" style="margin-top:14px;">
          <span style="font-size:13px;color:var(--text-soft);">名称改写演示：类名</span>
          <input class="fill-input" data-enc-cls value="Car" style="min-width:90px;">
          <span style="font-size:13px;color:var(--text-soft);">属性名</span>
          <input class="fill-input" data-enc-attr value="__seats" style="min-width:110px;">
          <span style="font-size:13px;color:var(--text-soft);">→</span>
          <code data-enc-out style="font-family:var(--font-mono);font-size:13.5px;background:var(--py-yellow-soft);padding:4px 10px;border-radius:6px;color:#6b4e00;"></code>
        </div>
        <div class="widget-note">双下划线属性 <code>__seats</code> 会被改写成 <code>_Car__seats</code>（<strong>_类名 + 原属性名</strong>）。所以它<strong>不是真正锁死</strong>，只是让人不容易误碰，也能避免子类同名冲突。</div>`,
      init: (root) => {
        const clsIn = root.querySelector('[data-enc-cls]');
        const attrIn = root.querySelector('[data-enc-attr]');
        const out = root.querySelector('[data-enc-out]');
        function update() {
          let cls = (clsIn.value || 'Car').trim();
          let attr = (attrIn.value || '__seats').trim();
          if (!attr.startsWith('__')) {
            out.textContent = attr + '（不是双下划线，不会改写）';
            return;
          }
          const stripped = attr.replace(/^_+/, '');
          out.textContent = '_' + cls + '__' + stripped;
        }
        clsIn.addEventListener('input', update);
        attrIn.addEventListener('input', update);
        update();
      }
    }
  };

  function attachWidgetEvents(root) {
    $$('.widget', root).forEach(w => {
      const key = w.dataset.widget;
      const def = WIDGETS[key];
      if (!def || !def.init) return;
      if (w.dataset.bound) return;
      w.dataset.bound = '1';
      def.init(w.querySelector('.widget-body') || w);
    });
  }

  /* =========================================================
   * 6. 练习题渲染
   * ========================================================= */
  function renderExercises() {
    const ex = window.EXERCISES || [];
    let html = '';
    const counts = { chooser: 0, fill: 0, code: 0 };
    ex.forEach(e => { if (counts[e.type] !== undefined) counts[e.type]++; });

    html += `<div class="tip tip-info">
      <div class="tip-title">练习题说明</div>
      <div>本节共 <b>${ex.length}</b> 道题（选择 ${counts.chooser}、填空 ${counts.fill}、编程 ${counts.code}）。
      提交后会立即显示对错与解析。<b>编程题</b>由浏览器内置的 Python 解释器（Pyodide）自动运行你的代码并比对输出，
      并且<b>每题都配有解题流程图</b>，点击标题栏可展开/收起。</div>
    </div>`;

    ex.forEach((e, idx) => {
      const num = idx + 1;
      const tagClass = { chooser: 'tag-chooser', fill: 'tag-fill', code: 'tag-code' }[e.type];
      const tagName  = { chooser: '选择', fill: '填空', code: '编程' }[e.type];
      let body = '';
      if (e.type === 'chooser') {
        body = `<div class="exercise-options">
          ${e.options.map((opt, i) => `
            <label class="opt">
              <input type="radio" name="${e.id}" value="${i}">
              <span>${String.fromCharCode(65 + i)}. ${opt}</span>
            </label>`).join('')}
        </div>`;
      } else if (e.type === 'fill') {
        const parts = e.question.split('___');
        let questionHtml = '';
        for (let i = 0; i < parts.length; i++) {
          questionHtml += `<code>${esc(parts[i])}</code>`;
          if (i < parts.length - 1) {
            questionHtml += `<input class="fill-input" data-fill="${i}" placeholder="填空 ${i+1}" size="10">`;
          }
        }
        body = `<div class="exercise-fill" style="margin:8px 0;">
          <pre style="background:var(--code-bg);border:1px solid var(--border);border-radius:6px;padding:10px 12px;font-size:13px;line-height:1.7;white-space:pre-wrap;">${questionHtml}</pre>
        </div>`;
      } else if (e.type === 'code') {
        const flowHtml = e.flow ? renderFlow({
          title: e.flow.title || '解题思路流程图',
          svg: e.flow.svg,
          viewBox: e.flow.viewBox,
          maxWidth: e.flow.maxWidth,
          collapsed: e.flow.collapsed === true
        }) : '';
        body = `
          ${flowHtml}
          <div class="exercise-code">
            <textarea class="code-textarea" data-code-input="${e.id}" spellcheck="false" rows="10">${esc(e.starterCode)}</textarea>
            <div class="code-output" data-code-output="${e.id}"></div>
          </div>`;
      }
      const actions = e.type === 'code'
        ? `<button class="btn btn-success btn-ex-run" data-ex="${e.id}">▶ 运行测试</button>
           <button class="btn btn-ghost btn-ex-reset" data-ex="${e.id}">↺ 重置代码</button>`
        : `<button class="btn btn-primary btn-ex-check" data-ex="${e.id}">提交答案</button>
           <button class="btn btn-ghost btn-ex-reset" data-ex="${e.id}">↺ 重做</button>`;
      html += `
        <div class="exercise" data-ex="${e.id}">
          <div class="exercise-head">
            <span class="exercise-tag ${tagClass}">${tagName}</span>
            <span class="exercise-num">第 ${num} / ${ex.length} 题</span>
            <span class="exercise-title">${e.title}</span>
          </div>
          <div class="exercise-desc">${e.desc}</div>
          ${body}
          <div class="exercise-actions">
            ${actions}
            <span class="exercise-state" style="margin-left:auto;font-size:12.5px;color:var(--text-muted);"></span>
          </div>
          <div class="feedback" data-feedback="${e.id}"></div>
        </div>`;
    });

    html += `<div class="exercise-nav">
      <span>完成情况将自动保存在浏览器中（localStorage）</span>
      <span class="exercise-score" id="exercise-score">得分 <b id="score-num">0</b> / ${ex.length}</span>
    </div>`;
    return html;
  }

  /* =========================================================
   * 7. Pyodide 集成
   * ========================================================= */
  let pyodide = null;
  let pyLoadingPromise = null;
  const PY_CDN_LIST = [
    'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/',
    'https://registry.npmmirror.com/-/binary/pyodide/v0.24.1/full/',
    'https://pyodide-cdn2.iodide.io/v0.24.1/full/'
  ];

  function updatePyStatus(state, text) {
    const el = $('#py-status');
    if (!el) return;
    el.classList.remove('py-status--loading', 'py-status--ready', 'py-status--error');
    el.classList.add(`py-status--${state}`);
    el.querySelector('.py-status-text').textContent = text;
  }

  async function tryLoadPyodide() {
    if (typeof window.loadPyodide !== 'function') {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = PY_CDN_LIST[0] + 'pyodide.js';
        s.onload = resolve;
        s.onerror = () => {
          const s2 = document.createElement('script');
          s2.src = PY_CDN_LIST[1] + 'pyodide.js';
          s2.onload = resolve;
          s2.onerror = reject;
          document.head.appendChild(s2);
        };
        document.head.appendChild(s);
      });
    }
    if (typeof window.loadPyodide !== 'function') {
      throw new Error('Pyodide 脚本无法从任何 CDN 加载，请检查网络');
    }
    let lastErr = null;
    for (const cdn of PY_CDN_LIST) {
      try {
        updatePyStatus('loading', '正在从 CDN 加载 Python…');
        const p = await window.loadPyodide({ indexURL: cdn });
        return p;
      } catch (e) {
        lastErr = e;
        continue;
      }
    }
    throw lastErr || new Error('所有 Pyodide CDN 均不可达');
  }

  async function ensurePyodide() {
    if (pyodide) return pyodide;
    if (pyLoadingPromise) return pyLoadingPromise;
    updatePyStatus('loading', '正在加载 Python 解释器（首次需下载约 10 MB）…');
    pyLoadingPromise = tryLoadPyodide()
      .then(p => {
        pyodide = p;
        updatePyStatus('ready', 'Python 已就绪');
        try { p.runPython('import sys, io'); } catch (_) {}
        return p;
      })
      .catch(err => {
        updatePyStatus('error', 'Python 加载失败（请检查网络）');
        pyLoadingPromise = null;
        throw err;
      });
    return pyLoadingPromise;
  }

  async function runPythonWithIO(code, stdin = '') {
    const py = await ensurePyodide();
    const setup = `
import sys, io
sys.stdin = io.StringIO(${JSON.stringify(stdin)})
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
`;
    py.runPython(setup);
    let stdout = '', stderr = '';
    try {
      await py.runPythonAsync(code);
      stdout = py.runPython('sys.stdout.getvalue()');
      stderr = py.runPython('sys.stderr.getvalue()');
    } catch (e) {
      stderr = String(e && e.message ? e.message : e);
    }
    return { stdout: stripFinalNewline(stdout), stderr: stripFinalNewline(stderr) };
  }

  /* =========================================================
   * 8. 代码块交互
   * ========================================================= */
  function attachCodeBlockEvents(root) {
    $$('.code-block', root).forEach(block => {
      if (block.dataset.bound) return;
      block.dataset.bound = '1';
      const ta = $('.code-textarea', block);
      const original = ta.value;
      const out = $('.code-output', block);
      window.HandoutWriting?.bindExample(ta, block);
      const btnRun = $('.btn-run', block);
      const btnReset = $('.btn-reset', block);

      btnRun.addEventListener('click', async () => {
        btnRun.disabled = true;
        const oldText = btnRun.innerHTML;
        btnRun.innerHTML = '⏳ 运行中…';
        out.className = 'code-output is-shown';
        out.innerHTML = '<span class="out-label">▶</span>运行中…  <span style="color:#9ca3af;">（首次需加载 Python 解释器，可能稍慢）</span>';
        try {
          const stdin = block.dataset.stdin ? JSON.parse(block.dataset.stdin) : '';
          const { stdout, stderr } = await runPythonWithIO(ta.value, stdin);
          if (stderr) {
            out.className = 'code-output is-shown is-err';
            out.innerHTML = `<span class="out-label">✖</span>${esc(stderr)}`;
          } else {
            out.className = 'code-output is-shown is-ok';
            out.innerHTML = `<span class="out-label">✔</span>${esc(stdout || '(无输出)')}`;
          }
        } catch (e) {
          out.className = 'code-output is-shown is-err';
          out.innerHTML = `<span class="out-label">✖</span>${esc(e.message || e)}`;
        } finally {
          btnRun.disabled = false;
          btnRun.innerHTML = oldText;
        }
      });

      btnReset.addEventListener('click', () => {
        if (window.HandoutWriting) window.HandoutWriting.reset(ta, original);
        else ta.value = original;
        out.className = 'code-output';
        out.innerHTML = '';
      });
    });
  }

  /* =========================================================
   * 9. 练习题交互
   * ========================================================= */
  const exerciseState = {};
  const STORAGE_KEY = 'py-ch8-exercises-v1';

  function loadExerciseState() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      Object.assign(exerciseState, data);
    } catch (e) {}
  }
  function saveExerciseState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(exerciseState)); } catch (e) {}
  }

  function showFeedback(exId, kind, title, body) {
    const fb = $(`[data-feedback="${exId}"]`);
    if (!fb) return;
    fb.className = `feedback is-shown is-${kind}`;
    fb.innerHTML = `<strong>${title}</strong>${body}`;
  }

  function normalizeStr(s) {
    return stripFinalNewline(String(s)).replace(/\s+/g, ' ').trim();
  }

  function compareOutputs(actual, expected, flexible = false) {
    if (!flexible) return stripFinalNewline(actual) === stripFinalNewline(expected);
    return normalizeStr(actual) === normalizeStr(expected);
  }

  async function checkCodingExercise(ex) {
    const ta = $(`[data-code-input="${ex.id}"]`);
    const code = ta.value;
    const out = $(`[data-code-output="${ex.id}"]`);
    out.className = 'code-output is-shown';
    out.innerHTML = '<span class="out-label">▶</span>运行测试中…';
    const py = await ensurePyodide();
    const results = [];
    let allOk = true;
    for (let i = 0; i < ex.tests.length; i++) {
      const t = ex.tests[i];
      if (py && t.files) {
        try {
          const prep = Object.entries(t.files).map(([fn, content]) => {
            const d = JSON.stringify(fn);
            const c = JSON.stringify(content);
            return `import os\n_dir=${JSON.stringify(fn.split('/').slice(0, -1).join('/'))}\nif _dir:\n    os.makedirs(_dir, exist_ok=True)\nwith open(${d}, 'w', encoding='utf-8') as _f:\n    _f.write(${c})`;
          }).join('\n');
          py.runPython(prep);
        } catch (_) {}
      }
      const r = await runPythonWithIO(code, t.input || '');
      const ok = compareOutputs(r.stdout, t.expected, ex.flexibleMatch);
      results.push({ ...t, actual: r.stdout, stderr: r.stderr, ok });
      if (!ok) allOk = false;
    }
    out.className = 'code-output is-shown ' + (allOk ? 'is-ok' : 'is-err');
    let html = `<strong>${allOk ? '✔ 全部通过' : '✖ 未全部通过'}</strong>`;
    html += '<div style="margin-top:6px;">';
    ex.tests.forEach((t, i) => {
      const r = results[i];
      const sym = r.ok ? '✅' : '❌';
      const inputText = t.input ? `输入: <code>${esc(t.input)}</code>` : '无输入';
      html += `<div style="margin:4px 0;">${sym} 测试 ${i+1}: ${inputText}<br>`;
      if (r.ok) {
        html += `&nbsp;&nbsp;输出: <code>${esc(r.actual || '(空)')}</code></div>`;
      } else {
        html += `&nbsp;&nbsp;期望: <code>${esc(t.expected)}</code><br>`;
        html += `&nbsp;&nbsp;实际: <code>${esc(r.actual || '(空)')}</code>`;
        if (r.stderr) html += `<br>&nbsp;&nbsp;错误: <code style="color:#fca5a5;">${esc(r.stderr)}</code>`;
        html += '</div>';
      }
    });
    html += '</div>';
    out.innerHTML = html;
    return allOk;
  }

  function attachExerciseEvents(root) {
    const ex = window.EXERCISES || [];
    window.HandoutWriting?.bindExercises(root, ex);
    attachFlowEvents(root);

    $$('.btn-ex-check', root).forEach(btn => {
      btn.addEventListener('click', () => {
        const exId = btn.dataset.ex;
        const e = ex.find(x => x.id === exId);
        if (!e) return;
        const stEl = btn.closest('.exercise').querySelector('.exercise-state');

        if (e.type === 'chooser') {
          const checked = $(`input[name="${exId}"]:checked`);
          if (!checked) {
            showFeedback(exId, 'bad', '⚠ 还没选呢', '请先选择一个答案再提交。');
            return;
          }
          const chosen = parseInt(checked.value);
          const correct = chosen === e.answer;
          $$('.opt', btn.closest('.exercise')).forEach((label, idx) => {
            const input = label.querySelector('input');
            input.disabled = true;
            if (idx === e.answer) label.classList.add('is-correct');
            if (idx === chosen && !correct) label.classList.add('is-wrong');
          });
          showFeedback(exId,
            correct ? 'ok' : 'bad',
            correct ? '✔ 回答正确！' : '✖ 回答错误',
            `<div>${e.explanation}</div>`);
          stEl.textContent = correct ? '✅ 已答对' : '❌ 已答错（可重做）';
          exerciseState[exId] = { type: 'chooser', correct, chosen, ts: Date.now() };
        } else if (e.type === 'fill') {
          const inputs = $$('.fill-input', btn.closest('.exercise'));
          const userAns = inputs.map(i => i.value.trim());
          const correctAns = e.blanks.map(a => a.trim());
          const allCorrect = userAns.length === correctAns.length &&
                             userAns.every((u, i) => u === correctAns[i]);
          inputs.forEach((inp, i) => {
            inp.disabled = true;
            if (userAns[i] === correctAns[i]) inp.classList.add('is-correct');
            else inp.classList.add('is-wrong');
          });
          showFeedback(exId,
            allCorrect ? 'ok' : 'bad',
            allCorrect ? '✔ 全部填对！' : '✖ 部分错误',
            `<div>${e.explanation}</div>` +
            (allCorrect ? '' :
              `<div style="margin-top:6px;">正确答案：${correctAns.map(a => `<code>${esc(a)}</code>`).join(' / ')}</div>`));
          stEl.textContent = allCorrect ? '✅ 已答对' : '❌ 已答错（可重做）';
          exerciseState[exId] = { type: 'fill', correct: allCorrect, user: userAns, ts: Date.now() };
        }
        saveExerciseState();
        updateScore();
      });
    });

    $$('.btn-ex-run', root).forEach(btn => {
      btn.addEventListener('click', async () => {
        const exId = btn.dataset.ex;
        const e = ex.find(x => x.id === exId);
        if (!e) return;
        const stEl = btn.closest('.exercise').querySelector('.exercise-state');
        btn.disabled = true;
        const old = btn.innerHTML;
        btn.innerHTML = '⏳ 测试中…';
        try {
          const ok = await checkCodingExercise(e);
          showFeedback(exId,
            ok ? 'ok' : 'partial',
            ok ? '🎉 代码通过所有测试！' : '还有测试未通过',
            `<div>${e.explanation}</div>`);
          stEl.textContent = ok ? '✅ 已通过' : '🟡 部分通过（可继续修改）';
          exerciseState[exId] = { type: 'code', correct: ok, ts: Date.now() };
          saveExerciseState();
          updateScore();
        } catch (err) {
          showFeedback(exId, 'bad', '✖ 运行出错', `<div>${esc(err.message || err)}</div>`);
        } finally {
          btn.disabled = false;
          btn.innerHTML = old;
        }
      });
    });

    $$('.btn-ex-reset', root).forEach(btn => {
      btn.addEventListener('click', () => {
        const exId = btn.dataset.ex;
        const e = ex.find(x => x.id === exId);
        if (!e) return;
        const exEl = btn.closest('.exercise');
        if (e.type === 'chooser') {
          $$('.opt', exEl).forEach((label) => {
            const input = label.querySelector('input');
            input.disabled = false;
            input.checked = false;
            label.classList.remove('is-correct', 'is-wrong');
          });
        } else if (e.type === 'fill') {
          $$('.fill-input', exEl).forEach(inp => {
            inp.disabled = false;
            inp.value = '';
            inp.classList.remove('is-correct', 'is-wrong');
          });
        } else if (e.type === 'code') {
          const ta = $(`[data-code-input="${exId}"]`);
          if (window.HandoutWriting) window.HandoutWriting.reset(ta, e.starterCode);
          else ta.value = e.starterCode;
          const out = $(`[data-code-output="${exId}"]`);
          out.className = 'code-output';
          out.innerHTML = '';
        }
        const fb = $(`[data-feedback="${exId}"]`);
        fb.className = 'feedback';
        fb.innerHTML = '';
        const stEl = exEl.querySelector('.exercise-state');
        stEl.textContent = '';
        delete exerciseState[exId];
        saveExerciseState();
        updateScore();
      });
    });

    // 恢复之前的状态
    Object.entries(exerciseState).forEach(([exId, st]) => {
      const e = ex.find(x => x.id === exId);
      if (!e) return;
      const exEl = document.querySelector(`[data-ex="${exId}"]`);
      if (!exEl) return;
      const stEl = exEl.querySelector('.exercise-state');
      if (e.type === 'chooser') {
        $$('.opt', exEl).forEach((label, idx) => {
          const input = label.querySelector('input');
          input.disabled = true;
          if (idx === e.answer) label.classList.add('is-correct');
          if (idx === st.chosen && !st.correct) label.classList.add('is-wrong');
          if (idx === st.chosen) input.checked = true;
        });
        stEl.textContent = st.correct ? '✅ 已答对' : '❌ 已答错（可重做）';
      } else if (e.type === 'fill') {
        $$('.fill-input', exEl).forEach((inp, i) => {
          inp.value = st.user[i] || '';
          inp.disabled = true;
          if (st.correct) inp.classList.add('is-correct');
          else {
            if (inp.value === e.blanks[i]) inp.classList.add('is-correct');
            else inp.classList.add('is-wrong');
          }
        });
        stEl.textContent = st.correct ? '✅ 已答对' : '❌ 已答错（可重做）';
      } else if (e.type === 'code') {
        stEl.textContent = st.correct ? '✅ 已通过' : '🟡 部分通过（可继续修改）';
      }
    });
    updateScore();
  }

  function updateScore() {
    const ex = window.EXERCISES || [];
    let correct = 0;
    ex.forEach(e => {
      if (exerciseState[e.id] && exerciseState[e.id].correct) correct++;
    });
    const el = $('#score-num');
    if (el) el.textContent = correct;
    const answered = Object.keys(exerciseState).length;
    const pill = $('#progress-pill');
    if (pill) {
      pill.textContent = `进度 ${answered}/${ex.length}`;
      pill.style.background = answered === ex.length ? 'var(--success)' : 'var(--py-yellow)';
      pill.style.color = answered === ex.length ? '#fff' : 'var(--py-blue-dark)';
    }
    const nav = document.querySelector('.nav-link[data-sec="exercises"]');
    if (nav) nav.classList.toggle('is-done', answered === ex.length && ex.length > 0);
  }

  /* =========================================================
   * 10. 章节导航与渲染
   * ========================================================= */
  function buildNav() {
    const list = $('#nav-list');
    list.innerHTML = SECTIONS.map((s, i) => `
      <li>
        <button type="button" class="nav-link" data-sec="${s.id}" data-idx="${i+1}">
          <span class="nav-idx">${(i+1).toString().padStart(2, '0')}</span>
          <span>${s.title}</span>
          <span class="nav-check">✓</span>
        </button>
      </li>
    `).join('');
    list.addEventListener('click', (ev) => {
      const link = ev.target.closest('.nav-link');
      if (!link) return;
      switchSection(link.dataset.sec);
    });
  }

  function switchSection(id) {
    const sec = SECTIONS.find(s => s.id === id);
    if (!sec) return;
    $$('.nav-link').forEach(link => {
      const active = link.dataset.sec === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const main = $('#content');
    main.scrollTop = 0;
    if (sec.isExercise) {
      main.innerHTML = `
        <div class="section-head"><span class="section-eyebrow">${esc(sec.eyebrow)}</span></div>
        <h2 class="section-title">${esc(sec.title)}</h2>
        <p class="section-lead">${esc(sec.lead)}</p>
        ${renderExercises()}`;
      attachExerciseEvents(main);
    } else {
      main.innerHTML = `
        <div class="section-head"><span class="section-eyebrow">${esc(sec.eyebrow)}</span></div>
        <h2 class="section-title">${esc(sec.title)}</h2>
        <p class="section-lead">${esc(sec.lead)}</p>
        ${renderBlocks(sec.blocks)}`;
      attachCodeBlockEvents(main);
      attachFlowEvents(main);
      attachWidgetEvents(main);
    }
    window.scrollTo({ top: 0 });
    history.replaceState(null, '', '#' + id);
  }

  /* =========================================================
   * 11. 启动
   * ========================================================= */
  function init() {
    loadExerciseState();
    buildNav();

    const initial = location.hash.replace('#', '') || SECTIONS[0].id;
    switchSection(SECTIONS.find(s => s.id === initial) ? initial : SECTIONS[0].id);

    setTimeout(() => {
      ensurePyodide().catch(err => {
        console.warn('Pyodide 预加载失败：', err);
      });
    }, 800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
