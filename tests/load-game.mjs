import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const indexPath = path.join(root, "index.html");

function createClassList(el) {
  const set = new Set();
  return {
    add(...names) { names.forEach((name) => set.add(name)); },
    remove(...names) { names.forEach((name) => set.delete(name)); },
    contains(name) { return set.has(name); },
    toggle(name, force) {
      const on = force === undefined ? !set.has(name) : !!force;
      if (on) set.add(name);
      else set.delete(name);
      return on;
    }
  };
}

function createElement(tag) {
  const el = {
    tagName: String(tag).toUpperCase(),
    children: [],
    attributes: {},
    dataset: {},
    style: {},
    listeners: {},
    value: "",
    hidden: false,
    disabled: false,
    textContent: "",
    innerHTML: "",
    parent: null,
    classList: null,
    setAttribute(name, value) {
      this.attributes[name] = String(value);
      if (name === "data-sq") this.dataset.sq = String(value);
    },
    getAttribute(name) {
      return this.attributes[name] ?? null;
    },
    addEventListener(type, fn) {
      (this.listeners[type] ||= []).push(fn);
    },
    dispatchEvent(event) {
      const type = typeof event === "string" ? event : event.type;
      for (const fn of this.listeners[type] || []) fn.call(this, event);
    },
    appendChild(child) {
      child.parent = this;
      this.children.push(child);
      return child;
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    },
    querySelectorAll(selector) {
      const found = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (matches(child, selector)) found.push(child);
          walk(child);
        }
      };
      walk(this);
      return found;
    }
  };
  el.classList = createClassList(el);
  Object.defineProperty(el, "innerHTML", {
    get() { return this._html || ""; },
    set(value) {
      this._html = String(value);
      this.children = [];
      if (this._html.includes('class="piece')) {
        const piece = createElement("span");
        piece.classList.add("piece");
        this.appendChild(piece);
      }
    }
  });
  return el;
}

function matches(el, selector) {
  const sq = selector.match(/^\[data-sq="(\d+)"\]$/);
  if (sq) return String(el.dataset.sq) === sq[1];
  if (selector === ".piece") return el.classList.contains("piece");
  const data = selector.match(/^\[data-(clock|chip)="([wb])"\]$/);
  if (data) return el.attributes["data-" + data[1]] === data[2];
  return false;
}

function extractScripts(html) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  if (scripts.length !== 2) {
    throw new Error("index.html muss genau zwei eingebettete Skripte enthalten, gefunden: " + scripts.length);
  }
  if (!scripts[0].includes("/*ENGINE-START*/") || !scripts[0].includes("function chronoDelta")) {
    throw new Error("Das erste Skript ist nicht die erwartete Engine.");
  }
  return scripts;
}

