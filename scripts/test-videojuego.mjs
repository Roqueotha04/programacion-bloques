/* Pruebas de nivel, física y cámara: node scripts/test-videojuego.mjs */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const src = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "lib", "videojuego");
const out = fs.mkdtempSync(path.join(os.tmpdir(), "videojuego-"));

let failed = 0;
try {
  const aventura = ["build", "index", "mundo1", "mundo2", "mundo3", "mundo4", "mundo5"].map((n) => `aventura/${n}`);
  fs.mkdirSync(path.join(out, "aventura"));
  for (const name of ["config", "pieces", "level", "physics", "entities", "camera", "heroes", "history", "storage", "pista", "powers", "progress", ...aventura]) {
    const code = fs.readFileSync(path.join(src, `${name}.ts`), "utf8");
    const js = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
    fs.writeFileSync(path.join(out, `${name}.js`), js.outputText);
  }
  const load = createRequire(path.join(out, "x.js"));
  const { STEP, TUNING, CAMERA, SURFACE, LEVEL } = load("./config.js");
  const L = load("./level.js");
  const { blankLevel, parseLevel, find, findAll, cloneLevel, addZone, removeZone, resizeZone, warnings } = L;
  const getCell = (l, x, y, z = 0) => L.getCell(l.zones[z], x, y);
  const setCell = (l, x, y, ch, z = 0) => L.setCell(l.zones[z], x, y, ch);
  const { PIECE_LIST } = load("./pieces.js");
  const { pistaLevel: defaultLevel } = load("./pista.js");
  const { createWorld, step, cloneWorld, warp } = load("./physics.js");
  const { followCamera, clampCamera, screenToCell } = load("./camera.js");

  const test = (name, fn) => {
    try {
      fn();
      console.log("ok  ", name);
    } catch (e) {
      failed++;
      console.log("MAL ", name, "\n ", e.message);
    }
  };

  const keys = (o = {}) => ({ left: false, right: false, down: false, jump: false, run: false, jumpPressed: false, dash: false, dashPressed: false, ...o });
  const press = () => keys({ jump: true, jumpPressed: true });
  const zone = (rows) => ({ env: "city", w: rows[0].length, h: rows.length, rows });
  const level = (rows, hearts = 3, ...more) => ({ v: 3, name: "x", opts: { hearts }, zones: [zone(rows), ...more.map(zone)] });
  /** sala vacía con piso; S en (sx, h-2) */
  const room = (w = 40, h = 12, sx = 3) => {
    const l = level([...Array(h - 1).fill(".".repeat(w)), "#".repeat(w)]);
    setCell(l, sx, h - 2, "S");
    return l;
  };
  const run = (w, input, seconds) => {
    const events = [];
    for (let i = 0; i < Math.round(seconds / STEP); i++) {
      step(w, input, STEP);
      events.push(...w.events);
    }
    return events;
  };

  test("camina a 6.5, corre a 12.5 y frena sin retroceder", () => {
    const w = createWorld(room(80));
    run(w, keys({ right: true }), 0.5);
    assert.equal(w.player.vx, TUNING.walkSpeed);
    run(w, keys({ right: true, run: true }), 0.5);
    assert.equal(w.player.vx, TUNING.sprintSpeed);
    for (let i = 0; i < 60; i++) {
      step(w, keys(), STEP);
      assert.ok(w.player.vx >= 0);
    }
    assert.equal(w.player.vx, 0);
  });

  test("en el aire conserva el envión si sigue apretado correr", () => {
    const w = createWorld(room(80));
    run(w, keys({ right: true, run: true }), 0.5);
    run(w, keys({ right: true, run: true, jump: true, jumpPressed: true }), 0.4);
    assert.ok(!w.player.grounded);
    assert.equal(w.player.vx, TUNING.sprintSpeed);
  });

  const jumpHeight = (holdSteps, sprint = false) => {
    const w = createWorld(room(80));
    const move = sprint ? { right: true, run: true } : {};
    run(w, keys(move), 0.5);
    const y0 = w.player.y;
    const input = keys({ ...move, jump: true, jumpPressed: true });
    let top = y0;
    for (let i = 0; i < 200; i++) {
      if (i === holdSteps) input.jump = false;
      step(w, input, STEP);
      top = Math.min(top, w.player.y);
    }
    return y0 - top;
  };
  test("salto 3.2 quieto, 4.2 corriendo y toque corto 1.0-1.5", () => {
    const high = jumpHeight(999);
    const fast = jumpHeight(999, true);
    const tap = jumpHeight(3);
    assert.ok(Math.abs(high - 3.2) <= 0.15, `alto ${high}`);
    assert.ok(Math.abs(fast - TUNING.sprintJumpHeight) <= 0.15, `corriendo ${fast}`);
    assert.ok(tap >= 1 && tap <= 1.5, `corto ${tap}`);
  });

  const coyote = (delay) => {
    const l = level(["..........", "..........", "..S.......", "####......", "..........", "..........", "..........", ".........."]);
    const w = createWorld(l);
    for (let i = 0; i < 200 && w.player.grounded; i++) step(w, keys({ right: true }), STEP);
    assert.ok(!w.player.grounded);
    run(w, keys(), delay);
    return run(w, press(), STEP).some((e) => e.type === "jump");
  };
  test("coyote: 0.08 s sí, 0.15 s no", () => {
    assert.equal(coyote(0.08), true);
    assert.equal(coyote(0.15), false);
  });

  const buffered = (early) => {
    const fall = () => {
      const w = createWorld(room());
      w.player.y -= 4;
      w.player.grounded = false;
      w.player.coyoteT = 0;
      return w;
    };
    const probe = fall();
    let n = 0;
    while (!probe.player.grounded) step(probe, keys(), STEP), n++;
    const w = fall();
    run(w, keys(), (n - Math.round(early / STEP)) * STEP);
    const input = press();
    return run(w, input, 0.4).some((e) => e.type === "jump");
  };
  test("buffer: 0.08 s sí, 0.2 s no", () => {
    assert.equal(buffered(0.08), true);
    assert.equal(buffered(0.2), false);
  });

  test("mantener apretado no vuelve a saltar", () => {
    const w = createWorld(room());
    const events = run(w, press(), 3);
    assert.equal(events.filter((e) => e.type === "jump").length, 1);
    assert.equal(events.filter((e) => e.type === "land").length, 1);
    assert.ok(w.player.grounded);
  });

  test("no atraviesa piso ni paredes", () => {
    for (const dt of [STEP, 0.25]) {
      const l = room(20, 40);
      for (let y = 0; y < 40; y++) setCell(l, 8, y, "#");
      const w = createWorld(l);
      w.player.y = 2;
      w.player.vy = TUNING.maxFall;
      w.player.grounded = false;
      for (let i = 0; i < 100; i++) {
        step(w, keys({ right: true }), dt);
        assert.ok(w.player.x + TUNING.width <= 8 + 1e-6, `pared x=${w.player.x}`);
        assert.ok(w.player.y + TUNING.height <= 39 + 1e-6, `piso y=${w.player.y}`);
      }
      for (let i = 0; i < 300; i++) step(w, keys({ left: true }), dt);
      assert.ok(Math.abs(w.player.x) < 1e-6, "borde izquierdo");
    }
  });

  test("camina por un túnel de 2 celdas", () => {
    const w = createWorld(level(["############", "............", "..S.........", "############"]));
    run(w, keys({ right: true }), 0.8);
    assert.ok(w.player.x > 7 && w.player.grounded);
  });

  test("corrige la esquina del techo", () => {
    const jumpAt = (x) => {
      const l = room(12, 10, 3);
      setCell(l, 4, 6, "#");
      const w = createWorld(l);
      w.player.x = x;
      const y0 = w.player.y;
      let top = y0;
      const input = press();
      for (let i = 0; i < 60; i++) step(w, input, STEP), (top = Math.min(top, w.player.y));
      return { rise: y0 - top, x: w.player.x };
    };
    const clipped = jumpAt(4 - TUNING.width + 0.2); // asoma 0.2 por la izquierda del bloque
    assert.ok(clipped.rise > 2.9 && Math.abs(clipped.x - (4 - TUNING.width)) < 1e-6, JSON.stringify(clipped));
    const right = jumpAt(4.8);
    assert.ok(right.rise > 2.9 && Math.abs(right.x - 5) < 1e-6, JSON.stringify(right));
    assert.ok(jumpAt(4.15).rise < 1.5, "de lleno tiene que chocar");
  });

  const types = (events) => events.map((e) => e.type);
  const count = (events, type) => events.filter((e) => e.type === type).length;
  const sprint = { right: true, run: true };

  test("deslizarse: solo corriendo, pies fijos y termina solo", () => {
    const w = createWorld(room(80));
    run(w, keys({ right: true }), 0.4);
    assert.equal(count(run(w, keys({ right: true, down: true }), 0.2), "slide"), 0);
    run(w, keys(sprint), 0.5);
    const feet = w.player.y + w.player.h;
    const events = run(w, keys({ ...sprint, down: true }), STEP);
    assert.deepEqual(types(events), ["slide"]);
    assert.equal(w.player.h, TUNING.slideHeight);
    assert.ok(Math.abs(w.player.y + w.player.h - feet) < 1e-6 && Math.abs(w.player.py + w.player.h - feet) < 1e-6);
    run(w, keys({ ...sprint, down: true }), 0.3);
    assert.ok(w.player.vx > TUNING.walkSpeed && w.player.vx < TUNING.sprintSpeed, `vx ${w.player.vx}`);
    const more = run(w, keys({ ...sprint, down: true }), 1);
    assert.equal(count(more, "slide"), 0, "con abajo mantenido no se repite");
    assert.equal(w.player.h, TUNING.height);
  });

  test("deslizarse: saltar desde el deslizamiento", () => {
    const w = createWorld(room(80));
    run(w, keys(sprint), 0.5);
    run(w, keys({ ...sprint, down: true }), 0.1);
    const events = run(w, keys({ ...sprint, down: true, jump: true, jumpPressed: true }), STEP);
    assert.ok(types(events).includes("jump"));
    assert.equal(w.player.h, TUNING.height);
  });

  /** pasillo con un hueco de 1 celda de alto desde x=10, de largo len */
  const gap = (len) => level([0, 1, 2, 3].map((y) => {
    if (y === 3) return "#".repeat(60);
    const row = y < 2 ? ".".repeat(10) + "#".repeat(len) + ".".repeat(50 - len) : ".".repeat(60);
    return y === 2 ? "..S" + row.slice(3) : row;
  }));

  test("hueco de 1 celda: de pie no entra, deslizándose pasa y no se traba", () => {
    for (const len of [1, 4, 20]) {
      const walk = createWorld(gap(len));
      run(walk, keys({ right: true }), 3);
      assert.ok(walk.player.x + TUNING.width <= 10 + 1e-6, "de pie tiene que chocar");
      const w = createWorld(gap(len));
      while (w.player.x < 8) step(w, keys(sprint), STEP);
      run(w, keys({ ...sprint, down: true }), STEP);
      // sin tocar nada: el envión y el gateo lo sacan
      run(w, keys(), 1 + len / 4);
      assert.ok(w.player.x >= 10 + len && w.player.h === TUNING.height, `largo ${len}: x=${w.player.x}`);
    }
  });

  test("bajo un techo no se para, no salta y puede volver", () => {
    const w = createWorld(gap(20));
    while (w.player.x < 8) step(w, keys(sprint), STEP);
    run(w, keys({ ...sprint, down: true }), STEP);
    while (w.player.x < 12) step(w, keys({ down: true }), STEP);
    run(w, press(), STEP);
    assert.equal(w.player.h, TUNING.slideHeight, "no hay lugar para saltar");
    run(w, keys({ left: true }), 1.5);
    assert.ok(w.player.x < 10 && w.player.h === TUNING.height, `vuelta x=${w.player.x}`);
  });

  test("plataforma fina: sube atravesando, se apoya y baja con abajo + salto", () => {
    const l = room(12, 10, 3);
    for (let x = 0; x < 12; x++) setCell(l, x, 6, "=");
    const w = createWorld(l);
    run(w, press(), 1);
    assert.ok(w.player.grounded && Math.abs(w.player.y + w.player.h - 6) < 1e-6, `y=${w.player.y}`);
    const events = run(w, keys({ down: true, jump: true, jumpPressed: true }), 1);
    assert.equal(count(events, "jump"), 0);
    assert.ok(w.player.grounded && Math.abs(w.player.y + w.player.h - 9) < 1e-6);
  });

  test("resorte: sube 6 y soltar el salto no lo corta", () => {
    const l = room(12, 14, 3);
    setCell(l, 5, 12, "T");
    const w = createWorld(l);
    const events = [];
    let top = 99;
    for (let i = 0; i < 150; i++) {
      step(w, keys({ right: !count(events, "spring") }), STEP);
      events.push(...w.events);
      top = Math.min(top, w.player.y + w.player.h);
    }
    assert.ok(count(events, "spring") >= 1);
    assert.ok(Math.abs(13 - top - TUNING.springHeight) < 0.6, `subió ${13 - top}`);
  });

  test("moneda: se junta una vez y el nivel no cambia", () => {
    const l = room();
    setCell(l, 6, 10, "$");
    const w = createWorld(l);
    const events = run(w, keys({ right: true }), 1);
    events.push(...run(w, keys({ left: true }), 1));
    assert.equal(count(events, "coin"), 1);
    assert.deepEqual([w.coins, w.totalCoins, getCell(l, 6, 10), w.rows[10][6]], [1, 1, "$", "."]);
    assert.equal(w.rows, w.zones[0]);
  });

  test("bandera y pozo: reaparece en la bandera con un corazón menos", () => {
    const w = createWorld(level(["..........", ".S..C.....", "########.."]));
    const events = [];
    for (let i = 0; i < 400 && !count(events, "fall"); i++) step(w, keys({ right: true }), STEP), events.push(...w.events);
    assert.equal(count(events, "checkpoint"), 1);
    assert.equal(count(events, "respawn"), 1);
    assert.equal(w.hearts, 2);
    assert.deepEqual(w.checkpoint, { zone: 0, x: 4, y: 1 });
    assert.ok(Math.abs(w.player.x + TUNING.width / 2 - 4.5) < 1e-6 && w.player.invulnT > 0);
  });

  test("dos banderas pegadas: no alternan", () => {
    const w = createWorld(level(["..........", ".S..CC....", "##########"]));
    const events = [];
    while (w.player.x < 4.5) step(w, keys({ right: true }), STEP), events.push(...w.events);
    events.push(...run(w, keys(), 1));
    assert.ok(count(events, "checkpoint") <= 2, `avisos ${count(events, "checkpoint")}`);
  });

  test("al morir el cuerpo no se hunde mientras estalla", () => {
    const l = room();
    setCell(l, 6, 10, "^");
    l.opts.hearts = 1;
    const w = createWorld(l);
    for (let i = 0; i < 200 && w.status === "play"; i++) step(w, keys({ right: true }), STEP);
    const y0 = w.player.y;
    run(w, keys(), TUNING.dieTime * 0.9);
    assert.ok(w.status === "dying" && w.player.y < y0, `y=${w.player.y} desde ${y0}`);
  });

  test("pinchos: un golpe, retroceso e invulnerable", () => {
    const l = room();
    setCell(l, 6, 10, "^");
    const w = createWorld(l);
    for (let i = 0; i < 200 && w.hearts === 3; i++) step(w, keys({ right: true }), STEP);
    assert.deepEqual([w.hearts, types(w.events).includes("hurt")], [2, true]);
    assert.ok(w.player.vx < 0 && w.player.vy < 0 && w.player.invulnT > 1);
    assert.equal(count(run(w, keys({ right: true }), 0.9), "hurt"), 0);
    assert.equal(w.hearts, 2);
  });

  test("sin corazones: muere y el mundo se reinicia en el mismo objeto", () => {
    const l = level(["........", ".S$C.^..", "########"], 1);
    const w = createWorld(l);
    const player = w.player;
    const events = [];
    for (let i = 0; i < 300 && w.status === "play"; i++) step(w, keys({ right: true }), STEP), events.push(...w.events);
    assert.deepEqual([w.status, w.hearts, w.coins, count(events, "die")], ["dying", 0, 1, 1]);
    const after = run(w, keys(), TUNING.dieTime + STEP);
    assert.equal(count(after, "respawn"), 1);
    assert.ok(w.player === player && w.status === "play");
    assert.deepEqual([w.hearts, w.coins, w.checkpoint, w.rows], [1, 0, null, l.zones[0].rows]);
    assert.ok(Math.abs(player.x - 1.15) < 1e-6);
  });

  test("meta una sola vez y el personaje queda quieto", () => {
    const l = room();
    setCell(l, 6, 10, "G");
    const w = createWorld(l);
    const events = run(w, keys({ right: true }), 1);
    const x = w.player.x;
    events.push(...run(w, keys({ left: true }), 1));
    assert.equal(count(events, "goal"), 1);
    assert.deepEqual([w.status, w.player.x, w.player.px], ["won", x, x]);
  });

  const walk = (w, seconds, input = { right: true }) => run(w, keys(input), seconds);

  test("portales: otra zona, conserva velocidad y no rebota", () => {
    const empty = "..........";
    const l = level([empty, empty, ".S...1....", "##########"], 3, [empty, empty, "..1.......", "##########"]);
    const w = createWorld(l);
    let events = [];
    while (!count(events, "portal")) events = walk(w, STEP);
    assert.deepEqual([w.zone, w.rows === w.zones[1], w.player.vx], [1, true, TUNING.walkSpeed]);
    assert.ok(Math.abs(w.player.x + TUNING.width / 2 - 2.5) < 1e-6 && w.player.px === w.player.x);
    assert.equal(count(walk(w, 0.1, {}), "portal"), 0, "sin ping-pong");
    walk(w, 0.5);
    assert.equal(w.portalLock, null);
    assert.equal(count(walk(w, 1, { left: true }), "portal"), 1, "se puede volver");
    assert.equal(w.zone, 0);
  });

  test("portales: pegados no rebotan y uno solo no hace nada", () => {
    for (const row of [".S..11....", ".S..1....."]) {
      const w = createWorld(level(["..........", "..........", row, "##########"]));
      const events = walk(w, 1);
      assert.equal(count(events, "portal"), row.includes("11") ? 1 : 0, row);
    }
  });

  test("checkpoint en otra zona: reaparece ahí", () => {
    const empty = "..........";
    const l = level([empty, empty, ".S.1......", "##########"], 3, [empty, empty, ".1..C.....", "#######..."]);
    const w = createWorld(l);
    const events = [];
    for (let i = 0; i < 600 && !count(events, "fall"); i++) step(w, keys({ right: true }), STEP), events.push(...w.events);
    assert.deepEqual([w.zone, w.checkpoint], [1, { zone: 1, x: 4, y: 2 }]);
    assert.ok(Math.abs(w.player.x + TUNING.width / 2 - 4.5) < 1e-6);
  });

  const floorOf = (ch) => {
    const l = room(80);
    for (let x = 0; x < 80; x++) setCell(l, x, 11, ch);
    return createWorld(l);
  };
  test("hielo resbala, barro frena y las cintas arrastran", () => {
    const ice = floorOf("I");
    walk(ice, 2);
    walk(ice, 0.3, {});
    assert.ok(ice.player.vx > 3, `hielo ${ice.player.vx}`);
    const mud = floorOf("M");
    walk(mud, 1);
    assert.ok(Math.abs(mud.player.vx - TUNING.walkSpeed * SURFACE.mud.speed) < 1e-6);
    const y0 = mud.player.y;
    let top = y0;
    const input = press();
    for (let i = 0; i < 100; i++) step(mud, input, STEP), (top = Math.min(top, mud.player.y));
    assert.ok(y0 - top > 1 && y0 - top < 2.3, `salto en barro ${y0 - top}`);
    for (const [ch, sign] of [[">", 1], ["<", -1]]) {
      const w = floorOf(ch);
      w.player.x = 40;
      walk(w, 1, {});
      assert.ok(Math.abs(w.player.x - 40 - sign * SURFACE.belt) < 0.1, `cinta ${ch} ${w.player.x}`);
    }
  });

  test("ventilador: levanta hasta pasar la columna", () => {
    const l = room(12, 14, 3);
    setCell(l, 3, 13, "F");
    const w = createWorld(l);
    let top = 99;
    for (let i = 0; i < 360; i++) step(w, keys(), STEP), (top = Math.min(top, w.player.y + w.player.h));
    assert.ok(top < 7 && top > 4, `sube hasta ${top}`);
  });

  test("lava: un corazón menos y vuelve al inicio", () => {
    const w = createWorld(level([".......", ".......", ".S..L..", "#######"]));
    const events = walk(w, 0.6);
    assert.deepEqual([w.hearts, count(events, "lava"), count(events, "respawn")], [2, 1, 1]);
  });

  test("llave abre sus puertas en todas las zonas; gema y vida", () => {
    const empty = "............";
    const l = level([empty, empty, ".S*+r..R.B..", "############"], 3, [empty, empty, "....R.......", "############"]);
    const w = createWorld(l);
    const events = walk(w, 2);
    assert.deepEqual([w.gems, w.totalGems, w.hearts, w.keys, count(events, "door")], [1, 1, 4, ["red"], 1]);
    assert.ok(w.player.x > 8 && w.player.x < 9, "la azul sigue cerrada");
    assert.ok(!w.zones[1][2].includes("R") && l.zones[1].rows[2].includes("R"));
  });

  test("parseLevel: ida y vuelta, migra v1 y v2 y rechaza basura", () => {
    const l = blankLevel();
    addZone(l, "cave");
    addZone(l, "space");
    assert.deepEqual(parseLevel(JSON.parse(JSON.stringify(l))), l);
    const rows = [...Array(14).fill(".".repeat(124)), "#".repeat(124)];
    rows[13] = "..S" + ".".repeat(119) + "G.";
    const v2 = parseLevel({ v: 2, name: "viejo", env: "cave", opts: { hearts: 2 }, w: 124, h: 15, rows });
    assert.deepEqual([v2.v, v2.name, v2.opts.hearts, v2.zones.length, v2.zones[0].env, v2.zones[0].w], [3, "viejo", 2, 1, "cave", 140]);
    assert.deepEqual(find(v2, "G"), { zone: 0, x: 122, y: 13 });
    assert.deepEqual(parseLevel({ v: 1, w: 124, h: 15, rows }).name, "Mi nivel");
    const z = l.zones[0];
    const withZone = (o) => ({ ...l, zones: [{ ...z, ...o }] });
    const bad = [null, 3, "x", [], {}, { ...l, v: 4 }, { ...l, zones: [] }, { ...l, zones: Array(5).fill(z) }, { ...l, zones: [z, z] },
      { ...l, name: 1 }, { ...l, opts: {} }, { ...l, opts: { hearts: 0 } }, withZone({ w: 79 }), withZone({ h: 3 }), withZone({ h: 16 }),
      withZone({ rows: "no" }), withZone({ env: "mar" }), withZone({ rows: z.rows.map((r) => r.replace(".", "?")) }), { v: 1, w: 0, h: 0, rows: [] }];
    for (const b of bad) assert.equal(parseLevel(b), null, JSON.stringify(b)?.slice(0, 60));
  });

  test("zonas: agregar, quitar y largo sin perder inicio ni meta; avisos", () => {
    const l = blankLevel();
    assert.deepEqual([l.zones[0].w, warnings(l)], [60, []]);
    assert.deepEqual(resizeZone(l, 0, 40), { ok: false, blocked: ["goal"] });
    assert.equal(resizeZone(l, 0, 50).ok, false);
    assert.equal(resizeZone(l, 0, 220).ok, false);
    assert.ok(resizeZone(l, 0, 80).ok && l.zones[0].rows.every((r) => r.length === 80));
    assert.ok(addZone(l, "space").ok && addZone(l, "cave").ok && addZone(l, "city").ok);
    assert.equal(addZone(l, "city").ok, false);
    assert.deepEqual(removeZone(l, 0), { ok: false, blocked: ["start", "goal"] });
    assert.ok(removeZone(l, 3).ok && l.zones.length === 3);
    setCell(l, 5, 5, "1", 1);
    setCell(l, 6, 5, "R", 2);
    assert.deepEqual(warnings(l).map((w) => w.code), ["door", "portal"]);
    setCell(l, 7, 5, "1", 2);
    setCell(l, 8, 5, "r", 0);
    assert.deepEqual(warnings(l), []);
    assert.deepEqual(parseLevel(JSON.parse(JSON.stringify(l))), l);
    const copy = cloneLevel(l);
    setCell(copy, 0, 0, "#");
    assert.equal(getCell(l, 0, 0), ".");
  });

  test("historial por fotos: deshacer y rehacer", () => {
    const h = load("./history.js").createHistory();
    const a = { level: blankLevel("a"), zone: 0 };
    const b = { level: blankLevel("b"), zone: 1 };
    h.push(a);
    assert.equal(h.undo(b), a);
    assert.equal(h.redo(a), b);
    assert.equal(h.redo(b), null);
  });

  test("guardado: 5 niveles, migra el viejo una vez y sin localStorage no falla", () => {
    const S = load("./storage.js");
    delete globalThis.localStorage;
    assert.equal(S.loadLook().hero, "explorer");
    S.createLevel();
    const old = { v: 2, name: "viejo", env: "city", opts: { hearts: 3 }, w: 40, h: 15, rows: Array(15).fill(".".repeat(40)) };
    const data = new Map([["videojuego-geni-v2", JSON.stringify(old)], ["videojuego-geni-hero", "fox"]]);
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) } });
    assert.deepEqual(S.listLevels().map((l) => l?.name ?? null), ["viejo", null, null, null, null]);
    assert.deepEqual([1, 2, 3, 4, -1], Array.from({ length: 5 }, () => S.createLevel()));
    S.renameLevel(1, "otro");
    S.deleteLevel(0);
    assert.deepEqual(S.listLevels().map((l) => l?.name ?? null), [null, "otro", "Mi nivel 3", "Mi nivel 4", "Mi nivel 5"]);
    assert.equal(S.loadLook().hero, "fox");
    S.saveLook({ hero: "alien", main: "#000000", secondary: "mal", detail: "#ffffff" });
    const look = S.loadLook();
    assert.deepEqual([look.hero, look.main, look.detail], ["alien", "#000000", "#ffffff"]);
    assert.match(look.secondary, /^#/);
    assert.ok(data.has("videojuego-geni-v2"));
  });

  test("la pista: seis distritos grandes, dentro de los límites, con todas las piezas", () => {
    const l = defaultLevel();
    const { maxW, maxZones } = LEVEL.builtin;
    assert.equal(l.zones.length, 6);
    assert.ok(l.zones.length <= maxZones);
    for (const z of l.zones) {
      assert.ok(z.w >= 350 && z.w <= Math.min(500, maxW), `${z.name}: ancho ${z.w}`);
      assert.equal(z.h, 48);
      assert.ok(z.name && z.rows.length === z.h && z.rows.every((r) => r.length === z.w));
    }
    assert.ok(l.zones[4].lowGravity);
    for (const p of PIECE_LIST) assert.ok(find(l, p.ch), p.name);
    for (const p of PIECE_LIST) if (p.max === 1) assert.equal(findAll(l, p.ch).length, 1, p.name);
    assert.deepEqual(warnings(l), []);
    assert.deepEqual(defaultLevel(), l, "tiene que ser determinista");
  });

  test("la pista: banderas, llegada de cada distrito y portales que unen todo", () => {
    const l = defaultLevel();
    const flags = findAll(l, "C");
    const w = createWorld(l, { infinite: true });
    l.zones.forEach((z, i) => {
      assert.ok(flags.filter((f) => f.zone === i).length >= 2, `${z.name}: banderas`);
      warp(w, i);
      assert.deepEqual([w.checkpoint.x, w.checkpoint.y], [4, 6], `${z.name}: llegada`);
      run(w, keys(), 0.5);
      assert.ok(w.player.grounded && w.damage === 0, `${z.name}: llegada sin daño`);
    });
    // zonas a las que se llega desde cada una, por portales
    const next = l.zones.map(() => new Set());
    for (const ch of "1234") {
      const all = findAll(l, ch);
      assert.ok(all.length >= 2);
      all.forEach((c, i) => {
        const to = all[i ? 0 : 1];
        assert.notEqual(to.zone, c.zone, `portal ${ch} dentro del mismo distrito`);
        next[c.zone].add(to.zone);
      });
    }
    for (let from = 0; from < 6; from++) {
      const seen = new Set([from]);
      for (const z of seen) next[z].forEach((n) => seen.add(n));
      assert.equal(seen.size, 6, `desde ${l.zones[from].name} no se llega a todos`);
    }
  });

  /* movimiento simplificado (y más flojo que el real): estados celda + impulso que queda para subir */
  test("la pista: todo se alcanza y de ningún lado se queda atrapado", () => {
    const l = defaultLevel();
    l.zones.forEach((z) => {
      const B = 9;
      const at = (x, y) => (x < 0 || x >= z.w ? "#" : (z.rows[y]?.[x] ?? "."));
      const solid = (x, y) => "#OIM<>FZKk".includes(at(x, y));
      const EXIT = z.w * z.h * B;
      const back = new Map();
      const start = 6 * z.w * B + 4 * B;
      const queue = [start];
      const seen = new Uint8Array(EXIT + 1);
      seen[start] = 1;
      const go = (from, to) => {
        if (!back.has(to)) back.set(to, []);
        back.get(to).push(from);
        if (!seen[to]) {
          seen[to] = 1;
          if (to !== EXIT) queue.push(to);
        }
      };
      for (let q = 0; q < queue.length; q++) {
        const s = queue[q];
        const cell = Math.floor(s / B);
        const x = cell % z.w;
        const y = Math.floor(cell / z.w);
        let b = s % B;
        if (solid(x, y + 1) || at(x, y + 1) === "=") b = Math.max(b, 6);
        if (solid(x - 1, y) || solid(x + 1, y)) b = Math.max(b, 5);
        if (at(x, y) === "T") b = 8;
        for (let r = y + 1; r <= y + 7 && !(solid(x, r) && at(x, r) !== "F"); r++) if (at(x, r) === "F") b = Math.max(b, 3);
        if ("1234".includes(at(x, y))) go(s, EXIT);
        const to = (nx, ny, nb) => !solid(nx, ny) && go(s, (ny * z.w + nx) * B + nb);
        to(x - 1, y, b);
        to(x + 1, y, b);
        if (b && y > 0) to(x, y - 1, b - 1);
        if (y + 1 >= z.h) go(s, EXIT); // pozo: vuelve a la bandera
        else to(x, y + 1, 0);
      }
      const reached = new Set(queue.map((s) => Math.floor(s / B)));
      z.rows.forEach((row, y) =>
        [...row].forEach((ch, x) => {
          if ("$*+rbyCG1234o56789".includes(ch)) assert.ok(reached.has(y * z.w + x), `${z.name}: no se llega a ${ch} en ${x},${y}`);
        }),
      );
      const out = new Uint8Array(EXIT + 1);
      out[EXIT] = 1;
      const stack = [EXIT];
      while (stack.length)
        for (const s of back.get(stack.pop()) ?? [])
          if (!out[s]) {
            out[s] = 1;
            stack.push(s);
          }
      const stuck = queue.find((s) => !out[s]);
      assert.equal(stuck, undefined, `${z.name}: atrapado en ${Math.floor(stuck / B) % z.w},${Math.floor(stuck / B / z.w)}`);
    });
  });

  test("la pista: los sótanos tienen salida jugando (ventilador)", () => {
    const l = defaultLevel();
    let tried = 0;
    l.zones.forEach((z, zi) => {
      const row = z.rows[z.h - 2];
      for (let x = row.indexOf("FFF"); x >= 0; x = row.indexOf("FFF", x + 3)) {
        const w = createWorld(l, { infinite: true });
        warp(w, zi);
        Object.assign(w.player, { x: x + 1.1, y: z.h - 2 - TUNING.height, px: x + 1.1 });
        w.ents[zi] = [];
        let i = 0;
        for (; i < 480 && w.player.y + w.player.h > 40; i++) step(w, keys(), STEP);
        assert.ok(i < 480, `${z.name}: no sale del sótano en x=${x} (pies ${(w.player.y + w.player.h).toFixed(1)})`);
        tried++;
      }
    });
    assert.ok(tried >= 6);
  });

  test("la pista: costo de un paso en cada distrito", () => {
    const l = defaultLevel();
    const w = createWorld(l, { infinite: true });
    l.zones.forEach((z, i) => {
      warp(w, i);
      const t = performance.now();
      run(w, keys({ right: true, run: true }), 10);
      const ms = (performance.now() - t) / 1200;
      console.log(`      ${z.name}: ${z.w}x${z.h}, ${w.ents[i].length} entidades, ${ms.toFixed(4)} ms por paso`);
      assert.ok(ms < 1, `${z.name}: ${ms} ms`);
    });
  });

  test("el pozo largo no se pasa caminando", () => {
    const rows = ["...............", "...............", "...............", "...............", ".S.............", "####.......####"];
    for (let delay = 0; delay < 40; delay++) {
      const w = createWorld(level(rows));
      while (w.player.x + TUNING.width < 3.5) step(w, keys({ right: true }), STEP);
      run(w, keys({ right: true }), delay * STEP);
      const events = run(w, keys({ right: true, jump: true, jumpPressed: true }), 1.5);
      assert.ok(count(events, "fall"), `pasó con retraso ${delay}`);
    }
  });

  test("cámara: dentro del nivel, sin temblor y celdas", () => {
    const view = { w: 880, h: 440 };
    const l = defaultLevel();
    const w = createWorld(l);
    const cam = { x: 0, y: 0, zoom: 1, look: 0 };
    for (let i = 0; i < 240; i++) followCamera(cam, w, 1, view, 1 / 60);
    assert.equal(cam.zoom, view.h / CAMERA.tilesHigh);
    assert.ok(cam.x >= view.w / cam.zoom / 2 - 1e-9 && cam.y <= l.zones[0].h - view.h / cam.zoom / 2 + 1e-9);
    let prev = cam.x;
    for (let i = 0; i < 600; i++) {
      step(w, keys({ right: true }), STEP);
      step(w, keys({ right: true }), STEP);
      followCamera(cam, w, 0.5, view, 1 / 60);
      if (w.player.x > 9) break;
      assert.ok(cam.x >= prev - 1e-9);
      prev = cam.x;
    }
    const small = { w: 4, h: 2 };
    clampCamera(cam, small, view);
    assert.deepEqual([cam.x, cam.y], [2, 2 - view.h / cam.zoom / 2]);
    assert.deepEqual(screenToCell({ x: 5, y: 5, zoom: 40, look: 0 }, view, 440, 220), { x: 5, y: 5 });
    assert.deepEqual(screenToCell({ x: 5, y: 5, zoom: 40, look: 0 }, view, 0, 0), { x: -6, y: -1 });
  });

  /* ── lo que se mueve, poderes, estrellas y mapas altos ── */
  const P = load("./progress.js");
  const A = load("./aventura/index.js");
  const { checkLevel, zone: draw, lvl } = load("./aventura/build.js");

  /** sala de 40x12 con piezas puestas: [ch, x, y]. El piso es la fila 11 */
  const with_ = (cells, w = 40, h = 12) => {
    const l = room(w, h);
    for (const [ch, x, y] of cells) setCell(l, x, y, ch);
    return l;
  };
  const ent = (w, kind) => w.ents[w.zone].find((e) => e.kind === kind);

  test("caminante: no se tira del borde, se pisa con rebote y de costado daña", () => {
    const l = with_([["w", 10, 10]]);
    for (let x = 0; x < 8; x++) setCell(l, x, 11, ".");
    setCell(l, 3, 11, "#");
    const w = createWorld(l);
    assert.equal(w.rows[10][10], ".");
    run(w, keys(), 3);
    assert.ok(ent(w, "walker").x >= 8 - 0.1, `x=${ent(w, "walker").x}`);

    const top = createWorld(with_([["w", 10, 10]]));
    const e = ent(top, "walker");
    Object.assign(top.player, { x: e.x, y: e.y - 2.5, grounded: false, coyoteT: 0 });
    let events = [];
    for (let i = 0; i < 120 && !count(events, "stomp"); i++) step(top, keys(), STEP), (events = events.concat(top.events));
    assert.deepEqual([count(events, "stomp"), count(events, "hurt")], [1, 0]);
    assert.ok(top.player.vy < 0, "rebota");

    const side = createWorld(with_([["w", 8, 10]]));
    const hits = run(side, keys({ right: true }), 0.8);
    assert.deepEqual([count(hits, "hurt"), side.hearts, side.damage], [1, 2, 1]);
  });

  test("deslizarse y dash derrotan; volador y saltarín se mueven", () => {
    const w = createWorld(with_([["w", 20, 10]], 60));
    for (let i = 0; i < 600 && ent(w, "walker").x - w.player.x > 3; i++) step(w, keys(sprint), STEP);
    const events = run(w, keys({ ...sprint, down: true }), 0.6);
    assert.deepEqual([count(events, "stomp"), w.damage], [1, 0]);

    const d = createWorld(with_([["w", 6, 10]]), { powers: ["dash"] });
    const dashed = run(d, keys({ right: true, dash: true, dashPressed: true }), STEP).concat(run(d, keys({ right: true }), 0.3));
    assert.deepEqual([count(dashed, "stomp"), d.damage], [1, 0]);

    const m = createWorld(with_([["v", 20, 5], ["j", 30, 10]]));
    const y0 = ent(m, "jumper").y;
    let top = y0;
    let left = 99;
    for (let i = 0; i < 300; i++) {
      step(m, keys(), STEP);
      top = Math.min(top, ent(m, "jumper").y);
      left = Math.min(left, ent(m, "flyer").x);
    }
    assert.ok(y0 - top > 1.5 && left < 17.5, `salto ${y0 - top}, volador ${left}`);
  });

  test("plataformas móviles: llevan al jugador y se baja con abajo + salto", () => {
    for (const ch of ["h", "u"]) {
      const w = createWorld(with_([[ch, 3, 8]], 40, 20));
      const e = ent(w, ch === "h" ? "movingH" : "movingV");
      assert.equal(e.d, 6);
      Object.assign(w.player, { x: 3.5, y: 6, grounded: false, coyoteT: 0 });
      setCell(w.level, 0, 0, ".");
      run(w, keys(), 0.5);
      assert.ok(w.player.ride === e.id, `${ch}: no se paró`);
      const off = w.player.x - e.x;
      for (let i = 0; i < 480; i++) {
        step(w, keys(), STEP);
        assert.ok(w.player.grounded && Math.abs(w.player.y + w.player.h - e.y) < 1e-6 && Math.abs(w.player.x - e.x - off) < 1e-6, `${ch} paso ${i}`);
      }
      if (ch === "u") continue;
      run(w, keys({ down: true, jump: true, jumpPressed: true }), 0.4);
      assert.ok(w.player.y + w.player.h > e.y + 0.5, "no bajó");
    }
  });

  test("sierra, láser y cañón dañan; botón alterna los bloques", () => {
    assert.ok(count(run(createWorld(with_([["s", 0, 10]])), keys(), 1.5), "hurt") >= 1);
    const laser = createWorld(with_([["Z", 4, 5]]));
    assert.equal(ent(laser, "laser").d, 5);
    assert.equal(count(run(laser, keys(), 1.5), "hurt"), 0);
    laser.player.x = 4.15;
    assert.equal(count(run(laser, keys(), 1), "hurt"), 1);
    const cannon = createWorld(with_([["K", 20, 10]]));
    const events = run(cannon, keys(), 5.5);
    assert.ok(count(events, "shot") >= 2 && count(events, "hurt") >= 1);

    const w = createWorld(with_([["o", 6, 10], ["X", 9, 10], ["X", 9, 9], ["x", 14, 10], ["x", 14, 9]]));
    const walked = run(w, keys({ right: true }), 2.5);
    assert.deepEqual([count(walked, "button"), w.switched], [1, true]);
    assert.ok(w.player.x > 12 && w.player.x + TUNING.width <= 14 + 1e-6, `x=${w.player.x}`);
  });

  test("jefes: se mueven, 3 pisotones, invulnerables entre golpes y abren la meta", () => {
    for (const ch of "56789") {
      const w = createWorld(with_([[ch, 25, 10], ["G", 3, 8]], 60));
      const boss = w.ents[0][0];
      const seen = new Set();
      for (let i = 0; i < 600; i++) {
        step(w, keys(), STEP);
        seen.add(`${boss.x.toFixed(1)},${boss.y.toFixed(1)}`);
        w.hearts = 3;
      }
      assert.ok(seen.size > 20, `${boss.kind} quieto`);
      // la meta está cerrada
      Object.assign(w.player, { x: 3.15, y: 7.8, vy: 0, invulnT: 9 });
      step(w, keys(), STEP);
      assert.equal(w.status, "play");
      const events = [];
      for (let hit = 0; hit < 3; hit++) {
        Object.assign(w.player, { x: boss.x + boss.w / 2 - 0.35, y: boss.y - 1.35 - 0.02, vy: 8, vx: 0, grounded: false, coyoteT: 0, invulnT: 0 });
        step(w, keys(), STEP);
        events.push(...w.events);
        if (hit === 0) {
          // enseguida no recibe otro golpe
          Object.assign(w.player, { y: boss.y - 1.37, vy: 8 });
          step(w, keys(), STEP);
          assert.equal(boss.hp, 2, boss.kind);
        }
        boss.hurtT = 0;
      }
      assert.deepEqual([count(events, "bossHit"), count(events, "bossDown"), boss.dead], [2, 1, true], boss.kind);
      Object.assign(w.player, { x: 3.15, y: 7.8, vy: 0 });
      step(w, keys(), STEP);
      assert.equal(w.status, "won", boss.kind);
    }
  });

  const height = (powers, extra = () => {}) => {
    const w = createWorld(room(40, 40), { powers });
    const input = press();
    const y0 = w.player.y;
    let top = y0;
    for (let i = 0; i < 300; i++) {
      extra(w, input, i);
      step(w, input, STEP);
      top = Math.min(top, w.player.y);
    }
    return y0 - top;
  };
  test("poderes: salto, velocidad, doble salto, dash, pared, golpe y planear", () => {
    assert.ok(Math.abs(height(["jump1", "jump2"]) - TUNING.jumpHeight * 1.3) < 0.2);
    const again = (w, input, i) => {
      if (i === 40) input.jumpPressed = true;
    };
    assert.ok(height(["doubleJump"], again) > height([], again) + 2);
    const fast = createWorld(room(80), { powers: ["speed1"] });
    run(fast, keys(sprint), 0.6);
    assert.ok(Math.abs(fast.player.vx - TUNING.sprintSpeed * 1.12) < 1e-6);

    const d = createWorld(room(80), { powers: ["dash"] });
    const x0 = d.player.x;
    run(d, keys({ dash: true, dashPressed: true }), 0.16);
    assert.ok(d.player.x - x0 > 3 && d.player.grounded, `dash ${d.player.x - x0}`);
    run(d, keys(), 0.6);
    run(d, keys({ right: true, dash: true, dashPressed: true }), 0.05);
    run(d, keys({ right: true, jump: true, jumpPressed: true }), 0.3);
    assert.equal(d.player.vx, 22, "dash + salto guarda el envión");

    const wall = with_([], 40, 30);
    for (let y = 0; y < 30; y++) setCell(wall, 6, y, "#");
    const jumpOff = (powers) => {
      const w = createWorld(wall, { powers });
      Object.assign(w.player, { x: 5.3, y: 10, vy: 5, grounded: false, coyoteT: 0 });
      run(w, keys({ right: true, jump: true, jumpPressed: true }), STEP);
      return [w.player.vx < 0, w.player.vy < 0];
    };
    assert.deepEqual([jumpOff(["wallJump"]), jumpOff([])], [[true, true], [false, false]]);

    const air = (powers) => {
      const w = createWorld(room(40, 40), { powers });
      Object.assign(w.player, { y: 5, grounded: false, coyoteT: 0 });
      return w;
    };
    const p = air(["pound"]);
    const slam = run(p, keys({ down: true, jump: true, jumpPressed: true }), 1.2);
    assert.deepEqual([count(slam, "pound"), p.player.grounded], [1, true]);
    const g = air(["glide"]);
    run(g, keys({ jump: true }), 1);
    assert.equal(g.player.vy, 3);
  });

  test("gravedad baja: salta más alto", () => {
    const l = room(40, 40);
    l.zones[0].lowGravity = true;
    const w = createWorld(l);
    const y0 = w.player.y;
    let top = y0;
    const input = press();
    for (let i = 0; i < 300; i++) step(w, input, STEP), (top = Math.min(top, w.player.y));
    assert.ok(y0 - top > 4.2 && y0 - top < 5.5, `subió ${y0 - top}`);
  });

  test("vidas infinitas y saltar a una zona", () => {
    const w = createWorld(level([".......", ".......", ".S..L..", "#######"], 3, ["...........", "...........", "....C......", "###########"]), { infinite: true });
    const events = walk(w, 3);
    assert.ok(count(events, "lava") >= 2 && w.hearts === 3 && w.status === "play");
    warp(w, 1);
    assert.deepEqual([w.zone, w.rows === w.zones[1], w.checkpoint], [1, true, { zone: 1, x: 4, y: 2 }]);
  });

  test("cloneWorld: copia independiente y mismo resultado", () => {
    const w = createWorld(with_([["w", 20, 10], ["v", 15, 6], ["h", 8, 8], ["K", 30, 10], ["9", 35, 10], ["$", 6, 10]], 50), { powers: ["doubleJump", "dash"] });
    run(w, keys({ right: true }), 0.7);
    const c = cloneWorld(w);
    const state = (x) => JSON.stringify([x.player, x.ents, x.zones, x.coins, x.hearts, x.nextId, x.time]);
    assert.equal(state(c), state(w));
    const before = state(w);
    const play = (x) => {
      for (let i = 0; i < 900; i++) step(x, keys({ right: i % 300 < 200, jump: i % 90 < 30, jumpPressed: i % 90 === 0 }), STEP);
      return state(x);
    };
    const first = play(c);
    assert.equal(state(w), before, "la copia tocó el original");
    assert.equal(play(w), first);
  });

  test("mapas altos: crecer arriba, achicar sin perder inicio, caer y cámara", () => {
    const { resizeHeight } = L;
    const l = blankLevel();
    const bottom = l.zones[0].rows.slice(-3);
    assert.ok(resizeHeight(l, 0, 60).ok && l.zones[0].rows.length === 60);
    assert.deepEqual(l.zones[0].rows.slice(-3), bottom);
    assert.equal(resizeHeight(l, 0, 61).ok, false);
    assert.deepEqual(parseLevel(JSON.parse(JSON.stringify(l))), l);
    setCell(l, 30, 5, "G");
    setCell(l, 57, 56, ".");
    assert.deepEqual(resizeHeight(l, 0, 15), { ok: false, blocked: ["goal"] });
    setCell(l, 10, 5, "5");
    assert.equal(parseLevel(l), null, "los jefes no van en niveles propios");

    // caída larga: la cámara mira hacia abajo, sin saltos, y no se muere hasta pasar el fondo
    const tall = with_([["#", 3, 8]], 40, 60);
    setCell(tall, 3, 58, ".");
    setCell(tall, 3, 7, "S");
    const w = createWorld(tall);
    const view = { w: 880, h: 440 };
    const cam = { x: 3, y: 7, zoom: 1, look: 0 };
    for (let i = 0; i < 120; i++) followCamera(cam, w, 1, view, 1 / 60);
    let prev = cam.y;
    let ahead = false;
    for (let i = 0; i < 400; i++) {
      step(w, keys({ right: true }), STEP);
      step(w, keys({ right: true }), STEP);
      followCamera(cam, w, 1, view, 1 / 60);
      assert.ok(Math.abs(cam.y - prev) < 0.7, `salto de cámara ${cam.y - prev}`);
      prev = cam.y;
      if (!w.player.grounded && cam.y > w.player.y + 1) ahead = true;
    }
    assert.ok(ahead && w.hearts === 3 && w.player.grounded);
  });

  test("estrellas, progreso y desbloqueos", () => {
    const w = createWorld(with_([["*", 5, 10], ["G", 8, 10]]));
    walk(w, 2);
    assert.equal(P.starsOf(w), 7);
    const hurt = createWorld(with_([["^", 5, 10], ["*", 30, 3], ["G", 12, 10]]));
    walk(hurt, 4);
    assert.deepEqual([hurt.status, P.starsOf(hurt)], ["won", 1]);
    let p = { stars: {}, powers: [] };
    assert.deepEqual([P.levelOpen(p, "w1n1", false), P.levelOpen(p, "w1n2", false), P.levelOpen(p, "w1n2", true)], [true, false, true]);
    assert.deepEqual([P.powerPoints(0), P.powerPoints(8), P.powerPoints(120)], [2, 3, 17]);
    let unlocked = [];
    for (let n = 1; n <= 4; n++) ({ progress: p, unlocked } = P.addResult(p, `w1n${n}`, 7));
    assert.deepEqual([P.totalStars(p), unlocked, P.levelOpen(p, "w1n5", false)], [12, ["ninja"], true]);
    assert.deepEqual(P.addResult(p, "w1n1", 1).progress.stars.w1n1, 7);
    assert.deepEqual([P.heroOpen(p, "ninja", false), P.heroOpen(p, "alien", false), P.heroOpen(p, "alien", true)], [true, false, true]);
    p = P.togglePower(p, "speed2", false);
    assert.deepEqual(p.powers, [], "pide el anterior");
    for (const id of ["speed1", "speed2", "dash"]) p = P.togglePower(p, id, false);
    assert.deepEqual([p.powers, P.freePoints(p, false)], [["speed1", "speed2"], 1]);
    assert.deepEqual(P.togglePower(p, "speed1", false).powers, []);
    P.saveProgress(p, false);
    assert.deepEqual(P.loadProgress(false), p);
  });

  test("Aventura: 5 mundos, niveles válidos y ayudante de dibujo", () => {
    assert.equal(A.WORLDS.length, 5);
    const ids = new Set();
    for (const world of A.WORLDS)
      for (const al of world.levels) {
        assert.deepEqual(checkLevel(al), [], al.id);
        assert.ok(al.id.startsWith(`w${world.n}n`) && !ids.has(al.id), al.id);
        ids.add(al.id);
        assert.equal(createWorld(al.level).status, "play");
      }
    const z = draw("ice", [`
        S..
        ###`, `
        ..G
        ...
        ###`]);
    assert.deepEqual([z.w, z.h, z.rows[13].slice(0, 6), z.rows[12][5], z.rows[14].slice(0, 6)], [20, 15, "S.....", "G", "######"]);
    assert.throws(() => draw("city", "S?G"));
    assert.ok(checkLevel(lvl("w1n8", "x", "x", draw("city", "S.***.G"))).some((m) => m.includes("jefe")));
  });
} finally {
  fs.rmSync(out, { recursive: true, force: true });
}

console.log(failed ? `${failed} pruebas fallaron` : "todo bien");
process.exitCode = failed ? 1 : 0;
