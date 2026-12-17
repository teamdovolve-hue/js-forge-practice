/**
 * Token-aware JavaScript Syntax Drill Validator
 * Normalizes harmless formatting (quotes, whitespace, optional semicolons)
 * while catching genuine JS syntax errors and giving targeted feedback.
 */

const KEYWORDS = new Set([
  "let",
  "const",
  "var",
  "if",
  "else",
  "true",
  "false",
  "null",
  "undefined",
  "typeof"
]);

const MULTI_OPS = [
  "===",
  "!==",
  "**=",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "**",
  "==",
  "!=",
  ">=",
  "<=",
  "&&",
  "||",
  "++",
  "--",
  "=>"
];

export function tokenizeJs(code) {
  const tokens = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    const ch = code[i];

    // Whitespace
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Single-line comment
    if (ch === "/" && code[i + 1] === "/") {
      i += 2;
      while (i < len && code[i] !== "\n") i++;
      continue;
    }

    // Multi-line comment
    if (ch === "/" && code[i + 1] === "*") {
      i += 2;
      while (i < len && !(code[i] === "*" && code[i + 1] === "/")) i++;
      i += 2;
      continue;
    }

    // Single or double quoted string
    if (ch === "'" || ch === '"') {
      const quote = ch;
      let val = "";
      const start = i;
      i++;
      while (i < len) {
        if (code[i] === "\\") {
          val += code[i + 1] ?? "";
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          i++;
          break;
        }
        val += code[i++];
      }
      tokens.push({ type: "string", quote, value: val, raw: code.slice(start, i) });
      continue;
    }

    // Backtick template literal
    if (ch === "`") {
      const start = i;
      i++;
      let val = "";
      let depth = 0;
      while (i < len) {
        if (code[i] === "\\") {
          val += code[i] + (code[i + 1] ?? "");
          i += 2;
          continue;
        }
        if (code[i] === "$" && code[i + 1] === "{") {
          depth++;
          val += "${";
          i += 2;
          continue;
        }
        if (code[i] === "}" && depth > 0) {
          depth--;
          val += "}";
          i++;
          continue;
        }
        if (code[i] === "`" && depth === 0) {
          i++;
          break;
        }
        val += code[i++];
      }
      tokens.push({ type: "template", value: val, raw: code.slice(start, i) });
      continue;
    }

    // Number or BigInt
    if (/[0-9]/.test(ch)) {
      const start = i;
      while (i < len && /[0-9._]/.test(code[i])) i++;
      if (code[i] === "n") {
        i++;
        tokens.push({ type: "bigint", value: code.slice(start, i) });
      } else {
        tokens.push({ type: "number", value: code.slice(start, i) });
      }
      continue;
    }

    // Identifier / Keyword
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      while (i < len && /[A-Za-z0-9_$]/.test(code[i])) i++;
      const word = code.slice(start, i);
      tokens.push({ type: KEYWORDS.has(word) ? "keyword" : "ident", value: word });
      continue;
    }

    // Multi-character operators
    const matchedOp = MULTI_OPS.find((op) => code.startsWith(op, i));
    if (matchedOp) {
      tokens.push({ type: "punct", value: matchedOp });
      i += matchedOp.length;
      continue;
    }

    // Single-character operators/punctuators
    tokens.push({ type: "punct", value: ch });
    i++;
  }

  return tokens;
}

export function normalizeTokens(tokens, { normalizeQuotes = true, stripSemicolons = true } = {}) {
  return tokens
    .filter((t) => !(stripSemicolons && t.type === "punct" && t.value === ";"))
    .map((t) => {
      if (t.type === "string" && normalizeQuotes) {
        return JSON.stringify(t.value);
      }
      if (t.type === "string") return t.raw;
      if (t.type === "template") return t.raw;
      return t.value;
    })
    .join(" ");
}

