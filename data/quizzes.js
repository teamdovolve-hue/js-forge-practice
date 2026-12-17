export const QUIZZES = [
  {
    id: "q-1",
    chapter: "2.3",
    category: "basics",
    topic: '"use strict"',
    question: "What happens when this script runs?",
    code: `"use strict";\nx = 10;\nconsole.log(x);`,
    options: [
      "Logs 10",
      "Logs undefined",
      "Throws ReferenceError: x is not defined",
      "Throws SyntaxError"
    ],
    correctIndex: 2,
    explanation:
      'Under `"use strict";`, assigning to an undeclared variable throws a `ReferenceError` instead of silently creating a global variable.'
  },
  {
    id: "q-2",
    chapter: "2.3",
    category: "basics",
    topic: '"use strict"',
    question: 'Where must `"use strict";` be placed to enable strict mode for a script?',
    code: `let a = 1;\n"use strict";\nb = 2;`,
    options: [
      "Strict mode turns on starting from line 2, so line 3 throws",
      "Nowhere special—it applies to the entire file retroactively",
      '"use strict" is ignored unless it is at the very top of the script',
      "It throws a SyntaxError because strings cannot sit on their own line"
    ],
    correctIndex: 2,
    explanation:
      '`"use strict";` must be at the top of the script (only comments may appear above it); otherwise strict mode is NOT enabled.'
  },
  {
    id: "q-3",
    chapter: "2.4",
    category: "basics",
    topic: "Variables",
    question: "Which variable declaration is INVALID in JavaScript?",
    code: "",
    options: [
      "let $price = 99;",
      "let _user_1 = 'Ada';",
      "let 1stPlace = 'Gold';",
      "const COLOR_RED = '#F00';"
    ],
    correctIndex: 2,
    explanation:
      "Variable names may contain letters, digits, `$`, and `_`, but the first character must NOT be a digit (`1stPlace` is invalid)."
  },
  {
    id: "q-4",
    chapter: "2.4",
    category: "basics",
    topic: "Variables",
    question: "What is the output of this code?",
    code: `let name = "Ilya";\nconsole.log(\`hello \${1}\`);\nconsole.log(\`hello \${"name"}\`);\nconsole.log(\`hello \${name}\`);`,
    options: [
      "hello 1, hello name, hello Ilya",
      "hello 1, hello name, hello name",
      "hello 1, hello \"name\", hello Ilya",
      "Throws SyntaxError on line 3"
    ],
    correctIndex: 0,
    explanation:
      'Classic javascript.info 2.5 task! `${1}` evaluates to `1`, `${"name"}` evaluates to the string `"name"`, and `${name}` evaluates to `"Ilya"`.'
  },
  {
    id: "q-5",
    chapter: "2.5",
    category: "types",
    topic: "Data Types",
    question: "What does `typeof null` return in JavaScript?",
    code: `console.log(typeof null);`,
    options: ['"null"', '"undefined"', '"object"', '"boolean"'],
    correctIndex: 2,
    explanation:
      '`typeof null` returns `"object"`—this is a well-known historical bug in JavaScript kept for backward compatibility. `null` is its own primitive type, not actually an object.'
  },
  {
    id: "q-6",
    chapter: "2.5",
    category: "types",
    topic: "Data Types",
    question: "What does `typeof (1 / 0)` evaluate to?",
    code: `console.log(typeof (1 / 0));`,
    options: ['"infinity"', '"number"', '"NaN"', '"undefined"'],
    correctIndex: 1,
    explanation:
      "`1 / 0` evaluates to `Infinity`, which is a special numeric value of type `\"number\"`."
  },
  {
    id: "q-7",
    chapter: "2.6",
    category: "basics",
    topic: "Interaction",
    question: "What does `prompt('Enter age:', 18)` return if the user clicks Cancel?",
    code: "",
    options: ['"" (empty string)', "undefined", "null", "false"],
    correctIndex: 2,
    explanation:
      "`prompt` returns the text entered by the user, or `null` if the user pressed Cancel or Esc."
  },
  {
    id: "q-8",
    chapter: "2.7",
    category: "types",
    topic: "Type Conversions",
    question: "What is the result of `\"\" + 1 + 0`?",
    code: `console.log("" + 1 + 0);`,
    options: ['"10"', "1", '"1"', "10"],
    correctIndex: 0,
    explanation:
      'Evaluation goes left to right: `"" + 1` becomes `"1"` (string concatenation), and then `"1" + 0` becomes `"10"`.'
  },
  {
    id: "q-9",
    chapter: "2.7",
    category: "types",
    topic: "Type Conversions",
    question: "What is the result of `\"\" - 1 + 0`?",
    code: `console.log("" - 1 + 0);`,
    options: ['"-10"', "-1", "NaN", "0"],
    correctIndex: 1,
    explanation:
      'Unlike `+`, the `-` operator only works on numbers, so `""` converts to `0`. `0 - 1 + 0` equals `-1`.'
  },
  {
    id: "q-10",
    chapter: "2.7",
    category: "types",
    topic: "Type Conversions",
    question: "What does `Number(null)` vs `Number(undefined)` produce?",
    code: `console.log(Number(null), Number(undefined));`,
    options: ["0 and 0", "NaN and NaN", "0 and NaN", "null and undefined"],
    correctIndex: 2,
    explanation:
      "`Number(null)` becomes `0`, whereas `Number(undefined)` becomes `NaN`."
  },
  {
    id: "q-11",
    chapter: "2.7",
    category: "types",
    topic: "Type Conversions",
    question: "What does `Boolean(\"0\")` return, and why?",
    code: `console.log(Boolean("0"));`,
    options: [
      'false, because "0" converts to 0 first',
      "true, because any non-empty string is truthy",
      "NaN",
      'Throws TypeError'
    ],
    correctIndex: 1,
    explanation:
      'In JavaScript, ONLY the empty string `""` is falsy. `"0"` and `" "` (a space) are non-empty strings, so `Boolean("0")` is `true`.'
  },
  {
    id: "q-12",
    chapter: "2.7",
    category: "types",
    topic: "Type Conversions",
    question: 'What is `Number("   123z   ")`?',
    code: `console.log(Number("   123z   "));`,
    options: ["123", "0", "NaN", '"123z"'],
    correctIndex: 2,
    explanation:
      "If a string contains any non-numeric character (besides leading/trailing whitespace) like `z`, `Number()` fails and returns `NaN`."
  },
  {
    id: "q-13",
    chapter: "2.8",
    category: "operators",
    topic: "Basic Operators",
    question: "What is logged by `2 + 2 + '1'` vs `'1' + 2 + 2`?",
    code: `console.log(2 + 2 + '1');\nconsole.log('1' + 2 + 2);`,
    options: [
      '"41" and "14"',
      '"41" and "122"',
      '"221" and "122"',
      "5 and 5"
    ],
    correctIndex: 1,
    explanation:
      "`2 + 2` adds numerically first (`4`), then `4 + '1'` becomes `'41'`. In `'1' + 2 + 2`, `'1' + 2` is already `'12'`, then `'12' + 2` becomes `'122'`."
  },
  {
    id: "q-14",
    chapter: "2.8",
    category: "operators",
    topic: "Increment / Decrement",
    question: "What are the values of `a`, `b`, `c`, `d` after this runs?",
    code: `let a = 1, b = 1;\nlet c = ++a;\nlet d = b++;\nconsole.log(a, b, c, d);`,
    options: [
      "2 2 2 2",
      "2 2 2 1",
      "2 1 2 1",
      "1 2 1 2"
    ],
    correctIndex: 1,
    explanation:
      "Both `a` and `b` end up as `2`. Prefix `++a` returns the new value (`c = 2`), while postfix `b++` returns the old value before incrementing (`d = 1`)."
  },
  {
    id: "q-15",
    chapter: "2.8",
    category: "operators",
    topic: "Basic Operators",
    question: "What is `" + '`"  -9  " - 5` vs `"  -9  " + 5`' + "?",
    code: `console.log("  -9  " - 5);\nconsole.log("  -9  " + 5);`,
    options: [
      '-14 and "  -9  5"',
      '"-14" and -4',
      "NaN and -4",
      "-14 and -4"
    ],
    correctIndex: 0,
    explanation:
      '`-` converts `"  -9  "` (trimming spaces) to `-9`, giving `-9 - 5 = -14`. Meanwhile `+` with a string concatenates, producing `"  -9  5"`.'
  },
  {
    id: "q-16",
    chapter: "2.8",
    category: "operators",
    topic: "Modify in place",
    question: "What is `x` after running this code?",
    code: `let a = 2;\nlet x = 1 + (a *= 2);\nconsole.log(x);`,
    options: ["3", "4", "5", "6"],
    correctIndex: 2,
    explanation:
      "`a *= 2` multiplies `a` by `2` (`a` becomes `4`) and returns `4`. Then `1 + 4` equals `5`."
  },
  {
    id: "q-17",
    chapter: "2.8",
    category: "operators",
    topic: "Exponentiation & Remainder",
    question: "What does `4 ** (1/2)` evaluate to?",
    code: `console.log(4 ** (1 / 2));`,
    options: ["2", "16", "0.5", "NaN"],
    correctIndex: 0,
    explanation:
      "Raising to the `1/2` power is the square root! `4 ** 0.5` equals `2`."
  },
  {
    id: "q-18",
    chapter: "2.9",
    category: "comparisons",
    topic: "String Comparisons",
    question: 'What does `"2" > "12"` evaluate to?',
    code: `console.log("2" > "12");`,
    options: [
      "false, because 2 is less than 12",
      "true, because strings compare character-by-character ('2' > '1')",
      "NaN",
      "Throws TypeError"
    ],
    correctIndex: 1,
    explanation:
      'When BOTH operands are strings, JS compares them lexicographically (dictionary order): the first character `"2"` is greater than `"1"`, so `"2" > "12"` is `true`!'
  },
  {
    id: "q-19",
    chapter: "2.9",
    category: "comparisons",
    topic: "null & undefined",
    question: "What do these three comparisons print?",
    code: `console.log(null > 0, null == 0, null >= 0);`,
    options: [
      "false false false",
      "false true true",
      "false false true",
      "true false true"
    ],
    correctIndex: 2,
    explanation:
      "`>` and `>=` convert `null` to `0` (so `null > 0` is `false` and `null >= 0` is `true`), whereas `==` treats `null` specially and only equates it to `undefined` (so `null == 0` is `false`)."
  },
  {
    id: "q-20",
    chapter: "2.9",
    category: "comparisons",
    topic: "null & undefined",
    question: "What do `undefined == null` and `undefined === null` return?",
    code: `console.log(undefined == null, undefined === null);`,
    options: [
      "true and true",
      "true and false",
      "false and false",
      "false and true"
    ],
    correctIndex: 1,
    explanation:
      "In loose equality `==`, `null` and `undefined` equal each other (`true`) and nothing else. In strict equality `===`, their types differ (`false`)."
  },
  {
    id: "q-21",
    chapter: "2.9",
    category: "comparisons",
    topic: "Comparisons",
    question: 'What does `undefined > 0`, `undefined < 0`, `undefined == 0` output?',
    code: `console.log(undefined > 0, undefined < 0, undefined == 0);`,
    options: [
      "false false true",
      "false true false",
      "false false false",
      "NaN NaN false"
    ],
    correctIndex: 2,
    explanation:
      "All three are `false`: `undefined` converts to `NaN` in `<` / `>` (any comparison with `NaN` is `false`), and `undefined` only `==` equals `null`."
  },
  {
    id: "q-22",
    chapter: "2.10",
    category: "conditionals",
    topic: "if Conditionals",
    question: "Will `console.log` run in this snippet?",
    code: `if ("0") {\n  console.log("Hello");\n}`,
    options: [
      'Yes, logs "Hello"',
      "No, because '0' converts to 0",
      "Throws SyntaxError",
      "Logs undefined"
    ],
    correctIndex: 0,
    explanation:
      'An `if` condition converts its expression using `Boolean(...)`. Since `"0"` is a non-empty string, it is truthy (`true`), so `"Hello"` is logged!'
  },
  {
    id: "q-23",
    chapter: "2.10",
    category: "conditionals",
    topic: "Ternary ? :",
    question: "What is stored in `message` when `login = 'Director'`?",
    code: `let login = 'Director';\nlet message = (login == 'Employee') ? 'Hello' :\n  (login == 'Director') ? 'Greetings' :\n  (login == '') ? 'No login' :\n  '';\nconsole.log(message);`,
    options: ["'Hello'", "'Greetings'", "'No login'", "''"],
    correctIndex: 1,
    explanation:
      "The first condition (`login == 'Employee'`) is false, so JS checks the second condition (`login == 'Director'`), which is true and evaluates to `'Greetings'`."
  },
  {
    id: "q-24",
    chapter: "2.10",
    category: "conditionals",
    topic: "Ternary Precedence",
    question: "What does `let result = 1 + 2 > 4 ? 'Big' : 'Small';` evaluate to?",
    code: `let result = 1 + 2 > 4 ? 'Big' : 'Small';\nconsole.log(result);`,
    options: ["'Big'", "'Small'", "false", "Throws SyntaxError"],
    correctIndex: 1,
    explanation:
      "`+` runs first (`3`), then `>` compares `3 > 4` (`false`), and finally `? :` picks `'Small'`."
  },
  {
    id: "q-25",
    chapter: "2.11",
    category: "logical",
    topic: "OR (||) Return Value",
    question: "What does `console.log(null || 2 || undefined)` print?",
    code: `console.log(null || 2 || undefined);`,
    options: ["true", "null", "2", "undefined"],
    correctIndex: 2,
    explanation:
      "`||` returns the FIRST truthy value in its original form—not `true`. `null` is falsy, `2` is truthy, so `2` is returned immediately."
  },
  {
    id: "q-26",
    chapter: "2.11",
    category: "logical",
    topic: "OR Short-Circuiting",
    question: "What will this code output in order?",
    code: `console.log(console.log(1) || 2 || console.log(3));`,
    options: [
      "1, then 2, then 3",
      "1, then 2 (3 never runs)",
      "1, then undefined",
      "2 only"
    ],
    correctIndex: 1,
    explanation:
      "`console.log(1)` prints `1` and returns `undefined` (falsy). Then `||` checks `2` (truthy!), stops short-circuiting, and the outer `console.log` prints `2`. `console.log(3)` is never reached!"
  },
  {
    id: "q-27",
    chapter: "2.11",
    category: "logical",
    topic: "AND (&&) Return Value",
    question: "What is logged by `1 && null && 2`?",
    code: `console.log(1 && null && 2);`,
    options: ["false", "1", "null", "2"],
    correctIndex: 2,
    explanation:
      "`&&` finds and returns the FIRST falsy value (`null`), or the last value if all are truthy."
  },
  {
    id: "q-28",
    chapter: "2.11",
    category: "logical",
    topic: "Precedence: && vs ||",
    question: "What does `null || 2 && 3 || 4` evaluate to?",
    code: `console.log(null || 2 && 3 || 4);`,
    options: ["2", "3", "4", "true"],
    correctIndex: 1,
    explanation:
      "`&&` has higher precedence than `||`, so `2 && 3` runs first and returns `3`. Then `null || 3 || 4` returns the first truthy value: `3`."
  },
  {
    id: "q-29",
    chapter: "2.11",
    category: "logical",
    topic: "Double NOT (!!)",
    question: 'What does `console.log(!!"0", !!0)` print?',
    code: `console.log(!!"0", !!0);`,
    options: [
      "false false",
      "true false",
      '"0" 0',
      "true true"
    ],
    correctIndex: 1,
    explanation:
      'Double NOT (`!!`) converts a value to a strict boolean (same as `Boolean(...)`). `"0"` is a non-empty string (`true`), while `0` is falsy (`false`).'
  },
  {
    id: "q-30",
    chapter: "2.11",
    category: "logical",
    topic: "Truthiness in if with || / &&",
    question: "Which of these `if` blocks WILL execute?",
    code: `if (-1 || 0) console.log("first");\nif (-1 && 0) console.log("second");\nif (null || -1 && 1) console.log("third");`,
    options: [
      '"first" and "third"',
      '"first" only',
      '"second" and "third"',
      "All three"
    ],
    correctIndex: 0,
    explanation:
      "`-1 || 0` evaluates to `-1` (truthy -> runs). `-1 && 0` evaluates to `0` (falsy -> skipped). `null || -1 && 1` evaluates `-1 && 1` (`1`), then `null || 1` (`1`, truthy -> runs)."
  }
];
