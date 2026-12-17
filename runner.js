/**
 * Safe JavaScript Execution Engine
 * Runs user snippets in an isolated Web Worker with a timeout so infinite loops
 * never freeze the UI, while capturing console.log/warn/error and mocked interactions.
 */

const WORKER_TIMEOUT_MS = 1500;

function formatVal(val) {
  if (typeof val === "bigint") return `${val}n`;
  if (typeof val === "undefined") return "undefined";
  if (val === null) return "null";
  if (typeof val === "number" && Number.isNaN(val)) return "NaN";
  if (typeof val === "string") return val;
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function formatDisplay(val) {
  if (typeof val === "bigint") return `${val}n`;
  if (typeof val === "undefined") return "undefined";
  if (val === null) return "null";
  if (typeof val === "number" && Number.isNaN(val)) return "NaN";
  if (typeof val === "string") return JSON.stringify(val);
  if (typeof val === "object") {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

function buildWorkerSource() {
  return `
    self.onmessage = function (e) {
      const { code, inputs, mockPrompt, mockConfirm, targetVars } = e.data;
      const logs = [];
      const serialize = (v) => {
        if (typeof v === "bigint") return { __bigint: v.toString() };
        if (Number.isNaN(v)) return { __nan: true };
        if (v === Infinity) return { __inf: 1 };
        if (v === -Infinity) return { __inf: -1 };
        return v;
      };
      const formatArg = (v) => {
        if (typeof v === "bigint") return v.toString() + "n";
        if (typeof v === "undefined") return "undefined";
        if (v === null) return "null";
        if (typeof v === "number" && Number.isNaN(v)) return "NaN";
        if (typeof v === "string") return v;
        try { return JSON.stringify(v); } catch { return String(v); }
      };

      const fakeConsole = {
        log: (...args) => logs.push({ type: "log", text: args.map(formatArg).join(" ") }),
        warn: (...args) => logs.push({ type: "warn", text: args.map(formatArg).join(" ") }),
        error: (...args) => logs.push({ type: "error", text: args.map(formatArg).join(" ") })
      };

      const fakeAlert = (msg) => {
        logs.push({ type: "system", text: "[alert] " + formatArg(msg) });
      };
      const fakePrompt = (msg, defVal) => {
        const ret = mockPrompt !== undefined ? mockPrompt : (defVal !== undefined ? String(defVal) : "Sample");
        logs.push({ type: "system", text: "[prompt] " + formatArg(msg) + " -> " + (ret === null ? "null" : JSON.stringify(ret)) });
        return ret;
      };
      const fakeConfirm = (msg) => {
        const ret = mockConfirm !== undefined ? Boolean(mockConfirm) : true;
        logs.push({ type: "system", text: "[confirm] " + formatArg(msg) + " -> " + ret });
        return ret;
      };

      try {
        const inputEntries = Object.entries(inputs || {});
        const argNames = ["console", "alert", "prompt", "confirm", ...inputEntries.map(([k]) => k)];
        const argValues = [fakeConsole, fakeAlert, fakePrompt, fakeConfirm, ...inputEntries.map(([, v]) => v)];

        // Extract top-level var/let/const names to inspect after execution
        const varCheckLines = (targetVars || [])
          .map((name) => "try { __captured[" + JSON.stringify(name) + "] = serialize(" + name + "); } catch (_) {}")
          .join("\\n");

        // Respect leading "use strict" if user wrote it by hoisting it outside wrapper
        const hasStrict = /^\\s*["']use strict["']\\s*;?/.test(code);
        const body = (hasStrict ? '"use strict";\\n' : "") + code + "\\nconst __captured = {};\\n" + varCheckLines + "\\nreturn __captured;";

        const fn = new Function(...argNames, "serialize", body);
        const t0 = performance.now();
        const vars = fn(...argValues, serialize);
        const ms = Math.max(0.1, +(performance.now() - t0).toFixed(2));
        self.postMessage({ ok: true, logs, vars, ms });
      } catch (err) {
        self.postMessage({
          ok: false,
          logs,
          error: err && err.name ? err.name + ": " + err.message : String(err)
        });
      }
    };
  `;
}

function reviveValue(v) {
  if (v && typeof v === "object") {
    if ("__bigint" in v) return BigInt(v.__bigint);
    if ("__nan" in v) return NaN;
    if ("__inf" in v) return v.__inf > 0 ? Infinity : -Infinity;
  }
  return v;
}

export function runInSandbox({
  code,
  inputs = {},
  mockPrompt,
  mockConfirm,
  targetVars = []
}) {
  return new Promise((resolve) => {
    let settled = false;
    const blob = new Blob([buildWorkerSource()], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        resolve({
          ok: false,
          logs: [],
          vars: {},
          error: "TimeoutError: Execution exceeded 1.5s (possible infinite loop)."
        });
      }
    }, WORKER_TIMEOUT_MS);

    worker.onmessage = (e) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      const data = e.data;
      const revivedVars = {};
      if (data.vars) {
        for (const [k, v] of Object.entries(data.vars)) {
          revivedVars[k] = reviveValue(v);
        }
      }
      resolve({
        ok: data.ok,
        logs: data.logs || [],
        vars: revivedVars,
        ms: data.ms || 0,
        error: data.error
      });
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve({
        ok: false,
        logs: [],
        vars: {},
        error: err?.message || "Runtime error"
      });
    };

    worker.postMessage({ code, inputs, mockPrompt, mockConfirm, targetVars });
  });
}

