import {
  tokenizeJs,
  checkDeclarationSpec,
  findDeclarations,
  findFunctionCalls,
  hasOperator,
  hasKeyword,
  checkStringArg
} from "../drillValidator.js";

export const CHALLENGES = [
  {
    id: "ch-1",
    chapter: "2.1 / 2.5",
    category: "basics",
    difficulty: "Warmup",
    title: "Template Literal Greeter",
    description:
      'Using the given `userName` and `dayCount`, build the string `"Hello, <userName>! Day <dayCount> of JS."` without using string addition, store it in `greeting`, and log it to the console.',
    providedCode: `let userName = ...;\nlet dayCount = ...;`,
    expectedText:
      'Declare `let greeting` equal to `"Hello, <userName>! Day <dayCount> of JS."` and call `console.log(greeting)`.',
    examples: [
      { input: 'userName = "Arnav", dayCount = 4', output: '"Hello, Arnav! Day 4 of JS."' },
      { input: 'userName = "Ada", dayCount = 1', output: '"Hello, Ada! Day 1 of JS."' }
    ],
    starterCode: `"use strict";
// Given: userName, dayCount

`,
    hint1: "Template literals use backticks (`...`) to embed variables cleanly without `+`.",
    hint2: "let greeting = `Hello, ${userName}! Day ${dayCount} of JS.`;",
    solution: `"use strict";

let greeting = \`Hello, \${userName}! Day \${dayCount} of JS.\`;
console.log(greeting);`,
    testType: "var_and_log",
    targetVar: "greeting",
    tests: [
      {
        label: "Arnav on Day 4",
        inputs: { userName: "Arnav", dayCount: 4 },
        expectedVar: "Hello, Arnav! Day 4 of JS.",
        expectedLog: "Hello, Arnav! Day 4 of JS."
      },
      {
        label: "Ada on Day 1",
        inputs: { userName: "Ada", dayCount: 1 },
        expectedVar: "Hello, Ada! Day 1 of JS.",
        expectedLog: "Hello, Ada! Day 1 of JS."
      }
    ]
  },
  {
    id: "ch-2",
    chapter: "2.3 / 2.4",
    category: "basics",
    difficulty: "Warmup",
    title: "Strict Variable Swap",
    description:
      'Swap the values stored in `a` and `b`, then store the formatted text `"a=<new_a>, b=<new_b>"` in `result`.',
    providedCode: `let a = ...;\nlet b = ...;`,
    expectedText:
      "`a` should hold the original `b`, `b` should hold the original `a`, and `result` should match `a=${a}, b=${b}`.",
    examples: [
      { input: "a = 10, b = 25", output: 'result = "a=25, b=10"' },
      { input: 'a = "first", b = "second"', output: 'result = "a=second, b=first"' }
    ],
    starterCode: `"use strict";
// Given: a, b

`,
    hint1: "If you assign `a = b` directly, the original value of `a` is lost. Save it in a temporary variable `let temp = a;` first.",
    hint2: "let temp = a;\na = b;\nb = temp;\nlet result = `a=${a}, b=${b}`;",
    solution: `"use strict";

let temp = a;
a = b;
b = temp;
let result = \`a=\${a}, b=\${b}\`;
console.log(result);`,
    testType: "var",
    targetVar: "result",
    tests: [
      { label: "Numbers 10 and 25", inputs: { a: 10, b: 25 }, expectedVar: "a=25, b=10" },
      { label: "Strings swap", inputs: { a: "first", b: "second" }, expectedVar: "a=second, b=first" },
      { label: "Zero and boolean", inputs: { a: 0, b: true }, expectedVar: "a=true, b=0" }
    ]
  },
  {
    id: "ch-3",
    chapter: "2.5",
    category: "types",
    difficulty: "Warmup",
    title: "Data Type Inspector",
    description:
      'Find the JavaScript data type of `value`, then store `"<type>:<stringValue>"` in `report`. Watch out for special values like `null`!',
    providedCode: `let value = ...;`,
    expectedText:
      'Set `let report` to `${typeof value}:${String(value)}`. Log it if you want to verify.',
    examples: [
      { input: "value = 42", output: '"number:42"' },
      { input: "value = null", output: '"object:null"' },
      { input: "value = undefined", output: '"undefined:undefined"' }
    ],
    starterCode: `"use strict";
// Given: value

`,
    hint1: "Use `typeof value` to read the type name, and `String(value)` to convert `value` safely (even for `null` and `undefined`).",
    hint2: "let typeName = typeof value;\nlet report = `${typeName}:${String(value)}`;",
    solution: `"use strict";

let typeName = typeof value;
let report = \`\${typeName}:\${String(value)}\`;
console.log(report);`,
    testType: "var",
    targetVar: "report",
    tests: [
      { label: "Number 42", inputs: { value: 42 }, expectedVar: "number:42" },
      { label: "Null quirk", inputs: { value: null }, expectedVar: "object:null" },
      { label: "Undefined", inputs: { value: undefined }, expectedVar: "undefined:undefined" },
      { label: "BigInt 10n", inputs: { value: 10n }, expectedVar: "bigint:10" }
    ]
  },
  {
    id: "ch-4",
    chapter: "2.7",
    category: "types",
    difficulty: "Medium",
    title: "Strict Numeric & Truthy Converter",
    description:
      'Convert `rawInput` into a number (`num`), check whether the original `rawInput` is truthy (`rawBool`), and check whether the converted `num` is truthy (`numBool`). Store `"num=<num>,rawBool=<rawBool>,numBool=<numBool>"` in `summary`.',
    providedCode: `let rawInput = ...;`,
    expectedText:
      "Compute `Number(rawInput)`, `Boolean(rawInput)`, and `Boolean(Number(rawInput))` and format them in `summary`.",
    examples: [
      { input: 'rawInput = "0"', output: '"num=0,rawBool=true,numBool=false"' },
      { input: 'rawInput = "  25  "', output: '"num=25,rawBool=true,numBool=true"' },
      { input: 'rawInput = ""', output: '"num=0,rawBool=false,numBool=false"' }
    ],
    starterCode: `"use strict";
// Given: rawInput

`,
    hint1: 'Use `Number(...)` for numeric conversion and `Boolean(...)` for boolean conversion. Remember: non-empty string `"0"` is truthy, while number `0` is falsy.',
    hint2: "let num = Number(rawInput);\nlet rawBool = Boolean(rawInput);\nlet numBool = Boolean(num);\nlet summary = `num=${num},rawBool=${rawBool},numBool=${numBool}`;",
    solution: `"use strict";

let num = Number(rawInput);
let rawBool = Boolean(rawInput);
let numBool = Boolean(num);
let summary = \`num=\${num},rawBool=\${rawBool},numBool=\${numBool}\`;
console.log(summary);`,
    testType: "var",
    targetVar: "summary",
    tests: [
      { label: 'String "0" trap', inputs: { rawInput: "0" }, expectedVar: "num=0,rawBool=true,numBool=false" },
      { label: 'Whitespace "  25  "', inputs: { rawInput: "  25  " }, expectedVar: "num=25,rawBool=true,numBool=true" },
      { label: 'Empty string ""', inputs: { rawInput: "" }, expectedVar: "num=0,rawBool=false,numBool=false" },
      { label: 'Non-numeric "abc"', inputs: { rawInput: "abc" }, expectedVar: "num=NaN,rawBool=true,numBool=false" }
    ]
  },
  {
    id: "ch-5",
    chapter: "2.7 / 2.8",
    category: "operators",
    difficulty: "Medium",
    title: "Bill & Tip Split Calculator",
    description:
      "Given `billText` (string), `tipPercentText` (string), and `people` (number), add the percentage tip to the bill and divide evenly among everyone. Store the final numeric share in `perPerson`.",
    providedCode: `let billText = ...;\nlet tipPercentText = ...;\nlet people = ...;`,
    expectedText:
      "`let perPerson` should equal `(bill + bill * tipPercent / 100) / people` as a number.",
    examples: [
      { input: 'billText = "500", tipPercentText = "10", people = 5', output: "perPerson = 110" },
      { input: 'billText = "200", tipPercentText = "15", people = 2', output: "perPerson = 115" }
    ],
    starterCode: `"use strict";
// Given: billText, tipPercentText, people

`,
    hint1: "Convert both string inputs with `Number(...)` or unary `+` before adding so JS performs math instead of string concatenation.",
    hint2: "let bill = Number(billText);\nlet tipPercent = Number(tipPercentText);\nlet total = bill + (bill * tipPercent) / 100;\nlet perPerson = total / people;",
    solution: `"use strict";

let bill = Number(billText);
let tipPercent = Number(tipPercentText);
let total = bill + (bill * tipPercent) / 100;
let perPerson = total / people;
console.log(perPerson);`,
    testType: "var",
    targetVar: "perPerson",
    tests: [
      { label: "500 + 10% / 5", inputs: { billText: "500", tipPercentText: "10", people: 5 }, expectedVar: 110 },
      { label: "200 + 15% / 2", inputs: { billText: "200", tipPercentText: "15", people: 2 }, expectedVar: 115 },
      { label: "Zero tip", inputs: { billText: "300", tipPercentText: "0", people: 3 }, expectedVar: 100 }
    ]
  },
  {
    id: "ch-6",
    chapter: "2.8",
    category: "operators",
    difficulty: "Medium",
    title: "Prefix vs Postfix Sequencer",
    description:
      "Starting from `start`, first increment it and store the new value in `first`. Next, assign `second` to the current value of `start` while incrementing `start` right after. Finally, store the sum of `first`, `second`, and the final `start` in `total`.",
    providedCode: `let start = ...;`,
    expectedText:
      "Trace prefix vs postfix carefully and store the final sum in `let total`.",
    examples: [
      { input: "start = 1", output: "first=2, second=2, start=3 -> total = 7" },
      { input: "start = 5", output: "first=6, second=6, start=7 -> total = 19" }
    ],
    starterCode: `"use strict";
// Given: start

`,
    hint1: "Prefix (`++start`) increments first and returns the NEW value. Postfix (`start++`) returns the OLD value, then increments.",
    hint2: "let first = ++start;\nlet second = start++;\nlet total = first + second + start;",
    solution: `"use strict";

let first = ++start;
let second = start++;
let total = first + second + start;
console.log(first, second, start, total);`,
    testType: "var",
    targetVar: "total",
    tests: [
      { label: "start = 1", inputs: { start: 1 }, expectedVar: 7 },
      { label: "start = 5", inputs: { start: 5 }, expectedVar: 19 },
      { label: "start = 0", inputs: { start: 0 }, expectedVar: 4 }
    ]
  },
  {
    id: "ch-7",
    chapter: "2.8",
    category: "operators",
    difficulty: "Medium",
    title: "Digit Extractor",
    description:
      'Using only math operators (no strings), extract the last digit of positive integer `num`, square that last digit, and find the remaining leading digits. Store `"prefix=<prefix>,lastSq=<lastSq>"` in `result`.',
    providedCode: `let num = ...;`,
    expectedText:
      "Use `%` to get the last digit, subtract it and divide by `10` for `prefix`, and use `**` to square the last digit.",
    examples: [
      { input: "num = 472", output: '"prefix=47,lastSq=4"' },
      { input: "num = 89", output: '"prefix=8,lastSq=81"' }
    ],
    starterCode: `"use strict";
// Given: num

`,
    hint1: "The remainder operator (`%`) with `10` gives the last digit. Subtract it from `num` and divide by `10` for `prefix`, then square with `**`.",
    hint2: "let lastDigit = num % 10;\nlet prefix = (num - lastDigit) / 10;\nlet lastSq = lastDigit ** 2;\nlet result = `prefix=${prefix},lastSq=${lastSq}`;",
    solution: `"use strict";

let lastDigit = num % 10;
let prefix = (num - lastDigit) / 10;
let lastSq = lastDigit ** 2;
let result = \`prefix=\${prefix},lastSq=\${lastSq}\`;
console.log(result);`,
    testType: "var",
    targetVar: "result",
    tests: [
      { label: "472", inputs: { num: 472 }, expectedVar: "prefix=47,lastSq=4" },
      { label: "89", inputs: { num: 89 }, expectedVar: "prefix=8,lastSq=81" },
      { label: "Single digit 7", inputs: { num: 7 }, expectedVar: "prefix=0,lastSq=49" }
    ]
  },
  {
    id: "ch-8",
    chapter: "2.8",
    category: "operators",
    difficulty: "Tricky",
    title: "Compound Balance Ledger",
    description:
      "Update `balance` in exact order: add `deposit`, subtract `fee`, then multiply by `multiplier`. Finally, if the resulting `balance` is strictly above `100`, deduct a tax of `5`.",
    providedCode: `let balance = ...;\nlet deposit = ...;\nlet fee = ...;\nlet multiplier = ...;`,
    expectedText:
      "Update `balance` in place and make sure the final value is stored back in `balance`.",
    examples: [
      { input: "balance = 50, deposit = 60, fee = 10, multiplier = 2", output: "balance = 195" },
      { input: "balance = 20, deposit = 30, fee = 10, multiplier = 2", output: "balance = 80" }
    ],
    starterCode: `"use strict";
// Given: balance, deposit, fee, multiplier

`,
    hint1: "Use modify-in-place operators (`+=`, `-=`, `*=`) in order, then check `if (balance > 100)`.",
    hint2: "balance += deposit;\nbalance -= fee;\nbalance *= multiplier;\nif (balance > 100) balance -= 5;",
    solution: `"use strict";

balance += deposit;
balance -= fee;
balance *= multiplier;
if (balance > 100) {
  balance -= 5;
}
console.log(balance);`,
    testType: "var",
    targetVar: "balance",
    tests: [
      { label: "Over 100 (tax applied)", inputs: { balance: 50, deposit: 60, fee: 10, multiplier: 2 }, expectedVar: 195 },
      { label: "Under 100 (no tax)", inputs: { balance: 20, deposit: 30, fee: 10, multiplier: 2 }, expectedVar: 80 },
      { label: "Exactly 100 (no tax)", inputs: { balance: 40, deposit: 20, fee: 10, multiplier: 2 }, expectedVar: 100 }
    ]
  },
  {
    id: "ch-9",
    chapter: "2.9",
    category: "comparisons",
    difficulty: "Medium",
    title: "Strict vs Loose Equality Auditor",
    description:
      'Compare `a` and `b` in three ways: loose equality, strict equality, and whether both have the same data type. Store `"loose=<bool>,strict=<bool>,sameType=<bool>"` in `report`.',
    providedCode: `let a = ...;\nlet b = ...;`,
    expectedText:
      "Compute `a == b`, `a === b`, and `typeof a === typeof b` and format `report`.",
    examples: [
      { input: 'a = 0, b = false', output: '"loose=true,strict=false,sameType=false"' },
      { input: 'a = null, b = undefined', output: '"loose=true,strict=false,sameType=false"' },
      { input: 'a = "5", b = "5"', output: '"loose=true,strict=true,sameType=true"' }
    ],
    starterCode: `"use strict";
// Given: a, b

`,
    hint1: "Use `==` for loose equality, `===` for strict equality, and compare `typeof a` with `typeof b` using `===`.",
    hint2: "let loose = a == b;\nlet strict = a === b;\nlet sameType = typeof a === typeof b;\nlet report = `loose=${loose},strict=${strict},sameType=${sameType}`;",
    solution: `"use strict";

let loose = a == b;
let strict = a === b;
let sameType = typeof a === typeof b;
let report = \`loose=\${loose},strict=\${strict},sameType=\${sameType}\`;
console.log(report);`,
    testType: "var",
    targetVar: "report",
    tests: [
      { label: "0 vs false", inputs: { a: 0, b: false }, expectedVar: "loose=true,strict=false,sameType=false" },
      { label: "null vs undefined", inputs: { a: null, b: undefined }, expectedVar: "loose=true,strict=false,sameType=false" },
      { label: "null vs 0", inputs: { a: null, b: 0 }, expectedVar: "loose=false,strict=false,sameType=false" },
      { label: "Identical strings", inputs: { a: "5", b: "5" }, expectedVar: "loose=true,strict=true,sameType=true" }
    ]
  },
  {
    id: "ch-10",
    chapter: "2.9 / 2.10",
    category: "comparisons",
    difficulty: "Tricky",
    title: "Numeric String Comparator Trap",
    description:
      'Compare the numeric values of `left` and `right` (either may be given as a string like `"12"`). Set `verdict` to `"left"` if `left` is larger, `"right"` if `right` is larger, or `"equal"` if they match.',
    providedCode: `let left = ...;\nlet right = ...;`,
    expectedText:
      'Convert `left` and `right` to numbers first, then assign `let verdict` to `"left"`, `"right"`, or `"equal"`.',
    examples: [
      { input: 'left = "2", right = "12"', output: 'verdict = "right"' },
      { input: 'left = "100", right = 20', output: 'verdict = "left"' },
      { input: 'left = "05", right = 5', output: 'verdict = "equal"' }
    ],
    starterCode: `"use strict";
// Given: left, right

`,
    hint1: 'Strings compare dictionary-style (`"2" > "12"` is true!), so convert both with `Number(...)` before comparing with `if / else if / else`.',
    hint2: 'let numLeft = Number(left);\nlet numRight = Number(right);\nlet verdict;\nif (numLeft > numRight) {\n  verdict = "left";\n} else if (numRight > numLeft) {\n  verdict = "right";\n} else {\n  verdict = "equal";\n}',
    solution: `"use strict";

let numLeft = Number(left);
let numRight = Number(right);
let verdict;

if (numLeft > numRight) {
  verdict = "left";
} else if (numRight > numLeft) {
  verdict = "right";
} else {
  verdict = "equal";
}
console.log(verdict);`,
    testType: "var",
    targetVar: "verdict",
    tests: [
      { label: '"2" vs "12" (classic trap)', inputs: { left: "2", right: "12" }, expectedVar: "right" },
      { label: '"100" vs 20', inputs: { left: "100", right: 20 }, expectedVar: "left" },
      { label: '"05" vs 5', inputs: { left: "05", right: 5 }, expectedVar: "equal" },
      { label: "-3 vs -10", inputs: { left: -3, right: -10 }, expectedVar: "left" }
    ]
  },
  {
    id: "ch-11",
    chapter: "2.10",
    category: "conditionals",
    difficulty: "Medium",
    title: "Ticket Tier Pricing",
    description:
      "Determine `ticketPrice` from `age`: under 5 is free (`0`), ages 5 through 17 cost `120`, ages 18 through 59 cost `250`, and 60 or older costs `150`.",
    providedCode: `let age = ...;`,
    expectedText: "Assign the numeric price to `let ticketPrice`.",
    examples: [
      { input: "age = 4", output: "ticketPrice = 0" },
      { input: "age = 17", output: "ticketPrice = 120" },
      { input: "age = 18", output: "ticketPrice = 250" },
      { input: "age = 60", output: "ticketPrice = 150" }
    ],
    starterCode: `"use strict";
// Given: age

`,
    hint1: "Chain `if / else if / else` from the lowest threshold (`age < 5`) upward so each branch covers a clean range.",
    hint2: "let ticketPrice;\nif (age < 5) {\n  ticketPrice = 0;\n} else if (age < 18) {\n  ticketPrice = 120;\n} else if (age < 60) {\n  ticketPrice = 250;\n} else {\n  ticketPrice = 150;\n}",
    solution: `"use strict";

let ticketPrice;
if (age < 5) {
  ticketPrice = 0;
} else if (age < 18) {
  ticketPrice = 120;
} else if (age < 60) {
  ticketPrice = 250;
} else {
  ticketPrice = 150;
}
console.log(ticketPrice);`,
    testType: "var",
    targetVar: "ticketPrice",
    tests: [
      { label: "Age 4 (free)", inputs: { age: 4 }, expectedVar: 0 },
      { label: "Age 5 (boundary)", inputs: { age: 5 }, expectedVar: 120 },
      { label: "Age 17", inputs: { age: 17 }, expectedVar: 120 },
      { label: "Age 18 (adult boundary)", inputs: { age: 18 }, expectedVar: 250 },
      { label: "Age 60 (senior boundary)", inputs: { age: 60 }, expectedVar: 150 }
    ]
  },
  {
    id: "ch-12",
    chapter: "2.10",
    category: "conditionals",
    difficulty: "Medium",
    title: "Tiered Score Grader",
    description:
      'Set `grade` based on `score`: 90 or above gets `"S"`, 75 or above gets `"A"`, 50 or above gets `"B"`, and anything below 50 gets `"Fail"`.',
    providedCode: `let score = ...;`,
    expectedText: "Assign `let grade` using chained `? :` expressions.",
    examples: [
      { input: "score = 92", output: 'grade = "S"' },
      { input: "score = 75", output: 'grade = "A"' },
      { input: "score = 49", output: 'grade = "Fail"' }
    ],
    starterCode: `"use strict";
// Given: score

`,
    hint1: "Try chaining ternary (`? :`) conditions from highest score to lowest, or use `if / else if / else`.",
    hint2: 'let grade =\n  score >= 90 ? "S" :\n  score >= 75 ? "A" :\n  score >= 50 ? "B" :\n  "Fail";',
    solution: `"use strict";

let grade =
  score >= 90 ? "S" :
  score >= 75 ? "A" :
  score >= 50 ? "B" :
  "Fail";
console.log(grade);`,
    testType: "var",
    targetVar: "grade",
    tests: [
      { label: "90 -> S", inputs: { score: 90 }, expectedVar: "S" },
      { label: "75 -> A", inputs: { score: 75 }, expectedVar: "A" },
      { label: "50 -> B", inputs: { score: 50 }, expectedVar: "B" },
      { label: "49 -> Fail", inputs: { score: 49 }, expectedVar: "Fail" }
    ]
  },
  {
    id: "ch-13",
    chapter: "2.8 / 2.10",
    category: "conditionals",
    difficulty: "Medium",
    title: "Sign & Parity Classifier",
    description:
      'Classify integer `n` by sign (`"positive"`, `"negative"`, or `"zero"`) and parity (`"even"` or `"odd"`), then store `"<sign>:<parity>"` in `classification`.',
    providedCode: `let n = ...;`,
    expectedText:
      'Set `let classification` to `"positive:even"`, `"negative:odd"`, `"zero:even"`, etc.',
    examples: [
      { input: "n = 8", output: '"positive:even"' },
      { input: "n = -7", output: '"negative:odd"' },
      { input: "n = 0", output: '"zero:even"' }
    ],
    starterCode: `"use strict";
// Given: n

`,
    hint1: "Check `n > 0`, `n < 0`, and `else` for sign. For parity, check whether the remainder when divided by `2` (`n % 2`) is `0`.",
    hint2: 'let sign = n > 0 ? "positive" : n < 0 ? "negative" : "zero";\nlet parity = (n % 2 === 0) ? "even" : "odd";\nlet classification = `${sign}:${parity}`;',
    solution: `"use strict";

let sign;
if (n > 0) {
  sign = "positive";
} else if (n < 0) {
  sign = "negative";
} else {
  sign = "zero";
}

let parity = n % 2 === 0 ? "even" : "odd";
let classification = \`\${sign}:\${parity}\`;
console.log(classification);`,
    testType: "var",
    targetVar: "classification",
    tests: [
      { label: "8 (positive even)", inputs: { n: 8 }, expectedVar: "positive:even" },
      { label: "-7 (negative odd)", inputs: { n: -7 }, expectedVar: "negative:odd" },
      { label: "-4 (negative even)", inputs: { n: -4 }, expectedVar: "negative:even" },
      { label: "0 (zero even)", inputs: { n: 0 }, expectedVar: "zero:even" }
    ]
  },
  {
    id: "ch-14",
    chapter: "2.5 / 2.7 / 2.10",
    category: "types",
    difficulty: "Medium",
    title: "Truthy vs Falsy Gatekeeper",
    description:
      'Check whether `raw` is truthy or falsy in JavaScript, and set `status` to `"ALLOWED"` when truthy or `"BLOCKED"` when falsy.',
    providedCode: `let raw = ...;`,
    expectedText:
      'Assign `let status` to `"ALLOWED"` or `"BLOCKED"`. Remember `"0"` and `" "` are truthy!',
    examples: [
      { input: 'raw = "0"', output: 'status = "ALLOWED"' },
      { input: "raw = 0", output: 'status = "BLOCKED"' },
      { input: 'raw = ""', output: 'status = "BLOCKED"' }
    ],
    starterCode: `"use strict";
// Given: raw

`,
    hint1: 'Only 6 values are falsy (`false`, `0`, `""`, `null`, `undefined`, `NaN` — plus `0n` / `-0`). Pass `raw` to `Boolean(raw)` or an `if` / ternary.',
    hint2: 'let status = Boolean(raw) ? "ALLOWED" : "BLOCKED";',
    solution: `"use strict";

let status = Boolean(raw) ? "ALLOWED" : "BLOCKED";
console.log(status);`,
    testType: "var",
    targetVar: "status",
    tests: [
      { label: 'String "0" is truthy', inputs: { raw: "0" }, expectedVar: "ALLOWED" },
      { label: 'Space " " is truthy', inputs: { raw: " " }, expectedVar: "ALLOWED" },
      { label: "Number 0 is falsy", inputs: { raw: 0 }, expectedVar: "BLOCKED" },
      { label: "NaN is falsy", inputs: { raw: NaN }, expectedVar: "BLOCKED" },
      { label: "null is falsy", inputs: { raw: null }, expectedVar: "BLOCKED" }
    ]
  },
  {
    id: "ch-15",
    chapter: "2.8 / 2.10",
    category: "conditionals",
    difficulty: "Tricky",
    title: "Leap Year Checker",
    description:
      "Determine whether `year` is a leap year and store boolean `true` or `false` in `isLeap`. A year is a leap year if divisible by 400, or divisible by 4 unless it is divisible by 100.",
    providedCode: `let year = ...;`,
    expectedText: "Set `let isLeap` to boolean `true` or `false`.",
    examples: [
      { input: "year = 2000", output: "isLeap = true" },
      { input: "year = 1900", output: "isLeap = false" },
      { input: "year = 2024", output: "isLeap = true" },
      { input: "year = 2023", output: "isLeap = false" }
    ],
    starterCode: `"use strict";
// Given: year

`,
    hint1: "Check divisibility with `%` in order: `year % 400 === 0` (true), then `year % 100 === 0` (false), then `year % 4 === 0` (true), else false.",
    hint2: "let isLeap;\nif (year % 400 === 0) {\n  isLeap = true;\n} else if (year % 100 === 0) {\n  isLeap = false;\n} else if (year % 4 === 0) {\n  isLeap = true;\n} else {\n  isLeap = false;\n}",
    solution: `"use strict";

let isLeap;
if (year % 400 === 0) {
  isLeap = true;
} else if (year % 100 === 0) {
  isLeap = false;
} else if (year % 4 === 0) {
  isLeap = true;
} else {
  isLeap = false;
}
console.log(isLeap);`,
    testType: "var",
    targetVar: "isLeap",
    tests: [
      { label: "2000 (divisible by 400)", inputs: { year: 2000 }, expectedVar: true },
      { label: "1900 (century, not 400)", inputs: { year: 1900 }, expectedVar: false },
      { label: "2024 (divisible by 4)", inputs: { year: 2024 }, expectedVar: true },
      { label: "2023 (common year)", inputs: { year: 2023 }, expectedVar: false }
    ]
  },
  {
    id: "ch-16",
    chapter: "2.7 / 2.8 / 2.10",
    category: "operators",
    difficulty: "Tricky",
    title: "MM:SS Clock Formatter",
    description:
      'Convert `totalSeconds` into a two-digit `"MM:SS"` string stored in `formatted` without using string padding methods.',
    providedCode: `let totalSeconds = ...;`,
    expectedText:
      'Set `let formatted` to `"02:05"` for `125`, `"00:09"` for `9`, etc.',
    examples: [
      { input: "totalSeconds = 125", output: 'formatted = "02:05"' },
      { input: "totalSeconds = 9", output: 'formatted = "00:09"' },
      { input: "totalSeconds = 600", output: 'formatted = "10:00"' }
    ],
    starterCode: `"use strict";
// Given: totalSeconds

`,
    hint1: 'Use `% 60` for `seconds` and `(totalSeconds - seconds) / 60` for `minutes`. If a value is `< 10`, prepend `"0"`, otherwise convert with `String(...)`.',
    hint2: 'let seconds = totalSeconds % 60;\nlet minutes = (totalSeconds - seconds) / 60;\nlet minText = minutes < 10 ? "0" + minutes : String(minutes);\nlet secText = seconds < 10 ? "0" + seconds : String(seconds);\nlet formatted = `${minText}:${secText}`;',
    solution: `"use strict";

let seconds = totalSeconds % 60;
let minutes = (totalSeconds - seconds) / 60;

let minText = minutes < 10 ? "0" + minutes : String(minutes);
let secText = seconds < 10 ? "0" + seconds : String(seconds);
let formatted = \`\${minText}:\${secText}\`;
console.log(formatted);`,
    testType: "var",
    targetVar: "formatted",
    tests: [
      { label: "125s -> 02:05", inputs: { totalSeconds: 125 }, expectedVar: "02:05" },
      { label: "9s -> 00:09", inputs: { totalSeconds: 9 }, expectedVar: "00:09" },
      { label: "600s -> 10:00", inputs: { totalSeconds: 600 }, expectedVar: "10:00" },
      { label: "0s -> 00:00", inputs: { totalSeconds: 0 }, expectedVar: "00:00" }
    ]
  },
  {
    id: "ch-17",
    chapter: "2.6 / 2.10",
    category: "interaction",
    difficulty: "Medium",
    title: "Prompt & Confirm Auth Flow",
    description:
      'Ask the user for their username via a prompt dialog (`"Enter username:"`). If cancelled, set `message` to `"Cancelled"`; if submitted empty, set it to `"Empty name"`; otherwise ask for confirmation (`"Continue?"`) and set `message` to `"Welcome, <name>!"` if confirmed or `"Aborted"` if declined.',
    providedCode: `// Simulated prompt() and confirm() are provided in tests!`,
    expectedText:
      "Handle `null` (Cancel), `\"\"` (empty string), and `confirm()` boolean properly in `let message`.",
    examples: [
      { input: 'prompt -> "Arnav", confirm -> true', output: 'message = "Welcome, Arnav!"' },
      { input: 'prompt -> "Arnav", confirm -> false', output: 'message = "Aborted"' },
      { input: "prompt -> null", output: 'message = "Cancelled"' },
      { input: 'prompt -> ""', output: 'message = "Empty name"' }
    ],
    starterCode: `"use strict";

`,
    hint1: "`prompt(...)` returns `null` when cancelled and `\"\"` when empty. Check `name === null` first, then `name === ''`, then call `confirm(...)`.",
    hint2: 'let name = prompt("Enter username:");\nlet message;\nif (name === null) {\n  message = "Cancelled";\n} else if (name === "") {\n  message = "Empty name";\n} else {\n  let ok = confirm("Continue?");\n  message = ok ? `Welcome, ${name}!` : "Aborted";\n}',
    solution: `"use strict";

let name = prompt("Enter username:");
let message;

if (name === null) {
  message = "Cancelled";
} else if (name === "") {
  message = "Empty name";
} else {
  let ok = confirm("Continue?");
  message = ok ? \`Welcome, \${name}!\` : "Aborted";
}
console.log(message);`,
    testType: "var",
    targetVar: "message",
    tests: [
      { label: "Valid user + Confirm true", inputs: {}, mockPrompt: "Arnav", mockConfirm: true, expectedVar: "Welcome, Arnav!" },
      { label: "Valid user + Confirm false", inputs: {}, mockPrompt: "Arnav", mockConfirm: false, expectedVar: "Aborted" },
      { label: "User pressed Cancel (null)", inputs: {}, mockPrompt: null, mockConfirm: true, expectedVar: "Cancelled" },
      { label: "User submitted empty string", inputs: {}, mockPrompt: "", mockConfirm: true, expectedVar: "Empty name" }
    ]
  },
  {
    id: "ch-18",
    chapter: "2.2 – 2.10",
    category: "interaction",
    difficulty: "Tricky",
    title: "Strict Member Checkout",
    description:
      "Given `basePrice` (a numeric string), `extraFee` (a number), and `isMember` (a boolean), compute the numeric total by adding the price and fee, then subtract a `15` discount only when `isMember` is strictly true. Store the result in `finalPrice`.",
    providedCode: `let basePrice = ...; // string like "100"\nlet extraFee = ...;  // number like 20\nlet isMember = ...;  // boolean`,
    expectedText:
      "`finalPrice` should equal `Number(basePrice) + extraFee`, minus `15` if `isMember === true`.",
    examples: [
      { input: 'basePrice = "100", extraFee = 20, isMember = true', output: "finalPrice = 105" },
      { input: 'basePrice = "80", extraFee = 10, isMember = false', output: "finalPrice = 90" }
    ],
    starterCode: `"use strict";
// Given: basePrice, extraFee, isMember

`,
    hint1: "Declare every variable with `let`/`const` for strict mode, convert `basePrice` with `Number(...)` before adding, and compare `isMember === true` (not `=`).",
    hint2: "let subtotal = Number(basePrice) + extraFee;\nlet discount = isMember === true ? 15 : 0;\nlet finalPrice = subtotal - discount;",
    solution: `"use strict";

let subtotal = Number(basePrice) + extraFee;

let discount = 0;
if (isMember === true) {
  discount = 15;
}

let finalPrice = subtotal - discount;
console.log(finalPrice);`,
    testType: "var",
    targetVar: "finalPrice",
    tests: [
      { label: "Member discount applied", inputs: { basePrice: "100", extraFee: 20, isMember: true }, expectedVar: 105 },
      { label: "Non-member (no discount)", inputs: { basePrice: "80", extraFee: 10, isMember: false }, expectedVar: 90 },
      { label: "Zero fee non-member", inputs: { basePrice: "50", extraFee: 0, isMember: false }, expectedVar: 50 }
    ]
  },
  {
    id: "ch-19",
    chapter: "2.11",
    category: "logical",
    difficulty: "Medium",
    title: "Default Theme Selector",
    description:
      'Pick the first truthy theme among `customTheme`, `savedTheme`, and `systemTheme`, falling back to `"light"` if all three are empty or unset. Store the chosen theme in `activeTheme`.',
    providedCode: `let customTheme = ...;\nlet savedTheme = ...;\nlet systemTheme = ...;`,
    expectedText:
      'Assign `let activeTheme` using `||` chaining (`customTheme || savedTheme || systemTheme || "light"`).',
    examples: [
      { input: 'customTheme = "", savedTheme = "ocean", systemTheme = "dark"', output: 'activeTheme = "ocean"' },
      { input: 'customTheme = null, savedTheme = "", systemTheme = undefined', output: 'activeTheme = "light"' }
    ],
    starterCode: `"use strict";
// Given: customTheme, savedTheme, systemTheme

`,
    hint1: "Chaining values with logical OR (`||`) evaluates left to right and returns the FIRST truthy value.",
    hint2: 'let activeTheme = customTheme || savedTheme || systemTheme || "light";',
    solution: `"use strict";

let activeTheme = customTheme || savedTheme || systemTheme || "light";
console.log(activeTheme);`,
    testType: "var",
    targetVar: "activeTheme",
    tests: [
      { label: "Second option truthy", inputs: { customTheme: "", savedTheme: "ocean", systemTheme: "dark" }, expectedVar: "ocean" },
      { label: "All falsy -> fallback", inputs: { customTheme: null, savedTheme: "", systemTheme: undefined }, expectedVar: "light" },
      { label: "First option wins", inputs: { customTheme: "midnight", savedTheme: "ocean", systemTheme: "dark" }, expectedVar: "midnight" }
    ]
  },
  {
    id: "ch-20",
    chapter: "2.11",
    category: "logical",
    difficulty: "Medium",
    title: "Role & Status Access Gate",
    description:
      'Set `canEnter` to boolean `true` only when `role` is `"admin"` or `"editor"`, `isVerified` is truthy, and `isSuspended` is falsy.',
    providedCode: `let role = ...;\nlet isVerified = ...;\nlet isSuspended = ...;`,
    expectedText:
      "Compute a boolean `let canEnter` (`true` or `false`) using `||`, `&&`, and `!`.",
    examples: [
      { input: 'role = "editor", isVerified = true, isSuspended = false', output: "canEnter = true" },
      { input: 'role = "admin", isVerified = true, isSuspended = true', output: "canEnter = false" },
      { input: 'role = "guest", isVerified = true, isSuspended = false', output: "canEnter = false" }
    ],
    starterCode: `"use strict";
// Given: role, isVerified, isSuspended

`,
    hint1: "Combine `||`, `&&`, and `!`. Wrap the role check in parentheses because `&&` has higher precedence than `||`.",
    hint2: 'let canEnter = (role === "admin" || role === "editor") && Boolean(isVerified) && !isSuspended;',
    solution: `"use strict";

let canEnter = (role === "admin" || role === "editor") && Boolean(isVerified) && !isSuspended;
console.log(canEnter);`,
    testType: "var",
    targetVar: "canEnter",
    tests: [
      { label: "Verified editor, active", inputs: { role: "editor", isVerified: true, isSuspended: false }, expectedVar: true },
      { label: "Suspended admin", inputs: { role: "admin", isVerified: true, isSuspended: true }, expectedVar: false },
      { label: "Unverified admin", inputs: { role: "admin", isVerified: false, isSuspended: false }, expectedVar: false },
      { label: "Guest user", inputs: { role: "guest", isVerified: true, isSuspended: false }, expectedVar: false }
    ]
  },
  {
    id: "ch-21",
    chapter: "2.11",
    category: "logical",
    difficulty: "Tricky",
    title: "Precedence & Short-Circuit Value",
    description:
      'Evaluate `a` OR (`b` AND `c`) using logical operators (preserving the short-circuit value), store that raw result in `raw`, store its strict boolean equivalent in `boolVal`, and store `"<raw>:<type>:<boolVal>"` in `summary`.',
    providedCode: `let a = ...;\nlet b = ...;\nlet c = ...;`,
    expectedText:
      "Trace `a || b && c` carefully (`&&` binds tighter than `||`) and store the formatted string in `summary`.",
    examples: [
      { input: "a = null, b = 2, c = 3", output: '"3:number:true"' },
      { input: 'a = "ok", b = 0, c = 5', output: '"ok:string:true"' },
      { input: "a = 0, b = null, c = 5", output: '"null:object:false"' }
    ],
    starterCode: `"use strict";
// Given: a, b, c

`,
    hint1: "`&&` runs before `||`, so `a || b && c` evaluates as `a || (b && c)`. Use `!!raw` or `Boolean(raw)` for `boolVal`, and `typeof raw` for the type.",
    hint2: "let raw = a || b && c;\nlet boolVal = !!raw;\nlet summary = `${raw}:${typeof raw}:${boolVal}`;",
    solution: `"use strict";

let raw = a || b && c;
let boolVal = !!raw;
let summary = \`\${raw}:\${typeof raw}:\${boolVal}\`;
console.log(summary);`,
    testType: "var",
    targetVar: "summary",
    tests: [
      { label: "null || 2 && 3", inputs: { a: null, b: 2, c: 3 }, expectedVar: "3:number:true" },
      { label: '"ok" || 0 && 5', inputs: { a: "ok", b: 0, c: 5 }, expectedVar: "ok:string:true" },
      { label: "0 || null && 5", inputs: { a: 0, b: null, c: 5 }, expectedVar: "null:object:false" },
      { label: '0 || 1 && ""', inputs: { a: 0, b: 1, c: "" }, expectedVar: ":string:false" }
    ]
  },
  {
    id: "ch-22",
    chapter: "2.11",
    category: "logical",
    difficulty: "Medium",
    title: "Check Outside Range (Two Ways)",
    description:
      'Check whether `age` falls strictly outside the inclusive range 14 to 90 in two boolean variables: `withNot` (by negating the inside-range check) and `withOr` (by checking the two outer bounds directly). Store `"<withNot>:<withOr>"` in `result`.',
    providedCode: `let age = ...;`,
    expectedText:
      "Both `withNot` and `withOr` must agree for every boundary (`13`, `14`, `90`, `91`).",
    examples: [
      { input: "age = 13", output: 'result = "true:true"' },
      { input: "age = 14", output: 'result = "false:false"' },
      { input: "age = 91", output: 'result = "true:true"' }
    ],
    starterCode: `"use strict";
// Given: age

`,
    hint1: "Inside range is `age >= 14 && age <= 90`. Put `!(...)` around it for `withNot`, and use `age < 14 || age > 90` for `withOr`.",
    hint2: "let withNot = !(age >= 14 && age <= 90);\nlet withOr = age < 14 || age > 90;\nlet result = `${withNot}:${withOr}`;",
    solution: `"use strict";

let withNot = !(age >= 14 && age <= 90);
let withOr = age < 14 || age > 90;
let result = \`\${withNot}:\${withOr}\`;
console.log(result);`,
    testType: "var",
    targetVar: "result",
    tests: [
      { label: "Age 13 (outside)", inputs: { age: 13 }, expectedVar: "true:true" },
      { label: "Age 14 (inclusive boundary)", inputs: { age: 14 }, expectedVar: "false:false" },
      { label: "Age 90 (inclusive boundary)", inputs: { age: 90 }, expectedVar: "false:false" },
      { label: "Age 91 (outside)", inputs: { age: 91 }, expectedVar: "true:true" }
    ]
  },
  // ==========================================
  // FROM SCRATCH (BLANK FILE) MINI-PROJECTS
  // ==========================================
  {
    id: "fs-1",
    chapter: "2.4 – 2.11",
    category: "scratch",
    fromScratch: true,
    difficulty: "Medium",
    title: "From Scratch: Checkout Receipt",
    description:
      'Start from a blank file and declare `price` (`250`), `isMember` (`true`), `hasCoupon` (`false`), and constant `DISCOUNT_RATE` (`0.15`). Apply a 15% discount if the user is a member or has a coupon, log `"VIP Bonus: Free Express Shipping"` when price is at least 200 and the user is a member (otherwise `"Standard Shipping"`), then log `"Total: $<finalPrice>"`.',
    providedCode: "// ZERO injected variables!\n// Declare `price`, `isMember`, `hasCoupon`, and `const DISCOUNT_RATE = 0.15` yourself.",
    expectedText:
      '1) If `isMember || hasCoupon`, apply the 15% discount to compute `finalPrice`; otherwise keep `price`.\n2) Log `"VIP Bonus: Free Express Shipping"` if `price >= 200 && isMember`, else log `"Standard Shipping"`.\n3) Log `` `Total: $${finalPrice}` `` using backticks.',
    examples: [
      { input: "price = 250, isMember = true, hasCoupon = false", output: "VIP Bonus: Free Express Shipping\nTotal: $212.5" },
      { input: "price = 100, isMember = false, hasCoupon = true", output: "Standard Shipping\nTotal: $85" },
      { input: "price = 300, isMember = false, hasCoupon = false", output: "Standard Shipping\nTotal: $300" }
    ],
    starterCode: `"use strict";

`,
    requiredSyntax: [
      { pattern: /\bconst\s+DISCOUNT_RATE\b/, label: "Declare `const DISCOUNT_RATE`" },
      { pattern: /\|\|/, label: "Use logical OR (`||`)" },
      { pattern: /&&/, label: "Use logical AND (`&&`)" },
      { pattern: /`[^`]*\$\{/, label: "Use backtick template literal `` `...${...}` ``" }
    ],
    hint1: "Start with:\nlet price = 250;\nlet isMember = true;\nlet hasCoupon = false;\nconst DISCOUNT_RATE = 0.15;",
    hint2: 'let finalPrice = (isMember || hasCoupon) ? price * (1 - DISCOUNT_RATE) : price;\nconsole.log(price >= 200 && isMember ? "VIP Bonus: Free Express Shipping" : "Standard Shipping");\nconsole.log(`Total: $${finalPrice}`);',
    solution: `"use strict";

let price = 250;
let isMember = true;
let hasCoupon = false;
const DISCOUNT_RATE = 0.15;

let finalPrice = (isMember || hasCoupon) ? price * (1 - DISCOUNT_RATE) : price;
if (price >= 200 && isMember) {
  console.log("VIP Bonus: Free Express Shipping");
} else {
  console.log("Standard Shipping");
}
console.log(\`Total: $\${finalPrice}\`);`,
    testType: "log",
    tests: [
      {
        label: "VIP Member over 200",
        inputs: { price: 250, isMember: true, hasCoupon: false },
        expectedLog: "VIP Bonus: Free Express Shipping\nTotal: $212.5"
      },
      {
        label: "Coupon only under 200",
        inputs: { price: 100, isMember: false, hasCoupon: true },
        expectedLog: "Standard Shipping\nTotal: $85"
      },
      {
        label: "No discount at all",
        inputs: { price: 300, isMember: false, hasCoupon: false },
        expectedLog: "Standard Shipping\nTotal: $300"
      }
    ]
  },
  {
    id: "fs-2",
    chapter: "2.7 / 2.9 – 2.11",
    category: "scratch",
    fromScratch: true,
    difficulty: "Medium",
    title: "From Scratch: Signup Gatekeeper",
    description:
      'Start from a blank file and declare `username` (`"Arnav"`), `rawAge` (`"19"`), and `agreedToTerms` (`true`), plus a numeric constant `age`. Log `"Please accept the terms"` if terms were not agreed to, else `"Account created for <username> (age <age>)"` if `username` is non-empty and not null and `age` is at least 13, else `"Invalid signup details"`.',
    providedCode: "// ZERO injected variables!\n// Declare `username`, `rawAge`, `agreedToTerms`, and `const age = Number(rawAge)` yourself.",
    expectedText:
      'Log:\n- `"Please accept the terms"` if `!agreedToTerms`\n- Else if `username !== "" && username !== null && age >= 13`, log `` `Account created for ${username} (age ${age})` ``\n- Else log `"Invalid signup details"`',
    examples: [
      { input: 'username = "Arnav", rawAge = "19", agreedToTerms = true', output: "Account created for Arnav (age 19)" },
      { input: 'username = "Arnav", rawAge = "19", agreedToTerms = false', output: "Please accept the terms" },
      { input: 'username = "", rawAge = "20", agreedToTerms = true', output: "Invalid signup details" }
    ],
    starterCode: `"use strict";

`,
    requiredSyntax: [
      { pattern: /\bconst\s+age\b/, label: "Use `const age`" },
      { pattern: /\bNumber\(/, label: "Use `Number(...)` conversion" },
      { pattern: /!/, label: "Use logical NOT (`!`)" },
      { pattern: /&&/, label: "Use logical AND (`&&`)" },
      { pattern: /!==|===/, label: "Use strict equality (`===` / `!==`)" },
      { pattern: /`[^`]*\$\{/, label: "Use backtick template literal `` `...${...}` ``" }
    ],
    hint1: "Check `!agreedToTerms` first so unaccepted terms always get the terms message.",
    hint2: 'if (!agreedToTerms) {\n  console.log("Please accept the terms");\n} else if (username !== "" && username !== null && age >= 13) {\n  console.log(`Account created for ${username} (age ${age})`);\n} else {\n  console.log("Invalid signup details");\n}',
    solution: `"use strict";

let username = "Arnav";
let rawAge = "19";
let agreedToTerms = true;
const age = Number(rawAge);

if (!agreedToTerms) {
  console.log("Please accept the terms");
} else if (username !== "" && username !== null && age >= 13) {
  console.log(\`Account created for \${username} (age \${age})\`);
} else {
  console.log("Invalid signup details");
}`,
    testType: "log",
    tests: [
      { label: "Valid adult signup", inputs: { username: "Arnav", rawAge: "19", agreedToTerms: true }, expectedLog: "Account created for Arnav (age 19)" },
      { label: "Terms not accepted", inputs: { username: "Arnav", rawAge: "19", agreedToTerms: false }, expectedLog: "Please accept the terms" },
      { label: "Under 13", inputs: { username: "Kid", rawAge: "11", agreedToTerms: true }, expectedLog: "Invalid signup details" },
      { label: "Empty username", inputs: { username: "", rawAge: "22", agreedToTerms: true }, expectedLog: "Invalid signup details" }
    ]
  },
  {
    id: "fs-3",
    chapter: "2.10 – 2.11",
    category: "scratch",
    fromScratch: true,
    difficulty: "Medium",
    title: "From Scratch: Smart Thermostat",
    description:
      'Start from a blank file and declare `temp` (`31`), `isWindowOpen` (`false`), and constant `MAX_TEMP` (`28`). Log `"AC ON: Cooling room"` if temp is above max and the window is closed, `"Close the window first!"` if temp is above max and the window is open, `"Heater ON"` if temp is below 16 and the window is closed, or `"Standby"` otherwise.',
    providedCode: "// ZERO injected variables!\n// Declare `temp`, `isWindowOpen`, and `const MAX_TEMP = 28` yourself.",
    expectedText:
      'Log:\n- `"AC ON: Cooling room"` if `temp > MAX_TEMP && !isWindowOpen`\n- `"Close the window first!"` if `temp > MAX_TEMP && isWindowOpen`\n- `"Heater ON"` if `temp < 16 && !isWindowOpen`\n- `"Standby"` otherwise.',
    examples: [
      { input: "temp = 31, isWindowOpen = false", output: "AC ON: Cooling room" },
      { input: "temp = 31, isWindowOpen = true", output: "Close the window first!" },
      { input: "temp = 12, isWindowOpen = false", output: "Heater ON" }
    ],
    starterCode: `"use strict";

`,
    requiredSyntax: [
      { pattern: /\bconst\s+MAX_TEMP\b/, label: "Declare `const MAX_TEMP`" },
      { pattern: /&&/, label: "Use logical AND (`&&`)" },
      { pattern: /!/, label: "Use logical NOT (`!`)" },
      { pattern: /\belse\s+if\b/, label: "Use `else if` branching" }
    ],
    hint1: "Declare `let temp = 31; let isWindowOpen = false; const MAX_TEMP = 28;` then write an `if / else if / else` chain.",
    hint2: 'if (temp > MAX_TEMP && !isWindowOpen) {\n  console.log("AC ON: Cooling room");\n} else if (temp > MAX_TEMP && isWindowOpen) {\n  console.log("Close the window first!");\n} else if (temp < 16 && !isWindowOpen) {\n  console.log("Heater ON");\n} else {\n  console.log("Standby");\n}',
    solution: `"use strict";

let temp = 31;
let isWindowOpen = false;
const MAX_TEMP = 28;

if (temp > MAX_TEMP && !isWindowOpen) {
  console.log("AC ON: Cooling room");
} else if (temp > MAX_TEMP && isWindowOpen) {
  console.log("Close the window first!");
} else if (temp < 16 && !isWindowOpen) {
  console.log("Heater ON");
} else {
  console.log("Standby");
}`,
    testType: "log",
    tests: [
      { label: "Hot + closed window", inputs: { temp: 31, isWindowOpen: false }, expectedLog: "AC ON: Cooling room" },
      { label: "Hot + open window", inputs: { temp: 31, isWindowOpen: true }, expectedLog: "Close the window first!" },
      { label: "Cold + closed window", inputs: { temp: 12, isWindowOpen: false }, expectedLog: "Heater ON" },
      { label: "Comfortable temp", inputs: { temp: 22, isWindowOpen: false }, expectedLog: "Standby" }
    ]
  },
  {
    id: "fs-4",
    chapter: "2.7 / 2.10 – 2.11",
    category: "scratch",
    fromScratch: true,
    difficulty: "Tricky",
    title: "From Scratch: Movie Entry Checker",
    description:
      'Start from a blank file and declare `age` (`15`), `withAdult` (`true`), and `ticketInput` (`"1"`). Convert `ticketInput` into a boolean so `"0"` counts as false and `"1"` counts as true. Log `"No valid ticket"` without a ticket, else `"Entry granted"` for ages 18+ or ages 13+ with an adult, else `"Entry denied"`.',
    providedCode: "// ZERO injected variables!\n// Declare `age`, `withAdult`, `ticketInput` yourself.",
    expectedText:
      'Log:\n- `"No valid ticket"` if `!hasTicket`\n- Else if `age >= 18 || (age >= 13 && withAdult)`, log `"Entry granted"`\n- Else log `"Entry denied"`',
    examples: [
      { input: 'age = 15, withAdult = true, ticketInput = "1"', output: "Entry granted" },
      { input: 'age = 15, withAdult = false, ticketInput = "1"', output: "Entry denied" },
      { input: 'age = 22, withAdult = false, ticketInput = "0"', output: "No valid ticket" }
    ],
    starterCode: `"use strict";

`,
    requiredSyntax: [
      { pattern: /\bBoolean\(/, label: "Use `Boolean(...)`" },
      { pattern: /\bNumber\(/, label: "Use `Number(...)`" },
      { pattern: /!/, label: "Use logical NOT (`!`)" },
      { pattern: /\|\|/, label: "Use logical OR (`||`)" },
      { pattern: /&&/, label: "Use logical AND (`&&`)" }
    ],
    hint1: 'Remember `Boolean("0")` is `true`! Convert to number first: `Boolean(Number(ticketInput))`.',
    hint2: 'const hasTicket = Boolean(Number(ticketInput));\nif (!hasTicket) {\n  console.log("No valid ticket");\n} else if (age >= 18 || (age >= 13 && withAdult)) {\n  console.log("Entry granted");\n} else {\n  console.log("Entry denied");\n}',
    solution: `"use strict";

let age = 15;
let withAdult = true;
let ticketInput = "1";

const hasTicket = Boolean(Number(ticketInput));
if (!hasTicket) {
  console.log("No valid ticket");
} else if (age >= 18 || (age >= 13 && withAdult)) {
  console.log("Entry granted");
} else {
  console.log("Entry denied");
}`,
    testType: "log",
    tests: [
      { label: "Teen with adult & ticket", inputs: { age: 15, withAdult: true, ticketInput: "1" }, expectedLog: "Entry granted" },
      { label: "Teen alone", inputs: { age: 15, withAdult: false, ticketInput: "1" }, expectedLog: "Entry denied" },
      { label: 'Ticket "0" trap', inputs: { age: 22, withAdult: false, ticketInput: "0" }, expectedLog: "No valid ticket" },
      { label: "Child 10 even with adult", inputs: { age: 10, withAdult: true, ticketInput: "1" }, expectedLog: "Entry denied" }
    ]
  },
  {
    id: "fs-5",
    chapter: "2.5 / 2.11",
    category: "scratch",
    fromScratch: true,
    difficulty: "Warmup",
    title: "From Scratch: Profile Fallback Banner",
    description:
      'Start from a blank file and declare `nickname` (`""`), `fullName` (`"Arnav"`), and `role` (`""`). Pick constant `displayName` as the first truthy name (falling back to `"Anonymous"`), pick constant `displayRole` (falling back to `"Learner"`), and log `"<displayName> — <displayRole>"`.',
    providedCode: "// ZERO injected variables!\n// Declare `nickname`, `fullName`, and `role` yourself.",
    expectedText:
      'Log `` `${displayName} — ${displayRole}` `` (using an em-dash `—` surrounded by spaces).',
    examples: [
      { input: 'nickname = "", fullName = "Arnav", role = ""', output: "Arnav — Learner" },
      { input: 'nickname = "Ace", fullName = "Arnav", role = "Pro"', output: "Ace — Pro" }
    ],
    starterCode: `"use strict";

`,
    requiredSyntax: [
      { pattern: /\bconst\s+displayName\b/, label: "Declare `const displayName`" },
      { pattern: /\|\|/, label: "Use `||` fallback chaining" },
      { pattern: /`[^`]*\$\{/, label: "Use backtick template literal `` `...${...}` ``" }
    ],
    hint1: 'Use `nickname || fullName || "Anonymous"` for `displayName`.',
    hint2: 'const displayName = nickname || fullName || "Anonymous";\nconst displayRole = role || "Learner";\nconsole.log(`${displayName} — ${displayRole}`);',
    solution: `"use strict";

let nickname = "";
let fullName = "Arnav";
let role = "";

const displayName = nickname || fullName || "Anonymous";
const displayRole = role || "Learner";
console.log(\`\${displayName} — \${displayRole}\`);`,
    testType: "log",
    tests: [
      { label: "Fallback to fullName + Learner", inputs: { nickname: "", fullName: "Arnav", role: "" }, expectedLog: "Arnav — Learner" },
      { label: "Nickname overrides fullName", inputs: { nickname: "Ace", fullName: "Arnav", role: "Pro" }, expectedLog: "Ace — Pro" },
      { label: "All empty -> Anonymous", inputs: { nickname: "", fullName: null, role: undefined }, expectedLog: "Anonymous — Learner" }
    ]
  },
  {
    id: "fs-6",
    chapter: "2.9 – 2.11",
    category: "scratch",
    fromScratch: true,
    difficulty: "Tricky",
    title: "From Scratch: Password Strength Guard",
    description:
      'Start from a blank file and declare `charCount` (`10`), `hasDigit` (`true`), `hasSymbol` (`false`), and `isBanned` (`false`). Log `"Rejected"` if banned or under 8 characters, else `"Strong"` for 12+ characters with both a digit and a symbol, else `"Medium"` if it has either a digit or a symbol, else `"Weak"`.',
    providedCode: "// ZERO injected variables!\n// Declare `charCount`, `hasDigit`, `hasSymbol`, `isBanned` yourself.",
    expectedText:
      'Log:\n- `"Rejected"` if `isBanned || charCount < 8`\n- Else `"Strong"` if `charCount >= 12 && hasDigit && hasSymbol`\n- Else `"Medium"` if `hasDigit || hasSymbol`\n- Else `"Weak"`',
    examples: [
      { input: "charCount = 14, hasDigit = true, hasSymbol = true, isBanned = false", output: "Strong" },
      { input: "charCount = 10, hasDigit = true, hasSymbol = false, isBanned = false", output: "Medium" },
      { input: "charCount = 14, hasDigit = true, hasSymbol = true, isBanned = true", output: "Rejected" }
    ],
    starterCode: `"use strict";

`,
    requiredSyntax: [
      { pattern: /\|\|/, label: "Use logical OR (`||`)" },
      { pattern: /&&/, label: "Use logical AND (`&&`)" },
      { pattern: /\belse\s+if\b/, label: "Use `else if` branching" }
    ],
    hint1: "Check `isBanned || charCount < 8` first so banned or short passwords are always rejected.",
    hint2: 'if (isBanned || charCount < 8) {\n  console.log("Rejected");\n} else if (charCount >= 12 && hasDigit && hasSymbol) {\n  console.log("Strong");\n} else if (hasDigit || hasSymbol) {\n  console.log("Medium");\n} else {\n  console.log("Weak");\n}',
    solution: `"use strict";

let charCount = 10;
let hasDigit = true;
let hasSymbol = false;
let isBanned = false;

if (isBanned || charCount < 8) {
  console.log("Rejected");
} else if (charCount >= 12 && hasDigit && hasSymbol) {
  console.log("Strong");
} else if (hasDigit || hasSymbol) {
  console.log("Medium");
} else {
  console.log("Weak");
}`,
    testType: "log",
    tests: [
      { label: "Strong password", inputs: { charCount: 14, hasDigit: true, hasSymbol: true, isBanned: false }, expectedLog: "Strong" },
      { label: "Medium password", inputs: { charCount: 10, hasDigit: true, hasSymbol: false, isBanned: false }, expectedLog: "Medium" },
      { label: "Weak (letters only)", inputs: { charCount: 10, hasDigit: false, hasSymbol: false, isBanned: false }, expectedLog: "Weak" },
      { label: "Banned even if strong", inputs: { charCount: 14, hasDigit: true, hasSymbol: true, isBanned: true }, expectedLog: "Rejected" }
    ]
  },
  {
    id: "fs-7",
    chapter: "2.7 – 2.11",
    category: "scratch",
    fromScratch: true,
    difficulty: "Tricky",
    title: "From Scratch: Ride Surge Fare",
    description:
      'Start from a blank file and declare `kmText` (`"8"`), `isNight` (`true`), `isPeakHour` (`false`), and constant `BASE_FARE` (`40`). Convert `kmText` into numeric constant `km`, start fare at `BASE_FARE` plus `12` per km, increase it by 25% if it is night or peak hour, set constant `tag` to `"Surge"` or `"Normal"`, and log `"<tag> Fare: <fare>"`.',
    providedCode: "// ZERO injected variables!\n// Declare `kmText`, `isNight`, `isPeakHour`, and `const BASE_FARE = 40` yourself.",
    expectedText:
      'Log `` `${tag} Fare: ${fare}` `` (e.g. `"Surge Fare: 170"`).',
    examples: [
      { input: 'kmText = "8", isNight = true, isPeakHour = false', output: "Surge Fare: 170" },
      { input: 'kmText = "5", isNight = false, isPeakHour = false', output: "Normal Fare: 100" }
    ],
    starterCode: `"use strict";

`,
    requiredSyntax: [
      { pattern: /\bconst\s+BASE_FARE\b/, label: "Declare `const BASE_FARE`" },
      { pattern: /\bNumber\(|\+kmText/, label: "Convert `kmText` to a number" },
      { pattern: /\|\|/, label: "Use logical OR (`||`)" },
      { pattern: /`[^`]*\$\{/, label: "Use backtick template literal `` `...${...}` ``" }
    ],
    hint1: "Calculate `let fare = BASE_FARE + km * 12;`, then `if (isNight || isPeakHour) { fare *= 1.25; }`.",
    hint2: 'const km = Number(kmText);\nlet fare = BASE_FARE + km * 12;\nif (isNight || isPeakHour) {\n  fare *= 1.25;\n}\nconst tag = (isNight || isPeakHour) ? "Surge" : "Normal";\nconsole.log(`${tag} Fare: ${fare}`);',
    solution: `"use strict";

let kmText = "8";
let isNight = true;
let isPeakHour = false;
const BASE_FARE = 40;

const km = Number(kmText);
let fare = BASE_FARE + km * 12;
if (isNight || isPeakHour) {
  fare *= 1.25;
}
const tag = (isNight || isPeakHour) ? "Surge" : "Normal";
console.log(\`\${tag} Fare: \${fare}\`);`,
    testType: "log",
    tests: [
      { label: "Night surge 8km", inputs: { kmText: "8", isNight: true, isPeakHour: false }, expectedLog: "Surge Fare: 170" },
      { label: "Normal 5km", inputs: { kmText: "5", isNight: false, isPeakHour: false }, expectedLog: "Normal Fare: 100" },
      { label: "Peak hour 10km", inputs: { kmText: "10", isNight: false, isPeakHour: true }, expectedLog: "Surge Fare: 200" }
    ]
  }
];

export const SYNTAX_DRILLS = [
  {
    id: "dr-1",
    chapter: "2.3",
    topic: '"use strict"',
    title: "Enable Strict Mode Properly",
    prompt: 'Write the exact directive at the top of a script that turns on modern strict mode, then declare a constant `MAX_USERS` with value `100`.',
    starterCode: "",
    hint: 'Start line 1 with `"use strict";` (single or double quotes both work) and use `const` for the constant.',
    answer: `"use strict";\nconst MAX_USERS = 100;`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      const strictIdx = tokens.findIndex((t) => t.type === "string" && t.value === "use strict");
      if (strictIdx === -1) {
        const typoStrict = tokens.find((t) => t.type === "string" && t.value.toLowerCase().includes("strict"));
        if (typoStrict) {
          return { ok: false, msg: `Directive must be exactly \`"use strict"\` (you wrote \`${typoStrict.raw}\`).` };
        }
        return { ok: false, msg: 'Missing `"use strict"` directive (use single or double quotes).' };
      }
      const decl = checkDeclarationSpec(tokens, { name: "MAX_USERS", expectedKind: "const" });
      if (!decl.ok) return decl;
      if (strictIdx > decl.matches[0].index) {
        return { ok: false, msg: '`"use strict"` must come at the very top BEFORE any declarations.' };
      }
      if (evalResult?.vars?.MAX_USERS !== 100) {
        return { ok: false, msg: `Expected \`MAX_USERS\` to equal \`100\`, got \`${evalResult?.vars?.MAX_USERS}\`.` };
      }
      return { ok: true, msg: 'Clean! `"use strict"` is at the top and `MAX_USERS` is a `const`.' };
    }
  },
  {
    id: "dr-2",
    chapter: "2.4",
    topic: "Variables",
    title: "Declare vs Reassign",
    prompt: "Declare `let score` with initial value `10`, then on the next line reassign it to `25` (without redeclaring `let`).",
    starterCode: "",
    hint: "First line uses `let score = 10;`, second line uses `score = 25;`.",
    answer: `let score = 10;\nscore = 25;`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      const decl = checkDeclarationSpec(tokens, { name: "score", expectedKind: "let" });
      if (!decl.ok) return decl;
      if (decl.matches.length > 1) {
        return { ok: false, msg: "Declare `let score` only ONCE—reassign with `score = 25` without `let`." };
      }
      const hasInit10 = tokens.some(
        (t, i) => t.type === "ident" && t.value === "score" && tokens[i + 1]?.value === "=" && tokens[i + 2]?.value === "10"
      );
      if (!hasInit10) {
        return { ok: false, msg: "Initialize `let score = 10` first before reassigning it to `25`." };
      }
      if (evalResult?.vars?.score !== 25) {
        return { ok: false, msg: `Final value of \`score\` should be \`25\`, got \`${evalResult?.vars?.score}\`.` };
      }
      return { ok: true, msg: "Exact right syntax! Declared once with `let`, then reassigned cleanly." };
    }
  },
  {
    id: "dr-3",
    chapter: "2.5",
    topic: "Template Literals",
    title: "Backtick Interpolation",
    prompt: 'Given `let lang = "JS";` and `let version = 2026;`, declare `let msg` using backticks so it produces `"Learning JS in 2026"`.',
    starterCode: `let lang = "JS";\nlet version = 2026;\n`,
    hint: "Use backticks `...` and `${lang}` / `${version}`—not single/double quotes or `+`!",
    answer: `let lang = "JS";\nlet version = 2026;\nlet msg = \`Learning \${lang} in \${version}\`;`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      const decl = checkDeclarationSpec(tokens, { name: "msg", expectedKind: "let" });
      if (!decl.ok) return decl;

      const templates = tokens.filter((t) => t.type === "template");
      if (templates.length === 0) {
        return { ok: false, msg: "Use backticks `` `...` `` instead of single/double quotes or `+` concatenation." };
      }
      const combinedTpl = templates.map((t) => t.value).join(" ");
      if (/\$\([^)]*\)/.test(combinedTpl)) {
        return { ok: false, msg: "Use `${...}` curly braces instead of `$(...)` parentheses inside template literals." };
      }
      if (!combinedTpl.includes("${")) {
        return { ok: false, msg: "Use `${lang}` and `${version}` interpolation inside your backtick string." };
      }

      const actual = evalResult?.vars?.msg;
      if (actual === "Learning JS in 2026") {
        return { ok: true, msg: "Spot on! Remember: `${...}` only works inside backticks." };
      }
      if (typeof actual === "string" && actual.toLowerCase() === "learning js in 2026") {
        return {
          ok: true,
          tip: `Valid JS! Minor note: prompt asked for exact casing "Learning JS in 2026" (got "${actual}").`
        };
      }
      return { ok: false, msg: `Expected \`msg\` to be "Learning JS in 2026", got ${JSON.stringify(actual)}.` };
    }
  },
  {
    id: "dr-4",
    chapter: "2.5",
    topic: "BigInt",
    title: "Create a BigInt Literal",
    prompt: "Declare `const bigNum` holding a BigInt with value `9007199254740993` (notice the `n` suffix!).",
    starterCode: "",
    hint: "Append `n` directly to the end of an integer literal.",
    answer: `const bigNum = 9007199254740993n;`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      const decl = checkDeclarationSpec(tokens, { name: "bigNum", expectedKind: "const" });
      if (!decl.ok) return decl;
      if (typeof evalResult?.vars?.bigNum === "number") {
        return { ok: false, msg: "Missing `n` suffix—append `n` directly to the number (`9007199254740993n`) to make it a BigInt." };
      }
      if (typeof evalResult?.vars?.bigNum !== "bigint") {
        return { ok: false, msg: "`bigNum` must be a `bigint` literal ending with `n`." };
      }
      if (evalResult.vars.bigNum !== 9007199254740993n) {
        return { ok: false, msg: "Check the exact digits: `9007199254740993n`." };
      }
      return { ok: true, msg: "Nice! Regular `number` loses precision past `9007199254740991`, while `bigint` keeps every digit." };
    }
  },
  {
    id: "dr-5",
    chapter: "2.6",
    topic: "Interaction",
    title: "Prompt with Default Value",
    prompt: 'Write the syntax to store the result of `prompt` asking `"Your city?"` with default text `"Delhi"` into `let city`.',
    starterCode: "",
    hint: "`prompt(title, defaultValue)` takes two string arguments (single or double quotes both work).",
    answer: `let city = prompt("Your city?", "Delhi");`,
    validate: (code) => {
      const tokens = tokenizeJs(code);
      const decl = checkDeclarationSpec(tokens, { name: "city", expectedKind: "let" });
      if (!decl.ok) return decl;

      const calls = findFunctionCalls(tokens, "prompt");
      if (calls.length === 0) {
        return { ok: false, msg: "Call `prompt(...)` and assign its return value to `let city`." };
      }
      const call = calls[0];
      if (!call.closed) {
        return { ok: false, msg: "Missing closing parenthesis `)` in `prompt(...)`." };
      }
      if (call.args.length < 2) {
        return { ok: false, msg: 'Pass TWO arguments to `prompt`: the question `"Your city?"` and default `"Delhi"`.' };
      }

      const arg0 = checkStringArg(call.args[0], "Your city?", "first argument");
      if (!arg0.ok) return arg0;
      const arg1 = checkStringArg(call.args[1], "Delhi", "second argument");
      if (!arg1.ok) return arg1;

      const tips = [arg0.tip, arg1.tip].filter(Boolean);
      return {
        ok: true,
        msg: "Correct! If the user clicks Cancel, `city` becomes `null`.",
        tip: tips.length ? tips.join(" ") : undefined
      };
    }
  },
  {
    id: "dr-6",
    chapter: "2.7",
    topic: "Type Conversions",
    title: "Explicit Number, String, Boolean",
    prompt: 'Given `let raw = "0";`, declare `let asNum`, `let asBool`, and `let backToStr` using `Number()`, `Boolean()`, and `String()`.',
    starterCode: `let raw = "0";\n`,
    hint: "`let asNum = Number(raw);`, `let asBool = Boolean(raw);`, `let backToStr = String(asNum);`.",
    answer: `let raw = "0";\nlet asNum = Number(raw);\nlet asBool = Boolean(raw);\nlet backToStr = String(asNum);`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      for (const varName of ["asNum", "asBool", "backToStr"]) {
        if (findDeclarations(tokens, varName).length === 0) {
          return { ok: false, msg: `Missing declaration for \`${varName}\`.` };
        }
      }
      if (findFunctionCalls(tokens, "Number").length === 0) {
        return { ok: false, msg: "Use explicit `Number(...)` for `asNum`." };
      }
      if (findFunctionCalls(tokens, "Boolean").length === 0) {
        return { ok: false, msg: "Use explicit `Boolean(...)` for `asBool`." };
      }
      if (findFunctionCalls(tokens, "String").length === 0) {
        return { ok: false, msg: "Use explicit `String(...)` for `backToStr`." };
      }

      const v = evalResult?.vars || {};
      if (v.asNum !== 0) return { ok: false, msg: `Expected \`asNum\` to be \`0\`, got \`${v.asNum}\`.` };
      if (v.asBool !== true) return { ok: false, msg: `Expected \`asBool\` to be \`true\` (from \`"0"\`), got \`${v.asBool}\`.` };
      if (v.backToStr !== "0") return { ok: false, msg: `Expected \`backToStr\` to be \`"0"\`, got ${JSON.stringify(v.backToStr)}.` };
      return { ok: true, msg: 'Great! Notice `Number("0")` is `0`, while `Boolean("0")` is `true`!' };
    }
  },
  {
    id: "dr-7",
    chapter: "2.8",
    topic: "Unary +",
    title: "Convert & Add with Unary +",
    prompt: 'Given `let a = "12";` and `let b = "8";`, declare `let sum` equal to `20` using the unary `+` operator (`+a + +b`).',
    starterCode: `let a = "12";\nlet b = "8";\n`,
    hint: "Putting `+` directly in front of a string converts it to a number.",
    answer: `let a = "12";\nlet b = "8";\nlet sum = +a + +b;`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      const decl = checkDeclarationSpec(tokens, { name: "sum", expectedKind: "let" });
      if (!decl.ok) return decl;
      if (findFunctionCalls(tokens, "Number").length > 0) {
        return { ok: false, msg: "Practice the unary `+` shorthand here (`+a + +b`), not `Number()`." };
      }
      if (evalResult?.vars?.sum === "128") {
        return { ok: false, msg: '`a + b` concatenated strings to `"128"`. Put unary `+` before both variables (`+a + +b`).' };
      }
      if (evalResult?.vars?.sum !== 20) {
        return { ok: false, msg: `Expected \`sum\` to be \`20\`, got ${JSON.stringify(evalResult?.vars?.sum)}.` };
      }
      return { ok: true, msg: "Nice! Unary `+` has higher precedence than binary `+`, so `+a + +b` converts both first." };
    }
  },
  {
    id: "dr-8",
    chapter: "2.8",
    topic: "Exponentiation & Remainder",
    title: "Power and Modulo",
    prompt: "Declare `let power = 2 ** 5;` and `let rem = 17 % 5;`.",
    starterCode: "",
    hint: "Use `**` for exponentiation and `%` for remainder.",
    answer: `let power = 2 ** 5;\nlet rem = 17 % 5;`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      const pDecl = checkDeclarationSpec(tokens, { name: "power", expectedKind: "let" });
      if (!pDecl.ok) return pDecl;
      const rDecl = checkDeclarationSpec(tokens, { name: "rem", expectedKind: "let" });
      if (!rDecl.ok) return rDecl;
      if (!hasOperator(tokens, "**")) return { ok: false, msg: "Use the `**` exponentiation operator for `power`." };
      if (!hasOperator(tokens, "%")) return { ok: false, msg: "Use the `%` remainder operator for `rem`." };

      const v = evalResult?.vars || {};
      if (v.power !== 32) return { ok: false, msg: `Expected \`power\` to be \`32\`, got \`${v.power}\`.` };
      if (v.rem !== 2) return { ok: false, msg: `Expected \`rem\` to be \`2\`, got \`${v.rem}\`.` };
      return { ok: true, msg: "Correct! `2 ** 5` is `32` and `17 % 5` is `2`." };
    }
  },
  {
    id: "dr-9",
    chapter: "2.9",
    topic: "Strict Equality",
    title: "Strict vs Loose Check",
    prompt: 'Declare `let x = 5;` and `let y = "5";`. Store `x === y` in `isSame` and `x !== y` in `isDiff`.',
    starterCode: `let x = 5;\nlet y = "5";\n`,
    hint: "Strict equality uses three equals `===` and strict inequality uses `!==`.",
    answer: `let x = 5;\nlet y = "5";\nlet isSame = x === y;\nlet isDiff = x !== y;`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      if (findDeclarations(tokens, "isSame").length === 0) return { ok: false, msg: "Missing `let isSame = ...` declaration." };
      if (findDeclarations(tokens, "isDiff").length === 0) return { ok: false, msg: "Missing `let isDiff = ...` declaration." };
      if (hasOperator(tokens, "==") || hasOperator(tokens, "!=")) {
        return { ok: false, msg: "Use strict `===` and `!==` instead of loose `==` / `!=`." };
      }
      if (!hasOperator(tokens, "===") || !hasOperator(tokens, "!==")) {
        return { ok: false, msg: "Include both `===` and `!==` operators." };
      }
      const v = evalResult?.vars || {};
      if (v.isSame !== false || v.isDiff !== true) {
        return { ok: false, msg: "Expected `isSame = false` and `isDiff = true`." };
      }
      return { ok: true, msg: "Exact! Strict equality never converts types." };
    }
  },
  {
    id: "dr-10",
    chapter: "2.10",
    topic: "if / else if / else",
    title: "Standard if / else if Syntax",
    prompt: 'Given `let temp = 18;`, write an `if / else if / else` block setting `let weather`: `"Hot"` if `temp >= 30`, `"Mild"` if `temp >= 15`, else `"Cold"`.',
    starterCode: `let temp = 18;\nlet weather;\n`,
    hint: "Remember parentheses around conditions: `if (temp >= 30) { ... } else if (temp >= 15) { ... } else { ... }`.",
    answer: `let temp = 18;\nlet weather;\nif (temp >= 30) {\n  weather = "Hot";\n} else if (temp >= 15) {\n  weather = "Mild";\n} else {\n  weather = "Cold";\n}`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      if (!hasKeyword(tokens, "if")) return { ok: false, msg: "Missing `if` branch." };
      const hasElseIf = tokens.some((t, i) => t.type === "keyword" && t.value === "else" && tokens[i + 1]?.value === "if");
      if (!hasElseIf) return { ok: false, msg: "Missing `else if` branch for `temp >= 15`." };
      const elseCount = tokens.filter((t) => t.type === "keyword" && t.value === "else").length;
      if (elseCount < 2) return { ok: false, msg: "Missing final `else` fallback branch." };

      const w = evalResult?.vars?.weather;
      if (w === "Mild") {
        return { ok: true, msg: "Clean `if / else if / else` structure!" };
      }
      if (typeof w === "string" && w.toLowerCase() === "mild") {
        return { ok: true, tip: `Valid JS! Minor note: prompt asked for "Mild" (got "${w}").` };
      }
      return { ok: false, msg: `For \`temp = 18\`, \`weather\` should be "Mild", got ${JSON.stringify(w)}.` };
    }
  },
  {
    id: "dr-11",
    chapter: "2.10",
    topic: "Ternary ? :",
    title: "Rewrite if/else as Ternary",
    prompt: 'Given `let age = 20;`, assign `let access` on one line using `? :` so `age >= 18` gives `"granted"` and otherwise `"denied"`.',
    starterCode: `let age = 20;\n`,
    hint: 'Pattern: `let access = age >= 18 ? "granted" : "denied";`',
    answer: `let age = 20;\nlet access = age >= 18 ? "granted" : "denied";`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      if (hasKeyword(tokens, "if")) return { ok: false, msg: "Avoid `if` here—rewrite using `? :`." };
      if (!hasOperator(tokens, "?") || !hasOperator(tokens, ":")) {
        return { ok: false, msg: "Use the ternary `? :` operator (`condition ? truthy : falsy`)." };
      }
      if (findDeclarations(tokens, "access").length === 0) {
        return { ok: false, msg: "Declare `let access = ...`." };
      }
      const val = evalResult?.vars?.access;
      if (val === "granted") return { ok: true, msg: "Crisp ternary syntax!" };
      if (typeof val === "string" && val.toLowerCase() === "granted") {
        return { ok: true, tip: `Valid JS! Minor note: prompt asked for lowercase "granted" (got "${val}").` };
      }
      return { ok: false, msg: `Expected \`access\` to be "granted", got ${JSON.stringify(val)}.` };
    }
  },
  {
    id: "dr-12",
    chapter: "2.2",
    topic: "Code Structure & ASI",
    title: "Fix the Missing Semicolon Trap",
    prompt: 'In JS, missing a semicolon before `[` causes an error (`alert("Hi")[1]`). Add explicit semicolons after both `let msg = "Hi"` and `let count = 1 + 2`.',
    starterCode: `let msg = "Hi"\nlet count = 1 + 2`,
    hint: "End both statements explicitly with `;`.",
    answer: `let msg = "Hi";\nlet count = 1 + 2;`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      const semiCount = tokens.filter((t) => t.type === "punct" && t.value === ";").length;
      if (semiCount < 2) return { ok: false, msg: "Add explicit `;` semicolons at the end of both statements." };
      if (evalResult?.vars?.msg !== "Hi" || evalResult?.vars?.count !== 3) {
        return { ok: false, msg: 'Keep `msg = "Hi"` and `count = 1 + 2` intact while adding semicolons.' };
      }
      return { ok: true, msg: "Good habit! Explicit semicolons prevent subtle ASI bugs." };
    }
  },
  {
    id: "dr-13",
    chapter: "2.11",
    topic: "Logical OR ||",
    title: "Fallback Chain with ||",
    prompt: 'Given `let first = "";` and `let second = "Guest";`, declare `const name` using `||` so it picks the first truthy string or `"Unknown"`.',
    starterCode: `let first = "";\nlet second = "Guest";\n`,
    hint: 'Chain with `||`: `const name = first || second || "Unknown";`',
    answer: `let first = "";\nlet second = "Guest";\nconst name = first || second || "Unknown";`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      const decl = checkDeclarationSpec(tokens, { name: "name", expectedKind: "const" });
      if (!decl.ok) return decl;
      if (!hasOperator(tokens, "||")) return { ok: false, msg: "Use the logical OR `||` operator." };
      const val = evalResult?.vars?.name;
      if (val === "Guest") return { ok: true, msg: 'Nice! `||` stops at the first truthy value (`"Guest"`).' };
      if (typeof val === "string" && val.toLowerCase() === "guest") {
        return { ok: true, tip: `Valid JS! Minor note: prompt used "Guest" (got "${val}").` };
      }
      return { ok: false, msg: `Expected \`name\` to equal "Guest", got ${JSON.stringify(val)}.` };
    }
  },
  {
    id: "dr-14",
    chapter: "2.11",
    topic: "Logical && and !",
    title: "Combine && and !",
    prompt: "Given `let isOnline = true;` and `let isBanned = false;`, declare `const canChat` as `isOnline && !isBanned`.",
    starterCode: `let isOnline = true;\nlet isBanned = false;\n`,
    hint: "Negate `isBanned` with `!isBanned` and combine using `&&`.",
    answer: `let isOnline = true;\nlet isBanned = false;\nconst canChat = isOnline && !isBanned;`,
    validate: (code, evalResult) => {
      const tokens = tokenizeJs(code);
      const decl = checkDeclarationSpec(tokens, { name: "canChat", expectedKind: "const" });
      if (!decl.ok) return decl;
      if (!hasOperator(tokens, "&&")) return { ok: false, msg: "Missing logical AND `&&` operator." };
      if (!hasOperator(tokens, "!")) return { ok: false, msg: "Missing logical NOT `!` before `isBanned`." };
      if (evalResult?.vars?.canChat !== true) {
        return { ok: false, msg: `Expected \`canChat\` to be \`true\`, got \`${evalResult?.vars?.canChat}\`.` };
      }
      return { ok: true, msg: "Spot on! `!isBanned` flips `false` to `true`." };
    }
  }
];
