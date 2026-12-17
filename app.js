import { SYLLABUS_GROUPS } from "./data/syllabus.js?v=9";
import { CHALLENGES, SYNTAX_DRILLS } from "./data/challenges.js?v=9";
import { QUIZZES } from "./data/quizzes.js?v=9";
import { ROADMAP_PHASES } from "./data/roadmap.js?v=9";
import {
  runInSandbox,
  gradeChallenge,
  createReplSession,
  formatDisplay,
  formatJsLiteral,
  formatTestInputs,
  rewriteScratchInputs,
  valuesEqual
} from "./runner.js?v=9";

const STORAGE_KEY = "js_forge_progress_v1";

function getDefaultRoadmapChecked() {
  const map = {};
  ROADMAP_PHASES.forEach((phase) => {
    phase.items.forEach((item) => {
      if (item.defaultDone) map[item.id] = true;
    });
  });
  return map;
}

const DEFAULT_STATE = {
  mode: "challenges",
  challengeId: CHALLENGES[0].id,
  challengeFilter: "all",
  savedCode: {},
  solvedChallenges: [],
  testAttempts: {},
  unlockedSolutions: {},
  drillIndex: 0,
  solvedDrills: [],
  quizFilter: "all",
  quizIndex: 0,
  quizAnswers: {},
  roadmapChecked: getDefaultRoadmapChecked(),
  roadmapFilter: "all"
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      roadmapChecked: parsed.roadmapChecked ?? getDefaultRoadmapChecked()
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

const repl = createReplSession();
const replHistory = [];
let replHistoryCursor = -1;

// DOM Refs
const modeTabs = document.querySelectorAll(".mode-tab");
const views = {
  challenges: document.getElementById("view-challenges"),
  drills: document.getElementById("view-drills"),
  quizzes: document.getElementById("view-quizzes"),
  terminal: document.getElementById("view-terminal"),
  roadmap: document.getElementById("view-roadmap")
};

// Stats
const statChallenges = document.getElementById("stat-challenges");
const statDrills = document.getElementById("stat-drills");
const statQuizzes = document.getElementById("stat-quizzes");
const statRoadmap = document.getElementById("stat-roadmap");

function getRoadmapCounts() {
  let total = 0;
  let done = 0;
  ROADMAP_PHASES.forEach((p) => {
    p.items.forEach((item) => {
      total++;
      if (state.roadmapChecked[item.id]) done++;
    });
  });
  return { total, done };
}

function updateStats() {
  statChallenges.textContent = `${state.solvedChallenges.length}/${CHALLENGES.length}`;
  statDrills.textContent = `${state.solvedDrills.length}/${SYNTAX_DRILLS.length}`;
  const correctQuizzes = QUIZZES.filter(
    (q) => state.quizAnswers[q.id] === q.correctIndex
  ).length;
  statQuizzes.textContent = `${correctQuizzes}/${QUIZZES.length}`;
  const rm = getRoadmapCounts();
  statRoadmap.textContent = `${rm.done}/${rm.total}`;
}

function switchMode(mode) {
  state.mode = mode;
  saveState();
  modeTabs.forEach((btn) => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle("active", key === mode);
  });
}

modeTabs.forEach((btn) => {
  btn.addEventListener("click", () => switchMode(btn.dataset.mode));
});

// Helper: Editor line numbers & Tab key
function syncLineNumbers(textarea, gutter) {
  const lines = textarea.value.split("\n").length;
  let out = "";
  for (let i = 1; i <= lines; i++) {
    out += i + (i < lines ? "\n" : "");
  }
  gutter.textContent = out;
  gutter.scrollTop = textarea.scrollTop;
}

function enhanceEditor(textarea, gutter, onRun, onTest) {
  const update = () => syncLineNumbers(textarea, gutter);
  textarea.addEventListener("input", update);
  textarea.addEventListener("scroll", () => {
    gutter.scrollTop = textarea.scrollTop;
  });
  textarea.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value =
        textarea.value.slice(0, start) + "  " + textarea.value.slice(end);
      textarea.selectionStart = textarea.selectionEnd = start + 2;
      textarea.dispatchEvent(new Event("input"));
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (e.shiftKey && onTest) {
        onTest();
      } else if (onRun) {
        onRun();
      }
    }
  });
  update();
}

// ==========================================
// MODE 1: CODING CHALLENGES
// ==========================================
const challengeListEl = document.getElementById("challenge-list");
const challengeFilterEl = document.getElementById("challenge-filter");
const chChapterEl = document.getElementById("ch-chapter");
const chDiffEl = document.getElementById("ch-diff");
const chSolvedBadge = document.getElementById("ch-solved-badge");
const chTitleEl = document.getElementById("ch-title");
const chDescEl = document.getElementById("ch-desc");
const chGivenCard = document.getElementById("ch-given-card");
const chGivenLabel = document.getElementById("ch-given-label");
const chGivenEl = document.getElementById("ch-given");
const chGivenNoteEl = document.getElementById("ch-given-note");
const chExamplesCard = document.getElementById("ch-examples-card");
const chCasesHelperEl = document.getElementById("ch-cases-helper");
const chExamplesEl = document.getElementById("ch-examples");
const hintBoxEl = document.getElementById("hint-box");
const chEditor = document.getElementById("ch-editor");
const chLineNumbers = document.getElementById("ch-line-numbers");
const chTermOutput = document.getElementById("ch-terminal-output");
const chTestResults = document.getElementById("ch-test-results");
const chTermForm = document.getElementById("ch-term-form");
const chTermInput = document.getElementById("ch-term-input");
const testCountBadge = document.getElementById("test-count-badge");
const execTimeEl = document.getElementById("exec-time");
const termTabBtns = document.querySelectorAll(".term-tab");
const btnSolution = document.getElementById("btn-solution");
const chCmdHistory = [];
let chCmdCursor = -1;

function getCurrentChallenge() {
  return CHALLENGES.find((c) => c.id === state.challengeId) || CHALLENGES[0];
}

function setTerminalTab(tabName) {
  termTabBtns.forEach((b) =>
    b.classList.toggle("active", b.dataset.termTab === tabName)
  );
  chTermOutput.hidden = tabName !== "output";
  chTestResults.hidden = tabName !== "tests";
}