export function valuesEqual(actual, expected) {
  if (typeof actual === "number" && Number.isNaN(actual)) {
    return typeof expected === "number" && Number.isNaN(expected);
  }
  return actual === expected;
}

export async function gradeChallenge(challenge, code) {
  const results = [];
  for (const tc of challenge.tests) {
    const res = await runInSandbox({
      code,
      inputs: tc.inputs,
      mockPrompt: tc.mockPrompt,
      mockConfirm: tc.mockConfirm,
      targetVars: [challenge.targetVar]
    });

    if (!res.ok) {
      results.push({
        label: tc.label,
        pass: false,
        expected: formatDisplay(tc.expectedVar),
        actual: res.error,
        error: true
      });
      continue;
    }

    const actualVar = res.vars[challenge.targetVar];
    const varMatch = valuesEqual(actualVar, tc.expectedVar);
    let logMatch = true;
    if (challenge.testType === "var_and_log" && tc.expectedLog !== undefined) {
      const logLine = res.logs.find((l) => l.type === "log");
      logMatch = logLine ? logLine.text === tc.expectedLog : false;
    }

    results.push({
      label: tc.label,
      pass: varMatch && logMatch,
      expected: formatDisplay(tc.expectedVar),
      actual:
        !varMatch
          ? `${challenge.targetVar} = ${formatDisplay(actualVar)}`
          : !logMatch
          ? `console.log missing/mismatch (expected "${tc.expectedLog}")`
          : formatDisplay(actualVar),
      error: false
    });
  }
  return results;
}

/**
 * Stateful REPL evaluator for the Interactive JS Terminal (Mode 4)
 * Uses an indirect eval scope object + console capture so variables declared
 * in one command persist across commands like Chrome DevTools!
 */
