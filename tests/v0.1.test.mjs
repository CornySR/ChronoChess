import test from "node:test";
import assert from "node:assert/strict";
import {
  loadEngine,
  loadGame,
  perft,
  findEngineMove,
  playEngine
} from "./load-game.mjs";

const engine = loadEngine();

function sqNameBoard(state, name) {
  const file = "abcdefgh".indexOf(name[0]);
  const rank = Number(name[1]);
  return state.board[(8 - rank) * 8 + file];
}

test("Perft der Startstellung", () => {
  const start = engine.initialState();
  assert.equal(perft(engine, start, 1), 20);
  assert.equal(perft(engine, start, 2), 400);
  assert.equal(perft(engine, start, 3), 8902);
  assert.equal(perft(engine, start, 4), 197281);
});

test("Perft der schon geprüften Sonderstellungen", () => {
  const kiwipete = engine.parseFEN("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1");
  assert.equal(perft(engine, kiwipete, 1), 48);
  assert.equal(perft(engine, kiwipete, 2), 2039);
  assert.equal(perft(engine, kiwipete, 3), 97862);

  const endgame = engine.parseFEN("8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1");
  assert.equal(perft(engine, endgame, 1), 14);
  assert.equal(perft(engine, endgame, 2), 191);
  assert.equal(perft(engine, endgame, 3), 2812);
  assert.equal(perft(engine, endgame, 4), 43238);

  const promo = engine.parseFEN("r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1");
  assert.equal(perft(engine, promo, 1), 6);
  assert.equal(perft(engine, promo, 2), 264);
  assert.equal(perft(engine, promo, 3), 9467);

  const castle = engine.parseFEN("rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8");
  assert.equal(perft(engine, castle, 1), 44);
  assert.equal(perft(engine, castle, 2), 1486);
  assert.equal(perft(engine, castle, 3), 62379);
});