termTabBtns.forEach((btn) => {
  btn.addEventListener("click", () => setTerminalTab(btn.dataset.termTab));
});

function renderChallengeList() {
  const filter = state.challengeFilter;
  const items = CHALLENGES.filter(
    (c) => filter === "all" || c.category === filter
  );
  challengeListEl.innerHTML = "";

  items.forEach((ch) => {
    const isSolved = state.solvedChallenges.includes(ch.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `challenge-item${ch.id === state.challengeId ? " active" : ""}${
      isSolved ? " solved" : ""
    }`;
    btn.innerHTML = `
      <div>
        <div class="ch-item-title">${ch.title}</div>
        <div class="ch-item-meta">Ch. ${ch.chapter} · ${ch.difficulty}${
      ch.fromScratch ? '<span class="scratch-pill">BLANK</span>' : ""
    }</div>
      </div>
      <span class="ch-status-dot">${isSolved ? "✓" : ""}</span>
    `;
    btn.addEventListener("click", () => {
      state.challengeId = ch.id;
      saveState();
      renderChallengeList();
      renderCurrentChallenge();
    });
    challengeListEl.appendChild(btn);
  });
}

function formatProseHtml(text) {
  let escaped = escapeHtml(text);
  escaped = escaped.replace(/``([^`]+)``/g, (_, code) => `<code>${code}</code>`);
  escaped = escaped.replace(/`([^`]+)`/g, (_, code) => `<code>${code}</code>`);
  escaped = escaped.replace(/\*\*([^*]+)\*\*/g, (_, bold) => `<strong>${bold}</strong>`);
  return escaped.replace(/\n/g, "<br>");
}

function isSolutionUnlocked(ch) {
  const attempts = state.testAttempts[ch.id] || 0;
  return (
    attempts >= 2 ||
    state.solvedChallenges.includes(ch.id) ||
    Boolean(state.unlockedSolutions[ch.id])
  );
}

function updateSolutionButton(ch) {
  const attempts = state.testAttempts[ch.id] || 0;
  if (isSolutionUnlocked(ch)) {
    btnSolution.textContent = "Show Solution";
    btnSolution.classList.remove("btn-locked");
  } else {
    const left = 2 - attempts;
    btnSolution.textContent = `Show Solution (${left} ${left === 1 ? "attempt" : "attempts"} left)`;
    btnSolution.classList.add("btn-locked");
  }
}

function resetChallengeTerminal() {
  testCountBadge.textContent = "";
  execTimeEl.textContent = "";
  chTermOutput.innerHTML = `<div class="term-muted">Press <strong>Run</strong> (Ctrl+Enter) to run your code, or type <code>case(1)</code>, <code>case(2)</code>, or <code>cases</code> below.</div>`;
  chTestResults.innerHTML = `<div class="term-muted">Click <strong>Run Tests</strong> to verify all cases.</div>`;
  setTerminalTab("output");
}

function formatGivenBlock(ch) {
  if (ch.fromScratch) {
    chGivenLabel.textContent = "Blank File Mode (Nothing Pre-Defined)";
    const sample = ch.tests[0]?.inputs || {};
    const lines = Object.entries(sample).map(([k, v]) => `let ${k} = ${formatJsLiteral(v)};`);
    chGivenEl.textContent = lines.join("\n") || "// Declare your variables at the top";
    chGivenNoteEl.textContent =
      "Nothing is injected here — declare these variables yourself at the top of solution.js. Run Tests swaps their starting values to check every case below.";
    return;
  }

  chGivenLabel.textContent = "Already Put In For You (When You Click ▶ Run)";
  const sample = ch.tests[0];
  const lines = Object.entries(sample?.inputs || {}).map(
    ([k, v]) => `let ${k} = ${formatJsLiteral(v)};`
  );
  if (sample?.mockPrompt !== undefined) {
    lines.push(
      `// prompt() returns: ${sample.mockPrompt === null ? "null" : JSON.stringify(sample.mockPrompt)}`
    );
  }
  if (sample?.mockConfirm !== undefined) {
    lines.push(`// confirm() returns: ${String(sample.mockConfirm)}`);
  }
  chGivenEl.textContent = lines.join("\n") || "// No extra inputs";
  chGivenNoteEl.textContent =
    "These variables are already defined behind the scenes — don't redeclare them with let/const. Clicking Run Tests checks all cases below.";
}

function renderCurrentChallenge() {
  const ch = getCurrentChallenge();
  chChapterEl.textContent = `Ch. ${ch.chapter}`;
  chDiffEl.textContent = ch.difficulty;
  chDiffEl.className = `diff-badge ${ch.difficulty}`;
  chSolvedBadge.hidden = !state.solvedChallenges.includes(ch.id);

  chTitleEl.textContent = ch.title;
  chDescEl.innerHTML = formatProseHtml(ch.description);

  formatGivenBlock(ch);

  chExamplesEl.innerHTML = "";
  if (ch.tests && ch.tests.length > 0) {
    chExamplesCard.hidden = false;
    chCasesHelperEl.innerHTML = `Write <strong>one</strong> general solution — <strong>Run Tests</strong> checks your code against all ${ch.tests.length} cases below (or type <code>case(1)</code>, <code>case(2)</code> in the terminal).`;
    ch.tests.forEach((tc, idx) => {
      const row = document.createElement("div");
      row.className = "example-row";
      const outText =
        ch.testType === "log"
          ? tc.expectedLog
          : tc.expectedVar !== undefined
          ? `${ch.targetVar} = ${formatDisplay(tc.expectedVar)}`
          : tc.expectedLog;
      row.innerHTML = `<div class="example-case-tag">Case ${idx + 1} · ${escapeHtml(
        tc.label
      )}</div><strong>Input:</strong> ${escapeHtml(
        formatTestInputs(tc)
      )}<br><strong>Output:</strong> ${escapeHtml(outText).replace(/\n/g, "<br>")}`;
      chExamplesEl.appendChild(row);
    });
  } else {
    chExamplesCard.hidden = true;
  }

  hintBoxEl.hidden = true;
  hintBoxEl.innerHTML = "";

  updateSolutionButton(ch);

  chEditor.value = state.savedCode[ch.id] ?? ch.starterCode;
  syncLineNumbers(chEditor, chLineNumbers);
  resetChallengeTerminal();
}

chEditor.addEventListener("input", () => {
  const ch = getCurrentChallenge();
  state.savedCode[ch.id] = chEditor.value;
  saveState();
});

challengeFilterEl.value = state.challengeFilter;
challengeFilterEl.addEventListener("change", () => {
  state.challengeFilter = challengeFilterEl.value;
  saveState();
  renderChallengeList();
});

document.getElementById("btn-hint-1").addEventListener("click", () => {
  const ch = getCurrentChallenge();
  hintBoxEl.hidden = false;
  hintBoxEl.innerHTML = `<strong>Concept Hint:</strong> ${escapeHtml(ch.hint1)}`;
});

document.getElementById("btn-hint-2").addEventListener("click", () => {
  const ch = getCurrentChallenge();
  hintBoxEl.hidden = false;
  hintBoxEl.innerHTML = `<strong>Syntax Pattern:</strong><pre>${escapeHtml(ch.hint2)}</pre>`;
});

btnSolution.addEventListener("click", () => {
  const ch = getCurrentChallenge();
  hintBoxEl.hidden = false;
  if (isSolutionUnlocked(ch)) {
    hintBoxEl.innerHTML = `<strong>Reference Solution:</strong><pre>${escapeHtml(ch.solution)}</pre>`;
    return;
  }

  const left = 2 - (state.testAttempts[ch.id] || 0);
  hintBoxEl.innerHTML = `
    <div class="early-unlock-row">
      <span><strong>Anti-Peek Guard:</strong> Run tests ${left} more ${left === 1 ? "time" : "times"} (or try Hint 1 / Hint 2) to build recall before peeking.</span>
      <button class="btn btn-secondary btn-xs" id="btn-confirm-unlock" type="button">Unlock Solution Anyway</button>
    </div>
  `;
  document.getElementById("btn-confirm-unlock").addEventListener("click", () => {
    state.unlockedSolutions[ch.id] = true;
    saveState();
    updateSolutionButton(ch);
    hintBoxEl.innerHTML = `<strong>Reference Solution:</strong><pre>${escapeHtml(ch.solution)}</pre>`;
  });
});

document.getElementById("btn-reset-code").addEventListener("click", () => {
  const ch = getCurrentChallenge();
  delete state.savedCode[ch.id];
  saveState();
  chEditor.value = ch.starterCode;
  syncLineNumbers(chEditor, chLineNumbers);
  resetChallengeTerminal();
});

document.getElementById("btn-clear-term").addEventListener("click", () => {
  chTermOutput.innerHTML = `<div class="term-muted">Console cleared.</div>`;
  execTimeEl.textContent = "";
});

function renderWsHtml(str, showWs) {
  let out = "";
  for (const ch of str) {
    if (showWs && ch === " ") {
      out += '<span class="ws-dot">·</span>';
    } else {
      out += escapeHtml(ch);
    }
  }
  return out;
}

function buildStringDiffPair(expected, actual) {
  const showWs =
    expected.trim() === actual.trim() ||
    expected.replace(/\s+/g, "") === actual.replace(/\s+/g, "") ||
    /^\s|\s$/.test(expected) ||
    /^\s|\s$/.test(actual);

  let prefix = 0;
  while (prefix < expected.length && prefix < actual.length && expected[prefix] === actual[prefix]) {
    prefix++;
  }
  let suffix = 0;
  while (
    suffix < expected.length - prefix &&
    suffix < actual.length - prefix &&
    expected[expected.length - 1 - suffix] === actual[actual.length - 1 - suffix]
  ) {
    suffix++;
  }

  const expMid = expected.slice(prefix, expected.length - suffix);
  const actMid = actual.slice(prefix, actual.length - suffix);

  const expHtml =
    '"' +
    renderWsHtml(expected.slice(0, prefix), showWs) +
    (expMid ? `<span class="diff-mark-expected">${renderWsHtml(expMid, true)}</span>` : "") +
    renderWsHtml(expected.slice(expected.length - suffix), showWs) +
    '"';

  const actHtml =
    '"' +
    renderWsHtml(actual.slice(0, prefix), showWs) +
    (actMid ? `<span class="diff-mark-actual">${renderWsHtml(actMid, true)}</span>` : "") +
    renderWsHtml(actual.slice(actual.length - suffix), showWs) +
    '"';

  return { expHtml, actHtml };
}

async function runChallengeSample() {
  const ch = getCurrentChallenge();
  const sampleTest = ch.tests[0];
  setTerminalTab("output");
  chTermOutput.innerHTML = ch.fromScratch
    ? `<div class="term-line system">Running your script...</div>`
    : `<div class="term-line system">Running with ${escapeHtml(formatTestInputs(sampleTest))}...</div>`;

  const res = await runInSandbox({
    code: chEditor.value,
    inputs: ch.fromScratch ? {} : sampleTest.inputs,
    mockPrompt: sampleTest.mockPrompt,
    mockConfirm: sampleTest.mockConfirm,
    targetVars: ch.targetVar ? [ch.targetVar] : []
  });

  execTimeEl.textContent = res.ms ? `${res.ms} ms` : "";

  if (res.logs.length === 0 && res.ok) {
    const fallbackNote = ch.targetVar
      ? `(No console.log output. ${ch.targetVar} = ${formatDisplay(res.vars[ch.targetVar])})`
      : "(No console.log output.)";
    appendTermLine(chTermOutput, "system", fallbackNote);
  } else {
    res.logs.forEach((l) => appendTermLine(chTermOutput, l.type, l.text));
  }

  if (!res.ok) {
    appendTermLine(chTermOutput, "error", res.error);
  } else if (ch.targetVar) {
    appendTermLine(
      chTermOutput,
      "success",
      `Done. ${ch.targetVar} => ${formatDisplay(res.vars[ch.targetVar])}`
    );
  } else {
    appendTermLine(chTermOutput, "success", "Done.");
  }
}

async function runChallengeTests() {
  const ch = getCurrentChallenge();
  state.testAttempts[ch.id] = (state.testAttempts[ch.id] || 0) + 1;
  saveState();
  updateSolutionButton(ch);

  setTerminalTab("tests");
  chTestResults.innerHTML = `<div class="term-muted">Running ${ch.tests.length} test cases...</div>`;

  const results = await gradeChallenge(ch, chEditor.value);
  const passed = results.filter((r) => r.pass).length;
  testCountBadge.textContent = `(${passed}/${results.length})`;

  chTestResults.innerHTML = "";
  results.forEach((r, idx) => {
    const card = document.createElement("div");
    card.className = `test-case-card ${r.pass ? "pass" : "fail"}`;

    if (r.pass) {
      card.innerHTML = `
        <div class="test-case-head">
          <span>Test ${idx + 1}: ${escapeHtml(r.label)}</span>
          <span>PASS</span>
        </div>
        <div class="test-input-line">Input: <code>${escapeHtml(r.inputsSummary)}</code></div>
        <div class="test-case-detail">
          Output: <code>${escapeHtml(r.actualFormatted)}</code> <span class="type-pill">${escapeHtml(r.actualType)}</span>
        </div>
      `;
    } else {
      const typeMismatch = r.expectedType !== r.actualType;
      let expDisplayHtml = escapeHtml(r.expectedFormatted);
      let actDisplayHtml = escapeHtml(r.actualFormatted);

      if (typeof r.expectedRaw === "string" && typeof r.actualRaw === "string") {
        const diffPair = buildStringDiffPair(r.expectedRaw, r.actualRaw);
        expDisplayHtml = diffPair.expHtml;
        actDisplayHtml = diffPair.actHtml;
      }

      card.innerHTML = `
        <div class="test-case-head">
          <span>Test ${idx + 1}: ${escapeHtml(r.label)}</span>
          <span>FAIL</span>
        </div>
        <div class="test-input-line">Input: <code>${escapeHtml(r.inputsSummary)}</code></div>
        ${r.mismatchNote ? `<div class="mismatch-banner">${escapeHtml(r.mismatchNote)}</div>` : ""}
        <div class="diff-grid">
          <div class="diff-col">
            <div class="diff-col-head">
              <span>Expected</span>
              <span class="type-pill">${escapeHtml(r.expectedType)}</span>
            </div>
            <pre class="diff-val">${expDisplayHtml}</pre>
          </div>
          <div class="diff-col">
            <div class="diff-col-head">
              <span>Actual</span>
              <span class="type-pill${typeMismatch ? " mismatch" : ""}">${escapeHtml(r.actualType)}</span>
            </div>
            <pre class="diff-val">${actDisplayHtml}</pre>
          </div>
        </div>
      `;
    }

    chTestResults.appendChild(card);
  });

  if (passed === results.length) {
    if (!state.solvedChallenges.includes(ch.id)) {
      state.solvedChallenges.push(ch.id);
      saveState();
      updateStats();
      renderChallengeList();
      chSolvedBadge.hidden = false;
      updateSolutionButton(ch);
    }
    const banner = document.createElement("div");
    banner.className = "term-line success";
    banner.textContent = `All ${results.length} tests passed! Great job.`;
    chTestResults.prepend(banner);
  }
  chTestResults.scrollTop = 0;
}

async function runSpecificCaseInTerminal(caseNumber) {
  const ch = getCurrentChallenge();
  setTerminalTab("output");

  if (!Number.isInteger(caseNumber) || caseNumber < 1 || caseNumber > ch.tests.length) {
    appendTermLine(
      chTermOutput,
      "error",
      `Invalid case(${caseNumber}). Available cases for "${ch.title}": 1 to ${ch.tests.length}. Type cases to list all.`
    );
    chTermOutput.scrollTop = chTermOutput.scrollHeight;
    return;
  }

  const tc = ch.tests[caseNumber - 1];
  appendTermLine(
    chTermOutput,
    "system",
    `--- Case ${caseNumber} (${tc.label}): ${formatTestInputs(tc)} ---`
  );

  let execCode = chEditor.value;
  let execInputs = tc.inputs;
  if (ch.fromScratch) {
    const prep = rewriteScratchInputs(chEditor.value, tc.inputs);
    if (!prep.ok) {
      appendTermLine(chTermOutput, "error", prep.error);
      chTermOutput.scrollTop = chTermOutput.scrollHeight;
      return;
    }
    execCode = prep.code;
    execInputs = {};
  }

  const res = await runInSandbox({
    code: execCode,
    inputs: execInputs,
    mockPrompt: tc.mockPrompt,
    mockConfirm: tc.mockConfirm,
    targetVars: ch.targetVar ? [ch.targetVar] : []
  });

  execTimeEl.textContent = res.ms ? `${res.ms} ms` : "";
  res.logs.forEach((l) => appendTermLine(chTermOutput, l.type, l.text));

  if (!res.ok) {
    appendTermLine(chTermOutput, "error", res.error);
  } else if (ch.testType === "log") {
    const actualLog = res.logs.filter((l) => l.type === "log").map((l) => l.text).join("\n");
    const passed = actualLog === tc.expectedLog;
    appendTermLine(
      chTermOutput,
      passed ? "success" : "warn",
      passed
        ? `Case ${caseNumber} PASS -> ${formatDisplay(actualLog)}`
        : `Case ${caseNumber} FAIL -> Expected ${formatDisplay(tc.expectedLog)}, got ${formatDisplay(actualLog || "(no console.log)")}`
    );
  } else {
    const actualVar = res.vars[ch.targetVar];
    const varMatch = valuesEqual(actualVar, tc.expectedVar);
    const firstLog = res.logs.find((l) => l.type === "log")?.text;
    const logMatch = ch.testType !== "var_and_log" || firstLog === tc.expectedLog;
    const passed = varMatch && logMatch;
    appendTermLine(
      chTermOutput,
      passed ? "success" : "warn",
      passed
        ? `Case ${caseNumber} PASS -> ${ch.targetVar} = ${formatDisplay(actualVar)}`
        : !varMatch
        ? `Case ${caseNumber} FAIL -> Expected ${ch.targetVar} = ${formatDisplay(tc.expectedVar)}, got ${formatDisplay(actualVar)}`
        : `Case ${caseNumber} FAIL -> ${ch.targetVar} matched, but expected console.log("${tc.expectedLog}")`
    );
  }
  chTermOutput.scrollTop = chTermOutput.scrollHeight;
}

function listCasesInTerminal() {
  const ch = getCurrentChallenge();
  setTerminalTab("output");
  appendTermLine(chTermOutput, "system", `--- All ${ch.tests.length} cases for "${ch.title}" ---`);
  ch.tests.forEach((tc, idx) => {
    const expectedStr =
      ch.testType === "log"
        ? formatDisplay(tc.expectedLog)
        : `${ch.targetVar} = ${formatDisplay(tc.expectedVar)}`;
    appendTermLine(
      chTermOutput,
      "log",
      `case(${idx + 1}) [${tc.label}]: ${formatTestInputs(tc)}  ->  Expected: ${expectedStr}`
    );
  });
  appendTermLine(chTermOutput, "system", "Tip: Type case(1), case(2), ... to run your code on a specific case.");
  chTermOutput.scrollTop = chTermOutput.scrollHeight;
}

chTermForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const cmd = chTermInput.value.trim();
  if (!cmd) return;
  chCmdHistory.unshift(cmd);
  chCmdCursor = -1;
  chTermInput.value = "";
  setTerminalTab("output");
  appendTermLine(chTermOutput, "log", `> ${cmd}`);

  const lower = cmd.toLowerCase();
  if (lower === "clear" || lower === ".clear") {
    chTermOutput.innerHTML = `<div class="term-muted">Console cleared. Type <code>case(1)</code> or <code>cases</code> anytime.</div>`;
    execTimeEl.textContent = "";
    return;
  }
  if (lower === "help" || lower === ".help") {
    appendTermLine(chTermOutput, "system", "Commands: case(1), case(2), ... | cases (list all) | clear | or any JS expression");
    chTermOutput.scrollTop = chTermOutput.scrollHeight;
    return;
  }
  if (lower === "cases" || lower === "cases()" || lower === "list") {
    listCasesInTerminal();
    return;
  }

  const caseMatch = cmd.match(/^case\s*(?:\(\s*(-?\d+)\s*\)|\s+(-?\d+))$/i);
  if (caseMatch) {
    const num = Number(caseMatch[1] ?? caseMatch[2]);
    await runSpecificCaseInTerminal(num);
    return;
  }

  // Fallback: evaluate quick JS expression in sandbox
  const res = await runInSandbox({
    code: `console.log(${cmd});`,
    inputs: {}
  });
  if (res.ok && res.logs.length > 0) {
    appendTermLine(chTermOutput, "system", `<- ${res.logs[0].text}`);
  } else if (!res.ok) {
    appendTermLine(chTermOutput, "error", `${res.error} (Tip: use case(1), case(2), or cases)`);
  }
  chTermOutput.scrollTop = chTermOutput.scrollHeight;
});

chTermInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") {
    if (chCmdCursor + 1 < chCmdHistory.length) {
      e.preventDefault();
      chCmdCursor++;
      chTermInput.value = chCmdHistory[chCmdCursor];
    }
  } else if (e.key === "ArrowDown") {
    if (chCmdCursor > 0) {
      e.preventDefault();
      chCmdCursor--;
      chTermInput.value = chCmdHistory[chCmdCursor];
    } else if (chCmdCursor === 0) {
      e.preventDefault();
      chCmdCursor = -1;
      chTermInput.value = "";
    }
  }
});