export function createReplSession() {
  const envLogs = [];
  let stateCodeHistory = [];

  function runScript(code, onLog, useBrowserDialogs = true) {
    const logs = [];
    const pushLog = (type, text) => {
      logs.push({ type, text });
      if (onLog) onLog({ type, text });
    };

    const fakeConsole = {
      log: (...args) => pushLog("log", args.map(formatVal).join(" ")),
      warn: (...args) => pushLog("warn", args.map(formatVal).join(" ")),
      error: (...args) => pushLog("error", args.map(formatVal).join(" "))
    };

    const fakeAlert = (msg) => {
      if (useBrowserDialogs && typeof window !== "undefined") window.alert(msg);
      pushLog("system", `[alert] ${formatVal(msg)}`);
    };

    const fakePrompt = (msg, defVal) => {
      const val =
        useBrowserDialogs && typeof window !== "undefined"
          ? window.prompt(msg, defVal)
          : defVal ?? "Sample";
      pushLog("system", `[prompt] ${formatVal(msg)} -> ${val === null ? "null" : JSON.stringify(val)}`);
      return val;
    };

    const fakeConfirm = (msg) => {
      const val =
        useBrowserDialogs && typeof window !== "undefined" ? window.confirm(msg) : true;
      pushLog("system", `[confirm] ${formatVal(msg)} -> ${val}`);
      return val;
    };

    try {
      const hasStrict = /^\s*["']use strict["']\s*;?/.test(code);
      const wrapped = (hasStrict ? '"use strict";\n' : "") + code;
      const fn = new Function("console", "alert", "prompt", "confirm", wrapped);
      const t0 = performance.now();
      fn(fakeConsole, fakeAlert, fakePrompt, fakeConfirm);
      const ms = Math.max(0.1, +(performance.now() - t0).toFixed(2));
      return { ok: true, logs, ms };
    } catch (err) {
      return {
        ok: false,
        logs,
        error: err?.name ? `${err.name}: ${err.message}` : String(err)
      };
    }
  }

  function evalReplLine(line) {
    const trimmed = line.trim();
    if (!trimmed) return { ok: true, logs: [], value: undefined, hasValue: false };

    const logs = [];
    const fakeConsole = {
      log: (...args) => logs.push({ type: "log", text: args.map(formatVal).join(" ") }),
      warn: (...args) => logs.push({ type: "warn", text: args.map(formatVal).join(" ") }),
      error: (...args) => logs.push({ type: "error", text: args.map(formatVal).join(" ") })
    };
    const fakeAlert = (m) => {
      window.alert(m);
      logs.push({ type: "system", text: `[alert] ${formatVal(m)}` });
    };
    const fakePrompt = (m, d) => {
      const r = window.prompt(m, d);
      logs.push({ type: "system", text: `[prompt] ${formatVal(m)} -> ${r === null ? "null" : JSON.stringify(r)}` });
      return r;
    };
    const fakeConfirm = (m) => {
      const r = window.confirm(m);
      logs.push({ type: "system", text: `[confirm] ${formatVal(m)} -> ${r}` });
      return r;
    };

    // Replay prior declarations + evaluate current line
    const prior = stateCodeHistory.join("\n");
    const isDeclaration = /^\s*(let|const|var)\s+/.test(trimmed);

    try {
      if (isDeclaration) {
        const fn = new Function("console", "alert", "prompt", "confirm", `${prior}\n${trimmed}`);
        fn(fakeConsole, fakeAlert, fakePrompt, fakeConfirm);
        stateCodeHistory.push(trimmed);
        return { ok: true, logs, value: undefined, hasValue: false };
      }

      // Try evaluating as expression first (like DevTools)
      let fn;
      let isExpr = true;
      try {
        fn = new Function(
          "console",
          "alert",
          "prompt",
          "confirm",
          `${prior}\nreturn (${trimmed});`
        );
      } catch {
        isExpr = false;
        fn = new Function("console", "alert", "prompt", "confirm", `${prior}\n${trimmed}`);
      }

      const result = fn(fakeConsole, fakeAlert, fakePrompt, fakeConfirm);
      const isMutation = /(?<![=!<>])=(?!=)|[+\-*/%]=|\+\+|--/.test(trimmed);
      if (!isExpr || isMutation) {
        stateCodeHistory.push(trimmed.endsWith(";") ? trimmed : `${trimmed};`);
      }
      return { ok: true, logs, value: result, hasValue: isExpr };
    } catch (err) {
      return {
        ok: false,
        logs,
        error: err?.name ? `${err.name}: ${err.message}` : String(err)
      };
    }
  }

  function resetRepl() {
    stateCodeHistory = [];
    envLogs.length = 0;
  }

  return { runScript, evalReplLine, resetRepl };
}