export function loadGame() {
  const html = fs.readFileSync(indexPath, "utf8");
  const [engineSrc, uiSrcRaw] = extractScripts(html);
  const uiEnding = "      newGame();\n    })();";
  if (!uiSrcRaw.includes(uiEnding)) {
    throw new Error("Die Oberfläche endet nicht mit dem erwarteten newGame()-Aufruf.");
  }
  const uiSrc = uiSrcRaw.replace(
    uiEnding,
    `      newGame();
      globalThis.__chronoTest = {
        get G() { return G; },
        makeMove: makeMove,
        newGame: newGame,
        flagFall: flagFall,
        parseFEN: parseFEN,
        legalMoves: legalMoves,
        chronoDelta: chronoDelta
      };
    })();`
  );

  const elements = new Map();
  const ensure = (id) => {
    if (!elements.has(id)) {
      const el = createElement(id === "modeSel" || id === "strengthSel" || id === "timeSel" ? "select" : "div");
      el.id = id;
      elements.set(id, el);
    }
    return elements.get(id);
  };

  for (const id of [
    "board", "barTop", "barBottom", "statusText", "statusSub", "deltaLine", "moveList",
    "modeSel", "strengthSel", "timeSel", "soundBtn", "pauseOverlay", "promoOverlay",
    "promoRow", "promoCancel", "newBtn", "undoBtn", "flipBtn", "pauseBtn"
  ]) ensure(id);

  ensure("modeSel").value = "ai-white";
  ensure("strengthSel").value = "mittel";
  ensure("timeSel").value = "5";
  ensure("pauseOverlay").hidden = true;
  ensure("promoOverlay").hidden = true;

  let now = 0;
  const intervals = [];
  const timeouts = [];

  const document = {
    getElementById(id) { return ensure(id); },
    createElement,
    querySelector(selector) {
      for (const el of elements.values()) {
        if (matches(el, selector)) return el;
        const nested = el.querySelector(selector);
        if (nested) return nested;
      }
      return null;
    }
  };

  const context = {
    console,
    document,
    window: null,
    performance: { now: () => now },
    setInterval(fn) { intervals.push(fn); return intervals.length; },
    setTimeout(fn) { timeouts.push(fn); return timeouts.length; },
    clearTimeout() {},
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    parseInt,
    isNaN
  };
  context.window = context;
  context.globalThis = context;
  context.window.matchMedia = () => ({ matches: true });
  context.self = context;

  vm.createContext(context);
  vm.runInContext(engineSrc, context, { filename: "index.html#engine" });
  vm.runInContext(uiSrc, context, { filename: "index.html#ui" });

  const api = context.__chronoTest;
  if (!api) throw new Error("Die Testbrücke zur Oberfläche wurde nicht gesetzt.");

  function startTwoPlayer(minutes = 5) {
    ensure("modeSel").value = "two";
    ensure("timeSel").value = String(minutes);
    ensure("strengthSel").value = "mittel";
    api.newGame();
  }

  function square(name) {
    const file = "abcdefgh".indexOf(name[0]);
    const rank = Number(name[1]);
    return (8 - rank) * 8 + file;
  }

  function findMove(from, to, promo) {
    const move = api.legalMoves(api.G.state).find((candidate) =>
      candidate.from === square(from) &&
      candidate.to === square(to) &&
      (!promo || candidate.promo === promo)
    );
    if (!move) throw new Error("Zug nicht legal: " + from + to + (promo || ""));
    return move;
  }

  function play(from, to, promo) {
    api.makeMove(findMove(from, to, promo));
  }

  function advance(ms) {
    now += ms;
    for (const fn of intervals) fn();
  }

  return {
    context,
    api,
    elements,
    startTwoPlayer,
    play,
    findMove,
    square,
    advance,
    now: () => now
  };
}

export function loadEngine() {
  const html = fs.readFileSync(indexPath, "utf8");
  const [engineSrc] = extractScripts(html);
  const context = { console };
  vm.createContext(context);
  vm.runInContext(
    engineSrc + `
      this.initialState = initialState;
      this.parseFEN = parseFEN;
      this.legalMoves = legalMoves;
      this.applyMove = applyMove;
      this.inCheck = inCheck;
      this.chronoDelta = chronoDelta;
      this.insufficientMaterial = insufficientMaterial;
      this.hasMatingMaterial = hasMatingMaterial;
      this.positionKey = positionKey;
      this.sqName = sqName;
    `,
    context,
    { filename: "index.html#engine" }
  );
  return context;
}

export function perft(engine, state, depth) {
  if (depth === 0) return 1;
  const moves = engine.legalMoves(state);
  if (depth === 1) return moves.length;
  let total = 0;
  for (const move of moves) total += perft(engine, engine.applyMove(state, move), depth - 1);
  return total;
}

export function findEngineMove(engine, state, from, to, promo) {
  const move = engine.legalMoves(state).find((candidate) =>
    engine.sqName(candidate.from) === from &&
    engine.sqName(candidate.to) === to &&
    (!promo || candidate.promo === promo)
  );
  if (!move) throw new Error("Zug nicht legal: " + from + to + (promo || ""));
  return move;
}

export function playEngine(engine, state, pairs) {
  let next = state;
  for (const [from, to, promo] of pairs) {
    next = engine.applyMove(next, findEngineMove(engine, next, from, to, promo));
  }
  return next;
}