document.getElementById("btn-run-code").addEventListener("click", runChallengeSample);
document.getElementById("btn-test-code").addEventListener("click", runChallengeTests);
enhanceEditor(chEditor, chLineNumbers, runChallengeSample, runChallengeTests);

// ==========================================
// MODE 2: SYNTAX DRILLS
// ==========================================
const drillCounterEl = document.getElementById("drill-counter");
const drillChapterEl = document.getElementById("drill-chapter");
const drillTopicEl = document.getElementById("drill-topic");
const drillSolvedBadge = document.getElementById("drill-solved-badge");
const drillTitleEl = document.getElementById("drill-title");
const drillPromptEl = document.getElementById("drill-prompt");
const drillEditor = document.getElementById("drill-editor");
const drillFeedbackEl = document.getElementById("drill-feedback");
const drillDotsEl = document.getElementById("drill-dots");

function renderDrill() {
  const drill = SYNTAX_DRILLS[state.drillIndex] || SYNTAX_DRILLS[0];
  drillCounterEl.textContent = `Drill ${state.drillIndex + 1} / ${SYNTAX_DRILLS.length}`;
  drillChapterEl.textContent = `Ch. ${drill.chapter}`;
  drillTopicEl.textContent = drill.topic;
  drillSolvedBadge.hidden = !state.solvedDrills.includes(drill.id);
  drillTitleEl.textContent = drill.title;
  drillPromptEl.textContent = drill.prompt;
  drillEditor.value = drill.starterCode;
  drillFeedbackEl.hidden = true;
  drillFeedbackEl.className = "drill-feedback";

  drillDotsEl.innerHTML = "";
  SYNTAX_DRILLS.forEach((d, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.textContent = String(idx + 1);
    dot.className = `drill-dot${idx === state.drillIndex ? " active" : ""}${
      state.solvedDrills.includes(d.id) ? " done" : ""
    }`;
    dot.addEventListener("click", () => {
      state.drillIndex = idx;
      saveState();
      renderDrill();
    });
    drillDotsEl.appendChild(dot);
  });
}

