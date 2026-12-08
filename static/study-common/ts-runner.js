(() => {
  const TS_CDNS = [
    "https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.js",
    "https://unpkg.com/typescript@5.6.3/lib/typescript.js"
  ];

  // 精简版全局类型声明：覆盖 strict 模式下常用 JS/TS 全局对象与工具类型，免去下载数 MB 完整 lib.d.ts
  const CORE_LIB_DTS = `
declare var undefined: undefined;
interface Symbol { readonly description?: string; }
interface SymbolConstructor {
  readonly iterator: unique symbol;
  readonly asyncIterator: unique symbol;
  readonly toStringTag: unique symbol;
}
declare var Symbol: SymbolConstructor;

type PropertyKey = string | number | symbol;
interface PropertyDescriptor {
  configurable?: boolean;
  enumerable?: boolean;
  value?: any;
  writable?: boolean;
  get?(): any;
  set?(v: any): void;
}
interface Object {
  constructor: Function;
  toString(): string;
  valueOf(): Object;
  hasOwnProperty(v: PropertyKey): boolean;
}
interface ObjectConstructor {
  keys(o: object): string[];
  values<T>(o: { [s: string]: T } | ArrayLike<T>): T[];
  entries<T>(o: { [s: string]: T } | ArrayLike<T>): [string, T][];
  fromEntries<T = any>(entries: Iterable<readonly [PropertyKey, T]>): { [k: string]: T };
  assign<T extends {}, U>(target: T, source: U): T & U;
  hasOwn(o: object, v: PropertyKey): boolean;
  freeze<T>(o: T): Readonly<T>;
}
declare var Object: ObjectConstructor;

interface Function {
  apply(this: Function, thisArg: any, argArray?: any): any;
  call(this: Function, thisArg: any, ...argArray: any[]): any;
  bind(this: Function, thisArg: any, ...argArray: any[]): any;
  readonly length: number;
  readonly name: string;
}
interface CallableFunction extends Function {}
interface NewableFunction extends Function {}
interface IArguments { [index: number]: any; length: number; }
interface TemplateStringsArray extends ReadonlyArray<string> { readonly raw: readonly string[]; }

interface Boolean { valueOf(): boolean; }
interface BooleanConstructor { (value?: any): boolean; }
declare var Boolean: BooleanConstructor;

interface Number {
  toString(radix?: number): string;
  toFixed(fractionDigits?: number): string;
  valueOf(): number;
}
interface NumberConstructor {
  (value?: any): number;
  isNaN(number: unknown): boolean;
  isFinite(number: unknown): boolean;
  isInteger(number: unknown): boolean;
  parseInt(string: string, radix?: number): number;
  parseFloat(string: string): number;
  readonly MAX_SAFE_INTEGER: number;
  readonly MIN_SAFE_INTEGER: number;
}
declare var Number: NumberConstructor;
declare function parseInt(string: string, radix?: number): number;
declare function parseFloat(string: string): number;

interface BigInt {
  toString(radix?: number): string;
  valueOf(): bigint;
}
interface BigIntConstructor {
  (value: bigint | boolean | number | string): bigint;
}
declare var BigInt: BigIntConstructor;

interface String {
  readonly length: number;
  toString(): string;
  charAt(pos: number): string;
  includes(searchString: string, position?: number): boolean;
  startsWith(searchString: string, position?: number): boolean;
  endsWith(searchString: string, endPosition?: number): boolean;
  indexOf(searchString: string, position?: number): number;
  slice(start?: number, end?: number): string;
  split(splitter: string | RegExp, limit?: number): string[];
  trim(): string;
  toLowerCase(): string;
  toUpperCase(): string;
  replace(searchValue: string | RegExp, replaceValue: string): string;
  replaceAll(searchValue: string | RegExp, replaceValue: string): string;
  padStart(maxLength: number, fillString?: string): string;
  padEnd(maxLength: number, fillString?: string): string;
  repeat(count: number): string;
  match(regexp: string | RegExp): RegExpMatchArray | null;
  [index: number]: string;
}
interface StringConstructor { (value?: any): string; }
declare var String: StringConstructor;

interface RegExpMatchArray extends Array<string> { index?: number; input?: string; }
interface RegExp { test(string: string): boolean; exec(string: string): RegExpMatchArray | null; }
interface RegExpConstructor { new(pattern: RegExp | string, flags?: string): RegExp; }
declare var RegExp: RegExpConstructor;

interface ArrayLike<T> { readonly length: number; readonly [n: number]: T; }
interface IteratorYieldResult<TYield> { done?: false; value: TYield; }
interface IteratorReturnResult<TReturn> { done: true; value: TReturn; }
type IteratorResult<T, TReturn = any> = IteratorYieldResult<T> | IteratorReturnResult<TReturn>;
interface Iterator<T, TReturn = any, TNext = undefined> { next(value?: TNext): IteratorResult<T, TReturn>; }
interface Iterable<T> { [Symbol.iterator](): Iterator<T>; }
interface IterableIterator<T> extends Iterator<T> { [Symbol.iterator](): IterableIterator<T>; }

interface ReadonlyArray<T> {
  readonly length: number;
  readonly [n: number]: T;
  includes(searchElement: T, fromIndex?: number): boolean;
  indexOf(searchElement: T, fromIndex?: number): number;
  join(separator?: string): string;
  slice(start?: number, end?: number): T[];
  map<U>(callbackfn: (value: T, index: number, array: readonly T[]) => U): U[];
  flatMap<U>(callbackfn: (value: T, index: number, array: readonly T[]) => U | readonly U[]): U[];
  filter(predicate: (value: T, index: number, array: readonly T[]) => unknown): T[];
  filter<S extends T>(predicate: (value: T, index: number, array: readonly T[]) => value is S): S[];
  find(predicate: (value: T, index: number, array: readonly T[]) => unknown): T | undefined;
  find<S extends T>(predicate: (value: T, index: number, array: readonly T[]) => value is S): S | undefined;
  some(predicate: (value: T, index: number, array: readonly T[]) => unknown): boolean;
  every(predicate: (value: T, index: number, array: readonly T[]) => unknown): boolean;
  reduce(callbackfn: (previousValue: T, currentValue: T, currentIndex: number, array: readonly T[]) => T): T;
  reduce<U>(callbackfn: (previousValue: U, currentValue: T, currentIndex: number, array: readonly T[]) => U, initialValue: U): U;
  forEach(callbackfn: (value: T, index: number, array: readonly T[]) => void): void;
  [Symbol.iterator](): IterableIterator<T>;
}

interface Array<T> {
  length: number;
  [n: number]: T;
  push(...items: T[]): number;
  pop(): T | undefined;
  shift(): T | undefined;
  unshift(...items: T[]): number;
  includes(searchElement: T, fromIndex?: number): boolean;
  indexOf(searchElement: T, fromIndex?: number): number;
  join(separator?: string): string;
  slice(start?: number, end?: number): T[];
  splice(start: number, deleteCount?: number, ...items: T[]): T[];
  reverse(): T[];
  sort(compareFn?: (a: T, b: T) => number): this;
  map<U>(callbackfn: (value: T, index: number, array: T[]) => U): U[];
  flatMap<U>(callbackfn: (value: T, index: number, array: T[]) => U | readonly U[]): U[];
  filter(predicate: (value: T, index: number, array: T[]) => unknown): T[];
  filter<S extends T>(predicate: (value: T, index: number, array: T[]) => value is S): S[];
  find(predicate: (value: T, index: number, array: T[]) => unknown): T | undefined;
  find<S extends T>(predicate: (value: T, index: number, array: T[]) => value is S): S | undefined;
  some(predicate: (value: T, index: number, array: T[]) => unknown): boolean;
  every(predicate: (value: T, index: number, array: T[]) => unknown): boolean;
  reduce(callbackfn: (previousValue: T, currentValue: T, currentIndex: number, array: T[]) => T): T;
  reduce<U>(callbackfn: (previousValue: U, currentValue: T, currentIndex: number, array: T[]) => U, initialValue: U): U;
  forEach(callbackfn: (value: T, index: number, array: T[]) => void): void;
  [Symbol.iterator](): IterableIterator<T>;
}
interface ArrayConstructor {
  isArray(arg: any): arg is any[];
  from<T>(iterable: Iterable<T> | ArrayLike<T>): T[];
}
declare var Array: ArrayConstructor;

interface Map<K, V> {
  readonly size: number;
  clear(): void;
  delete(key: K): boolean;
  get(key: K): V | undefined;
  has(key: K): boolean;
  set(key: K, value: V): this;
  forEach(callbackfn: (value: V, key: K, map: Map<K, V>) => void): void;
  [Symbol.iterator](): IterableIterator<[K, V]>;
}
interface MapConstructor { new <K = any, V = any>(entries?: readonly (readonly [K, V])[] | null): Map<K, V>; }
declare var Map: MapConstructor;

interface Set<T> {
  readonly size: number;
  add(value: T): this;
  clear(): void;
  delete(value: T): boolean;
  has(value: T): boolean;
  forEach(callbackfn: (value: T, value2: T, set: Set<T>) => void): void;
  [Symbol.iterator](): IterableIterator<T>;
}
interface SetConstructor { new <T = any>(values?: readonly T[] | null): Set<T>; }
declare var Set: SetConstructor;

interface Error { name: string; message: string; stack?: string; }
interface ErrorConstructor { new(message?: string): Error; (message?: string): Error; }
declare var Error: ErrorConstructor;

interface PromiseLike<T> {
  then<TResult1 = T, TResult2 = never>(
    onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null
  ): PromiseLike<TResult1 | TResult2>;
}
interface Promise<T> {
  then<TResult1 = T, TResult2 = never>(
    onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null
  ): Promise<TResult1 | TResult2>;
  catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): Promise<T | TResult>;
  finally(onfinally?: (() => void) | undefined | null): Promise<T>;
}
interface PromiseConstructor {
  new <T>(executor: (resolve: (value: T | PromiseLike<T>) => void, reject: (reason?: any) => void) => void): Promise<T>;
  resolve(): Promise<void>;
  resolve<T>(value: T | PromiseLike<T>): Promise<T>;
  reject<T = never>(reason?: any): Promise<T>;
  all<T extends readonly unknown[] | []>(values: T): Promise<{ -readonly [P in keyof T]: Awaited<T[P]> }>;
  race<T extends readonly unknown[] | []>(values: T): Promise<Awaited<T[number]>>;
  allSettled<T extends readonly unknown[] | []>(values: T): Promise<{ -readonly [P in keyof T]: { status: "fulfilled"; value: Awaited<T[P]> } | { status: "rejected"; reason: any } }>;
}
declare var Promise: PromiseConstructor;

declare var Math: {
  abs(x: number): number;
  floor(x: number): number;
  ceil(x: number): number;
  round(x: number): number;
  max(...values: number[]): number;
  min(...values: number[]): number;
  pow(x: number, y: number): number;
  sqrt(x: number): number;
  readonly PI: number;
};

declare var JSON: {
  parse(text: string): any;
  stringify(value: any, replacer?: any, space?: string | number): string;
};

declare var console: {
  log(...data: any[]): void;
  warn(...data: any[]): void;
  error(...data: any[]): void;
};

interface Date {
  getTime(): number;
  toISOString(): string;
  toString(): string;
}
interface DateConstructor {
  new(): Date;
  new(value: number | string): Date;
  now(): number;
}
declare var Date: DateConstructor;

declare function setTimeout(handler: (...args: any[]) => void, timeout?: number): number;
declare function clearTimeout(id?: number): void;

type Partial<T> = { [P in keyof T]?: T[P]; };
type Required<T> = { [P in keyof T]-?: T[P]; };
type Readonly<T> = { readonly [P in keyof T]: T[P]; };
type Pick<T, K extends keyof T> = { [P in K]: T[P]; };
type Record<K extends keyof any, T> = { [P in K]: T; };
type Exclude<T, U> = T extends U ? never : T;
type Extract<T, U> = T extends U ? T : never;
type Omit<T, K extends keyof any> = Pick<T, Exclude<keyof T, K>>;
type NonNullable<T> = T & {};
type Parameters<T extends (...args: any) => any> = T extends (...args: infer P) => any ? P : never;
type ReturnType<T extends (...args: any) => any> = T extends (...args: any) => infer R ? R : any;
type Awaited<T> = T extends null | undefined ? T : T extends object & { then(onfulfilled: infer F, ...args: infer _): any } ? F extends ((value: infer V, ...args: infer _) => any) ? Awaited<V> : never : T;
`;

  let loadingPromise = null;
  const listeners = new Set();

  function notify(state, text) {
    listeners.forEach((fn) => fn(state, text));
  }

  function loadScript(url) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = url;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("加载失败: " + url));
      document.head.appendChild(s);
    });
  }

  async function ensureTs() {
    if (window.ts) return window.ts;
    if (loadingPromise) return loadingPromise;
    notify("loading", "正在加载 TypeScript 编译器…");
    loadingPromise = (async () => {
      let lastErr = null;
      for (const cdn of TS_CDNS) {
        try {
          await loadScript(cdn);
          if (window.ts) {
            notify("ready", `TypeScript ${window.ts.version} 就绪`);
            return window.ts;
          }
        } catch (err) {
          lastErr = err;
        }
      }
      notify("error", "TS 编译器加载失败（请检查网络）");
      loadingPromise = null;
      throw lastErr || new Error("无法加载 TypeScript 编译器");
    })();
    return loadingPromise;
  }

  function typeCheck(ts, code) {
    const files = {
      "main.ts": code,
      "lib.d.ts": CORE_LIB_DTS,
    };
    const options = {
      strict: true,
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      noLib: true,
      noEmit: true,
    };
    const host = {
      getSourceFile: (fileName, languageVersion) => {
        if (!Object.prototype.hasOwnProperty.call(files, fileName)) return undefined;
        return ts.createSourceFile(fileName, files[fileName], languageVersion);
      },
      writeFile: () => {},
      getDefaultLibFileName: () => "lib.d.ts",
      useCaseSensitiveFileNames: () => true,
      getCanonicalFileName: (f) => f,
      getCurrentDirectory: () => "",
      getNewLine: () => "\n",
      fileExists: (f) => Object.prototype.hasOwnProperty.call(files, f),
      readFile: (f) => files[f],
      directoryExists: () => true,
      getDirectories: () => [],
    };
    const program = ts.createProgram(["main.ts", "lib.d.ts"], options, host);
    const mainFile = program.getSourceFile("main.ts");
    const diags = [
      ...program.getSyntacticDiagnostics(mainFile),
      ...program.getSemanticDiagnostics(mainFile),
    ];
    return diags.map((d) => {
      const msg = ts.flattenDiagnosticMessageText(d.messageText, "\n");
      if (d.file && typeof d.start === "number") {
        const pos = d.file.getLineAndCharacterOfPosition(d.start);
        return `第 ${pos.line + 1} 行第 ${pos.character + 1} 列 [TS${d.code}]: ${msg}`;
      }
      return `[TS${d.code}]: ${msg}`;
    });
  }

  function runJsInWorker(jsCode, timeoutMs = 4500) {
    return new Promise((resolve) => {
      const workerSource = `
        const __logs = [];
        function __fmt(v) {
          if (typeof v === "bigint") return v.toString();
          if (typeof v === "string") return v;
          if (v === null || v === undefined || typeof v === "number" || typeof v === "boolean") return String(v);
          if (v instanceof Error) return v.name + ": " + v.message;
          try {
            return JSON.stringify(v, (_, val) => typeof val === "bigint" ? val.toString() + "n" : val);
          } catch {
            return String(v);
          }
        }
        const console = {
          log: (...args) => __logs.push(args.map(__fmt).join(" ")),
          warn: (...args) => __logs.push("[warn] " + args.map(__fmt).join(" ")),
          error: (...args) => __logs.push("[err] " + args.map(__fmt).join(" "))
        };
        self.onmessage = async (ev) => {
          try {
            const fn = new Function("console", "return (async () => {\\n" + ev.data.code + "\\n})();");
            await fn(console);
            self.postMessage({ ok: true, stdout: __logs.join("\\n") });
          } catch (err) {
            self.postMessage({ ok: false, stdout: __logs.join("\\n"), error: err && err.message ? err.name + ": " + err.message : String(err) });
          }
        };
      `;
      const blob = new Blob([workerSource], { type: "text/javascript" });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve({ ok: false, stdout: "", error: "运行超时（检查是否存在死循环或未 resolve 的 Promise）。" });
      }, timeoutMs);

      worker.onmessage = (ev) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve(ev.data);
      };
      worker.onerror = (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve({ ok: false, stdout: "", error: err.message || "Worker 执行失败" });
      };
      worker.postMessage({ code: jsCode });
    });
  }

  async function runCode(code) {
    const ts = await ensureTs();
    const errors = typeCheck(ts, code);
    if (errors.length) {
      return { ok: false, stdout: "", stderr: "TypeScript 编译检查未通过：\n" + errors.join("\n") };
    }
    const transpiled = ts.transpileModule(code, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
      },
    });
    const res = await runJsInWorker(transpiled.outputText);
    if (!res.ok) {
      return { ok: false, stdout: res.stdout, stderr: res.error };
    }
    return { ok: true, stdout: res.stdout, stderr: "" };
  }

  async function runTests(userCode, harness, testLabels) {
    const ts = await ensureTs();
    const fullCode = `${userCode}\n\n${harness}`;
    const errors = typeCheck(ts, fullCode);
    if (errors.length) {
      return {
        allOk: false,
        compileError: "TypeScript 编译检查未通过：\n" + errors.join("\n"),
        results: [],
      };
    }
    const transpiled = ts.transpileModule(fullCode, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
      },
    });
    const res = await runJsInWorker(transpiled.outputText);
    if (!res.ok) {
      return {
        allOk: false,
        compileError: "运行时错误：" + res.error + (res.stdout ? "\n输出：\n" + res.stdout : ""),
        results: [],
      };
    }
    const lines = res.stdout.split(/\r?\n/).filter((l) => l.startsWith("@@CASE_"));
    const results = testLabels.map((label, idx) => {
      const passPrefix = `@@CASE_PASS:${idx}:`;
      const failPrefix = `@@CASE_FAIL:${idx}:`;
      const line = lines.find((l) => l.startsWith(passPrefix) || l.startsWith(failPrefix));
      if (!line) {
        return { label, ok: false, expected: "(有结果)", actual: "(未触发该测试)" };
      }
      if (line.startsWith(passPrefix)) {
        const actual = line.slice(passPrefix.length).replace(/\\n/g, "\n");
        return { label, ok: true, actual };
      }
      const rest = line.slice(failPrefix.length);
      const sep = rest.indexOf("|");
      const expected = (sep >= 0 ? rest.slice(0, sep) : rest).replace(/\\n/g, "\n");
      const actual = (sep >= 0 ? rest.slice(sep + 1) : "").replace(/\\n/g, "\n");
      return { label, ok: false, expected, actual };
    });
    return {
      allOk: results.length > 0 && results.every((r) => r.ok),
      compileError: "",
      results,
    };
  }

  window.TsRunner = {
    onStatus(fn) { listeners.add(fn); },
    preload() { return ensureTs(); },
    runCode,
    runTests,
  };
})();
