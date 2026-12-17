export const ROADMAP_PHASES = [
  {
    id: "phase-1",
    title: "Part 1 · The JavaScript Language",
    subtitle: "Core JS fundamentals from javascript.info — tick chapters as you complete them",
    items: [
      {
        id: "js-1",
        code: "1.1–1.4",
        title: "Introduction, Specs & Developer Console",
        why: "How JavaScript runs, manuals (MDN/ECMA-262), editors, and the browser console.",
        source: "javascript.info",
        defaultDone: true,
        hasPractice: true
      },
      {
        id: "js-2",
        code: "2.1–2.6",
        title: "Structure, Strict Mode, Variables, Types & Dialogs",
        why: "Statements, semicolons, `\"use strict\"`, `let`/`const`, primitive types, and `alert`/`prompt`/`confirm`.",
        source: "javascript.info",
        defaultDone: true,
        hasPractice: true
      },
      {
        id: "js-3",
        code: "2.7–2.10",
        title: "Type Conversions, Operators, Comparisons & if / ?",
        why: "`Number`/`String`/`Boolean`, math operators, `==` vs `===`, `if / else`, and `? :`.",
        source: "javascript.info",
        defaultDone: true,
        hasPractice: true
      },
      {
        id: "js-4",
        code: "2.11",
        title: "Logical Operators (||, &&, !)",
        why: "Short-circuit evaluation, operator precedence, and `!!` boolean conversion.",
        source: "javascript.info",
        defaultDone: true,
        hasPractice: true
      },
      {
        id: "js-2.12",
        code: "2.12",
        title: "Nullish Coalescing Operator '??'",
        why: "Safely provide defaults only for `null`/`undefined` without ignoring `0` or `\"\"`.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-2.13",
        code: "2.13",
        title: "Loops: while and for",
        why: "Repeat tasks, iterate through ranges, and control flow with `break` and `continue`.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-2.14",
        code: "2.14",
        title: 'The "switch" Statement',
        why: "Clean multi-branch equality checks (and avoiding missing `break` fallthrough).",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-2.15",
        code: "2.15–2.18",
        title: "Functions, Expressions & Arrow Functions",
        why: "Write reusable functions, parameters, return values, and arrow syntax.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-ch3",
        code: "3.1–3.6",
        title: "Browser Debugging & Code Quality",
        why: "Debug with DevTools breakpoints, write clean style, and structure readable code.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-ch4",
        code: "4.1–4.8",
        title: "Objects, `this` & Optional Chaining (?.)",
        why: "Store structured key-value data, methods, constructors, and safe `?.` property access.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-5a",
        code: "5.1–5.5",
        title: "Numbers, Strings, Arrays & Array Methods",
        why: "Master string manipulation, arrays, `map`, `filter`, `reduce`, and `find`.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-5b",
        code: "5.7–5.12",
        title: "Map, Set & JSON (stringify / parse)",
        why: "Work with unique collections, key-value maps, destructuring, and JSON data.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-6",
        code: "6.1–6.11",
        title: "Scope, Closures & Timers",
        why: "Understand recursion, lexical environments, closures, `setTimeout`, and `setInterval`.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-10",
        code: "10.1–10.2",
        title: "Error Handling (try..catch)",
        why: "Catch runtime errors gracefully and create custom `Error` objects.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-11",
        code: "11.1–11.8",
        title: "Promises & async / await",
        why: "Handle asynchronous JavaScript cleanly with Promises and `async`/`await`.",
        source: "javascript.info",
        defaultDone: false
      }
    ]
  },
  {
    id: "phase-2",
    title: "Part 2 · Browser JavaScript (DOM, Events & Network)",
    subtitle: "Interactive JavaScript inside the browser from javascript.info Part 2",
    items: [
      {
        id: "dom-1",
        code: "DOM",
        title: "DOM Tree, querySelector & textContent vs innerHTML",
        why: "Read and update page elements dynamically in JavaScript.",
        source: "javascript.info Part 2",
        defaultDone: false
      },
      {
        id: "dom-2",
        code: "Events",
        title: "Browser Events, Bubbling & preventDefault",
        why: "Respond to clicks, keystrokes, event delegation, and browser events.",
        source: "javascript.info Part 2",
        defaultDone: false
      },
      {
        id: "dom-3",
        code: "Forms",
        title: "Forms, Inputs & Validation Events",
        why: "Read form values, handle input/submit events, and validate user input in JS.",
        source: "javascript.info Part 2",
        defaultDone: false
      },
      {
        id: "dom-4",
        code: "Fetch",
        title: "Network Requests: fetch() & JSON Responses",
        why: "Send HTTP requests and process API responses asynchronously in JS.",
        source: "javascript.info Part 2",
        defaultDone: false
      },
      {
        id: "dom-5",
        code: "Storage",
        title: "Cookies, localStorage & sessionStorage",
        why: "Persist client-side data and work with browser storage APIs.",
        source: "javascript.info Part 2",
        defaultDone: false
      }
    ]
  }
];