async function checkDrill() {
  const drill = SYNTAX_DRILLS[state.drillIndex];
  const code = drillEditor.value;
  const targetNames = [
    ...new Set(
      [...code.matchAll(/\b(?:let|const|var)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1])
    )
  ];

  const evalRes = await runInSandbox({
    code,
    mockPrompt: "Delhi",
    mockConfirm: true,
    targetVars: targetNames
  });

  if (!evalRes.ok) {
    drillFeedbackEl.hidden = false;
    drillFeedbackEl.className = "drill-feedback fail";
    drillFeedbackEl.textContent = evalRes.error;
    return;
  }

  const verdict = drill.validate(code, evalRes);

  const renderFeedback = () => {
    drillFeedbackEl.hidden = false;
    drillFeedbackEl.className = `drill-feedback ${verdict.ok ? "pass" : "fail"}`;
    drillFeedbackEl.innerHTML = `<div>${escapeHtml(verdict.msg)}</div>`;
    if (verdict.tip) {
      const tipEl = document.createElement("div");
      tipEl.className = "drill-tip";
      tipEl.textContent = `Tip: ${verdict.tip}`;
      drillFeedbackEl.appendChild(tipEl);
    }
  };

  if (verdict.ok && !state.solvedDrills.includes(drill.id)) {
    state.solvedDrills.push(drill.id);
    saveState();
    updateStats();
    drillSolvedBadge.hidden = false;
    renderDrill();
    drillEditor.value = code;
  }
  renderFeedback();
}