export function findDeclarations(tokens, varName) {
  const decls = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (
      t.type === "keyword" &&
      (t.value === "let" || t.value === "const" || t.value === "var") &&
      tokens[i + 1]?.type === "ident" &&
      tokens[i + 1].value === varName
    ) {
      const hasAssign = tokens[i + 2]?.type === "punct" && tokens[i + 2].value === "=";
      decls.push({ kind: t.value, index: i, hasAssign });
    }
  }
  return decls;
}

export function findAnyDeclarations(tokens) {
  const decls = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (
      t.type === "keyword" &&
      (t.value === "let" || t.value === "const" || t.value === "var") &&
      tokens[i + 1]?.type === "ident"
    ) {
      decls.push({ kind: t.value, name: tokens[i + 1].value, index: i });
    }
  }
  return decls;
}

export function findFunctionCalls(tokens, fnName) {
  const calls = [];
  for (let i = 0; i < tokens.length; i++) {
    if (
      tokens[i].type === "ident" &&
      tokens[i].value === fnName &&
      tokens[i + 1]?.type === "punct" &&
      tokens[i + 1].value === "("
    ) {
      const args = [];
      let currentArg = [];
      let depth = 1;
      let j = i + 2;
      while (j < tokens.length && depth > 0) {
        const tok = tokens[j];
        if (tok.type === "punct" && tok.value === "(") {
          depth++;
          currentArg.push(tok);
        } else if (tok.type === "punct" && tok.value === ")") {
          depth--;
          if (depth > 0) currentArg.push(tok);
        } else if (tok.type === "punct" && tok.value === "," && depth === 1) {
          args.push(currentArg);
          currentArg = [];
        } else {
          currentArg.push(tok);
        }
        j++;
      }
      if (currentArg.length > 0 || args.length > 0) {
        args.push(currentArg);
      }
      calls.push({ index: i, args, closed: depth === 0 });
    }
  }
  return calls;
}

export function hasOperator(tokens, op) {
  return tokens.some((t) => t.type === "punct" && t.value === op);
}

export function hasKeyword(tokens, kw) {
  return tokens.some((t) => t.type === "keyword" && t.value === kw);
}

export function checkDeclarationSpec(tokens, { name, expectedKind }) {
  const matches = findDeclarations(tokens, name);
  if (matches.length === 0) {
    const all = findAnyDeclarations(tokens);
    const wrongKindSame = all.find((d) => d.name === name);
    if (wrongKindSame) {
      return {
        ok: false,
        msg: `Use \`${expectedKind}\` instead of \`${wrongKindSame.kind}\` when declaring \`${name}\`.`
      };
    }
    if (all.length === 1 && all[0].name !== name) {
      return {
        ok: false,
        msg: `Variable name should be \`${name}\` (found \`${all[0].name}\`).`
      };
    }
    return {
      ok: false,
      msg: `Missing \`${expectedKind} ${name} = ...\` declaration.`
    };
  }
  const wrongKind = matches.find((d) => d.kind !== expectedKind);
  if (wrongKind) {
    return {
      ok: false,
      msg: `Use \`${expectedKind}\` instead of \`${wrongKind.kind}\` for \`${name}\`.`
    };
  }
  return { ok: true, matches };
}

export function checkStringArg(argTokens, expectedText, label = "string") {
  if (!argTokens || argTokens.length === 0) {
    return { ok: false, msg: `Missing ${label} argument (expected "${expectedText}").` };
  }
  if (argTokens.length !== 1 || argTokens[0].type !== "string") {
    return { ok: false, msg: `Expected a string literal "${expectedText}" for ${label}.` };
  }
  const actual = argTokens[0].value;
  if (actual === expectedText) {
    return { ok: true };
  }
  if (actual.toLowerCase() === expectedText.toLowerCase()) {
    return {
      ok: true,
      tip: `Valid JS! Minor note: prompt asked for exact casing "${expectedText}" (you wrote "${actual}").`
    };
  }
  return {
    ok: false,
    msg: `Expected ${label} "${expectedText}", but got "${actual}".`
  };
}
