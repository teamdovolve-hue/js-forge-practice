export const ROADMAP_PHASES = [
  {
    id: "phase-1",
    title: "Phase 1 · JavaScript Language Core",
    subtitle: "Build syntax fluency & understand JS quirks used in real-world bugs",
    items: [
      {
        id: "js-1",
        code: "1.1–1.4",
        title: "Introduction, Specs & Developer Console",
        why: "Browser DevTools console is your everyday workbench for inspecting and testing client-side JS.",
        source: "javascript.info",
        defaultDone: true,
        hasPractice: true
      },
      {
        id: "js-2",
        code: "2.1–2.6",
        title: "Structure, Strict Mode, Variables, Types & Dialogs",
        why: "Understanding `let`/`const`, primitives, `typeof null`, and `prompt`/`alert`/`confirm`.",
        source: "javascript.info",
        defaultDone: true,
        hasPractice: true
      },
      {
        id: "js-3",
        code: "2.7–2.10",
        title: "Type Conversions, Operators, Comparisons & if / ?",
        why: "Loose `==` coercion and truthy/falsy traps often cause real authentication & logic flaws.",
        source: "javascript.info",
        defaultDone: true,
        hasPractice: true
      },
      {
        id: "js-4",
        code: "2.11",
        title: "Logical Operators (||, &&, !)",
        why: "Short-circuit evaluation and operator precedence control access-check conditions.",
        source: "javascript.info",
        defaultDone: true,
        hasPractice: true
      },
      {
        id: "js-2.12",
        code: "2.12",
        title: "Nullish Coalescing Operator '??'",
        why: "Know when apps treat `0` or `\"\"` differently from `null`/`undefined` in defaults.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-2.13",
        code: "2.13",
        title: "Loops: while and for",
        why: "Iterate over payloads, character lists, and data collections.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-2.14",
        code: "2.14",
        title: 'The "switch" Statement',
        why: "Read routing/command dispatch logic cleanly (and spot missing `break` fallthrough bugs).",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-2.15",
        code: "2.15–2.18",
        title: "Functions, Expressions & Arrow Functions",
        why: "Organize reusable logic and read modern minified/bundled application code.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-ch3",
        code: "3.1–3.6",
        title: "Browser Debugging & Code Quality",
        why: "Set breakpoints, step through call stacks, and trace how live websites process input.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-ch4",
        code: "4.1–4.8",
        title: "Objects, `this` & Optional Chaining (?.)",
        why: "Almost all web data is objects—also the foundation for prototype pollution concepts.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-5a",
        code: "5.1–5.5",
        title: "Numbers, Strings, Arrays & Array Methods",
        why: "Parse, sanitize, filter, and transform strings/arrays (essential for XSS & input checks).",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-5b",
        code: "5.7–5.12",
        title: "Map, Set & JSON (stringify / parse)",
        why: "APIs talk in JSON—know how user data gets serialized and parsed.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-6",
        code: "6.1–6.11",
        title: "Scope, Closures & Timers",
        why: "Understand where variables live in memory and why closures capture state.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-10",
        code: "10.1–10.2",
        title: "Error Handling (try..catch)",
        why: "Spot unhandled exceptions or verbose error leaks in applications.",
        source: "javascript.info",
        defaultDone: false
      },
      {
        id: "js-11",
        code: "11.1–11.8",
        title: "Promises & async / await",
        why: "Modern API calls and auth flows are asynchronous—read and write `async` code fluently.",
        source: "javascript.info",
        defaultDone: false
      }
    ]
  },
  {
    id: "phase-2",
    title: "Phase 2 · Browser, DOM & Client-Side JS",
    subtitle: "Where XSS, DOM-based attacks, and token theft actually happen",
    items: [
      {
        id: "dom-1",
        code: "DOM",
        title: "DOM Tree, querySelector & textContent vs innerHTML",
        why: "`innerHTML` with untrusted input causes XSS; `textContent` stays safe. Core security concept!",
        source: "javascript.info Part 2",
        defaultDone: false
      },
      {
        id: "dom-2",
        code: "Events",
        title: "Browser Events, Bubbling & preventDefault",
        why: "Understand event handlers like `onload` / `onerror` / `onclick` used in DOM sinks & payloads.",
        source: "javascript.info Part 2",
        defaultDone: false
      },
      {
        id: "dom-3",
        code: "Forms",
        title: "Forms, Inputs & Client-Side Validation",
        why: "See why frontend validation alone can always be bypassed with DevTools or a proxy.",
        source: "javascript.info Part 2",
        defaultDone: false
      },
      {
        id: "dom-4",
        code: "Fetch",
        title: "Network Requests: fetch(), Headers & CORS",
        why: "Send API requests directly from JS and understand Same-Origin Policy & CORS headers.",
        source: "javascript.info Part 2",
        defaultDone: false
      },
      {
        id: "dom-5",
        code: "Storage",
        title: "Cookies, localStorage & sessionStorage",
        why: "Know where session tokens are stored and what JS can vs cannot read (`HttpOnly`).",
        source: "javascript.info Part 2 / MDN",
        defaultDone: false
      }
    ]
  },
  {
    id: "phase-3",
    title: "Phase 3 · Essential HTML, HTTP & Auth Mechanics",
    subtitle: "Learn just enough web architecture to understand how browsers talk to servers",
    items: [
      {
        id: "web-html",
        code: "HTML",
        title: "HTML5 Essentials (<form>, <script>, <iframe>, attributes)",
        why: "Read page source fluently and understand injection contexts (tag, attribute, script, URL).",
        source: "MDN Web Docs",
        defaultDone: false
      },
      {
        id: "web-css",
        code: "CSS",
        title: "Basic CSS & Selectors (Lean Essentials)",
        why: "Enough to read UI code and understand clickjacking (`opacity`, `z-index`, overlays).",
        source: "MDN Web Docs",
        defaultDone: false
      },
      {
        id: "web-http",
        code: "HTTP",
        title: "HTTP/HTTPS: Methods, Status Codes, Headers & Cookie Flags",
        why: "Every web exploit manipulates HTTP requests/responses (`HttpOnly`, `Secure`, `SameSite`).",
        source: "MDN HTTP Guide",
        defaultDone: false
      },
      {
        id: "web-auth",
        code: "Auth",
        title: "Sessions vs JWTs, Password Hashing & Access Control",
        why: "Understand how login works behind the scenes so you can audit auth & session flaws.",
        source: "PortSwigger / OWASP",
        defaultDone: false
      }
    ]
  },
  {
    id: "phase-4",
    title: "Phase 4 · Backend & Databases (Build 1 Mini App)",
    subtitle: "Build a tiny server + database so SQLi and broken access control click instantly",
    items: [
      {
        id: "be-server",
        code: "Backend",
        title: "Simple Backend API (Node/Express or Python Flask/FastAPI)",
        why: "See how routes, middleware, request parsing, and server-side checks work.",
        source: "MDN / Express / FastAPI Docs",
        defaultDone: false
      },
      {
        id: "be-sql",
        code: "SQL",
        title: "SQL Basics & Parameterized Queries (SELECT, WHERE, JOIN)",
        why: "Understand relational tables and why string-concatenated queries cause SQL Injection.",
        source: "SQLBolt / PostgreSQL",
        defaultDone: false
      },
      {
        id: "be-sec",
        code: "API",
        title: "Server Input Validation, File Uploads & Role Checks",
        why: "Spot where missing authorization checks lead to IDOR and privilege escalation.",
        source: "OWASP API Top 10",
        defaultDone: false
      }
    ]
  },
  {
    id: "phase-5",
    title: "Phase 5 · Linux, Networking & Security Tooling",
    subtitle: "Core system skills needed for every branch of cybersecurity",
    items: [
      {
        id: "sys-linux",
        code: "Linux",
        title: "Linux Command Line & Bash (permissions, grep, find, users)",
        why: "Almost all servers, CTF boxes, and security tools run on Linux.",
        source: "OverTheWire Bandit / Linux Journey",
        defaultDone: false
      },
      {
        id: "sys-net",
        code: "Net",
        title: "Networking Fundamentals (IP, DNS, Ports, TCP/UDP, SSH, TLS)",
        why: "Understand how traffic travels, how ports/services expose apps, and how TLS protects data.",
        source: "TryHackMe Pre-Security",
        defaultDone: false
      },
      {
        id: "sys-devtools",
        code: "DevTools",
        title: "Chrome DevTools Mastery (Network, Console, Storage, Sources)",
        why: "Inspect live API calls, replay `fetch`, and debug client-side JS in real time.",
        source: "Chrome DevTools Docs",
        defaultDone: false
      },
      {
        id: "sys-burp",
        code: "Burp",
        title: "Burp Suite Community Edition (Proxy, Repeater, Intruder)",
        why: "Intercept and modify HTTP requests between your browser and target servers.",
        source: "PortSwigger Academy",
        defaultDone: false
      }
    ]
  },
  {
    id: "phase-6",
    title: "Phase 6 · Hands-On Web Security & Pentesting",
    subtitle: "Apply your JS + Web + Linux skills on legal interactive hacking labs",
    items: [
      {
        id: "sec-xss",
        code: "XSS",
        title: "Cross-Site Scripting (Reflected, Stored, DOM XSS)",
        why: "Your JS + DOM mastery pays off directly here—find sinks, break contexts, craft PoCs.",
        source: "PortSwigger Academy",
        defaultDone: false
      },
      {
        id: "sec-sqli",
        code: "SQLi",
        title: "SQL Injection (Union-Based, Blind, Error-Based)",
        why: "Exploit and patch unsafe database queries.",
        source: "PortSwigger Academy",
        defaultDone: false
      },
      {
        id: "sec-idor",
        code: "IDOR",
        title: "Broken Access Control & IDOR",
        why: "One of the most common real-world bug bounty findings.",
        source: "PortSwigger Academy",
        defaultDone: false
      },
      {
        id: "sec-csrf",
        code: "CSRF",
        title: "CSRF, Clickjacking & CORS Misconfigurations",
        why: "Abuse cross-origin browser trust and missing anti-CSRF protections.",
        source: "PortSwigger Academy",
        defaultDone: false
      },
      {
        id: "sec-auth",
        code: "AuthSec",
        title: "Authentication Flaws, Password Reset & JWT Attacks",
        why: "Test login rate limits, token signing flaws, and logic bugs.",
        source: "PortSwigger Academy",
        defaultDone: false
      },
      {
        id: "sec-ssrf",
        code: "SSRF",
        title: "SSRF, Command Injection & Path Traversal",
        why: "Move from web parameters into internal services and server filesystems.",
        source: "PortSwigger Academy",
        defaultDone: false
      },
      {
        id: "sec-labs",
        code: "Labs",
        title: "Full Guided & CTF Practice (PortSwigger, TryHackMe, HTB)",
        why: "Build real-world methodology, write clear reports, and keep leveling up.",
        source: "TryHackMe / Hack The Box",
        defaultDone: false
      }
    ]
  }
];