document.getElementById("btn-check-drill").addEventListener("click", checkDrill);
document.getElementById("btn-drill-hint").addEventListener("click", () => {
  const drill = SYNTAX_DRILLS[state.drillIndex];
  drillFeedbackEl.hidden = false;
  drillFeedbackEl.className = "drill-feedback";
  drillFeedbackEl.textContent = `Hint: ${drill.hint}`;
});
document.getElementById("btn-drill-answer").addEventListener("click", () => {
  const drill = SYNTAX_DRILLS[state.drillIndex];
  drillFeedbackEl.hidden = false;
  drillFeedbackEl.className = "drill-feedback";
  drillFeedbackEl.innerHTML = `<strong>Expected Syntax:</strong><pre class="quiz-code" style="margin:8px 0 0">${escapeHtml(
    drill.answer
  )}</pre>`;
});
document.getElementById("btn-drill-prev").addEventListener("click", () => {
  state.drillIndex =
    (state.drillIndex - 1 + SYNTAX_DRILLS.length) % SYNTAX_DRILLS.length;
  saveState();
  renderDrill();
});
document.getElementById("btn-drill-next").addEventListener("click", () => {
  state.drillIndex = (state.drillIndex + 1) % SYNTAX_DRILLS.length;
  saveState();
  renderDrill();
});
drillEditor.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    checkDrill();
  }
});

