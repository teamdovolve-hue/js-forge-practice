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

export function formatJsLiteral(val) {
  if (typeof val === "bigint") return `${val}n`;
  if (typeof val === "undefined") return "undefined";
  if (val === null) return "null";
  if (typeof val === "number" && Number.isNaN(val)) return "NaN";
  if (typeof val === "string") return JSON.stringify(val);
  return String(val);
}

export function getReadableType(val) {
  if (val === null) return "null";
  if (typeof val === "number" && Number.isNaN(val)) return "number (NaN)";
  return typeof val;
}

export function formatTestInputs(tc) {
  const parts = [];
  for (const [k, v] of Object.entries(tc.inputs || {})) {
    parts.push(`${k} = ${formatJsLiteral(v)}`);
  }
  if (tc.mockPrompt !== undefined) {
    parts.push(`prompt() -> ${tc.mockPrompt === null ? "null" : JSON.stringify(tc.mockPrompt)}`);
  }
  if (tc.mockConfirm !== undefined) {
    parts.push(`confirm() -> ${String(tc.mockConfirm)}`);
  }
  return parts.length ? parts.join(", ") : "(no inputs)";
}

export function buildSetupPreview(challenge, tc) {
  if (!tc) return "";
  const lines = [];
  for (const [k, v] of Object.entries(tc.inputs || {})) {
    lines.push(`let ${k} = ${formatJsLiteral(v)};`);
  }
  if (tc.mockPrompt !== undefined) {
    lines.push(`// prompt() returns: ${tc.mockPrompt === null ? "null" : JSON.stringify(tc.mockPrompt)}`);
  }
  if (tc.mockConfirm !== undefined) {
    lines.push(`// confirm() returns: ${String(tc.mockConfirm)}`);
  }
  if (challenge.fromScratch) {
    return `// Blank File Mode — nothing injected!\n// For ${tc.label}, the test runner swaps your top declarations to:\n${lines.join("\n")}`;
  }
  return lines.join("\n");
}

function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function rewriteScratchInputs(code, inputs) {
  const stripped = stripComments(code);
  let rewritten = code;

  for (const [varName, val] of Object.entries(inputs || {})) {
    const declCheck = new RegExp(`\\b(?:let|const|var)\\s+${escapeRegExp(varName)}\\b`);
    if (!declCheck.test(stripped)) {
      return {
        ok: false,
        error: `Missing variable declaration: declare \`let ${varName} = ...;\` at the top of your script.`
      };
    }

    const assignCheck = new RegExp(
      `(\\b(?:let|const|var)\\s+${escapeRegExp(varName)}\\s*=\\s*)((['"\`])(?:\\\\.|(?!\\3).)*\\3|[^;\\n]+)`
    );
    if (!assignCheck.test(rewritten)) {
      return {
        ok: false,
        error: `Initialize \`${varName}\` with a value on its declaration line (e.g. \`let ${varName} = ${formatJsLiteral(val)};\`).`
      };
    }
    rewritten = rewritten.replace(assignCheck, `$1${formatJsLiteral(val)}`);
  }

  return { ok: true, code: rewritten };
}

export function checkRequiredSyntax(challenge, code) {
  const rules = challenge.requiredSyntax || [];
  if (!rules.length) return { ok: true, missing: [] };
  const stripped = stripComments(code);
  const missing = rules
    .filter((r) => !r.pattern.test(stripped))
    .map((r) => r.label);
  return { ok: missing.length === 0, missing };
}