test("Rochade, gesperrte Rochade und Rochaderecht", () => {
  const ready = playEngine(engine, engine.initialState(), [
    ["e2", "e4"], ["e7", "e5"], ["g1", "f3"], ["b8", "c6"], ["f1", "c4"], ["g8", "f6"]
  ]);
  const castle = findEngineMove(engine, ready, "e1", "g1");
  assert.equal(castle.castle, "K");
  const after = engine.applyMove(ready, castle);
  assert.equal(sqNameBoard(after, "g1").t, "k");
  assert.equal(sqNameBoard(after, "f1").t, "r");
  assert.equal(sqNameBoard(after, "e1"), null);

  const open = engine.parseFEN("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
  assert.ok(findEngineMove(engine, open, "e1", "g1"));
  assert.ok(findEngineMove(engine, open, "e1", "c1"));

  const attacked = engine.parseFEN("r3k2r/8/b7/8/8/8/8/R3K2R w KQkq - 0 1");
  assert.equal(engine.legalMoves(attacked).some((move) => move.castle === "K"), false);
  assert.ok(findEngineMove(engine, attacked, "e1", "c1"));

  const inCheck = engine.parseFEN("r3k2r/8/8/8/4r3/8/8/R3K2R w KQkq - 0 1");
  assert.equal(engine.inCheck(inCheck, "w"), true);
  assert.equal(engine.legalMoves(inCheck).some((move) => move.castle), false);

  const captured = engine.applyMove(open, findEngineMove(engine, open, "a1", "a8"));
  assert.equal(captured.castling.q, false);
  assert.equal(captured.castling.Q, false);
});

test("En passant und illegaler En-passant-Schlag", () => {
  const ready = playEngine(engine, engine.initialState(), [
    ["e2", "e4"], ["a7", "a6"], ["e4", "e5"], ["d7", "d5"]
  ]);
  const ep = findEngineMove(engine, ready, "e5", "d6");
  assert.equal(ep.epCapture, true);
  assert.equal(ep.captured, "p");
  const after = engine.applyMove(ready, ep);
  assert.equal(sqNameBoard(after, "d6").t, "p");
  assert.equal(sqNameBoard(after, "d5"), null);

  const pinned = engine.parseFEN("8/8/8/8/k1pP3Q/8/8/7K b - d3 0 1");
  assert.equal(engine.legalMoves(pinned).some((move) => move.epCapture), false);
});

test("Umwandlung bietet vier Figuren", () => {
  const state = engine.parseFEN("8/P6k/8/8/8/8/8/7K w - - 0 1");
  const promos = Array.from(engine.legalMoves(state).filter((move) => move.promo).map((move) => move.promo)).sort();
  assert.deepEqual(promos, ["b", "n", "q", "r"]);
  const queen = engine.applyMove(state, findEngineMove(engine, state, "a7", "a8", "q"));
  assert.equal(sqNameBoard(queen, "a8").t, "q");

  const capture = engine.parseFEN("1n5k/P7/8/8/8/8/8/7K w - - 0 1");
  const promoted = engine.applyMove(capture, findEngineMove(engine, capture, "a7", "b8", "n"));
  assert.equal(sqNameBoard(promoted, "b8").t, "n");
  assert.equal(sqNameBoard(promoted, "b8").c, "w");
});

test("Schach, Matt und Patt", () => {
  const checked = playEngine(engine, engine.initialState(), [
    ["e2", "e4"], ["e7", "e5"], ["d1", "h5"], ["b8", "c6"], ["f1", "c4"], ["g8", "f6"]
  ]);
  assert.equal(engine.inCheck(checked, "w"), false);

  const mate = playEngine(engine, engine.initialState(), [
    ["e2", "e4"], ["e7", "e5"], ["f1", "c4"], ["b8", "c6"], ["d1", "h5"], ["g8", "f6"], ["h5", "f7"]
  ]);
  assert.equal(engine.inCheck(mate, "b"), true);
  assert.equal(engine.legalMoves(mate).length, 0);

  const stale = engine.parseFEN("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");
  assert.equal(engine.inCheck(stale, "b"), false);
  assert.equal(engine.legalMoves(stale).length, 0);

  const pinned = engine.parseFEN("4r1k1/8/8/8/8/8/4R3/4K3 w - - 0 1");
  const rookMoves = engine.legalMoves(pinned).filter((move) => engine.sqName(move.from) === "e2");
  assert.equal(rookMoves.every((move) => engine.sqName(move.to)[0] === "e"), true);
});

test("Remis bei zu wenig Material wie in v0.1", () => {
  assert.equal(engine.insufficientMaterial(engine.parseFEN("8/8/8/8/8/8/8/K6k w - - 0 1").board), true);
  assert.equal(engine.insufficientMaterial(engine.parseFEN("8/8/8/8/8/8/8/K5Bk w - - 0 1").board), true);
  assert.equal(engine.insufficientMaterial(engine.parseFEN("8/8/8/8/8/8/8/K5Nk w - - 0 1").board), true);
  assert.equal(engine.insufficientMaterial(engine.parseFEN("5b2/8/8/8/8/8/8/K1B4k w - - 0 1").board), true);
  assert.equal(engine.insufficientMaterial(engine.parseFEN("2b5/8/8/8/8/8/8/K1B4k w - - 0 1").board), false);
  assert.equal(engine.insufficientMaterial(engine.parseFEN("8/8/8/8/8/8/8/K4NNk w - - 0 1").board), false);
  assert.equal(engine.insufficientMaterial(engine.parseFEN("8/8/8/8/8/8/8/K6r w - - 0 1").board), false);
});

test("Chrono-Abrechnung: Bauer, Bonus und Springer schlägt Turm", () => {
  const pawn = engine.chronoDelta({ piece: "p", captured: null, promo: null }, false);
  assert.equal(pawn.cost, 1);
  assert.equal(pawn.bonus, 2);
  assert.equal(pawn.net, 1);

  const knightTakesRook = engine.chronoDelta({ piece: "n", captured: "r", promo: null }, false);
  assert.equal(knightTakesRook.cost, 3);
  assert.equal(knightTakesRook.refund, 2);
  assert.equal(knightTakesRook.bonus, 2);
  assert.equal(knightTakesRook.net, 1);

  assert.equal(engine.chronoDelta({ piece: "k", captured: null, promo: null }, false).cost, 1);
  assert.equal(engine.chronoDelta({ piece: "n", captured: null, promo: null }, false).cost, 3);
  assert.equal(engine.chronoDelta({ piece: "b", captured: null, promo: null }, false).cost, 3);
  assert.equal(engine.chronoDelta({ piece: "r", captured: null, promo: null }, false).cost, 5);
  assert.equal(engine.chronoDelta({ piece: "q", captured: null, promo: null }, false).cost, 9);
  assert.equal(engine.chronoDelta({ piece: "p", captured: "p", promo: null }, false).refund, 0);
  assert.equal(engine.chronoDelta({ piece: "p", captured: "q", promo: null }, false).refund, 4);
  assert.equal(engine.chronoDelta({ piece: "p", captured: null, promo: null }, true).check, 5);
  assert.equal(engine.chronoDelta({ piece: "p", captured: null, promo: "q" }, false).promo, 10);
});

test("Denkzeit zählt erst nach dem ersten Zug, die Uhr darf über die Startzeit steigen", () => {
  const game = loadGame();
  game.startTwoPlayer(5);
  const start = 5 * 60 * 1000;
  assert.equal(game.api.G.clocks.w, start);
  assert.equal(game.api.G.clocks.b, start);
  assert.equal(game.api.G.started, false);

  game.advance(1500);
  assert.equal(game.api.G.clocks.w, start);
  assert.equal(game.api.G.clocks.b, start);

  game.play("e2", "e4");
  assert.equal(game.api.G.lastDelta.d.cost, 1);
  assert.equal(game.api.G.lastDelta.d.bonus, 2);
  assert.equal(game.api.G.lastDelta.d.net, 1);
  assert.equal(game.api.G.clocks.w, start + 1000);
  assert.ok(game.api.G.clocks.w > start);
  assert.equal(game.api.G.started, true);

  game.advance(1200);
  assert.equal(game.api.G.clocks.w, start + 1000);
  assert.equal(game.api.G.clocks.b, start - 1200);
});

test("Zugkosten auf null sind eine Niederlage", () => {
  const game = loadGame();
  game.startTwoPlayer(5);
  game.play("e2", "e4");
  game.play("e7", "e5");
  game.api.G.clocks.w = 2000;
  game.play("d1", "h5");
  assert.equal(game.api.G.over, true);
  assert.equal(game.api.G.result.winner, "b");
  assert.equal(game.api.G.result.title, "Zeit abgelaufen");
  assert.equal(game.api.G.clocks.w, 0);
  assert.match(game.api.G.result.sub, /Zugkosten/);
});

test("Matt gilt auch dann, wenn die Zugkosten die Uhr auf null bringen würden", () => {
  const game = loadGame();
  game.startTwoPlayer(5);
  game.api.G.state = engine.parseFEN("6k1/5ppp/8/8/8/8/8/4Q1K1 w - - 0 1");
  game.api.G.started = true;
  game.api.G.clocks.w = 1000;
  game.play("e1", "e8");
  assert.equal(game.api.G.over, true);
  assert.equal(game.api.G.result.title, "Schachmatt");
  assert.equal(game.api.G.result.winner, "w");
});

test("Zeitablauf ohne Mattmaterial ist Remis, mit Mattmaterial eine Niederlage", () => {
  const drawGame = loadGame();
  drawGame.startTwoPlayer(5);
  drawGame.api.G.state = engine.parseFEN("8/8/8/8/8/8/8/K5Bk b - - 0 1");
  drawGame.api.G.started = true;
  drawGame.api.G.over = false;
  drawGame.api.G.clocks.b = 40;
  drawGame.advance(40);
  assert.equal(drawGame.api.G.over, true);
  assert.equal(drawGame.api.G.result.winner, null);
  assert.equal(drawGame.api.G.result.title, "Zeit abgelaufen – Remis");
  assert.equal(engine.hasMatingMaterial(drawGame.api.G.state.board, "w"), false);

  const lossGame = loadGame();
  lossGame.startTwoPlayer(5);
  lossGame.api.G.state = engine.parseFEN("8/8/8/8/8/8/8/K5Qk b - - 0 1");
  lossGame.api.G.started = true;
  lossGame.api.G.over = false;
  lossGame.api.G.clocks.b = 40;
  lossGame.advance(40);
  assert.equal(lossGame.api.G.over, true);
  assert.equal(lossGame.api.G.result.winner, "w");
  assert.equal(lossGame.api.G.result.title, "Zeit abgelaufen");
});

test("Zugkosten auf null bleiben Niederlage, auch wenn der Gegner nicht mattsetzen kann", () => {
  const game = loadGame();
  game.startTwoPlayer(5);
  game.api.G.state = engine.parseFEN("7k/8/8/8/8/8/8/KQ5b w - - 0 1");
  game.api.G.started = true;
  game.api.G.clocks.w = 2000;
  game.play("b1", "b2");
  assert.equal(game.api.G.over, true);
  assert.equal(game.api.G.result.winner, "b");
  assert.equal(game.api.G.result.title, "Zeit abgelaufen");
  assert.equal(engine.insufficientMaterial(game.api.G.state.board), false);
  assert.equal(engine.hasMatingMaterial(game.api.G.state.board, "b"), false);
});

test("50-Züge-Regel beendet die Partie remis", () => {
  const game = loadGame();
  game.startTwoPlayer(5);
  game.api.G.state = engine.parseFEN("4k3/8/8/8/8/8/8/4K2R w - - 99 80");
  game.api.G.started = true;
  game.play("h1", "h2");
  assert.equal(game.api.G.state.half, 100);
  assert.equal(game.api.G.over, true);
  assert.equal(game.api.G.result.winner, null);
  assert.equal(game.api.G.result.title, "Remis");
  assert.match(game.api.G.result.sub, /50 Züge/);
});

test("Dreifache Stellungswiederholung beendet die Partie remis", () => {
  const game = loadGame();
  game.startTwoPlayer(5);
  const loop = [
    ["g1", "f3"], ["g8", "f6"], ["f3", "g1"], ["f6", "g8"]
  ];
  for (const [from, to] of loop) game.play(from, to);
  assert.equal(game.api.G.over, false);
  for (const [from, to] of loop) game.play(from, to);
  assert.equal(game.api.G.over, true);
  assert.equal(game.api.G.result.winner, null);
  assert.equal(game.api.G.result.title, "Remis");
  assert.match(game.api.G.result.sub, /Dreifache Stellungswiederholung/);
});

test("Schlag, der nur noch zu wenig Material lässt, ist Remis", () => {
  const game = loadGame();
  game.startTwoPlayer(5);
  game.api.G.state = engine.parseFEN("7k/8/8/8/8/8/r7/K7 w - - 0 1");
  game.api.G.started = true;
  game.play("a1", "a2");
  assert.equal(game.api.G.over, true);
  assert.equal(game.api.G.result.title, "Remis");
  assert.match(game.api.G.result.sub, /Zu wenig Material/);
});

test("Umwandlung ändert die Materialanzeige", () => {
  const game = loadGame();
  game.startTwoPlayer(5);
  game.api.G.state = engine.parseFEN("7k/P6p/8/8/8/8/8/7K w - - 0 1");
  game.api.G.started = true;
  game.play("a7", "a8", "q");
  assert.equal(game.api.G.sanList.at(-1), "a8=D+");
  assert.equal(game.api.G.capturedBy.w.length, 0);
  assert.equal(game.api.G.capturedBy.b.length, 0);
  assert.match(game.elements.get("barBottom").innerHTML, /class="mat">\+8</);
  assert.match(game.elements.get("barTop").innerHTML, /class="mat" style="margin:0">–</);
});

test("Oberfläche: Rochade, En passant, Umwandlung, Schach und Patt", () => {
  const castleGame = loadGame();
  castleGame.startTwoPlayer(5);
  for (const [from, to] of [
    ["e2", "e4"], ["e7", "e5"], ["g1", "f3"], ["b8", "c6"], ["f1", "c4"], ["g8", "f6"], ["e1", "g1"]
  ]) castleGame.play(from, to);
  assert.equal(castleGame.api.G.sanList.at(-1), "O-O");
  assert.equal(castleGame.api.G.lastDelta.d.cost, 1);
  assert.equal(castleGame.api.G.lastDelta.d.net, 1);

  const epGame = loadGame();
  epGame.startTwoPlayer(5);
  for (const [from, to] of [["e2", "e4"], ["a7", "a6"], ["e4", "e5"], ["d7", "d5"], ["e5", "d6"]]) {
    epGame.play(from, to);
  }
  assert.equal(epGame.api.G.sanList.at(-1), "exd6");
  assert.equal(epGame.api.G.lastDelta.d.refund, 0);

  const promoGame = loadGame();
  promoGame.startTwoPlayer(5);
  promoGame.api.G.state = engine.parseFEN("8/P6k/8/8/8/8/8/7K w - - 0 1");
  promoGame.api.G.started = true;
  promoGame.play("a7", "a8", "q");
  assert.equal(promoGame.api.G.sanList.at(-1), "a8=D");
  assert.equal(promoGame.api.G.lastDelta.d.promo, 10);

  const checkGame = loadGame();
  checkGame.startTwoPlayer(5);
  checkGame.api.G.state = engine.parseFEN("4k3/8/8/8/8/8/8/4K2R w - - 0 1");
  checkGame.api.G.started = true;
  checkGame.play("h1", "h8");
  assert.equal(checkGame.api.G.sanList.at(-1).endsWith("+"), true);
  assert.equal(checkGame.api.G.lastDelta.d.check, 5);
  assert.equal(engine.inCheck(checkGame.api.G.state, "b"), true);

  const staleGame = loadGame();
  staleGame.startTwoPlayer(5);
  staleGame.api.G.state = engine.parseFEN("7k/8/6K1/8/8/8/8/5Q2 w - - 0 1");
  staleGame.api.G.started = true;
  staleGame.play("f1", "f7");
  assert.equal(staleGame.api.G.over, true);
  assert.equal(staleGame.api.G.result.title, "Patt");
  assert.equal(staleGame.api.G.result.winner, null);
});