// ==========================================
// MODE 3: QUIZZES
// ==========================================
const quizFilterEl = document.getElementById("quiz-filter");
const quizCounterEl = document.getElementById("quiz-counter");
const quizChapterEl = document.getElementById("quiz-chapter");
const quizTopicEl = document.getElementById("quiz-topic");
const quizAnsweredBadge = document.getElementById("quiz-answered-badge");
const quizQuestionEl = document.getElementById("quiz-question");
const quizCodeEl = document.getElementById("quiz-code");
const quizOptionsEl = document.getElementById("quiz-options");
const quizExplanationEl = document.getElementById("quiz-explanation");
const btnQuizToTerm = document.getElementById("btn-quiz-to-term");

function getFilteredQuizzes() {
  if (state.quizFilter === "all") return QUIZZES;
  return QUIZZES.filter((q) => q.category === state.quizFilter);
}

function renderQuiz() {
  const list = getFilteredQuizzes();
  if (state.quizIndex >= list.length) state.quizIndex = 0;
  const q = list[state.quizIndex];

  quizCounterEl.textContent = `${state.quizIndex + 1} / ${list.length}`;
  quizChapterEl.textContent = `Ch. ${q.chapter}`;
  quizTopicEl.textContent = q.topic;
  quizQuestionEl.textContent = q.question;

  if (q.code) {
    quizCodeEl.hidden = false;
    quizCodeEl.textContent = q.code;
  } else {
    quizCodeEl.hidden = true;
  }
  btnQuizToTerm.hidden = !q.code;

  const chosen = state.quizAnswers[q.id];
  const answered = chosen !== undefined;
  quizAnsweredBadge.hidden = !answered;

  quizOptionsEl.innerHTML = "";
  const keys = ["A", "B", "C", "D"];
  q.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-option";
    if (answered) {
      btn.disabled = true;
      if (idx === q.correctIndex) btn.classList.add("correct");
      else if (idx === chosen) btn.classList.add("wrong");
    }
    btn.innerHTML = `<span class="option-key">${keys[idx]}</span><span>${escapeHtml(
      opt
    )}</span>`;
    btn.addEventListener("click", () => {
      state.quizAnswers[q.id] = idx;
      saveState();
      updateStats();
      renderQuiz();
    });
    quizOptionsEl.appendChild(btn);
  });

  if (answered) {
    const isCorrect = chosen === q.correctIndex;
    quizExplanationEl.hidden = false;
    quizExplanationEl.className = `quiz-explanation ${isCorrect ? "pass" : "fail"}`;
    quizExplanationEl.innerHTML = `<strong>${
      isCorrect ? "Correct!" : "Not quite."
    }</strong> ${escapeHtml(q.explanation)}`;
  } else {
    quizExplanationEl.hidden = true;
  }
}

quizFilterEl.value = state.quizFilter;
quizFilterEl.addEventListener("change", () => {
  state.quizFilter = quizFilterEl.value;
  state.quizIndex = 0;
  saveState();
  renderQuiz();
});

document.getElementById("btn-quiz-prev").addEventListener("click", () => {
  const list = getFilteredQuizzes();
  state.quizIndex = (state.quizIndex - 1 + list.length) % list.length;
  saveState();
  renderQuiz();
});

document.getElementById("btn-quiz-next").addEventListener("click", () => {
  const list = getFilteredQuizzes();
  state.quizIndex = (state.quizIndex + 1) % list.length;
  saveState();
  renderQuiz();
});

btnQuizToTerm.addEventListener("click", () => {
  const list = getFilteredQuizzes();
  const q = list[state.quizIndex];
  if (q && q.code) {
    sbEditor.value = q.code;
    syncLineNumbers(sbEditor, sbLineNumbers);
    switchMode("terminal");
  }
});