function diagnoseMismatch(expected, actual, isMissingLog = false) {
  if (isMissingLog) {
    return {
      kind: "missing_log",
      note: "No `console.log(...)` output was produced."
    };
  }
  const expType = getReadableType(expected);
  const actType = getReadableType(actual);
  if (expType !== actType) {
    return {
      kind: "type",
      note: `Type mismatch: expected ${expType}, got ${actType}.`
    };
  }
  if (typeof expected === "string" && typeof actual === "string") {
    if (expected.trim() === actual.trim()) {
      return {
        kind: "whitespace",
        note: "Leading or trailing whitespace mismatch (spaces shown as ·)."
      };
    }
    if (expected.replace(/\s+/g, "") === actual.replace(/\s+/g, "")) {
      return {
        kind: "whitespace",
        note: "Extra or missing spaces/newlines inside the string (spaces shown as ·)."
      };
    }
    const stripPunct = (s) => s.replace(/[^\w\s]/g, "");
    if (stripPunct(expected) === stripPunct(actual)) {
      return {
        kind: "punctuation",
        note: "Punctuation mismatch—check commas, colons, quotes, or symbols."
      };
    }
    return {
      kind: "punctuation",
      note: "Character mismatch—highlighted differences shown below."
    };
  }
  return {
    kind: "value",
    note: "Value does not match expected output."
  };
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

        const varCheckLines = (targetVars || [])
          .filter(Boolean)
          .map((name) => "try { __captured[" + JSON.stringify(name) + "] = serialize(" + name + "); } catch (_) {}")
          .join("\\n");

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

  if (challenge.fromScratch) {
    const syntaxCheck = checkRequiredSyntax(challenge, code);
    if (!syntaxCheck.ok) {
      return [
        {
          label: "Required Syntax & Structure Check",
          pass: false,
          inputsSummary: "Static check on your blank-file script",
          expectedRaw: syntaxCheck.missing.join(" | "),
          expectedFormatted: syntaxCheck.missing.join(" | "),
          expectedType: "required syntax",
          actualRaw: "Missing required pattern(s)",
          actualFormatted: `Missing: ${syntaxCheck.missing.join(", ")}`,
          actualType: "syntax check",
          mismatchKind: "syntax",
          mismatchNote: `Make sure your code uses: ${syntaxCheck.missing.join(", ")}`,
          error: true
        }
      ];
    }
  }

  for (const tc of challenge.tests) {
    const inputsSummary = formatTestInputs(tc);
    let execCode = code;
    let execInputs = tc.inputs;

    if (challenge.fromScratch) {
      const prep = rewriteScratchInputs(code, tc.inputs);
      if (!prep.ok) {
        results.push({
          label: tc.label,
          pass: false,
          inputsSummary,
          expectedRaw: tc.expectedLog,
          expectedFormatted: formatDisplay(tc.expectedLog),
          expectedType: "string (console.log)",
          actualRaw: prep.error,
          actualFormatted: prep.error,
          actualType: "declaration error",
          mismatchKind: "syntax",
          mismatchNote: prep.error,
          error: true
        });
        continue;
      }
      execCode = prep.code;
      execInputs = {};
    }

    const res = await runInSandbox({
      code: execCode,
      inputs: execInputs,
      mockPrompt: tc.mockPrompt,
      mockConfirm: tc.mockConfirm,
      targetVars: challenge.targetVar ? [challenge.targetVar] : []
    });

    if (!res.ok) {
      const expectedTarget = challenge.testType === "log" ? tc.expectedLog : tc.expectedVar;
      results.push({
        label: tc.label,
        pass: false,
        inputsSummary,
        expectedRaw: expectedTarget,
        expectedFormatted: formatDisplay(expectedTarget),
        expectedType: getReadableType(expectedTarget),
        actualRaw: res.error,
        actualFormatted: res.error,
        actualType: "runtime error",
        mismatchKind: "error",
        mismatchNote: res.error,
        error: true
      });
      continue;
    }

    if (challenge.testType === "log") {
      const logLines = res.logs.filter((l) => l.type === "log").map((l) => l.text);
      const hasLogs = logLines.length > 0;
      const actualJoined = hasLogs ? logLines.join("\n") : undefined;
      const pass = hasLogs && actualJoined === tc.expectedLog;
      const diag = pass ? { kind: "none", note: "" } : diagnoseMismatch(tc.expectedLog, actualJoined, !hasLogs);

      results.push({
        label: tc.label,
        pass,
        inputsSummary,
        expectedRaw: tc.expectedLog,
        expectedFormatted: formatDisplay(tc.expectedLog),
        expectedType: getReadableType(tc.expectedLog),
        actualRaw: actualJoined,
        actualFormatted: hasLogs ? formatDisplay(actualJoined) : "(no console.log output)",
        actualType: hasLogs ? getReadableType(actualJoined) : "undefined",
        mismatchKind: diag.kind,
        mismatchNote: diag.note,
        error: false
      });
      continue;
    }

    const actualVar = res.vars[challenge.targetVar];
    const varMatch = valuesEqual(actualVar, tc.expectedVar);
    const logLine = res.logs.find((l) => l.type === "log");
    const hasLog = Boolean(logLine);
    let logMatch = true;
    if (challenge.testType === "var_and_log" && tc.expectedLog !== undefined) {
      logMatch = hasLog && logLine.text === tc.expectedLog;
    }

    if (!varMatch) {
      const diag = diagnoseMismatch(tc.expectedVar, actualVar, false);
      results.push({
        label: tc.label,
        pass: false,
        inputsSummary,
        expectedRaw: tc.expectedVar,
        expectedFormatted: formatDisplay(tc.expectedVar),
        expectedType: getReadableType(tc.expectedVar),
        actualRaw: actualVar,
        actualFormatted: formatDisplay(actualVar),
        actualType: getReadableType(actualVar),
        mismatchKind: diag.kind,
        mismatchNote: diag.note,
        error: false
      });
    } else if (!logMatch) {
      const actualLogVal = hasLog ? logLine.text : undefined;
      const diag = diagnoseMismatch(tc.expectedLog, actualLogVal, !hasLog);
      results.push({
        label: tc.label,
        pass: false,
        inputsSummary,
        expectedRaw: tc.expectedLog,
        expectedFormatted: formatDisplay(tc.expectedLog),
        expectedType: `${getReadableType(tc.expectedLog)} (console.log)`,
        actualRaw: actualLogVal,
        actualFormatted: hasLog ? formatDisplay(actualLogVal) : "(no console.log output)",
        actualType: hasLog ? `${getReadableType(actualLogVal)} (console.log)` : "undefined",
        mismatchKind: diag.kind,
        mismatchNote: `Variable \`${challenge.targetVar}\` matched, but console.log failed: ${diag.note}`,
        error: false
      });
    } else {
      results.push({
        label: tc.label,
        pass: true,
        inputsSummary,
        expectedRaw: tc.expectedVar,
        expectedFormatted: formatDisplay(tc.expectedVar),
        expectedType: getReadableType(tc.expectedVar),
        actualRaw: actualVar,
        actualFormatted: formatDisplay(actualVar),
        actualType: getReadableType(actualVar),
        mismatchKind: "none",
        mismatchNote: "",
        error: false
      });
    }
  }
  return results;
}

/**
 * Stateful REPL evaluator for the Interactive JS Terminal (Mode 4)
 */
export function createReplSession() {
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

    const prior = stateCodeHistory.join("\n");
    const isDeclaration = /^\s*(let|const|var)\s+/.test(trimmed);

    try {
      if (isDeclaration) {
        const fn = new Function("console", "alert", "prompt", "confirm", `${prior}\n${trimmed}`);
        fn(fakeConsole, fakeAlert, fakePrompt, fakeConfirm);
        stateCodeHistory.push(trimmed);
        return { ok: true, logs, value: undefined, hasValue: false };
      }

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
  }

  return { runScript, evalReplLine, resetRepl };
}