// ==========================================
// MODE 4: FREE TERMINAL & SCRATCHPAD
// ==========================================
const sbEditor = document.getElementById("sb-editor");
const sbLineNumbers = document.getElementById("sb-line-numbers");
const sbPresets = document.getElementById("sandbox-presets");
const replOutput = document.getElementById("repl-output");
const replForm = document.getElementById("repl-form");
const replInput = document.getElementById("repl-input");

const PRESETS = {
  conversions: `"use strict";
// Chapter 2.7: Type Conversions Lab
console.log('Number("  42  ") =>', Number("  42  "));
console.log('Number("42px")   =>', Number("42px"));
console.log('Number(null)     =>', Number(null));
console.log('Number(undefined)=>', Number(undefined));
console.log('Boolean("0")     =>', Boolean("0"));
console.log('Boolean(0)       =>', Boolean(0));`,
  operators: `"use strict";
// Chapter 2.8: Prefix/Postfix & Concatenation
let a = 1, b = 1;
let c = ++a;
let d = b++;
console.log({ a, b, c, d });

console.log('2 + 2 + "1" =>', 2 + 2 + "1");
console.log('"1" + 2 + 2 =>', "1" + 2 + 2);
console.log('+"10" + +"5" =>', +"10" + +"5");`,
  comparisons: `"use strict";
// Chapter 2.9: Weird Comparisons
console.log('"2" > "12"     =>', "2" > "12");
console.log('null > 0       =>', null > 0);
console.log('null == 0      =>', null == 0);
console.log('null >= 0      =>', null >= 0);
console.log('null == undef  =>', null == undefined);
console.log('null === undef =>', null === undefined);`,
  conditionals: `"use strict";
// Chapter 2.10: Branching with if / ?
let score = 82;
let grade =
  score >= 90 ? "S" :
  score >= 75 ? "A" :
  score >= 50 ? "B" :
  "Fail";
console.log(\`Score \${score} -> Grade \${grade}\`);`,
  logical: `"use strict";
// Chapter 2.11: Logical Operators (||, &&, !)
let customName = "";
let fallbackName = customName || "Arnav";
console.log("Display:", fallbackName);

console.log("Precedence:", null || 2 && 3 || 4);
console.log("Double NOT:", !!"0", !!0);`,
  interaction: `"use strict";
// Chapter 2.6: Browser Interaction
let user = prompt("What is your name?", "Arnav");
let ready = confirm(\`Start practicing JavaScript, \${user}?\`);
alert(ready ? "Awesome! Let's go." : "Take your time!");`
};

sbEditor.value = PRESETS.conversions;
appendTermLine(
  replOutput,
  "system",
  "JS Forge Interactive Terminal ready (Ch. 1.1 – 2.11). Run the left script or type commands below! Type .clear to clear."
);

function runSandboxScript() {
  appendTermLine(replOutput, "system", "--- Running scratchpad.js ---");
  const res = repl.runScript(sbEditor.value, (l) => {
    appendTermLine(replOutput, l.type, l.text);
  });
  if (!res.ok) {
    appendTermLine(replOutput, "error", res.error);
  } else {
    appendTermLine(replOutput, "success", `Finished in ${res.ms} ms`);
  }
  replOutput.scrollTop = replOutput.scrollHeight;
}

sbPresets.addEventListener("change", () => {
  if (sbPresets.value && PRESETS[sbPresets.value]) {
    sbEditor.value = PRESETS[sbPresets.value];
    syncLineNumbers(sbEditor, sbLineNumbers);
  }
});

document.getElementById("btn-sandbox-run").addEventListener("click", runSandboxScript);
document.getElementById("btn-sandbox-clear-code").addEventListener("click", () => {
  sbEditor.value = `"use strict";\n`;
  syncLineNumbers(sbEditor, sbLineNumbers);
});
document.getElementById("btn-repl-clear").addEventListener("click", () => {
  repl.resetRepl();
  replOutput.innerHTML = "";
  appendTermLine(replOutput, "system", "Console and REPL variables cleared.");
});

enhanceEditor(sbEditor, sbLineNumbers, runSandboxScript);

replForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const cmd = replInput.value.trim();
  if (!cmd) return;
  replHistory.unshift(cmd);
  replHistoryCursor = -1;
  replInput.value = "";

  if (cmd === ".clear" || cmd === "clear") {
    repl.resetRepl();
    replOutput.innerHTML = "";
    appendTermLine(replOutput, "system", "Console cleared.");
    return;
  }

  appendTermLine(replOutput, "log", `> ${cmd}`);
  const res = repl.evalReplLine(cmd);
  res.logs.forEach((l) => appendTermLine(replOutput, l.type, l.text));
  if (!res.ok) {
    appendTermLine(replOutput, "error", res.error);
  } else if (res.hasValue) {
    appendTermLine(replOutput, "system", `<- ${formatDisplay(res.value)}`);
  }
  replOutput.scrollTop = replOutput.scrollHeight;
});

replInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") {
    if (replHistoryCursor + 1 < replHistory.length) {
      e.preventDefault();
      replHistoryCursor++;
      replInput.value = replHistory[replHistoryCursor];
    }
  } else if (e.key === "ArrowDown") {
    if (replHistoryCursor > 0) {
      e.preventDefault();
      replHistoryCursor--;
      replInput.value = replHistory[replHistoryCursor];
    } else if (replHistoryCursor === 0) {
      e.preventDefault();
      replHistoryCursor = -1;
      replInput.value = "";
    }
  }
});

// ==========================================
// MODE 5: COMPLETE ROADMAP
// ==========================================
const roadmapPhasesContainer = document.getElementById("roadmap-phases-container");
const roadmapOverallText = document.getElementById("roadmap-overall-text");
const roadmapOverallBar = document.getElementById("roadmap-overall-bar");
const roadmapFilterBtns = document.querySelectorAll("[data-rm-filter]");

function renderRoadmapView() {
  const { total, done } = getRoadmapCounts();
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  roadmapOverallText.textContent = `${done} / ${total} completed (${pct}%)`;
  roadmapOverallBar.style.width = `${pct}%`;

  roadmapFilterBtns.forEach((b) => {
    const active = b.dataset.rmFilter === state.roadmapFilter;
    b.classList.toggle("active", active);
    b.classList.toggle("btn-secondary", active);
    b.classList.toggle("btn-ghost", !active);
  });

  roadmapPhasesContainer.innerHTML = "";
  ROADMAP_PHASES.forEach((phase) => {
    const phaseTotal = phase.items.length;
    const phaseDone = phase.items.filter((it) => state.roadmapChecked[it.id]).length;
    const phasePct = phaseTotal > 0 ? Math.round((phaseDone / phaseTotal) * 100) : 0;

    const visibleItems = phase.items.filter((it) => {
      const checked = Boolean(state.roadmapChecked[it.id]);
      if (state.roadmapFilter === "done") return checked;
      if (state.roadmapFilter === "next") return !checked;
      return true;
    });

    if (visibleItems.length === 0) return;

    const card = document.createElement("div");
    card.className = "phase-card";
    card.innerHTML = `
      <div class="phase-header">
        <div>
          <h2>${escapeHtml(phase.title)}</h2>
          <p>${escapeHtml(phase.subtitle)}</p>
        </div>
        <div class="phase-stat-wrap">
          <span class="phase-count">${phaseDone}/${phaseTotal}</span>
          <div class="phase-mini-track">
            <div class="phase-mini-fill" style="width: ${phasePct}%"></div>
          </div>
        </div>
      </div>
      <div class="phase-items"></div>
    `;

    const listEl = card.querySelector(".phase-items");
    visibleItems.forEach((item) => {
      const checked = Boolean(state.roadmapChecked[item.id]);
      const row = document.createElement("div");
      row.className = `roadmap-row${checked ? " checked" : ""}`;
      row.innerHTML = `
        <button
          class="tick-btn"
          type="button"
          aria-pressed="${String(checked)}"
          aria-label="Mark ${escapeHtml(item.title)} as completed"
          title="${checked ? "Marked completed (click to uncheck)" : "Click to tick as completed"}"
        >✓</button>
        <div class="roadmap-row-body">
          <div class="roadmap-row-top">
            <span class="chapter-tag">${escapeHtml(item.code)}</span>
            <span class="roadmap-row-title">${escapeHtml(item.title)}</span>
          </div>
          <p class="roadmap-why">${escapeHtml(item.why)}</p>
        </div>
        <div class="roadmap-row-actions">
          <span class="source-pill">${escapeHtml(item.source)}</span>
          ${
            item.hasPractice
              ? '<button class="btn btn-secondary btn-xs btn-rm-practice" type="button">Practice →</button>'
              : checked
              ? '<span class="practice-ready-pill">Done · Ready for Practice</span>'
              : ""
          }
        </div>
      `;

      row.querySelector(".tick-btn").addEventListener("click", () => {
        if (state.roadmapChecked[item.id]) {
          delete state.roadmapChecked[item.id];
        } else {
          state.roadmapChecked[item.id] = true;
        }
        saveState();
        updateStats();
        renderRoadmapView();
      });

      const pracBtn = row.querySelector(".btn-rm-practice");
      if (pracBtn) {
        pracBtn.addEventListener("click", () => switchMode("challenges"));
      }

      listEl.appendChild(row);
    });

    roadmapPhasesContainer.appendChild(card);
  });

  if (roadmapPhasesContainer.children.length === 0) {
    roadmapPhasesContainer.innerHTML = `<div class="roadmap-overview-card"><p class="term-muted" style="margin:0">No topics match this filter yet.</p></div>`;
  }
}

roadmapFilterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.roadmapFilter = btn.dataset.rmFilter;
    saveState();
    renderRoadmapView();
  });
});

document.getElementById("btn-reset-roadmap").addEventListener("click", () => {
  if (confirm("Reset roadmap tick marks back to your Ch. 1.1 – 2.11 baseline?")) {
    state.roadmapChecked = getDefaultRoadmapChecked();
    saveState();
    updateStats();
    renderRoadmapView();
  }
});

// ==========================================
// ROADMAP MODAL
// ==========================================
const roadmapModal = document.getElementById("roadmap-modal");
const roadmapBody = document.getElementById("roadmap-body");

function renderRoadmap() {
  roadmapBody.innerHTML = "";
  SYLLABUS_GROUPS.forEach((grp) => {
    const section = document.createElement("div");
    section.className = "roadmap-group";
    section.innerHTML = `<h3>${escapeHtml(grp.title)}</h3>`;
    const grid = document.createElement("div");
    grid.className = "roadmap-grid";

    grp.items.forEach((item) => {
      const card = document.createElement("div");
      card.className = `roadmap-item ${item.unlocked ? "unlocked" : "locked"}`;
      card.innerHTML = `<span>${item.unlocked ? "✅" : "🔒"}</span><span><strong>${escapeHtml(
        item.id
      )}</strong> ${escapeHtml(item.name)}</span>`;
      grid.appendChild(card);
    });

    section.appendChild(grid);
    roadmapBody.appendChild(section);
  });
}

document.getElementById("btn-roadmap").addEventListener("click", () => {
  renderRoadmap();
  roadmapModal.hidden = false;
});
document.getElementById("btn-close-roadmap").addEventListener("click", () => {
  roadmapModal.hidden = true;
});
document.getElementById("btn-done-roadmap").addEventListener("click", () => {
  roadmapModal.hidden = true;
});
document.getElementById("btn-reset-progress").addEventListener("click", () => {
  if (confirm("Reset all solved challenges, drill checks, and quiz answers?")) {
    state = structuredClone(DEFAULT_STATE);
    saveState();
    updateStats();
    renderChallengeList();
    renderCurrentChallenge();
    renderDrill();
    renderQuiz();
    renderRoadmapView();
    roadmapModal.hidden = true;
  }
});
roadmapModal.addEventListener("click", (e) => {
  if (e.target === roadmapModal) roadmapModal.hidden = true;
});

// Utilities
function appendTermLine(container, type, text) {
  const div = document.createElement("div");
  div.className = `term-line ${type}`;
  div.textContent = text;
  container.appendChild(div);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Initialize app
updateStats();
switchMode(state.mode);
renderChallengeList();
renderCurrentChallenge();
renderDrill();
renderQuiz();
renderRoadmapView();
